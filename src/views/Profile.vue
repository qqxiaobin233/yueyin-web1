<template>
  <div class="profile-page">
    <div class="scroll-content">
      <!-- 用户信息卡片 -->
      <div class="user-header">
        <div class="user-main-info">
          <img class="user-avatar" :src="userInfo.avatar" :alt="t('profile.avatarAlt')" />
          <div class="user-text">
            <div class="user-name-row">
              <span class="user-name">{{ userInfo.name }}</span>
              <span v-if="userInfo.isVip" class="vip-badge">VIP</span>
            </div>
            <span class="user-vip">{{ t('profile.member') }}：{{ userInfo.isVip ? t('vip.active') : t('vip.inactive') }}</span>
            <span v-if="userInfo.isVip" class="user-vip-expire">{{ t('profile.expire') }}：{{ userInfo.vipExpireTime || '-' }}</span>
          </div>
          <!-- 会员充值按钮 -->
          <div class="vip-btn" @click="onVipTap">
            <span class="vip-btn-text">{{ userInfo.isVip ? t('profile.renew') : t('profile.open') }}</span>
          </div>
        </div>

        <div class="user-stats">
          <div class="stat-item">
            <span class="stat-value">{{ userStats.points }}</span>
            <span class="stat-label">{{ t('profile.points') }}</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <span class="stat-value">{{ userStats.studyDays }}</span>
            <span class="stat-label">{{ t('profile.studyDays') }}</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <span class="stat-value">{{ userStats.collections }}</span>
            <span class="stat-label">{{ t('profile.collections') }}</span>
          </div>
        </div>
      </div>

      <!-- 会员特权说明 -->
      <div v-if="!userInfo.isVip" class="vip-privilege-card">
        <div class="privilege-header">
          <span class="privilege-title">{{ t('profile.vipPrivilegeTitle') }}</span>
          <span class="privilege-tip">{{ t('profile.vipLimitedTime') }}</span>
        </div>
        <div class="privilege-list">
          <div class="privilege-item">
            <span class="privilege-icon">✓</span>
            <span class="privilege-text">{{ t('profile.vipPrivilegeChatUnlimited', { n: maxFreeChats }) }}</span>
          </div>
          <div class="privilege-item">
            <span class="privilege-icon">✓</span>
            <span class="privilege-text">{{ t('vip.benefits.tests') }}</span>
          </div>
          <div class="privilege-item">
            <span class="privilege-icon">✓</span>
            <span class="privilege-text">{{ t('vip.benefits.report') }}</span>
          </div>
          <div class="privilege-item">
            <span class="privilege-icon">✓</span>
            <span class="privilege-text">{{ t('vip.benefits.noAds') }}</span>
          </div>
          <div class="privilege-item">
            <span class="privilege-icon">✓</span>
            <span class="privilege-text">{{ t('vip.benefits.ip') }}</span>
          </div>
          <div class="privilege-item">
            <span class="privilege-icon">✓</span>
            <span class="privilege-text">{{ t('vip.benefits.customTrip') }}</span>
          </div>
        </div>
        <div class="privilege-btn" @click="onVipTap">
          <span>{{ t('profile.openNow') }}</span>
        </div>
      </div>

      <!-- 订单模块 -->
      <div class="order-section">
        <div class="section-header">
          <span class="section-title">{{ t('profile.myOrders') }}</span>
          <div class="section-more" @click="navigateTo('/orders')">
            <span>{{ t('profile.allOrders') }}</span>
            <span class="arrow">›</span>
          </div>
        </div>
        <div class="order-menu">
          <div class="order-item" @click="navigateTo('/orders?status=1')">
            <img class="order-icon" src="/images/icon-learning.png" :alt="t('profile.order.unpaid')" />
            <span class="order-name">{{ t('profile.order.unpaid') }}</span>
            <span v-if="orderCount.unpaid > 0" class="order-badge">{{ orderCount.unpaid }}</span>
          </div>
          <div class="order-item" @click="navigateTo('/orders?status=2')">
            <img class="order-icon" src="/images/icon-pronunciation.png" :alt="t('profile.order.unshipped')" />
            <span class="order-name">{{ t('profile.order.unshipped') }}</span>
            <span v-if="orderCount.unshipped > 0" class="order-badge">{{ orderCount.unshipped }}</span>
          </div>
          <div class="order-item" @click="navigateTo('/orders?status=3')">
            <img class="order-icon" src="/images/icon-vocabulary.png" :alt="t('profile.order.unreceived')" />
            <span class="order-name">{{ t('profile.order.unreceived') }}</span>
            <span v-if="orderCount.unreceived > 0" class="order-badge">{{ orderCount.unreceived }}</span>
          </div>
          <div class="order-item" @click="navigateTo('/orders?status=4')">
            <img class="order-icon" src="/images/icon-grammar.png" :alt="t('profile.order.uncommented')" />
            <span class="order-name">{{ t('profile.order.uncommented') }}</span>
            <span v-if="orderCount.uncommented > 0" class="order-badge">{{ orderCount.uncommented }}</span>
          </div>
          <div class="order-item" @click="navigateTo('/orders?status=5')">
            <img class="order-icon" src="/images/icon-practice.png" :alt="t('profile.order.refund')" />
            <span class="order-name">{{ t('profile.order.refund') }}</span>
          </div>
        </div>
      </div>

      <!-- 快捷功能入口 - 6大模块 -->
      <div class="quick-menu-section">
        <div class="section-title-bar">
          <span class="section-title">{{ t('profile.quickEntry') }}</span>
        </div>
        <div class="quick-menu-grid">
          <div class="quick-menu-item" @click="navigateTo('/region-explore/intro')">
            <div class="quick-menu-icon-wrap" style="background: linear-gradient(135deg, #91e9c3, #4CAF50);">
              <img class="quick-menu-icon" src="/images/icon-culture.png" :alt="t('nav.regionExplore')" />
            </div>
            <span class="quick-menu-name">{{ t('nav.regionExplore') }}</span>
          </div>
          <div class="quick-menu-item" @click="navigateTo('/chat')">
            <div class="quick-menu-icon-wrap" style="background: linear-gradient(135deg, #667eea, #764ba2);">
              <img class="quick-menu-icon" src="/images/chat-call.png" :alt="t('nav.chat')" />
            </div>
            <span class="quick-menu-name">{{ t('nav.chat') }}</span>
          </div>
          <div class="quick-menu-item" @click="navigateTo('/pronunciation')">
            <div class="quick-menu-icon-wrap" style="background: linear-gradient(135deg, #f093fb, #f5576c);">
              <img class="quick-menu-icon" src="/images/icon-pronunciation.png" :alt="t('nav.pronunciation')" />
            </div>
            <span class="quick-menu-name">{{ t('nav.pronunciation') }}</span>
          </div>
          <div class="quick-menu-item" @click="navigateTo('/cantonese-learning')">
            <div class="quick-menu-icon-wrap" style="background: linear-gradient(135deg, #fa709a, #fee140);">
              <img class="quick-menu-icon" src="/images/icon-learning.png" :alt="t('nav.cantoneseLearning')" />
            </div>
            <span class="quick-menu-name">{{ t('nav.cantoneseLearning') }}</span>
          </div>
          <div class="quick-menu-item" @click="navigateTo('/study')">
            <div class="quick-menu-icon-wrap" style="background: linear-gradient(135deg, #ff9a9e, #fecfef);">
              <img class="quick-menu-icon" src="/images/icon-community.png" :alt="t('profile.learningReport')" />
            </div>
            <span class="quick-menu-name">{{ t('profile.learningReport') }}</span>
          </div>
        </div>
      </div>

      <!-- 会员专属功能 -->
      <div v-if="userInfo.isVip" class="vip-exclusive-section">
        <div class="section-title-bar">
          <span class="section-title">{{ t('profile.vipExclusive') }}</span>
          <span class="vip-crown">👑</span>
        </div>
        <div class="menu-grid">
          <div class="menu-item vip-item" @click="navigateTo('/vip-exclusive')">
            <div class="menu-icon-wrap">
              <img class="menu-icon" src="/images/icon-learning.png" :alt="t('profile.vipMenu.course')" />
              <span class="vip-badge">VIP</span>
            </div>
            <span class="menu-name">{{ t('profile.vipMenu.course') }}</span>
          </div>
          <div class="menu-item vip-item" @click="navigateTo('/vip-community')">
            <div class="menu-icon-wrap">
              <img class="menu-icon" src="/images/icon-community.png" :alt="t('profile.vipMenu.community')" />
              <span class="vip-badge">VIP</span>
            </div>
            <span class="menu-name">{{ t('profile.vipMenu.community') }}</span>
          </div>
          <div class="menu-item vip-item" @click="navigateTo('/vip-tutor')">
            <div class="menu-icon-wrap">
              <img class="menu-icon" src="/images/icon-pronunciation.png" :alt="t('profile.vipMenu.tutor')" />
              <span class="vip-badge">VIP</span>
            </div>
            <span class="menu-name">{{ t('profile.vipMenu.tutor') }}</span>
          </div>
          <div class="menu-item vip-item" @click="navigateTo('/vip-events')">
            <div class="menu-icon-wrap">
              <img class="menu-icon" src="/images/icon-culture.png" :alt="t('profile.vipMenu.events')" />
              <span class="vip-badge">VIP</span>
            </div>
            <span class="menu-name">{{ t('profile.vipMenu.events') }}</span>
          </div>
        </div>
      </div>

      <!-- 功能菜单 -->
      <div class="menu-section">
        <div class="section-title-bar">
          <span class="section-title">{{ t('profile.more') }}</span>
        </div>
        <div class="menu-grid">
          <div class="menu-item" @click="navigateTo('/messages')">
            <div class="menu-icon-wrap">
              <img class="menu-icon" src="/images/icon-community.png" :alt="t('profile.menu.messages')" />
              <span v-if="messageCount > 0" class="menu-badge">{{ messageCount }}</span>
            </div>
            <span class="menu-name">{{ t('profile.menu.messages') }}</span>
          </div>
          <div class="menu-item" @click="navigateTo('/favorites')">
            <div class="menu-icon-wrap">
              <img class="menu-icon" src="/images/icon-culture.png" :alt="t('profile.menu.favorites')" />
            </div>
            <span class="menu-name">{{ t('profile.menu.favorites') }}</span>
          </div>
          <div class="menu-item" @click="navigateTo('/history')">
            <div class="menu-icon-wrap">
              <img class="menu-icon" src="/images/icon-dictionary.png" :alt="t('profile.menu.history')" />
            </div>
            <span class="menu-name">{{ t('profile.menu.history') }}</span>
          </div>
          <div class="menu-item" @click="navigateTo('/mall')">
            <div class="menu-icon-wrap">
              <img class="menu-icon" src="/images/icon-vocabulary.png" :alt="t('profile.menu.mall')" />
            </div>
            <span class="menu-name">{{ t('profile.menu.mall') }}</span>
          </div>
          <div class="menu-item" @click="navigateTo('/achievements')">
            <div class="menu-icon-wrap">
              <img class="menu-icon" src="/images/icon-practice.png" :alt="t('profile.menu.achievements')" />
            </div>
            <span class="menu-name">{{ t('profile.menu.achievements') }}</span>
          </div>
          <div class="menu-item" @click="navigateTo('/ranking')">
            <div class="menu-icon-wrap">
              <img class="menu-icon" src="/images/icon-grammar.png" :alt="t('profile.menu.ranking')" />
            </div>
            <span class="menu-name">{{ t('profile.menu.ranking') }}</span>
          </div>
        </div>
      </div>

      <!-- 设置列表 -->
      <div class="settings-section">
        <div class="setting-item" @click="navigateTo('/account')">
          <div class="setting-left">
            <img class="setting-icon" src="/images/icon-vocabulary.png" :alt="t('profile.settings.account')" />
            <span class="setting-name">{{ t('profile.settings.account') }}</span>
          </div>
          <div class="setting-right">
            <span class="setting-arrow">›</span>
          </div>
        </div>
        <div class="setting-item" @click="navigateTo('/address')">
          <div class="setting-left">
            <img class="setting-icon" src="/images/icon-pronunciation.png" :alt="t('profile.settings.address')" />
            <span class="setting-name">{{ t('profile.settings.address') }}</span>
          </div>
          <div class="setting-right">
            <span class="setting-arrow">›</span>
          </div>
        </div>
        <div class="setting-item" @click="navigateTo('/privacy')">
          <div class="setting-left">
            <img class="setting-icon" src="/images/icon-grammar.png" :alt="t('profile.settings.privacy')" />
            <span class="setting-name">{{ t('profile.settings.privacy') }}</span>
          </div>
          <div class="setting-right">
            <span class="setting-arrow">›</span>
          </div>
        </div>
        <div class="setting-item" @click="navigateTo('/feedback')">
          <div class="setting-left">
            <img class="setting-icon" src="/images/icon-practice.png" :alt="t('profile.settings.feedback')" />
            <span class="setting-name">{{ t('profile.settings.feedback') }}</span>
          </div>
          <div class="setting-right">
            <span class="setting-arrow">›</span>
          </div>
        </div>
        <div class="setting-item" @click="navigateTo('/customer-service')">
          <div class="setting-left">
            <img class="setting-icon" src="/images/icon-community.png" :alt="t('profile.settings.customerService')" />
            <span class="setting-name">{{ t('profile.settings.customerService') }}</span>
          </div>
          <div class="setting-right">
            <span class="setting-arrow">›</span>
          </div>
        </div>
        <div class="setting-item" @click="navigateTo('/about')">
          <div class="setting-left">
            <img class="setting-icon" src="/images/icon-culture.png" :alt="t('profile.settings.about')" />
            <span class="setting-name">{{ t('profile.settings.about') }}</span>
          </div>
          <div class="setting-right">
            <span class="setting-value">v2.0.0</span>
            <span class="setting-arrow">›</span>
          </div>
        </div>
      </div>

      <!-- 底部广告位 -->
      <div v-if="!userInfo.isVip" class="ad-banner">
        <img class="ad-image" src="/images/banner-bg.png" :alt="t('profile.ad')" />
        <div class="ad-label">{{ t('profile.ad') }}</div>
      </div>

      <!-- 底部留白 -->
      <div class="bottom-space"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
