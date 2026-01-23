// 本地存储工具函数（替代微信小程序的 wx.getStorageSync 等）

export const storage = {
  get(key) {
    try {
      const value = localStorage.getItem(key)
      return value ? JSON.parse(value) : null
    } catch (error) {
      console.error('读取存储失败:', error)
      return null
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      return true
    } catch (error) {
      console.error('保存存储失败:', error)
      return false
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(key)
      return true
    } catch (error) {
      console.error('删除存储失败:', error)
      return false
    }
  },

  clear() {
    try {
      localStorage.clear()
      return true
    } catch (error) {
      console.error('清空存储失败:', error)
      return false
    }
  }
}

// 兼容微信小程序 API
export const getStorageSync = (key) => {
  return storage.get(key)
}

export const setStorageSync = (key, value) => {
  return storage.set(key, value)
}

export const removeStorageSync = (key) => {
  return storage.remove(key)
}
