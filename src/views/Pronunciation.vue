<template>
  <div class="pronunciation-page">
    <div class="content">
      <!-- 首页 -->
      <div class="home-section" v-if="testStatus === 'home'">
        <!-- 页面标题 -->
        <div class="page-header">
          <h2 class="page-title">{{ t('pron.title') }}</h2>
        </div>

        <!-- 测试介绍 -->
        <div class="test-intro">
          <div class="intro-card">
            <div class="intro-icon">🎯</div>
            <div class="intro-content">
              <div class="intro-title">{{ t('pron.intro.frameworkTitle') }}</div>
              <div class="intro-desc">{{ t('pron.intro.frameworkDesc') }}</div>
            </div>
          </div>
          
          <div class="intro-card">
            <div class="intro-icon">📝</div>
            <div class="intro-content">
              <div class="intro-title">{{ t('pron.intro.designTitle') }}</div>
              <div class="intro-desc">{{ t('pron.intro.designDesc') }}</div>
            </div>
          </div>
          
          <div class="intro-card">
            <div class="intro-icon">🏆</div>
            <div class="intro-content">
              <div class="intro-title">{{ t('pron.intro.benchmarkTitle') }}</div>
              <div class="intro-desc">{{ t('pron.intro.benchmarkDesc') }}</div>
            </div>
          </div>
        </div>

        <!-- 开始测试按钮 -->
        <div class="start-test-section">
          <div class="start-test-card" @click="showTestOptions">
            <div class="start-test-content">
              <div class="start-icon">🚀</div>
              <div class="start-title">{{ t('pron.start') }}</div>
            </div>
            <div class="start-arrow">›</div>
          </div>
        </div>

        <!-- 当前定级显示 -->
        <div class="current-level-section">
          <div class="section-title">{{ t('pron.currentLevel') }}</div>
          <div class="current-level-card">
            <div class="level-stats">
              <div class="stat-item">
                <div class="stat-value">{{ currentLevel.score || 0 }}</div>
                <div class="stat-label">{{ t('pron.bestScore') }}</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ currentLevel.testCount || 0 }}</div>
                <div class="stat-label">{{ t('pron.testCount') }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 历史测试报告 -->
        <div class="history-section">
          <div class="history-header" @click="viewStudyRecords">
            <div class="section-title">{{ t('pron.history.title') }}</div>
            <div class="more-text">{{ t('pron.history.viewAll') }} ›</div>
          </div>
          <div class="history-list">
            <div 
              v-for="item in studyRecords.slice(0, 3)" 
              :key="item.id"
              class="history-item"
            >
              <div class="history-date">{{ item.date }}</div>
              <div class="history-info">
                <span class="history-level">{{ item.level }}</span>
                <span class="history-score">{{ item.score }}{{ t('pron.history.scoreUnit') }}</span>
                <span class="history-duration">{{ item.duration }}{{ t('pron.history.minutesUnit') }}</span>
              </div>
              <div class="history-status" :class="item.status">
                <span>{{ item.status === 'completed' ? t('pron.history.completed') : t('pron.history.inProgress') }}</span>
              </div>
            </div>
            <div v-if="studyRecords.length === 0" class="no-history">
              <div class="no-history-text">{{ t('pron.history.empty') }}</div>
              <div class="no-history-desc">{{ t('pron.history.emptyDesc') }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const router = useRouter()

const testStatus = ref('home')

// 当前定级
const currentLevel = ref({
  level: 'Level 2',
  name: '进阶级',
  description: '掌握较多日常词汇与基础语法，可应对日常场景对话',
  score: 75,
  testCount: 2
})

// 学习记录
const studyRecords = ref([
  {
    id: 1,
    date: '2024-10-18',
    level: 'Level 2',
    score: 75,
    duration: 18,
    status: 'completed',
    details: {
      listening: 80,
      vocabulary: 70,
      grammar: 75,
      speaking: 75,
      culture: 70
    }
  },
  {
    id: 2,
    date: '2024-10-15',
    level: 'Level 1',
    score: 85,
    duration: 12,
    status: 'completed',
    details: {
      listening: 90,
      vocabulary: 80,
      grammar: 85,
      speaking: 85,
      culture: 85
    }
  }
])

// 测试等级
const testLevels = [
  {
    id: 1,
    name: '入门级',
    level: 'Level 1',
    description: '能听懂基础日常短句，进行简单粤语交流',
    examples: ['打招呼、买东西、问路'],
    targetScore: 60,
    questionCount: 20,
    duration: 15
  },
  {
    id: 2,
    name: '进阶级',
    level: 'Level 2',
    description: '掌握较多日常词汇与基础语法，可应对日常场景对话',
    examples: ['茶楼点单、购物砍价、日常聊天'],
    targetScore: 70,
    questionCount: 25,
    duration: 20
  },
  {
    id: 3,
    name: '中高级',
    level: 'Level 3',
    description: '能理解稍复杂的粤语表达，表达更流畅准确',
    examples: ['新闻片段、故事理解、复杂对话'],
    targetScore: 80,
    questionCount: 30,
    duration: 25
  },
  {
    id: 4,
    name: '专家级',
    level: 'Level 4',
    description: '精通粤语，能自如应对专业、文化类粤语内容',
    examples: ['粤剧欣赏、学术讨论、文化解读'],
    targetScore: 90,
    questionCount: 35,
    duration: 30
  }
]

// 显示测试选项
const showTestOptions = async () => {
  try {
    const { value } = await ElMessageBox.prompt(
      t('pron.dialog.chooseType'),
      t('pron.dialog.startTitle'),
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        inputType: 'textarea',
        inputPlaceholder: t('pron.dialog.typePlaceholder'),
        beforeClose: (action, instance, done) => {
          if (action === 'confirm') {
            const input = instance.inputValue
            if (!input || !input.trim()) {
              ElMessage.warning(t('pron.dialog.chooseType'))
              return
            }
            const choice = parseInt(input.trim())
            if (choice === 1) {
              startPlacementTest()
            } else if (choice >= 2 && choice <= 5) {
              const level = testLevels[choice - 2]
              showTestTypeOptions(level)
            }
          }
          done()
        }
      }
    )
  } catch {
    // 用户取消
  }
}

// 显示测试题型选项
const showTestTypeOptions = async (level) => {
  try {
    const { value } = await ElMessageBox.prompt(
      t('pron.dialog.chooseTypeByLevel', { level: level.name }),
      t('pron.dialog.testTypeTitle'),
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        inputType: 'textarea',
        inputPlaceholder: t('pron.dialog.testTypePlaceholder'),
        beforeClose: (action, instance, done) => {
          if (action === 'confirm') {
            const input = instance.inputValue
            if (!input || !input.trim()) {
              ElMessage.warning(t('pron.dialog.chooseType'))
              return
            }
            const choice = parseInt(input.trim())
            let testType = 'full'
            switch(choice) {
              case 1: testType = 'full'; break
              case 2: testType = 'listening'; break
              case 3: testType = 'vocabulary'; break
              case 4: testType = 'grammar'; break
              case 5: testType = 'speaking'; break
              case 6: testType = 'culture'; break
            }
            startSpecificTest(level, testType)
          }
          done()
        }
      }
    )
  } catch {
    // 用户取消
  }
}

