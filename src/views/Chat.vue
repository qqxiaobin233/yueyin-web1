<template>
  <div class="chat-page">
    <div class="chat-container">
      <!-- 新增/修改：新增头部条（固定不随消息滚动），贴合微信小程序布局 -->
      <div class="chat-header" v-show="isHeaderShow">
        <div class="chat-header-left">{{ t('chat.title') }}</div>
        <div class="chat-header-right">
          <div class="chat-topic">
            <span class="chat-topic-label">{{ t('chat.topicLabel') }}</span>
            <div class="chat-topic-select">
              <select class="chat-topic-select-input" v-model="currentCity">
                <option v-for="city in cityOptions" :key="city" :value="city">{{ t('cities.' + city) }}</option>
              </select>
            </div>
          </div>
          <button class="chat-header-toggle" type="button" @click="toggleHeader">{{ t('chat.collapse') }}</button>
        </div>
      </div>
      <!-- 新增/修改：头部条收起后的占位控制条，避免无法展开 -->
      <div class="chat-header-collapsed" v-show="!isHeaderShow">
        <button class="chat-header-toggle" type="button" @click="toggleHeader">{{ t('chat.expand') }}</button>
      </div>

      <div class="chat-suggestions" v-show="isHeaderShow && currentCitySuggestions.length">
        <button
          v-for="q in currentCitySuggestions"
          :key="q"
          class="chat-suggestion-link"
          type="button"
          @click="applySuggestion(q)"
        >
          {{ q }}
        </button>
      </div>

      <div class="messages-scroll" ref="messagesScroll">
        <div class="messages-list">
          <template v-for="(message, msgIdx) in messages" :key="message.id">
            <!-- 微信式时间分界线：间隔超过 5 分钟（或跨天）时显示在一条消息上方 -->
            <div v-if="showTimeDivider(msgIdx)" class="time-divider">
              <span>{{ dividerLabel(msgIdx) }}</span>
            </div>
            <div
              class="message-item"
              :class="{ 'user-message': message.type === 'user', 'ip-message': message.type === 'ip' }"
            >
            <!-- 新增/修改：重构消息行结构（头像与气泡分离），便于做尖角与头像精确对齐 -->
            <div v-if="message.type === 'user'" class="message-row message-row-user">
              <div class="message-bubble user-bubble-msg">
                <div class="user-content bubble-with-tail">
                  <img v-if="message.isImage && message.imageUrl" class="message-image" :src="message.imageUrl" />
                  <audio v-if="message.isVoice && message.voiceUrl" class="message-audio" :src="message.voiceUrl" controls></audio>
                  <span class="message-text" v-if="message.content && !message.isVoice && !message.isImage">
                    {{ message.content }}
                  </span>
                </div>
              </div>
              <img class="user-avatar chat-avatar" :src="chatUserAvatar" @error="onChatAvatarError" />
            </div>

            <div v-else class="message-row message-row-ip">
              <img class="ip-avatar chat-avatar" src="/images/ip-character.png" />
              <div class="message-bubble ip-bubble-msg">
                <div class="ip-content bubble-with-tail">
                  <div v-if="message.isGenerating && !message.hasFirstToken" class="typing-indicator" aria-label="思考中">
                    <span class="dot"></span>
                    <span class="dot"></span>
                    <span class="dot"></span>
                  </div>
                  <div
                    v-else
                    class="message-text md-text"
                    v-html="renderIpContent(message)"
                  ></div>
                </div>
              </div>
            </div>
            </div>
          </template>
        </div>
      </div>

      <div class="input-bar">
        <div v-if="aiQuota" class="quota-strip" :class="{ exhausted: quotaExhausted }">
          <span>{{ t('chat.quotaRemaining', { remaining: aiQuota.chatRemaining, limit: aiQuota.chatLimit }) }}</span>
          <span v-if="quotaExhausted">{{ t('chat.quotaExhausted') }}</span>
        </div>
        <div
          class="composer"
          :class="{ 'is-dragover': isDragOver }"
          @dragenter.prevent="onDragEnter"
          @dragover.prevent="onDragOver"
          @dragleave.prevent="onDragLeave"
          @drop.prevent="onDrop"
        >
          <div class="composer-preview" v-if="pendingImagePreviewUrl">
            <img class="composer-preview-img" :src="pendingImagePreviewUrl" alt="待发送图片" />
            <button class="composer-preview-remove" type="button" @click="removePendingImage">×</button>
          </div>
          <div class="composer-row">
            <div class="composer-input">
              <button class="composer-icon-btn" type="button" @click="triggerImagePick" aria-label="上传图片">
                <svg class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" stroke="currentColor" stroke-width="1.8"/>
                  <path d="M8.5 21h7c3 0 4.5-1.5 4.5-4.5v-9C20 4.5 18.5 3 15.5 3h-7C5.5 3 4 4.5 4 7.5v9C4 19.5 5.5 21 8.5 21Z" stroke="currentColor" stroke-width="1.8"/>
                  <path d="m4.5 16 4-3.8a2 2 0 0 1 2.8.1l1 1a2 2 0 0 0 2.8.1l3.9-3.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>

              <textarea
                ref="textInputRef"
                class="composer-textarea"
                :placeholder="t('chat.placeholder')"
                v-model="inputText"
                rows="1"
                :disabled="quotaExhausted"
                @input="onTextareaInput"
                @keydown.enter.exact.prevent="handleComposerEnter"
              />

              <button
                class="composer-icon-btn"
                type="button"
                :class="{ 'is-recording': isRecording }"
                @pointerdown.prevent="startRecording"
                @pointerup.prevent="stopRecording"
                @pointercancel.prevent="cancelRecording"
                @pointerleave.prevent="onPointerLeave"
                aria-label="语音输入"
              >
                <svg class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3Z" stroke="currentColor" stroke-width="1.8"/>
                  <path d="M19 11a7 7 0 0 1-14 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                  <path d="M12 18v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                  <path d="M8 21h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                </svg>
              </button>

              <button
                class="composer-send"
                :class="{ 'is-stop': showStopButton }"
                type="button"
                :disabled="!canUseComposerAction"
                @click="handleComposerAction"
                :aria-label="showStopButton ? t('chat.stopGenerating') : t('chat.send')"
              >
                <svg v-if="showStopButton" class="icon stop-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>
                </svg>
                <svg v-else class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M7 12h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                  <path d="m13 8 4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>

              <input
                ref="imageInputRef"
                class="hidden-file-input"
                type="file"
                accept="image/*"
                @change="onImagePicked"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, computed, onBeforeUnmount } from 'vue'
