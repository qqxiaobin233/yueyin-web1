import axios from 'axios'
import { storage } from '@/utils/storage'
import { i18n } from '@/i18n'

// API 基础地址
// - 本地开发默认：空字符串 → 请求走 /api → Vite 代理到 http://localhost:8080
// - 连远程：npm run dev:remote，或设置 VITE_API_BASE_URL=https://api-yueyin.qqxiaobin.top
// - 生产构建默认：https://api-yueyin.qqxiaobin.top
const resolveApiBaseUrl = () => {
  const raw = import.meta.env.VITE_API_BASE_URL
  if (raw != null && String(raw).trim() !== '') {
    return String(raw).trim().replace(/\/+$/, '')
  }
  return import.meta.env.DEV ? '' : 'https://api-yueyin.qqxiaobin.top'
}
const API_BASE_URL = resolveApiBaseUrl()
console.log(`[API配置] baseURL=${API_BASE_URL || '(relative /api → Vite proxy)'}`)

// 创建 axios 实例
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
})

// 请求拦截器
api.interceptors.request.use(
  config => {
    const lang = storage.get('lang')
    if (lang === 'zh' || lang === 'en') {
      config.headers['Accept-Language'] = lang
    }

    const token = storage.get('token')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    // 如果是 FormData，删除 Content-Type，让浏览器自动设置
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type']
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  response => {
    const data = response.data
    // 处理统一返回格式
    if (data && typeof data.code !== 'undefined') {
      if (data.code !== 200) {
        return Promise.reject(new Error(data.message || '请求失败'))
      }
      return data.data !== undefined ? data.data : data
    }
    return data
  },
  error => {
    // 401 保持原始 error 透传给下方的"自动续期"拦截器处理（需要 error.response 判断）
    if (error?.response?.status === 401 || error?.response?.data?.code === 401) {
      return Promise.reject(error)
    }
    console.error('API Error:', error)
    const message = error.response?.data?.message || error.message || '网络请求失败'
    const normalized = new Error(message)
    normalized.status = error.response?.status
    normalized.code = error.response?.data?.code
    normalized.response = error.response
    const retryAfter = error.response?.headers?.['retry-after']
    if (retryAfter != null) normalized.retryAfter = Number(retryAfter)
    return Promise.reject(normalized)
  }
)

// ==================== 401 自动刷新令牌 ====================
// 访问令牌 2 小时过期。过期后：
// 1. 有 refreshToken → 静默调用 /api/auth/refresh 换新 token 并重放原请求；
// 2. 无 refreshToken 或刷新失败 → 清除过期登录态，匿名重放一次
//    （公开读接口如地区详情可匿名访问，避免"进入网站一片空白，需退出重登"的问题）。
let refreshingPromise = null

const clearAuthStorage = () => {
  storage.remove('token')
  storage.remove('refreshToken')
  storage.remove('userInfo')
  try {
    localStorage.removeItem('yueyin_user_id')
  } catch (e) { /* ignore */ }
}

// 用 refreshToken 换新 accessToken（走原生 axios，避免被本实例拦截器递归处理）
const doRefresh = async () => {
  const refreshToken = storage.get('refreshToken')
  if (!refreshToken) return null
  // 单飞：并发多个 401 时只发起一次刷新
  if (!refreshingPromise) {
    refreshingPromise = axios
      .post(`${API_BASE_URL}/api/auth/refresh`, { refreshToken }, { timeout: 15000 })
      .then(resp => {
        const body = resp?.data
        const vo = body && body.code === 200 ? body.data : null
        if (!vo || !vo.token) return null
        storage.set('token', vo.token)
        if (vo.refreshToken) storage.set('refreshToken', vo.refreshToken)
        return vo.token
      })
      .catch(() => null)
      .finally(() => {
        refreshingPromise = null
      })
  }
  return refreshingPromise
}

const isUnauthorized = error =>
  error?.response?.status === 401 || error?.response?.data?.code === 401

api.interceptors.response.use(undefined, async error => {
  const config = error?.config
  if (!config || config._retried401 || String(config.url || '').includes('/api/auth/refresh')) {
    throw new Error(error?.response?.data?.message || error.message || '请求失败')
  }
  if (!isUnauthorized(error)) throw error

  // 尝试用 refreshToken 静默续期
  const newToken = await doRefresh()
  if (newToken) {
    config._retried401 = true
    config.headers = { ...(config.headers || {}), Authorization: `Bearer ${newToken}` }
    return api.request(config)
  }

  // 刷新失败：说明登录态彻底失效，清掉过期 token 后匿名重放一次。
  // 公开读接口（地区详情/新闻/资讯等）可匿名访问，可直接成功；
  // 需要登录的接口会再次 401 并正常报错，由页面提示。
  if (storage.get('token')) {
    clearAuthStorage()
    config._retried401 = true
    const headers = { ...(config.headers || {}) }
    delete headers.Authorization
    config.headers = headers
    try {
      return await api.request(config)
    } catch (e) {
      window.dispatchEvent(new CustomEvent('auth-expired'))
      throw new Error(e?.response?.data?.message || '登录已过期，请重新登录')
    }
  }
  throw new Error(error?.response?.data?.message || error.message || '登录已过期，请重新登录')
})

// 通用请求封装
const request = (path, method = 'GET', data = {}, options = {}) => {
  return api.request({
    url: path,
    method,
    data: method !== 'GET' ? data : undefined,
    params: method === 'GET' ? data : undefined,
    ...options
  })
}

// 登录/注册 API
export const AuthAPI = {
  async register(payload) {
    return request('/api/auth/register', 'POST', payload)
  },

  async login(payload) {
    return request('/api/auth/login', 'POST', payload)
  },

  async requestPasswordReset(payload) {
    return request('/api/auth/password-reset/request', 'POST', payload)
  },

  async confirmPasswordReset(payload) {
    return request('/api/auth/password-reset/confirm', 'POST', payload)
  }
}

// 上传文件封装
const uploadFile = (path, file, name = 'file', formData = {}) => {
  const fd = new FormData()
  fd.append(name, file)
  Object.keys(formData).forEach(key => {
    fd.append(key, formData[key])
  })
  
  return api.post(path, fd, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 区域相关 API
export const RegionAPI = {
  async listRegions() {
    return request('/api/regions')
  },

  async detail(regionId) {
    return request(`/api/regions/${regionId}/detail`)
  },

  async guide(regionName) {
    return request(`/api/regions/${encodeURIComponent(regionName)}/guide`)
  }
}

// 粤游灵感相关
export const TravelInspirationAPI = {
  async generate(regionId, payload) {
    return request(`/api/regions/${regionId}/travel-inspirations/generate`, 'POST', payload)
  }
}

// 访问统计：只上报粤地探索简介页，服务端按自然日 + 匿名访客去重
export const MetricsAPI = {
  async recordIntroVisit(visitorId) {
    return request('/api/metrics/page-view', 'POST', {
      visitorId,
      path: '/region-explore/intro'
    })
  }
}

// 热门景点-导游服务（后端可配置，管理后台可编辑）
export const AttractionAPI = {
  async getGuidesByCity(city) {
    try {
      const response = await request(`/api/attractions/guides`, 'GET', city ? { city } : {})
      return response || []
    } catch (error) {
      console.error('获取导游服务失败:', error)
      return []
    }
  }
}

// 资源图片相关
export const AssetAPI = {
  async getImageByCategoryAndName(category, fileName) {
    try {
      const response = await request(`/api/assets/images`, 'GET', {
        category: category,
        keyword: fileName,
        pageSize: 100
      })
      if (response && response.records && response.records.length > 0) {
        const exactMatch = response.records.find(img => 
          img.originalName === fileName || 
          img.originalName.toLowerCase() === fileName.toLowerCase()
        )
        if (exactMatch) {
          return exactMatch.fileUrl
        }
        const fuzzyMatch = response.records.find(img => 
          img.originalName.toLowerCase().includes(fileName.toLowerCase()) ||
          fileName.toLowerCase().includes(img.originalName.toLowerCase())
        )
        if (fuzzyMatch) {
          return fuzzyMatch.fileUrl
        }
        return response.records[0].fileUrl
      }
      return null
    } catch (error) {
      console.error('获取图片失败:', error)
      return null
    }
  },

  async getImagesByCategory(category) {
    try {
      const response = await request(`/api/assets/images`, 'GET', {
        category: category,
        pageSize: 100
      })
      return response?.records || []
    } catch (error) {
      console.error('获取图片列表失败:', error)
      return []
    }
  }
}

// 图片/地区展示相关（兼容旧命名）
export const ImageAPI = {
  async getLoadingImages() {
    try {
      const images = await AssetAPI.getImagesByCategory('启动页')
      const imageMap = {}
      
      if (images && images.length > 0) {
        images.forEach(img => {
          const name = img.originalName.toLowerCase()
          if (name.includes('背景') || name.includes('background') || name.includes('背景 拷贝')) {
            imageMap.background = img.fileUrl
          }
          if (name.includes('图层') || name.includes('title') || name.includes('标题') || name.includes('图层 2')) {
            imageMap.title = img.fileUrl
          }
          if (name.includes('进度条') || name.includes('progress') || name.includes('loading')) {
            imageMap.progress = img.fileUrl
          }
        })
      }
      
      if (imageMap.background && imageMap.title && imageMap.progress) {
        return imageMap
      }
      
      // 使用默认图片
      return {
        background: '/images/banner-bg.png',
        title: '/images/avatar.png',
        progress: '/images/avatar.png'
      }
    } catch (error) {
      console.error('获取启动页图片失败:', error)
      return {
        background: '/images/banner-bg.png',
        title: '/images/avatar.png',
        progress: '/images/avatar.png'
      }
    }
  },

  // 暂时注释掉后端API调用，改为使用本地静态资源
  async getRegionExploreImages() {
    // 后端API调用已注释，请使用本地静态资源
    // 图片请放在 public/images/ 目录下
    // 
    // const data = await RegionAPI.listRegions().catch(() => null)
    // if (!data || !data.regions) {
    //   return {
    //     mapBg: '/images/banner-bg.png',
    //     ipCharacter: '/images/ip-character.png',
    //     regions: []
    //   }
    // }
    //
    // const formattedRegions = data.regions.map((region) => ({
    //   id: region.id,
    //   name: region.name,
    //   landmark: {
    //     src: region.icon,
    //     left: region.left || '50%',
    //     top: region.top || '50%',
    //     width: '180rpx'
    //   },
    //   nameImage: region.nameImage ? {
    //     src: region.nameImage,
    //     left: region.nameImageLeft || (region.left || '50%'),
    //     top: region.nameImageTop || (region.top ? `${parseFloat(region.top) + 6}%` : '56%'),
    //     width: '150rpx'
    //   } : null
    // }))
    //
    // let mapBg = '/images/banner-bg.png'
    // let ipCharacter = '/images/ip-character.png'
    // 
    // try {
    //   // 优先查找横版地图背景图（粤地探索背景）
    //   const exploreImages = await AssetAPI.getImagesByCategory('粤地探索').catch(() => [])
    //   if (exploreImages && exploreImages.length > 0) {
    //     exploreImages.forEach(img => {
    //       const name = img.originalName.toLowerCase()
    //       // 查找横版地图背景图（可能命名为：地图、背景、map、bg、region-explore等）
    //       if (name.includes('地图') || name.includes('背景') || name.includes('map') || 
    //           name.includes('bg') || name.includes('region') || name.includes('explore') ||
    //           name === '13.jpeg' || name === '13.jpg' || (name.includes('13') && (name.includes('.jpeg') || name.includes('.jpg')))) {
    //         mapBg = img.fileUrl
    //       }
    //       // 查找IP角色图片
    //       if (name.includes('ip') || name.includes('角色') || name.includes('character') ||
    //           name === '12.png' || (name.includes('12') && name.includes('.png'))) {
    //         ipCharacter = img.fileUrl
    //       }
    //     })
    //   }
    //   
    //   // 如果没找到，再从首页图片中查找
    //   if (mapBg === '/images/banner-bg.png' || ipCharacter === '/images/ip-character.png') {
    //     const homeImages = await AssetAPI.getImagesByCategory('首页').catch(() => [])
    //     if (homeImages && homeImages.length > 0) {
    //       homeImages.forEach(img => {
    //         const name = img.originalName.toLowerCase()
    //         if (mapBg === '/images/banner-bg.png' && 
    //             (name === '13.jpeg' || name === '13.jpg' || (name.includes('13') && (name.includes('.jpeg') || name.includes('.jpg'))))) {
    //           mapBg = img.fileUrl
    //         }
    //         if (ipCharacter === '/images/ip-character.png' && 
    //             (name === '12.png' || (name.includes('12') && name.includes('.png')))) {
    //           ipCharacter = img.fileUrl
    //         }
    //       })
    //     }
    //   }
    // } catch (error) {
    //   console.error('获取图片失败:', error)
    // }
    //
    // return {
    //   mapBg: mapBg,
    //   ipCharacter: ipCharacter,
    //   regions: formattedRegions
    // }

    // 返回本地静态资源路径（请将图片放在 public/images/ 目录下）
    return {
      mapBg: '/images/region-explore-bg.webp', // 横版地图背景图（与管理后台「粤地探索/网站封面」一致）
      ipCharacter: '/images/ip-character.png', // IP角色图片
      regions: [] // 地区数据在 RegionExplore.vue 中直接定义
    }
  },

  async getRegionDetail(regionId) {
    const data = await RegionAPI.detail(regionId).catch(() => null)
    const regionInfo = data?.regionInfo

    if (!regionInfo) {
      return {
        featureImages: [],
        regionInfo: {
          name: '',
          desc: '',
          ip: '/images/avatar.png',
          clothing: [],
          food: [],
          landmarks: [],
          activities: []
        }
      }
    }

    const featureImages = (regionInfo.features || []).map((feature, index) => ({
      id: feature.id || index,
      name: feature.title || feature.name || `特色${index + 1}`,
      desc: feature.description || feature.desc || '',
      image: feature.image || `/images/topic${index + 1}.png`
    }))

    return {
      featureImages,
      regionInfo: {
        id: regionInfo.id,
        name: regionInfo.name,
        desc: regionInfo.desc,
        ip: regionInfo.ip || '/images/avatar.png',
        clothing: regionInfo.clothing || [],
        food: regionInfo.food || [],
        landmarks: regionInfo.landmarks || [],
        feature: regionInfo.feature || [],
        activities: regionInfo.activities || []
      }
    }
  },

  async getHomeRegions() {
    const listData = await RegionAPI.listRegions().catch(() => null)
    const regions = listData?.regions || []
    if (!regions.length) {
      return {
        regions: ['广州', '佛山', '潮汕', '客家', '香港', '澳门'],
        currentRegion: null,
        regionData: []
      }
    }

    const regionNames = regions.map((r) => r.name)
    const firstRegionId = regions[0].id
    const detail = await ImageAPI.getRegionDetail(firstRegionId)

    const formattedCurrent = {
      id: detail.regionInfo.id,
      name: detail.regionInfo.name,
      ip: {
        image: detail.regionInfo.ip || '/images/avatar.png',
        name: `阿${detail.regionInfo.name?.charAt(0) || ''}`,
        desc: '地区文化使者',
        tags: ['岭南文化', '传统文化', '地方特色']
      },
      features: detail.featureImages.map((feature, index) => ({
        type: ['cloth', 'food', 'building', 'culture'][index % 4],
        image: feature.image || `/images/topic${index + 1}.png`,
        name: feature.name,
        desc: feature.desc
      })),
      culture: {
        title: `${detail.regionInfo.name || ''}的文化底蕴`,
        desc: detail.regionInfo.desc || '',
        image: '/images/banner-bg.png'
      },
      stories: [
        { id: 1, title: `${detail.regionInfo.name}的传说`, image: '/images/topic1.png', desc: `关于${detail.regionInfo.name}的故事`, views: 12893 },
        { id: 2, title: `${detail.regionInfo.name}的文化特色`, image: '/images/topic2.png', desc: `${detail.regionInfo.name}有着独特的文化特色`, views: 8765 },
        { id: 3, title: `${detail.regionInfo.name}的传统习俗`, image: '/images/topic3.png', desc: `${detail.regionInfo.name}的传统习俗丰富多彩`, views: 15234 }
      ]
    }

    return {
      regions: regionNames,
      currentRegion: formattedCurrent,
      regionData: regions
    }
  },

  // 根据名称获取详情（需要传入包含 id 的 regions 数据）
  async getRegionDetailByName(regionName, regions = []) {
    const target = regions.find((r) => r.name === regionName)
    if (!target) {
      return null
    }
    const detail = await ImageAPI.getRegionDetail(target.id)

    return {
      id: detail.regionInfo.id,
      name: detail.regionInfo.name,
      ip: {
        image: detail.regionInfo.ip || '/images/avatar.png',
        name: `阿${detail.regionInfo.name?.charAt(0) || ''}`,
        desc: '地区文化使者',
        tags: ['岭南文化', '传统文化', '地方特色']
      },
      features: detail.featureImages,
      culture: {
        title: `${detail.regionInfo.name}的文化底蕴`,
        desc: detail.regionInfo.desc || '',
        image: '/images/banner-bg.png'
      },
      stories: [
        { id: 1, title: `${detail.regionInfo.name}的传说`, image: '/images/topic1.png', desc: `关于${detail.regionInfo.name}的故事`, views: 12893 },
        { id: 2, title: `${detail.regionInfo.name}的文化特色`, image: '/images/topic2.png', desc: `${detail.regionInfo.name}有着独特的文化特色`, views: 8765 },
        { id: 3, title: `${detail.regionInfo.name}的传统习俗`, image: '/images/topic3.png', desc: `${detail.regionInfo.name}的传统习俗丰富多彩`, views: 15234 }
      ],
      clothing: detail.regionInfo.clothing,
      food: detail.regionInfo.food,
      landmarks: detail.regionInfo.landmarks
    }
  }
}

// 聊天相关
export const ChatAPI = {
  async sendMessage(payload) {
    return request('/api/chat/send', 'POST', payload)
  },

  async sendMessageStream(payload, options = {}) {
    const url = `${API_BASE_URL}/api/chat/send/stream`
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
      ...(options.headers || {})
    }

    const lang = storage.get('lang')
    if (lang === 'zh' || lang === 'en') {
      headers['Accept-Language'] = lang
    }

    const token = storage.get('token')
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    return fetchSse(url, payload, headers, options)
  },

  async sendWebMessageStream(payload, options = {}) {
    const url = `${API_BASE_URL}/api/chat/web/send/stream`
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
      ...(options.headers || {})
    }

    const lang = storage.get('lang')
    if (lang === 'zh' || lang === 'en') {
      headers['Accept-Language'] = lang
    }

    const token = storage.get('token')
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    return fetchSse(url, payload, headers, options)
  },

  async getHistory(params) {
    return request('/api/chat/history', 'GET', params)
  },

  async analyzePronunciation(payload) {
    return request('/api/chat/pronunciation/analyze', 'POST', payload)
  }
}

// 用户相关
export const UserAPI = {
  async getAiQuota() {
    return request('/api/user/ai-quota')
  },

  async checkChatLimit(userId) {
    return request('/api/user/chat-limit', 'GET', { userId })
  },

  async updateChatCount(payload) {
    return request('/api/user/update-chat-count', 'POST', payload)
  }
}

const fetchSse = async (url, payload, headers, options) => {
  const response = await fetch(url, {
    ...options,
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  })
  if (response.ok) return response

  let data = null
  try {
    data = await response.json()
  } catch (e) {
    data = null
  }
  const error = new Error(data?.message || `请求失败（HTTP ${response.status}）`)
  error.status = response.status
  error.code = data?.code
  error.response = {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
    data
  }
  const retryAfter = response.headers?.get?.('retry-after')
  if (retryAfter != null) error.retryAfter = Number(retryAfter)
  throw error
}

// 消息收藏相关
export const MessageAPI = {
  async collectMessage(payload) {
    return request('/api/messages/collect', 'POST', payload)
  },

  async getCollectedMessages(params) {
    return request('/api/messages/collected', 'GET', params)
  }
}

// 个人中心：浏览量 / 点赞收藏 / 景点预约
export const PersonalAPI = {
  // 当前登录用户ID（优先 userInfo.id，其次 yueyin_user_id）
  getUserId() {
    try {
      const info = storage.get('userInfo')
      const raw = info?.id ?? localStorage.getItem('yueyin_user_id')
      return raw != null && String(raw) !== '' ? String(raw) : ''
    } catch (e) {
      return ''
    }
  },

  // 文章浏览量 +1，返回自增后的值（失败返回 null，由页面走本地兜底）
  async viewArticle(url) {
    if (!url) return null
    try {
      const res = await api.post('/api/rss-articles/view', null, { params: { url } })
      const n = typeof res === 'number' ? res : Number(res?.views ?? res)
      return Number.isFinite(n) ? n : null
    } catch (e) {
      console.error('浏览量自增失败:', e)
      return null
    }
  },

  // 切换点赞 / 收藏：{ userId, targetType, targetId, action, 快照字段 }
  async toggleInteraction(payload) {
    return api.post('/api/user-interaction/toggle', {
      userId: PersonalAPI.getUserId(),
      targetType: payload.targetType || 'article',
      ...payload
    })
  },

  // 批量查询当前用户点赞/收藏状态（请求失败返回 null，调用方据此保留本地缓存）
  async getInteractionStates(targetType, ids) {
    const list = (ids || []).filter(Boolean)
    if (!list.length) return {}
    try {
      const res = await api.get('/api/user-interaction/states', {
        params: { targetType: targetType || 'article', ids: [...new Set(list)].join(',') }
      })
      return res || {}
    } catch (e) {
      console.error('查询点赞收藏状态失败:', e)
      return null
    }
  },

  // 我的点赞 / 收藏列表（action: like | collect，空表示全部）
  async listInteractions(action) {
    try {
      const res = await api.get('/api/user-interaction/list', {
        params: { targetType: 'article', action: action || undefined }
      })
      return res || []
    } catch (e) {
      console.error('获取点赞收藏列表失败:', e)
      return []
    }
  },

  async interactionSummary() {
    try {
      const res = await api.get('/api/user-interaction/summary')
      return res || {}
    } catch (e) {
      return {}
    }
  },

  // 景点预约
  async createBooking(payload) {
    return api.post('/api/bookings', {
      userId: PersonalAPI.getUserId(),
      peopleCount: 1,
      ...payload
    })
  },

  async listBookings(status) {
    try {
      const res = await api.get('/api/bookings/list', { params: status ? { status } : {} })
      return res || []
    } catch (e) {
      console.error('获取预约列表失败:', e)
      return []
    }
  },

  async cancelBooking(id) {
    return api.post(`/api/bookings/${id}/cancel`)
  },

  // 个人资料（网站个人中心）
  async getProfile() {
    try {
      return await api.get('/api/user-profile')
    } catch (e) {
      return null
    }
  },

  async updateProfile(payload) {
    return api.put('/api/user-profile', {
      userId: PersonalAPI.getUserId(),
      ...payload
    })
  },

  async uploadAvatar(file) {
    const res = await uploadFile('/api/upload/image', file, 'image', {
      userId: PersonalAPI.getUserId() || 'web-user'
    })
    return res?.imageUrl || ''
  }
}

// 上传相关
export const UploadAPI = {
  async uploadImage(file, userId = 'demo-user') {
    return uploadFile('/api/upload/image', file, 'image', { userId })
  },

  async uploadVoice(file, userId = 'demo-user') {
    return uploadFile('/api/upload/voice', file, 'voice', { userId })
  }
}

// 语音相关（语音转文字）
export const SpeechAPI = {
  async transcribe(file, userId = 'demo-user') {
    return uploadFile('/api/chat/transcribe', file, 'audio', { userId })
  }
}

// 新闻相关API
export const NewsAPI = {
  // 目标城市列表
  targetCities: [
    'jiangmen',
    'zhuhai',
    'zhaoqing',
    'zhongshan',
    'guangzhou',
    'shenzhen',
    'macau',
    'hong_kong',
    'dongguan',
    'huizhou',
    'foshan'
  ],

  getCityNameZh(cityKey) {
    try {
      const zhMessages = i18n?.global?.getLocaleMessage?.('zh')
      const zhCity = zhMessages?.cities?.[cityKey]
      return zhCity || cityKey
    } catch (e) {
      return cityKey
    }
  },

  /**
   * 获取城市新闻
   * @param {string} city - 城市名称
   * @param {string} keyword - 关键词（null表示不限制）
   * @param {number} page - 页码
   * @param {number} pageSize - 每页数量
   */
  async getCityNews(city, keyword = null, page = 1, pageSize = 10) {
    try {
      // 方案1: 使用后端代理（推荐）- 避免跨域问题
      return request('/api/news/city', 'GET', {
        city: city,
        keyword: keyword || undefined, // 如果为null或空字符串，传递undefined
        page,
        pageSize
      })
    } catch (error) {
      console.error('获取城市新闻失败:', error)
      // 如果后端API不可用，返回模拟数据
      return this.getMockNews(this.getCityNameZh(city), keyword, page, pageSize)
    }
  },

  /**
   * 获取所有目标城市的新闻
   * @param {string} keyword - 关键词（null表示不限制）
   * @param {number} page - 页码
   * @param {number} pageSize - 每页数量（每个城市）
   */
  async getAllCitiesNews(keyword = null, page = 1, pageSize = 5) {
    try {
      return request('/api/news/cities', 'GET', {
        cities: this.targetCities.join(','),
        keyword: keyword || undefined, // 如果为null或空字符串，传递undefined
        page,
        pageSize
      })
    } catch (error) {
      console.error('获取所有城市新闻失败:', error)
      // 返回模拟数据
      const allNews = []
      this.targetCities.forEach(city => {
        const cityNews = this.getMockNews(this.getCityNameZh(city), keyword, page, pageSize)
        allNews.push(...cityNews)
      })
      return allNews
    }
  },

  /**
   * 获取新闻详情
   * @param {string} newsId - 新闻ID或uniquekey
   */
  async getNewsDetail(newsId) {
    try {
      // 优先使用uniquekey调用后端API获取详情
      return request(`/api/news/${newsId}`)
    } catch (error) {
      console.error('获取新闻详情失败:', error)
      // 如果后端API不可用，返回模拟数据
      return this.getMockNewsDetail(newsId)
    }
  },

  async syncRssArticlesToDb(params = {}) {
    return request('/api/rss-articles/sync', 'POST', params)
  },

  async getRssArticlesFromDb(params = {}) {
    return request('/api/rss-articles', 'GET', params)
  },

  async getRssArticleDetailFromDb(url) {
    return request('/api/rss-articles/detail', 'GET', { url })
  },

  /**
   * 模拟新闻数据（用于演示和测试）
   */
  getMockNews(city, keyword, page, pageSize) {
    const mockNews = []
    const keywords = ['自然风光', '旅游', '景点', '生态', '公园', '山水', '海滨']
    const titles = [
      `${city}${keyword}新发现：探索城市最美风景线`,
      `走进${city}：感受${keyword}的独特魅力`,
      `${city}${keyword}推荐：这些地方值得一去`,
      `发现${city}之美：${keyword}景点全攻略`,
      `${city}${keyword}资讯：最新旅游动态`,
      `领略${city}${keyword}：自然与人文的完美融合`,
      `${city}${keyword}指南：不可错过的美景`,
      `探秘${city}：${keyword}背后的故事`
    ]

    const contents = [
      `这里是关于${city}${keyword}的详细内容。${city}作为粤港澳大湾区的重要城市，拥有丰富的${keyword}资源，吸引了众多游客前来探索。这里不仅有美丽的自然景观，还有深厚的历史文化底蕴。`,
      `近年来，${city}在${keyword}方面取得了显著的发展。政府加大了对相关产业的投入，不断完善基础设施，提升服务质量，为游客提供了更好的体验。`,
      `专家表示，${city}的${keyword}资源具有独特的优势，未来有望成为区域旅游的热门目的地。游客可以在这里感受到独特的岭南文化魅力。`,
      `除了传统的${keyword}景点，${city}还推出了许多创新的旅游项目，如生态旅游、文化体验等，为游客提供了更多选择。`,
      `随着交通设施的不断完善，前往${city}旅游变得更加便捷。无论是自驾游还是公共交通，都能轻松到达各个${keyword}景点。`
    ]

    for (let i = 0; i < pageSize; i++) {
      const index = (page - 1) * pageSize + i
      mockNews.push({
        id: `${city}_${index}`,
        title: titles[index % titles.length],
        content: contents[index % contents.length],
        fullContent: contents[index % contents.length] + `\n\n更多关于${city}${keyword}的信息，请持续关注我们的更新。我们将为您带来最新的旅游资讯和景点推荐。`,
        city: city,
        keyword: keyword,
        source: `${city}日报`,
        author: '小编',
        publishTime: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
        image: `/images/topic${(index % 3) + 1}.png`,
        url: `#`,
        views: Math.floor(Math.random() * 10000) + 1000,
        likes: Math.floor(Math.random() * 500) + 50,
        comments: Math.floor(Math.random() * 200) + 10
      })
    }
    return mockNews
  },

  /**
   * 模拟新闻详情数据
   */
  getMockNewsDetail(newsId) {
    const [city, index] = newsId.split('_')
    const keyword = '自然风光'
    return {
      id: newsId,
      title: `${city}${keyword}新发现：探索城市最美风景线`,
      content: `这里是关于${city}${keyword}的详细内容。${city}作为粤港澳大湾区的重要城市，拥有丰富的${keyword}资源，吸引了众多游客前来探索。`,
      fullContent: `这里是关于${city}${keyword}的详细内容。${city}作为粤港澳大湾区的重要城市，拥有丰富的${keyword}资源，吸引了众多游客前来探索。这里不仅有美丽的自然景观，还有深厚的历史文化底蕴。\n\n近年来，${city}在${keyword}方面取得了显著的发展。政府加大了对相关产业的投入，不断完善基础设施，提升服务质量，为游客提供了更好的体验。\n\n专家表示，${city}的${keyword}资源具有独特的优势，未来有望成为区域旅游的热门目的地。游客可以在这里感受到独特的岭南文化魅力。`,
      city: city,
      keyword: keyword,
      source: `${city}日报`,
      author: '小编',
      publishTime: new Date().toISOString(),
      image: `/images/topic${(parseInt(index) % 3) + 1}.png`,
      url: `#`,
      views: Math.floor(Math.random() * 10000) + 1000,
      likes: Math.floor(Math.random() * 500) + 50,
      comments: Math.floor(Math.random() * 200) + 10
    }
  }
}

export default api
