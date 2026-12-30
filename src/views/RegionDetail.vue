<template>
  <div class="region-detail-page">
    <!-- 顶部城市横幅：城市名 + 标语 + 装饰元素 -->
    <div class="city-hero">
      <div class="hero-main">
        <h1 class="hero-city">{{ cityName }}</h1>
        <span class="hero-sub">{{ t('regionDetail.heroSubtitle') }}</span>
      </div>
      <div class="hero-chips">
        <span class="hero-chip chip-dialect">{{ t('regionDetail.chipDialect') }}</span>
        <span class="hero-chip chip-food">{{ t('regionDetail.chipFood') }}</span>
        <span class="hero-chip chip-culture">{{ t('regionDetail.chipCulture') }}</span>
      </div>
    </div>

    <!-- 主体区域 -->
    <div class="main-content">
      <!-- 左侧面板：文字介绍 + IP形象（2/5宽度） -->
      <div class="left-panel">
        <div class="intro-card">
          <div class="intro-quote">“</div>
          <div class="intro-text">
            <template v-if="loading">
              loading...
            </template>
            <template v-else>
              {{ regionInfo?.desc || '' }}
            </template>
          </div>
          <div class="intro-quote intro-quote-end">”</div>
        </div>
        <div class="character-container">
          <div class="character-ground" aria-hidden="true"></div>
          <div v-if="loading" class="loading-block"></div>
          <img v-else-if="regionIp" class="character-image" :src="regionIp" :alt="t('regionDetail.ipAlt')" />
        </div>
        <div class="panel-footer">{{ t('regionDetail.panelFooter') }}</div>
      </div>

      <!-- 右侧面板：地区特色 + 周边好物（3/5宽度） -->
      <div class="right-panel">
        <!-- 地区特色区域 -->
        <div class="region-features-section">
          <div class="section-header">
            <span class="section-title">{{ t('regionDetail.features') }}</span>
            <span class="section-line"></span>
          </div>

          <div class="feature-content">
            <div class="feature-image-container">
              <div class="carousel-wrapper">
                <div v-if="loading" class="loading-block"></div>
                <div
                  v-else
                  class="carousel-slide"
                  :style="{ transform: `translateX(-${currentImageIndex * 100}%)` }"
                >
                  <div
                    v-for="(image, index) in featureImages"
                    :key="index"
                    class="slide-item"
                  >
                    <img
                      class="feature-image"
                      :src="image.src"
                      :alt="image.name"
                    />
                    <div class="feature-text-overlay">
                      <h3 class="feature-title">{{ image.name }}</h3>
                      <p class="feature-desc">{{ image.desc }}</p>
                    </div>
                  </div>
                </div>
                <!-- 左右切换按钮 -->
                <button v-if="featureImages.length > 1" class="carousel-arrow prev" type="button" @click="prevImage" aria-label="prev">‹</button>
                <button v-if="featureImages.length > 1" class="carousel-arrow next" type="button" @click="nextImage" aria-label="next">›</button>
                <!-- 底部中间小圆点指示当前轮播图 -->
                <div class="carousel-indicators">
                  <span
                    v-for="(image, index) in featureImages"
                    :key="index"
                    class="indicator-dot"
                    :class="{ active: currentImageIndex === index }"
                  ></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 周边好物区域 -->
        <div class="surrounding-goods-section">
          <div class="section-header">
            <span class="section-title">{{ t('regionDetail.goods') }}</span>
            <span class="section-line"></span>
          </div>

          <!-- 分类切换标签 -->
          <div class="goods-tabs-wrapper">
            <div class="category-titles">
              <div
                v-for="(category, index) in categories"
                :key="index"
                class="category-title-item"
                :class="{ active: currentCategory === category.type }"
                @click="switchCategory(category.type)"
              >
                {{ t(category.nameKey) }}
              </div>
            </div>
          </div>

          <!-- 当前分类下的商品列表 -->
          <div class="products-container">
            <div v-if="loading" class="loading-block"></div>
            <div v-else-if="!currentProducts.length" class="products-empty">{{ t('regionDetail.emptyGoods') }}</div>
            <template v-else>
              <div
                v-for="(product, index) in currentProducts"
                :key="index"
                class="product-item"
                @click="viewProduct(product)"
              >
                <div class="product-image-wrapper">
                  <img
                    class="product-image"
                    :src="product.image"
                    :alt="product.name"
                  />
                  <div class="product-name-bar">
                    <span class="product-name">{{ product.name }}</span>
                    <span v-if="product.description" class="product-desc">{{ product.description }}</span>
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ImageAPI } from '@/api'

