<template>
  <div class="auth-page">
    <div class="top-bar">
      <button class="lang-toggle" type="button" @click.stop="toggleLang">
        <span :class="{ active: locale === 'zh' }">{{ t('lang.zh') }}</span>
        <span class="sep">/</span>
        <span :class="{ active: locale === 'en' }">{{ t('lang.en') }}</span>
      </button>
    </div>

    <div class="auth-card">
      <div class="card-head">
        <img class="logo" src="/images/logo.png" alt="logo" />
        <div class="brand-title">{{ t('auth.brandTitle') }}</div>
        <div class="subtitle">{{ t('auth.login.subtitle') }}</div>
      </div>

      <div class="form-group">
        <div class="label">{{ t('auth.login.email') }}</div>
        <input
          v-model.trim="email"
          class="input"
          type="email"
          :placeholder="t('auth.login.emailPlaceholder')"
          autocomplete="email"
          @keyup.enter="onLogin"
        />
      </div>

      <div class="form-group">
        <div class="label">{{ t('auth.login.password') }}</div>
        <input
          v-model="password"
          class="input"
          type="password"
          :placeholder="t('auth.login.passwordPlaceholder')"
          autocomplete="current-password"
          @keyup.enter="onLogin"
        />
      </div>

      <button class="primary" type="button" :disabled="loading || !canSubmit" @click="onLogin">
        {{ loading ? t('auth.login.submitting') : t('auth.login.submit') }}
      </button>

      <div class="footer">
        <span class="hint">{{ t('auth.login.noAccount') }}</span>
        <button class="link" type="button" @click="goRegister">{{ t('auth.login.toRegister') }}</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
import { AuthAPI } from '@/api/index'
import { storage } from '@/utils/storage'
import { setLocale } from '@/i18n'

const router = useRouter()
const route = useRoute()

const { t, locale } = useI18n()

const toggleLang = () => {
  const next = locale.value === 'zh' ? 'en' : 'zh'
  setLocale(next)
}

const email = ref('')
const password = ref('')
const loading = ref(false)

const canSubmit = computed(() => {
  return !!email.value && !!password.value && password.value.length >= 8
})

const goRegister = () => {
  router.push('/register')
}

const onLogin = async () => {
  if (!canSubmit.value || loading.value) return

  loading.value = true
  try {
    const res = await AuthAPI.login({
      email: email.value,
      password: password.value
    })

    if (!res || !res.token) throw new Error(t('auth.login.fail'))

    storage.set('token', res.token)
    if (res.refreshToken) storage.set('refreshToken', res.refreshToken)
    storage.set('userInfo', {
      // 优先使用昵称/头像（个人中心修改后落在 nickname/avatarUrl 字段）
      name: res.nickname || res.username,
      id: res.userId,
      email: res.email,
      avatarUrl: res.avatarUrl || '',
      isVip: !!res.isVip
    })

    if (res.userId) {
      localStorage.setItem('yueyin_user_id', res.userId)
    }

    ElMessage.success(t('auth.login.ok'))
    const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
      ? route.query.redirect
      : '/'
    router.push(redirect)
  } catch (e) {
    ElMessage.error(e?.message || t('auth.login.fail'))
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  background: linear-gradient(180deg, #f1f3f6 0%, #e9eef5 100%);
}

.auth-card {
  width: 420px;
  max-width: calc(100vw - 32px);
  background: #ffffff;
  border-radius: 6px;
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.12);
  padding: 16px 34px 22px;
}

.top-bar {
  position: fixed;
  top: 18px;
  right: 18px;
  z-index: 10;
}

.lang-toggle {
  height: 34px;
  padding: 0 14px;
  border-radius: 18px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  background: rgba(255, 255, 255, 0.8);
  color: #055d6f;
  cursor: pointer;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  user-select: none;
}

.lang-toggle .sep {
  opacity: 0.65;
}

.lang-toggle .active {
  font-weight: 700;
  text-decoration: underline;
}

.card-head {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 6px;
}

.logo {
  width: 198px;
  height: 198px;
  display: block;
  object-fit: contain;
  margin-top: 6px;
  margin-bottom: -26px;
}

.brand-title {
  font-size: 22px;
  font-weight: 800;
  color: #1f1f1f;
  line-height: 1.15;
}

.subtitle {
  margin-top: 2px;
  font-size: 13px;
  color: rgba(0, 0, 0, 0.55);
}

.form-group {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0 !important;
  padding: 0 !important;
  margin-bottom: 18px;
}

.label {
  font-size: 14px;
  font-weight: 700;
  color: #000;
  line-height: 1.15;
  display: block;
  flex: 0 0 auto !important;
  margin: 0 0 6px 0 !important;
  padding: 0 !important;
}

.input {
  width: 100%;
  height: 38px;
  display: block;
  flex: 0 0 auto !important;
  margin: 0;
  margin-top: 0 !important;
  padding: 0 12px;
  border: 1px solid #e5e5e5;
  border-radius: 4px;
  font-size: 14px;
  outline: none;
  background: #ffffff;
}

.input:focus {
  border-color: #2ee6a6;
  box-shadow: 0 0 0 3px rgba(46, 230, 166, 0.18);
}

.row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 4px 0 8px;
}

.hint {
  color: #666;
  font-size: 15px;
}

.link {
  color: #2b7cff;
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  font-size: 15px;
}

.primary {
  width: 100%;
  height: 38px;
  margin: 0;
  border: none;
  border-radius: 4px;
  background: #2ee6a6;
  color: #000;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.primary:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.footer {
  margin-top: 10px;
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
