<template>
  <div class="mine-page">
    <div class="scroll-content">
      <!-- 用户信息卡片 -->
      <div class="user-header">
        <div class="user-main-info">
          <img class="user-avatar" :src="userInfo.avatar || '/images/avatar.png'" />
          <div class="user-text">
            <div class="user-name-row">
              <span class="user-name">{{ userInfo.name || '点击登录' }}</span>
              <div class="vip-badge" v-if="userInfo.isVip">VIP</div>
            </div>
            <span class="user-desc">ID: {{ userInfo.id || '未登录' }}</span>
          </div>
        </div>
        <!-- 快捷功能入口 -->
        <div class="quick-menu-section">
          <div class="quick-menu-grid">
            <div class="quick-menu-item" @click="navigateTo('/region-explore/intro')">
              <div class="quick-menu-icon-wrap" style="background: linear-gradient(135deg, #91e9c3, #4CAF50);">
                <img class="quick-menu-icon" src="/images/icon-culture.png" />
              </div>
              <span class="quick-menu-name">粤地探索</span>
            </div>
            <div class="quick-menu-item" @click="navigateTo('/chat')">
              <div class="quick-menu-icon-wrap" style="background: linear-gradient(135deg, #667eea, #764ba2);">
                <img class="quick-menu-icon" src="/images/chat-call.png" />
              </div>
              <span class="quick-menu-name">粤趣对话</span>
            </div>
            <div class="quick-menu-item" @click="navigateTo('/pronunciation')">
              <div class="quick-menu-icon-wrap" style="background: linear-gradient(135deg, #f093fb, #f5576c);">
                <img class="quick-menu-icon" src="/images/icon-pronunciation.png" />
              </div>
              <span class="quick-menu-name">粤音测试</span>
            </div>
            <div class="quick-menu-item" @click="navigateTo('/cantonese-learning')">
              <div class="quick-menu-icon-wrap" style="background: linear-gradient(135deg, #fa709a, #fee140);">
                <img class="quick-menu-icon" src="/images/icon-learning.png" />
              </div>
              <span class="quick-menu-name">粤趣学习</span>
            </div>
            <div class="quick-menu-item" @click="navigateTo('/study')">
              <div class="quick-menu-icon-wrap" style="background: linear-gradient(135deg, #ff9a9e, #fecfef);">
                <img class="quick-menu-icon" src="/images/icon-community.png" />
              </div>
              <span class="quick-menu-name">学习报告</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 订单模块 -->
      <div class="order-section">
        <div class="section-header">
          <span class="section-title">我的订单</span>
          <div class="section-more" @click="navigateTo('/orders')">
            <span>全部订单</span>
            <span class="arrow">›</span>
          </div>
        </div>
        <div class="order-menu">
          <div class="order-item" @click="navigateTo('/orders?status=1')">
            <img class="order-icon" src="/images/icon-learning.png" />
            <span class="order-name">待付款</span>
            <div class="order-badge" v-if="orderCount.unpaid > 0">{{ orderCount.unpaid }}</div>
          </div>
          <div class="order-item" @click="navigateTo('/orders?status=2')">
            <img class="order-icon" src="/images/icon-pronunciation.png" />
            <span class="order-name">待发货</span>
            <div class="order-badge" v-if="orderCount.unshipped > 0">{{ orderCount.unshipped }}</div>
          </div>
          <div class="order-item" @click="navigateTo('/orders?status=3')">
            <img class="order-icon" src="/images/icon-vocabulary.png" />
            <span class="order-name">待收货</span>
            <div class="order-badge" v-if="orderCount.unreceived > 0">{{ orderCount.unreceived }}</div>
          </div>
          <div class="order-item" @click="navigateTo('/orders?status=4')">
            <img class="order-icon" src="/images/icon-grammar.png" />
            <span class="order-name">待评价</span>
            <div class="order-badge" v-if="orderCount.uncommented > 0">{{ orderCount.uncommented }}</div>
          </div>
          <div class="order-item" @click="navigateTo('/orders?status=5')">
            <img class="order-icon" src="/images/icon-practice.png" />
            <span class="order-name">退换货</span>
          </div>
        </div>
      </div>

      <!-- 功能菜单 -->
      <div class="menu-section">
        <div class="menu-grid">
          <div class="menu-item" @click="navigateTo('/chat')">
            <div class="menu-icon-wrap">
              <img class="menu-icon" src="/images/icon-community.png" />
              <div class="menu-badge" v-if="messageCount > 0">{{ messageCount }}</div>
            </div>
            <span class="menu-name">消息通知</span>
          </div>
          <div class="menu-item" @click="navigateTo('/study')">
            <div class="menu-icon-wrap">
              <img class="menu-icon" src="/images/icon-learning.png" />
            </div>
            <span class="menu-name">学习记录</span>
          </div>
          <div class="menu-item" @click="navigateTo('/chat')">
            <div class="menu-icon-wrap">
              <img class="menu-icon" src="/images/icon-culture.png" />
            </div>
            <span class="menu-name">我的收藏</span>
          </div>
          <div class="menu-item" @click="navigateTo('/chat')">
            <div class="menu-icon-wrap">
              <img class="menu-icon" src="/images/icon-dictionary.png" />
            </div>
            <span class="menu-name">浏览足迹</span>
          </div>
        </div>
      </div>

      <!-- 设置列表 -->
      <div class="settings-section">
        <div class="setting-item" @click="navigateTo('/profile')">
          <div class="setting-left">
            <img class="setting-icon" src="/images/icon-vocabulary.png" />
            <span class="setting-name">账号设置</span>
          </div>
          <div class="setting-right">
            <span class="setting-arrow">›</span>
          </div>
        </div>
        <div class="setting-item" @click="navigateTo('/address')">
          <div class="setting-left">
            <img class="setting-icon" src="/images/icon-pronunciation.png" />
            <span class="setting-name">收货地址</span>
          </div>
          <div class="setting-right">
            <span class="setting-arrow">›</span>
          </div>
        </div>
        <div class="setting-item" @click="showToast('隐私设置')">
          <div class="setting-left">
            <img class="setting-icon" src="/images/icon-grammar.png" />
            <span class="setting-name">隐私设置</span>
          </div>
          <div class="setting-right">
            <span class="setting-arrow">›</span>
          </div>
        </div>
        <div class="setting-item" @click="showToast('意见反馈')">
          <div class="setting-left">
            <img class="setting-icon" src="/images/icon-practice.png" />
            <span class="setting-name">意见反馈</span>
          </div>
          <div class="setting-right">
            <span class="setting-arrow">›</span>
          </div>
        </div>
        <div class="setting-item" @click="showToast('在线客服')">
          <div class="setting-left">
            <img class="setting-icon" src="/images/icon-community.png" />
            <span class="setting-name">在线客服</span>
          </div>
          <div class="setting-right">
            <span class="setting-arrow">›</span>
          </div>
        </div>
        <div class="setting-item" @click="showToast('关于我们')">
          <div class="setting-left">
            <img class="setting-icon" src="/images/icon-culture.png" />
            <span class="setting-name">关于我们</span>
          </div>
          <div class="setting-right">
            <span class="setting-value">v2.0.0</span>
            <span class="setting-arrow">›</span>
          </div>
        </div>
      </div>

      <!-- 底部留白 -->
      <div class="bottom-space"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'

