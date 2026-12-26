<template>
  <div class="ai-root">
    <!-- 顶部导航栏 -->
    <nav class="ai-topnav">
      <div class="nav-left">
        <button class="back-btn" @click="goBack">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
          </svg>
          <span>返回壁纸</span>
        </button>
        <div class="nav-title">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
          AI 创作中心
        </div>
      </div>
      <div class="nav-right">
        <button class="theme-toggle" :title="isDark ? '切换到浅色' : '切换到深色'" @click="handleToggleTheme">
          <svg v-if="isDark" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
          </svg>
          <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
          </svg>
        </button>
      </div>
    </nav>

    <div class="ai-layout">
      <!-- 左侧窄边栏：模型选择 + 历史记录 -->
      <aside class="ai-sidebar">
        <!-- 模型图标 -->
        <div class="model-icons">
          <div
            v-for="model in AI_MODELS"
            :key="model.value"
            class="model-icon"
            :class="{ active: selectedModel === model.value }"
            @click="switchModel(model.value)"
          >
            <span class="model-emoji">{{ modelIcons[model.value] }}</span>
            <span class="model-name">{{ model.label }}</span>
          </div>
        </div>

        <!-- 我的创作：当前模型的历史对话（下拉折叠） -->
        <div class="history-section">
          <div class="history-header" @click="historyExpanded = !historyExpanded">
            <span class="history-label">我的创作</span>
            <div class="history-header-right">
              <span class="history-count" v-if="currentModelSessions.length > 0">{{ currentModelSessions.length }}</span>
              <button class="new-chat-btn" :disabled="generating" @click.stop="createNewSession" title="新对话">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
              </button>
              <svg class="collapse-arrow" :class="{ expanded: historyExpanded }" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </div>
          </div>

          <div class="history-list" v-show="historyExpanded" v-loading="sessionsLoading">
            <div
              v-for="session in currentModelSessions"
              :key="session.id"
              class="history-item"
              :class="{ active: sessionId === session.id }"
              @click="selectSession(session)"
            >
              <div class="history-content">
                <div class="history-title">{{ session.lastMessagePreview || '新创作' }}</div>
                <div class="history-time">{{ formatTime(session.updateTime) }}</div>
              </div>
              <button class="history-delete" @click.stop="deleteSession(session.id)">
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <!-- 空状态 -->
            <div v-if="!sessionsLoading && currentModelSessions.length === 0" class="history-empty">
              <p>还没有创作</p>
              <p class="empty-hint">点击「+」开始</p>
            </div>
          </div>
        </div>
      </aside>

      <!-- 右侧主内容区 -->
      <main class="ai-main">
        <!-- 聊天消息流展示区 -->
        <div class="result-area" ref="resultAreaRef">
          <!-- 空状态：还没有会话 -->
          <div v-if="!sessionId" class="result-empty">
            <div class="empty-icon">
              <svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
                <polygon v-if="isVideoModel" points="12 2 22 9.27 18.18 21.02 5.82 21.02 2 9.27"/>
                <polygon v-else points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
            </div>
            <h3>{{ isVideoModel ? '开始创作视频' : '开始创作图片' }}</h3>
            <p>点击左侧「+」新建对话，或选择历史对话继续创作</p>
          </div>

          <!-- 有会话：显示完整消息流 -->
          <template v-else>
            <!-- 会话内无消息 -->
            <div v-if="messages.length === 0 && !generating" class="result-empty">
              <div class="empty-icon">
                <svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
                  <polygon v-if="isVideoModel" points="12 2 22 9.27 18.18 21.02 5.82 21.02 2 9.27"/>
                  <polygon v-else points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
              </div>
              <h3>在下方输入描述，开始创作</h3>
            </div>

            <!-- 消息列表 -->
            <div v-for="(msg, idx) in messages" :key="idx" class="chat-msg" :class="msg.role === 'user' ? 'msg-user' : 'msg-ai'">
              <!-- 用户消息 -->
              <div v-if="msg.role === 'user'" class="user-msg">
                <div class="user-avatar">👤</div>
                <div class="user-bubble">{{ msg.content }}</div>
              </div>

              <!-- AI 消息 -->
              <div v-else class="ai-msg">
                <div class="ai-avatar">🤖</div>
                <div class="ai-body">
                  <!-- 错误 -->
                  <div v-if="msg.error" class="ai-error-inline">
                    <span>{{ msg.error }}</span>
                    <button class="retry-btn" @click="retryMessage(idx)">重试</button>
                  </div>

                  <!-- 图片/视频结果 -->
                  <template v-else-if="msg.imageInfo">
                    <template v-if="isVideoResult(msg.imageInfo)">
                      <div class="msg-result-video">
                        <video :src="getFullImageUrl(msg.imageInfo.imagePath)" controls preload="metadata" />
                      </div>
                    </template>
                    <template v-else>
                      <div class="msg-result-img" :class="{ 'ref-active': isRefAdded(msg.imageInfo) }" @click="addRefFromResult(msg.imageInfo)">
                        <img :src="getFullImageUrl(msg.imageInfo.imagePath)" :alt="msg.imageInfo.imageName" />
                        <div v-if="isRefAdded(msg.imageInfo)" class="ref-badge">✓ 已引用</div>
                      </div>
                    </template>

                    <!-- 每条结果的操作按钮 -->
                    <div class="msg-actions">
                      <button class="msg-action-btn" @click="regenerateFrom(msg.content)">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
                        </svg>
                        重新生成
                      </button>
                      <button class="msg-action-btn danger" @click="deleteMessageResult(idx)">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                        删除
                      </button>
                      <button class="msg-action-btn ref" @click="addRefFromResult(msg.imageInfo)" :disabled="isRefAdded(msg.imageInfo) || pendingImages.length >= MAX_REF_IMAGES">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                        </svg>
                        {{ isRefAdded(msg.imageInfo) ? '已引用' : '引用此图' }}
                      </button>
                      <button class="msg-action-btn save" @click="openSaveDialog(msg.imageInfo, idx)" :disabled="savedIds.has(msg.imageInfo.id)">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                        </svg>
                        {{ savedIds.has(msg.imageInfo.id) ? '已入库' : '存入分类' }}
                      </button>
                    </div>
                  </template>
                </div>
              </div>
            </div>

            <!-- 生成中 -->
            <div v-if="generating" class="result-loading">
              <div class="loading-spinner"></div>
              <p>{{ isVideoModel ? 'AI 正在生成视频...' : 'AI 正在生成中...' }}</p>
            </div>
          </template>
        </div>

        <!-- 底部输入面板 -->
        <div class="input-panel">
          <!-- 参数设置栏 -->
          <div class="params-bar">
            <template v-if="isNanoBanana">
              <el-select v-model="aspectRatio" size="small" :disabled="generating" placeholder="图片比例">
                <el-option v-for="r in AI_ASPECT_RATIOS" :key="r.value" :label="r.label" :value="r.value" />
              </el-select>
              <el-select v-model="imageSize" size="small" :disabled="generating" placeholder="图片质量">
                <el-option v-for="s in AI_IMAGE_SIZES" :key="s.value" :label="s.label" :value="s.value" />
              </el-select>
            </template>
            <template v-if="isGptImage">
              <el-select v-model="gptSize" size="small" :disabled="generating" placeholder="图片尺寸">
                <el-option v-for="s in AI_GPT_SIZES" :key="s.value" :label="s.label" :value="s.value" />
              </el-select>
              <el-select v-model="gptQuality" size="small" :disabled="generating" placeholder="图片质量">
                <el-option v-for="q in AI_GPT_QUALITIES" :key="q.value" :label="q.label" :value="q.value" />
              </el-select>
            </template>
            <template v-if="isVideoModel">
              <el-select v-model="aspectRatio" size="small" :disabled="generating" placeholder="视频比例">
                <el-option v-for="r in VIDEO_ASPECT_RATIOS" :key="r.value" :label="r.label" :value="r.value" />
              </el-select>
              <el-select v-model="videoDuration" size="small" :disabled="generating" placeholder="视频时长">
                <el-option v-for="d in VIDEO_DURATIONS" :key="d.value" :label="d.label" :value="d.value" />
              </el-select>
            </template>
            <el-select v-model="imageCategory" size="small" :disabled="generating" placeholder="保存分类">
              <el-option v-for="c in generationCategories" :key="c.value" :label="'保存到: ' + c.label" :value="c.value" />
            </el-select>
          </div>

          <!-- 参考图预览区 -->
          <div v-if="pendingImages.length > 0" class="refs-bar">
            <div class="refs-label">参考图 ({{ pendingImages.length }}/{{ MAX_REF_IMAGES }})</div>
            <div
              class="refs-list"
              :class="{ 'drag-over': dragOverIdx !== null }"
              @dragover.prevent="onRefsDragOver($event)"
              @drop.prevent="onRefsDrop($event)"
            >
              <div
                v-for="(img, i) in pendingImages"
                :key="i"
                class="ref-item"
                draggable="true"
                :data-index="i"
                @dragstart="onRefsDragStart($event, i)"
                @dragover.prevent="onRefsDragOverItem($event, i)"
                @dragleave="onRefsDragLeave($event)"
                @drop.prevent="onRefsDropItem($event, i)"
              >
                <img :src="img.dataUrl" :alt="img.name" />
                <button class="ref-remove" @click="removePendingImage(i)">
                  <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- 输入框区域 -->
          <div class="input-wrapper">
            <div class="input-tools">
              <input ref="imageInputRef" type="file" accept="image/*" multiple hidden @change="handleImageSelect" />
              <button class="tool-btn" :disabled="generating" @click="triggerUpload" title="上传参考图">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
                </svg>
              </button>
            </div>
            <el-input
              v-model="inputText"
              type="textarea"
              :rows="2"
              :placeholder="isVideoModel ? '描述视频动作、场景及氛围...' : '描述你想要的图片...'"
              :disabled="generating"
              @keyup.enter.exact.ctrl="handleSend"
            />
            <!-- 负面提示词 -->
            <div v-if="!isVideoModel" class="neg-prompt-area">
              <span class="neg-label">负面提示（可选）</span>
              <el-input
                v-model="negativePrompt"
                size="small"
                placeholder="如：blurry, low quality, watermark..."
                :disabled="generating"
                clearable
              />
            </div>
            <button class="send-btn" :disabled="!canSend" @click="handleSend">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            </button>
          </div>
        </div>
      </main>
    </div>

    <!-- 作品预览弹窗 -->
    <el-dialog v-model="previewVisible" :title="previewItem?.imageName" width="900px" @closed="previewItem = null">
      <div class="preview-content">
        <video v-if="isVideo(previewItem?.imagePath)" :src="getFullImageUrl(previewItem.imagePath)" controls autoplay playsinline class="preview-media" />
        <img v-else :src="getFullImageUrl(previewItem?.imagePath)" :alt="previewItem?.imageName" class="preview-media" />
        <div class="preview-info">
          <div class="info-row"><span class="label">名称</span><span class="value">{{ previewItem?.imageName }}</span></div>
          <div class="info-row"><span class="label">分类</span><span class="value">{{ getCategoryLabel(previewItem?.imageCategory) }}</span></div>
          <div class="info-row"><span class="label">大小</span><span class="value">{{ formatSize(previewItem?.fileSize) }}</span></div>
          <div class="info-row"><span class="label">浏览</span><span class="value">{{ previewItem?.viewCount }}</span></div>
          <div class="info-row"><span class="label">上传时间</span><span class="value">{{ formatTime(previewItem?.uploadTime) }}</span></div>
          <button class="download-btn" @click.stop="handleDownload(previewItem)">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            下载
          </button>
        </div>
      </div>
    </el-dialog>

    <!-- 存入分类对话框 -->
    <el-dialog v-model="saveDialogVisible" title="存入分类" width="420px" @closed="resetSaveForm">
      <div class="save-dialog-body">
        <div class="save-preview">
          <img v-if="saveTarget && !isVideoResult(saveTarget)" :src="getFullImageUrl(saveTarget.imagePath)" :alt="saveTarget.imageName" />
          <video v-else-if="saveTarget && isVideoResult(saveTarget)" :src="getFullImageUrl(saveTarget.imagePath)" muted preload="metadata" />
          <p class="save-filename">{{ saveTarget?.imageName || '' }}</p>
        </div>
        <div class="save-form">
          <div class="form-item">
            <label>图片名称</label>
            <el-input v-model="saveImageName" placeholder="请输入图片名称（可选）" maxlength="50" show-word-limit />
          </div>
          <div class="form-item">
            <label>保存分类</label>
            <el-select v-model="saveCategory" placeholder="请选择分类" style="width: 100%">
              <el-option v-for="c in generationCategories" :key="c.value" :label="c.label" :value="c.value" />
            </el-select>
          </div>
        </div>
      </div>
      <template #footer>
        <button class="dialog-cancel" @click="saveDialogVisible = false">取消</button>
        <button class="dialog-confirm" :disabled="!saveCategory" @click="confirmSave">确认存入</button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '../utils/request'