const route = useRoute()
const router = useRouter()

const { t } = useI18n()

const regionId = computed(() => {
  const raw = route.params?.id
  if (raw === null || typeof raw === 'undefined') return null
  const id = Number(raw)
  return Number.isFinite(id) ? id : null
})

const regionInfo = ref(null)

const loading = ref(false)

const regionIp = computed(() => {
  return regionInfo.value?.ip || ''
})

// 当前显示的图片索引
const currentImageIndex = ref(0)

// 城市名（路由 query 优先，兜底从 regionInfo）
const cityName = computed(() => {
  return String(route.query?.name || regionInfo.value?.name || t('regionDetail.features'))
})

// 地区特色图片数据
const featureImages = ref([])

// 手动切换：上/下一张（并重置自动轮播计时）
const prevImage = () => {
  const len = featureImages.value.length
  if (len <= 1) return
  currentImageIndex.value = (currentImageIndex.value - 1 + len) % len
  restartCarouselIfNeeded()
}

const nextImage = () => {
  switchImage()
  restartCarouselIfNeeded()
}

// 当前显示的图片
const currentImage = computed(() => {
  return featureImages.value[currentImageIndex.value]
})

// 轮播切换图片
const switchImage = () => {
  const len = featureImages.value.length
  if (len <= 1) return
  currentImageIndex.value = (currentImageIndex.value + 1) % len
}

let carouselTimer = null

// 当前选中的分类
const currentCategory = ref('')

const categoryMeta = [
  { type: 'clothing', nameKey: 'regionDetail.categories.souvenir' },
  { type: 'food', nameKey: 'regionDetail.categories.craft' },
  { type: 'feature', nameKey: 'regionDetail.categories.cultural' },
  { type: 'landmarks', nameKey: 'regionDetail.categories.landmarks' },
  { type: 'activities', nameKey: 'regionDetail.categories.activities' }
]

// 分类数据（仅展示后端返回非空的大类）
const categories = computed(() => {
  return categoryMeta.filter((c) => (products.value?.[c.type] || []).length > 0)
})

// 商品数据
const products = ref({
  clothing: [],
  food: [],
  landmarks: [],
  feature: [],
  activities: []
})

// 当前显示的商品列表
const currentProducts = computed(() => {
  return products.value[currentCategory.value] || []
})

// 切换分类
const switchCategory = (type) => {
  currentCategory.value = type
}

// 查看商品详情
const viewProduct = (product) => {
  // 可以跳转到商品详情页
  console.log('查看商品:', product)
  // router.push(`/product-detail?id=${product.id}`)
}

const restartCarouselIfNeeded = () => {
  if (carouselTimer) {
    clearInterval(carouselTimer)
    carouselTimer = null
  }

  if (featureImages.value.length > 1) {
    carouselTimer = setInterval(() => {
      switchImage()
    }, 4000)
  }
}

