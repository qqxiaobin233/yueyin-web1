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

      <div class="grid">
        <div class="form-group">
          <div class="label">{{ t('auth.register.firstName') }}</div>
          <input
            v-model.trim="firstName"
            class="input"
            :class="{ invalid: !!errors.firstName }"
            type="text"
            :placeholder="t('auth.register.firstNamePlaceholder')"
            @blur="validateField('firstName')"
          />
          <div v-if="errors.firstName" class="error-text">{{ errors.firstName }}</div>
        </div>
        <div class="form-group">
          <div class="label">{{ t('auth.register.lastName') }}</div>
          <input
            v-model.trim="lastName"
            class="input"
            :class="{ invalid: !!errors.lastName }"
            type="text"
            :placeholder="t('auth.register.lastNamePlaceholder')"
            @blur="validateField('lastName')"
          />
          <div v-if="errors.lastName" class="error-text">{{ errors.lastName }}</div>
        </div>
      </div>

      <div class="form-group">
        <div class="label">{{ t('auth.register.email') }}</div>
        <input
          v-model.trim="email"
          class="input"
          :class="{ invalid: !!errors.email }"
          type="email"
          :placeholder="t('auth.register.emailPlaceholder')"
          @blur="validateField('email')"
        />
        <div v-if="errors.email" class="error-text">{{ errors.email }}</div>
      </div>

      <div class="form-group">
        <div class="label">{{ t('auth.register.password') }}</div>
        <input
          v-model="password"
          class="input"
          :class="{ invalid: !!errors.password }"
          type="password"
          :placeholder="t('auth.register.passwordPlaceholder')"
          @blur="validateField('password')"
        />
        <div v-if="errors.password" class="error-text">{{ errors.password }}</div>
      </div>

      <div class="form-group">
        <div class="label">{{ t('auth.register.confirm') }}</div>
        <input
          v-model="confirm"
          class="input"
          :class="{ invalid: !!errors.confirm }"
          type="password"
          :placeholder="t('auth.register.confirmPlaceholder')"
          @blur="validateField('confirm')"
        />
        <div v-if="errors.confirm" class="error-text">{{ errors.confirm }}</div>
      </div>

      <div class="agree">
        <input id="agree-checkbox" v-model="agreed" type="checkbox" @change="validateField('agreed')" />
        <label class="hint agree-text" for="agree-checkbox">{{ t('auth.register.agreePrefix') }}<button class="link inline-link" type="button" @click.prevent.stop="openPolicy('terms')">{{ t('auth.register.termsLink') }}</button>{{ t('auth.register.agreeAnd') }}<span class="agree-tail"><button class="link inline-link" type="button" @click.prevent.stop="openPolicy('privacy')">{{ t('auth.register.privacyLink') }}</button>{{ t('auth.register.agreeSuffix') }}</span></label>
      </div>
      <div v-if="errors.agreed" class="error-text">{{ errors.agreed }}</div>

      <button class="primary" type="button" :disabled="loading || !canSubmit" @click="onRegister">
        {{ loading ? t('auth.register.submitting') : t('auth.register.submit') }}
      </button>

      <div class="footer">
        <span class="hint">{{ t('auth.register.hasAccount') }}</span>
        <button class="link" type="button" @click="goLogin">{{ t('auth.register.toLogin') }}</button>
      </div>
    </div>

    <el-dialog
      v-model="policyVisible"
      :title="policyTitle"
      width="min(560px, 92vw)"
      append-to-body
      class="policy-dialog"
    >
      <div class="policy-meta">{{ t('auth.legal.updatedAt') }}</div>
      <div class="policy-content">
        <section v-for="(item, index) in policySections" :key="index" class="policy-section">
          <div class="policy-heading">{{ item.heading }}</div>
          <p class="policy-body">{{ item.body }}</p>
        </section>
      </div>
      <template #footer>
        <button class="policy-confirm" type="button" @click="policyVisible = false">{{ t('auth.legal.close') }}</button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
import { AuthAPI } from '@/api/index'
import { storage } from '@/utils/storage'
import { setLocale } from '@/i18n'

const router = useRouter()

const { t, tm, locale } = useI18n()

const toggleLang = () => {
  const next = locale.value === 'zh' ? 'en' : 'zh'
  setLocale(next)
}

const firstName = ref('')
const lastName = ref('')
const email = ref('')
const password = ref('')
const confirm = ref('')
const agreed = ref(true)
const loading = ref(false)
const policyVisible = ref(false)
const policyType = ref('terms')

const policyTitle = computed(() =>
  policyType.value === 'terms' ? t('auth.legal.termsTitle') : t('auth.legal.privacyTitle')
)

const policySections = computed(() => {
  // 依赖 locale，切换语言时弹窗内容同步刷新
  const currentLocale = locale.value
  if (!currentLocale) return []
  return policyType.value === 'terms' ? tm('auth.legal.terms') : tm('auth.legal.privacy')
})

const openPolicy = (type) => {
  policyType.value = type
  policyVisible.value = true
}

const errors = ref({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirm: '',
  agreed: ''
})

const hasLetterAndNumber = (s) => {
  if (!s) return false
  return /[a-zA-Z]/.test(s) && /\d/.test(s)
}

const isEmail = (s) => {
  if (!s) return false
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)
}