import { ChatAPI, UploadAPI, SpeechAPI, UserAPI } from '@/api'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { storage } from '@/utils/storage'

const { t, tm } = useI18n()

const messagesScroll = ref(null)
const messages = ref([])

// ============ 微信式时间分界线 ============
const DIVIDER_GAP = 5 * 60 * 1000

// 解析消息时间戳：兼容 时间字符串 / ISO / 纯 HH:mm(:ss)
const parseMsgTs = (m) => {
  if (m?.ts) return m.ts
  const raw = m?.timestamp ?? m?.time
  if (raw == null || raw === '') return null
  if (typeof raw === 'number') return raw
  const s = String(raw).trim()
  if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(s)) {
    const [h, mi, se] = s.split(':').map(Number)
    const d = new Date()
    d.setHours(h, mi, se || 0, 0)
    return d.getTime()
  }
  const d = new Date(s.replace(/-/g, '/').replace('T', ' '))
  return Number.isNaN(d.getTime()) ? null : d.getTime()
}

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
const sameDay = (a, b) => startOfDay(new Date(a)) === startOfDay(new Date(b))
const pad2 = (n) => String(n).padStart(2, '0')

const showTimeDivider = (idx) => {
  const cur = messages.value[idx]
  if (!cur) return false
  if (idx === 0) return true
  const a = parseMsgTs(messages.value[idx - 1])
  const b = parseMsgTs(cur)
  if (a == null || b == null) return false
  return b - a > DIVIDER_GAP || !sameDay(a, b)
}