const loadRegionDetail = async (id) => {
  try {
    loading.value = true
    regionInfo.value = null
    featureImages.value = []
    currentCategory.value = ''
    products.value = {
      clothing: [],
      food: [],
      landmarks: [],
      feature: [],
      activities: []
    }

    const detail = await ImageAPI.getRegionDetail(id)
    const info = detail?.regionInfo || null
    regionInfo.value = info

    const feats = Array.isArray(detail?.featureImages) ? detail.featureImages : []
    featureImages.value = feats.map((f, index) => ({
      src: f.image || '/images/kaiping-diaolou.webp',
      name: f.name || `特色${index + 1}`,
      desc: f.desc || ''
    }))

    currentImageIndex.value = 0
    restartCarouselIfNeeded()

    products.value = {
      clothing: normalizeProducts(info?.clothing),
      food: normalizeProducts(info?.food),
      landmarks: normalizeProducts(info?.landmarks),
      feature: normalizeProducts(info?.feature),
      activities: normalizeProducts(info?.activities)
    }

    const firstCategory = categories.value[0]?.type
    currentCategory.value = firstCategory || ''
  } catch (e) {
    console.error('加载地区详情失败:', e)
  } finally {
    loading.value = false
  }
}

const normalizeProducts = (list) => {
  if (!Array.isArray(list)) return []
  return list.map((p) => ({
    id: p?.id,
    name: String(p?.name || p?.title || '').trim() || '未命名',
    image: p?.image || '/images/topic1.png',
    description: p?.description || ''
  }))
}

onUnmounted(() => {
  if (carouselTimer) {
    clearInterval(carouselTimer)
    carouselTimer = null
  }
})

watch(
  () => regionId.value,
  (id) => {
    if (!id) {
      router.replace('/region-explore/intro')
      return
    }
    loadRegionDetail(id)
  },
  { immediate: true }
)
</script>

