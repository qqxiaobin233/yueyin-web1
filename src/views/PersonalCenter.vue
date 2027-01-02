<template>
  <div class="pc-page">
    <!-- 顶部用户信息 -->
    <div class="pc-hero">
      <div class="pc-user">
        <img class="pc-avatar" :src="avatarUrl" alt="avatar" @error="onAvatarError" />
        <div class="pc-user-main">
          <div class="pc-hello">{{ t('personal.hello', { name: userName }) }}</div>
          <div class="pc-sub">{{ t('personal.subtitle') }}</div>
        </div>
        <button class="pc-edit-btn" type="button" @click="openProfileEdit">✏️ {{ t('personal.editProfile') }}</button>
      </div>

      <div class="pc-stats">
        <button class="pc-stat" type="button" @click="activeTab = 'likes'">
          <div class="stat-num">{{ likes.length }}</div>
          <div class="stat-label">{{ t('personal.stats.likes') }}</div>
        </button>
        <button class="pc-stat" type="button" @click="activeTab = 'collects'">
          <div class="stat-num">{{ collects.length }}</div>
          <div class="stat-label">{{ t('personal.stats.collects') }}</div>
        </button>
        <button v-if="bookingsEnabled" class="pc-stat" type="button" @click="activeTab = 'bookings'">
          <div class="stat-num">{{ activeBookingsCount }}</div>
          <div class="stat-label">{{ t('personal.stats.bookings') }}</div>
        </button>
      </div>
    </div>

    <section class="pc-recent" aria-labelledby="pc-recent-title">
      <div class="pc-recent-head">
        <div>
          <h2 id="pc-recent-title" class="pc-recent-title">{{ t('personal.recentInspiration.title') }}</h2>
          <p class="pc-recent-sub">{{ t('personal.recentInspiration.localOnly') }}</p>
        </div>
        <div class="pc-recent-actions">
          <button class="pc-recent-action" type="button" @click="openCollects">
            {{ t('personal.recentInspiration.collectEntry') }} · {{ collects.length }}
          </button>
          <button class="pc-recent-action primary" type="button" @click="goAttractions">
            {{ t('personal.recentInspiration.goExplore') }}
          </button>
        </div>
      </div>

      <div v-if="recentInspirations.length" class="pc-recent-list">
        <button
          v-for="item in recentInspirations"
          :key="item.key"
          class="pc-recent-card"
          type="button"
          @click="openRecentInspiration(item)"
        >
          <span class="pc-recent-city">{{ item.city }}</span>
          <span class="pc-recent-card-title">{{ item.title || t('personal.recentInspiration.untitled') }}</span>
          <span class="pc-recent-meta">
            {{ t('personal.recentInspiration.planCount', { count: item.planCount }) }}
            <template v-if="item.savedAt"> · {{ formatTime(new Date(item.savedAt)) }}</template>
          </span>
        </button>
      </div>

      <div v-else class="pc-recent-empty">
        <div class="pc-recent-empty-title">{{ t('personal.recentInspiration.empty') }}</div>
        <div class="pc-recent-empty-text">{{ t('personal.recentInspiration.emptyHint') }}</div>
        <button class="pc-recent-empty-btn" type="button" @click="goAttractions">
          {{ t('personal.recentInspiration.goExplore') }}
        </button>
      </div>
    </section>

    <!-- 标签页 -->
    <div class="pc-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="pc-tab"
        type="button"
        :class="{ active: activeTab === tab.key }"
        @click="activeTab = tab.key"
      >
        <span class="tab-icon">{{ tab.icon }}</span>
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <!-- 内容区 -->
    <div class="pc-panel">
      <div v-if="loading" class="pc-state">{{ t('personal.loading') }}</div>

      <!-- 点赞 / 收藏 -->
      <template v-else-if="activeTab === 'likes' || activeTab === 'collects'">
        <div v-if="currentArticles.length" class="pc-list">
          <div v-for="row in currentArticles" :key="row.id" class="pc-card" @click="openArticle(row)">
            <img class="pc-card-img" :src="coverOf(row)" alt="" @error="onImgError" />
            <div class="pc-card-main">
              <div class="pc-card-title">{{ row.title }}</div>
              <div class="pc-card-summary">{{ row.summary }}</div>
              <div class="pc-card-meta">
                <span v-if="row.city">📍 {{ row.city }}</span>
                <span v-if="row.source">· {{ row.source }}</span>
                <span>· {{ formatTime(row.updateTime || row.createTime) }}</span>
              </div>
            </div>
            <span class="pc-open">{{ t('personal.openArticle') }} →</span>
          </div>
        </div>

        <div v-else class="pc-state">
          <div class="state-icon">{{ activeTab === 'likes' ? '👍' : '⭐' }}</div>
          <div class="state-text">{{ activeTab === 'likes' ? t('personal.emptyLikes') : t('personal.emptyCollects') }}</div>
          <button class="pc-ghost-btn" type="button" @click="goNews">{{ t('personal.goNews') }}</button>
        </div>
      </template>

      <!-- 我的预约 -->
      <template v-else-if="bookingsEnabled && activeTab === 'bookings'">
        <!-- 状态筛选标签（默认只显示进行中的预约） -->
        <div class="bk-filter">
          <button
            v-for="f in bookingFilters"
            :key="f.key"
            class="bk-filter-item"
            type="button"
            :class="{ active: bookingFilter === f.key }"
            @click="bookingFilter = f.key"
          >
            {{ f.label }}
            <span class="bk-filter-count">{{ filterCount(f.key) }}</span>
          </button>
        </div>

        <div v-if="filteredBookings.length" class="pc-list">
          <div v-for="b in filteredBookings" :key="b.id" class="pc-booking" :class="{ 'is-canceled': isFinished(b.status) }">
            <div class="bk-head">
              <img class="bk-cover" :src="b.coverImage || '/images/topic1.png'" :alt="b.guideTitle" @error="onImgError" />
              <div class="bk-main">
                <div class="bk-title">{{ b.guideTitle }}</div>
                <div class="bk-no">{{ t('personal.fields.bookingNo') }}：{{ b.bookingNo }}</div>
                <div class="bk-city" v-if="b.city">{{ b.city }}</div>
              </div>
              <div class="bk-status" :class="b.status">{{ statusText(b.status) }}</div>
            </div>

            <div class="bk-grid">
              <div class="bk-cell"><span class="k">{{ t('personal.fields.date') }}</span><span class="v">{{ b.bookingDate || '-' }}</span></div>
              <div class="bk-cell"><span class="k">{{ t('personal.fields.slot') }}</span><span class="v">{{ slotText(b.timeSlot) }}</span></div>
              <div class="bk-cell"><span class="k">{{ t('personal.fields.people') }}</span><span class="v">{{ b.peopleCount }} {{ t('personal.fields.peopleUnit') }}</span></div>
              <div class="bk-cell"><span class="k">{{ t('personal.fields.contact') }}</span><span class="v">{{ b.contactName || '-' }} {{ b.contactPhone || '' }}</span></div>
              <div class="bk-cell"><span class="k">{{ t('personal.fields.total') }}</span><span class="v strong">¥{{ money(b.totalAmount) }}</span></div>
              <div class="bk-cell"><span class="k">{{ t('personal.fields.createdAt') }}</span><span class="v">{{ formatTime(b.createTime) }}</span></div>
              <div v-if="b.remark" class="bk-cell full"><span class="k">{{ t('personal.fields.remark') }}</span><span class="v">{{ b.remark }}</span></div>
            </div>

            <div v-if="b.status === 'pending' || b.status === 'confirmed'" class="bk-actions">
              <button class="pc-danger-btn" type="button" @click="cancelBooking(b)">{{ t('personal.cancel') }}</button>
            </div>
          </div>
        </div>

        <div v-else class="pc-state">
          <div class="state-icon">🎫</div>
          <div class="state-text">{{ emptyBookingText }}</div>
          <button class="pc-ghost-btn" type="button" @click="goAttractions">{{ t('personal.goAttractions') }}</button>
        </div>
      </template>

    </div>

    <!-- 文章详情弹窗 -->
    <NewsDetailModal
      :visible="detailVisible"
      @update:visible="detailVisible = $event"
      :news="detailNews"
      :liked="detailLiked"
      :collected="detailCollected"
      @like="onDetailLike"
      @collect="onDetailCollect"
    />

    <!-- 编辑个人资料弹窗 -->
    <el-dialog v-model="editVisible" :title="t('personal.editProfile')" width="420px" class="pc-dialog">
      <div class="edit-form">
        <div class="edit-row">
          <span class="edit-label">{{ t('personal.avatarLabel') }}</span>
          <div class="edit-avatar-wrap">
            <img class="edit-avatar" :src="editForm.avatarUrl || '/images/avatar.png'" alt="avatar" />
            <label class="edit-avatar-btn">
              {{ t('personal.changeAvatar') }}
              <input type="file" accept="image/*" hidden @change="onAvatarPicked" />
            </label>
          </div>
        </div>
        <div class="edit-row">
          <span class="edit-label">{{ t('personal.nicknameLabel') }}</span>
          <input v-model="editForm.nickname" class="edit-input" maxlength="24" :placeholder="t('personal.nicknamePlaceholder')" />
        </div>
      </div>
      <template #footer>
        <button class="pc-ghost-btn" type="button" @click="editVisible = false">{{ t('personal.settings.dialogCancel') }}</button>
        <button class="pc-primary-btn" type="button" :disabled="savingProfile" @click="saveProfile">
          {{ savingProfile ? t('personal.saving') : t('personal.saveProfile') }}
        </button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ElMessage, ElMessageBox } from 'element-plus'
