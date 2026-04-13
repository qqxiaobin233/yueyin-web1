<template>
  <Transition name="modal">
    <div v-if="visible" class="modal-overlay" @click.self="close">
      <div class="modal-container">
        <div class="modal-header">
          <h3 class="modal-title">{{ t('newsDetail.title') }}</h3>
          <button class="close-btn" @click="close">×</button>
        </div>
        
        <div class="modal-content" v-if="news">
          <!-- 新闻图片 -->
          <div class="news-detail-image">
            <img 
              :src="getNewsImage(news)" 
              :alt="news.title"
              @error="handleImageError"
            />
          </div>
          
          <!-- 新闻标题 -->
          <h2 class="news-detail-title">{{ news.title }}</h2>
          
          <!-- 新闻元信息 -->
          <div class="news-detail-meta">
            <span class="meta-city">{{ news.city }}</span>
            <span class="meta-source">{{ news.source }}</span>
            <span class="meta-author">{{ news.author || t('newsDetail.defaultAuthor') }}</span>
            <span class="meta-time">{{ formatTime(news.publishTime) }}</span>
          </div>
          
          <!-- 新闻内容 -->
          <div class="news-detail-content">
            <!-- 简短摘要（纯文本） -->
            <p v-if="news.content">{{ news.content }}</p>
            <!-- 完整内容（保留原有格式，使用 HTML 渲染） -->
            <div
              v-if="news.fullContent"
              class="full-content"
              v-html="processedFullContent"
            ></div>
          </div>
          
          <!-- 统计数据 -->
          <div class="news-detail-stats">
            <span class="stat-item">
              <span class="stat-icon">👁</span>
              <span class="stat-value">{{ formatNumber(news.views) }}</span>
            </span>
            <span class="stat-item">
              <span class="stat-icon">👍</span>
              <span class="stat-value">{{ formatNumber(news.likes) }}</span>
            </span>
            <span class="stat-item" v-if="news.comments">
              <span class="stat-icon">💬</span>
              <span class="stat-value">{{ formatNumber(news.comments) }}</span>
            </span>
          </div>
          
          <!-- 操作按钮 -->
          <div class="news-detail-actions">
            <button 
              class="action-btn like-btn" 
              :class="{ liked: isLiked }"
              @click="toggleLike"
            >
              <span class="btn-icon">{{ isLiked ? '❤️' : '🤍' }}</span>
              <span>{{ isLiked ? t('newsDetail.liked') : t('newsDetail.like') }}</span>
            </button>
            <button 
              class="action-btn collect-btn"
              :class="{ collected: isCollected }"
              @click="toggleCollect"
            >
              <span class="btn-icon">{{ isCollected ? '⭐' : '☆' }}</span>
              <span>{{ isCollected ? t('newsDetail.collected') : t('newsDetail.collect') }}</span>
            </button>
            <button class="action-btn share-btn" @click="shareNews">
              <span class="btn-icon">🔗</span>
              <span>{{ t('newsDetail.share') }}</span>
            </button>
            <button 
              v-if="news.url && news.url !== '#'"
              class="action-btn view-original-btn"
              @click="viewOriginal"
            >
              <span class="btn-icon">🔍</span>
              <span>{{ t('newsDetail.viewOriginal') }}</span>
            </button>
          </div>
        </div>
        
        <!-- 加载状态 -->
        <div v-else class="loading-content">
          <div class="loading-spinner"></div>
          <p>{{ t('newsDetail.loading') }}</p>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t, locale } = useI18n()

const dateLocale = computed(() => (locale.value === 'en' ? 'en-US' : 'zh-CN'))

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  news: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:visible', 'close', 'like', 'collect', 'share'])

const isLiked = ref(false)
const isCollected = ref(false)

