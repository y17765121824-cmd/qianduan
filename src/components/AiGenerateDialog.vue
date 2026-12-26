<template>
  <el-dialog
    v-model="visible"
    title="AI 壁纸生成"
    width="720px"
    :close-on-click-modal="!generating"
    :close-on-press-escape="!generating"
    @closed="handleClosed"
  >
    <div class="chat-root">
      <!-- 顶部设置栏 -->
      <div class="chat-settings">
        <div class="cs-row">
          <el-select v-model="selectedModel" size="small" :disabled="generating">
            <el-option v-for="m in AI_MODELS" :key="m.value" :label="m.label" :value="m.value" />
          </el-select>
          <template v-if="isNanoBanana">
            <el-select v-model="aspectRatio" size="small" :disabled="generating">
              <el-option v-for="r in AI_ASPECT_RATIOS" :key="r.value" :label="r.label" :value="r.value" />
            </el-select>
            <el-select v-model="imageSize" size="small" :disabled="generating">
              <el-option v-for="s in AI_IMAGE_SIZES" :key="s.value" :label="s.label" :value="s.value" />
            </el-select>
          </template>
          <template v-if="isGptImage">
            <el-select v-model="gptSize" size="small" :disabled="generating">
              <el-option v-for="s in AI_GPT_SIZES" :key="s.value" :label="s.label" :value="s.value" />
            </el-select>
            <el-select v-model="gptQuality" size="small" :disabled="generating">
              <el-option v-for="q in AI_GPT_QUALITIES" :key="q.value" :label="q.label" :value="q.value" />
            </el-select>
          </template>
          <el-select v-model="imageCategory" size="small" :disabled="generating">
            <el-option v-for="c in generationCategories" :key="c.value" :label="'保存到: ' + c.label" :value="c.value" />
          </el-select>
          <button v-if="messages.length > 0" class="cs-clear-btn" @click="clearAllMessages" :disabled="generating">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
            清空
          </button>
        </div>
      </div>

      <!-- 消息列表 -->
      <div ref="chatListRef" class="chat-list">
        <div v-if="messages.length === 0" class="chat-welcome">
          <div class="cw-icon">
            <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          </div>
          <p class="cw-title">描述你想要的图片</p>
          <p class="cw-desc">可以上传参考图，也可以用自然语言描述风格、色调、构图等细节</p>
        </div>

        <div v-for="(msg, idx) in messages" :key="idx" class="chat-msg" :class="'msg-' + msg.role">
          <button class="msg-delete" @click="deleteMessage(idx)" title="删除此消息">
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
          <template v-if="msg.role === 'user'">
            <div class="msg-bubble user-bubble">
              <div v-if="msg.images && msg.images.length > 0" class="msg-refs">
                <img v-for="(ref, ri) in msg.images" :key="ri" :src="ref.dataUrl" class="msg-ref-img" :alt="'参考图' + (ri + 1)" />
              </div>
              <div class="msg-text">{{ msg.content }}</div>
            </div>
          </template>
          <template v-else>
            <div class="msg-bubble ai-bubble">
              <div v-if="msg.loading" class="ai-loading-inline">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="ai-spin">
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
                </svg>
                <span>AI 正在生成中...</span>
              </div>
              <div v-else-if="msg.error" class="ai-error">
                <span>{{ msg.error }}</span>
                <button class="ai-retry-btn" @click="retryMessage(idx)">重试</button>
              </div>
              <template v-else-if="msg.imageInfo">
                <div class="ai-result-img" @click="previewImage(msg.imageInfo.imagePath)">
                  <img :src="getFullImageUrl(msg.imageInfo.imagePath)" :alt="msg.imageInfo.imageName" />
                </div>
                <div class="ai-result-name">{{ msg.imageInfo.imageName }}</div>
                <div class="ai-result-actions">
                  <button class="ara-btn ara-save" @click="saveToLibrary(msg.imageInfo)">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                    入库
                  </button>
                  <button class="ara-btn ara-retry" @click="retryMessage(idx)">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
                    </svg>
                    重新生成
                  </button>
                </div>
              </template>
            </div>
          </template>
        </div>
      </div>

      <!-- 参考图预览区 -->
      <div v-if="pendingImages.length > 0" class="chat-refs-bar">
        <div v-for="(img, i) in pendingImages" :key="i" class="crb-item">
          <img :src="img.dataUrl" :alt="img.name" />
          <button class="crb-remove" @click="removePendingImage(i)">
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- 输入区 -->
      <div class="chat-input-area">
        <input ref="imageInputRef" type="file" accept="image/*" multiple hidden @change="handleImageSelect" />
        <button class="cia-attach" :disabled="generating" @click="imageInputRef?.click()" title="上传参考图">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
          </svg>
        </button>
        <el-input v-model="inputText" placeholder="描述你想要的图片..." :disabled="generating" @keyup.enter.exact="handleSend" />
        <!-- 负面提示词（仅非视频模型显示） -->
        <div v-if="!isVideoModel" class="neg-prompt-area">
          <span class="neg-label">负面提示</span>
          <el-input
            v-model="negativePrompt"
            size="small"
            placeholder="如：blurry, low quality, watermark..."
            :disabled="generating"
            clearable
          />
        </div>
        <button class="cia-send" :disabled="!canSend" @click="handleSend">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '../utils/request'
