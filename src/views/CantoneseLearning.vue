<template>
  <div class="cantonese-learning-page">
    <div class="content">
      <!-- 当前关卡信息 -->
      <div class="current-level">
        <div class="level-info">
          <div class="level-stage">{{ t('learning.levelStage', { stage: currentLevel.stage, part: currentLevel.part }) }}</div>
          <div class="level-title">{{ t(currentLevel.titleKey) }}</div>
        </div>
        <div class="level-menu">
          <span class="menu-icon">☰</span>
        </div>
      </div>

      <!-- 开始按钮 -->
      <div class="start-section">
        <div class="start-bubble">
          <span class="start-text">{{ t('learning.start') }}</span>
        </div>
        <div class="start-button" @click="startCurrentLevel">
          <div class="start-button-inner">
            <span class="start-icon">⭐</span>
          </div>
        </div>
      </div>

      <!-- 关卡列表 -->
      <div class="levels-container">
        <div 
          v-for="level in levels"
          :key="level.id"
          class="level-item"
          :class="{ 
            locked: level.locked, 
            completed: level.completed 
          }"
          @click="onLevelTap(level)"
        >
          <div class="level-icon">
            <span v-if="level.type === 'treasure'">🎁</span>
            <span v-else-if="level.type === 'story'">📚</span>
            <span v-else-if="level.type === 'challenge'">💪</span>
            <span v-else>⭐</span>
          </div>
          <div v-if="level.locked" class="lock-overlay">
            <span class="lock-icon">🔒</span>
          </div>
          <div v-if="level.completed" class="completed-overlay">
            <span class="check-icon">✓</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useI18n } from 'vue-i18n'

const router = useRouter()

const { t } = useI18n()

// 用户信息
const userInfo = ref({
  avatar: '/images/avatar.png',
  nickname: 'bin',
  achievement: '学习达人',
  points: 280,
  checkInDays: 7,
  gems: 500,
  hearts: 25
})

// 当前关卡信息
const currentLevel = ref({
  stage: 2,
  part: 1,
  titleKey: 'learning.currentLevel.title',
  descriptionKey: 'learning.currentLevel.desc'
})

// 关卡列表
const levels = ref([
  {
    id: 1,
    type: 'treasure',
    locked: false,
    completed: true,
    titleKey: 'learning.level1.title',
    icon: '🎁'
  },
  {
    id: 2,
    type: 'lesson',
    locked: false,
    completed: true,
    titleKey: 'learning.level2.title',
    icon: '⭐'
  },
  {
    id: 3,
    type: 'story',
    locked: false,
    completed: false,
    titleKey: 'learning.level3.title',
    icon: '📚'
  },
  {
    id: 4,
    type: 'lesson',
    locked: false,
    completed: false,
    titleKey: 'learning.level4.title',
    icon: '⭐'
  },
  {
    id: 5,
    type: 'challenge',
    locked: true,
    completed: false,
    titleKey: 'learning.level5.title',
    icon: '💪'
  },
  {
    id: 6,
    type: 'lesson',
    locked: true,
    completed: false,
    titleKey: 'learning.level6.title',
    icon: '⭐'
  }
])

// 开始当前关卡
const startCurrentLevel = () => {
  ElMessage.success(t('learning.msg.startLearning'))
  // 这里可以跳转到具体的课程页面
  router.push('/lesson-detail').catch(() => {
    ElMessage.info(t('learning.msg.pageInProgress.lesson'))
  })
}

// 点击关卡
const onLevelTap = (level) => {
  if (level.locked) {
    ElMessage.warning(t('learning.msg.needPrerequisite'))
    return
  }

  if (level.type === 'treasure') {
    openTreasure(level)
  } else if (level.type === 'story') {
    startStory(level)
  } else if (level.type === 'challenge') {
    startChallenge(level)
  } else {
    startLesson(level)
  }
}