import { storage } from '@/utils/storage'

const router = useRouter()

const { t } = useI18n()

const userInfo = ref({
  name: 'bin',
  id: '1001',
  avatar: '/images/avatar.png',
  isVip: false,
  vipExpireTime: ''
})

const formatVipExpiry = (expiry) => {
  if (!expiry) return ''
  const d = new Date(expiry)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

// 监听用户信息变化，保存到本地存储
watch(() => userInfo.value, (newVal) => {
  storage.set('userInfo', newVal)
}, { deep: true })

const userStats = ref({
  points: 280,
  studyDays: 7,
  collections: 15
})

const orderCount = ref({
  unpaid: 1,
  unshipped: 0,
  unreceived: 2,
  uncommented: 1
})

const messageCount = ref(3)
const maxFreeChats = ref(10)

// 跳转会员充值
const onVipTap = () => {
  router.push('/vip').catch(() => {
    ElMessage.info(t('profile.msg.pageInProgress'))
  })
}

// 页面跳转
const navigateTo = (path) => {
  // 兼容旧版路径（部分功能页可能未接入）
  const existPages = [
    '/study',
    '/chat',
    '/orders',
    '/address',
    '/region-explore',
    '/region-explore/intro',
    '/cantonese-learning',
    '/mall',
    '/vip'
  ]
  
  if (existPages.some(page => path.startsWith(page))) {
    router.push(path).catch(() => {
      ElMessage.info(t('profile.msg.pageInProgress'))
    })
  } else {
    ElMessage.info(t('profile.msg.pageInProgress'))
  }
}

// 获取用户信息
const getUserInfo = () => {
  // 先从本地存储获取用户信息
  const storedUserInfo = storage.get('userInfo')
  if (storedUserInfo) {
    userInfo.value = { ...userInfo.value, ...storedUserInfo }
  }

  const vipStatus = storage.get('vipStatus')
  if (vipStatus && vipStatus.active && vipStatus.expiry && Date.now() < vipStatus.expiry) {
    userInfo.value.isVip = true
    userInfo.value.vipExpireTime = formatVipExpiry(vipStatus.expiry)
  } else {
    userInfo.value.isVip = false
    userInfo.value.vipExpireTime = ''
  }
  // 这里可以从后端API获取用户信息
  console.log('获取用户信息')
}

onMounted(() => {
  getUserInfo()
  // 确保用户信息保存到本地存储
  storage.set('userInfo', userInfo.value)
})
</script>

<style scoped>
.profile-page {
  height: 100%;
  background-color: #f5f5f5;
}

.scroll-content {
  height: 100%;
  overflow-y: auto;
}

/* 用户信息卡片 */
.user-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40px 30px 30px;
  margin-bottom: 20px;
}

