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

/* html 基准字号为 100px（rem 适配），Element Plus 弹窗继承后会把 header/footer 行盒撑高 */
.el-dialog {
  font-size: 14px;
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

/* =========================
 * 全局 Toast（ElMessage）美化
 * 统一为圆角胶囊 + 毛玻璃 + 品牌色系
 * ========================= */
.el-message {
  --el-message-bg-color: rgba(6, 51, 61, 0.92);
  --el-message-text-color: #ffffff;
  --el-message-border-color: transparent;

  border: none !important;
  border-radius: 999px !important;
  padding: 13px 24px !important;
  background: rgba(6, 51, 61, 0.92) !important;
  color: #ffffff !important;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: 0 10px 30px rgba(4, 44, 54, 0.35) !important;
  font-size: 16px;
  font-weight: 500;
  letter-spacing: 0.3px;
  min-width: 160px;
}

.el-message .el-message__icon {
  font-size: 19px;
}

.el-message .el-message__content {
  color: #ffffff !important;
}

.el-message .el-message__closeBtn {
  color: rgba(255, 255, 255, 0.6) !important;
}

.el-message .el-message__closeBtn:hover {
  color: #ffffff !important;
}

.el-message--success {
  background: linear-gradient(135deg, rgba(6, 150, 116, 0.95), rgba(46, 230, 166, 0.92)) !important;
}

.el-message--success .el-message__icon,
.el-message--success .el-message__content {
  color: #ffffff !important;
}

.el-message--error {
  background: linear-gradient(135deg, rgba(180, 35, 24, 0.95), rgba(255, 107, 107, 0.92)) !important;
}

.el-message--error .el-message__icon,
.el-message--error .el-message__content {
  color: #ffffff !important;
}

.el-message--warning {
  background: linear-gradient(135deg, rgba(181, 71, 8, 0.95), rgba(255, 183, 0, 0.92)) !important;
}

.el-message--warning .el-message__icon,
.el-message--warning .el-message__content {
  color: #ffffff !important;
}

.el-message--info {
  background: rgba(6, 51, 61, 0.92) !important;
}
</style>
