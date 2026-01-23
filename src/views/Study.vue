<template>
  <div class="study-page">
    <div class="content">
      <!-- 总体评分环形图 -->
      <div class="score-circle-container">
        <div class="score-circle">
          <div class="circle-bg">
            <div class="circle-text">{{ overallScore }}%</div>
          </div>
        </div>
      </div>
      
      <!-- 详细评分项目 -->
      <div class="score-details">
        <div 
          v-for="(item, index) in scoreDetails" 
          :key="index"
          class="score-item"
          :style="{ backgroundColor: item.color }"
        >
          <div class="score-name">{{ t('study.items.' + item.name) }}</div>
          <div class="score-value">{{ item.count !== undefined ? t('study.countUnit', { n: item.count }) : item.score + '%' }}</div>
        </div>
      </div>
      
      <!-- 示例发音 -->
      <div class="pronunciation-example">
        <div 
          v-for="(example, index) in pronunciationExamples" 
          :key="index"
          class="example-item"
          :class="{ error: example.color === '#FF6B6B' }"
        >
          <div class="example-pinyin" v-if="example.color !== '#FF6B6B'">
            {{ example.pinyin }} <span class="check-icon">✓</span>
          </div>
          <div class="example-text">{{ example.text }}</div>
        </div>
      </div>
      
      <!-- 底部查看按钮 -->
      <button class="view-more-btn" @click="navigateToDetail">
        {{ t('study.viewMore') }}
        <div class="arrow-right"></div>
      </button>
      
      <!-- 底部安全间距 -->
      <div class="safe-bottom-area"></div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'

const router = useRouter()

const { t } = useI18n()

const overallScore = ref(75)
const scoreDetails = ref([
  { name: 'toneNatural', score: 79, color: '#FFE48B' },
  { name: 'pronAccuracy', score: 65, color: '#A8EFC5' },
  { name: 'fluency', score: 75, color: '#8BDBFF' },
  { name: 'errors', count: 2, color: '#A8EFC5' }
])

const pronunciationExamples = ref([
  { pinyin: 'cing2 man6 jam2 me1 caa4 ', text: '請 問 飲 咩 茶?', color: '' },
  { pinyin: '请 问 喝 什么茶?', text: '请 问 喝 什么茶?', color: '#FF6B6B' },
  { pinyin: 'ngo5 jam2 pou2 lei2 m4 goi1', text: '我 飲 普 洱，唔 該。', color: '' },
  { pinyin: '我 喝 普 洱，谢谢。', text: '我 喝 普 洱，谢谢。', color: '#FF6B6B' }
])

const navigateToDetail = () => {
  router.push('/report')
}
</script>

<style scoped>
.study-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #e8f8eb;
  font-family: "PingFang SC", "Helvetica Neue", Arial, sans-serif;
  padding: 20px;
  overflow-y: auto;
}

.content {
  flex: 1;
  background-color: #e8f8eb;
  border-radius: 0.3rem 0.3rem 0 0;
  padding: 0.2rem;
  padding-top: 2.8rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
  overflow-y: auto;
}

.safe-bottom-area {
  width: 100%;
  height: 0.6rem;
}

.score-circle-container {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 0.1rem;
}

.score-circle {
  width: 2.8rem;
  height: 2.8rem;
  position: relative;
  margin: 0.1rem auto 0.3rem;
  display: flex;
  justify-content: center;
  align-items: center;
}

.circle-bg {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: conic-gradient(
    rgba(170, 237, 183, 0.8) 0%,
    rgba(170, 237, 183, 0.8) 75%,
    rgba(230, 230, 230, 0.3) 75%,
    rgba(230, 230, 230, 0.3) 100%
  );
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}

.circle-bg::before {
  content: "";
  position: absolute;
  width: 80%;
  height: 80%;
  background-color: #e8f8eb;
  border-radius: 50%;
}

.circle-text {
  font-size: 0.56rem;
  font-weight: bold;
  color: #307148;
  position: relative;
  z-index: 1;
}

.score-details {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-bottom: 0.2rem;
}

.score-item {
  width: 48%;
  height: 1.3rem;
  border-radius: 0.26rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  margin-bottom: 0.15rem;
  position: relative;
}

.score-name {
  font-size: 0.3rem;
  color: #333;
  margin-bottom: 0.06rem;
}

.score-value {
  font-size: 0.32rem;
  font-weight: bold;
  color: #333;
}

.pronunciation-example {
  width: 100%;
  margin-top: 0.1rem;
  margin-bottom: 0.2rem;
}

.example-item {
  width: 100%;
  margin-bottom: 0.12rem;
}

.example-pinyin {
  font-size: 0.3rem;
  color: #666;
  margin-bottom: 0.06rem;
}

.check-icon {
  color: #4caf50;
  margin-left: 0.1rem;
}

.example-text {
  font-size: 0.28rem;
  color: #333;
}

.example-item.error .example-text {
  color: #ff6b6b;
}

.view-more-btn {
  width: 80%;
  margin: 0.2rem auto 0.4rem;
  padding: 0.15rem 0;
  background-color: #a8efc5;
  color: #307148;
  font-size: 0.28rem;
  font-weight: bold;
  border-radius: 0.4rem;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  box-shadow: 0 0.04rem 0.12rem rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.3s;
}

.view-more-btn:hover {
  background-color: #95dbb2;
  transform: scale(0.98);
}

.view-more-btn:active {
  background-color: #95dbb2;
  transform: scale(0.98);
}

.arrow-right {
  width: 0.16rem;
  height: 0.16rem;
  border-top: 0.03rem solid #307148;
  border-right: 0.03rem solid #307148;
  transform: rotate(45deg);
  margin-left: 0.1rem;
  display: inline-block;
}
</style>