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
        <img class="logo" src="/images/logo.webp" alt="logo" />
        <div class="brand-title">{{ t('auth.brandTitle') }}</div>
        <div class="subtitle">{{ t('auth.login.subtitle') }}</div>
      </div>

      <form class="auth-form" novalidate @submit.prevent="onLogin">
        <div class="form-group">
          <label class="label" for="login-email">{{ t('auth.login.email') }}</label>
          <input
            id="login-email"
            v-model.trim="email"
            name="email"
            class="input"
            type="email"
            :placeholder="t('auth.login.emailPlaceholder')"
            autocomplete="username"
          />
        </div>

        <div class="form-group">
          <label class="label" for="login-password">{{ t('auth.login.password') }}</label>
          <div class="password-field">
            <input
              id="login-password"
              v-model="password"
              name="password"
              class="input password-input"
              :type="showPassword ? 'text' : 'password'"
              :placeholder="t('auth.login.passwordPlaceholder')"
              autocomplete="current-password"
            />
            <button
              class="password-toggle"
              type="button"
              :aria-label="t(showPassword ? 'auth.hidePassword' : 'auth.showPassword')"
              @click="showPassword = !showPassword"
            >
              <el-icon><Hide v-if="showPassword" /><View v-else /></el-icon>
            </button>
          </div>
        </div>

        <div class="login-options">
          <label class="remember-email" for="remember-email">
            <input id="remember-email" v-model="rememberEmail" type="checkbox" />
            <span>{{ t('auth.login.rememberEmail') }}</span>
          </label>
          <button class="link forgot-link" type="button" @click="openReset">{{ t('auth.login.forgot') }}</button>
        </div>

        <button class="primary" type="submit" :disabled="loading || !canSubmit">
          {{ loading ? t('auth.login.submitting') : t('auth.login.submit') }}
        </button>
      </form>

      <div class="footer">
        <span class="hint">{{ t('auth.login.noAccount') }}</span>
        <button class="link" type="button" @click="goRegister">{{ t('auth.login.toRegister') }}</button>
      </div>
    </div>

    <el-dialog
      v-model="resetVisible"
      :title="t('auth.login.resetDialogTitle')"
      width="min(440px, 92vw)"
      append-to-body
      class="reset-dialog"
      @closed="onResetClosed"
    >
      <p class="reset-desc">{{ t('auth.login.resetDialogDesc') }}</p>
      <form class="reset-form" novalidate @submit.prevent="submitReset">
        <div class="form-group">
          <label class="label" for="reset-email">{{ t('auth.login.resetEmailLabel') }}</label>
          <input
            id="reset-email"
            v-model.trim="resetEmail"
            name="email"
            class="input"
            type="email"
            autocomplete="email"
            :placeholder="t('auth.login.emailPlaceholder')"
            :disabled="resetStep === 2"
          />
        </div>

        <template v-if="resetStep === 2">
          <div class="form-group">
            <label class="label" for="reset-code">{{ t('auth.login.resetCodeLabel') }}</label>
            <input
              id="reset-code"
              v-model.trim="resetCode"
              name="code"
              class="input"
              type="text"
              inputmode="numeric"
              maxlength="6"
              autocomplete="one-time-code"
              :placeholder="t('auth.login.resetCodePlaceholder')"
            />
          </div>
          <div class="form-group">
            <label class="label" for="reset-password">{{ t('auth.login.newPassword') }}</label>
            <input
              id="reset-password"
              v-model="resetPassword"
              name="new-password"
              class="input"
              type="password"
              autocomplete="new-password"
              :placeholder="t('auth.login.newPasswordPlaceholder')"
              aria-describedby="reset-password-hint"
            />
            <div id="reset-password-hint" class="field-hint">{{ t('auth.login.newPasswordHint') }}</div>
          </div>
          <div class="form-group">
            <label class="label" for="reset-confirm-password">{{ t('auth.login.confirmPassword') }}</label>
            <input
              id="reset-confirm-password"
              v-model="resetConfirmPassword"
              name="confirm-password"
              class="input"
              type="password"
              autocomplete="new-password"
              :placeholder="t('auth.login.confirmPasswordPlaceholder')"
            />
          </div>
        </template>

        <div v-if="resetError" class="reset-error" role="alert">{{ resetError }}</div>

        <div v-if="resetStep === 1" class="reset-register-row">
          <span>{{ t('auth.login.noAccount') }}</span>
          <button class="link" type="button" @click="goRegisterFromReset">{{ t('auth.login.toRegister') }}</button>
        </div>

        <div class="reset-actions">
          <button
            v-if="resetStep === 1"
            class="primary reset-primary"
            type="submit"
            :disabled="resetLoading"
          >
            {{ resetLoading ? t('auth.login.processing') : t('auth.login.sendCode') }}
          </button>
          <template v-else>
            <button
              class="reset-secondary"
              type="button"
              :disabled="resetLoading || resendSeconds > 0"
              @click="sendResetCode"
            >
              {{ resendButtonText }}
            </button>
            <button
              class="primary reset-primary"
              type="submit"
              :disabled="resetLoading"
            >
              {{ resetLoading ? t('auth.login.processing') : t('auth.login.confirmReset') }}
            </button>
          </template>
        </div>
      </form>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
