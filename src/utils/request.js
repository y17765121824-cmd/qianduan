import axios from 'axios'
import { ElMessage } from 'element-plus'
import { getToken, logout } from './auth'

const api = axios.create({
  baseURL: '',
  timeout: 60000
})

// 请求拦截器：自动加上 Authorization 头
api.interceptors.request.use(config => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截器：处理 401 未登录
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response && error.response.status === 401) {
      const msg = error.response.data?.message || '请先登录'
      ElMessage.warning(msg)
      logout()
      window.dispatchEvent(new CustomEvent('auth:logout'))
    }
    return Promise.reject(error)
  }
)

export default api