// 监听新闻变化，重置状态
watch(() => props.news, (newNews) => {
  if (newNews) {
    // 从本地存储读取收藏和点赞状态
    isLiked.value = localStorage.getItem(`news_liked_${newNews.id}`) === 'true'
    isCollected.value = localStorage.getItem(`news_collected_${newNews.id}`) === 'true'
  }
}, { immediate: true })

const close = () => {
  emit('update:visible', false)
  emit('close')
}

const toggleLike = () => {
  isLiked.value = !isLiked.value
  localStorage.setItem(`news_liked_${props.news.id}`, isLiked.value.toString())
  emit('like', { news: props.news, liked: isLiked.value })
}

const toggleCollect = () => {
  isCollected.value = !isCollected.value
  localStorage.setItem(`news_collected_${props.news.id}`, isCollected.value.toString())
  emit('collect', { news: props.news, collected: isCollected.value })
}

const shareNews = () => {
  if (navigator.share) {
    navigator.share({
      title: props.news.title,
      text: props.news.content,
      url: props.news.url || window.location.href
    }).catch(err => {
      console.log('分享失败:', err)
      copyToClipboard()
    })
  } else {
    copyToClipboard()
  }
  emit('share', props.news)
}

const copyToClipboard = () => {
  const text = `${props.news.title}\n${props.news.content}\n${props.news.url || window.location.href}`
  navigator.clipboard.writeText(text).then(() => {
    alert(t('newsDetail.copied'))
  }).catch(() => {
    alert(t('newsDetail.copyFailedManual'))
  })
}

const viewOriginal = () => {
  if (props.news.url && props.news.url !== '#') {
    window.open(props.news.url, '_blank')
  }
}

const handleImageError = (e) => {
  e.target.src = '/images/topic1.png'
}

// 处理全文 HTML，将懒加载图片(data-src 等)转换为正常 src，避免目录下面图片不显示为空白
const processedFullContent = computed(() => {
  const fullContent = props.news?.fullContent
  if (!fullContent) return ''

  try {
    const container = document.createElement('div')
    container.innerHTML = fullContent

    const images = container.querySelectorAll('img')
    images.forEach((img) => {
      const currentSrc = img.getAttribute('src') || ''

      // 已经有正常网络地址的 src 就不处理
      const hasValidSrc =
        currentSrc &&
        !currentSrc.startsWith('data:') &&
        !currentSrc.includes('default-img') &&
        !currentSrc.includes('placeholder')

      if (hasValidSrc) return

      // 常见懒加载字段
      const dataSrc =
        img.getAttribute('data-src') ||
        img.getAttribute('data-original') ||
        img.getAttribute('data-lazy-src') ||
        img.getAttribute('data-echo')

      if (dataSrc) {
        img.setAttribute('src', dataSrc)
      }
    })

    return container.innerHTML
  } catch (e) {
    console.error('处理新闻全文图片失败:', e)
    return fullContent
  }
})

// 统一封面图获取逻辑：优先后端image，其次从fullContent中解析首图
// 支持懒加载图片（data-src）和普通图片（src）
const getNewsImage = (news) => {
  if (!news) return '/images/topic1.png'
  if (news.image && news.image !== '#' && !news.image.includes('default-img.jpg')) return news.image
  if (news.fullContent) {
    try {
      const div = document.createElement('div')
      div.innerHTML = news.fullContent
      // 优先查找懒加载图片（data-src）
      let img = div.querySelector('img[data-src]')
      if (img) {
        const dataSrc = img.getAttribute('data-src')
        if (dataSrc && !dataSrc.includes('default-img.jpg') && !dataSrc.includes('placeholder')) {
          return dataSrc
        }
      }
      // 其次查找普通图片（src）
      img = div.querySelector('img[src]')
      if (img) {
        const src = img.getAttribute('src')
        if (src && !src.includes('default-img.jpg') && !src.includes('placeholder')) {
          return src
        }
      }
    } catch (e) {
      console.error('解析新闻封面图失败:', e)
    }
  }
  return '/images/topic1.png'
}

