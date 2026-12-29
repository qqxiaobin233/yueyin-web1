<template>
  <div class="region-news-page">
    <div class="news-header">
      <h2 class="page-title">{{ t('news.title') }}</h2>
      <p class="page-tip">{{ t('news.subtitle') }}</p>
      
      <!-- 搜索栏 -->
      <div class="search-bar">
        <input
          v-model="searchKeyword"
          type="text"
          :placeholder="t('news.searchPlaceholder')"
          class="search-input"
          @keyup.enter="handleSearch"
        />
        <button @click.prevent="handleSearch" class="search-btn" type="button">🔍</button>
      </div>
      
      <!-- 筛选栏 -->
      <div class="filter-bar">
        <div class="filter-group">
          <label>{{ t('news.cityFilter') }}</label>
          <select v-model="selectedCity" @change="loadNews" class="filter-select">
            <option value="">{{ t('news.allCities') }}</option>
            <option v-for="city in cities" :key="city" :value="city">{{ t('cities.' + city) }}</option>
          </select>
        </div>
        
        <div class="filter-group">
          <label>{{ t('news.keyword') }}</label>
          <select v-model="selectedKeyword" @change="loadNews" class="filter-select">
            <option value="">{{ t('news.allKeywords') }}</option>
            <option value="nature">{{ t('news.keywordOptions.nature') }}</option>
            <option value="travel">{{ t('news.keywordOptions.travel') }}</option>
            <option value="attraction">{{ t('news.keywordOptions.attraction') }}</option>
            <option value="ecology">{{ t('news.keywordOptions.ecology') }}</option>
            <option value="park">{{ t('news.keywordOptions.park') }}</option>
          </select>
        </div>
        
        <button @click="refreshNews" class="refresh-btn" :disabled="loading">
          <span v-if="loading">{{ t('news.loading') }}</span>
          <span v-else>{{ t('news.refresh') }}</span>
        </button>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading && newsList.length === 0" class="loading-container">
      <div class="loading-spinner"></div>
      <p>{{ t('news.loadingNews') }}</p>
    </div>

    <!-- 新闻列表 -->
    <div v-else-if="newsList.length > 0" class="news-list">
      <div 
        v-for="news in pagedNews" 
        :key="news.id" 
        class="news-item"
        @click="viewNewsDetail(news)"
      >
        <div class="news-image">
          <img 
            :src="getNewsImage(news)" 
            :alt="news.title"
            @error="handleImageError"
            loading="lazy"
          />
        </div>
        <div class="news-content">
          <div class="news-meta">
            <span class="news-city">{{ news.city }}</span>
            <span class="news-source">{{ news.source }}</span>
            <span class="news-time">{{ formatTime(news.publishTime) }}</span>
          </div>
          <h3 class="news-title">{{ news.title }}</h3>
          <p class="news-desc">{{ news.content }}</p>
          <div class="news-stats">
            <span class="stat-item">👁 {{ formatNumber(news.views) }}</span>
            <span class="stat-item">👍 {{ formatNumber(news.likes) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-else class="empty-container">
      <p>{{ t('news.empty') }}</p>
      <button @click="loadNews" class="retry-btn">{{ t('news.retry') }}</button>
    </div>

    <!-- 分页 -->
    <div v-if="newsList.length > 0 && totalPages > 1" class="pagination">
      <button 
        @click="changePage(currentPage - 1)" 
        :disabled="currentPage === 1"
        class="page-btn"
      >
        {{ t('news.prev') }}
      </button>
      <span class="page-info">{{ t('news.page', { current: currentPage, total: totalPages }) }}</span>
      <button 
        @click="changePage(currentPage + 1)" 
        :disabled="currentPage === totalPages"
        class="page-btn"
      >
        {{ t('news.next') }}
      </button>
    </div>

    <!-- 新闻详情弹窗 -->
    <NewsDetailModal
      :visible="showDetailModal"
      @update:visible="showDetailModal = $event"
      :news="selectedNews"
      :liked="Boolean(selectedNews && interactionFlag(selectedNews, 'like'))"
      :collected="Boolean(selectedNews && interactionFlag(selectedNews, 'collect'))"
      @like="handleLike"
      @collect="handleCollect"
      @share="handleShare"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { NewsAPI, PersonalAPI } from '@/api/index'
import NewsDetailModal from '@/components/NewsDetailModal.vue'
import { useI18n } from 'vue-i18n'
import { storage } from '@/utils/storage'

const { t, locale } = useI18n()

const getKeywordZh = (keywordKey) => {
  const zhMap = {
    nature: 'news.keywordOptions.nature',
    travel: 'news.keywordOptions.travel',
    attraction: 'news.keywordOptions.attraction',
    ecology: 'news.keywordOptions.ecology',
    park: 'news.keywordOptions.park'
  }
  const key = zhMap[keywordKey]
  return key ? t(key, {}, { locale: 'zh' }) : keywordKey
}

const getLocaleDateString = () => {
  if (locale.value === 'en') return 'en-US'
  return 'zh-CN'
}

// 目标城市列表
const cities = ref(NewsAPI.targetCities)

// 筛选条件
const selectedCity = ref('')
const selectedKeyword = ref('') // 默认为空（全部），不限制关键词
const searchKeyword = ref('')

// 新闻数据
const allNewsList = ref([]) // 存储所有新闻数据
const newsList = ref([]) // 搜索/筛选后的完整列表
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const totalPages = ref(1)

// 避免数据库为空时重复自动同步导致循环
const autoSyncedOnce = ref(false)

// 当前页展示列表（后端已分页，此处不再二次裁剪）
const pagedNews = computed(() => newsList.value)

// 详情弹窗
const showDetailModal = ref(false)
const selectedNews = ref(null)

// ============ 浏览量 / 点赞 / 收藏（本地兜底 + 后端持久化） ============
const VIEWS_STORE_KEY = 'article_views_map'
// 互动缓存按用户隔离（避免换号后读到上一个账号的点赞收藏），未登录归入 guest
const interactionStoreKey = () => `article_interaction_map_${PersonalAPI.getUserId() || 'guest'}`

// 文章唯一键（NewsVO 中 id 与 url 相同，均为原文链接）
const keyOf = (news) => news?.url || news?.id || ''
// 记录到后端的 targetId：固定用原文链接
const targetIdOf = (news) => news?.url || news?.id || ''

// 本地浏览量计数（后端统计列未迁移时也能正常累加并持久化）
const localViews = ref(storage.get(VIEWS_STORE_KEY) || {})
// 后端返回的点赞/收藏状态 { key: { like: true, collect: false } }
const interactionMap = ref(storage.get(interactionStoreKey()) || {})
// 点赞数本地最近一次服务端值 { key: number }
const localLikes = ref({})

const persistViews = () => storage.set(VIEWS_STORE_KEY, localViews.value)
const persistInteraction = () => storage.set(interactionStoreKey(), interactionMap.value)

const interactionFlag = (news, action) => !!interactionMap.value[keyOf(news)]?.[action]

const setItemStat = (key, field, value) => {
  ;[...allNewsList.value, ...newsList.value].forEach((n) => {
    if (keyOf(n) === key) n[field] = value
  })
}

/**
 * 进入页面/刷新后同步：浏览量取本地与后端较大值，并拉取当前用户点赞收藏状态
 */
const syncArticleStats = async () => {
  const list = allNewsList.value.filter((n) => keyOf(n))
  if (!list.length) return

  let viewsChanged = false
  list.forEach((n) => {
    const key = keyOf(n)
    const serverViews = Number(n.views || 0)
    const local = Number(localViews.value[key] || 0)
    if (serverViews > local) {
      localViews.value[key] = serverViews
      viewsChanged = true
    }
    const shown = Math.max(local, serverViews)
    if (shown !== serverViews) n.views = shown
  })
  if (viewsChanged) persistViews()

  // 已登录：以后端状态为准（后端没有记录就是未点赞/未收藏，不再回退旧缓存，
  // 避免新账号读到上一个账号的点赞收藏）；未登录：保留本地缓存（游客本地体验）
  if (PersonalAPI.getUserId()) {
    try {
      const states = await PersonalAPI.getInteractionStates('article', list.map((n) => targetIdOf(n)))
      // 请求失败（states 为 null）时保留本地现有状态，避免把已点赞/收藏清空
      if (states) {
        const merged = {}
        list.forEach((n) => {
          const key = keyOf(n)
          const backend = states?.[targetIdOf(n)] || null
          merged[key] = {
            like: !!backend?.like,
            collect: !!backend?.collect
          }
        })
        interactionMap.value = merged
        persistInteraction()
      }
    } catch (e) {
      // 请求失败保留现有状态
    }
  }
  applySearchFilter()
}

// 加载新闻（优先从数据库读取分页）
const loadNews = async () => {
  loading.value = true
  try {
    const keywordKey = selectedKeyword.value && selectedKeyword.value.trim() ? selectedKeyword.value.trim() : null
    const keyword = keywordKey ? getKeywordZh(keywordKey) : null

    const params = {
      city: selectedCity.value || undefined,
      keyword: keyword || undefined,
      page: currentPage.value,
      pageSize: pageSize.value
    }

    const pageRes = await NewsAPI.getRssArticlesFromDb(params)
    const records = pageRes?.records || []
    const total = pageRes?.total || 0

    // 如果数据库还没有任何数据（首次使用），自动触发一次同步入库
    if (!autoSyncedOnce.value && currentPage.value === 1 && total === 0) {
      autoSyncedOnce.value = true
      try {
        await NewsAPI.syncRssArticlesToDb({
          maxPages: 5,
          pageSize: 20
        })
      } catch (e) {
        console.error('自动同步RSS文章到数据库失败:', e)
      }

      const retryRes = await NewsAPI.getRssArticlesFromDb(params)
      const retryRecords = retryRes?.records || []
      const retryTotal = retryRes?.total || 0

    allNewsList.value = retryRecords
    await syncArticleStats()
    totalPages.value = Math.max(1, Math.ceil(retryTotal / pageSize.value))
    return
  }

  allNewsList.value = records
  await syncArticleStats()
  totalPages.value = Math.max(1, Math.ceil(total / pageSize.value))
  } catch (error) {
    console.error('加载新闻失败:', error)
    allNewsList.value = []
    newsList.value = []
    totalPages.value = 1
  } finally {
    loading.value = false
  }
}

// 应用搜索筛选（前端模糊搜索）
const applySearchFilter = () => {
  if (!searchKeyword.value || !searchKeyword.value.trim()) {
    newsList.value = allNewsList.value
    return
  }
  
  const keyword = searchKeyword.value.toLowerCase().trim()
  // 模糊搜索：检查标题、内容、城市、来源等字段
  newsList.value = allNewsList.value.filter(news => {
    const title = (news.title || '').toLowerCase()
    const content = (news.content || '').toLowerCase()
    const city = (news.city || '').toLowerCase()
    const source = (news.source || '').toLowerCase()
    const author = (news.author || '').toLowerCase()
    
    // 支持多关键词搜索（空格分隔）
    const keywords = keyword.split(/\s+/).filter(k => k.length > 0)
    
    // 如果只有一个关键词，直接匹配
    if (keywords.length === 1) {
      return title.includes(keywords[0]) ||
             content.includes(keywords[0]) ||
             city.includes(keywords[0]) ||
             source.includes(keywords[0]) ||
             author.includes(keywords[0])
    }
    
    // 多个关键词时，只要匹配任意一个即可（OR逻辑）
    return keywords.some(k => 
      title.includes(k) ||
      content.includes(k) ||
      city.includes(k) ||
      source.includes(k) ||
      author.includes(k)
    )
  })

  currentPage.value = 1
  totalPages.value = 1
  console.log(`搜索"${searchKeyword.value}"，找到${newsList.value.length}条新闻`)
}

// 搜索处理
const handleSearch = (event) => {
  if (event) {
    event.preventDefault()
    event.stopPropagation()
  }
  
  console.log('搜索关键词:', searchKeyword.value)
  
  // 重置页码
  currentPage.value = 1
  
  // 如果有搜索关键词，对已加载的新闻进行前端筛选
  // 如果没有搜索关键词，显示所有已加载的新闻
  applySearchFilter()
  
  // 更新分页信息
  totalPages.value = Math.max(1, Math.ceil(newsList.value.length / pageSize.value))
  
  // 如果筛选后没有结果，提示用户
  if (searchKeyword.value && searchKeyword.value.trim() && newsList.value.length === 0) {
    console.log('未找到匹配的新闻，请尝试其他关键词')
  }
}

// 刷新新闻：重置筛选和搜索条件，并触发后端同步入库
const refreshNews = async () => {
  selectedCity.value = ''
  selectedKeyword.value = ''
  searchKeyword.value = ''
  currentPage.value = 1

  loading.value = true
  try {
    await NewsAPI.syncRssArticlesToDb({
      maxPages: 5,
      pageSize: 20
    })
  } catch (e) {
    console.error('同步RSS文章到数据库失败:', e)
  } finally {
    loading.value = false
  }

  loadNews()
}

// 从新闻对象中获取封面图（优先后端image，其次从fullContent里提取首图）
// 支持懒加载图片（data-src）和普通图片（src）
const getNewsImage = (news) => {
  if (!news) return '/images/topic1.png'
  if (news.image && news.image !== '#' && !news.image.includes('default-img.jpg')) return news.image
  if (news.fullContent) {
    try {
      const div = document.createElement('div')
      div.innerHTML = news.fullContent
      // 优先查找懒加载图片（data-src）
      let img = div.querySelector('img[data-src]')
      if (img) {
        const dataSrc = img.getAttribute('data-src')
        if (dataSrc && !dataSrc.includes('default-img.jpg') && !dataSrc.includes('placeholder')) {
          return dataSrc
        }
      }
      // 其次查找普通图片（src）
      img = div.querySelector('img[src]')
      if (img) {
        const src = img.getAttribute('src')
        if (src && !src.includes('default-img.jpg') && !src.includes('placeholder')) {
          return src
        }
      }
    } catch (e) {
      console.error('解析新闻图片失败:', e)
    }
  }
  return '/images/topic1.png'
}

// 切换页码（分页需重新请求）
const changePage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    loadNews()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

// 进入详情：浏览量 +1（先本地累加立即展示，再写后端持久化）
const bumpViews = async (news) => {
  const key = keyOf(news)
  if (!key) return
  const cur = Number(news.views || localViews.value[key] || 0)
  const next = cur + 1
  localViews.value[key] = next
  persistViews()
  setItemStat(key, 'views', next)
  if (selectedNews.value && keyOf(selectedNews.value) === key) {
    selectedNews.value.views = next
  }

  const serverViews = await PersonalAPI.viewArticle(news.url || news.id)
  if (typeof serverViews === 'number' && serverViews > next) {
    localViews.value[key] = serverViews
    persistViews()
    setItemStat(key, 'views', serverViews)
    if (selectedNews.value && keyOf(selectedNews.value) === key) {
      selectedNews.value.views = serverViews
    }
  }
}

// 查看新闻详情
const viewNewsDetail = async (news) => {
  bumpViews(news)
  if (news?.url && !news.fullContent) {
    try {
      const detail = await NewsAPI.getRssArticleDetailFromDb(news.url)
      selectedNews.value = detail ? { ...news, ...detail } : news
    } catch (error) {
      console.error('获取新闻详情失败:', error)
      selectedNews.value = news
    }
  } else {
    selectedNews.value = news
  }
  if (selectedNews.value) {
    selectedNews.value.views = localViews.value[keyOf(selectedNews.value)] ?? selectedNews.value.views
  }
  showDetailModal.value = true
}

// 点赞/收藏统一落库（后端不可用时保留本地状态，刷新后依然有效）
const syncInteraction = async (news, action, active) => {
  const key = keyOf(news)
  const entry = { ...(interactionMap.value[key] || {}) }
  entry[action] = active
  interactionMap.value = { ...interactionMap.value, [key]: entry }
  persistInteraction()

  const targetId = targetIdOf(news)
  if (!targetId) return null

  try {
    const res = await PersonalAPI.toggleInteraction({
      targetType: 'article',
      targetId,
      action,
      title: news.title,
      summary: news.content,
      coverImage: news.image,
      city: news.city,
      source: news.source,
      url: news.url || targetId
    })
    if (!res) return null
    if (typeof res.active === 'boolean' && res.active !== active) {
      const fixed = { ...(interactionMap.value[key] || {}) }
      fixed[action] = res.active
      interactionMap.value = { ...interactionMap.value, [key]: fixed }
      persistInteraction()
    }
    // 后端返回的最新点赞数为准
    if (typeof res.likes === 'number' && res.likes > 0) {
      localLikes.value[key] = res.likes
      setItemStat(key, 'likes', res.likes)
    }
    return res
  } catch (e) {
    console.error('同步点赞/收藏失败:', e)
    return null
  }
}

// 处理点赞
const handleLike = async ({ news, liked }) => {
  const key = keyOf(news)
  setItemStat(key, 'likes', Math.max(0, Number(news.likes || 0) + (liked ? 1 : -1)))
  await syncInteraction(news, 'like', liked)
}

// 处理收藏
const handleCollect = async ({ news, collected }) => {
  await syncInteraction(news, 'collect', collected)
}

// 处理分享
const handleShare = (news) => {
  console.log('分享新闻:', news.title)
}

// 格式化时间
const formatTime = (timeStr) => {
  if (!timeStr) return ''
  const date = new Date(timeStr)
  const now = new Date()
  const diff = now - date
  
  if (diff < 60000) return t('newsDetail.time.justNow')
  if (diff < 3600000) return t('newsDetail.time.minutesAgo', { m: Math.floor(diff / 60000) })
  if (diff < 86400000) return t('newsDetail.time.hoursAgo', { h: Math.floor(diff / 3600000) })
  if (diff < 604800000) return t('newsDetail.time.daysAgo', { d: Math.floor(diff / 86400000) })
  
  return date.toLocaleDateString(getLocaleDateString(), {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

// 格式化数字
const formatNumber = (num) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + t('newsDetail.number.tenThousand')
  }
  return num.toString()
}

// 图片加载错误处理
const handleImageError = (e) => {
  e.target.src = '/images/topic1.png'
}

// 组件挂载时加载新闻
onMounted(() => {
  loadNews()
})
</script>

<style scoped>
.region-news-page {
  width: 100%;
  min-height: 100%;
  padding: 24px 32px;
  box-sizing: border-box;
  background: linear-gradient(135deg, #b2e6e6 0%, #85d8d8 100%);
  color: #055d6f;
}

.news-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 8px;
  color: #055d6f;
}

.page-tip {
  font-size: 14px;
  color: #066d7f;
  margin-bottom: 20px;
}

.search-bar {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.search-input {
  flex: 1;
  padding: 10px 16px;
  border: 1px solid rgba(5, 93, 111, 0.3);
  border-radius: 6px;
  background: white;
  color: #055d6f;
  font-size: 14px;
  outline: none;
  transition: border-color 0.3s;
}

.search-input:focus {
  border-color: #055d6f;
}

.search-input::placeholder {
  color: #999;
}

.search-btn {
  padding: 10px 20px;
  background: #055d6f;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 18px;
  transition: background 0.3s;
  min-width: 50px;
}

.search-btn:hover {
  background: #044a5a;
}

.filter-bar {
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
  padding: 16px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  margin-top: 16px;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-group label {
  font-size: 14px;
  white-space: nowrap;
}

.filter-select {
  padding: 8px 12px;
  border: 1px solid rgba(5, 93, 111, 0.3);
  border-radius: 4px;
  background: white;
  color: #055d6f;
  font-size: 14px;
  cursor: pointer;
  min-width: 120px;
}

.filter-select:focus {
  outline: none;
  border-color: #055d6f;
}

.refresh-btn {
  padding: 8px 16px;
  background: #055d6f;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.3s;
}

.refresh-btn:hover:not(:disabled) {
  background: #044a5a;
}

.refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading-container,
.empty-container {
  text-align: center;
  padding: 60px 20px;
  color: #055d6f;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(5, 93, 111, 0.2);
  border-top-color: #055d6f;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.retry-btn {
  margin-top: 16px;
  padding: 8px 16px;
  background: #055d6f;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.news-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.news-item {
  display: flex;
  gap: 16px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid rgba(5, 93, 111, 0.1);
  min-height: 44px;
}

.news-item:hover {
  background: rgba(255, 255, 255, 0.9);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(5, 93, 111, 0.15);
}

.news-image {
  flex-shrink: 0;
  width: 200px;
  height: 120px;
  border-radius: 6px;
  overflow: hidden;
  background: #e0e0e0;
}

.news-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.news-item:hover .news-image img {
  transform: scale(1.05);
}

.news-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.news-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #066d7f;
  flex-wrap: wrap;
}

.news-city {
  background: #055d6f;
  color: white;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: bold;
}

.news-source {
  color: #066d7f;
}

.news-time {
  color: #888;
}

.news-title {
  font-size: 18px;
  font-weight: bold;
  color: #055d6f;
  margin: 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.news-desc {
  font-size: 14px;
  color: #066d7f;
  line-height: 1.6;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex: 1;
}

.news-stats {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #888;
  margin-top: auto;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 32px;
  padding: 20px;
}

.page-btn {
  padding: 8px 16px;
  background: #055d6f;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.3s;
}

.page-btn:hover:not(:disabled) {
  background: #044a5a;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  font-size: 14px;
  color: #055d6f;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .region-news-page {
    padding: 16px;
  }

  .search-bar {
    flex-direction: column;
  }

  .search-btn {
    width: 100%;
  }

  .filter-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-group {
    width: 100%;
  }

  .filter-select {
    flex: 1;
  }

  .news-item {
    flex-direction: column;
    padding: 12px;
    gap: 10px;
  }

  .news-image {
    width: 100%;
    height: 180px;
  }

  .news-title {
    font-size: 15px;
  }

  .news-desc {
    font-size: 13px;
  }
}

@media (max-width: 420px) {
  .news-image {
    display: none;
  }

  .news-item {
    padding: 10px 12px;
  }
}
</style>