// 开始特定测试
const startSpecificTest = (level, testType) => {
  let testName = ''
  let testDesc = ''
  
  switch(testType) {
    case 'full':
      testName = t('pron.testType.full')
      testDesc = t('pron.desc.full', { level: level.name, minutes: level.duration })
      break
    case 'listening':
      testName = t('pron.testType.listening')
      testDesc = t('pron.desc.listening')
      break
    case 'vocabulary':
      testName = t('pron.testType.vocabulary')
      testDesc = t('pron.desc.vocabulary')
      break
    case 'grammar':
      testName = t('pron.testType.grammar')
      testDesc = t('pron.desc.grammar')
      break
    case 'speaking':
      testName = t('pron.testType.speaking')
      testDesc = t('pron.desc.speaking')
      break
    case 'culture':
      testName = t('pron.testType.culture')
      testDesc = t('pron.desc.culture')
      break
  }

  ElMessageBox.confirm(testDesc, testName, {
    confirmButtonText: t('pron.startTest'),
    cancelButtonText: t('common.cancel'),
    type: 'info'
  }).then(() => {
    // 跳转到测试页面
    router.push(`/pronunciation/testing?levelId=${level.id}&testType=${testType}`)
  }).catch(() => {
    // 用户取消
  })
}

// 开始定级测试
const startPlacementTest = () => {
  ElMessageBox.confirm(
    t('pron.dialog.placementDesc'),
    t('pron.dialog.placementTitle'),
    {
      confirmButtonText: t('pron.startTest'),
      cancelButtonText: t('common.cancel'),
      type: 'info'
    }
  ).then(() => {
    router.push('/pronunciation/testing?testType=placement')
  }).catch(() => {
    // 用户取消
  })
}

