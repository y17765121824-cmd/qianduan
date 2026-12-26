/**
 * 应用共享常量 — 分类、文件类型、VIP 等
 */

// 资源分类
export const CATEGORIES = [
  { value: '',          label: '全部',      icon: '' },
  { value: 'avatar',    label: '头像',      icon: '' },
  { value: 'wallpaper', label: '壁纸',      icon: '' },
  { value: '4k',        label: '4K',        icon: '' },
  { value: 'anime',     label: '动漫',      icon: '' },
  { value: 'video',     label: 'VIP专区',   icon: '', vip: true }
]

// 视频文件扩展名
export const VIDEO_EXTS = ['mp4', 'webm', 'ogg', 'ogv', 'avi', 'mov', 'mkv']

// 分类中文名映射
export const CATEGORY_LABEL_MAP = {
  avatar: '头像',
  wallpaper: '壁纸',
  '4k': '4K',
  anime: '动漫',
  video: '视频'
}

// Hero 区域描述文案
export const HERO_DESCS = {
  '': '探索精选图片与视频资源',
  'avatar': '独特的头像，彰显个性',
  'wallpaper': '精美壁纸，装点你的桌面',
  '4k': '极致 4K 超清视觉体验',
  'anime': '二次元的奇幻世界',
  'video': '动态影像，精彩不停'
}

// VIP 套餐默认选中等级
export const DEFAULT_VIP_PLAN_LEVEL = 1

// 排序选项
export const SORT_OPTIONS = [
  { value: 'newest', label: '最新上传' },
  { value: 'hot',    label: '浏览最多' },
  { value: 'size',   label: '文件最大' }
]

// 充值快捷金额
export const RECHARGE_AMOUNTS = [10, 30, 50, 100, 200, 500]

// AI 生图模型
export const AI_MODELS = [
  { value: 'gpt-image-2', label: 'GPT Image 2', desc: '旗舰模型，语义理解强，文字渲染精准' },
  { value: 'gemini-3.1-flash-image-preview', label: 'Nano Banana 2', desc: '高速模型，4K输出，性价比高' },
  { value: 'grok-video-3', label: 'Grok Video 3', desc: '首帧参考图视频生成，720P 6~10秒' }
]

// 视频模型参数
export const VIDEO_ASPECT_RATIOS = [
  { value: '9:16', label: '竖版 9:16' },
  { value: '16:9', label: '横版 16:9' },
  { value: '1:1', label: '正方形 1:1' },
  { value: '3:2', label: '横版 3:2' },
  { value: '2:3', label: '竖版 2:3' }
]

export const VIDEO_DURATIONS = [
  { value: '6', label: '6 秒' },
  { value: '10', label: '10 秒' }
]

// GPT Image 2 尺寸
export const AI_GPT_SIZES = [
  { value: 'auto', label: '自动（推荐）' },
  { value: '1024x1024', label: '正方形 1:1 (1024)' },
  { value: '1920x1088', label: '横版 16:9 (1920)' },
  { value: '1088x1920', label: '竖版 9:16 (1088)' },
  { value: '1536x1024', label: '横版 3:2 (1536)' },
  { value: '1024x1536', label: '竖版 2:3 (1024)' },
  { value: '1280x960', label: '横版 4:3 (1280)' },
  { value: '960x1280', label: '竖版 3:4 (960)' },
  { value: '2304x3456', label: '4K 竖版 2:3' },
  { value: '3456x2304', label: '4K 横版 3:2' },
  { value: '3840x2160', label: '4K 横版 16:9' },
  { value: '2160x3840', label: '4K 竖版 9:16' }
]

// GPT Image 2 质量
export const AI_GPT_QUALITIES = [
  { value: 'auto', label: '自动（推荐）' },
  { value: 'high', label: '高 — 细节最丰富' },
  { value: 'medium', label: '中 — 速度画质平衡' },
  { value: 'low', label: '低 — 快速预览' }
]

// Nano Banana 2 图片比例
export const AI_ASPECT_RATIOS = [
  { value: '1:1', label: '正方形 1:1' },
  { value: '16:9', label: '横版 16:9' },
  { value: '9:16', label: '竖版 9:16' },
  { value: '4:3', label: '横版 4:3' },
  { value: '3:4', label: '竖版 3:4' },
  { value: '3:2', label: '横版 3:2' },
  { value: '2:3', label: '竖版 2:3' },
  { value: '21:9', label: '超宽 21:9' }
]

// Nano Banana 2 分辨率
export const AI_IMAGE_SIZES = [
  { value: '1K', label: '1K — 快速预览' },
  { value: '2K', label: '2K — 高清平衡（推荐）' },
  { value: '4K', label: '4K — 极致清晰' }
]

// 参考图上传限制
export const AI_REF_MAX_COUNT = 14
export const AI_REF_MAX_SIZE_MB = 10

// 标签列表（预置热门标签）
export const TAG_CLOUD = [
  '风景', '建筑', '自然', '城市', '抽象', '极简', '复古', '赛博朋克',
  '星空', '海洋', '森林', '日落', '樱花', '几何', '线条', '水彩',
  '手绘', '像素', '二次元', '游戏', '音乐', '咖啡', '旅行', '科技'
]