import { PersonalAPI, NewsAPI } from '@/api'
import NewsDetailModal from '@/components/NewsDetailModal.vue'
import { storage } from '@/utils/storage'

const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()

const loading = ref(false)
// 景点预约功能尚未完善，先关闭入口；完成后改为 true 即可恢复。
const bookingsEnabled = false
const activeTab = ref('likes')
const likes = ref([])
const collects = ref([])
const bookings = ref([])
const recentInspirations = ref([])

const detailVisible = ref(false)
const detailNews = ref(null)

const userName = ref('用户')

const tabs = computed(() => [
  { key: 'likes', label: t('personal.tabs.likes'), icon: '👍' },
  { key: 'collects', label: t('personal.tabs.collects'), icon: '⭐' },
  ...(bookingsEnabled
    ? [{ key: 'bookings', label: t('personal.tabs.bookings'), icon: '🎫' }]
    : [])
])

const currentArticles = computed(() =>
  activeTab.value === 'likes' ? likes.value : collects.value
)

const coverOf = (row) => row?.coverImage || '/images/topic1.png'

const onImgError = (e) => {
  if (e?.target) e.target.src = '/images/topic1.png'
}

const money = (val) => {
  const n = Number(val)
  return Number.isFinite(n) ? n.toFixed(2).replace(/\.00$/, '') : '0'
}