import { Hide, View } from '@element-plus/icons-vue'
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

const rememberedEmail = storage.get('rememberedEmail')
const email = ref(typeof rememberedEmail === 'string' ? rememberedEmail : '')
const password = ref('')
const loading = ref(false)
const rememberEmail = ref(!!email.value)
const showPassword = ref(false)

const resetVisible = ref(false)
const resetStep = ref(1)
const resetEmail = ref('')
const resetCode = ref('')
const resetPassword = ref('')
const resetConfirmPassword = ref('')
const resetLoading = ref(false)
const resetError = ref('')
const resendSeconds = ref(0)
let resendTimer = null

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim())
const hasLetterAndNumber = (value) => /[A-Za-z]/.test(value) && /\d/.test(value)

const canSubmit = computed(() => {
  return isEmail(email.value) && !!password.value && password.value.length >= 8
})

const resendButtonText = computed(() => {
  if (resendSeconds.value > 0) {
    return t('auth.login.resendIn', { seconds: resendSeconds.value })
  }
  return t('auth.login.resendCode')
})

const goRegister = () => {
  router.push('/register')
}

const goRegisterFromReset = () => {
  const targetEmail = resetEmail.value.trim()
  resetVisible.value = false
  router.push({
    path: '/register',
    query: targetEmail ? { email: targetEmail } : {}
  })
}

const stopResendTimer = () => {
  if (resendTimer) {
    window.clearInterval(resendTimer)
    resendTimer = null
  }
}

const startResendTimer = () => {
  stopResendTimer()
  resendSeconds.value = 60
  resendTimer = window.setInterval(() => {
    if (resendSeconds.value <= 1) {
      resendSeconds.value = 0
      stopResendTimer()
      return
    }
    resendSeconds.value -= 1
  }, 1000)
}

const openReset = () => {
  resetEmail.value = email.value
  resetStep.value = 1
  resetCode.value = ''
  resetPassword.value = ''
  resetConfirmPassword.value = ''
  resetError.value = ''
  resendSeconds.value = 0
  stopResendTimer()
  resetVisible.value = true
}

const onResetClosed = () => {
  stopResendTimer()
  resetVisible.value = false
  resetLoading.value = false
  resetError.value = ''
}

