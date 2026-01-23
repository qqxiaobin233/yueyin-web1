import { createI18n } from 'vue-i18n'
import { storage } from '@/utils/storage'
import zh from './zh'
import en from './en'

const STORAGE_KEY = 'lang'

const getInitialLocale = () => {
  const saved = storage.get(STORAGE_KEY)
  if (saved === 'en' || saved === 'zh') return saved
  return 'zh'
}

export const i18n = createI18n({
  legacy: false,
  locale: getInitialLocale(),
  fallbackLocale: 'zh',
  messages: {
    zh,
    en
  }
})

export const setLocale = (locale) => {
  if (locale !== 'zh' && locale !== 'en') return
  i18n.global.locale.value = locale
  storage.set(STORAGE_KEY, locale)
}

export default i18n