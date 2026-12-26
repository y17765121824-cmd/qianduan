/**
 * 主题状态管理：深色 / 浅色切换
 * 通过在 <html> 上设置 data-theme 属性，配合 CSS 变量实现
 */
const THEME_KEY = 'cz_wallpaper_theme'

export const THEMES = {
  DARK: 'dark',
  LIGHT: 'light'
}

/** 读取本地存储的主题（默认深色） */
export function getTheme () {
  return localStorage.getItem(THEME_KEY) || THEMES.DARK
}

/** 应用主题到 <html> 标签 */
export function applyTheme (theme) {
  const root = document.documentElement
  root.setAttribute('data-theme', theme)
  localStorage.setItem(THEME_KEY, theme)
}

/** 切换主题并返回新主题 */
export function toggleTheme () {
  const current = getTheme()
  const next = current === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK
  applyTheme(next)
  return next
}

/** 初始化主题（应用启动时调用一次） */
export function initTheme () {
  applyTheme(getTheme())
}