import { CATEGORIES, AI_MODELS, AI_GPT_SIZES, AI_GPT_QUALITIES, AI_ASPECT_RATIOS, AI_IMAGE_SIZES, AI_REF_MAX_COUNT, AI_REF_MAX_SIZE_MB, VIDEO_ASPECT_RATIOS, VIDEO_DURATIONS } from '../utils/constants'
import { getCategoryLabel, isVideo, formatSize, formatTime } from '../utils/helpers'
import { getTheme, toggleTheme, THEMES } from '../utils/theme'

const emit = defineEmits(['need-login', 'back', 'save-success'])

// 主题
const isDark = ref(getTheme() === THEMES.DARK)
function handleToggleTheme () {
  const next = toggleTheme()
  isDark.value = next === THEMES.DARK
}

// 返回壁纸首页
function goBack () {
  emit('back')
}

// ── 常量 ──
const MAX_REF_IMAGES = AI_REF_MAX_COUNT
const MAX_REF_SIZE_MB = AI_REF_MAX_SIZE_MB

// 模型图标
const modelIcons = {
  'gpt-image-2': '🎨',
  'gemini-3.1-flash-image-preview': '⚡',
  'grok-video-3': '🎬'
}

// ── 状态 ──
const selectedModel = ref(AI_MODELS[0].value)
const aspectRatio = ref('16:9')
const imageSize = ref('2K')
const gptSize = ref('auto')
const gptQuality = ref('auto')
const videoDuration = ref('6')
const imageCategory = ref('wallpaper')
const generationCategories = computed(() => CATEGORIES.filter(c => c.value !== '' && c.value !== 'video'))