import { CATEGORIES, AI_MODELS, AI_GPT_SIZES, AI_GPT_QUALITIES, AI_ASPECT_RATIOS, AI_IMAGE_SIZES, AI_REF_MAX_COUNT, AI_REF_MAX_SIZE_MB } from '../utils/constants'
import { getCategoryLabel } from '../utils/helpers'

const props = defineProps({
  modelValue: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'generate-success', 'save-success'])

const visible = computed({ get: () => props.modelValue, set: (v) => emit('update:modelValue', v) })

const MAX_REF_IMAGES = AI_REF_MAX_COUNT
const MAX_REF_SIZE_MB = AI_REF_MAX_SIZE_MB

// ── 设置 ──
const selectedModel = ref(AI_MODELS[0].value)
const aspectRatio = ref('16:9')
const imageSize = ref('2K')
const gptSize = ref('auto')
const gptQuality = ref('auto')
const imageCategory = ref('wallpaper')
const generationCategories = computed(() => CATEGORIES.filter(c => c.value !== '' && c.value !== 'video'))
const isNanoBanana = computed(() => selectedModel.value === 'gemini-3.1-flash-image-preview')
const isGptImage = computed(() => selectedModel.value === 'gpt-image-2')

// ── 聊天 ──
const chatListRef = ref(null)
const imageInputRef = ref(null)
const inputText = ref('')
const negativePrompt = ref('')
const generating = ref(false)
const pendingImages = ref([])
const sessionId = ref(null)
const messages = ref([])
const savedIds = ref(new Set())

const canSend = computed(() => inputText.value.trim() && !generating.value)

function scrollToBottom () {
  nextTick(() => {
    const el = chatListRef.value
    if (el) el.scrollTop = el.scrollHeight
  })
}

// ── 图片路径 ──
const BASE_URL = import.meta.env.VITE_API_BASE_URL || ''
function getFullImageUrl (path) {
  if (!path) return ''
  if (path.startsWith('data:') || path.startsWith('http://') || path.startsWith('https://')) return path
  return BASE_URL + path
}

// ── MongoDB 对话持久化 ──

/** 从后端加载当前会话消息 */
async function loadMessages () {
  if (!sessionId.value) return
  try {
    const { data } = await api.get(`/api/chat/sessions/${sessionId.value}/messages`)
    if (data.code === 200 && data.data) {
      messages.value = data.data.map(m => ({
        _id: m.id,
        role: m.role,
        content: m.content || '',
        images: parseIfJson(m.imagesJson),
        imageInfo: parseIfJson(m.imageInfoJson),
        error: m.error || '',
        loading: false
      }))
      scrollToBottom()
    }
  } catch (e) { /* 静默 */ }
}

/** 保存单条消息到后端 */
async function saveMessageToMongo (role, content, imageInfo, error, imagesJson) {
  if (!sessionId.value) return
  try {
    await api.post(`/api/chat/sessions/${sessionId.value}/messages`, {
      role, content: content || '',
      imageInfoJson: imageInfo ? JSON.stringify(imageInfo) : '',
      error: error || '',
      imagesJson: imagesJson || ''
    })
  } catch (e) { /* 静默 */ }
}

