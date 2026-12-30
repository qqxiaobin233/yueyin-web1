<template>
  <div ref="pageEl" class="region-explore-page">
    <!-- 背景地图（横版底图：优先使用管理后台「粤地探索/网站封面」资源） -->
    <img
      ref="mapImgEl"
      class="map-bg"
      :src="mapBg || '/images/region-explore-bg.webp'"
      :alt="t('regionExplore.mapAlt')"
      @load="updateHotspotOverlay"
    />

    <!-- 地区标点层（贴合底图内容区，横竖屏自适应） -->
    <div class="regions-layer" :style="hotspotOverlayStyle">
      <div
        v-for="(region, rIdx) in regions"
        :key="region.id"
        class="region-marker"
        :style="{ left: region.left, top: region.top, '--d': `${(rIdx * 0.22).toFixed(2)}s` }"
        role="button"
        tabindex="0"
        :aria-label="region.displayName"
        @click="onRegionTap(region)"
        @keydown.enter.prevent="onRegionTap(region)"
      >
        <div class="marker-float">
          <!-- 水面涟漪光圈 -->
          <span class="marker-halo" aria-hidden="true"></span>
          <!-- 地标建筑图片 -->
          <img
            v-if="region.icon"
            class="landmark-icon"
            :src="region.icon"
            :alt="region.displayName"
            @error="onIconError(region, $event)"
          />
          <div v-else class="landmark-fallback">
            <el-icon><MapLocation /></el-icon>
          </div>

          <!-- 城市名称图片 -->
          <img
            v-if="region.nameImage"
            class="city-name-image"
            :src="region.nameImage"
            :alt="region.displayName"
            @error="onNameImageError(region, $event)"
          />
          <!-- 无名称图时的文字牌 -->
          <div v-else class="city-name-plate">{{ region.displayName }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { MapLocation } from '@element-plus/icons-vue'
import { RegionAPI, AssetAPI, MetricsAPI } from '@/api'

const router = useRouter()

const { t, locale } = useI18n()

// 横版底图：优先取管理后台「网站」分类下名为「地区简介底图」的资源，
// 兼容旧「粤地探索/网站封面」，失败时回退本地裁剪版底图
const mapBg = ref('/images/region-explore-bg.webp')

const getVisitorId = () => {
  const key = 'yueyin_intro_visitor_id'
  try {
    let id = localStorage.getItem(key)
    if (!id) {
      id = window.crypto?.randomUUID?.()
        || `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
      localStorage.setItem(key, id)
    }
    return id
  } catch (e) {
    return `session-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  }
}

const recordIntroVisit = () => {
  MetricsAPI.recordIntroVisit(getVisitorId()).catch(() => {
    // 访问统计失败不影响探索页使用
  })
}

const loadMapBg = async () => {
  try {
    let url = await AssetAPI.getImageByCategoryAndName('网站', '地区简介底图')
    if (!url) url = await AssetAPI.getImageByCategoryAndName('粤地探索', '网站封面')
    if (url) mapBg.value = url
  } catch (e) {
    // 静默回退到本地底图
  }
}

const pageEl = ref(null)
const mapImgEl = ref(null)
const hotspotOverlayStyle = ref({})

// 中文名 → i18n cities key
const cityNameKeyMap = {
  广州: 'guangzhou',
  深圳: 'shenzhen',
  珠海: 'zhuhai',
  佛山: 'foshan',
  东莞: 'dongguan',
  中山: 'zhongshan',
  江门: 'jiangmen',
  肇庆: 'zhaoqing',
  惠州: 'huizhou',
  香港: 'hong_kong',
  澳门: 'macau'
}

// 横版底图上的地区摆放位置（第五版：按用户反馈微调——
// 广州/东莞/惠州整体左移收紧上方，中山移到河流上方最右侧，
// 珠海往右上移，缓解下方拥挤）
// left/top 为百分比，为整个「地标图标+名称」组合的中心点
const webPositions = {
  肇庆: { left: '12%', top: '22%' },
  广州: { left: '33%', top: '26%' },
  惠州: { left: '90%', top: '68%' },
  佛山: { left: '64%', top: '16%' },
  东莞: { left: '70%', top: '74%' },
  江门: { left: '12%', top: '52%' },
  中山: { left: '73%', top: '40%' },
  深圳: { left: '52%', top: '34%' },
  香港: { left: '90%', top: '25%' },
  珠海: { left: '30%', top: '56%' },
  澳门: { left: '49%', top: '66%' }
}

// 后端不可用时的兜底顺序（仅保证可点击跳转）
const fallbackRegions = [
  { id: 1, name: '广州' },
  { id: 2, name: '深圳' },
  { id: 3, name: '珠海' },
  { id: 4, name: '佛山' },
  { id: 5, name: '东莞' },
  { id: 6, name: '中山' },
  { id: 7, name: '江门' },
  { id: 8, name: '肇庆' },
  { id: 9, name: '惠州' },
  { id: 10, name: '香港' },
  { id: 11, name: '澳门' }
]

const displayName = (name) => {
  const key = cityNameKeyMap[name]
  if (key) {
    const label = t(`cities.${key}`)
    if (label && label !== `cities.${key}`) return label
  }
  return name
}

const regions = ref([])

const buildRegions = (list) => {
  return (list || [])
    .filter((r) => r && r.name)
    .map((r) => {
      const pos = webPositions[r.name] || { left: '50%', top: '50%' }
      return {
        id: r.id,
        name: r.name,
        displayName: displayName(r.name),
        // 优先使用本地「贴边」图（已裁掉透明边，图标与名称可 0 间隙贴合），失败回退后台原图
        icon: `/images/trim/${r.name}_icon.webp`,
        iconFallback: r.icon || '',
        nameImage: `/images/trim/${r.name}_name.webp`,
        nameImageFallback: r.nameImage || '',
        left: pos.left,
        top: pos.top
      }
    })
}

const loadRegions = async () => {
  const data = await RegionAPI.listRegions().catch(() => null)
  const list = data?.regions?.length ? data.regions : fallbackRegions
  regions.value = buildRegions(list)
}

// 图标/名称图加载失败时降级：贴边图 → 后台原图 → 隐藏
const onIconError = (region, e) => {
  if (region.iconFallback) {
    region.icon = region.iconFallback
    region.iconFallback = ''
  } else {
    region.icon = ''
    e.target?.remove()
  }
}

const onNameImageError = (region, e) => {
  if (region.nameImageFallback) {
    region.nameImage = region.nameImageFallback
    region.nameImageFallback = ''
  } else {
    region.nameImage = ''
    e.target?.remove()
  }
}

const onRegionTap = (region) => {
  router.push(`/region-detail/${region.id}?name=${region.displayName}`)
}

// 热点层对齐「可见区域」（cover 裁剪后的可视交集），
// 保证百分比定位的地标永远落在屏幕内，不会被左右裁掉
const updateHotspotOverlay = () => {
  const page = pageEl.value
  const img = mapImgEl.value
  if (!page || !img) return

  const naturalW = img.naturalWidth || 0
  const naturalH = img.naturalHeight || 0
  if (!naturalW || !naturalH) return

  const pageRect = page.getBoundingClientRect()
  const imgRect = img.getBoundingClientRect()

  const boxW = imgRect.width
  const boxH = imgRect.height
  // cover：取较大缩放比，图片铺满容器，超出部分被裁掉（偏移可能为负）
  const scale = Math.max(boxW / naturalW, boxH / naturalH)

  const contentW = naturalW * scale
  const contentH = naturalH * scale
  const contentLeft = imgRect.left - pageRect.left + (boxW - contentW) / 2
  const contentTop = imgRect.top - pageRect.top + (boxH - contentH) / 2

  // 可见区域 = 图片内容区与容器的交集
  const visLeft = Math.max(contentLeft, 0)
  const visTop = Math.max(contentTop, 0)
  const visRight = Math.min(contentLeft + contentW, boxW)
  const visBottom = Math.min(contentTop + contentH, boxH)
  const visW = Math.max(visRight - visLeft, 0)
  const visH = Math.max(visBottom - visTop, 0)

  hotspotOverlayStyle.value = {
    left: `${visLeft}px`,
    top: `${visTop}px`,
    width: `${visW}px`,
    height: `${visH}px`
  }
}

onMounted(() => {
  loadMapBg()
  loadRegions()
  recordIntroVisit()

  updateHotspotOverlay()
  window.addEventListener('resize', updateHotspotOverlay)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateHotspotOverlay)
})
</script>

<style scoped>
.region-explore-page {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  background: linear-gradient(180deg, #cfeefb 0%, #a8ddf5 100%);
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 背景地图 - 自适应铺满剩余屏幕（cover，超出部分裁剪） */
.map-bg {
  position: absolute;
  inset: 0;
  height: 100%;
  width: 100%;
  object-fit: cover;
  object-position: center center;
  display: block;
  image-rendering: auto;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
}

/* 地区标点层 */
.regions-layer {
  position: absolute;
  pointer-events: none;
}

/* ============ 地区标点（第四版：等比放大 + 动效） ============ */
.region-marker {
  position: absolute;
  transform: translate(-50%, -50%);
  cursor: pointer;
  pointer-events: auto;
  transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.22s ease;
  /* 入场：错峰弹出 */
  animation: markerPop 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  animation-delay: var(--d, 0s);
}

.region-marker:hover {
  transform: translate(-50%, -50%) scale(1.1);
  filter: drop-shadow(0 10px 18px rgba(3, 60, 72, 0.3));
  z-index: 6;
}

.region-marker:focus-visible {
  outline: 2px solid rgba(5, 93, 111, 0.6);
  outline-offset: 4px;
  border-radius: 8px;
}

/* 悬浮呼吸：每个标点以不同延迟轻轻起伏 */
.marker-float {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  animation: markerBob 3.6s ease-in-out infinite;
  animation-delay: var(--d, 0s);
}

@keyframes markerPop {
  from {
    opacity: 0;
    transform: translate(-50%, -30%) scale(0.35);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}

@keyframes markerBob {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-6px);
  }
}

/* 水面涟漪光圈（图标底部） */
.marker-halo {
  position: absolute;
  left: 50%;
  bottom: -8px;
  width: 64px;
  height: 16px;
  transform: translateX(-50%);
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0));
  pointer-events: none;
}

