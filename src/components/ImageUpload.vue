<template>
  <div class="image-upload-container">
    <!-- 选择文件区域 -->
    <el-upload
      ref="uploadRef"
      class="image-uploader"
      :auto-upload="false"
      :on-change="handleFileChange"
      :on-remove="handleFileRemove"
      :show-file-list="false"
      drag
      multiple
      :accept="acceptTypes"
    >
      <el-icon class="el-icon--upload"><upload-filled /></el-icon>
      <div class="el-upload__text">
        {{ uploadHint }}
      </div>
      <template #tip>
        <div class="el-upload__tip">
          {{ tipText }}
        </div>
      </template>
    </el-upload>

    <!-- 文件列表（可编辑名称） -->
    <div v-if="fileList.length > 0" class="file-list-wrap">
      <div class="file-list-header">
        <span>已选文件（{{ fileList.length }} 个）</span>
        <el-button text type="danger" :icon="Delete" @click="clearAll">清空</el-button>
      </div>

      <div class="file-list">
        <div v-for="(item, idx) in fileList" :key="idx" class="file-item">
          <div class="file-preview">
            <video v-if="item.isVideo" :src="item.previewUrl" muted preload="metadata" />
            <img v-else :src="item.previewUrl" :alt="item.name" />
            <span v-if="item.isVideo" class="file-type-badge">视频</span>
          </div>
          <div class="file-info">
            <el-input
              v-model="item.customName"
              placeholder="请输入图片名称"
              size="default"
              clearable
            >
              <template #append>{{ item.ext }}</template>
            </el-input>
            <div class="file-meta">
              <span class="file-name" :title="item.name">{{ item.name }}</span>
              <span class="file-size">{{ formatSize(item.size) }}</span>
            </div>
          </div>
          <el-button
            type="danger"
            :icon="Delete"
            circle
            size="small"
            @click="removeFile(idx)"
          />
        </div>
      </div>

      <!-- 上传进度 -->
      <div v-if="uploading" class="upload-progress">
        <el-progress :percentage="progressPercentage" :status="progressStatus" />
        <span class="progress-text">{{ progressText }}</span>
      </div>

      <!-- 操作按钮 -->
      <div class="upload-actions">
        <el-button @click="clearAll" :disabled="uploading">清空</el-button>
        <el-button type="primary" :icon="Upload" :loading="uploading" @click="startUpload">
          {{ uploading ? '上传中...' : `开始上传（${fileList.length} 个）` }}
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { UploadFilled, Upload, Delete } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { VIDEO_EXTS } from '../utils/constants'
import { formatSize } from '../utils/helpers'
import api from '../utils/request'

const emit = defineEmits(['upload-success', 'upload-complete'])

const props = defineProps({
  modelValue: {
    type: String,
    default: 'avatar'
  }
})

// 上传接口 URL（相对路径，Vite 代理会转发到后端 8080）
const uploadUrl = '/api/images/upload'

// 是否是视频分类
const isVideoMode = computed(() => props.modelValue === 'video')

// 视频扩展名来自共享模块
const videoExts = VIDEO_EXTS

// 根据分类决定接受的文件类型
const acceptTypes = computed(() => isVideoMode.value ? 'video/*' : 'image/*')

const uploadHint = computed(() =>
  isVideoMode.value ? '将视频拖到此处，或点击选择' : '将图片拖到此处，或点击选择'
)

const tipText = computed(() =>
  isVideoMode.value
    ? '支持 mp4/webm/mov/avi/mkv 格式，单文件不超过 500MB，可多选'
    : '支持 jpg/png/webp 格式，单文件不超过 50MB，可多选'
)

// 最大文件大小（字节）：视频 500MB，图片 50MB
const maxFileSize = computed(() => isVideoMode.value ? 500 * 1024 * 1024 : 50 * 1024 * 1024)

// 响应式状态
const uploadRef = ref(null)
const fileList = ref([]) // [{ file, name, size, ext, customName, previewUrl }]
const uploading = ref(false)
const uploadSuccessCount = ref(0)
const uploadFailCount = ref(0)

// 进度计算
const progressPercentage = computed(() => {
  if (fileList.value.length === 0) return 0
  return Math.round(((uploadSuccessCount.value + uploadFailCount.value) / fileList.value.length) * 100)
})

const progressStatus = computed(() => {
  if (uploading.value) return 'uploading'
  if (uploadFailCount.value > 0) return 'exception'
  return 'success'
})

const progressText = computed(() => {
  return `上传进度: ${uploadSuccessCount.value + uploadFailCount.value} / ${fileList.value.length}`
})

// formatSize 来自共享模块

// 获取文件扩展名
function getExt (fileName) {
  const idx = fileName.lastIndexOf('.')
  return idx >= 0 ? fileName.substring(idx) : ''
}

// 文件选择回调
function handleFileChange (uploadFile) {
  const rawFile = uploadFile.raw
  if (!rawFile) return

  // 获取扩展名
  const ext = getExt(rawFile.name)
  const extNoDot = ext.replace(/^\./, '').toLowerCase()

  // 校验文件类型
  if (isVideoMode.value) {
    // 视频模式：只允许视频
    if (!rawFile.type.startsWith('video/') && !videoExts.includes(extNoDot)) {
      ElMessage.error(`${rawFile.name} 不是视频文件，已跳过`)
      return
    }
  } else {
    // 图片模式：只允许图片
    if (!rawFile.type.startsWith('image/')) {
      ElMessage.error(`${rawFile.name} 不是图片文件，已跳过`)
      return
    }
  }

  // 校验文件大小
  if (rawFile.size > maxFileSize.value) {
    const limitMb = isVideoMode.value ? 500 : 50
    ElMessage.error(`${rawFile.name} 超过 ${limitMb}MB，已跳过`)
    return
  }

  // 生成预览 URL
  const previewUrl = URL.createObjectURL(rawFile)
  // 默认名称：去掉扩展名的原始文件名
  const defaultName = rawFile.name.replace(ext, '')

  fileList.value.push({
    file: rawFile,
    name: rawFile.name,
    size: rawFile.size,
    ext: ext,
    customName: defaultName,
    previewUrl: previewUrl,
    isVideo: isVideoMode.value
  })
}

