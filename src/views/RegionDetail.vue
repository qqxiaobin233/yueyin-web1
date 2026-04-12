<template>
  <div class="region-detail-page">
    <!-- 主体区域 -->
    <div class="main-content">
      <!-- 左侧面板：文字介绍 + IP形象（2/5宽度） -->
      <div class="left-panel">
        <div class="intro-text">
          <template v-if="loading">
            loading...
          </template>
          <template v-else>
            {{ regionInfo?.desc || '' }}
          </template>
        </div>
        <div class="character-container">
          <div v-if="loading" class="loading-block"></div>
          <img v-else-if="regionIp" class="character-image" :src="regionIp" :alt="t('regionDetail.ipAlt')" />
        </div>
      </div>
      
      <!-- 右侧面板：地区特色 + 周边好物（3/5宽度） -->
      <div class="right-panel">
        <!-- 地区特色区域 -->
        <div class="region-features-section">
          <div class="section-title-banner">{{ t('regionDetail.features') }}</div>
          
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
          <div class="section-title-banner">{{ t('regionDetail.goods') }}</div>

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
            <div
              v-else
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
                </div>
              </div>
            </div>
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

// 地区特色图片数据
const featureImages = ref([])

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
      src: f.image || '/images/kaiping-diaolou.jpg',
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
  height: auto;
  min-height: 100vh;
  background: linear-gradient(135deg, #b2e6e6 0%, #85d8d8 100%);
  padding: 16px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow: auto;
  -webkit-overflow-scrolling: touch;
}

.main-content {
  max-width: 1400px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  gap: 20px;
  height: calc(100vh - 32px); /* 减去上下 padding，使整体刚好一屏 */
  min-height: 0;
  flex: 1;
  align-items: stretch;
}

/* 左侧面板（2/5宽度） */
.left-panel {
  width: 32%;
  background: #e0f4f4; /* 调整为参考图2中的浅绿色系 */
  border-radius: 16px;
  padding: 28px 24px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  min-height: 0;
  height: 100%;
}

.intro-text {
  font-size: 18px;
  line-height: 1.9;
  color: #1a6b6b;
  font-weight: bold;
  flex-shrink: 0;
  margin-bottom: 12px;
}

.character-container {
  flex: 1;
  display: flex;
  align-items: center; /* 人物整体上移一点 */
  justify-content: center;
  min-height: 0;
  overflow: hidden;
}

.character-image {
  max-width: 88%;
  max-height: 100%;
  width: auto;
  height: 100%;
  object-fit: contain;
  margin-bottom: 12px; /* 轻微保留与底部的间距 */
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
}

.section-title-banner {
  font-size: 22px;
  font-weight: bold;
  color: #ffffff;
  text-align: center;
  padding: 14px 24px;
  background: #4ecdc4;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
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
  height: 280px;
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
}

.goods-tabs-wrapper {
  background: linear-gradient(135deg, #a8efe0 0%, #8be0cf 100%);
  border-radius: 24px;
  padding: 6px 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  margin-top: 4px;
}

.products-container {
  display: flex;
  gap: 18px;
  width: 100%;
  flex: 1;
  margin-top: 4px;
  flex-wrap: wrap;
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
  color: #ffffff;
  color: #40a7a0;
  box-shadow: 0 4px 12px rgba(78, 205, 196, 0.35);
}

.product-item {
  flex: 0 0 calc(50% - 9px);
  cursor: pointer;
  display: flex;
}

.product-image-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  background: #ffffff;
  display: flex;
  flex-direction: column;
}

.product-image {
  width: 100%;
  height: 180px;
  object-fit: cover;
  display: block;
}

.product-name-bar {
  height: 64px;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  border-top: 1px solid #f2f5f5;
}

.product-name {
  font-size: 18px;
  font-weight: 700;
  color: #216c6c;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .main-content {
    flex-direction: column;
    height: auto;
  }

  .region-detail-page {
    height: auto;
    min-height: 100vh;
    overflow: auto;
    -webkit-overflow-scrolling: touch;
  }

  .left-panel {
    width: 100%;
    height: auto;
  }

  .right-panel {
    width: 100%;
    height: auto;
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

  .section-title-banner {
    font-size: 18px;
    padding: 12px 20px;
  }

  .intro-text {
    font-size: 14px;
  }

  .feature-image-container {
    height: 200px;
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