<style scoped>
.region-detail-page {
  width: 100%;
  height: 100vh;
  background: linear-gradient(135deg, #b2e6e6 0%, #85d8d8 100%);
  padding: 16px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.main-content {
  max-width: 1400px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  gap: 20px;
  flex: 1;
  min-height: 0; /* 弹性占满剩余一屏，避免右侧溢出滚动 */
  align-items: stretch;
}

/* ============ 顶部城市横幅 ============ */
.city-hero {
  max-width: 1400px;
  width: 100%;
  margin: 0 auto 14px;
  padding: 14px 28px;
  border-radius: 18px;
  background: linear-gradient(120deg, rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0.25));
  backdrop-filter: blur(6px);
  box-shadow: 0 6px 18px rgba(10, 90, 90, 0.12);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  flex-shrink: 0;
}

.hero-main {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.hero-city {
  margin: 0;
  font-size: 30px;
  font-weight: 900;
  color: #0f5a5a;
  letter-spacing: 2px;
  line-height: 1.1;
}

.hero-sub {
  font-size: 14px;
  color: rgba(15, 90, 90, 0.72);
  font-weight: 600;
}

.hero-chips {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.hero-chip {
  padding: 6px 14px 6px 26px;
  border-radius: 999px;
  background: rgba(78, 205, 196, 0.18);
  color: #0f6b66;
  font-size: 13px;
  font-weight: 700;
  border: 1px solid rgba(78, 205, 196, 0.35);
  position: relative;
}

/* 彩色圆点替代 emoji 前缀 */
.hero-chip::before {
  content: '';
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #4ecdc4;
}

.hero-chip.chip-food::before { background: #ffb74d; }
.hero-chip.chip-culture::before { background: #ba68c8; }

/* ============ 左侧面板 ============ */
.left-panel {
  width: 32%;
  background: linear-gradient(180deg, #eafaf8 0%, #d9f2ef 100%);
  border-radius: 20px;
  padding: 26px 24px 18px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 18px;
  box-shadow: 0 8px 22px rgba(10, 90, 90, 0.14);
  min-height: 0;
  height: 100%;
  position: relative;
  overflow: hidden;
}

/* 装饰光斑 */
.left-panel::before {
  content: '';
  position: absolute;
  top: -50px;
  right: -50px;
  width: 160px;
  height: 160px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(78, 205, 196, 0.28), transparent 70%);
  pointer-events: none;
}

.intro-card {
  position: relative;
  background: rgba(255, 255, 255, 0.75);
  border-radius: 16px;
  padding: 18px 20px 14px;
  box-shadow: inset 0 0 0 1px rgba(78, 205, 196, 0.25);
  flex-shrink: 0;
}

.intro-quote {
  position: absolute;
  top: -14px;
  left: 12px;
  font-size: 44px;
  line-height: 1;
  color: rgba(78, 205, 196, 0.55);
  font-weight: 900;
  font-family: Georgia, serif;
}

.intro-quote-end {
  top: auto;
  left: auto;
  right: 12px;
  bottom: -26px;
}

.intro-text {
  font-size: 16px;
  line-height: 1.9;
  color: #14666b;
  font-weight: 600;
}

.character-container {
  flex: 1;
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  min-height: 0;
  overflow: hidden;
}

/* 人物脚下的地面光晕 */
.character-ground {
  position: absolute;
  bottom: 6px;
  left: 50%;
  transform: translateX(-50%);
  width: 68%;
  height: 26px;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(20, 102, 107, 0.22), transparent);
}

.character-image {
  position: relative;
  max-width: 88%;
  max-height: 100%;
  width: auto;
  height: 100%;
  object-fit: contain;
  margin-bottom: 8px;
  filter: drop-shadow(0 10px 16px rgba(10, 90, 90, 0.25));
  animation: characterFloat 4s ease-in-out infinite;
}

@keyframes characterFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

.panel-footer {
  text-align: center;
  font-size: 12px;
  letter-spacing: 3px;
  color: rgba(20, 102, 107, 0.5);
  padding-top: 6px;
  border-top: 1px dashed rgba(20, 102, 107, 0.2);
  flex-shrink: 0;
}

/* 右侧面板（3/5宽度） */
.right-panel {
  width: 68%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  height: 100%;
}

/* 地区特色区域 */
.region-features-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex-shrink: 0;
}

/* 分区标题（标题 + 渐隐线） */
.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.section-title {
  font-size: 22px;
  font-weight: 900;
  color: #0f5a5a;
  letter-spacing: 2px;
}

.section-line {
  flex: 1;
  height: 3px;
  border-radius: 3px;
  background: linear-gradient(90deg, rgba(78, 205, 196, 0.75), rgba(78, 205, 196, 0));
}

.feature-content {
  display: flex;
  flex-direction: column;
}

.carousel-wrapper {
  width: 100%;
  height: 100%;
  overflow: hidden;
  position: relative;
}

.carousel-slide {
  display: flex;
  width: 100%;
  height: 100%;
  transition: transform 0.6s ease-in-out;
}

.slide-item {
  min-width: 100%;
  height: 100%;
  position: relative;
}

.carousel-indicators {
  position: absolute;
  left: 50%;
  bottom: 12px;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  z-index: 2;
}

/* 左右切换箭头 */
.carousel-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 38px;
  height: 38px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.82);
  color: #0f5a5a;
  font-size: 24px;
  line-height: 1;
  font-weight: 900;
  cursor: pointer;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18);
  transition: background 0.2s ease, transform 0.2s ease;
}

.carousel-arrow:hover {
  background: #ffffff;
  transform: translateY(-50%) scale(1.08);
}

.carousel-arrow.prev { left: 14px; }
.carousel-arrow.next { right: 14px; }

.indicator-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.4);
}

.indicator-dot.active {
  width: 10px;
  height: 10px;
  background: #ffffff;
}

.feature-image-container {
  position: relative;
  width: 100%;
  height: clamp(220px, 34vh, 340px);
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: transform 0.3s ease;
}

.feature-image-container:hover {
  transform: scale(1.01);
}

.feature-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.image-switch-btn {
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  width: 40px;
  height: 40px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.3s ease;
  z-index: 2;
}

.image-switch-btn:hover {
  background: rgba(0, 0, 0, 0.7);
}

.switch-arrow {
  color: #ffffff;
  font-size: 20px;
  font-weight: bold;
}

/* 文字叠加在图片底部 */
.feature-text-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.65), transparent);
  padding: 18px 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  z-index: 1;
  align-items: flex-start;
  text-align: left;
}