const dividerLabel = (idx) => {
  const ts = parseMsgTs(messages.value[idx])
  if (ts == null) return ''
  const d = new Date(ts)
  const now = new Date()
  const hm = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
  const dayDiff = Math.round((startOfDay(now) - startOfDay(d)) / 86400000)
  if (dayDiff <= 0) return hm
  if (dayDiff === 1) return `昨天 ${hm}`
  if (dayDiff < 7) {
    const wk = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][d.getDay()]
    return `${d.getMonth() + 1}月${d.getDate()}日 ${wk} ${hm}`
  }
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${hm}`
}

// ============ 用户头像（与个人中心修改后的头像实时同步） ============
const chatUserAvatar = ref('/images/avatar.png')
const refreshChatAvatar = () => {
  const info = storage.get('userInfo')
  chatUserAvatar.value = info?.avatarUrl || '/images/avatar.png'
}
const onChatAvatarError = (e) => {
  if (e?.target) e.target.src = '/images/avatar.png'
}
const inputText = ref('')
const userId = ref('')
const sessionId = ref('')
const textInputRef = ref(null)
const imageInputRef = ref(null)
const aiQuota = ref(null)
const isSending = ref(false)
let activeAbortController = null
let activeReader = null
let activeStopMode = ''

const isDragOver = ref(false)

const isRecording = ref(false)
let mediaRecorder = null
let recordChunks = []
let recordTimeoutId = null

const pendingImageFile = ref(null)
const pendingImagePreviewUrl = ref('')

// 新增/修改：头部条显示状态（用于收起/展开），贴合微信小程序交互
const isHeaderShow = ref(true)

const cityOptions = [
  'guangzhou',
  'shenzhen',
  'zhuhai',
  'foshan',
  'huizhou',
  'dongguan',
  'zhongshan',
  'jiangmen',
  'zhaoqing',
  'hong_kong',
  'macau'
]

const currentCity = ref('guangzhou')
const stripQuestionPrefix = (s) => {
  if (!s) return ''
  return s
    .replace(/^[\s]*(?:[①②③④⑤⑥⑦⑧⑨⑩]|\d+)[\.、\s]*/g, '')
    .trim()
}

const currentCitySuggestions = computed(() => {
  try {
    const suggestions = tm(`chat.suggestions.${currentCity.value}`)
    return (Array.isArray(suggestions) ? suggestions : []).map(stripQuestionPrefix)
  } catch (e) {
    return []
  }
})

const quotaExhausted = computed(() => !!aiQuota.value && Number(aiQuota.value.chatRemaining) <= 0)
const hasComposerContent = computed(() => !!inputText.value.trim() || !!pendingImageFile.value)
const canSend = computed(() => !isSending.value && !quotaExhausted.value && hasComposerContent.value)
const canOverwriteDuringGeneration = computed(() =>
  isSending.value && !quotaExhausted.value && hasComposerContent.value
)
const showStopButton = computed(() => isSending.value && !canOverwriteDuringGeneration.value)
const canUseComposerAction = computed(() => {
  if (isSending.value) return showStopButton.value || canOverwriteDuringGeneration.value
  return canSend.value
})

// 新增/修改：头部条收起/展开切换
const toggleHeader = () => {
  isHeaderShow.value = !isHeaderShow.value
}

// 初始化用户ID
const initUser = () => {
  const cached = localStorage.getItem('yueyin_user_id')
  const id = cached || `user-${Date.now()}`
  if (!cached) {
    localStorage.setItem('yueyin_user_id', id)
  }
  userId.value = id
}

const loadAiQuota = async () => {
  try {
    aiQuota.value = await UserAPI.getAiQuota()
  } catch (e) {
    // 登录失效由全局拦截器处理；其余错误不阻塞历史消息浏览
  }
}

// 加载历史消息
const loadHistory = async () => {
  try {
    const res = await ChatAPI.getHistory({
      userId: userId.value,
      page: 1,
      limit: 50
    })
    messages.value = (res.messages || []).reverse()
    sessionId.value = res.sessionId || sessionId.value
    scrollToBottom()
  } catch (error) {
    console.warn('获取聊天历史失败', error)
  }
}

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (messagesScroll.value) {
      messagesScroll.value.scrollTop = messagesScroll.value.scrollHeight
    }
  })
}

const createSseParser = () => {
  let buffer = ''
  return {
    feed(text) {
      buffer += text
      const events = []

      while (true) {
        const idx = buffer.indexOf('\n\n')
        if (idx === -1) break
        const rawEvent = buffer.slice(0, idx)
        buffer = buffer.slice(idx + 2)

        const lines = rawEvent.split(/\r?\n/)
        let eventName = 'message'
        let dataLines = []
        for (const line of lines) {
          if (line.startsWith('event:')) {
            eventName = line.slice(6).trim() || 'message'
          } else if (line.startsWith('data:')) {
            let dataPart = line.slice(5)
            if (dataPart.startsWith(' ')) {
              dataPart = dataPart.slice(1)
            }
            dataLines.push(dataPart)
          }
        }
        const data = dataLines.join('\n')
        events.push({ event: eventName, data })
      }

      return events
    }
  }
}

const safeJsonParse = (s) => {
  try {
    return JSON.parse(s)
  } catch (e) {
    return null
  }
}

const escapeHtml = (s) => {
  if (s == null) return ''
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

const renderBasicMarkdown = (raw, streaming = false) => {
  let source = raw || ''
  // 流式文本可能暂时只收到半个 Markdown 标记，先隐藏孤立标记，避免结束时突然换版。
  source = source.replace(/^(\s*)(#{1,6})(?=\s*$)/gm, '$1')
  source = source.replace(/^(\s*)([-*+])(?=\s*$)/gm, '$1')
  const boldMarkers = (source.match(/\*\*/g) || []).length
  if (streaming && boldMarkers % 2 === 1) source += '**'
  const text = escapeHtml(source)
  const lines = text.split(/\r?\n/)
  let html = ''
  let inUl = false
  let inOl = false

  const closeUl = () => {
    if (inUl) {
      html += '</ul>'
      inUl = false
    }
    if (inOl) {
      html += '</ol>'
      inOl = false
    }
  }

  for (const line of lines) {
    const trimmed = line.trim()
    const h3 = trimmed.match(/^###\s*(.+)$/)
    const h4 = trimmed.match(/^####\s*(.+)$/)
    const li = trimmed.match(/^[-*]\s+(.*)$/)
    const oli = trimmed.match(/^(\d+)[.、]\s*(.+)$/)

    if (h4) {
      closeUl()
      html += `<div class="md-h4">${h4[1]}</div>`
      continue
    }
    if (h3) {
      closeUl()
      html += `<div class="md-h3">${h3[1]}</div>`
      continue
    }
    if (li) {
      if (!inUl) {
        closeUl()
        html += '<ul class="md-ul">'
        inUl = true
      }
      html += `<li>${li[1]}</li>`
      continue
    }
    if (oli) {
      if (!inOl) {
        closeUl()
        html += '<ol class="md-ol">'
        inOl = true
      }
      html += `<li value="${oli[1]}">${oli[2]}</li>`
      continue
    }

    closeUl()
    if (!trimmed) {
      html += '<br />'
      continue
    }
    html += `<div>${trimmed}</div>`
  }
  closeUl()

  // bold **text**
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  // italic *text*
  html = html.replace(/(^|[^*])\*(?!\s)([^*]+?)\*(?!\*)/g, '$1<em>$2</em>')

  return html
}

const renderIpContent = (message) => {
  if (!message) return ''
  const raw = message.isGenerating
    ? (message.rawContent || message.displayContent || message.content || '')
    : (message.content || '')
  return renderBasicMarkdown(raw, !!message.isGenerating)
}

const createThrottledScrollToBottom = (intervalMs = 80) => {
  let timer = null
  return () => {
    if (timer) return
    timer = window.setTimeout(() => {
      timer = null
      scrollToBottom()
    }, intervalMs)
  }
}

const createThrottledAppender = (intervalMs = 50, maxCharsPerFlush = 40) => {
  let pending = ''
  let timer = null

  const scheduleDrain = (flushFn) => {
    if (timer) return
    timer = setTimeout(() => {
      timer = null
      if (!pending) return
      const chunk = pending.slice(0, maxCharsPerFlush)
      pending = pending.slice(maxCharsPerFlush)
      flushFn(chunk)
      if (pending) {
        scheduleDrain(flushFn)
      }
    }, intervalMs)
  }

  return {
    push(delta, flushFn) {
      if (!delta) return
      pending += delta
      scheduleDrain(flushFn)
    },
    flush(flushFn) {
      if (!pending) return
      if (timer) {
        clearTimeout(timer)
        timer = null
      }
      const chunk = pending
      pending = ''
      flushFn(chunk)
    }
  }
}

// 输入变化
const onInputChange = () => {
  // 处理输入变化
}

const appendGeneratingDelta = (generatingId, chunk) => {
  if (!chunk) return
  const idx = messages.value.findIndex((msg) => msg.id === generatingId)
  if (idx === -1) return
  const prevRaw = messages.value[idx].rawContent || ''
  const nextRaw = prevRaw + chunk
  messages.value[idx] = {
    ...messages.value[idx],
    rawContent: nextRaw,
    displayContent: nextRaw,
    hasFirstToken: true,
    isGenerating: true
  }
}

const finalizeStoppedMessage = (generatingId) => {
  const index = messages.value.findIndex((msg) => msg.id === generatingId)
  if (index === -1) return
  const current = messages.value[index]
  const partial = String(current.rawContent || current.displayContent || current.content || '').trim()
  const marker = t('chat.stopped')
  const content = partial ? `${partial}\n\n*${marker}*` : `*${marker}*`
  messages.value[index] = {
    ...current,
    content,
    rawContent: '',
    displayContent: '',
    isGenerating: false,
    hasFirstToken: true,
    stopped: true
  }
}

const restoreStoppedInput = (originalInput, messageContent, isImageMessage) => {
  if (originalInput) {
    inputText.value = originalInput
  } else if (!isImageMessage) {
    inputText.value = messageContent
  }
  nextTick(() => {
    if (!textInputRef.value) return
    textInputRef.value.focus()
    onTextareaInput()
  })
}

const stopGeneration = (mode = 'manual') => {
  if (!isSending.value) return
  activeStopMode = mode
  try {
    activeReader?.cancel()
  } catch (e) {}
  try {
    activeAbortController?.abort()
  } catch (e) {}
}

const isAbortError = (error) => {
  return error?.name === 'AbortError'
    || !!activeAbortController?.signal?.aborted
    || !!activeStopMode
}

const handleComposerAction = () => {
  if (!isSending.value) {
    sendTextMessage()
    return
  }
  if (canOverwriteDuringGeneration.value) {
    stopGeneration('overwrite')
  } else {
    stopGeneration('manual')
  }
}

const handleComposerEnter = () => {
  if (!isSending.value) {
    sendTextMessage()
    return
  }
  if (canOverwriteDuringGeneration.value) {
    stopGeneration('overwrite')
  }
}

// 发送文字消息
const sendTextMessage = async () => {
  if (isSending.value) {
    if (canOverwriteDuringGeneration.value) stopGeneration('overwrite')
    return
  }
  if (quotaExhausted.value) {
    ElMessage.warning(t('chat.quotaExhausted'))
    return
  }
  const hasText = !!inputText.value.trim()
  const hasImage = !!pendingImageFile.value
  if (!hasText && !hasImage) return

  const originalInputText = inputText.value
  const messageContent = originalInputText.trim() || (hasImage ? '请分析一下这张图片' : '')
  const isImageMessage = hasImage
  const nowTs = Date.now()
  
  // 构建用户消息
  const userMessage = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    type: 'user',
    content: messageContent,
    ts: nowTs,
    time: new Date(nowTs).toLocaleTimeString()
  }

  let imageUrl = null
  if (isImageMessage) {
    userMessage.isImage = true
    userMessage.imageUrl = pendingImagePreviewUrl.value
  }
  
  messages.value.push(userMessage)
  
  // 立即显示"正在生成回复中..."的消息
  const generatingId = `generating-${Date.now()}`
  const generatingMessage = {
    id: generatingId,
    type: 'ip',
    content: '',
    rawContent: '',
    displayContent: '',
    hasFirstToken: false,
    ts: Date.now(),
    time: new Date().toLocaleTimeString(),
    isGenerating: true
  }
  
  messages.value.push(generatingMessage)
  const abortController = new AbortController()
  activeAbortController = abortController
  activeReader = null
  activeStopMode = ''
  isSending.value = true
  inputText.value = ''
  nextTick(() => {
    const el = textInputRef.value
    if (!el) return
    el.style.height = 'auto'
  })
  scrollToBottom()

  let flushPendingDeltas = () => {}
  try {
    if (isImageMessage) {
      const uploadRes = await UploadAPI.uploadImage(pendingImageFile.value, userId.value)
      imageUrl = uploadRes.imageUrl
      if (!imageUrl) {
        throw new Error(t('chat.uploadFailed'))
      }
    }

    const res = await ChatAPI.sendWebMessageStream({
      message: messageContent,
      region: currentCity.value,
      messageType: isImageMessage ? 'image' : 'text',
      imageData: imageUrl || undefined,
      userId: userId.value,
      sessionId: sessionId.value
    }, { signal: abortController.signal })

    if (activeStopMode) {
      finalizeStoppedMessage(generatingId)
      if (activeStopMode === 'manual') {
        restoreStoppedInput(originalInputText, messageContent, isImageMessage)
      }
      return
    }

    if (!res.body) {
      throw new Error(`HTTP ${res.status}`)
    }

    const index = messages.value.findIndex(msg => msg.id === generatingId)
    if (index !== -1) {
      messages.value[index] = {
        ...messages.value[index],
        // status 期间显示 typing indicator，不显示丑的文本
        isGenerating: true,
        hasFirstToken: false
      }
    }

    const reader = res.body.getReader()
    activeReader = reader
    const decoder = new TextDecoder('utf-8')
    const parser = createSseParser()
    const appender = createThrottledAppender(50)
    const scheduleScroll = createThrottledScrollToBottom(80)
    flushPendingDeltas = () => {
      appender.flush((chunk) => {
        appendGeneratingDelta(generatingId, chunk)
        scrollToBottom()
      })
    }

    let donePayload = null
    let firstTokenArrived = false
    let streamError = null
    while (true) {
      const { value, done } = await reader.read()
      if (activeStopMode) break
      if (done) break
      const text = decoder.decode(value, { stream: true })
      const events = parser.feed(text)
      for (const evt of events) {
        if (evt.event === 'status') {
          // 首 token 前立即进入 typing indicator（避免空白等待）
          const idx = messages.value.findIndex(msg => msg.id === generatingId)
          if (idx !== -1) {
            messages.value[idx] = {
              ...messages.value[idx],
              isGenerating: true,
              hasFirstToken: false
            }
          }
        }
        if (evt.event === 'delta') {
          if (!firstTokenArrived) {
            firstTokenArrived = true
            const idx = messages.value.findIndex(msg => msg.id === generatingId)
            if (idx !== -1) {
              messages.value[idx] = {
                ...messages.value[idx],
                hasFirstToken: true,
                rawContent: '',
                displayContent: '',
                isGenerating: true
              }
            }
          }
          appender.push(evt.data, (chunk) => {
            appendGeneratingDelta(generatingId, chunk)
            scheduleScroll()
          })
        } else if (evt.event === 'done') {
          donePayload = safeJsonParse(evt.data)
        } else if (evt.event === 'error') {
          streamError = new Error(evt.data || t('chat.sendFailed'))
        }
      }
      if (streamError) {
        try {
          await reader.cancel()
        } catch (e) {}
        break
      }
    }

    if (activeStopMode) {
      flushPendingDeltas()
      finalizeStoppedMessage(generatingId)
      if (activeStopMode === 'manual') {
        restoreStoppedInput(originalInputText, messageContent, isImageMessage)
      }
      return
    }

    if (streamError) throw streamError

    flushPendingDeltas()

    const accumulated = messages.value.find(m => m.id === generatingId)?.rawContent || ''
    // done 事件中的完整回复是后端最终落库文本，完成态必须以它为准。
    const finalReply = donePayload?.reply || accumulated || ''
    const finalTime = donePayload?.timestamp || new Date().toLocaleTimeString()

    const finalIndex = messages.value.findIndex(msg => msg.id === generatingId)
    if (finalIndex !== -1) {
      messages.value[finalIndex] = {
        ...messages.value[finalIndex],
        content: (finalReply || t('chat.noReply')),
        rawContent: '',
        displayContent: '',
        ts: parseMsgTs({ timestamp: finalTime }) ?? Date.now(),
        time: finalTime,
        isGenerating: false
      }
    }

    sessionId.value = donePayload?.sessionId || sessionId.value
    if (isImageMessage) {
      clearPendingImage()
    }
    scrollToBottom()
  } catch (error) {
    if (activeStopMode || isAbortError(error)) {
      flushPendingDeltas()
      finalizeStoppedMessage(generatingId)
      if (activeStopMode === 'manual') {
        restoreStoppedInput(originalInputText, messageContent, isImageMessage)
      }
      return
    }
    console.error('发送消息失败', error)
    // 移除生成中的消息
    const index = messages.value.findIndex(msg => msg.id === generatingId)
    if (index !== -1) {
      messages.value.splice(index, 1)
    }
    ElMessage.error(error?.status === 429 ? error.message : t('chat.sendFailed'))
  } finally {
    const stopMode = activeStopMode
    isSending.value = false
    activeAbortController = null
    activeReader = null
    activeStopMode = ''
    loadAiQuota()
    if (
      stopMode === 'overwrite'
      && hasComposerContent.value
      && !quotaExhausted.value
    ) {
      nextTick(() => sendTextMessage())
    }
  }
}

// 显示更多选项
const showMoreOptions = () => {
  ElMessage.info(t('chat.moreComing'))
}

const applySuggestion = (text) => {
  inputText.value = text
  nextTick(() => {
    if (textInputRef.value) {
      textInputRef.value.focus()
    }
  })
}

const triggerImagePick = () => {
  if (imageInputRef.value) {
    imageInputRef.value.value = ''
    imageInputRef.value.click()
  }
}

const setPendingImage = (file) => {
  if (!file) return
  if (!file.type || !file.type.startsWith('image/')) {
    ElMessage.warning(t('chat.onlyImages'))
    return
  }
  clearPendingImage()
  pendingImageFile.value = file
  pendingImagePreviewUrl.value = URL.createObjectURL(file)
}

const clearPendingImage = () => {
  pendingImageFile.value = null
  if (pendingImagePreviewUrl.value) {
    try { URL.revokeObjectURL(pendingImagePreviewUrl.value) } catch (e) {}
  }
  pendingImagePreviewUrl.value = ''
}

const removePendingImage = () => {
  clearPendingImage()
}

const onImagePicked = async (e) => {
  const file = e.target.files && e.target.files[0]
  if (!file) return
  setPendingImage(file)
}

const onDragEnter = () => {
  isDragOver.value = true
}

const onDragOver = () => {
  isDragOver.value = true
}

const onDragLeave = () => {
  isDragOver.value = false
}

const onDrop = async (e) => {
  isDragOver.value = false
  const file = e.dataTransfer?.files?.[0]
  if (!file) return
  setPendingImage(file)
}

const onTextareaInput = () => {
  nextTick(() => {
    const el = textInputRef.value
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`
  })
}

