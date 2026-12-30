import { createRouter, createWebHistory } from 'vue-router'
import { storage } from '@/utils/storage'
import Chat from '@/views/Chat.vue'
import Study from '@/views/Study.vue'
import Mine from '@/views/Mine.vue'
import RegionExplore from '@/views/RegionExplore.vue'
import RegionNews from '@/views/RegionNews.vue'
import RegionAttractions from '@/views/RegionAttractions.vue'
import RegionDetail from '@/views/RegionDetail.vue'
import ProductDetail from '@/views/ProductDetail.vue'
import Payment from '@/views/Payment.vue'
import Orders from '@/views/Orders.vue'
import OrderStatus from '@/views/OrderStatus.vue'
import Address from '@/views/Address.vue'
import AddressEdit from '@/views/AddressEdit.vue'
import Profile from '@/views/Profile.vue'
import Mall from '@/views/Mall.vue'
import Cantonese from '@/views/Cantonese.vue'
import CantoneseLearning from '@/views/CantoneseLearning.vue'
import Vip from '@/views/Vip.vue'
import PersonalCenter from '@/views/PersonalCenter.vue'
import Pronunciation from '@/views/Pronunciation.vue'
import Search from '@/views/Search.vue'
import TopicsDetail from '@/views/TopicsDetail.vue'
import Report from '@/views/Report.vue'
import Login from '@/views/Login.vue'
import Register from '@/views/Register.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { title: '登录' }
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: { title: '注册' }
  },
  {
    path: '/',
    component: () => import('@/components/Layout.vue'),
    children: [
      {
        path: '',
        redirect: '/region-explore'
      },
      {
        path: '/personal-center',
        name: 'PersonalCenter',
        component: PersonalCenter,
        meta: { title: '个人中心', requiresAuth: true }
      },
      {
        path: '/chat',
        name: 'Chat',
        component: Chat,
        meta: { title: '聊天', requiresAuth: true }
      },
      {
        path: '/study',
        name: 'Study',
        component: Study,
        meta: { title: '学习' }
      },
      {
        path: '/mine',
        name: 'Mine',
        component: Mine,
        meta: { title: '我的' }
      },
      {
        path: '/region-explore',
        redirect: '/region-explore/intro'
      },
      {
        path: '/region-explore/intro',
        name: 'RegionExploreIntro',
        component: RegionExplore,
        meta: { title: '地区简介' }
      },
      {
        path: '/region-explore/news',
        name: 'RegionNews',
        component: RegionNews,
        meta: { title: '旅游攻略' }
      },
      {
        path: '/region-explore/attractions',
        name: 'RegionAttractions',
        component: RegionAttractions,
        meta: { title: '热门景点' }
      },
      {
        path: '/region-detail/:id?',
        name: 'RegionDetail',
        component: RegionDetail,
        meta: { title: '地区详情' }
      },
      {
        path: '/product-detail/:id',
        name: 'ProductDetail',
        component: ProductDetail,
        meta: { title: '商品详情' }
      },
      {
        path: '/payment',
        name: 'Payment',
        component: Payment,
        meta: { title: '支付' }
      },
      {
        path: '/orders',
        name: 'Orders',
        component: Orders,
        meta: { title: '订单' }
      },
      {
        path: '/order-status/:id',
        name: 'OrderStatus',
        component: OrderStatus,
        meta: { title: '订单状态' }
      },
      {
        path: '/address',
        name: 'Address',
        component: Address,
        meta: { title: '地址管理' }
      },
      {
        path: '/address-edit/:id?',
        name: 'AddressEdit',
        component: AddressEdit,
        meta: { title: '编辑地址' }
      },
      {
        path: '/mall',
        name: 'Mall',
        component: Mall,
        meta: { title: '商城' }
      },
      {
        path: '/cantonese',
        name: 'Cantonese',
        component: Cantonese,
        meta: { title: '粤语' }
      },
      {
        path: '/vip',
        name: 'Vip',
        component: Vip,
        meta: { title: '会员' }
      },
      {
        path: '/search',
        name: 'Search',
        component: Search,
        meta: { title: '搜索' }
      },
      {
        path: '/topics/detail/:id',
        name: 'TopicsDetail',
        component: TopicsDetail,
        meta: { title: '话题详情' }
      },
      {
        path: '/report',
        name: 'Report',
        component: Report,
        meta: { title: '报告' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 仅游客可访问的页面：已登录访问时返回站内
const guestOnlyPaths = ['/login', '/register']

// 免登录白名单：地区探索为公开浏览内容，其余路由默认需要登录
const publicPaths = [
  ...guestOnlyPaths,
  '/region-explore',
  '/region-explore/intro',
  '/region-explore/news',
  '/region-explore/attractions'
]

const isPublicRoute = (path) =>
  publicPaths.includes(path) || /^\/region-detail(?:\/[^/]+)?\/?$/.test(path)

const isTokenUsable = (token) => {
  if (!token || typeof token !== 'string') return false
  try {
    const payload = token.split('.')[1]
    if (!payload) return false
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized.padEnd(normalized.length + ((4 - normalized.length % 4) % 4), '=')
    const json = JSON.parse(decodeURIComponent(
      atob(padded)
        .split('')
        .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join('')
    ))
    return !json.exp || Date.now() < Number(json.exp) * 1000
  } catch {
    return false
  }
}

const hasUsableSession = () => {
  const accessToken = storage.get('token')
  const refreshToken = storage.get('refreshToken')
  if (isTokenUsable(accessToken) || isTokenUsable(refreshToken)) return true
  if (accessToken || refreshToken) {
    storage.remove('token')
    storage.remove('refreshToken')
    storage.remove('userInfo')
  }
  return false
}

// 路由守卫：公开内容匿名可读，个人能力与未列入白名单的页面仍要求登录
router.beforeEach((to, from, next) => {
  const hasSession = hasUsableSession()
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)

  if (!hasSession && (requiresAuth || !isPublicRoute(to.path))) {
    next({ path: '/login', query: { redirect: to.fullPath } })
    return
  }

  if (hasSession && guestOnlyPaths.includes(to.path)) {
    next('/')
    return
  }

  if (to.meta.title) {
    document.title = `${to.meta.title} - 倾下讲下`
  }
  next()
})

export default router