const statusText = (status) => t(`personal.status.${status || 'pending'}`)

// ============ 我的预约：状态筛选（默认只看进行中） ============
const FINISHED_STATUS = ['canceled', 'completed']
const isFinished = (status) => FINISHED_STATUS.includes(String(status || '').toLowerCase())

const bookingFilter = ref('active')
const bookingFilters = computed(() => [
  { key: 'active', label: t('personal.bookingFilter.active') },
  { key: 'pending', label: t('personal.status.pending') },
  { key: 'confirmed', label: t('personal.status.confirmed') },
  { key: 'completed', label: t('personal.status.completed') },
  { key: 'canceled', label: t('personal.status.canceled') },
  { key: 'all', label: t('personal.bookingFilter.all') }
])

const activeBookingsCount = computed(
  () => bookings.value.filter((b) => !isFinished(b.status)).length
)

const filteredBookings = computed(() => {
  const key = bookingFilter.value
  if (key === 'all') return bookings.value
  if (key === 'active') return bookings.value.filter((b) => !isFinished(b.status))
  return bookings.value.filter((b) => String(b.status || 'pending') === key)
})

const filterCount = (key) => {
  if (key === 'all') return bookings.value.length
  if (key === 'active') return activeBookingsCount.value
  return bookings.value.filter((b) => String(b.status || 'pending') === key).length
}

const emptyBookingText = computed(() => {
  const key = bookingFilter.value
  if (key === 'canceled') return t('personal.emptyBookingsCanceled')
  if (key === 'completed') return t('personal.emptyBookingsCompleted')
  if (key === 'active') return t('personal.emptyBookingsActive')
  return t('personal.emptyBookings')
})

const slotText = (slot) => {
  if (!slot) return '-'
  return t(`personal.slot.${slot === 'am' ? 'am' : slot === 'pm' ? 'pm' : 'allday'}`)
}

const formatTime = (timeStr) => {
  if (!timeStr) return ''
  const d = timeStr instanceof Date ? timeStr : new Date(String(timeStr).replace(/-/g, '/').replace('T', ' '))
  if (Number.isNaN(d.getTime())) return String(timeStr)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// 最近灵感只读取本设备现有结果缓存，不伪装成跨设备服务端历史
const recentInspirationPrefix = 'region-attractions:plan-result:'
const loadRecentInspirations = () => {
  const items = []
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index)
      if (!key || !key.startsWith(recentInspirationPrefix)) continue
      const data = storage.get(key)
      if (!data || data.schemaVersion !== 2 || !Array.isArray(data.plans) || !data.plans.length) continue
      const firstPlan = data.plans[0] || {}
      const city = String(data.city || key.slice(recentInspirationPrefix.length) || '').trim()
      if (!city) continue
      items.push({
        key,
        city,
        title: typeof firstPlan.title === 'string' ? firstPlan.title.trim() : '',
        planCount: data.plans.length,
        savedAt: Number(data.savedAt) || 0
      })
    }
  } catch (e) {
    console.warn('读取本设备最近灵感失败:', e)
  }
  recentInspirations.value = items
    .sort((a, b) => b.savedAt - a.savedAt)
    .slice(0, 3)
}