const router = useRouter()

const { t } = useI18n()

const userInfo = ref({
  name: 'bin',
  id: '1001',
  avatar: '/images/avatar.png',
  isVip: true
})

const orderCount = ref({
  unpaid: 1,
  unshipped: 0,
  unreceived: 2,
  uncommented: 1
})

const messageCount = ref(3)

const navigateTo = (url) => {
  router.push(url)
}

const showToast = (msg) => {
  ElMessage.info(t('mine.msg.featureInProgress', { feature: msg }))
}

onMounted(() => {
  // 可以在这里获取用户信息
  // getUserInfo()
  // getOrderCount()
})
</script>

<style scoped>
.mine-page {
  height: 100%;
  background-color: #f5f5f5;
  padding: 20px;
  overflow-y: auto;
}

.scroll-content {
  height: 100%;
  overflow-y: auto;
}

.user-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 0.4rem 0.3rem 0.3rem;
  margin-bottom: 0.2rem;
}

.user-main-info {
  display: flex;
  align-items: center;
  margin-bottom: 0.3rem;
}

.user-avatar {
  width: 1.2rem;
  height: 1.2rem;
  border-radius: 50%;
  border: 0.04rem solid rgba(255, 255, 255, 0.3);
  margin-right: 0.24rem;
}

.user-text {
  flex: 1;
}