const downsampleTo16kMono = async (blob) => {
  const arrayBuffer = await blob.arrayBuffer()
  const AudioContextCtor = window.AudioContext || window.webkitAudioContext
  const audioContext = new AudioContextCtor()
  let audioBuffer
  try {
    audioBuffer = await audioContext.decodeAudioData(arrayBuffer)
  } finally {
    try { await audioContext.close() } catch (e) {}
  }

  const targetSampleRate = 16000
  const duration = audioBuffer.duration
  const frameCount = Math.ceil(duration * targetSampleRate)
  const offline = new OfflineAudioContext(1, frameCount, targetSampleRate)
  const source = offline.createBufferSource()
  source.buffer = audioBuffer
  source.connect(offline.destination)
  source.start(0)
  const rendered = await offline.startRendering()
  const channelData = rendered.getChannelData(0)

  const pcmBuffer = new ArrayBuffer(channelData.length * 2)
  const view = new DataView(pcmBuffer)
  for (let i = 0; i < channelData.length; i++) {
    let s = Math.max(-1, Math.min(1, channelData[i]))
    const int16 = s < 0 ? s * 0x8000 : s * 0x7fff
    view.setInt16(i * 2, int16, true)
  }
  return new Blob([pcmBuffer], { type: 'audio/pcm' })
}