// ============ 文章详情弹窗（完整内容 + 点赞收藏与旅游攻略同步） ============
// 与 RegionNews 共用同一份本地互动缓存（按用户隔离），保证两个页面点赞收藏状态一致
const interactionStoreKey = () => `article_interaction_map_${PersonalAPI.getUserId() || 'guest'}`
const interactionMap = ref(storage.get(interactionStoreKey()) || {})
const persistInteraction = () => storage.set(interactionStoreKey(), interactionMap.value)

const detailLiked = computed(() => {
  const key = detailNews.value?.url || detailNews.value?.id || ''
  return !!interactionMap.value[key]?.like
})
const detailCollected = computed(() => {
  const key = detailNews.value?.url || detailNews.value?.id || ''
  return !!interactionMap.value[key]?.collect
})

// 打开文章详情（完整版全文 + 浏览量累加 + 同步点赞收藏状态）
const openArticle = async (row) => {
  const url = row?.url || row?.targetId || ''
  const base = {
    id: row?.targetId || url,
    title: row?.title || '',
    content: row?.summary || '',
    fullContent: row?.summary || '',
    city: row?.city || '',
    source: row?.source || '',
    image: coverOf(row),
    url,
    views: 0,
    likes: 0
  }
  detailNews.value = base
  detailVisible.value = true
  if (url) {
    PersonalAPI.viewArticle(url)

    // 拉取完整文章（与旅游攻略详情一致），并合并后端点赞/收藏状态：
    // 已登录时一律以后端为准（后端无记录 = 未点赞/未收藏，不回退旧缓存，
    // 避免新账号读到上一个账号的点赞收藏）；未登录保留本地缓存
    try {
      const [detail, states] = await Promise.all([
        NewsAPI.getRssArticleDetailFromDb(url),
        PersonalAPI.getInteractionStates('article', [url]).catch(() => null)
      ])
      const backend = states?.[url] || null
      const cached = interactionMap.value[url] || {}
      // 状态查询失败时保留本地缓存；查询成功且已登录时以后端为准
      const useBackend = !!PersonalAPI.getUserId() && !!states
      const merged = {
        like: useBackend ? !!backend?.like : !!cached.like,
        collect: useBackend ? !!backend?.collect : !!cached.collect
      }
      interactionMap.value = { ...interactionMap.value, [url]: merged }
      persistInteraction()
      if (detail) {
        detailNews.value = { ...base, ...detail, id: detail.url || base.id, url: detail.url || url }
      }
    } catch (e) {
      console.warn('加载文章详情失败:', e)
    }
  }
}

// 点赞/收藏切换（与 RegionNews 的 syncInteraction 逻辑一致，落库 + 本地同步）
const syncDetailInteraction = async (action, active) => {
  const news = detailNews.value
  if (!news) return
  const key = news.url || news.id || ''
  if (!key) return
  const entry = { ...(interactionMap.value[key] || {}) }
  entry[action] = active
  interactionMap.value = { ...interactionMap.value, [key]: entry }
  persistInteraction()

  let finalActive = active
  try {
    const res = await PersonalAPI.toggleInteraction({
      targetType: 'article',
      targetId: key,
      action,
      title: news.title,
      summary: news.content,
      coverImage: news.image,
      city: news.city,
      source: news.source,
      url: news.url || key
    })
    // 后端为切换语义：以后端返回的最终状态为准，避免本地与后端不一致
    if (res && typeof res.active === 'boolean') {
      finalActive = res.active
      if (finalActive !== active) {
        const fixed = { ...(interactionMap.value[key] || {}) }
        fixed[action] = finalActive
        interactionMap.value = { ...interactionMap.value, [key]: fixed }
        persistInteraction()
      }
    }
  } catch (e) {
    console.error('同步点赞/收藏失败:', e)
  }

  // 点赞/收藏变化时实时同步列表（无需手动刷新）
  const rowOf = (list) => list.find((row) => (row?.targetId || row?.url) === key)
  const buildRow = () => ({
    targetId: key,
    url: news.url || key,
    title: news.title,
    summary: news.content,
    coverImage: news.image,
    city: news.city,
    source: news.source,
    createTime: new Date().toLocaleString('zh-CN', { hour12: false })
  })
  if (action === 'like') {
    if (finalActive) {
      if (!rowOf(likes.value)) likes.value = [buildRow(), ...likes.value]
    } else {
      likes.value = likes.value.filter((row) => (row?.targetId || row?.url) !== key)
    }
  } else if (finalActive) {
    if (!rowOf(collects.value)) collects.value = [buildRow(), ...collects.value]
  } else {
    collects.value = collects.value.filter((row) => (row?.targetId || row?.url) !== key)
  }
}