const sendResetCode = async () => {
  if (resetLoading.value) return
  if (!isEmail(resetEmail.value)) {
    resetError.value = t('auth.login.resetEmailInvalid')
    return
  }

  resetLoading.value = true
  resetError.value = ''
  try {
    await AuthAPI.requestPasswordReset({ email: resetEmail.value.trim() })
    resetStep.value = 2
    startResendTimer()
    ElMessage.success(t('auth.login.resetRequested'))
  } catch (e) {
    resetError.value = e?.message || t('auth.login.resetFailed')
  } finally {
    resetLoading.value = false
  }
}

const submitReset = async () => {
  if (resetStep.value === 1) {
    await sendResetCode()
    return
  }

  resetError.value = ''
  if (!/^\d{6}$/.test(resetCode.value)) {
    resetError.value = t('auth.login.resetCodeInvalid')
    return
  }
  if (!hasLetterAndNumber(resetPassword.value) || resetPassword.value.length < 8 || resetPassword.value.length > 64) {
    resetError.value = t('auth.login.resetPasswordInvalid')
    return
  }
  if (resetPassword.value !== resetConfirmPassword.value) {
    resetError.value = t('auth.login.resetPasswordMismatch')
    return
  }

  resetLoading.value = true
  try {
    await AuthAPI.confirmPasswordReset({
      email: resetEmail.value.trim(),
      code: resetCode.value,
      newPassword: resetPassword.value
    })
    ElMessage.success(t('auth.login.resetSuccess'))
    email.value = resetEmail.value.trim()
    password.value = ''
    resetVisible.value = false
  } catch (e) {
    resetError.value = e?.message || t('auth.login.resetFailed')
  } finally {
    resetLoading.value = false
  }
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

    if (rememberEmail.value) {
      storage.set('rememberedEmail', email.value.trim())
    } else {
      storage.remove('rememberedEmail')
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

onUnmounted(stopResendTimer)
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
  font-size: 14px;
}

.auth-form {
  display: block;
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
  margin-bottom: 16px;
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

.forgot-link {
  flex-shrink: 0;
  font-size: 13px;
}

.password-field {
  position: relative;
}

.password-input {
  padding-right: 42px;
}

.password-toggle {
  position: absolute;
  top: 50%;
  right: 4px;
  width: 34px;
  height: 30px;
  transform: translateY(-50%);
  border: none;
  border-radius: 4px;
  background: transparent;
  color: #555;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.password-toggle:hover {
  background: rgba(0, 0, 0, 0.05);
}

.login-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 24px;
  margin: -4px 0 16px;
}

.remember-email {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #555;
  font-size: 13px;
  cursor: pointer;
}

.remember-email input {
  width: 15px;
  height: 15px;
  margin: 0;
  accent-color: #0490a5;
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
  display: block;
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

.reset-desc {
  margin: 0 0 16px;
  color: #666;
  font-size: 13px;
  line-height: 1.6;
}

.reset-form {
  display: block;
}

.reset-error {
  margin-top: -4px;
  padding: 8px 10px;
  border-radius: 6px;
  background: rgba(255, 77, 79, 0.08);
  color: #d9363e;
  font-size: 13px;
  line-height: 1.5;
}

.field-hint {
  margin-top: 6px;
  color: #666;
  font-size: 12px;
  line-height: 1.45;
}

.reset-register-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  color: #666;
  font-size: 13px;
}

.reset-register-row .link {
  font-size: 13px;
}

.reset-actions {
  display: flex;
  gap: 10px;
  margin-top: 14px;
}

.reset-primary {
  flex: 1;
  width: auto;
  min-width: 0;
  height: 40px;
}

.reset-secondary {
  min-width: 118px;
  height: 40px;
  padding: 0 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  background: #ffffff;
  color: #333333;
  font-size: 13px;
  cursor: pointer;
}

.reset-secondary:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

button:focus-visible,
input:focus-visible {
  outline: 2px solid #0490a5;
  outline-offset: 2px;
}

.footer {
  margin-top: 10px;
  display: flex;
  align-items: center;
  gap: 10px;
}

@media (pointer: coarse) {
  .input {
    font-size: 16px;
  }
}
</style>