const isNanoBanana = computed(() => selectedModel.value === 'gemini-3.1-flash-image-preview')
const isGptImage = computed(() => selectedModel.value === 'gpt-image-2')
const isVideoModel = computed(() => selectedModel.value === 'grok-video-3')

// 输入和生成状态
const inputText = ref('')
const negativePrompt = ref('')
const generating = ref(false)
const pendingImages = ref([])
const imageInputRef = ref(null)
const savedIds = ref(new Set())
const resultAreaRef = ref(null)

// 参考图拖拽排序
const dragIdx = ref(null)
const dragOverIdx = ref(null)

// 存入分类对话框
const saveDialogVisible = ref(false)
const saveTarget = ref(null)
const saveIdx = ref(undefined)
const saveImageName = ref('')
const saveCategory = ref('')

const canSend = computed(() => inputText.value.trim() && !generating.value)

function scrollToBottom () {
  nextTick(() => {
    const el = resultAreaRef.value
    if (el) el.scrollTop = el.scrollHeight
  })
}

// ── 会话管理 ──
const sessionId = ref(null)
const sessions = ref([])
const sessionsLoading = ref(false)
const messages = ref([])
const messagesLoading = ref(false)
const historyExpanded = ref(true)

// 当前模型的会话（按 selectedModel 过滤）
const currentModelSessions = computed(() =>
  sessions.value.filter(s => s.model === selectedModel.value)
)

// ── 图片路径 ──
const BASE_URL = import.meta.env.VITE_API_BASE_URL || ''
function getFullImageUrl (path) {
  if (!path) return ''
  if (path.startsWith('data:') || path.startsWith('http://') || path.startsWith('https://')) return path
  return BASE_URL + path
}