const validateField = (field) => {
  const next = { ...errors.value }

  if (field === 'firstName') {
    next.firstName = firstName.value ? '' : t('auth.register.err.firstNameRequired')
  }
  if (field === 'lastName') {
    next.lastName = lastName.value ? '' : t('auth.register.err.lastNameRequired')
  }
  if (field === 'email') {
    if (!email.value) next.email = t('auth.register.err.emailRequired')
    else if (!isEmail(email.value)) next.email = t('auth.register.err.emailInvalid')
    else next.email = ''
  }
  if (field === 'password') {
    if (!password.value) next.password = t('auth.register.err.passwordRequired')
    else if (password.value.length < 8 || password.value.length > 64) next.password = t('auth.register.err.passwordLen')
    else if (!hasLetterAndNumber(password.value)) next.password = t('auth.register.err.passwordRule')
    else next.password = ''

    if (confirm.value) {
      next.confirm = password.value === confirm.value ? '' : t('auth.register.err.confirmMismatch')
    }
  }
  if (field === 'confirm') {
    if (!confirm.value) next.confirm = t('auth.register.err.confirmRequired')
    else if (password.value !== confirm.value) next.confirm = t('auth.register.err.confirmMismatch')
    else next.confirm = ''
  }
  if (field === 'agreed') {
    next.agreed = agreed.value ? '' : t('auth.register.err.agreeRequired')
  }

  errors.value = next
}

const validateAll = () => {
  validateField('firstName')
  validateField('lastName')
  validateField('email')
  validateField('password')
  validateField('confirm')
  validateField('agreed')

  const e = errors.value
  return !e.firstName && !e.lastName && !e.email && !e.password && !e.confirm && !e.agreed
}

const canSubmit = computed(() => {
  return (
    !!firstName.value &&
    !!lastName.value &&
    !!email.value &&
    isEmail(email.value) &&
    password.value.length >= 8 &&
    password.value.length <= 64 &&
    hasLetterAndNumber(password.value) &&
    password.value === confirm.value &&
    agreed.value
  )
})

const goLogin = () => {
  router.push('/login')
}

const onRegister = async () => {
  if (!validateAll()) return

  loading.value = true
  try {
    const res = await AuthAPI.register({
      firstName: firstName.value,
      lastName: lastName.value,
      email: email.value,
      password: password.value
    })

    if (!res || !res.token) throw new Error(t('auth.register.fail'))

    storage.set('token', res.token)
    if (res.refreshToken) storage.set('refreshToken', res.refreshToken)
    storage.set('userInfo', {
      name: res.nickname || res.username,
      id: res.userId,
      email: res.email,
      avatarUrl: res.avatarUrl || '',
      isVip: !!res.isVip
    })

    if (res.userId) {
      localStorage.setItem('yueyin_user_id', res.userId)
    }

    ElMessage.success(t('auth.register.ok'))
    router.push('/')
  } catch (e) {
    ElMessage.error(e?.message || t('auth.register.fail'))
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
  padding: 48px 16px;
  background: linear-gradient(180deg, #f1f3f6 0%, #e9eef5 100%);
}

.auth-card {
  width: 420px;
  max-width: calc(100vw - 32px);
  background: #ffffff;
  border-radius: 6px;
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.12);
  padding: 26px 34px 22px;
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
  line-height: 1.1;
  display: block;
  flex: 0 0 auto !important;
  margin: 0 0 6px 0 !important;
  padding: 0 !important;
}

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

@media (max-width: 640px) {
  .grid {
    grid-template-columns: 1fr;
  }
}

.input {
  width: 100%;
  height: 38px;
  display: block;
  flex: 0 0 auto !important;
  margin: 0 !important;
  margin-top: 0 !important;
  padding: 0 12px;
  border: 1px solid #e5e5e5;
  border-radius: 4px;
  font-size: 14px;
  outline: none;
  background: #ffffff;
}

.input.invalid {
  border-color: #ff4d4f;
  box-shadow: 0 0 0 3px rgba(255, 77, 79, 0.15);
}

.input:focus {
  border-color: #2ee6a6;
  box-shadow: 0 0 0 3px rgba(46, 230, 166, 0.18);
}

.error-text {
  margin-top: 2px;
  color: #ff4d4f;
  font-size: 12px;
  line-height: 1.2;
}

.footer {
  margin-top: 14px;
  display: flex;
  align-items: center;
  gap: 10px;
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

.agree {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 2px 0 0;
}

.agree input {
  margin-top: 3px;
}

.agree-text {
  flex: 1;
  font-size: 14px;
  line-height: 1.5;
}

.agree-tail {
  white-space: nowrap;
}

.inline-link {
  display: inline;
  padding: 0;
  font-size: inherit;
  line-height: inherit;
  vertical-align: baseline;
  white-space: nowrap;
}

.policy-meta {
  font-size: 12px;
  color: #999;
  margin-bottom: 12px;
}

.policy-content {
  max-height: 60vh;
  overflow-y: auto;
  padding-right: 6px;
}

.policy-section {
  margin-bottom: 14px;
}

.policy-heading {
  font-size: 14px;
  font-weight: 700;
  color: #1f1f1f;
  margin-bottom: 4px;
}

.policy-body {
  margin: 0;
  font-size: 13px;
  line-height: 1.75;
  color: #555;
  white-space: pre-wrap;
}

.policy-confirm {
  height: 36px;
  padding: 0 22px;
  border: none;
  border-radius: 6px;
  background: #2ee6a6;
  color: #000;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.primary {
  display: block;
  width: 100%;
  height: 56px;
  margin: 14px 0 0;
  border: none;
  border-radius: 8px;
  background: #bff6e6;
  color: rgba(0, 0, 0, 0.6);
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
}

.primary:not(:disabled) {
  background: #2ee6a6;
  color: #000;
}

.primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}
</style>