const formatTime = (timeStr) => {
  if (!timeStr) return ''
  const date = new Date(timeStr)
  const now = new Date()
  const diff = now - date
  
  if (diff < 60000) return t('newsDetail.time.justNow')
  if (diff < 3600000) return t('newsDetail.time.minutesAgo', { m: Math.floor(diff / 60000) })
  if (diff < 86400000) return t('newsDetail.time.hoursAgo', { h: Math.floor(diff / 3600000) })
  if (diff < 604800000) return t('newsDetail.time.daysAgo', { d: Math.floor(diff / 86400000) })
  
  return date.toLocaleDateString(dateLocale.value, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatNumber = (num) => {
  if (!num) return '0'
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + t('newsDetail.number.tenThousand')
  }
  return num.toString()
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
  overflow-y: auto;
}

.modal-container {
  background: white;
  border-radius: 12px;
  max-width: 800px;
  width: 100%;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e0e0e0;
}

.modal-title {
  font-size: 20px;
  font-weight: bold;
  color: #055d6f;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 32px;
  color: #999;
  cursor: pointer;
  line-height: 1;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.3s;
}

.close-btn:hover {
  color: #055d6f;
}

.modal-content {
  padding: 24px;
  overflow-y: auto;
  flex: 1;
}

.news-detail-image {
  width: 100%;
  height: 300px;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 20px;
  background: #f0f0f0;
}

.news-detail-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.news-detail-title {
  font-size: 24px;
  font-weight: bold;
  color: #055d6f;
  margin: 0 0 16px 0;
  line-height: 1.4;
}

.news-detail-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e0e0e0;
}

.meta-city {
  background: #055d6f;
  color: white;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: bold;
}

.meta-source,
.meta-author {
  color: #666;
  font-size: 14px;
}

.meta-time {
  color: #999;
  font-size: 12px;
}

.news-detail-content {
  margin-bottom: 24px;
  line-height: 1.8;
  color: #333;
  font-size: 16px;
}

.news-detail-content p {
  margin: 0 0 16px 0;
}

.full-content {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e0e0e0;
  overflow-x: hidden;
  word-break: break-word;
}

.full-content img {
  max-width: 100%;
  height: auto;
  display: block;
  margin: 12px auto;
  border-radius: 8px;
}

.full-content table {
  max-width: 100%;
}

.news-detail-stats {
  display: flex;
  gap: 24px;
  margin-bottom: 24px;
  padding: 16px;
  background: #f5f5f5;
  border-radius: 8px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #666;
  font-size: 14px;
}

.stat-icon {
  font-size: 18px;
}

.stat-value {
  font-weight: bold;
  color: #055d6f;
}

.news-detail-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.action-btn {
  flex: 1;
  min-width: 120px;
  padding: 12px 20px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  background: white;
  color: #055d6f;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s;
}

.action-btn:hover {
  background: #f0f0f0;
  border-color: #055d6f;
}

.action-btn.liked {
  background: #fff0f0;
  border-color: #ff6b6b;
  color: #ff6b6b;
}

.action-btn.collected {
  background: #fffbf0;
  border-color: #ffd93d;
  color: #ffa500;
}

.btn-icon {
  font-size: 18px;
}

.loading-content {
  padding: 60px 20px;
  text-align: center;
  color: #055d6f;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(5, 93, 111, 0.2);
  border-top-color: #055d6f;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 过渡动画 */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s;
}

.modal-enter-active .modal-container,
.modal-leave-active .modal-container {
  transition: transform 0.3s;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-container,
.modal-leave-to .modal-container {
  transform: scale(0.9) translateY(-20px);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .modal-overlay {
    padding: 0;
  }

  .modal-container {
    max-height: 100vh;
    border-radius: 0;
  }

  .news-detail-image {
    height: 200px;
  }

  .news-detail-title {
    font-size: 20px;
  }

  .news-detail-actions {
    flex-direction: column;
  }

  .action-btn {
    width: 100%;
  }
}
</style>