/** 创建/获取会话 */
async function ensureSession () {
  if (sessionId.value) return
  try {
    const { data } = await api.post('/api/chat/sessions', {
      model: selectedModel.value,
      imageCategory: imageCategory.value
    })
    if (data.code === 200 && data.data) {
      sessionId.value = data.data.sessionId
    }
  } catch (e) { /* 静默 */ }
}

function parseIfJson (str) {
  if (!str) return null
  try { return JSON.parse(str) } catch (e) { return null }
}

// ── 消息操作 ──

function deleteMessage (idx) {
  const msg = messages.value[idx]
  if (!msg || msg.loading) return
  if (msg.role === 'user') {
    if (msg._id) api.delete(`/api/chat/sessions/${sessionId.value}/messages`).catch(() => {})
    if (idx + 1 < messages.value.length && messages.value[idx + 1].role === 'ai') {
      messages.value.splice(idx, 2)
    } else {
      messages.value.splice(idx, 1)
    }
  } else {
    if (idx - 1 >= 0 && messages.value[idx - 1].role === 'user') {
      messages.value.splice(idx - 1, 2)
    } else {
      messages.value.splice(idx, 1)
    }
  }
}

function clearAllMessages () {
  ElMessageBox.confirm('确定清空当前对话吗？', '清空确认', { type: 'warning' }).then(async () => {
    if (sessionId.value) {
      await api.delete(`/api/chat/sessions/${sessionId.value}`).catch(() => {})
      sessionId.value = null
    }
    messages.value = []
    ElMessage.success('已清空')
  }).catch(() => {})
}

// ── 发送 ──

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
      // RUNNING：继续轮询
    } catch (e) {
      // 单次网络异常不中断轮询，继续下一轮（服务端可能短暂不可用）
      console.warn('轮询任务状态异常，将继续重试', e)
    }
  }
  // 超时
  return { status: 'FAILED', errorMessage: '生成超时，请稍后在“我的作品”中查看', timeout: true }
}

async function handleSend () {
  if (!canSend.value) return

  const text = inputText.value.trim()
  const refs = [...pendingImages.value]

  await ensureSession()

  // user 消息入 MongoDB
  const imagesJson = refs.length > 0 ? JSON.stringify(refs.map(r => ({ name: r.name, dataUrl: r.dataUrl }))) : ''
  await saveMessageToMongo('user', text, null, null, imagesJson)

  messages.value.push({ role: 'user', content: text, images: refs.length > 0 ? refs : undefined })
  inputText.value = ''
  pendingImages.value = []

  const aiIdx = messages.value.length
  messages.value.push({ role: 'ai', loading: true })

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
    if (refs.length > 0) { reqBody.images = refs.map(r => r.dataUrl) }
    if (negativePrompt.value.trim()) { reqBody.negativePrompt = negativePrompt.value.trim() }

    const submitResp = await api.post('/api/images/generate', reqBody, { timeout: 30 * 1000 })
    if (submitResp.data.code !== 200 || !submitResp.data.data?.taskId) {
      const msg = submitResp.data.message || '提交生成任务失败'
      messages.value[aiIdx] = { role: 'ai', error: msg }
      await saveMessageToMongo('ai', text, null, msg, null)
      return
    }
    const taskId = submitResp.data.data.taskId

    // 轮询任务状态（异步生成可能耗时 10 分钟）
    const finalResult = await pollGenerateTask(taskId)

    if (finalResult.status === 'COMPLETED' && finalResult.imageInfo) {
      messages.value[aiIdx] = { role: 'ai', imageInfo: finalResult.imageInfo }
      await saveMessageToMongo('ai', text, finalResult.imageInfo, null, null)
      emit('generate-success', finalResult.imageInfo)
    } else {
      const msg = finalResult.errorMessage || '生成失败'
      messages.value[aiIdx] = { role: 'ai', error: msg }
      await saveMessageToMongo('ai', text, null, msg, null)
    }
  } catch (e) {
    const msg = e?.response?.data?.message || e?.message || '网络异常'
    messages.value[aiIdx] = { role: 'ai', error: msg }
    await saveMessageToMongo('ai', text, null, msg, null)
  } finally {
    generating.value = false
    scrollToBottom()
  }
}