// ── 切换模型 ──
function switchModel (model) {
  if (generating.value) {
    ElMessage.warning('请等待当前生成完成')
    return
  }
  selectedModel.value = model
  // 清空消息与会话
  sessionId.value = null
  messages.value = []
}

// ── 会话操作 ──

async function loadSessions () {
  sessionsLoading.value = true
  try {
    const { data } = await api.get('/api/chat/sessions')
    if (data.code === 200 && data.data) {
      sessions.value = data.data
    }
  } catch (e) { /* 静默 */ } finally {
    sessionsLoading.value = false
  }
}

async function createNewSession () {
  try {
    const { data } = await api.post('/api/chat/sessions', {
      model: selectedModel.value,
      imageCategory: imageCategory.value
    })
    if (data.code === 200 && data.data) {
      await loadSessions()
      // 切换到新创建的会话
      selectSession({ id: data.data.sessionId, model: selectedModel.value, imageCategory: imageCategory.value })
    }
  } catch (e) {
    ElMessage.error('创建会话失败')
  }
}

function selectSession (session) {
  if (generating.value) {
    ElMessage.warning('请等待当前生成完成')
    return
  }
  // 确保模型与会话一致
  selectedModel.value = session.model || selectedModel.value
  sessionId.value = session.id
  imageCategory.value = session.imageCategory || imageCategory.value
  // 清空消息，加载会话历史
  messages.value = []
  loadMessages(session.id)
}

async function loadMessages (sid) {
  messagesLoading.value = true
  try {
    const { data } = await api.get(`/api/chat/sessions/${sid}/messages`)
    if (data.code === 200 && data.data) {
      messages.value = data.data.map(m => ({
        role: m.role,
        content: m.content || '',
        imageInfo: parseIfJson(m.imageInfoJson),
        error: m.error || ''
      }))
      // 只有图片不在 /ai/ 路径下（即已存入）才标记为已入库
      messages.value.forEach(m => {
        if (m.imageInfo && m.imageInfo.id && !m.imageInfo.imagePath?.startsWith('/ai/')) {
          savedIds.value.add(m.imageInfo.id)
        }
      })
    }
  } catch (e) { /* 静默 */ } finally {
    messagesLoading.value = false
  }
}

function parseIfJson (str) {
  if (!str) return null
  try { return JSON.parse(str) } catch (e) { return null }
}

async function deleteSession (sid) {
  try {
    await ElMessageBox.confirm('确定删除这条对话吗？', '删除确认', { type: 'warning' })
    await api.delete(`/api/chat/sessions/${sid}`)
    if (sessionId.value === sid) {
      sessionId.value = null
      messages.value = []
    }
    await loadSessions()
  } catch (e) { /* 取消 */ }
}

async function clearAllSessions () {
  if (generating.value) return
  try {
    await ElMessageBox.confirm('确定清空所有对话吗？此操作不可恢复。', '清空确认', { type: 'warning' })
    await api.delete('/api/chat/sessions')
    sessionId.value = null
    messages.value = []
    await loadSessions()
  } catch (e) { /* 取消 */ }
}

// ── 生成操作 ──

// 轮询异步生成任务状态：每 3 秒查一次，最长等 11 分钟
async function pollGenerateTask (taskId) {
  const intervalMs = 3000
  const maxWaitMs = 11 * 60 * 1000
  const start = Date.now()

  while (Date.now() - start < maxWaitMs) {
    await new Promise(r => setTimeout(r, intervalMs))
    try {
      const { data } = await api.get(`/api/images/generate/status?taskId=${taskId}`, { timeout: 15 * 1000 })
      if (data.code !== 200) {
        return { status: 'FAILED', errorMessage: data.message || '查询任务状态失败' }
      }
      const s = data.data
      if (s.status === 'COMPLETED' || s.status === 'FAILED' || s.status === 'CANCELLED') {
        return { status: s.status, imageInfo: s.imageInfo || null, errorMessage: s.errorMessage || null }
      }
    } catch (e) {
      console.warn('轮询任务状态异常，将继续重试', e)
    }
  }
  return { status: 'FAILED', errorMessage: '生成超时，请稍后在“我的作品”中查看', timeout: true }
}