const onDetailLike = ({ liked }) => syncDetailInteraction('like', liked)
const onDetailCollect = ({ collected }) => syncDetailInteraction('collect', collected)

// 加载数据
const loadData = async () => {
  loading.value = true
  try {
    const [likeRows, collectRows] = await Promise.all([
      PersonalAPI.listInteractions('like'),
      PersonalAPI.listInteractions('collect')
    ])
    likes.value = Array.isArray(likeRows) ? likeRows : []
    collects.value = Array.isArray(collectRows) ? collectRows : []
    if (bookingsEnabled) {
      const bookingRows = await PersonalAPI.listBookings()
      bookings.value = Array.isArray(bookingRows) ? bookingRows : []
    } else {
      bookings.value = []
    }
  } catch (e) {
    console.error('加载个人中心数据失败:', e)
  } finally {
    loading.value = false
  }
}

// 取消预约
const cancelBooking = async (b) => {
  try {
    await ElMessageBox.confirm(t('personal.cancelConfirm'), t('personal.settings.dialogTitle'), {
      confirmButtonText: t('personal.settings.dialogOk'),
      cancelButtonText: t('personal.settings.dialogCancel'),
      type: 'warning'
    })
  } catch (e) {
    return
  }

  try {
    await PersonalAPI.cancelBooking(b.id)
    ElMessage.success(t('personal.cancelSuccess'))
    await loadData()
  } catch (e) {
    ElMessage.error(e?.message || t('personal.cancelFailed'))
  }
}

const goNews = () => router.push('/region-explore/news')
const goAttractions = () => router.push('/region-explore/attractions')
const openRecentInspiration = (item) => {
  if (!item?.city) return
  router.push({
    path: '/region-explore/attractions',
    query: { view: 'plan-result', city: item.city }
  })
}
const openCollects = () => {
  activeTab.value = 'collects'
}

// ============ 个人资料编辑 ============
const avatarUrl = ref('/images/avatar.png')
const editVisible = ref(false)
const savingProfile = ref(false)
const editForm = ref({ nickname: '', avatarUrl: '' })

const onAvatarError = (e) => {
  if (e?.target) e.target.src = '/images/avatar.png'
}

const refreshLocalUser = () => {
  const info = storage.get('userInfo') || {}
  userName.value = info.name || t('personal.guest')
  avatarUrl.value = info.avatarUrl || '/images/avatar.png'
}

const openProfileEdit = () => {
  const info = storage.get('userInfo') || {}
  editForm.value = {
    nickname: info.name || '',
    avatarUrl: info.avatarUrl || ''
  }
  editVisible.value = true
}

const onAvatarPicked = async (e) => {
  const file = e?.target?.files?.[0]
  if (!file) return
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.error(t('personal.avatarTooLarge'))
    e.target.value = ''
    return
  }
  try {
    const url = await PersonalAPI.uploadAvatar(file)
    if (!url) throw new Error(t('personal.uploadFailed'))
    editForm.value.avatarUrl = url
  } catch (err) {
    ElMessage.error(err?.message || t('personal.uploadFailed'))
  } finally {
    e.target.value = ''
  }
}

const saveProfile = async () => {
  const nickname = String(editForm.value.nickname || '').trim()
  if (!nickname) {
    ElMessage.warning(t('personal.nicknamePlaceholder'))
    return
  }
  savingProfile.value = true
  try {
    const profile = await PersonalAPI.updateProfile({
      nickname,
      avatarUrl: editForm.value.avatarUrl || ''
    })
    // 同步本地缓存，顶栏头像/昵称立即生效
    const info = storage.get('userInfo') || {}
    info.name = nickname
    if (profile?.avatarUrl) info.avatarUrl = profile.avatarUrl
    else if (editForm.value.avatarUrl) info.avatarUrl = editForm.value.avatarUrl
    storage.set('userInfo', info)
    refreshLocalUser()
    // 通知顶栏 Layout 实时同步头像/昵称
    window.dispatchEvent(new CustomEvent('user-profile-updated', { detail: info }))
    editVisible.value = false
    ElMessage.success(t('personal.profileSaved'))
  } catch (e) {
    ElMessage.error(e?.message || t('personal.profileSaveFailed'))
  } finally {
    savingProfile.value = false
  }
}

