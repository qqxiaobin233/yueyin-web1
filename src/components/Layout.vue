<template>
  <div class="layout-container">
    <!-- 顶部导航栏 -->
    <div class="top-header">
      <div class="header-left">
        <button
          v-if="isMobile"
          class="menu-toggle"
          type="button"
          @click.stop="openSidebar"
          aria-label="Open menu"
        >
          <el-icon class="menu-toggle-icon"><Menu /></el-icon>
        </button>
        <div class="logo">
          <span class="logo-text">{{ t('app.brand') }}</span>
        </div>
        <div class="header-title" v-if="!isMobile">{{ t('app.title') }}</div>
      </div>
      <div class="header-right">
        <button class="lang-toggle" type="button" @click.stop="toggleLang">
          <span :class="{ active: locale === 'zh' }">{{ t('lang.zh') }}</span>
          <span class="sep">/</span>
          <span :class="{ active: locale === 'en' }">{{ t('lang.en') }}</span>
        </button>
        <div class="user-dropdown" @click.stop="toggleUserMenu">
          <div class="user-info">
            <img class="user-avatar" src="/images/avatar.png" alt="用户头像" />
            <span class="user-name">{{ userName }}</span>
            <el-icon class="user-caret" :class="{ open: userMenuOpen }">
              <ArrowDown />
            </el-icon>
          </div>
          <div v-show="userMenuOpen" class="user-menu">
            <!-- <button class="user-menu-item" type="button" @click.stop="goToProfile">
              <el-icon class="user-menu-icon"><User /></el-icon>
              <span>{{ t('userMenu.profile') }}</span>
            </button> -->
            <button class="user-menu-item" type="button" @click.stop="logout">
              <el-icon class="user-menu-icon"><SwitchButton /></el-icon>
              <span>{{ t('userMenu.logout') }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="main-layout">
      <!-- 左侧导航栏 -->
      <div
        class="sidebar"
        :class="{ 'sidebar-mobile': isMobile, open: sidebarOpen }"
      >
        <button
          v-if="isMobile"
          class="sidebar-close"
          type="button"
          @click.stop="closeSidebar"
          aria-label="Close menu"
        >
          <el-icon class="sidebar-close-icon"><Close /></el-icon>
        </button>
        <div
          v-for="(item, index) in navItems"
          :key="index"
          class="nav-item-wrapper"
        >
          <div
            class="nav-item"
            :class="{ active: isActive(item.path) }"
            @click="handleNavClick(item)"
          >
            <el-icon class="nav-icon">
              <House v-if="item.icon === 'House'" />
              <MapLocation v-else-if="item.icon === 'MapLocation'" />
              <ChatDotRound v-else-if="item.icon === 'ChatDotRound'" />
              <EditPen v-else-if="item.icon === 'EditPen'" />
              <Switch v-else-if="item.icon === 'Switch'" />
              <VideoPlay v-else-if="item.icon === 'VideoPlay'" />
              <User v-else-if="item.icon === 'User'" />
            </el-icon>
            <span class="nav-text">{{ t(item.text) }}</span>

            <!-- 展开箭头 -->
            <el-icon
              v-if="item.children && item.children.length"
              class="expand-icon"
              @click.stop="toggleSubMenu(item.path)"
            >
              <ArrowDown v-if="isMenuExpanded(item.path)" />
              <ArrowRight v-else />
            </el-icon>

            <el-icon v-if="isActive(item.path)" class="check-icon">
              <Check />
            </el-icon>
          </div>

          <!-- 子菜单 -->
          <div
            v-if="item.children && item.children.length"
            class="sub-nav-list"
            v-show="isMenuExpanded(item.path)"
          >
            <div
              v-for="sub in item.children"
              :key="sub.path"
              class="sub-nav-item"
              :class="{ active: isSubActive(sub.path) }"
              @click.stop="navigateTo(sub.path)"
            >
              <span class="sub-nav-text">{{ t(sub.text) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 主内容区 -->
      <div class="content-area">
        <router-view />
      </div>
    </div>

    <div
      v-if="isMobile"
      class="sidebar-overlay"
      :class="{ show: sidebarOpen }"
      @click="closeSidebar"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  House,
  MapLocation,
  ChatDotRound,
  EditPen,
  Switch,
  VideoPlay,
  User,
  Check,
  ArrowDown,
  ArrowRight,
  SwitchButton,
  Menu,
  Close,
} from '@element-plus/icons-vue'
import { storage } from '@/utils/storage'
import { setLocale } from '@/i18n'

const route = useRoute()
const router = useRouter()

const { t, locale } = useI18n()

const isMobile = ref(false)
const sidebarOpen = ref(false)

const updateIsMobile = () => {
  isMobile.value = window.matchMedia('(max-width: 768px)').matches
  if (!isMobile.value) {
    sidebarOpen.value = false
  }
}

const openSidebar = () => {
  sidebarOpen.value = true
}

const closeSidebar = () => {
  sidebarOpen.value = false
}

const toggleLang = () => {
  const next = locale.value === 'zh' ? 'en' : 'zh'
  setLocale(next)
  window.location.reload()
}

// 用户名 - 从本地存储或默认值获取
const userName = ref('用户')

const userMenuOpen = ref(false)

const toggleUserMenu = () => {
  userMenuOpen.value = !userMenuOpen.value
}

const closeUserMenu = () => {
  userMenuOpen.value = false
}

// 获取用户信息
const getUserInfo = () => {
  const userInfo = storage.get('userInfo')
  if (userInfo && userInfo.name) {
    userName.value = userInfo.name
  } else {
    // 如果没有存储，使用默认值
    userName.value = '用户'
  }
}

// 监听路由变化，当从个人信息页面返回时更新用户名 & 展开对应菜单
watch(
  () => route.path,
  () => {
    getUserInfo()
    expandMenuByRoute()
  }
)

// 跳转到个人信息页面
const goToProfile = () => {
  const token = storage.get('token')
  if (!token) {
    router.push('/login')
    closeUserMenu()
    return
  }
  router.push('/profile')
  closeUserMenu()
}

const logout = () => {
  storage.remove('token')
  storage.remove('userInfo')
  localStorage.removeItem('yueyin_user_id')
  closeUserMenu()
  router.push('/login')
}

// 菜单项 - 与小程序 top-navbar 组件中的 menuItems 保持一致
const navItems = [
  {
    path: '/home',
    text: 'nav.home',
    icon: 'House',
  },
  {
    path: '/region-explore',
    text: 'nav.regionExplore',
    icon: 'MapLocation',
    children: [
      {
        path: '/region-explore/intro',
        text: 'nav.regionIntro',
      },
      {
        path: '/region-explore/news',
        text: 'nav.regionNews',
      },
      {
        path: '/region-explore/attractions',
        text: 'nav.regionAttractions',
      },
    ],
  },
  {
    path: '/chat',
    text: 'nav.chat',
    icon: 'ChatDotRound',
  },
  // {
  //   path: '/pronunciation',
  //   text: 'nav.pronunciation',
  //   icon: 'EditPen',
  // },
  // {
  //   path: '/cantonese-learning',
  //   text: 'nav.cantoneseLearning',
  //   icon: 'VideoPlay',
  // },
  // {
  //   path: '/profile',
  //   text: 'nav.profile',
  //   icon: 'User',
  // },
]

const isActive = (path) => {
  return route.path.startsWith(path)
}

const isSubActive = (path) => {
  return route.path === path
}

const navigateTo = (path) => {
  router.push(path)
  if (isMobile.value) {
    closeSidebar()
  }
}

// 记录哪些菜单处于展开状态（key 为父级 path）
const expandedMenus = ref({})

const isMenuExpanded = (path) => {
  return !!expandedMenus.value[path]
}

const toggleSubMenu = (path) => {
  expandedMenus.value = {
    ...expandedMenus.value,
    [path]: !expandedMenus.value[path],
  }
}

const handleNavClick = (item) => {
  // 有子菜单：点击主项时，保持原样式并跳转到第一个子菜单
  if (item.children && item.children.length) {
    // 自动展开
    expandedMenus.value = {
      ...expandedMenus.value,
      [item.path]: true,
    }
    navigateTo(item.children[0].path)
  } else if (item.path) {
    navigateTo(item.path)
  }
}

// 默认根据当前路由展开对应父菜单
const expandMenuByRoute = () => {
  if (route.path.startsWith('/region-explore')) {
    expandedMenus.value = {
      ...expandedMenus.value,
      '/region-explore': true,
    }
  }
}

onMounted(() => {
  updateIsMobile()
  window.addEventListener('resize', updateIsMobile)
  getUserInfo()
  expandMenuByRoute()

  document.addEventListener('click', closeUserMenu)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateIsMobile)
  document.removeEventListener('click', closeUserMenu)
})
</script>

<style scoped>
.layout-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

/* 顶部导航栏 */
.top-header {
  height: 60px;
  background: linear-gradient(135deg, #055d6f 0%, #0a7a8f 100%);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 1000;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.logo {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #91e9c3 0%, #4dd0e1 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(145, 233, 195, 0.3);
}

.logo-text {
  font-size: 18px;
  font-weight: bold;
  color: #055d6f;
}

.header-title {
  font-size: 18px;
  font-weight: 500;
  color: #ffffff;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.lang-toggle {
  height: 32px;
  padding: 0 10px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
  cursor: pointer;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  user-select: none;
}

.lang-toggle:hover {
  background: rgba(255, 255, 255, 0.18);
}

.lang-toggle .sep {
  opacity: 0.65;
}

.lang-toggle .active {
  font-weight: 700;
  text-decoration: underline;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 20px;
  cursor: pointer;
  transition: background-color 0.3s;
  user-select: none;
}

.user-dropdown {
  position: relative;
}

.user-caret {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  margin-left: 2px;
  transition: transform 0.2s ease;
}

.user-caret.open {
  transform: rotate(180deg);
}

.user-menu {
  position: absolute;
  right: 0;
  top: calc(100% + 10px);
  width: 160px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.16);
  padding: 10px 8px;
  z-index: 2000;
}

.user-menu-item {
  width: 100%;
  border: none;
  background: transparent;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 10px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 15px;
  color: #1f1f1f;
}

.user-menu-item:hover {
  background: rgba(0, 0, 0, 0.04);
}

.user-menu-icon {
  font-size: 18px;
  color: #1f1f1f;
}

.user-info:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.user-name {
  font-size: 14px;
  color: #ffffff;
}

/* 主布局 */
.main-layout {
  flex: 1;
  display: flex;
  overflow: hidden;
}

/* 左侧导航栏 */
.sidebar {
  width: 200px;
  background-color: #ffffff;
  border-right: 1px solid #e5e5e5;
  display: flex;
  flex-direction: column;
  padding: 16px 0;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.05);
  overflow-y: auto;
}

