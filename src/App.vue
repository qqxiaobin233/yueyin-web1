<template>
  <router-view />
</template>

<script setup>
// 根组件
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB',
    'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

#app {
  height: 100%;
}

/* 将 rpx 单位转换为 rem（1rpx = 0.01rem，基于 750px 设计稿） */
/* 在 Web 端，我们使用 rem 单位，1rem = 100px */
html {
  font-size: 100px;
}

@media screen and (max-width: 750px) {
  html {
    font-size: calc(100vw / 7.5);
  }
}

/* 通用工具类 */
.text-center {
  text-align: center;
}

.flex {
  display: flex;
}

.flex-column {
  flex-direction: column;
}

.flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