watch(
  () => route.query.tab,
  (tab) => {
    const allowedTabs = bookingsEnabled ? ['likes', 'collects', 'bookings'] : ['likes', 'collects']
    if (typeof tab === 'string' && allowedTabs.includes(tab)) {
      activeTab.value = tab
    }
  },
  { immediate: true }
)

// 中/英文切换时重新拉取点赞/收藏/预约列表：
// 后端按请求语言回显数据库实时中/英标题摘要，切换后无需刷新页面即跟随变化
watch(locale, () => {
  loadData()
})

onMounted(() => {
  refreshLocalUser()
  loadRecentInspirations()
  loadData()
  // 用后端最新资料校正本地缓存（防止改过资料后本地仍是旧值）
  PersonalAPI.getProfile().then((p) => {
    if (!p) return
    const info = storage.get('userInfo') || {}
    let changed = false
    if (p.nickname && p.nickname !== info.name) { info.name = p.nickname; changed = true }
    if (p.avatarUrl && p.avatarUrl !== info.avatarUrl) { info.avatarUrl = p.avatarUrl; changed = true }
    if (changed) {
      storage.set('userInfo', info)
      refreshLocalUser()
      window.dispatchEvent(new CustomEvent('user-profile-updated'))
    }
  })
})
</script>

<style scoped>
.pc-page {
  width: 100%;
  min-height: 100%;
  padding: 24px 32px 40px;
  box-sizing: border-box;
  background: linear-gradient(180deg, #eef8f8 0%, #f5faf9 100%);
  color: #055d6f;
}

/* Hero */
.pc-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  padding: 20px 24px;
  border-radius: 20px;
  background: linear-gradient(135deg, #0490a5 0%, #06c3b6 100%);
  color: #ffffff;
  box-shadow: 0 14px 32px rgba(4, 144, 165, 0.24);
}

.pc-recent {
  margin-top: 16px;
  padding: 16px 18px;
  border-radius: 18px;
  border: 1px solid rgba(5, 93, 111, 0.1);
  background: #ffffff;
  box-shadow: 0 10px 28px rgba(5, 93, 111, 0.08);
}

.pc-recent-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.pc-recent-title {
  margin: 0;
  color: #023c48;
  font-size: 17px;
  font-weight: 900;
  line-height: 1.35;
}

.pc-recent-sub {
  margin: 4px 0 0;
  color: rgba(2, 60, 72, 0.62);
  font-size: 12px;
  line-height: 1.5;
}

.pc-recent-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.pc-recent-action {
  min-height: 34px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid rgba(5, 93, 111, 0.18);
  background: #ffffff;
  color: #055d6f;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.pc-recent-action.primary {
  border-color: transparent;
  background: linear-gradient(135deg, #0490a5, #06c3b6);
  color: #ffffff;
}

.pc-recent-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-top: 14px;
}

.pc-recent-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 5px;
  min-width: 0;
  padding: 12px;
  border-radius: 12px;
  border: 1px solid rgba(5, 93, 111, 0.12);
  background: #fbfefe;
  color: #055d6f;
  text-align: left;
  cursor: pointer;
}

.pc-recent-card:hover {
  border-color: rgba(4, 144, 165, 0.35);
  box-shadow: 0 7px 18px rgba(5, 93, 111, 0.09);
}

.pc-recent-city {
  display: inline-flex;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(4, 144, 165, 0.1);
  color: #056779;
  font-size: 11px;
  font-weight: 800;
}

.pc-recent-card-title {
  width: 100%;
  overflow: hidden;
  color: #023c48;
  font-size: 14px;
  font-weight: 800;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pc-recent-meta {
  color: rgba(2, 60, 72, 0.58);
  font-size: 11px;
  line-height: 1.45;
}

.pc-recent-empty {
  margin-top: 14px;
  padding: 18px 12px;
  border-radius: 12px;
  border: 1px dashed rgba(5, 93, 111, 0.2);
  background: rgba(238, 249, 249, 0.62);
  text-align: center;
}

.pc-recent-empty-title {
  color: #023c48;
  font-size: 14px;
  font-weight: 800;
}

.pc-recent-empty-text {
  margin-top: 4px;
  color: rgba(2, 60, 72, 0.62);
  font-size: 12px;
  line-height: 1.55;
}

.pc-recent-empty-btn {
  margin-top: 10px;
  height: 34px;
  padding: 0 16px;
  border-radius: 999px;
  border: none;
  background: #0490a5;
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.pc-user {
  display: flex;
  align-items: center;
  gap: 14px;
}

.pc-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.7);
  background: #ffffff;
  object-fit: cover;
}