@media (max-width: 768px) {
  .header-title {
    display: none;
  }

  .top-header {
    padding: 0 14px;
  }

  .sidebar {
    width: 80vw;
    max-width: 320px;
  }
}

.sidebar-mobile {
  position: fixed;
  left: 0;
  top: 0;
  height: 100vh;
  z-index: 3000;
  transform: translateX(-100%);
  transition: transform 0.25s ease;
  padding-top: 56px;
}

.sidebar-mobile.open {
  transform: translateX(0);
}

.sidebar-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 36px;
  height: 36px;
  border: 1px solid #e5e5e5;
  background: #ffffff;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.sidebar-close:hover {
  background: rgba(0, 0, 0, 0.04);
}

.sidebar-close-icon {
  font-size: 20px;
  color: #333;
}

.sidebar-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 2500;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.25s ease;
}

.sidebar-overlay.show {
  opacity: 1;
  pointer-events: auto;
}

.menu-toggle {
  width: 40px;
  height: 40px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  background: rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.menu-toggle:hover {
  background: rgba(255, 255, 255, 0.18);
}

.menu-toggle-icon {
  font-size: 22px;
  color: #ffffff;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 10px 24px;
  margin: 4px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  color: #666;
  position: relative;
}

.nav-item:hover {
  background-color: #f5f5f5;
}

.nav-item.active {
  background: linear-gradient(135deg, rgba(145, 233, 195, 0.2) 0%, rgba(77, 208, 225, 0.2) 100%);
  color: #055d6f;
  font-weight: 500;
}

.nav-item.active .nav-icon {
  color: #91e9c3;
}

.nav-icon {
  font-size: 20px;
  margin-right: 12px;
  color: #999;
}

.nav-item.active .nav-icon {
  color: #91e9c3;
}

.nav-text {
  font-size: 14px;
  flex: 1;
}

.expand-icon {
  font-size: 14px;
  color: #999;
}

.nav-item.active .expand-icon {
  color: #055d6f;
}

.nav-item-wrapper {
  margin-bottom: 2px;
}

.sub-nav-list {
  margin-left: 52px;
  margin-top: 2px;
}

.sub-nav-item {
  padding: 4px 0;
  cursor: pointer;
  font-size: 13px;
  color: #777;
}

.sub-nav-item.active {
  color: #055d6f;
  font-weight: 500;
}

.sub-nav-item:hover {
  color: #055d6f;
}

.check-icon {
  font-size: 16px;
  color: #91e9c3;
  margin-left: 8px;
}

/* 主内容区 */
.content-area {
  flex: 1;
  overflow-y: auto;
  background-color: #f5f5f5;
}
</style>