.user-main-info {
  display: flex;
  align-items: center;
  margin-bottom: 30px;
  position: relative;
}

.user-avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  border: 4px solid rgba(255, 255, 255, 0.3);
  margin-right: 24px;
}

.user-text {
  flex: 1;
}

.user-name-row {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.user-name {
  font-size: 36px;
  font-weight: bold;
  color: #ffffff;
  margin-right: 12px;
}

.vip-badge {
  background: linear-gradient(135deg, #ffd700, #ffa500);
  color: #333;
  font-size: 20px;
  font-weight: bold;
  padding: 4px 12px;
  border-radius: 20px;
}

.user-id {
  font-size: 24px;
  color: rgba(255, 255, 255, 0.8);
}

.user-vip,
.user-vip-expire {
  display: block;
  font-size: 22px;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.4;
}

.user-vip-expire {
  margin-top: 4px;
}

/* 会员充值按钮 */
.vip-btn {
  background: linear-gradient(135deg, #ffd700, #ffa500);
  padding: 16px 28px;
  border-radius: 40px;
  box-shadow: 0 4px 12px rgba(255, 215, 0, 0.3);
  cursor: pointer;
  height: 44px;
  display: inline-flex;
  align-items: center;
}

.vip-btn-text {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.user-stats {
  display: flex;
  justify-content: space-around;
  background-color: rgba(255, 255, 255, 0.15);
  border-radius: 16px;
  padding: 24px 0;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
}

.stat-value {
  font-size: 36px;
  font-weight: bold;
  color: #ffffff;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 24px;
  color: rgba(255, 255, 255, 0.8);
}

.stat-divider {
  width: 1px;
  height: 60px;
  background-color: rgba(255, 255, 255, 0.2);
}

/* 会员特权卡片 */
.vip-privilege-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  margin: 0 30px 20px;
  padding: 30px;
  border-radius: 20px;
  box-shadow: 0 8px 24px rgba(102, 126, 234, 0.3);
}

.privilege-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.privilege-title {
  font-size: 32px;
  font-weight: bold;
  color: #ffffff;
}

.privilege-tip {
  background-color: rgba(255, 215, 0, 0.3);
  color: #ffd700;
  font-size: 20px;
  padding: 6px 16px;
  border-radius: 20px;
}

.privilege-list {
  margin-bottom: 24px;
}

.privilege-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 16px;
}

.privilege-icon {
  font-size: 24px;
  color: #ffd700;
  margin-right: 12px;
  line-height: 1.5;
}

.privilege-text {
  flex: 1;
  font-size: 26px;
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.5;
}

.privilege-btn {
  background: linear-gradient(135deg, #ffd700, #ffa500);
  color: #333;
  font-size: 28px;
  font-weight: bold;
  text-align: center;
  padding: 20px;
  border-radius: 40px;
  box-shadow: 0 4px 16px rgba(255, 215, 0, 0.4);
  cursor: pointer;
}

/* 订单模块 */
.order-section {
  background-color: #ffffff;
  margin-bottom: 20px;
  padding: 30px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.section-title {
  font-size: 32px;
  font-weight: bold;
  color: #333;
}

.section-more {
  display: flex;
  align-items: center;
  font-size: 26px;
  color: #999;
  cursor: pointer;
}

.arrow {
  font-size: 32px;
  margin-left: 4px;
}

.order-menu {
  display: flex;
  justify-content: space-between;
}

.order-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  flex: 1;
  cursor: pointer;
}

.order-icon {
  width: 64px;
  height: 64px;
  margin-bottom: 12px;
}

.order-name {
  font-size: 24px;
  color: #666;
}

.order-badge {
  position: absolute;
  top: -8px;
  right: 20px;
  background-color: #ff4444;
  color: #ffffff;
  font-size: 20px;
  min-width: 32px;
  height: 32px;
  line-height: 32px;
  text-align: center;
  border-radius: 16px;
  padding: 0 8px;
}

/* 快捷功能入口 */
.quick-menu-section {
  background-color: #ffffff;
  padding: 30px;
  margin-bottom: 20px;
}

.section-title-bar {
  margin-bottom: 24px;
  display: flex;
  align-items: center;
}

.vip-crown {
  font-size: 24px;
  margin-left: 8px;
}

.quick-menu-grid {
  display: flex;
  justify-content: space-around;
  flex-wrap: wrap;
}

.quick-menu-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 0 0 16.66%;
  margin-bottom: 20px;
  cursor: pointer;
}

.quick-menu-icon-wrap {
  width: 100px;
  height: 100px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.quick-menu-icon {
  width: 50px;
  height: 50px;
}

.quick-menu-name {
  font-size: 24px;
  color: #666;
  text-align: center;
}

/* 功能菜单 */
.menu-section {
  background-color: #ffffff;
  margin-bottom: 20px;
  padding: 30px;
}

.menu-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 30px;
}

.menu-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
}

.menu-icon-wrap {
  position: relative;
  margin-bottom: 12px;
}

.menu-icon {
  width: 64px;
  height: 64px;
}

.menu-badge {
  position: absolute;
  top: -8px;
  right: -8px;
  background-color: #ff4444;
  color: #ffffff;
  font-size: 20px;
  min-width: 32px;
  height: 32px;
  line-height: 32px;
  text-align: center;
  border-radius: 16px;
  padding: 0 8px;
}

.menu-name {
  font-size: 24px;
  color: #666;
  text-align: center;
}

.vip-item .vip-badge {
  position: absolute;
  top: -8px;
  right: -8px;
  background: linear-gradient(135deg, #ffd700, #ffa500);
  color: #ffffff;
  font-size: 18px;
  font-weight: bold;
  padding: 4px 8px;
  border-radius: 8px;
  border: 2px solid #ffffff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

/* 设置列表 */
.settings-section {
  background-color: #ffffff;
  margin-bottom: 20px;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30px;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.3s;
  cursor: pointer;
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-item:hover {
  background-color: #f9f9f9;
}

.setting-left {
  display: flex;
  align-items: center;
  flex: 1;
}

.setting-icon {
  width: 48px;
  height: 48px;
  margin-right: 20px;
}

.setting-name {
  font-size: 28px;
  color: #333;
}

.setting-right {
  display: flex;
  align-items: center;
}

.setting-value {
  font-size: 24px;
  color: #999;
  margin-right: 8px;
}

.setting-arrow {
  font-size: 32px;
  color: #ccc;
}

/* 广告位 */
.ad-banner {
  position: relative;
  height: 160px;
  margin: 20px 30px;
  border-radius: 16px;
  overflow: hidden;
  background-color: #f0f0f0;
}

.ad-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.ad-label {
  position: absolute;
  top: 12px;
  right: 12px;
  background-color: rgba(0, 0, 0, 0.6);
  color: #ffffff;
  font-size: 20px;
  padding: 4px 12px;
  border-radius: 8px;
}

/* 底部留白 */
.bottom-space {
  height: 120px;
}
</style>