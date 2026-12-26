import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import { Refresh, Upload } from '@element-plus/icons-vue'
import App from './App.vue'
import './styles/ios-theme.css'
import { initTheme } from './utils/theme'

// 初始化主题（必须在挂载前应用，避免闪烁）
initTheme()

const app = createApp(App)

// 注册 Element Plus
app.use(ElementPlus)

// 按需注册图标（只在模板中直接使用的全局图标）
app.component('Refresh', Refresh)
app.component('Upload', Upload)

app.mount('#app')
