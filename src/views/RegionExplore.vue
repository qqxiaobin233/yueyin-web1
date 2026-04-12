<template>
  <div ref="pageEl" class="region-explore-page">
    <!-- 背景地图 -->
    <img
      ref="mapImgEl"
      class="map-bg"
      :src="mapBg || '/images/region-explore-bg.png'"
      :alt="t('regionExplore.mapAlt')"
      @load="updateHotspotOverlay"
    />

    <!-- 点击热点区域 -->
    <div class="region-hotspots" :style="hotspotOverlayStyle">
      <button
        v-for="region in regions"
        :key="region.id"
        class="region-hotspot"
        :style="{
          left: region.left,
          top: region.top,
          width: region.width,
          height: region.height
        }"
        type="button"
        :aria-label="t(region.nameKey)"
        @click="onRegionTap(region)"
      >
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'

const router = useRouter()

const { t } = useI18n()

// 使用本地静态资源
const mapBg = ref('/images/region-explore-bg.png') // 横版地图背景图

const pageEl = ref(null)
const mapImgEl = ref(null)
const hotspotOverlayStyle = ref({})

// 预设热点区域（根据背景图中"城市名称牌"的位置手动标定）
// 每个热点区域覆盖对应地标下面的"城市名字牌"
// 共11个城市：肇庆、广州、佛山、东莞、深圳、江门、东海、香港、澳门、惠州、中山
const regions = ref([
  // 顶部一排
  { id: 8, nameKey: 'cities.zhaoqing', left: '14%', top: '31%', width: '14%', height: '10%' }, // 肇庆 名字牌
  { id: 1, nameKey: 'cities.guangzhou', left: '46%', top: '32%', width: '14%', height: '10%' }, // 广州 名字牌
  { id: 9, nameKey: 'cities.huizhou', left: '88%', top: '44%', width: '14%', height: '10%' }, // 惠州 名字牌（新增，Top Center）
  { id: 5, nameKey: 'cities.dongguan', left: '67%', top: '35%', width: '14%', height: '10%' }, // 东莞 名字牌
  { id: 2, nameKey: 'cities.shenzhen', left: '76%', top: '59%', width: '14%', height: '10%' }, // 深圳 名字牌

  // 中间一排
  { id: 4, nameKey: 'cities.foshan', left: '34%', top: '43%', width: '14%', height: '10%' }, // 佛山 名字牌
  { id: 6, nameKey: 'cities.zhongshan', left: '55%', top: '55%', width: '14%', height: '10%' }, // 中山 名字牌（新增，Mid-Center）
  { id: 3, nameKey: 'cities.zhuhai', left: '46%', top: '77%', width: '16%', height: '12%' }, // 东海 名字牌

  // 偏下与底部
  { id: 7, nameKey: 'cities.jiangmen', left: '28%', top: '74%', width: '16%', height: '12%' }, // 江门 名字牌
  { id: 11, nameKey: 'cities.macau', left: '66%', top: '86%', width: '16%', height: '12%' }, // 澳门 名字牌
  { id: 10, nameKey: 'cities.hong_kong', left: '88%', top: '75%', width: '16%', height: '12%' } // 香港 名字牌
])

const onRegionTap = (region) => {
  router.push(`/region-detail/${region.id}?name=${t(region.nameKey)}`)
}

const updateHotspotOverlay = () => {
  const page = pageEl.value
  const img = mapImgEl.value
  if (!page || !img) return

  const naturalW = img.naturalWidth || 0
  const naturalH = img.naturalHeight || 0
  if (!naturalW || !naturalH) return

  const pageRect = page.getBoundingClientRect()
  const imgRect = img.getBoundingClientRect()

  // object-fit: contain 的情况下，imgRect 是元素盒子；真实可见图片内容通常会在盒子内居中并产生留白。
  // 热点层必须贴合“内容区”而不是“盒子区”，否则在窄屏/挤压时（留白变大）会出现明显偏移。
  const boxW = imgRect.width
  const boxH = imgRect.height
  const scale = Math.min(boxW / naturalW, boxH / naturalH)

  const contentW = naturalW * scale
  const contentH = naturalH * scale
  const offsetX = (boxW - contentW) / 2
  const offsetY = (boxH - contentH) / 2

  hotspotOverlayStyle.value = {
    left: `${imgRect.left - pageRect.left + offsetX}px`,
    top: `${imgRect.top - pageRect.top + offsetY}px`,
    width: `${contentW}px`,
    height: `${contentH}px`
  }
}

// 禁用父容器的滚动条
onMounted(() => {
  const contentArea = document.querySelector('.content-area')
  if (contentArea) {
    contentArea.style.overflow = 'hidden'
  }

  updateHotspotOverlay()
  window.addEventListener('resize', updateHotspotOverlay)
})

onUnmounted(() => {
  const contentArea = document.querySelector('.content-area')
  if (contentArea) {
    contentArea.style.overflow = ''
  }

  window.removeEventListener('resize', updateHotspotOverlay)
})
</script>

<style scoped>
.region-explore-page {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  background-color: #87ceeb;
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 背景地图 - 高度填满，宽度自适应，确保整张图片完整显示 */
.map-bg {
  height: 105%;
  width: 100%;
  object-fit: contain;
  object-position: center center;
  display: block;
  image-rendering: auto;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
}

.region-hotspots {
  position: absolute;
  left: 0;
  top: 0;
  width: 0;
  height: 0;
  pointer-events: none;
}

.region-hotspot {
  position: absolute;
  border: none;
  background: transparent;
  border-radius: 50%;
  cursor: pointer;
  pointer-events: auto;
  transition: transform 0.2s ease, background-color 0.2s ease;
  transform: translate(-50%, -50%);
}

.region-hotspot:hover {
  transform: translate(-50%, -50%) scale(1.1);
  background: radial-gradient(circle, rgba(145, 233, 195, 0.3) 0%, rgba(145, 233, 195, 0.1) 60%, transparent 100%);
}
</style>