function retryMessage (idx) {
  const userMsg = messages.value[idx - 1]
  if (userMsg && userMsg.role === 'user') {
    inputText.value = userMsg.content
    if (userMsg.images) pendingImages.value = [...userMsg.images]
    messages.value.splice(idx - 1, 2)
  }
}

async function saveToLibrary (imageInfo) {
  if (savedIds.value.has(imageInfo.id)) { ElMessage.info('已入库'); return }
  savedIds.value.add(imageInfo.id)
  try {
    const { data } = await api.post(`/api/images/save-to-library?id=${imageInfo.id}&imageCategory=${encodeURIComponent(imageCategory.value)}`)
    if (data.code === 200) {
      ElMessage.success('已存入 ' + (getCategoryLabel(imageCategory.value) || imageCategory.value))
      // 更新本地消息状态
      const msg = messages.value.find(m => m.imageInfo && m.imageInfo.id === imageInfo.id)
      if (msg) {
        msg.imageInfo = data.data
        // 同步更新 MongoDB 中的消息记录
        if (msg._id) {
          api.put(`/api/chat/messages/${msg._id}/image-info`, {
            imageInfoJson: JSON.stringify(data.data)
          }).catch(() => {})
        }
      }
      emit('save-success', data.data)
    } else {
      savedIds.value.delete(imageInfo.id)
      ElMessage.error(data.message || '存入失败')
    }
  } catch (e) {
    savedIds.value.delete(imageInfo.id)
    ElMessage.error('存入失败')
  }
}

function previewImage (url) { window.open(url, '_blank') }

function handleClosed () {
  inputText.value = ''
  negativePrompt.value = ''
  generating.value = false
  pendingImages.value = []
  savedIds.value = new Set()
}

watch(() => props.modelValue, async (val) => {
  if (val) {
    sessionId.value = null
    messages.value = []
    // 尝试恢复最近的会话
    try {
      const { data } = await api.get('/api/chat/sessions')
      if (data.code === 200 && data.data && data.data.length > 0) {
        const last = data.data[0]
        sessionId.value = last.id
        if (last.model) selectedModel.value = last.model
        if (last.imageCategory) imageCategory.value = last.imageCategory
        await loadMessages()
      }
    } catch (e) { /* 无网络或 MongoDB 未连接时 fallback 到空 */ }
    nextTick(() => scrollToBottom())
  }
})

// ── 参考图 ──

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
</script>

<style scoped>
.chat-root { display: flex; flex-direction: column; height: 560px; }
.chat-settings { flex-shrink: 0; padding-bottom: 12px; border-bottom: 1px solid var(--border-lighter); margin-bottom: 8px; }
.cs-row { display: flex; gap: 8px; flex-wrap: wrap; }
.cs-row :deep(.el-select) { width: auto; min-width: 130px; }
.chat-list { flex: 1; overflow-y: auto; padding: 8px 0; display: flex; flex-direction: column; gap: 14px; }

.chat-welcome { text-align: center; padding: 40px 20px 20px; }
.cw-icon { color: var(--accent); margin-bottom: 14px; opacity: 0.7; }
.cw-title { font-size: 16px; font-weight: 700; color: var(--text-primary); margin: 0 0 6px; }
.cw-desc { font-size: 12px; color: var(--text-muted); margin: 0; line-height: 1.6; }

.chat-msg { display: flex; position: relative; }
.msg-user { justify-content: flex-end; }
.msg-bubble { max-width: 85%; padding: 12px 14px; border-radius: 14px; font-size: 13px; line-height: 1.55; }
.user-bubble { background: var(--accent); color: var(--text-on-accent); border-bottom-right-radius: 4px; }
.ai-bubble { background: var(--bg-input); border: 1px solid var(--border-lighter); border-bottom-left-radius: 4px; width: 100%; box-sizing: border-box; }

.msg-refs { display: flex; gap: 6px; margin-bottom: 8px; flex-wrap: wrap; }
.msg-ref-img { width: 56px; height: 56px; border-radius: 8px; object-fit: cover; border: 2px solid rgba(255,255,255,.3); }
.msg-text { word-break: break-word; }

.ai-loading-inline { display: flex; align-items: center; gap: 10px; color: var(--text-muted); font-size: 13px; padding: 8px 0; }
.ai-spin { animation: aiSpinnerRotate 2s linear infinite; }
@keyframes aiSpinnerRotate { to { transform: rotate(360deg); } }