// 查看学习记录
const viewStudyRecords = () => {
  router.push('/pronunciation/records')
}

onMounted(() => {
  // 加载学习记录
  loadStudyRecords()
})

// 加载学习记录
const loadStudyRecords = () => {
  // 这里可以从后端API加载学习记录
  console.log('加载学习记录')
}
</script>

<style scoped>
.pronunciation-page {
  height: 100%;
  background: linear-gradient(180deg, #f8f9fa 0%, #ffffff 100%);
}

.content {
  height: 100%;
  padding: 20px 30px;
  box-sizing: border-box;
  overflow-y: auto;
}

/* 首页样式 */
.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-title {
  font-size: 48px;
  font-weight: bold;
  color: #333;
  margin-bottom: 12px;
}

/* 测试介绍 */
.test-intro {
  margin-bottom: 40px;
}

.intro-card {
  display: flex;
  align-items: center;
  background: #ffffff;
  padding: 24px;
  border-radius: 16px;
  margin-bottom: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.intro-icon {
  font-size: 48px;
  margin-right: 20px;
}

.intro-content {
  flex: 1;
}

.intro-title {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.intro-desc {
  font-size: 24px;
  color: #666;
  line-height: 1.5;
}

/* 开始测试按钮 */
.start-test-section {
  margin-bottom: 40px;
}

.start-test-card {
  background: linear-gradient(135deg, #91e9c3, #4dd0e1);
  border-radius: 20px;
  padding: 30px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  cursor: pointer;
}

.start-test-card:hover {
  transform: scale(0.98);
}

.start-test-content {
  flex: 1;
  display: flex;
  align-items: center;
}

.start-icon {
  font-size: 48px;
  margin-right: 20px;
}

.start-title {
  font-size: 32px;
  color: #ffffff;
  font-weight: bold;
}

.start-arrow {
  font-size: 36px;
  color: #ffffff;
  opacity: 0.8;
}

/* 当前定级 */
.current-level-section {
  margin-bottom: 40px;
}

.section-title {
  font-size: 32px;
  font-weight: bold;
  color: #333;
  margin-bottom: 24px;
}

.current-level-card {
  background: #ffffff;
  padding: 24px;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  border-left: 6px solid #91e9c3;
}

.level-stats {
  display: flex;
  justify-content: space-around;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 28px;
  color: #91e9c3;
  font-weight: bold;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 22px;
  color: #666;
}

/* 历史测试报告 */
.history-section {
  margin-bottom: 40px;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  cursor: pointer;
}

.more-text {
  font-size: 26px;
  color: #91e9c3;
}

.history-list {
  background: #ffffff;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.history-item:last-child {
  border-bottom: none;
}

.history-date {
  font-size: 24px;
  color: #666;
  min-width: 120px;
}

.history-info {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
  margin: 0 20px;
}

.history-level {
  font-size: 26px;
  color: #333;
  font-weight: bold;
}

.history-score {
  font-size: 24px;
  color: #91e9c3;
  font-weight: bold;
}

.history-duration {
  font-size: 22px;
  color: #999;
}

.history-status {
  padding: 6px 12px;
  border-radius: 12px;
  font-size: 20px;
}

.history-status.completed {
  background: #e8f5e8;
  color: #4caf50;
}

.history-status.in-progress {
  background: #fff3e0;
  color: #ff9800;
}

.no-history {
  text-align: center;
  padding: 40px 20px;
}

.no-history-text {
  font-size: 28px;
  color: #999;
  margin-bottom: 8px;
}

.no-history-desc {
  font-size: 24px;
  color: #ccc;
}
</style>