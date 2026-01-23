<template>
  <div class="home-page">
    <!-- 背景图 -->
    <img class="home-bg" :src="homeBg || '/images/home-bg.png'" :alt="t('home.bgAlt')" />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

// 使用本地静态资源
const homeBg = ref('/images/home-bg.png') // 首页背景图

// 禁用父容器的滚动条
onMounted(() => {
  const contentArea = document.querySelector('.content-area')
  if (contentArea) {
    contentArea.style.overflow = 'hidden'
  }
})

onUnmounted(() => {
  const contentArea = document.querySelector('.content-area')
  if (contentArea) {
    contentArea.style.overflow = ''
  }
})
</script>

<style scoped>
.home-page {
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

/* 首页背景图 - 高度填满，宽度自适应，确保整张图片完整显示 */
.home-bg {
  height: 105%;
  width: 100%;
  object-fit: contain;
  object-position: center center;
  display: block;
  /* 保持图片比例，高度填满，宽度按比例自适应，确保整张图片都可见 */
  image-rendering: auto;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
}
</style>
