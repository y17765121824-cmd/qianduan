<template>
  <Transition name="view-fade" mode="out-in">
    <Login v-if="!loggedIn" key="login" @login-success="handleLoginSuccess" />
    <WallpaperHome
      v-else-if="currentView === 'home'"
      ref="homeRef"
      key="home"
      @need-login="handleNeedLogin"
      @open-user-center="openUserCenter"
      @open-ai="openAiWorkspace"
    />
    <AiWorkspace
      v-else-if="currentView === 'ai'"
      key="ai"
      @back="backToHome"
      @save-success="handleAiSaveSuccess"
    />
    <UserCenter
      v-else
      key="user-center"
      @back="backToHome"
      @need-login="handleNeedLogin"
    />
  </Transition>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import Login from './views/Login.vue'
import WallpaperHome from './views/WallpaperHome.vue'
import AiWorkspace from './views/AiWorkspace.vue'
import UserCenter from './views/UserCenter.vue'
import { isLoggedIn, logout } from './utils/auth'

const loggedIn = ref(false)
const currentView = ref('home')
const homeRef = ref(null)
const aiSaveSuccess = ref(false)

function checkLogin () { loggedIn.value = isLoggedIn() }
function handleAuthLogout () { logout(); loggedIn.value = false; currentView.value = 'home' }
function handleLoginSuccess () { loggedIn.value = true; currentView.value = 'home' }
function handleNeedLogin () { loggedIn.value = false; currentView.value = 'home' }
function openUserCenter () { currentView.value = 'user-center' }
function openAiWorkspace () { currentView.value = 'ai' }
function handleAiSaveSuccess () {
  // 标记需要刷新首页图片列表，等切回首页后再执行
  aiSaveSuccess.value = true
  currentView.value = 'home'
}
function backToHome () { currentView.value = 'home' }

// 当切回首页时，如果 AI 存入分类成功过，则自动刷新图片列表
watch(() => currentView.value, (val) => {
  if (val === 'home' && aiSaveSuccess.value && homeRef.value) {
    aiSaveSuccess.value = false
    homeRef.value.loadImages()
  }
})

onMounted(() => { checkLogin(); window.addEventListener('auth:logout', handleAuthLogout) })
onUnmounted(() => { window.removeEventListener('auth:logout', handleAuthLogout) })
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body,
#app {
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

/* ====== 页面切换过渡动画 ====== */
.view-fade-enter-active,
.view-fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.view-fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.view-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