const startRecording = async () => {
  if (isRecording.value) return
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    recordChunks = []
    mediaRecorder = new MediaRecorder(stream)

    mediaRecorder.ondataavailable = (evt) => {
      if (evt.data && evt.data.size > 0) {
        recordChunks.push(evt.data)
      }
    }

    mediaRecorder.onstop = async () => {
      try {
        const blob = new Blob(recordChunks, { type: mediaRecorder?.mimeType || 'audio/webm' })
        const pcmBlob = await downsampleTo16kMono(blob)
        const file = new File([pcmBlob], `record-${Date.now()}.pcm`, { type: 'audio/pcm' })
        const res = await SpeechAPI.transcribe(file, userId.value)
        if (res && res.text) {
          inputText.value = (inputText.value ? `${inputText.value} ` : '') + res.text
          nextTick(() => {
            if (textInputRef.value) {
              textInputRef.value.focus()
            }
          })
          onTextareaInput()
        }
      } catch (err) {
        ElMessage.error(err?.message || '语音识别失败')
      } finally {
        try {
          stream.getTracks().forEach(t => t.stop())
        } catch (e) {}
      }
    }

    isRecording.value = true
    mediaRecorder.start()
    recordTimeoutId = window.setTimeout(() => {
      stopRecording()
    }, 10000)
  } catch (e) {
    ElMessage.error(t('chat.micDenied'))
    isRecording.value = false
  }
}

