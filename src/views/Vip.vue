<template>
  <div class="vip-page">
    <div class="vip-container">
      <div class="vip-head">
        <h2 class="vip-title">{{ t('vip.title') }}</h2>
        <div class="vip-sub">{{ t('vip.subtitle') }}</div>
      </div>
      <div class="vip-card">
        <div class="vip-row">
          <div class="vip-label">{{ t('vip.statusLabel') }}</div>
          <div class="vip-value" :class="{ active: isVipActive }">{{ isVipActive ? t('vip.active') : t('vip.inactive') }}</div>
        </div>

        <div class="vip-plan-list">
          <div
            class="vip-plan"
            :class="{ active: selectedPlan === 'monthly' }"
            role="button"
            tabindex="0"
            @click="selectedPlan = 'monthly'"
          >
            <div class="vip-plan-head">
              <div class="vip-plan-price">¥ 15</div>
              <div class="vip-plan-sub">/ 1 个月</div>
            </div>
            <div class="vip-plan-benefits">
              <div class="vip-plan-benefit">✓ {{ t('vip.benefits.chatUnlimited') }}</div>
              <div class="vip-plan-benefit">✓ {{ t('vip.benefits.tests') }}</div>
              <div class="vip-plan-benefit">✓ {{ t('vip.benefits.report') }}</div>
              <div class="vip-plan-benefit">✓ {{ t('vip.benefits.noAds') }}</div>
              <div class="vip-plan-benefit">✓ {{ t('vip.benefits.customTrip') }}</div>
            </div>
          </div>
          <div
            class="vip-plan"
            :class="{ active: selectedPlan === 'quarterly' }"
            role="button"
            tabindex="0"
            @click="selectedPlan = 'quarterly'"
          >
            <div class="vip-plan-head">
              <div class="vip-plan-price">¥ 39</div>
              <div class="vip-plan-sub">/ 3 个月</div>
            </div>
            <div class="vip-plan-benefits">
              <div class="vip-plan-benefit">✓ {{ t('vip.benefits.chatUnlimited') }}</div>
              <div class="vip-plan-benefit">✓ {{ t('vip.benefits.tests') }}</div>
              <div class="vip-plan-benefit">✓ {{ t('vip.benefits.report') }}</div>
              <div class="vip-plan-benefit">✓ {{ t('vip.benefits.noAds') }}</div>
              <div class="vip-plan-benefit">✓ {{ t('vip.benefits.ip') }}</div>
              <div class="vip-plan-benefit">✓ {{ t('vip.benefits.customTrip') }}</div>
            </div>
          </div>
          <div
            class="vip-plan"
            :class="{ active: selectedPlan === 'yearly' }"
            role="button"
            tabindex="0"
            @click="selectedPlan = 'yearly'"
          >
            <div class="vip-plan-head">
              <div class="vip-plan-price">¥ 128</div>
              <div class="vip-plan-sub">/ 12 个月</div>
            </div>
            <div class="vip-plan-benefits">
              <div class="vip-plan-benefit">✓ {{ t('vip.benefits.chatUnlimited') }}</div>
              <div class="vip-plan-benefit">✓ {{ t('vip.benefits.tests') }}</div>
              <div class="vip-plan-benefit">✓ {{ t('vip.benefits.report') }}</div>
              <div class="vip-plan-benefit">✓ {{ t('vip.benefits.noAds') }}</div>
              <div class="vip-plan-benefit">✓ {{ t('vip.benefits.ip') }}</div>
              <div class="vip-plan-benefit">✓ {{ t('vip.benefits.guide') }}</div>
              <div class="vip-plan-benefit">✓ {{ t('vip.benefits.community') }}</div>
              <div class="vip-plan-benefit">✓ {{ t('vip.benefits.customTrip') }}</div>
            </div>
          </div>
        </div>

        <div class="vip-actions">
          <button class="primary-btn" type="button" :disabled="isVipActive" @click="buyVip">
            {{ isVipActive ? t('vip.purchased') : t('vip.buyNow') }}
          </button>
          <button v-if="fromRegionAttractions" class="ghost-btn" type="button" @click="backToUnlock">{{ t('vip.backToUnlock') }}</button>
          <button v-else class="ghost-btn" type="button" @click="clearVip">{{ t('vip.clearVip') }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { storage } from '@/utils/storage'

const route = useRoute()
const router = useRouter()

const { t } = useI18n()

const fromRegionAttractions = computed(() => {
  return typeof route.query.from === 'string' && route.query.from === 'region-attractions'
})

const selectedPlan = ref('monthly')

const vipStatus = ref(storage.get('vipStatus'))

const syncVipStatus = () => {
  vipStatus.value = storage.get('vipStatus')
}

const isVipActive = computed(() => {
  const vip = vipStatus.value
  if (!vip || !vip.active) return false
  if (!vip.expiry) return false
  return Date.now() < vip.expiry
})

const buyVip = () => {
  const now = Date.now()
  const days30 = 30 * 24 * 60 * 60 * 1000
  const days90 = 90 * 24 * 60 * 60 * 1000
  const days365 = 365 * 24 * 60 * 60 * 1000

  let plan = selectedPlan.value
  let price = 15
  let expiry = now + days30
  if (plan === 'quarterly') {
    price = 39
    expiry = now + days90
  }
  if (plan === 'yearly') {
    price = 128
    expiry = now + days365
  }

  storage.set('vipStatus', {
    active: true,
    plan,
    price,
    purchasedAt: now,
    expiry
  })

  syncVipStatus()

  if (fromRegionAttractions.value) {
    backToUnlock()
  }
}

const clearVip = () => {
  storage.remove('vipStatus')
  syncVipStatus()
}

const backToUnlock = () => {
  const city = typeof route.query.city === 'string' ? route.query.city : '广州'
  const returnView = typeof route.query.returnView === 'string' ? route.query.returnView : ''
  const view = returnView === 'plan-result' ? 'plan-result' : 'home'
  router.push({
    path: '/region-explore/attractions',
    query: { view, city }
  })
}

onMounted(() => {
  const p = typeof route.query.plan === 'string' ? route.query.plan : ''
  selectedPlan.value = p === 'monthly' || p === 'quarterly' || p === 'yearly' ? p : 'monthly'
  syncVipStatus()
})
</script>

<style scoped>
.vip-page {
  padding: 16px;
  min-height: 100vh;
  background: linear-gradient(135deg, #b2e6e6 0%, #85d8d8 100%);
}

.vip-container {
  max-width: 920px;
  margin: 0 auto;
  background-color: rgba(255, 255, 255, 0.92);
  padding: 18px;
  border-radius: 14px;
  box-shadow: 0 10px 30px rgba(5, 93, 111, 0.12);
}

.vip-head {
  margin-bottom: 14px;
}

.vip-title {
  margin: 0;
  font-size: 18px;
  font-weight: 900;
  color: #023c48;
}

.vip-sub {
  margin-top: 6px;
  font-size: 13px;
  color: rgba(2, 60, 72, 0.75);
}

.vip-card {
  padding: 16px;
  border-radius: 14px;
  border: 1px solid rgba(5, 93, 111, 0.12);
  background: rgba(255, 255, 255, 0.95);
}

.vip-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
}

.vip-row:last-child {
  border-bottom: none;
}

.vip-label {
  font-size: 15px;
  font-weight: 900;
  color: rgba(2, 60, 72, 0.75);
}

.vip-value {
  font-size: 15px;
  font-weight: 900;
  color: #b42318;
}

.vip-value.active {
  color: #047857;
}

.vip-plan-list {
  margin-top: 10px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.vip-plan {
  border-radius: 14px;
  border: 1px solid rgba(5, 93, 111, 0.12);
  background: rgba(255, 255, 255, 0.96);
  padding: 12px;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.vip-plan:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 20px rgba(5, 93, 111, 0.12);
}

.vip-plan.active {
  border-color: rgba(255, 146, 66, 0.7);
  box-shadow: 0 12px 22px rgba(255, 146, 66, 0.16);
}

.vip-plan-head {
  display: flex;
  align-items: baseline;
  gap: 6px;
  justify-content: center;
}

.vip-plan-price {
  font-size: 18px;
  font-weight: 900;
  color: #023c48;
}

.vip-plan-sub {
  font-size: 12px;
  color: rgba(2, 60, 72, 0.7);
}

.vip-plan-benefits {
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.vip-plan-benefit {
  font-size: 13px;
  color: rgba(2, 60, 72, 0.85);
  font-weight: 700;
}

.vip-actions {
  margin-top: 14px;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.primary-btn,
.ghost-btn {
  height: 38px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid transparent;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.primary-btn {
  background: linear-gradient(135deg, #0490a5, #06c3b6);
  color: #fff;
  box-shadow: 0 10px 20px rgba(4, 144, 165, 0.22);
}

.primary-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 26px rgba(4, 144, 165, 0.28);
}

.primary-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.ghost-btn {
  background: rgba(255, 255, 255, 0.9);
  border-color: rgba(5, 93, 111, 0.2);
  color: #023c48;
}

.ghost-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 20px rgba(5, 93, 111, 0.12);
}
</style>