// 开启宝箱
const openTreasure = (level) => {
  ElMessageBox.alert(
    t('learning.treasure.content'),
    t('learning.treasure.title'),
    {
      confirmButtonText: t('learning.treasure.claim'),
      type: 'success'
    }
  ).then(() => {
    // 更新用户数据
    userInfo.value.points += 50
    userInfo.value.gems += 5
    ElMessage.success(t('learning.msg.rewardClaimed'))
  })
}

// 开始故事
const startStory = (level) => {
  router.push('/story-detail').catch(() => {
    ElMessage.info(t('learning.msg.pageInProgress.story'))
  })
}

// 开始挑战
const startChallenge = (level) => {
  ElMessageBox.confirm(
    t('learning.challenge.confirmContent'),
    t('learning.challenge.title'),
    {
      confirmButtonText: t('common.confirm'),
      cancelButtonText: t('common.cancel'),
      type: 'warning'
    }
  ).then(() => {
    if (userInfo.value.hearts >= 2) {
      userInfo.value.hearts -= 2
      router.push('/challenge-detail').catch(() => {
        ElMessage.info(t('learning.msg.pageInProgress.challenge'))
      })
    } else {
      ElMessage.warning(t('learning.msg.heartsNotEnough'))
    }
  }).catch(() => {
    // 用户取消
  })
}

// 开始课程
const startLesson = (level) => {
  router.push(`/lesson-detail?levelId=${level.id}`).catch(() => {
    ElMessage.info(t('learning.msg.pageInProgress.lesson'))
  })
}

// 加载用户进度
const loadUserProgress = () => {
  // 这里可以从后端API获取用户的学习进度
  console.log('加载用户学习进度')
}

onMounted(() => {
  loadUserProgress()
})
</script>

<style scoped>
.cantonese-learning-page {
  height: 100%;
  background: linear-gradient(180deg, #f8f9fa 0%, #ffffff 100%);
}

.content {
  height: 100%;
  padding: 20px 30px;
  box-sizing: border-box;
  overflow-y: auto;
}

/* 当前关卡信息 */
.current-level {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, #91e9c3, #4dd0e1);
  padding: 30px;
  border-radius: 20px;
  margin-bottom: 30px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

.level-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.level-stage {
  font-size: 24px;
  color: #ffffff;
  opacity: 0.9;
}

.level-title {
  font-size: 32px;
  color: #ffffff;
  font-weight: bold;
}

.level-menu {
  width: 60px;
  height: 60px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.menu-icon {
  font-size: 28px;
  color: #ffffff;
}

/* 开始按钮区域 */
.start-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 40px;
}

.start-bubble {
  background: #ffffff;
  padding: 16px 32px;
  border-radius: 30px;
  margin-bottom: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.start-text {
  font-size: 28px;
  color: #333;
  font-weight: 500;
}

.start-button {
  width: 120px;
  height: 120px;
  background: linear-gradient(135deg, #91e9c3, #4dd0e1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
  cursor: pointer;
}

.start-button:hover {
  transform: scale(0.95);
}

.start-button-inner {
  width: 80px;
  height: 80px;
  background: #ffffff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.start-icon {
  font-size: 36px;
  color: #91e9c3;
}

/* 关卡列表 */
.levels-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 120px;
}

.level-item {
  width: 100px;
  height: 100px;
  background: #f0f0f0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  transition: all 0.3s ease;
  margin: 0 auto;
  cursor: pointer;
}

.level-item:not(.locked):not(.completed):hover {
  transform: scale(0.95);
}

.level-item.locked {
  background: #e0e0e0;
  opacity: 0.6;
  cursor: not-allowed;
}

.level-item.completed {
  background: linear-gradient(135deg, #91e9c3, #4dd0e1);
  color: #ffffff;
}

.level-icon {
  font-size: 36px;
}

.lock-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.lock-icon {
  font-size: 24px;
  color: #ffffff;
}

.completed-overlay {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 32px;
  height: 32px;
  background: #4caf50;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3px solid #ffffff;
}

.check-icon {
  font-size: 18px;
  color: #ffffff;
  font-weight: bold;
}
</style>