const stopRecording = () => {
  if (!isRecording.value) return
  isRecording.value = false
  if (recordTimeoutId) {
    window.clearTimeout(recordTimeoutId)
    recordTimeoutId = null
  }
  try {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop()
    }
  } catch (e) {}
}

const cancelRecording = () => {
  if (!isRecording.value) return
  isRecording.value = false
  recordChunks = []
  if (recordTimeoutId) {
    window.clearTimeout(recordTimeoutId)
    recordTimeoutId = null
  }
  try {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop()
    }
  } catch (e) {}
}

const onPointerLeave = () => {
  if (isRecording.value) {
    stopRecording()
  }
}

onMounted(() => {
  initUser()
  loadHistory()
  loadAiQuota()
  refreshChatAvatar()
  // 新增/修改：个人中心修改头像后，聊天页头像实时同步
  window.addEventListener('user-profile-updated', refreshChatAvatar)
})

onBeforeUnmount(() => {
  if (activeAbortController) {
    activeStopMode = 'silent'
    try { activeReader?.cancel() } catch (e) {}
    try { activeAbortController.abort() } catch (e) {}
  }
  clearPendingImage()
  window.removeEventListener('user-profile-updated', refreshChatAvatar)
})
</script>

<style scoped>
.chat-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

.chat-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  /* 新增/修改：缩减左右留白 + 限制最大宽度并居中（PC 端减少无效空白） */
  width: 100%;
  max-width: 860px;
  margin: 0 auto;
  padding: 0 12px;
  min-height: 0;
}

/* 新增/修改：头部条样式（固定在容器顶部，不随消息滚动） */
.chat-header {
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #f5f5f5;
  border-bottom: 1px solid #e5e5e5;
  padding: 0 8px;
  flex: 0 0 auto;
}

.chat-header-left {
  font-size: 15px;
  font-weight: 700;
  color: #333;
}

.chat-header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.chat-topic {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #666;
}