// 移除单个文件
function removeFile (idx) {
  const item = fileList.value[idx]
  if (item?.previewUrl) {
    URL.revokeObjectURL(item.previewUrl)
  }
  fileList.value.splice(idx, 1)
}

// 清空所有
function clearAll () {
  fileList.value.forEach(item => {
    if (item.previewUrl) URL.revokeObjectURL(item.previewUrl)
  })
  fileList.value = []
  uploadSuccessCount.value = 0
  uploadFailCount.value = 0
}

// 开始批量上传
async function startUpload () {
  if (fileList.value.length === 0) {
    ElMessage.warning('请先选择图片')
    return
  }

  uploading.value = true
  uploadSuccessCount.value = 0
  uploadFailCount.value = 0

  // 逐个上传
  for (const item of fileList.value) {
    try {
      const formData = new FormData()
      formData.append('file', item.file)
      formData.append('imageCategory', props.modelValue)
      // 自定义名称（如果有）
      if (item.customName && item.customName.trim()) {
        formData.append('imageName', item.customName.trim())
      }

      const { data } = await api.post(uploadUrl, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      if (data.code === 200) {
        uploadSuccessCount.value++
        emit('upload-success', data.data)
      } else {
        uploadFailCount.value++
        ElMessage.error(`${item.name} 上传失败: ${data.message}`)
      }
    } catch (e) {
      uploadFailCount.value++
      ElMessage.error(`${item.name} 上传失败`)
      console.error('Upload error:', e)
    }
  }

  uploading.value = false

  // 上传结果汇总
  if (uploadFailCount.value === 0) {
    ElMessage.success(`全部 ${uploadSuccessCount.value} 个文件上传成功！`)
    // 释放预览 URL
    fileList.value.forEach(item => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl)
    })
    fileList.value = []
    // 通知父组件上传完成（全部成功），用于关闭弹窗
    emit('upload-complete', { success: uploadSuccessCount.value, fail: 0 })
  } else {
    ElMessage.warning(`${uploadSuccessCount.value} 个成功，${uploadFailCount.value} 个失败`)
    emit('upload-complete', { success: uploadSuccessCount.value, fail: uploadFailCount.value })
  }
}
</script>

<style scoped>
.image-upload-container {
  padding: 0;
  background: transparent;
}

/* 拖拽上传区（跟随主题） */
.image-uploader :deep(.el-upload-dragger) {
  padding: 36px 20px;
  background: var(--bg-input);
  border: 2px dashed var(--border-color);
  border-radius: 12px;
  transition: all 0.28s cubic-bezier(0.4, 0, 0.2, 1);
}
.image-uploader :deep(.el-upload-dragger:hover) {
  border-color: var(--accent);
  background: var(--accent-bg-hover);
}
.image-uploader :deep(.el-icon--upload) {
  font-size: 44px;
  color: var(--accent);
  margin-bottom: 10px;
}
.el-upload__text {
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
}
.el-upload__text em {
  color: var(--accent-light);
  font-style: normal;
  font-weight: 600;
}
.el-upload__tip {
  color: var(--text-placeholder);
  font-size: 12px;
  margin-top: 10px;
}

/* 文件列表 */
.file-list-wrap {
  margin-top: 22px;
}
.file-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
  padding: 0 4px;
}
.file-list-header > span:first-child {
  font-size: 14px;
  color: var(--text-primary);
  font-weight: 600;
  letter-spacing: 0.3px;
}
.file-list-header > span:first-child::before {
  content: '';
  display: inline-block;
  width: 3px;
  height: 14px;
  background: linear-gradient(180deg, var(--accent) 0%, var(--accent-dark) 100%);
  border-radius: 2px;
  margin-right: 8px;
  vertical-align: -2px;
}

.file-list {
  max-height: 320px;
  overflow-y: auto;
  background: var(--bg-input);
  border: 1px solid var(--border-lighter);
  border-radius: 12px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--bg-hover);
  border: 1px solid var(--border-lighter);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
.file-item:hover {
  background: var(--bg-input-hover);
  border-color: var(--accent);
  transform: translateY(-1px);
}

.file-preview {
  position: relative;
  flex-shrink: 0;
  width: 58px;
  height: 58px;
  border-radius: 10px;
  overflow: hidden;
  background: var(--bg-base);
  display: flex;
  align-items: center;
  justify-content: center;
}
.file-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.file-preview video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  background: #000;
}
.file-type-badge {
  position: absolute;
  top: 4px;
  left: 4px;
  background: var(--danger);
  color: var(--text-on-accent);
  font-size: 9px;
  padding: 1px 6px;
  border-radius: 4px;
  font-weight: 600;
  letter-spacing: 0.3px;
}

.file-info {
  flex: 1;
  min-width: 0;
}
.file-meta {
  display: flex;
  justify-content: space-between;
  margin-top: 6px;
  font-size: 12px;
  color: var(--text-placeholder);
}
.file-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 260px;
  font-size: 12px;
  color: var(--text-muted);
}

/* 上传进度 */
.upload-progress {
  margin-top: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 16px;
  background: var(--bg-hover);
  border-radius: 10px;
  border: 1px solid var(--border-lighter);
}
.progress-text {
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  font-weight: 500;
}

/* 操作按钮 */
.upload-actions {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid var(--border-lighter);
}
</style>
