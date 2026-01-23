<template>
  <div></div>
</template>

<style scoped>
.page {
  background-color: #f5f5f5;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 20px;
  overflow-y: auto;
}

.translate-container {
  flex: 1;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

.language-select {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fff;
  padding: 0.2rem;
  border-radius: 0.16rem;
  margin-bottom: 0.3rem;
  box-shadow: 0 0.02rem 0.08rem rgba(0, 0, 0, 0.05);
}

.language {
  font-size: 0.28rem;
  color: #666;
  padding: 0.1rem 0.4rem;
  border-radius: 0.3rem;
  cursor: pointer;
  transition: all 0.3s;
}

.language.active {
  background-color: #91e9c3;
  color: #333;
  font-weight: bold;
}

.switch-icon {
  margin: 0 0.2rem;
  cursor: pointer;
  width: 0.54rem;
  height: 0.54rem;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(145, 233, 195, 0.35);
  border: 0.02rem solid rgba(145, 233, 195, 0.9);
  transition: transform 0.15s ease, background-color 0.2s ease;
}

.switch-icon:hover {
  transform: scale(0.98);
  background: rgba(145, 233, 195, 0.5);
}

.switch-icon :deep(.el-icon) {
  font-size: 0.34rem;
  color: #333;
}

.translate-input-area {
  background-color: #fff;
  padding: 0.2rem;
  border-radius: 0.16rem;
  margin-bottom: 0.3rem;
  position: relative;
  box-shadow: 0 0.02rem 0.08rem rgba(0, 0, 0, 0.05);
}

.translate-input {
  width: 100%;
  min-height: 2rem;
  font-size: 0.3rem;
  color: #333;
  line-height: 1.6;
  border: none;
  outline: none;
  resize: none;
  font-family: inherit;
}


.tool-button {
  width: 0.6rem;
  height: 0.6rem;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 0.2rem;
  cursor: pointer;
}

.button-group {
  display: flex;
  gap: 0.2rem;
  margin-bottom: 0.3rem;
}

.clear-button {
  flex: 1;
  background-color: #f5f5f5;
  color: #666;
  font-size: 0.32rem;
  text-align: center;
  padding: 0.2rem 0;
  border-radius: 0.16rem;
  border: 0.02rem solid #e0e0e0;
  box-shadow: 0 0.02rem 0.04rem rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.3s;
}

.clear-button:hover {
  background-color: #e8e8e8;
}

.translate-button {
  flex: 2;
  background-color: #1aad19;
  color: #fff;
  font-size: 0.32rem;
  text-align: center;
  padding: 0.2rem 0;
  border-radius: 0.16rem;
  box-shadow: 0 0.04rem 0.08rem rgba(26, 173, 25, 0.2);
  cursor: pointer;
  transition: all 0.3s;
}

.translate-button:hover {
  background-color: #179b16;
}

.translate-result-area {
  background-color: #fff;
  padding: 0.2rem;
  border-radius: 0.16rem;
  margin-bottom: 0.3rem;
  box-shadow: 0 0.02rem 0.08rem rgba(0, 0, 0, 0.05);
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 0.01rem solid #eee;
  padding-bottom: 0.1rem;
  margin-bottom: 0.2rem;
}

.result-title {
  font-size: 0.28rem;
  color: #999;
}

.result-tools {
  display: flex;
}

.result-text {
  font-size: 0.3rem;
  color: #333;
  line-height: 1.6;
  padding: 0.1rem 0;
}

.history-area {
  background-color: #fff;
  padding: 0.2rem;
  border-radius: 0.16rem;
  box-shadow: 0 0.02rem 0.08rem rgba(0, 0, 0, 0.05);
}

.history-title {
  font-size: 0.28rem;
  color: #999;
  margin-bottom: 0.2rem;
}

.history-list {
  display: flex;
  flex-direction: column;
}

.history-item {
  display: flex;
  justify-content: space-between;
  padding: 0.2rem 0;
  border-bottom: 0.01rem solid #eee;
  cursor: pointer;
  transition: all 0.3s;
}

.history-item:hover {
  background-color: #f5f5f5;
}

.history-text {
  font-size: 0.28rem;
  color: #333;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.history-arrow {
  color: #ccc;
  font-size: 0.28rem;
  margin-left: 0.2rem;
}

.history-empty {
  text-align: center;
  padding: 0.4rem 0;
  color: #999;
  font-size: 0.26rem;
}
</style>
