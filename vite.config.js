import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Vite 配置
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 3000,
    open: true,
    // 开发环境代理：把 /api 与静态资源路径代理到后端 9090，避免跨域
    proxy: {
      '/api': {
        target: 'http://localhost:9090',
        changeOrigin: true
      },
      '/upload': {
        target: 'http://localhost:9090',
        changeOrigin: true
      },
      '/avatar': {
        target: 'http://localhost:9090',
        changeOrigin: true
      },
      '/wallpaper': {
        target: 'http://localhost:9090',
        changeOrigin: true
      },
      '/4k': {
        target: 'http://localhost:9090',
        changeOrigin: true
      },
      '/anime': {
        target: 'http://localhost:9090',
        changeOrigin: true
      },
      '/video': {
        target: 'http://localhost:9090',
        changeOrigin: true
      },
      '/ai': {
        target: 'http://localhost:9090',
        changeOrigin: true
      }
    }
  }
})