.ai-error { display: flex; align-items: center; justify-content: space-between; gap: 10px; color: var(--danger); font-size: 13px; }
.ai-retry-btn { flex-shrink: 0; padding: 4px 12px; background: rgba(200,100,90,.12); border: 1px solid rgba(200,100,90,.3); border-radius: 6px; color: var(--danger); font-size: 12px; cursor: pointer; font-family: inherit; }
.ai-retry-btn:hover { background: rgba(200,100,90,.2); }

.ai-result-img { border-radius: 10px; overflow: hidden; cursor: pointer; margin-bottom: 10px; background: var(--bg-base); }
.ai-result-img img { width: 100%; max-height: 280px; object-fit: contain; display: block; transition: transform .25s; }
.ai-result-img:hover img { transform: scale(1.02); }
.ai-result-name { font-size: 13px; font-weight: 600; color: var(--text-primary); margin-bottom: 10px; }
.ai-result-actions { display: flex; gap: 8px; }
.ara-btn { display: inline-flex; align-items: center; gap: 5px; padding: 6px 14px; border-radius: 8px; font-size: 12px; font-weight: 500; cursor: pointer; transition: all .2s; font-family: inherit; border: 1px solid var(--border-color); background: transparent; color: var(--text-secondary); }
.ara-btn:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-bg-hover); }
.ara-save { border-color: var(--accent); color: var(--accent); }
.ara-save:hover { background: var(--accent-bg); }
.ara-retry:hover { border-color: var(--warning); color: var(--warning); }

.chat-refs-bar { display: flex; gap: 8px; padding: 8px 0; flex-wrap: wrap; }
.crb-item { position: relative; width: 52px; height: 52px; border-radius: 8px; overflow: hidden; border: 1px solid var(--border-color); }
.crb-item img { width: 100%; height: 100%; object-fit: cover; }
.crb-remove { position: absolute; top: 2px; right: 2px; width: 18px; height: 18px; border-radius: 50%; background: rgba(0,0,0,.6); border: none; color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 0; }

.chat-input-area { flex-shrink: 0; display: flex; align-items: center; gap: 8px; padding-top: 12px; border-top: 1px solid var(--border-lighter); margin-top: 4px; }
.cia-attach { flex-shrink: 0; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; border: 1px solid var(--border-color); border-radius: 50%; background: var(--bg-input); color: var(--text-muted); cursor: pointer; transition: all .2s; }
.cia-attach:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-bg-hover); }
.cia-attach:disabled { opacity: .4; cursor: not-allowed; }
.cia-send { flex-shrink: 0; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; border: none; border-radius: 50%; background: var(--accent); color: var(--text-on-accent); cursor: pointer; transition: all .2s; }
.cia-send:hover:not(:disabled) { background: var(--accent-dark); transform: scale(1.05); }
.cia-send:disabled { opacity: .4; cursor: not-allowed; }
.chat-input-area :deep(.el-input) { flex: 1; }

.neg-prompt-area {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0 0;
  border-top: 1px solid var(--border-lighter);
  margin-top: 8px;
}
.neg-prompt-area .neg-label {
  font-size: 11px;
  color: var(--text-muted);
  white-space: nowrap;
  font-weight: 500;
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

.cs-clear-btn { display: inline-flex; align-items: center; gap: 4px; padding: 5px 10px; border: 1px solid var(--border-color); border-radius: 6px; background: transparent; color: var(--text-muted); font-size: 12px; cursor: pointer; font-family: inherit; transition: all .2s; white-space: nowrap; }
.cs-clear-btn:hover { border-color: var(--danger); color: var(--danger); background: rgba(200,100,90,.06); }
.cs-clear-btn:disabled { opacity: .4; cursor: not-allowed; }

.msg-delete { position: absolute; top: -6px; right: -6px; width: 20px; height: 20px; border-radius: 50%; background: var(--bg-overlay); border: 1px solid var(--border-color); color: var(--text-muted); cursor: pointer; display: none; align-items: center; justify-content: center; padding: 0; z-index: 2; }
.chat-msg:hover .msg-delete { display: flex; }
.msg-delete:hover { border-color: var(--danger); color: var(--danger); }
</style>