.user-name-row {
  display: flex;
  align-items: center;
  margin-bottom: 0.12rem;
}

.user-name {
  font-size: 0.36rem;
  font-weight: bold;
  color: #ffffff;
  margin-right: 0.12rem;
}

.vip-badge {
  background: linear-gradient(135deg, #ffd700, #ffa500);
  color: #333;
  font-size: 0.2rem;
  font-weight: bold;
  padding: 0.04rem 0.12rem;
  border-radius: 0.2rem;
}

.user-desc {
  font-size: 0.24rem;
  color: rgba(255, 255, 255, 0.8);
}

.quick-menu-section {
  background-color: rgba(255, 255, 255, 0.15);
  border-radius: 0.16rem;
  padding: 0.24rem 0.2rem;
}

.quick-menu-grid {
  display: flex;
  justify-content: space-around;
}

.quick-menu-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  cursor: pointer;
}

.quick-menu-icon-wrap {
  width: 0.8rem;
  height: 0.8rem;
  border-radius: 0.16rem;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.12rem;
  box-shadow: 0 0.04rem 0.12rem rgba(0, 0, 0, 0.1);
}

.quick-menu-icon {
  width: 0.5rem;
  height: 0.4rem;
}

.quick-menu-name {
  font-size: 0.22rem;
  color: rgba(255, 255, 255, 0.9);
  text-align: center;
}

.order-section {
  background-color: #ffffff;
  margin-bottom: 0.2rem;
  padding: 0.3rem;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.24rem;
}

.section-title {
  font-size: 0.32rem;
  font-weight: bold;
  color: #333;
}

.section-more {
  display: flex;
  align-items: center;
  font-size: 0.26rem;
  color: #999;
  cursor: pointer;
}

.arrow {
  font-size: 0.32rem;
  margin-left: 0.04rem;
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
  width: 0.64rem;
  height: 0.64rem;
  margin-bottom: 0.12rem;
}

.order-name {
  font-size: 0.24rem;
  color: #666;
}

.order-badge {
  position: absolute;
  top: -0.08rem;
  right: 0.2rem;
  background-color: #ff4444;
  color: #ffffff;
  font-size: 0.2rem;
  min-width: 0.32rem;
  height: 0.32rem;
  line-height: 0.32rem;
  text-align: center;
  border-radius: 0.16rem;
  padding: 0 0.08rem;
}

.menu-section {
  background-color: #ffffff;
  margin-bottom: 0.2rem;
  padding: 0.3rem;
}

.menu-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.3rem;
}

.menu-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
}

.menu-icon-wrap {
  position: relative;
  margin-bottom: 0.12rem;
}

.menu-icon {
  width: 0.64rem;
  height: 0.64rem;
}

.menu-badge {
  position: absolute;
  top: -0.08rem;
  right: -0.08rem;
  background-color: #ff4444;
  color: #ffffff;
  font-size: 0.2rem;
  min-width: 0.32rem;
  height: 0.32rem;
  line-height: 0.32rem;
  text-align: center;
  border-radius: 0.16rem;
  padding: 0 0.08rem;
}

.menu-name {
  font-size: 0.24rem;
  color: #666;
  text-align: center;
}

.settings-section {
  background-color: #ffffff;
  margin-bottom: 0.2rem;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.3rem;
  border-bottom: 0.01rem solid #f0f0f0;
  transition: background-color 0.3s;
  cursor: pointer;
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-item:hover {
  background-color: #f9f9f9;
}

.setting-item:active {
  background-color: #f9f9f9;
}

.setting-left {
  display: flex;
  align-items: center;
  flex: 1;
}

.setting-icon {
  width: 0.48rem;
  height: 0.48rem;
  margin-right: 0.2rem;
}

.setting-name {
  font-size: 0.28rem;
  color: #333;
}

.setting-right {
  display: flex;
  align-items: center;
}

.setting-value {
  font-size: 0.24rem;
  color: #999;
  margin-right: 0.08rem;
}

.setting-arrow {
  font-size: 0.32rem;
  color: #ccc;
}

.bottom-space {
  height: 1.2rem;
}
</style>