<template>
  <div class="login-page">
    <!-- 流动背景 -->
    <div class="bg-flows">
      <div class="bg-wave wave-1"></div>
      <div class="bg-wave wave-2"></div>
      <div class="bg-orb orb-1"></div>
      <div class="bg-orb orb-2"></div>
    </div>

    <!-- 登录卡片 -->
    <div class="login-card">
      <div class="card-header">
        <div class="logo-icon">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
        </div>
        <h1 class="card-title">{{ isRegister ? '注册账号' : '欢迎回来' }}</h1>
        <p class="card-subtitle">{{ isRegister ? '创建你的账号开始使用' : '登录以继续使用 ChangZhou' }}</p>
      </div>

      <form class="login-form" @submit.prevent="handleSubmit">
        <div class="form-group">
          <label class="form-label">用户名</label>
          <input
            v-model="form.username"
            type="text"
            class="form-input"
            placeholder="请输入用户名"
            autocomplete="username"
          />
        </div>

        <div class="form-group">
          <label class="form-label">密码</label>
          <input
            v-model="form.password"
            type="password"
            class="form-input"
            placeholder="请输入密码"
            autocomplete="current-password"
          />
        </div>

        <button type="submit" class="submit-btn" :disabled="loading">
          <span v-if="!loading">{{ isRegister ? '注册' : '登录' }}</span>
          <span v-else class="loading-spinner"></span>
        </button>

        <div class="switch-mode">
          <span>{{ isRegister ? '已有账号？' : '没有账号？' }}</span>
          <a href="javascript:void(0)" @click="isRegister = !isRegister">
            {{ isRegister ? '去登录' : '去注册' }}
          </a>
        </div>
      </form>

      <div class="login-tip">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
        </svg>
        <span>默认账号: admin / 123456</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'
import { setToken, setUser } from '../utils/auth'

const emit = defineEmits(['login-success'])

const isRegister = ref(false)
const loading = ref(false)
const form = reactive({
  username: '',
  password: ''
})

async function handleSubmit () {
  if (!form.username.trim()) {
    ElMessage.warning('请输入用户名')
    return
  }
  if (!form.password.trim()) {
    ElMessage.warning('请输入密码')
    return
  }

  loading.value = true
  try {
    const url = isRegister.value ? '/api/auth/register' : '/api/auth/login'
    const { data } = await axios.post(url, {
      username: form.username.trim(),
      password: form.password.trim()
    })

    if (data.code === 200) {
      setToken(data.data.token)
      setUser({
        userId: data.data.userId,
        username: data.data.username,
        nickname: data.data.nickname,
        balance: data.data.balance || 0,
        vipLevel: data.data.vipLevel || 0,
        vipExpireTime: data.data.vipExpireTime || null
      })
      ElMessage.success(data.message || (isRegister.value ? '注册成功' : '登录成功'))
      emit('login-success', data.data)
    } else {
      ElMessage.error(data.message || '操作失败')
    }
  } catch (e) {
    ElMessage.error('网络异常，请稍后重试')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-base);
  overflow: hidden;
}

/* 流动背景 */
.bg-flows {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}
.bg-wave {
  position: absolute;
  bottom: -20%;
  left: -10%;
  width: 130%;
  height: 70%;
  border-radius: 50% 50% 0 0 / 100% 100% 0 0;
  opacity: 0.4;
}
.wave-1 {
  background: linear-gradient(180deg, rgba(139, 181, 117, 0.15) 0%, transparent 100%);
  animation: waveMove1 15s ease-in-out infinite;
}
.wave-2 {
  background: linear-gradient(180deg, rgba(200, 220, 190, 0.1) 0%, transparent 100%);
  bottom: -30%;
  animation: waveMove2 20s ease-in-out infinite;
  animation-delay: -5s;
}
@keyframes waveMove1 {
  0%, 100% { transform: translateX(0) scaleY(1); }
  50% { transform: translateX(30px) scaleY(1.08); }
}
@keyframes waveMove2 {
  0%, 100% { transform: translateX(0) scaleY(1); }
  50% { transform: translateX(-40px) scaleY(1.05); }
}
.bg-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.3;
}
.orb-1 {
  width: 320px; height: 320px;
  background: radial-gradient(circle, rgba(139, 181, 117, 0.5) 0%, transparent 70%);
  top: 10%; left: 10%;
  animation: orbMove1 12s ease-in-out infinite;
}
.orb-2 {
  width: 260px; height: 260px;
  background: radial-gradient(circle, rgba(200, 220, 190, 0.4) 0%, transparent 70%);
  bottom: 15%; right: 12%;
  animation: orbMove2 14s ease-in-out infinite;
  animation-delay: -4s;
}
@keyframes orbMove1 {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(40px, 30px); }
}
@keyframes orbMove2 {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(-30px, -20px); }
}

/* 登录卡片 */
.login-card {
  position: relative;
  z-index: 10;
  width: 400px;
  max-width: calc(100vw - 40px);
  padding: 44px 40px 36px;
  background: var(--bg-overlay);
  backdrop-filter: blur(30px);
  -webkit-backdrop-filter: blur(30px);
  border-radius: 20px;
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-dialog);
}

.card-header {
  text-align: center;
  margin-bottom: 32px;
}
.logo-icon {
  width: 56px;
  height: 56px;
  margin: 0 auto 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-on-accent);
  background: linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%);
  border-radius: 16px;
  box-shadow: 0 8px 20px var(--accent-bg);
}
.card-title {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 6px;
  letter-spacing: 0.3px;
}
.card-subtitle {
  font-size: 13px;
  color: var(--text-muted);
  margin: 0;
}

/* 表单 */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.form-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  letter-spacing: 0.3px;
}
.form-input {
  height: 44px;
  padding: 0 16px;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  color: var(--text-primary);
  font-size: 14px;
  font-family: inherit;
  outline: none;
  transition: all 0.25s;
  box-sizing: border-box;
}
.form-input::placeholder {
  color: var(--text-placeholder);
}
.form-input:focus {
  background: var(--bg-input-hover);
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-bg-hover);
}

/* 提交按钮 */
.submit-btn {
  height: 44px;
  margin-top: 8px;
  background: linear-gradient(180deg, var(--accent) 0%, var(--accent-dark) 100%);
  border: none;
  border-radius: 10px;
  color: var(--text-on-accent);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  font-family: inherit;
  display: flex;
  align-items: center;
  justify-content: center;
}
.submit-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px var(--accent-bg);
}
.submit-btn:active:not(:disabled) {
  transform: translateY(0);
}
.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 加载动画 */
.loading-spinner {
  width: 18px;
  height: 18px;
  border: 2px solid var(--accent-bg);
  border-top-color: var(--text-on-accent);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 切换登录/注册 */
.switch-mode {
  text-align: center;
  margin-top: 4px;
  font-size: 13px;
  color: var(--text-placeholder);
}
.switch-mode a {
  color: var(--accent);
  text-decoration: none;
  font-weight: 500;
  margin-left: 4px;
  transition: color 0.2s;
}
.switch-mode a:hover {
  color: var(--accent-light);
}

/* 提示 */
.login-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px solid var(--border-lighter);
  font-size: 12px;
  color: var(--text-placeholder);
}
</style>