async function handleSend () {
  if (!canSend.value) return

  const text = inputText.value.trim()
  const refs = [...pendingImages.value]

  if (!sessionId.value) {
    await createNewSession()
    if (!sessionId.value) return
  }

  // 添加用户消息到历史
  messages.value.push({ role: 'user', content: text })
  inputText.value = ''
  // 不清空 pendingImages，参考图保留供多次生成使用
  scrollToBottom()

  generating.value = true

  try {
    const reqBody = {
      prompt: text,
      imageCategory: imageCategory.value,
      model: selectedModel.value
    }
    if (isNanoBanana.value) { reqBody.aspectRatio = aspectRatio.value; reqBody.imageSize = imageSize.value }
    if (isGptImage.value) { reqBody.size = gptSize.value; reqBody.quality = gptQuality.value }
    if (isVideoModel.value) { reqBody.aspectRatio = aspectRatio.value; reqBody.videoDuration = videoDuration.value }
    if (refs.length > 0) { reqBody.images = refs.map(r => r.dataUrl) }
    if (negativePrompt.value.trim()) { reqBody.negativePrompt = negativePrompt.value.trim() }

    const submitResp = await api.post('/api/images/generate', reqBody, { timeout: 30 * 1000 })
    if (submitResp.data.code !== 200 || !submitResp.data.data?.taskId) {
      const msg = submitResp.data.message || '提交生成任务失败'
      messages.value.push({ role: 'ai', content: text, error: msg })
      await saveMessageToMongo('ai', text, null, msg, null)
      return
    }
    const taskId = submitResp.data.data.taskId

    // 轮询异步生成任务状态（视频可能耗时 10 分钟）
    const result = await pollGenerateTask(taskId)

    if (result.status === 'COMPLETED' && result.imageInfo) {
      // 新生成的图片在 /ai/ 暂存区，不算已入库
      if (result.imageInfo.id && !result.imageInfo.imagePath?.startsWith('/ai/')) {
        savedIds.value.add(result.imageInfo.id)
      }
      // 添加 AI 消息到历史
      messages.value.push({ role: 'ai', content: text, imageInfo: result.imageInfo })
      // 保存到 MongoDB
      saveMessageToMongo('user', text, null, null, refs.length > 0 ? JSON.stringify(refs.map(r => ({ name: r.name, dataUrl: r.dataUrl }))) : '')
      saveMessageToMongo('ai', text, result.imageInfo, null, '')
      await loadSessions()
      // 不触发跳转，留在当前页继续对话
    } else {
      const msg = result.errorMessage || '生成失败'
      messages.value.push({ role: 'ai', content: text, error: msg })
      await saveMessageToMongo('ai', text, null, msg, null)
    }
  } catch (e) {
    const msg = e?.response?.data?.message || e?.message || '网络异常'
    messages.value.push({ role: 'ai', content: text, error: msg })
    await saveMessageToMongo('ai', text, null, msg, null)
  } finally {
    generating.value = false
    negativePrompt.value = ''
    scrollToBottom()
  }
}

async function saveMessageToMongo (role, content, imageInfo, error, imagesJson) {
  if (!sessionId.value) return
  try {
    await api.post(`/api/chat/sessions/${sessionId.value}/messages`, {
      role,
      content: content || '',
      imageInfoJson: imageInfo ? JSON.stringify(imageInfo) : '',
      error: error || '',
      imagesJson: imagesJson || ''
    })
  } catch (e) { /* 静默 */ }
}

// 用某条消息的 prompt 重新生成
function regenerateFrom (prompt) {
  inputText.value = prompt || ''
  handleSend()
}

// 重试某条失败的消息
function retryMessage (idx) {
  const msg = messages.value[idx]
  if (msg && msg.content) {
    inputText.value = msg.content
    handleSend()
  }
}

// 删除某条消息的生成结果
function deleteMessageResult (idx) {
  const msg = messages.value[idx]
  if (!msg || !msg.imageInfo) return
  api.delete(`/api/images/delete/${msg.imageInfo.id}`).then(() => {
    messages.value.splice(idx, 1)
    savedIds.value.delete(msg.imageInfo.id)
    ElMessage.success('已删除')
  }).catch(() => ElMessage.error('删除失败'))
}

// 打开存入分类对话框
function openSaveDialog (imageInfo, idx) {
  if (savedIds.value.has(imageInfo.id)) { ElMessage.info('已入库'); return }
  saveTarget.value = imageInfo
  saveIdx.value = idx
  saveImageName.value = ''
  saveCategory.value = ''
  saveDialogVisible.value = true
}

// 重置表单
function resetSaveForm () {
  saveTarget.value = null
  saveIdx.value = undefined
  saveImageName.value = ''
  saveCategory.value = ''
}

// 确认存入
async function confirmSave () {
  if (!saveCategory.value || !saveTarget.value) return
  const { id } = saveTarget.value
  const imageName = saveImageName.value.trim() || saveTarget.value.imageName
  try {
    const { data } = await api.post(`/api/images/save-to-library?id=${id}&imageCategory=${encodeURIComponent(saveCategory.value)}&imageName=${encodeURIComponent(imageName)}`)
    if (data.code === 200) {
      ElMessage.success('已存入 ' + (getCategoryLabel(saveCategory.value) || saveCategory.value))
      savedIds.value.add(id)
      // 更新对应消息的 imageInfo
      if (saveIdx.value !== undefined && messages.value[saveIdx.value]) {
        messages.value[saveIdx.value].imageInfo = data.data
      }
      saveDialogVisible.value = false
    } else {
      ElMessage.error(data.message || '存入失败')
    }
  } catch (e) {
    ElMessage.error('存入失败')
  }
}

/** 判断图片是否已在参考图中 */
function isRefAdded (imageInfo) {
  if (!imageInfo?.id) return false
  return pendingImages.value.some(img => img.sourceId === imageInfo.id)
}

/** 从生成结果引用图片到参考图区 */
function addRefFromResult (imageInfo) {
  if (isRefAdded(imageInfo)) {
    // 已从参考图中移除
    const idx = pendingImages.value.findIndex(img => img.sourceId === imageInfo.id)
    if (idx !== -1) pendingImages.value.splice(idx, 1)
    return
  }
  if (pendingImages.value.length >= MAX_REF_IMAGES) {
    ElMessage.warning(`最多 ${MAX_REF_IMAGES} 张参考图`)
    return
  }
  const path = getFullImageUrl(imageInfo.imagePath)
  pendingImages.value.push({
    name: imageInfo.imageName || '引用图片',
    dataUrl: path,
    sourceId: imageInfo.id
  })
  ElMessage.success('已添加到参考图')
}

function previewImage (url) {
  window.open(getFullImageUrl(url), '_blank')
}