.marker-halo::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  width: 26px;
  height: 8px;
  margin: -4px 0 0 -13px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.9);
  opacity: 0;
  animation: markerRipple 2.8s ease-out infinite;
  animation-delay: var(--d, 0s);
}

@keyframes markerRipple {
  0% {
    transform: scale(0.5);
    opacity: 0.9;
  }
  70% {
    transform: scale(2.4);
    opacity: 0;
  }
  100% {
    transform: scale(2.4);
    opacity: 0;
  }
}

/* 地标图标：等比例放大（以高度为基准，宽窄建筑均协调） */
.landmark-icon {
  display: block;
  width: auto;
  height: clamp(84px, 11vw, 168px);
  max-width: 15vw;
  object-fit: contain;
  filter: drop-shadow(0 6px 12px rgba(3, 60, 72, 0.3));
  user-select: none;
  -webkit-user-drag: none;
}

.landmark-fallback {
  width: clamp(56px, 6vw, 88px);
  height: clamp(56px, 6vw, 88px);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #055d6f;
  font-size: 26px;
  box-shadow: 0 4px 12px rgba(3, 60, 72, 0.2);
}

/* 城市名称牌：同步放大并与地标轻微叠压，整体更紧凑 */
.city-name-image {
  display: block;
  width: clamp(110px, 8.6vw, 158px);
  height: auto;
  margin-top: -10px;
  filter: drop-shadow(0 4px 10px rgba(3, 60, 72, 0.28));
  user-select: none;
  -webkit-user-drag: none;
}

.city-name-plate {
  margin-top: -6px;
  padding: 5px 16px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.94);
  color: #055d6f;
  font-size: 15px;
  font-weight: 700;
  white-space: nowrap;
  box-shadow: 0 3px 10px rgba(3, 60, 72, 0.22);
}
</style>
