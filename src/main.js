import { createApp } from 'vue'
import ElementPlus, { ElMessage } from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import App from './App.vue'
import router from './router'
import i18n from './i18n'

const app = createApp(App)

// 注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(ElementPlus)
app.use(router)
app.use(i18n)
app.mount('#app')

// 全局统一 Toast 默认显示时长为 2 秒
;['success', 'warning', 'info', 'error'].forEach((type) => {
  const origin = ElMessage[type]
  ElMessage[type] = (options) =>
    origin(typeof options === 'string' ? { message: options, duration: 2000 } : { duration: 2000, ...options })
})