/** 判断是否为视频结果 */
function isVideoResult (imageInfo) {
  if (!imageInfo || !imageInfo.imagePath) return false
  const ext = imageInfo.imagePath.substring(imageInfo.imagePath.lastIndexOf('.') + 1).toLowerCase()
  return ['mp4', 'webm', 'ogg', 'mov'].includes(ext)
}

// ── 参考图 ──

// 触发文件选择
function triggerUpload () {
  imageInputRef.value?.click()
}

function handleImageSelect (e) {
  const files = Array.from(e.target.files || [])
  if (pendingImages.value.length + files.length > MAX_REF_IMAGES) {
    ElMessage.warning(`最多 ${MAX_REF_IMAGES} 张参考图`)
    return
  }
  files.forEach(file => {
    if (file.size > MAX_REF_SIZE_MB * 1024 * 1024) {
      ElMessage.warning(`${file.name} 超过 ${MAX_REF_SIZE_MB}MB，已跳过`)
      return
    }
    const reader = new FileReader()
    reader.onload = () => pendingImages.value.push({ name: file.name, dataUrl: reader.result, file })
    reader.readAsDataURL(file)
  })
  e.target.value = ''
}

function removePendingImage (idx) { pendingImages.value.splice(idx, 1) }

// ── 参考图拖拽排序 ──
function onRefsDragStart (e, idx) {
  dragIdx.value = idx
  e.dataTransfer.effectAllowed = 'move'
  // 拖拽半秒后加透明类，让原位置留空
  setTimeout(() => {
    e.target.classList.add('ref-dragging')
  }, 0)
}
function onRefsDragOver (e) {
  dragOverIdx.value = null
}
function onRefsDragLeave (e) {
  if (!e.currentTarget.contains(e.relatedTarget)) {
    dragOverIdx.value = null
  }
}
function onRefsDragOverItem (e, idx) {
  dragOverIdx.value = idx
}
function onRefsDrop (e) {
  dragOverIdx.value = null
}
function onRefsDropItem (e, dropIdx) {
  e.preventDefault()
  const fromIdx = dragIdx.value
  if (fromIdx === null || fromIdx === dropIdx) {
    dragIdx.value = null
    dragOverIdx.value = null
    return
  }
  const list = [...pendingImages.value]
  const [moved] = list.splice(fromIdx, 1)
  list.splice(dropIdx, 0, moved)
  pendingImages.value = list
  dragIdx.value = null
  dragOverIdx.value = null
}

onMounted(async () => {
  await loadSessions()
})
</script>

<style scoped>
.ai-root {
  min-height: 100vh;
  background: var(--bg-base);
  color: var(--text-regular);
  display: flex;
  flex-direction: column;
}

/* ====== 顶部导航 ====== */
.ai-topnav {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 24px;
  background: var(--bg-overlay);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border-lighter);
}
.nav-left { display: flex; align-items: center; gap: 16px; }
.nav-right { display: flex; align-items: center; gap: 10px; }

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: transparent;
  color: var(--text-secondary);
  font-size: 13px;
  cursor: pointer;
  font-family: inherit;
  transition: all .2s;
}
.back-btn:hover { border-color: var(--accent); color: var(--accent); }

.nav-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  letter-spacing: 0.3px;
}

.theme-toggle {
  width: 36px; height: 36px;
  display: flex; align-items: center; justify-content: center;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: 50%;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
.theme-toggle:hover { background: var(--bg-input-hover); border-color: var(--accent); color: var(--accent); transform: rotate(15deg); }

/* ====== 布局 ====== */
.ai-layout {
  flex: 1;
  display: flex;
  overflow: hidden;
  min-height: 0;
}

/* ====== 左侧窄边栏 ====== */
.ai-sidebar {
  width: 180px;
  flex-shrink: 0;
  border-right: 1px solid var(--border-lighter);
  display: flex;
  flex-direction: column;
  background: var(--bg-elevated);
  overflow: hidden;
}

/* 模型图标 */
.model-icons {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 12px;
  border-bottom: 1px solid var(--border-lighter);
  flex-shrink: 0;
}
.model-icon {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 12px 8px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  cursor: pointer;
  transition: all .2s;
}
.model-icon:hover {
  border-color: var(--accent);
  background: var(--accent-bg-hover);
}
.model-icon.active {
  border-color: var(--accent);
  background: var(--accent-bg);
  box-shadow: 0 0 0 2px var(--accent-bg-hover);
}
.model-emoji {
  font-size: 24px;
}
.model-name {
  font-size: 11px;
  color: var(--text-secondary);
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

/* 历史记录 */
.history-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.history-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 12px 8px;
  border-bottom: 1px solid var(--border-lighter);
  flex-shrink: 0;
  cursor: pointer;
  user-select: none;
}
.history-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--text-muted);
  letter-spacing: 0.5px;
  text-transform: uppercase;
}
.history-header-right {
  display: flex;
  align-items: center;
  gap: 6px;
}
.history-count {
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 9px;
  background: var(--bg-input);
  font-size: 10px;
  font-weight: 600;
  color: var(--text-muted);
}
.collapse-arrow {
  color: var(--text-muted);
  transition: transform .2s;
  cursor: pointer;
}
.collapse-arrow.expanded {
  transform: rotate(180deg);
}
.new-chat-btn {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--accent);
  border-radius: 6px;
  background: var(--accent-bg);
  color: var(--accent);
  cursor: pointer;
  transition: all .2s;
  padding: 0;
}
.new-chat-btn:hover:not(:disabled) { background: var(--accent); color: var(--text-on-accent); }
.new-chat-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.history-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}
.history-list::-webkit-scrollbar { width: 4px; }
.history-list::-webkit-scrollbar-thumb { background: var(--border-color); border-radius: 2px; }