.pc-hello {
  font-size: 20px;
  font-weight: 800;
}

.pc-sub {
  margin-top: 2px;
  font-size: 13px;
  opacity: 0.85;
}

.pc-stats {
  display: flex;
  gap: 10px;
}

.pc-stat {
  min-width: 104px;
  padding: 10px 14px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  background: rgba(255, 255, 255, 0.16);
  color: #ffffff;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.15s ease;
}

.pc-stat:hover {
  background: rgba(255, 255, 255, 0.26);
  transform: translateY(-1px);
}

.stat-num {
  font-size: 22px;
  font-weight: 900;
  line-height: 1.1;
}

.stat-label {
  margin-top: 2px;
  font-size: 12px;
  opacity: 0.9;
}

/* Tabs */
.pc-tabs {
  display: flex;
  gap: 8px;
  margin: 18px 0 14px;
  flex-wrap: wrap;
}

.pc-tab {
  height: 40px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid rgba(5, 93, 111, 0.16);
  background: #ffffff;
  color: #055d6f;
  font-size: 14px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s ease;
}

.pc-tab:hover {
  border-color: rgba(4, 144, 165, 0.5);
  background: #f2fbfb;
}

.pc-tab.active {
  background: linear-gradient(135deg, rgba(145, 233, 195, 0.35), rgba(77, 208, 225, 0.3));
  border-color: rgba(77, 208, 225, 0.6);
  font-weight: 700;
  box-shadow: inset 0 0 0 1px rgba(77, 208, 225, 0.4);
}

.tab-icon {
  font-size: 14px;
}

/* Panel */
.pc-panel {
  background: #ffffff;
  border-radius: 20px;
  padding: 18px;
  box-shadow: 0 10px 28px rgba(5, 93, 111, 0.08);
  min-height: 320px;
}

.pc-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pc-card {
  display: flex;
  align-items: stretch;
  gap: 14px;
  padding: 12px;
  border-radius: 16px;
  border: 1px solid rgba(5, 93, 111, 0.1);
  background: #fbfefe;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.2s ease;
}

.pc-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px rgba(5, 93, 111, 0.12);
}

.pc-card-img {
  width: 128px;
  height: 92px;
  border-radius: 12px;
  object-fit: cover;
  flex-shrink: 0;
  background: #eaf4f4;
}

.pc-card-main {
  flex: 1;
  min-width: 0;
}