.chat-topic-select {
  padding: 4px 10px;
  border-radius: 14px;
  background: #e9f7f0;
  color: #0b8f5a;
}

.chat-topic-select-input {
  border: none;
  outline: none;
  background: transparent;
  color: #0b8f5a;
  font-size: 12px;
  cursor: pointer;
}

.chat-header-toggle {
  height: 28px;
  padding: 0 10px;
  border: 1px solid #e5e5e5;
  border-radius: 14px;
  background: #fff;
  color: #333;
  font-size: 11px;
  cursor: pointer;
}

.chat-suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 8px 2px;
}

.chat-suggestion-link {
  border: none;
  background: transparent;
  padding: 0;
  font-size: 12px;
  color: #0b8f5a;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.chat-suggestion-link:hover {
  color: #08724a;
}

/* 新增/修改：头部收起态（保留一条细小控制条，避免无法展开） */
.chat-header-collapsed {
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  background-color: #f5f5f5;
  border-bottom: 1px solid #e5e5e5;
  padding: 0 8px;
  flex: 0 0 auto;
}

.messages-scroll {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 0.24rem 0.24rem 0.12rem;
  min-height: 0;
  min-width: 0;
  /* 隐藏右侧滚动条，但保留滚动能力 */
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.messages-scroll::-webkit-scrollbar {
  width: 0;
  height: 0;
  display: none;
}

.messages-list {
  display: flex;
  flex-direction: column;
  gap: 0;
  width: 100%;
  min-width: 0;
}

/* 新增/修改：微信式时间分界线（居中胶囊标签） */
.time-divider {
  display: flex;
  justify-content: center;
  margin: 18px 0 12px;
  animation: dividerIn 0.28s ease both;
}

.time-divider span {
  display: inline-block;
  padding: 3px 10px;
  font-size: 12px;
  line-height: 1.4;
  color: #8b8b8b;
  background: rgba(0, 0, 0, 0.05);
  border-radius: 999px;
  letter-spacing: 0.2px;
  user-select: none;
}

@keyframes dividerIn {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.message-item {
  display: flex;
  margin-bottom: 14px;
  animation: msgIn 0.26s cubic-bezier(0.22, 0.61, 0.36, 1) both;
}

@keyframes msgIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.user-message {
  justify-content: flex-end;
}

.ip-message {
  justify-content: flex-start;
}

.message-bubble {
  display: flex;
  align-items: flex-end;
  width: 100%;
  min-width: 0;
  max-width: none;
}

.user-bubble-msg {
  flex-direction: row-reverse;
}

.ip-bubble-msg {
  flex-direction: row;
}

/* 新增/修改：气泡美化（圆角、柔和阴影、悬停微动）；内边距加大避免文字贴边 */
.user-content {
  background-color: #91e9c3;
  color: #1f2d28;
  padding: 12px 16px;
  border-radius: 14px;
  border-top-right-radius: 4px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  box-shadow: 0 2px 8px rgba(9, 96, 66, 0.1);
  transition: box-shadow 0.18s ease, transform 0.18s ease;
  min-width: 0;
  max-width: calc(100% - 50px);
  overflow-wrap: anywhere;
  word-break: break-word;
}

.user-content:hover {
  box-shadow: 0 4px 14px rgba(9, 96, 66, 0.16);
  transform: translateY(-1px);
}

.ip-content {
  background-color: #fff;
  color: #333;
  padding: 12px 16px;
  border-radius: 14px;
  border-top-left-radius: 4px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: box-shadow 0.18s ease, transform 0.18s ease;
  min-width: 0;
  max-width: calc(100% - 50px);
}

.ip-content:hover {
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.1);
  transform: translateY(-1px);
}

/* 新增/修改：消息行布局（头像与气泡对齐尖角） */
.message-row {
  width: 100%;
  min-width: 0;
  display: flex;
  align-items: flex-start;
}

.message-row-ip {
  justify-content: flex-start;
  gap: 10px;
}

.message-row-user {
  justify-content: flex-end;
  gap: 10px;
}

/* 新增/修改：统一头像尺寸（40x40），并使用 margin-top 对齐尖角垂直位置 */
.chat-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  margin-top: 12px;
  flex: 0 0 auto;
}

/* 新增/修改：覆盖旧头像样式，避免 margin 影响对齐 */
.user-avatar,
.ip-avatar {
  margin: 0;
}

/* 新增/修改：气泡尖角（伪元素）+ 尖角与头像对齐（top: 12px 与头像 margin-top 一致） */
.bubble-with-tail {
  position: relative;
}

.ip-content.bubble-with-tail::before {
  content: '';
  position: absolute;
  left: -8px;
  top: 12px;
  width: 0;
  height: 0;
  border-top: 6px solid transparent;
  border-bottom: 6px solid transparent;
  border-right: 8px solid #fff;
}

.user-content.bubble-with-tail::before {
  content: '';
  position: absolute;
  right: -8px;
  top: 12px;
  width: 0;
  height: 0;
  border-top: 6px solid transparent;
  border-bottom: 6px solid transparent;
  border-left: 8px solid #91e9c3;
}