.history-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all .15s;
  border: 1px solid transparent;
  position: relative;
  margin-bottom: 4px;
}
.history-item:hover { background: var(--bg-hover); border-color: var(--border-lighter); }
.history-item.active { background: var(--accent-bg-hover); border-color: var(--accent); }
.history-content {
  flex: 1;
  min-width: 0;
}
.history-title {
  font-size: 12px;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 3px;
  font-weight: 500;
}
.history-item.active .history-title { color: var(--accent); }
.history-time {
  font-size: 10px;
  color: var(--text-muted);
}
.history-delete {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  opacity: 0;
  transition: all .15s;
  padding: 0;
}
.history-item:hover .history-delete { opacity: 1; }
.history-delete:hover { background: rgba(200,100,90,.15); color: var(--danger); }

.history-empty {
  text-align: center;
  padding: 30px 16px;
  color: var(--text-muted);
}
.history-empty p { font-size: 12px; margin: 0; }

/* ====== 主区域 ====== */
.ai-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

/* 聊天消息流展示区 */
.result-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: flex-start;
  padding: 24px;
  overflow-y: auto;
  gap: 20px;
}
.result-area::-webkit-scrollbar { width: 6px; }
.result-area::-webkit-scrollbar-thumb { background: var(--border-color); border-radius: 3px; }

/* 负面提示词区域 */
.neg-prompt-area {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 20px 0;
  border-top: 1px solid var(--border-lighter);
}
.neg-prompt-area .neg-label {
  font-size: 11px;
  color: var(--text-muted);
  white-space: nowrap;
  font-weight: 500;
  letter-spacing: 0.3px;
}
.neg-prompt-area :deep(.el-input) { flex: 1; }
.neg-prompt-area :deep(.el-input__inner) {
  background: var(--bg-input);
  border-color: var(--border-color);
  color: var(--text-primary);
  border-radius: 8px;
  font-size: 12px;
}
.neg-prompt-area :deep(.el-input__inner:focus) { border-color: var(--accent); }

/* 加载中 */
.result-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: var(--text-muted);
  padding: 60px 20px;
}
.loading-spinner {
  width: 48px;
  height: 48px;
  border: 3px solid var(--border-color);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* 消息流 */
.chat-msg {
  display: flex;
  gap: 10px;
  width: 100%;
}
.msg-user { justify-content: flex-end; }
.msg-ai { justify-content: flex-start; }

.user-msg {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  max-width: 70%;
}
.ai-msg {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  max-width: 80%;
  flex: 1;
}
.user-avatar, .ai-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
}
.user-bubble {
  padding: 10px 16px;
  border-radius: 14px 14px 4px 14px;
  background: var(--accent);
  color: var(--text-on-accent);
  font-size: 13px;
  line-height: 1.5;
  word-break: break-word;
}
.ai-body {
  flex: 1;
  min-width: 0;
}

/* AI 错误 */
.ai-error-inline {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 12px;
  background: rgba(200,100,90,.08);
  border: 1px solid rgba(200,100,90,.25);
  color: var(--danger);
  font-size: 13px;
}
.retry-btn {
  flex-shrink: 0;
  padding: 4px 12px;
  border: 1px solid var(--danger);
  border-radius: 6px;
  background: transparent;
  color: var(--danger);
  font-size: 12px;
  cursor: pointer;
  font-family: inherit;
  transition: all .2s;
}
.retry-btn:hover { background: rgba(200,100,90,.15); }

/* 消息内结果 */
.msg-result-img {
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  max-width: 100%;
  background: var(--bg-base);
  border: 1px solid var(--border-lighter);
  transition: transform .3s;
  position: relative;
}
.msg-result-img:hover { transform: scale(1.01); }
.msg-result-img img {
  width: 100%;
  height: auto;
  max-height: 320px;
  object-fit: contain;
  display: block;
}
.msg-result-video {
  border-radius: 12px;
  overflow: hidden;
  max-width: 100%;
  background: #0a0a0a;
  border: 1px solid var(--border-lighter);
}
.msg-result-video video {
  width: 100%;
  max-height: 360px;
  display: block;
}

/* 每条结果的操作按钮 */
.msg-actions {
  display: flex;
  gap: 8px;
  margin-top: 10px;
  flex-wrap: wrap;
}
.msg-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-input);
  color: var(--text-secondary);
  font-size: 12px;
  cursor: pointer;
  font-family: inherit;
  transition: all .2s;
}
.msg-action-btn:hover:not(:disabled) { border-color: var(--accent); color: var(--accent); background: var(--accent-bg-hover); }
.msg-action-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.msg-action-btn.danger:hover { border-color: var(--danger); color: var(--danger); background: rgba(200,100,90,.1); }
.msg-action-btn.save:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-bg); }
.msg-action-btn.ref { border-color: var(--accent); color: var(--accent); }
.msg-action-btn.ref:hover:not(:disabled) { background: var(--accent-bg); color: var(--accent); }
.msg-action-btn.ref:disabled { opacity: 0.5; cursor: not-allowed; }

/* 已引用的结果图 */
.msg-result-img.ref-active {
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-bg-hover);
  overflow: visible;
}
.ref-badge {
  position: absolute;
  bottom: 8px;
  right: 8px;
  padding: 3px 8px;
  background: var(--accent);
  color: var(--text-on-accent);
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  pointer-events: none;
}