.feature-title {
  font-size: 24px;
  font-weight: bold;
  color: #ffffff;
  margin: 0;
  line-height: 1.4;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.feature-desc {
  font-size: 14px;
  font-weight: normal;
  color: #ffffff;
  line-height: 1.5;
  margin: 0;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
}

/* 周边好物区域 */
.surrounding-goods-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
  min-height: 0; /* 占满剩余高度，商品区内滚动 */
}

.goods-tabs-wrapper {
  background: linear-gradient(135deg, #a8efe0 0%, #8be0cf 100%);
  border-radius: 24px;
  padding: 6px 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  margin-top: 4px;
}

.category-titles {
  display: flex;
  gap: 12px;
  align-items: center;
}

.category-title-item {
  flex: 1;
  padding: 10px 18px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 20px;
  font-size: 16px;
  font-weight: 700;
  color: #3a6b6b;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: none;
}

.category-title-item:hover {
  background: rgba(255, 255, 255, 0.6);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.category-title-item.active {
  background: #ffffff;
  color: #40a7a0;
  box-shadow: 0 4px 12px rgba(78, 205, 196, 0.35);
}

.products-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 16px;
  width: 100%;
  flex: 1;
  margin-top: 4px;
  align-content: start;
  overflow-y: auto;
  padding-bottom: 6px;
  scrollbar-width: thin;
}

.products-empty {
  grid-column: 1 / -1;
  text-align: center;
  padding: 32px 0;
  color: rgba(15, 90, 90, 0.55);
  font-size: 14px;
}

.product-item {
  cursor: pointer;
  display: flex;
  animation: productIn 0.35s ease both;
}

@keyframes productIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.product-image-wrapper {
  position: relative;
  width: 100%;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 6px 16px rgba(10, 90, 90, 0.14);
  background: #ffffff;
  display: flex;
  flex-direction: column;
  transition: transform 0.22s ease, box-shadow 0.22s ease;
}

.product-item:hover .product-image-wrapper {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(10, 90, 90, 0.2);
}

.product-image {
  width: 100%;
  height: clamp(120px, 17vh, 170px);
  object-fit: cover;
  display: block;
  transition: transform 0.35s ease;
}

.product-item:hover .product-image {
  transform: scale(1.06);
}

.product-name-bar {
  min-height: 62px;
  padding: 9px 12px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  border-top: 1px solid #f2f5f5;
}

.product-name {
  font-size: 16px;
  font-weight: 700;
  color: #216c6c;
  text-align: center;
}

.product-desc {
  font-size: 12px;
  color: rgba(33, 108, 108, 0.6);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  max-width: 100%;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .region-detail-page {
    height: auto;
    min-height: 100vh;
    overflow: auto;
    -webkit-overflow-scrolling: touch;
  }

  .main-content {
    flex-direction: column;
    height: auto;
  }

  .left-panel {
    width: 100%;
    height: auto;
    min-height: 420px;
  }

  .right-panel {
    width: 100%;
    height: auto;
  }

  .surrounding-goods-section {
    min-height: 0;
  }

  .feature-image-container {
    height: clamp(200px, 36vw, 320px);
  }

  .category-titles {
    flex-wrap: wrap;
  }

  .category-title-item {
    flex: 1 1 calc(33.333% - 12px);
    min-width: 120px;
  }
}

@media (max-width: 768px) {
  .region-detail-page {
    padding: 12px;
  }

  .main-content {
    gap: 16px;
  }

  .left-panel {
    padding: 16px;
  }

  .section-title {
    font-size: 18px;
  }

  .hero-city {
    font-size: 22px;
  }

  .intro-text {
    font-size: 14px;
  }

  .feature-image-container {
    height: 200px;
  }

  .product-image {
    height: 140px;
  }

  .feature-title {
    font-size: 18px;
  }

  .feature-desc {
    font-size: 13px;
  }

  .category-titles {
    flex-direction: column;
    gap: 12px;
  }

  .category-title-item {
    width: 100%;
    flex: none;
  }

  .products-container {
    flex: none;
    flex-wrap: wrap;
  }

  .product-item {
    flex: 0 0 calc(50% - 9px);
  }
}
</style>