.message-text {
  font-size: 14px;
  line-height: 1.5;
  min-width: 0;
  max-width: 100%;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.md-text {
  display: block;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  white-space: normal;
}

:deep(.md-text > *) {
  min-width: 0;
  max-width: 100%;
  overflow-wrap: anywhere;
  word-break: break-word;
}

:deep(.md-h3) {
  font-weight: 700;
  font-size: 15px;
  margin: 8px 0 6px;
}

:deep(.md-h4) {
  font-weight: 700;
  font-size: 14px;
  margin: 8px 0 6px;
  opacity: 0.95;
}

:deep(.md-ul) {
  margin: 6px 0 10px;
  padding-left: 20px;
}

:deep(.md-ol) {
  margin: 6px 0 10px;
  padding-left: 22px;
}

:deep(.md-ul li),
:deep(.md-ol li) {
  margin: 4px 0;
  line-height: 1.6;
}

.typing-indicator {
  height: 18px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 2px;
}

.typing-indicator .dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.35);
  animation: typingBounce 1.2s infinite ease-in-out;
}

.typing-indicator .dot:nth-child(2) {
  animation-delay: 0.15s;
}

.typing-indicator .dot:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes typingBounce {
  0%, 80%, 100% {
    transform: translateY(0);
    opacity: 0.35;
  }
  40% {
    transform: translateY(-4px);
    opacity: 0.75;
  }
}

.generating-text {
  color: #999;
  font-style: italic;
}

.generating-text::after {
  content: '...';
  display: inline-block;
  margin-left: 4px;
  width: 18px;
  overflow: hidden;
  vertical-align: baseline;
  animation: dots 1.2s steps(4, end) infinite;
  opacity: 0.9;
}

@keyframes dots {
  0% { width: 0; }
  100% { width: 18px; }
}

.message-time {
  font-size: 12px;
  color: #999;
}

/* 新增/修改：旧头像尺寸定义移除，统一由 .chat-avatar 控制（用于尖角对齐） */

/* 新增/修改：气泡内图片（px 单位，等比缩放不变形） */
.message-image {
  max-width: 220px;
  max-height: 160px;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 8px;
  margin-bottom: 2px;
}

.message-audio {
  width: 320px;
  max-width: 100%;
  margin-bottom: 2px;
}

.input-bar {
  position: sticky;
  bottom: 0;
  background-color: transparent;
  padding: 12px;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
  border-top: none;
  box-shadow: none;
}

.quota-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 28px;
  padding: 5px 10px;
  border: 1px solid #d9eee5;
  border-radius: 10px;
  background: #f2fbf7;
  color: #27634d;
  font-size: 12px;
  line-height: 1.4;
}

.quota-strip.exhausted {
  border-color: #f3d0a5;
  background: #fff7ec;
  color: #9a5a13;
}

.composer {
  width: 100%;
  background: transparent;
  border: none;
  border-radius: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.composer.is-dragover {
  outline: 2px dashed rgba(11, 143, 90, 0.45);
  outline-offset: -6px;
}

/* 新增/修改：待发送图片预览（contain 完整显示缩略图，不再压扁/裁切） */
.composer-preview {
  position: relative;
  width: 96px;
  height: 72px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e5e5e5;
  background: #fafafa;
  display: flex;
  align-items: center;
  justify-content: center;
}

.composer-preview-img {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  display: block;
}

.composer-preview-remove {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 18px;
  height: 18px;
  border: none;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  font-size: 14px;
  line-height: 18px;
  padding: 0;
  cursor: pointer;
}

.composer-row {
  width: 100%;
  display: flex;
  align-items: flex-end;
  gap: 10px;
}

.composer-input {
  width: 100%;
  background: #fff;
  border: 1px solid #e5e5e5;
  border-radius: 18px;
  padding: 6px 10px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.composer-textarea {
  flex: 1;
  width: 100%;
  min-height: 28px;
  max-height: 140px;
  resize: none;
  border: none;
  outline: none;
  font-size: 14px;
  line-height: 1.45;
  color: #333;
  background: transparent;
  padding-top: 2px;
}

.composer-textarea::placeholder {
  color: #bbb;
}

.composer-textarea:disabled {
  cursor: not-allowed;
  color: #999;
}

.composer-icon-btn {
  width: 34px;
  height: 34px;
  padding: 0;
  border: 1px solid #eaeaea;
  border-radius: 10px;
  background: #fff;
  color: #333;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.composer-icon-btn:hover {
  background: #f7f7f7;
}

.composer-icon-btn.is-recording {
  border-color: rgba(11, 143, 90, 0.5);
  background: rgba(145, 233, 195, 0.35);
}

.composer-send {
  width: 40px;
  height: 40px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background-color: #91e9c3;
  color: #333;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.composer-send:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.composer-send:hover:not(:disabled) {
  filter: brightness(0.98);
}

.composer-send.is-stop {
  background-color: #f3d1d1;
  color: #8b1e1e;
}

.hidden-file-input {
  display: none;
}
.icon {
  width: 18px;
  height: 18px;
}

.chat-suggestion-link {
  border: 1px solid rgba(145, 233, 195, 0.9);
  background: #e9f7f0;
  padding: 6px 10px;
  font-size: 12px;
  color: #0b8f5a;
  cursor: pointer;
  border-radius: 999px;
  text-decoration: none;
}

.chat-suggestion-link:hover {
  background: rgba(145, 233, 195, 0.35);
}

@media (max-width: 768px) {
  .messages-scroll {
    padding-left: 2px;
    padding-right: 2px;
  }

  .message-bubble {
    width: 100%;
    max-width: none;
  }

  .chat-avatar {
    width: 36px;
    height: 36px;
    margin-top: 10px;
  }

  .ip-content,
  .user-content {
    max-width: calc(100% - 46px);
    padding: 10px 12px;
  }
}
</style>