.pc-card-title {
  font-size: 15px;
  font-weight: 800;
  color: #023c48;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.pc-card-summary {
  margin-top: 6px;
  font-size: 13px;
  color: rgba(2, 60, 72, 0.62);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.pc-card-meta {
  margin-top: 8px;
  font-size: 12px;
  color: rgba(2, 60, 72, 0.5);
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.pc-open {
  align-self: center;
  font-size: 13px;
  font-weight: 700;
  color: #0490a5;
  white-space: nowrap;
}

/* 预约状态筛选标签 */
.bk-filter {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.bk-filter-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid rgba(5, 93, 111, 0.16);
  background: #fff;
  color: rgba(2, 60, 72, 0.7);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s ease;
}

.bk-filter-item:hover {
  border-color: rgba(4, 144, 165, 0.45);
  color: #0490a5;
}

.bk-filter-item.active {
  background: linear-gradient(135deg, #0490a5, #026b7c);
  border-color: transparent;
  color: #fff;
  box-shadow: 0 4px 12px rgba(4, 144, 165, 0.25);
}

.bk-filter-count {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(2, 60, 72, 0.08);
  color: inherit;
}

.bk-filter-item.active .bk-filter-count {
  background: rgba(255, 255, 255, 0.22);
}

/* 预约卡片 */
.pc-booking {
  padding: 14px;
  border-radius: 16px;
  border: 1px solid rgba(5, 93, 111, 0.1);
  background: #fbfefe;
  transition: box-shadow 0.18s ease, transform 0.18s ease;
}

.pc-booking:hover {
  box-shadow: 0 6px 18px rgba(5, 93, 111, 0.1);
  transform: translateY(-1px);
}

/* 已取消/已完成的卡片弱化显示 */
.pc-booking.is-canceled {
  opacity: 0.72;
  background: #f6f7f8;
}

.pc-booking.is-canceled .bk-title {
  text-decoration: line-through;
  color: rgba(2, 60, 72, 0.6);
}

.bk-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.bk-cover {
  width: 92px;
  height: 68px;
  border-radius: 12px;
  object-fit: cover;
  flex-shrink: 0;
  background: #eaf4f4;
}

.bk-main {
  flex: 1;
  min-width: 0;
}

.bk-title {
  font-size: 15px;
  font-weight: 800;
  color: #023c48;
}

.bk-no {
  margin-top: 4px;
  font-size: 12px;
  color: rgba(2, 60, 72, 0.55);
}

.bk-city {
  margin-top: 2px;
  font-size: 12px;
  color: rgba(2, 60, 72, 0.55);
}

.bk-status {
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  background: rgba(4, 144, 165, 0.12);
  color: #0490a5;
  white-space: nowrap;
}

.bk-status.pending {
  background: rgba(240, 173, 78, 0.16);
  color: #b45309;
}

.bk-status.confirmed {
  background: rgba(47, 179, 68, 0.14);
  color: #1B7F3B;
}

.bk-status.canceled {
  background: rgba(2, 60, 72, 0.08);
  color: rgba(2, 60, 72, 0.55);
}

.bk-status.completed {
  background: rgba(4, 144, 165, 0.12);
  color: #0490a5;
}

.bk-grid {
  margin-top: 12px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  padding-top: 12px;
  border-top: 1px dashed rgba(5, 93, 111, 0.14);
}

.bk-cell {
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 13px;
}

.bk-cell.full {
  grid-column: 1 / -1;
}

.bk-cell .k {
  font-size: 12px;
  color: rgba(2, 60, 72, 0.5);
}

.bk-cell .v {
  color: #023c48;
  font-weight: 700;
  word-break: break-all;
}

.bk-cell .v.strong {
  color: #d9480f;
}

.bk-actions {
  margin-top: 12px;
  display: flex;
  justify-content: flex-end;
}

.pc-danger-btn {
  height: 34px;
  padding: 0 16px;
  border-radius: 10px;
  border: 1px solid rgba(208, 48, 60, 0.3);
  background: rgba(208, 48, 60, 0.08);
  color: #c92a2a;
  font-size: 13px;
  cursor: pointer;
}

.pc-danger-btn:hover {
  background: rgba(208, 48, 60, 0.14);
}

/* 编辑资料 */
.pc-edit-btn {
  margin-left: 16px;
  height: 32px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.6);
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  flex-shrink: 0;
}

.pc-edit-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.edit-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.edit-row {
  display: flex;
  align-items: center;
  gap: 14px;
}

.edit-label {
  width: 64px;
  flex-shrink: 0;
  font-size: 14px;
  font-weight: 700;
  color: #023c48;
}

.edit-avatar-wrap {
  display: flex;
  align-items: center;
  gap: 12px;
}

.edit-avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(4, 144, 165, 0.3);
  background: #fff;
}

.edit-avatar-btn {
  height: 30px;
  display: inline-flex;
  align-items: center;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid rgba(5, 93, 111, 0.25);
  background: #fff;
  color: #055d6f;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.edit-avatar-btn:hover {
  background: #f0fafa;
}

.edit-input {
  flex: 1;
  height: 38px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid rgba(5, 93, 111, 0.22);
  background: #fbfefe;
  color: #023c48;
  font-size: 14px;
  outline: none;
  box-sizing: border-box;
}

.edit-input:focus {
  border-color: rgba(4, 144, 165, 0.55);
  box-shadow: 0 0 0 3px rgba(77, 208, 225, 0.18);
}

/* 空状态 / 加载 */
.pc-state {
  padding: 48px 12px;
  text-align: center;
  color: rgba(2, 60, 72, 0.6);
}

.state-icon {
  font-size: 36px;
}

.state-text {
  margin-top: 8px;
  font-size: 14px;
}

.pc-ghost-btn {
  margin-top: 14px;
  height: 36px;
  padding: 0 18px;
  border-radius: 999px;
  border: 1px solid rgba(5, 93, 111, 0.2);
  background: #ffffff;
  color: #055d6f;
  cursor: pointer;
  font-size: 13px;
}

.pc-ghost-btn:hover {
  background: #f2fbfb;
}

.pc-primary-btn {
  height: 36px;
  padding: 0 20px;
  border-radius: 999px;
  border: none;
  background: linear-gradient(135deg, #0490a5, #06c3b6);
  color: #ffffff;
  cursor: pointer;
  font-size: 13px;
}

@media (max-width: 900px) {
  .pc-page {
    padding: 16px 14px 32px;
  }

  .bk-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .pc-card-img {
    width: 96px;
    height: 76px;
  }

  .pc-open {
    display: none;
  }

  .pc-recent-head {
    flex-direction: column;
  }

  .pc-recent-list {
    grid-template-columns: 1fr;
  }
}
</style>
