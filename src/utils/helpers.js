/**
 * 通用工具函数 — 文件大小、视频检测、分类标签、时间格式化等
 */
import { VIDEO_EXTS, CATEGORIES, CATEGORY_LABEL_MAP } from './constants'

/** 格式化文件大小 */
export function formatSize (bytes) {
  if (!bytes) return '0 B'
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1024 / 1024).toFixed(2) + ' MB'
}

/** 根据路径判断是否为视频 */
export function isVideo (path) {
  if (!path) return false
  const ext = path.substring(path.lastIndexOf('.') + 1).toLowerCase()
  return VIDEO_EXTS.includes(ext)
}

/** 根据分类值获取中文标签 */
export function getCategoryLabel (value) {
  return CATEGORIES.find(c => c.value === value)?.label || CATEGORY_LABEL_MAP[value] || value || '-'
}

/** 格式化时间（替换 T 并截断） */
export function formatTime (t) {
  if (!t) return '-'
  return String(t).replace('T', ' ').substring(0, 19)
}

/** 防抖函数 */
export function debounce (fn, delay = 300) {
  let timer = null
  return function (...args) {
    clearTimeout(timer)
    timer = setTimeout(() => fn.apply(this, args), delay)
  }
}

/** 复制文本到剪贴板 */
export async function copyToClipboard (text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (e) {
    return false
  }
}

/** 触发浏览器下载 Blob */
export function triggerDownload (blob, fileName) {
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName || 'download'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  window.URL.revokeObjectURL(url)
}