/* 空状态 */
.result-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
  color: var(--text-muted);
  flex: 1;
}
.result-empty .empty-icon { color: var(--accent); margin-bottom: 20px; opacity: 0.6; }
.result-empty h3 { font-size: 20px; font-weight: 700; color: var(--text-primary); margin: 0 0 8px; }
.result-empty p { font-size: 14px; margin: 0; }

/* ====== 底部输入面板 ====== */
.input-panel {
  flex-shrink: 0;
  border-top: 1px solid var(--border-lighter);
  background: var(--bg-elevated);
}

/* 参数设置栏 */
.params-bar {
  display: flex;
  gap: 10px;
  padding: 10px 20px;
  border-bottom: 1px solid var(--border-lighter);
  flex-wrap: wrap;
}
.params-bar :deep(.el-select) { width: auto; min-width: 120px; }

/* 参考图预览区 */
.refs-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  border-bottom: 1px solid var(--border-lighter);
}
.refs-label {
  font-size: 12px;
  color: var(--text-muted);
  white-space: nowrap;
}
.refs-list {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.ref-item {
  position: relative;
  width: 48px;
  height: 48px;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid var(--border-color);
}
.ref-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.ref-remove {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: rgba(0,0,0,.7);
  border: none;
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  transition: all .2s;
}
.ref-remove:hover { background: var(--danger); }

/* 拖拽排序 */
.refs-list { cursor: grab; }
.refs-list.drag-over { cursor: grabbing; }
.ref-item {
  cursor: grab;
  transition: opacity .15s, transform .15s, box-shadow .15s;
  user-select: none;
}
.ref-item:active { cursor: grabbing; }
.ref-item.ref-dragging { opacity: 0.35; transform: scale(0.92); }
.ref-item.ref-drop-above { box-shadow: inset 0 2px 0 0 var(--accent); border-radius: 6px; }

/* 输入框区域 */
.input-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  padding: 16px 20px 20px;
}
.input-tools {
  display: flex;
  align-items: center;
}
.tool-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-input);
  color: var(--text-muted);
  cursor: pointer;
  transition: all .2s;
  flex-shrink: 0;
}
.tool-btn:hover:not(:disabled) { border-color: var(--accent); color: var(--accent); background: var(--accent-bg-hover); }
.tool-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.input-wrapper :deep(.el-textarea) {
  flex: 1;
}
.input-wrapper :deep(.el-textarea__inner) {
  background: var(--bg-input);
  border-color: var(--border-color);
  color: var(--text-primary);
  border-radius: 10px;
  resize: none;
}
.input-wrapper :deep(.el-textarea__inner:focus) {
  border-color: var(--accent);
}

.send-btn {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 10px;
  background: var(--accent);
  color: var(--text-on-accent);
  cursor: pointer;
  transition: all .2s;
  flex-shrink: 0;
}
.send-btn:hover:not(:disabled) { background: var(--accent-dark); transform: scale(1.05); }
.send-btn:disabled { opacity: 0.5; cursor: not-allowed; }

/* ====== 预览弹窗 ====== */
.preview-content { display: flex; gap: 20px; }
.preview-media { width: 100%; max-height: 60vh; object-fit: contain; border-radius: 12px; display: block; }
.preview-info { width: 220px; flex-shrink: 0; display: flex; flex-direction: column; gap: 8px; }
.info-row { display: flex; flex-direction: column; gap: 3px; }
.info-row .label { font-size: 11px; color: var(--text-muted); }
.info-row .value { font-size: 13px; color: var(--text-primary); }
.download-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 10px; border: 1px solid var(--accent); border-radius: 10px; background: var(--accent-bg); color: var(--accent); font-size: 13px; font-weight: 600; cursor: pointer; font-family: inherit; transition: all .2s; margin-top: 4px; }
.download-btn:hover { background: var(--accent); color: var(--text-on-accent); }

/* ====== 存入分类弹窗 ====== */
.save-dialog-body { display: flex; flex-direction: column; gap: 20px; }
.save-preview {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px;
  background: var(--bg-input);
  border-radius: 10px;
  border: 1px solid var(--border-lighter);
}
.save-preview img, .save-preview video {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
  flex-shrink: 0;
}
.save-preview p {
  margin: 0;
  font-size: 12px;
  color: var(--text-muted);
  word-break: break-all;
}
.save-form { display: flex; flex-direction: column; gap: 14px; }
.form-item { display: flex; flex-direction: column; gap: 6px; }
.form-item label { font-size: 12px; font-weight: 600; color: var(--text-muted); letter-spacing: 0.3px; }
.form-item :deep(.el-input__inner) { background: var(--bg-input); border-color: var(--border-color); color: var(--text-primary); border-radius: 8px; }
.form-item :deep(.el-input__inner:focus) { border-color: var(--accent); }
.form-item :deep(.el-select) { width: 100%; }
.dialog-cancel, .dialog-confirm {
  padding: 8px 20px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  font-family: inherit;
  transition: all .2s;
  border: 1px solid var(--border-color);
  background: transparent;
  color: var(--text-secondary);
}
.dialog-cancel:hover { border-color: var(--accent); color: var(--accent); }
.dialog-confirm {
  background: var(--accent);
  color: var(--text-on-accent);
  border-color: var(--accent);
  margin-left: 8px;
}
.dialog-confirm:hover:not(:disabled) { background: var(--accent-dark); }
.dialog-confirm:disabled { opacity: 0.5; cursor: not-allowed; }
</style>
