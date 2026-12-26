<template>
  <div class="app-root">
    <!-- 顶部导航 -->
    <nav class="top-nav">
      <div class="nav-left">
        <div class="brand">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
          <span class="brand-name">ChangZhou</span>
        </div>
        <div class="nav-links">
          <span class="nav-link" :class="{ active: activeCategory === '' }" @click="handleCategorySelect('')">Home</span>
          <span class="nav-divider">·</span>
          <span class="nav-link">{{ currentLabel }}</span>
        </div>
      </div>
      <div class="nav-right">
        <div class="search-box">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="search-icon">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            v-model="searchKeyword"
            class="search-input"
            placeholder="搜索资源名称..."
            @keyup.enter="handleSearch"
          />
          <button v-if="searchKeyword" class="search-clear" @click="clearSearch">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <button class="theme-toggle" :title="isDark ? '切换到浅色' : '切换到深色'" @click="handleToggleTheme">
          <svg v-if="isDark" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
          </svg>
          <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
          </svg>
        </button>
        <el-button :icon="Refresh" circle @click="loadImages" />
        <el-button type="success" :icon="MagicStick" circle @click="navigateToAi" title="AI 创作中心" />
        <el-button type="primary" :icon="Upload" circle @click="handleUploadClick" />
        <div class="user-area" @click="openUserCenter" :title="`${currentUser?.nickname || currentUser?.username || ''} · 点击进入用户中心`">
          <div class="user-avatar">
            {{ (currentUser?.nickname || currentUser?.username || 'U').charAt(0).toUpperCase() }}
          </div>
          <span v-if="unreadCount > 0" class="notif-badge">{{ unreadCount }}</span>
        </div>
      </div>
    </nav>

    <!-- Hero 区域（当前分类的封面展示） -->
    <header class="hero" :style="heroStyle">
      <div class="hero-overlay"></div>
      <!-- 流动动画元素 -->
      <div class="hero-flows">
        <div class="flow-wave wave-1"></div>
        <div class="flow-wave wave-2"></div>
        <div class="flow-wave wave-3"></div>
        <div class="flow-orb orb-1"></div>
        <div class="flow-orb orb-2"></div>
        <div class="flow-orb orb-3"></div>
      </div>
      <div class="hero-content">
        <div class="hero-label">{{ currentLabel.toUpperCase() }}</div>
        <h1 class="hero-title">{{ currentLabel }}</h1>
        <p class="hero-desc">{{ heroDesc }}</p>
        <button class="hero-cta" @click="handleUploadClick">
          <span>上传资源</span>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
          </svg>
        </button>
      </div>
      <div class="hero-scroll">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </div>
    </header>

    <!-- 每日推荐横幅 -->
    <div v-if="dailyWallpaper" class="daily-banner">
      <div class="daily-banner-inner">
        <div class="daily-label">今日推荐</div>
        <img :src="dailyWallpaper.imagePath" :alt="dailyWallpaper.imageName" class="daily-img" />
        <div class="daily-info">
          <div class="daily-name">{{ dailyWallpaper.imageName }}</div>
          <div class="daily-meta">
            <span>{{ getCategoryLabel(dailyWallpaper.imageCategory) }}</span>
            <span>·</span>
            <span>{{ formatSize(dailyWallpaper.fileSize) }}</span>
            <span>·</span>
            <span>{{ dailyWallpaper.viewCount }} 浏览</span>
          </div>
          <button class="daily-btn" @click="openDailyDetail">查看详情</button>
        </div>
      </div>
    </div>

    <!-- 主体内容 -->
    <section class="main-section">
      <!-- 左侧分类 -->
      <aside class="side-nav">
        <div
          v-for="item in categories"
          :key="item.value"
          class="side-item"
          :class="{ active: activeCategory === item.value }"
          @click="handleCategorySelect(item.value)"
        >
          <span class="side-dot"></span>
          <span class="side-label">{{ item.label }}</span>
        </div>
      </aside>

      <!-- 右侧瀑布流 -->
      <div class="gallery-area">
        <!-- 顶部分类筛选条 -->
        <div class="filter-bar">
          <div class="filter-tabs">
            <div
              v-for="item in categories"
              :key="item.value"
              class="filter-tab"
              :class="{ active: activeCategory === item.value }"
              @click="handleCategorySelect(item.value)"
            >
              <span class="tab-label">{{ item.label }}</span>
              <span class="tab-count" v-if="getCategoryCount(item.value) > 0">{{ getCategoryCount(item.value) }}</span>
            </div>
          </div>
          <div class="filter-sort">
            <span class="sort-label">排序</span>
            <select v-model="sortMode" class="sort-select" @change="loadImages">
              <option value="newest">最新上传</option>
              <option value="hot">浏览最多</option>
              <option value="size">文件最大</option>
            </select>
          </div>
        </div>

        <div v-loading="loading" class="gallery" :class="{ 'gallery-vip-locked': showVipLock }">
          <!-- 骨架屏：加载中时显示占位卡片 -->
          <template v-if="loading && imageList.length === 0">
            <div v-for="n in 8" :key="'sk-' + n" class="g-card g-skeleton">
              <div class="g-skeleton-media"></div>
              <div class="g-skeleton-meta">
                <div class="g-skeleton-line w-70"></div>
                <div class="g-skeleton-line w-50"></div>
              </div>
            </div>
          </template>
          <div v-if="imageList.length === 0 && !loading && !showVipLock" class="empty-state">
            <div class="empty-circle">
              <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
              </svg>
            </div>
            <h3>暂无资源</h3>
            <p>上传第一张{{ currentLabel === '全部' ? '图片' : currentLabel }}</p>
          </div>

          <div
            v-for="img in imageList"
            :key="img.id"
            class="g-card"
          >
            <!-- 视频 -->
            <div v-if="isVideo(img.imagePath)" class="g-media video-media" :class="{ 'g-media-locked': showVipLock }" @click="handleVideoClick(img)">
              <video :src="img.imagePath" muted preload="metadata" playsinline />
              <div class="g-overlay"></div>
              <div class="g-play">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              </div>
              <span class="g-tag">视频</span>
            </div>

            <!-- 图片 -->
            <div v-else class="g-media">
              <el-image
                :src="getThumbnailUrl(img.imagePath)"
                :preview-src-list="[getPreviewUrl(img.imagePath)]"
                :preview-teleported="true"
                fit="cover"
                lazy
                hide-on-click-modal
              >
                <template #placeholder>
                  <div class="g-placeholder"></div>
                </template>
                <template #error>
                  <div class="g-error">
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                  </div>
                </template>
              </el-image>
            </div>

            <div class="g-meta" @click="openDetailDialog(img)">
              <div class="g-name" :title="img.imageName">{{ img.imageName }}</div>
              <div class="g-info">
                <span class="g-stat">
                  <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                  </svg>
                  {{ img.viewCount }}
                </span>
                <span class="g-divider">·</span>
                <span class="g-stat">{{ formatSize(img.fileSize) }}</span>
                <span class="g-divider">·</span>
                <span class="g-stat g-like-count" :class="{ active: img.liked }" @click.stop="toggleLike(img)" title="点击点赞/取消">
                  <svg viewBox="0 0 24 24" width="12" height="12" :fill="img.liked ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                  </svg>
                  {{ img.likeCount || 0 }}
                </span>
              </div>
              <div class="g-detail-hint">
                <span>查看详情</span>
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              </div>
              <div class="g-actions">
                <button
                  class="g-btn g-btn-like"
                  :class="{ active: img.liked }"
                  :disabled="likePending[img.id]"
                  @click.stop="toggleLike(img)"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" :fill="img.liked ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                  </svg>
                  {{ img.liked ? '已赞' : '点赞' }}
                </button>
                <button
                  class="g-btn g-btn-fav"
                  :class="{ active: img.favorited }"
                  @click.stop="toggleFavorite(img)"
                  title="收藏"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" :fill="img.favorited ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
                  </svg>
                  收藏
                </button>
                <button
                  v-if="isVideo(img.imagePath)"
                  class="g-btn g-btn-play"
                  @click.stop="openVideoPreview(img)"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                  播放
                </button>
                <button class="g-btn g-btn-dl" @click.stop="handleDownloadClick(img)">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                  下载
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- VIP 专区锁屏覆盖层（覆盖整个画廊区） -->
        <div v-if="showVipLock" class="vip-lock-overlay">
          <div class="vip-lock-card">
            <div class="vip-lock-icon">
              <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
            </div>
            <div class="vip-lock-badge">VIP</div>
            <h2 class="vip-lock-title">VIP 专享内容</h2>
            <p class="vip-lock-desc">此专区包含精选视频资源，开通 VIP 后即可观看与下载</p>
            <div class="vip-lock-price">
              <span class="price-symbol">¥</span>
              <span class="price-num">{{ minPlanPrice }}</span>
              <span class="price-unit">起 / 4 档套餐可选</span>
            </div>
            <div class="vip-lock-balance">
              当前余额：<span :class="{ insufficient: userBalance < minPlanPrice }">¥{{ userBalance.toFixed(2) }}</span>
              <span v-if="userBalance < minPlanPrice" class="balance-tip">（余额不足）</span>
            </div>
            <button class="vip-unlock-btn" @click="openVipUnlock">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
              查看 VIP 套餐
            </button>
            <div class="vip-lock-perks">
              <div class="perk-item">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                图片资源无限下载
              </div>
              <div class="perk-item">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                解锁视频分类
              </div>
              <div class="perk-item">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                黄金 / 铂金 / 钻石 / 永久
              </div>
            </div>
          </div>
        </div>

        <!-- 分页 -->
        <div class="g-pagination" v-if="total > pageSize && !showVipLock">
          <el-pagination
            v-model:current-page="pageNum"
            v-model:page-size="pageSize"
            :total="total"
            :page-sizes="[12, 24, 48, 96]"
            layout="total, sizes, prev, pager, next, jumper"
            background
            @size-change="loadImages"
            @current-change="loadImages"
          />
        </div>
      </div>
    </section>

    <!-- 底部 -->
    <footer class="app-footer">
      <span>© 2026 ChangZhou Wallpaper</span>
      <span class="footer-dot">·</span>
      <span>Dry Environment</span>
    </footer>

    <!-- 上传对话框 -->
    <el-dialog v-model="uploadDialogVisible" title="上传资源" width="620px" @closed="handleUploadDialogClosed">
      <div class="upload-form">
        <div class="form-row">
          <div class="form-label">分类</div>
          <el-select v-model="uploadCategory" placeholder="请选择分类" style="width: 100%;">
            <el-option
              v-for="item in categories.filter(c => c.value !== '')"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </div>
      </div>
      <ImageUpload
        v-if="uploadDialogVisible"
        v-model="uploadCategory"
        @upload-success="handleUploadSuccess"
        @upload-complete="handleUploadComplete"
      />
    </el-dialog>

    <!-- 视频预览 -->
    <el-dialog v-model="videoPreviewVisible" :title="currentVideo?.imageName" width="920px" @closed="handleVideoDialogClosed">
      <div class="video-wrap">
        <video
          v-if="currentVideo"
          ref="videoPlayerRef"
          :src="currentVideo.imagePath"
          controls
          autoplay
          playsinline
        />
      </div>
    </el-dialog>

    <!-- VIP 解锁对话框 -->
    <VipUnlockDialog
      v-model="vipUnlockVisible"
      :vipPlans="vipPlans"
      :balance="userBalance"
      @unlock-success="handleVipUnlockSuccess"
      @need-recharge="handleVipNeedRecharge"
    />

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailDialogVisible" :title="editMode ? '编辑资源' : '资源详情'" width="820px" @closed="handleDetailDialogClosed">
      <div v-if="detailData" class="detail-content">
        <!-- 左侧预览 -->
        <div class="detail-preview">
          <video
            v-if="isVideo(detailData.imagePath)"
            :src="detailData.imagePath"
            controls
            autoplay
            playsinline
            class="detail-media"
          />
          <img
            v-else
            :src="detailData.imagePath"
            :alt="detailData.imageName"
            class="detail-media"
          />
        </div>
        <!-- 右侧信息 -->
        <div class="detail-info">
          <!-- 查看模式 -->
          <template v-if="!editMode">
            <div class="detail-name">{{ detailData.imageName }}</div>
            <div class="detail-tags">
              <span class="d-tag" :class="'tag-' + detailData.imageCategory">
                {{ getCategoryLabel(detailData.imageCategory) }}
              </span>
              <span class="d-tag tag-type">
                {{ isVideo(detailData.imagePath) ? '视频' : '图片' }}
              </span>
              <span class="d-tag" :class="detailData.isEnabled ? 'tag-on' : 'tag-off'">
                {{ detailData.isEnabled ? '已启用' : '已禁用' }}
              </span>
              <!-- 标签云 -->
              <span
                v-for="tag in detailTags"
                :key="tag"
                class="d-tag d-tag-cloud"
              >#{{ tag }}</span>
              <span class="d-tag d-tag-plus" @click="openTagEditor" title="添加标签">+</span>
            </div>

            <div class="detail-stats">
              <div class="stat-item">
                <div class="stat-num">{{ detailData.viewCount }}</div>
                <div class="stat-label">浏览次数</div>
              </div>
              <div class="stat-item">
                <div class="stat-num">{{ detailData.likeCount || 0 }}</div>
                <div class="stat-label">点赞数</div>
              </div>
              <div class="stat-item">
                <div class="stat-num">{{ formatSize(detailData.fileSize) }}</div>
                <div class="stat-label">文件大小</div>
              </div>
            </div>

            <div class="detail-rows">
              <div class="detail-row">
                <span class="row-key">资源ID</span>
                <span class="row-val">#{{ detailData.id }}</span>
              </div>
              <div class="detail-row">
                <span class="row-key">上传时间</span>
                <span class="row-val">{{ formatTime(detailData.uploadTime) }}</span>
              </div>
              <div class="detail-row">
                <span class="row-key">存储路径</span>
                <span class="row-val path-val" :title="detailData.imagePath">{{ detailData.imagePath }}</span>
              </div>
            </div>

            <div class="detail-actions">
              <button
                class="d-btn d-btn-like"
                :class="{ active: detailData.liked }"
                :disabled="likePending[detailData.id]"
                @click="toggleLikeDetail"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" :fill="detailData.liked ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
                {{ detailData.liked ? '已点赞' : '点赞' }}
              </button>
              <button class="d-btn d-btn-primary" @click="handleDownload(detailData)">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                下载
              </button>
              <button class="d-btn d-btn-ghost" @click="copyPath(detailData.imagePath)">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                </svg>
                复制路径
              </button>
              <button v-if="isVideo(detailData.imagePath)" class="d-btn d-btn-ghost" @click="openVideoPreview(detailData); detailDialogVisible = false">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                播放
              </button>
              <button class="d-btn d-btn-edit" @click="enterEditMode">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                编辑
              </button>
              <button class="d-btn d-btn-danger" @click="handleDelete(detailData)">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                </svg>
                删除
              </button>
            </div>
          </template>

          <!-- 编辑模式 -->
          <template v-else>
            <div class="edit-form">
              <div class="edit-form-title">编辑资源信息</div>
              <div class="edit-field">
                <label class="edit-label">资源名称</label>
                <el-input v-model="editForm.imageName" placeholder="请输入资源名称" clearable />
              </div>
              <div class="edit-field">
                <label class="edit-label">分类</label>
                <el-select v-model="editForm.imageCategory" placeholder="请选择分类" style="width: 100%;">
                  <el-option
                    v-for="item in categories.filter(c => c.value !== '')"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </div>
              <div class="edit-field">
                <label class="edit-label">启用状态</label>
                <el-switch
                  v-model="editForm.isEnabled"
                  :active-value="1"
                  :inactive-value="0"
                  active-text="启用"
                  inactive-text="禁用"
                />
              </div>
              <div class="edit-readonly">
                <div class="detail-row">
                  <span class="row-key">资源ID</span>
                  <span class="row-val">#{{ detailData.id }}</span>
                </div>
                <div class="detail-row">
                  <span class="row-key">文件大小</span>
                  <span class="row-val">{{ formatSize(detailData.fileSize) }}</span>
                </div>
                <div class="detail-row">
                  <span class="row-key">浏览次数</span>
                  <span class="row-val">{{ detailData.viewCount }}</span>
                </div>
                <div class="detail-row">
                  <span class="row-key">上传时间</span>
                  <span class="row-val">{{ formatTime(detailData.uploadTime) }}</span>
                </div>
              </div>
              <div class="edit-actions">
                <button class="d-btn d-btn-ghost" @click="cancelEdit">取消</button>
                <button class="d-btn d-btn-primary" :disabled="editSaving" @click="saveEdit">
                  {{ editSaving ? '保存中...' : '保存修改' }}
                </button>
              </div>
            </div>
          </template>
        </div>
      </div>
    </el-dialog>

    <!-- 标签编辑器对话框 -->
    <el-dialog v-model="tagEditorVisible" title="管理标签" width="480px" @closed="resetTagEditor">
      <div class="tag-editor-body">
        <div class="tag-tags-display">
          <span
            v-for="tag in tagList"
            :key="tag"
            class="tag-chip"
          >
            {{ tag }}
            <button class="tag-remove" @click="removeTag(tag)">×</button>
          </span>
          <span v-if="tagList.length === 0" class="tag-empty">暂无标签</span>
        </div>
        <div class="tag-input-row">
          <el-autocomplete
            v-model="newTagInput"
            :fetch-suggestions="queryTagSuggestions"
            placeholder="输入标签名称，回车添加"
            size="small"
            @select="addTagFromSuggestion"
            @keydown.enter.prevent="addTag"
          >
            <template #default="{ item }">
              <span>{{ item.value }}</span>
            </template>
          </el-autocomplete>
          <button class="tag-add-btn" :disabled="!newTagInput.trim()" @click="addTag">添加</button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, Upload, MagicStick } from '@element-plus/icons-vue'
import ImageUpload from '../components/ImageUpload.vue'
import VipUnlockDialog from '../components/VipUnlockDialog.vue'
import { isLoggedIn, getUser, setUser } from '../utils/auth'
import { getTheme, toggleTheme, THEMES } from '../utils/theme'
import { CATEGORIES, VIDEO_EXTS, HERO_DESCS, SORT_OPTIONS, TAG_CLOUD } from '../utils/constants'
import { formatSize, isVideo, getCategoryLabel, formatTime, copyToClipboard } from '../utils/helpers'
import api from '../utils/request'

const emit = defineEmits(['need-login', 'open-user-center', 'open-ai'])
defineExpose({ loadImages })

// 当前登录用户信息
const currentUser = computed(() => getUser())

// 主题状态
const isDark = ref(getTheme() === THEMES.DARK)
function handleToggleTheme () {
  const next = toggleTheme()
  isDark.value = next === THEMES.DARK
  ElMessage.success(next === THEMES.DARK ? '已切换到深色主题' : '已切换到浅色主题')
}

// 打开用户中心
function openUserCenter () {
  if (!isLoggedIn()) {
    ElMessage.warning('请先登录')
    emit('need-login')
    return
  }
  emit('open-user-center')
}

// 点赞防抖：同一资源进行中的请求
const likePending = ref({})
// 收藏防抖
const favPending = ref({})

// VIP 相关状态
const isVip = ref(false)
const vipLevel = ref(0)
const vipPlanName = ref('')
const userBalance = ref(0)
const vipPlans = ref([])
const vipUnlockVisible = ref(false)
// 是否显示 VIP 模糊锁屏（处于 VIP 专区且非有效 VIP）
const showVipLock = computed(() =>
  activeCategory.value === 'video' && !isVip.value
)

// 最低套餐价格（用于锁屏覆盖层展示「¥38 起」）
const minPlanPrice = computed(() => {
  if (!vipPlans.value.length) return 0
  return Math.min(...vipPlans.value.map(p => Number(p.price) || 0))
})

// 拉取最新 VIP 状态
async function refreshVipStatus () {
  try {
    const { data } = await api.get('/api/auth/vip-info')
    if (data.code === 200 && data.data) {
      isVip.value = data.data.isActive === true
      vipLevel.value = data.data.vipLevel || 0
      vipPlanName.value = data.data.shortName || ''
      userBalance.value = Number(data.data.balance) || 0
      vipPlans.value = (data.data.plans || []).map(p => ({
        ...p,
        price: Number(p.price)
      }))
    }
  } catch (e) { /* 静默 */ }
}

// 打开解锁对话框
function openVipUnlock () {
  if (!isLoggedIn()) {
    ElMessage.warning('请先登录后再开通 VIP')
    emit('need-login')
    return
  }
  refreshVipStatus()
  vipUnlockVisible.value = true
}

// VIP 开通成功
function handleVipUnlockSuccess (data) {
  isVip.value = data.isActive === true
  vipLevel.value = data.vipLevel || 0
  vipPlanName.value = data.shortName || ''
  userBalance.value = Number(data.balance) || 0
  // 同步本地存储
  const u = getUser()
  if (u) {
    u.vipLevel = vipLevel.value
    u.vipExpireTime = data.expireTime
    u.balance = userBalance.value
    setUser(u)
  }
  vipUnlockVisible.value = false
  ElMessage.success(data.message || 'VIP 开通成功')
  // 重新加载视频列表（去掉模糊）
  pageNum.value = 1
  loadImages()
}

// VIP 余额不足需要充值
function handleVipNeedRecharge () {
  vipUnlockVisible.value = false
  emit('open-user-center')
}

// 切换点赞状态（卡片 / 详情通用）
async function toggleLike (img) {
  if (!isLoggedIn()) {
    ElMessage.warning('请先登录后再点赞')
    emit('need-login')
    return
  }
  if (!img || !img.id) return
  if (likePending.value[img.id]) return
  likePending.value[img.id] = true
  try {
    const { data } = await api.post(`/api/images/toggle-like/${img.id}`)
    if (data.code === 200 && data.data) {
      const { liked, likeCount } = data.data
      img.liked = liked
      img.likeCount = likeCount
      const listItem = imageList.value.find(i => i.id === img.id)
      if (listItem && listItem !== img) {
        listItem.liked = liked
        listItem.likeCount = likeCount
      }
      if (detailData.value && detailData.value.id === img.id) {
        detailData.value.liked = liked
        detailData.value.likeCount = likeCount
      }
      ElMessage.success(liked ? '点赞成功' : '已取消点赞')
    } else {
      ElMessage.error(data.message || '操作失败')
    }
  } catch (e) {
    ElMessage.error('操作失败')
  } finally {
    likePending.value[img.id] = false
  }
}

// 切换收藏状态
async function toggleFavorite (img) {
  if (!isLoggedIn()) {
    ElMessage.warning('请先登录')
    emit('need-login')
    return
  }
  if (!img || !img.id) return
  if (favPending.value[img.id]) return
  favPending.value[img.id] = true
  try {
    // 收藏和点赞共用同一接口
    const { data } = await api.post(`/api/images/toggle-like/${img.id}`)
    if (data.code === 200 && data.data) {
      img.favorited = data.data.liked
      const listItem = imageList.value.find(i => i.id === img.id)
      if (listItem && listItem !== img) listItem.favorited = data.data.liked
      ElMessage.success(data.data.liked ? '已收藏' : '已取消收藏')
    } else {
      ElMessage.error(data.message || '操作失败')
    }
  } catch (e) {
    ElMessage.error('操作失败')
  } finally {
    favPending.value[img.id] = false
  }
}

// 详情弹窗中点击点赞
function toggleLikeDetail () {
  if (detailData.value) toggleLike(detailData.value)
}

// categories / videoExts / isVideo 均来自共享模块
// 本地别名，供模板使用
const categories = CATEGORIES

const activeCategory = ref('')
const imageList = ref([])
const loading = ref(false)
const pageNum = ref(1)
const pageSize = ref(12)
const total = ref(0)

const searchKeyword = ref('')
const isSearching = ref(false)

// 分类计数：仅在切换分类或搜索后更新当前激活分类的总数
const categoryCounts = ref({})

const uploadDialogVisible = ref(false)
const uploadCategory = ref('avatar')
const videoPreviewVisible = ref(false)
const currentVideo = ref(null)
const videoPlayerRef = ref(null)

// 详情弹窗
const detailDialogVisible = ref(false)
const detailData = ref(null)
// 编辑模式
const editMode = ref(false)
const editSaving = ref(false)
const editForm = ref({
  id: null,
  imageName: '',
  imageCategory: '',
  isEnabled: 1
})

// 标签
const tagEditorVisible = ref(false)
const tagList = ref([])
const newTagInput = ref('')
const existingTags = ref([]) // 所有已有标签（用于自动补全）
const detailTags = ref([])

// 排序模式
const sortMode = ref('newest')

const currentLabel = computed(() =>
  categories.find(c => c.value === activeCategory.value)?.label || '全部'
)

const heroDesc = computed(() => HERO_DESCS[activeCategory.value] || HERO_DESCS[''])

const heroStyle = computed(() => {
  const dark = isDark.value
  const gradients = dark
    ? {
        '':    'linear-gradient(135deg, #1a2a1f 0%, #2d4a35 50%, #1a2a1f 100%)',
        'avatar':    'linear-gradient(135deg, #1e2a28 0%, #2d4a42 50%, #1a2a1f 100%)',
        'wallpaper': 'linear-gradient(135deg, #1a2a24 0%, #3a4a2d 50%, #1a2a1f 100%)',
        '4k':        'linear-gradient(135deg, #1a2a1f 0%, #2a3d4a 50%, #1a2a1f 100%)',
        'anime':     'linear-gradient(135deg, #2a1f2a 0%, #3a2d4a 50%, #1a2a1f 100%)',
        'video':     'linear-gradient(135deg, #1a242a 0%, #2d3d4a 50%, #1a2a1f 100%)'
      }
    : {
        '':    'linear-gradient(135deg, #eef3ea 0%, #d8e6cf 50%, #eef3ea 100%)',
        'avatar':    'linear-gradient(135deg, #ecf2ee 0%, #cfe4dc 50%, #eef3ea 100%)',
        'wallpaper': 'linear-gradient(135deg, #eef3ea 0%, #d6e4c8 50%, #eef3ea 100%)',
        '4k':        'linear-gradient(135deg, #eef3ea 0%, #c8dde8 50%, #eef3ea 100%)',
        'anime':     'linear-gradient(135deg, #f0eaf0 0%, #d8c8e4 50%, #eef3ea 100%)',
        'video':     'linear-gradient(135deg, #eaf0f3 0%, #c8d8e4 50%, #eef3ea 100%)'
      }
  return { background: gradients[activeCategory.value] || gradients[''] }
})

function getThumbnailUrl (path) { return path }
function getPreviewUrl (path) { return path }

function handleCategorySelect (value) {
  activeCategory.value = value
  pageNum.value = 1
  loadImages()
}

// 获取分类计数（仅已查询过的分类会显示数字）
function getCategoryCount (value) {
  return categoryCounts.value[value] || 0
}

async function loadImages () {
  loading.value = true
  isSearching.value = !!searchKeyword.value.trim()
  try {
    const params = {
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      imageCategory: activeCategory.value || undefined,
      onlyEnabled: true,
      sort: sortMode.value
    }
    if (searchKeyword.value.trim()) {
      params.keyword = searchKeyword.value.trim()
    }
    const { data } = await api.get('/api/images/list', { params })
    if (data.code === 200) {
      imageList.value = data.data.records || []
      total.value = data.data.total || 0
      // 记录当前激活分类的总数（无搜索时）
      if (!isSearching.value) {
        categoryCounts.value[activeCategory.value] = total.value
      }
    } else {
      ElMessage.error(data.message || '查询失败')
    }
  } catch (e) {
    ElMessage.error('网络异常')
  } finally {
    loading.value = false
  }
}

// 搜索（按回车或点击搜索图标）
function handleSearch () {
  pageNum.value = 1
  loadImages()
}

// 清除搜索
function clearSearch () {
  searchKeyword.value = ''
  pageNum.value = 1
  loadImages()
}

function openVideoPreview (img) {
  currentVideo.value = img
  videoPreviewVisible.value = true
  api.get(`/api/images/detail/${img.id}`).catch(() => {})
}

// 视频卡片点击：VIP 专区下非 VIP 拦截
function handleVideoClick (img) {
  if (showVipLock.value) {
    ElMessage.warning('VIP 专享内容，请先解锁 VIP')
    openVipUnlock()
    return
  }
  openVideoPreview(img)
}
function handleVideoDialogClosed () {
  if (videoPlayerRef.value) {
    videoPlayerRef.value.pause()
    videoPlayerRef.value.currentTime = 0
  }
  currentVideo.value = null
}

function handleUploadSuccess () {
  loadImages()
}
function handleUploadDialogClosed () {
  uploadCategory.value = activeCategory.value || 'avatar'
}
function handleUploadComplete (result) {
  if (result.fail === 0) {
    setTimeout(() => { uploadDialogVisible.value = false }, 800)
    loadImages()
  } else {
    loadImages()
  }
}

// 点击上传：检查登录
function handleUploadClick () {
  if (!isLoggedIn()) {
    ElMessage.warning('请先登录')
    emit('need-login')
    return
  }
  uploadDialogVisible.value = true
}

// AI 创作中心：检查登录 → 跳转 AI 页面
function navigateToAi () {
  if (!isLoggedIn()) {
    ElMessage.warning('请先登录')
    emit('need-login')
    return
  }
  emit('open-ai')
}

// 点击下载：检查登录
function handleDownloadClick (img) {
  if (!isLoggedIn()) {
    ElMessage.warning('请先登录')
    emit('need-login')
    return
  }
  handleDownload(img)
}

function handleDownload (img) {
  api.get(`/api/images/detail/${img.id}`).catch(() => {})
  // 下载需要带 token：用 fetch 方式
  api.get(`/api/images/download/${img.id}`, { responseType: 'blob' })
    .then(res => {
      const blob = new Blob([res.data])
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = img.imageName || 'download'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
      ElMessage.success('开始下载')
    })
    .catch(() => {
      ElMessage.error('下载失败')
    })
}

// ====== 详情弹窗 ======
async function openDetailDialog (img) {
  detailData.value = img
  editMode.value = false
  detailDialogVisible.value = true
  // 加载标签
  await loadDetailTags(img.id)
  // 调用详情接口，浏览次数 +1，并拿最新数据
  try {
    const { data } = await api.get(`/api/images/detail/${img.id}`)
    if (data.code === 200 && data.data) {
      detailData.value = data.data
      // 同步列表中的浏览次数
      const target = imageList.value.find(i => i.id === img.id)
      if (target) target.viewCount = data.data.viewCount
    }
  } catch (e) { /* 忽略 */ }
}

// 弹窗关闭时重置编辑状态
function handleDetailDialogClosed () {
  detailData.value = null
  editMode.value = false
  editSaving.value = false
  detailTags.value = []
}

// ── 标签功能 ──

async function loadDetailTags (imageId) {
  try {
    const { data } = await api.get('/api/comments/tags', { params: { imageId } })
    if (data.code === 200) {
      detailTags.value = data.data || []
    }
  } catch (e) { /* 静默 */ }
}

async function loadAllTags () {
  try {
    const { data } = await api.get('/api/images/tags')
    if (data.code === 200 && Array.isArray(data.data)) {
      existingTags.value = data.data.map(t => t.tagName)
    }
  } catch (e) { /* 静默 */ }
}

function openTagEditor () {
  tagList.value = [...detailTags.value]
  newTagInput.value = ''
  tagEditorVisible.value = true
}

function resetTagEditor () {
  tagList.value = []
  newTagInput.value = ''
}

function queryTagSuggestions (queryString, cb) {
  const results = queryString
    ? existingTags.value.filter(t => t.toLowerCase().includes(queryString.toLowerCase()))
    : existingTags.value
  cb(results.map(t => ({ value: t })))
}

function addTagFromSuggestion (item) {
  addTagByName(item.value)
}

function addTag () {
  const name = newTagInput.value.trim()
  if (!name) return
  addTagByName(name)
}

async function addTagByName (name) {
  if (!detailData.value?.id) return
  if (tagList.value.includes(name)) {
    ElMessage.warning('该标签已存在')
    return
  }
  try {
    const { data } = await api.post(`/api/comments/tags?imageId=${detailData.value.id}`, { tagName: name })
    if (data.code === 200) {
      tagList.value.push(name)
      detailTags.value.push(name)
      newTagInput.value = ''
      ElMessage.success('标签已添加')
      // 更新本地标签库
      existingTags.value.push(name)
    }
  } catch (e) {
    ElMessage.error('添加失败')
  }
}

async function removeTag (name) {
  if (!detailData.value?.id) return
  try {
    await api.delete(`/api/comments/tags`, { params: { imageId: detailData.value.id, tagName: name } })
    tagList.value = tagList.value.filter(t => t !== name)
    detailTags.value = detailTags.value.filter(t => t !== name)
    ElMessage.success('标签已移除')
  } catch (e) {
    ElMessage.error('移除失败')
  }
}

// 进入编辑模式：用当前详情数据填充表单
function enterEditMode () {
  if (!isLoggedIn()) {
    ElMessage.warning('请先登录')
    emit('need-login')
    return
  }
  const d = detailData.value
  if (!d) return
  editForm.value = {
    id: d.id,
    imageName: d.imageName || '',
    imageCategory: d.imageCategory || '',
    isEnabled: d.isEnabled != null ? d.isEnabled : 1
  }
  editMode.value = true
}

// 取消编辑
function cancelEdit () {
  editMode.value = false
}

// 保存编辑
async function saveEdit () {
  if (!editForm.value.imageName.trim()) {
    ElMessage.warning('请输入资源名称')
    return
  }
  if (!editForm.value.imageCategory) {
    ElMessage.warning('请选择分类')
    return
  }
  editSaving.value = true
  try {
    const { data } = await api.put('/api/images/update', {
      id: editForm.value.id,
      imageName: editForm.value.imageName.trim(),
      imageCategory: editForm.value.imageCategory,
      isEnabled: editForm.value.isEnabled
    })
    if (data.code === 200 && data.data) {
      ElMessage.success('更新成功')
      detailData.value = data.data
      // 同步更新列表中的记录
      const target = imageList.value.find(i => i.id === data.data.id)
      if (target) {
        target.imageName = data.data.imageName
        target.imageCategory = data.data.imageCategory
        target.isEnabled = data.data.isEnabled
      }
      editMode.value = false
    } else {
      ElMessage.error(data.message || '更新失败')
    }
  } catch (e) {
    ElMessage.error('更新失败')
  } finally {
    editSaving.value = false
  }
}

// 删除资源
async function handleDelete (img) {
  if (!isLoggedIn()) {
    ElMessage.warning('请先登录')
    emit('need-login')
    return
  }
  try {
    await ElMessageBox.confirm(
      `确定要删除「${img.imageName}」吗？该操作将同时删除物理文件，不可恢复。`,
      '删除确认',
      {
        confirmButtonText: '确认删除',
        cancelButtonText: '取消',
        type: 'warning',
        confirmButtonClass: 'el-button--danger'
      }
    )
  } catch (e) {
    return // 用户取消
  }
  try {
    const { data } = await api.delete(`/api/images/delete/${img.id}`)
    if (data.code === 200) {
      ElMessage.success('删除成功')
      // 从列表中移除
      imageList.value = imageList.value.filter(i => i.id !== img.id)
      total.value = Math.max(0, total.value - 1)
      detailDialogVisible.value = false
      // 若当前页删空且不是第一页，回到上一页重新加载
      if (imageList.value.length === 0 && pageNum.value > 1) {
        pageNum.value--
        loadImages()
      }
    } else {
      ElMessage.error(data.message || '删除失败')
    }
  } catch (e) {
    ElMessage.error('删除失败')
  }
}

// getCategoryLabel / formatTime / copyToClipboard 均来自共享模块

// 复制路径
async function copyPath (path) {
  const ok = await copyToClipboard(path)
  if (ok) {
    ElMessage.success('路径已复制到剪贴板')
  } else {
    ElMessage.warning('复制失败，请手动选择复制')
  }
}

onMounted(() => {
  // 从本地存储恢复初始 VIP 状态，避免首屏闪烁
  const u = getUser()
  if (u) {
    // 旧缓存可能存的是 isVip 字段，新缓存存的是 vipLevel
    isVip.value = (u.vipLevel && u.vipLevel > 0) || u.isVip === 1 || u.isVip === true
    userBalance.value = Number(u.balance) || 0
  }
  loadImages()
  // 异步拉取最新状态
  refreshVipStatus()
  loadDailyWallpaper()
  loadUnreadCount()
  loadAllTags()
})

// ── 每日推荐 ──
const dailyWallpaper = ref(null)
const dailyLoading = ref(false)

async function loadDailyWallpaper () {
  dailyLoading.value = true
  try {
    const { data } = await api.get('/api/images/daily')
    if (data.code === 200 && data.data) {
      dailyWallpaper.value = data.data
    }
  } catch (e) { /* 静默 */ } finally {
    dailyLoading.value = false
  }
}

function openDailyDetail () {
  if (!dailyWallpaper.value) return
  openDetailDialog(dailyWallpaper.value)
}

// ── 未读通知数 ──
const unreadCount = ref(0)

async function loadUnreadCount () {
  try {
    const { data } = await api.get('/api/notifications/unread-count')
    if (data.code === 200 && data.data) {
      unreadCount.value = data.data.unreadCount || 0
    }
  } catch (e) { /* 静默 */ }
}
</script>

<style scoped>
/* ================================================================
   Dry Environment — Dark Natural Theme
   ================================================================ */

.app-root {
  min-height: 100vh;
  background: var(--bg-base);
  color: var(--text-regular);
  display: flex;
  flex-direction: column;
}

/* ====== Top Navigation ====== */
.top-nav {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 48px;
  background: var(--bg-overlay);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border-lighter);
}
.nav-left {
  display: flex;
  align-items: center;
  gap: 32px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--accent-light);
}
.brand-name {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.5px;
}
.nav-links {
  display: flex;
  align-items: center;
  gap: 14px;
}
.nav-link {
  font-size: 14px;
  color: var(--text-muted);
  cursor: pointer;
  transition: color 0.2s;
  letter-spacing: 0.3px;
}
.nav-link:hover,
.nav-link.active {
  color: var(--text-primary);
}
.nav-divider {
  color: var(--border-color);
}
.nav-right {
  display: flex;
  gap: 10px;
  align-items: center;
}

/* 用户头像区域 */
.user-area {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 2px;
  border-radius: 50%;
  transition: all 0.25s;
}
.user-area:hover {
  background: var(--bg-hover);
}
.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-on-accent);
  background: linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%);
  box-shadow: 0 2px 6px var(--accent-bg);
  user-select: none;
}

/* 主题切换按钮 */
.theme-toggle {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: 50%;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
.theme-toggle:hover {
  background: var(--bg-input-hover);
  border-color: var(--accent);
  color: var(--accent);
  transform: rotate(15deg);
}

/* 搜索框 */
.search-box {
  position: relative;
  display: flex;
  align-items: center;
  width: 240px;
  height: 36px;
  padding: 0 10px;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: 999px;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
.search-box:focus-within {
  background: var(--bg-input-hover);
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-bg-hover);
  width: 280px;
}
.search-icon {
  flex-shrink: 0;
  color: var(--text-placeholder);
  margin-right: 8px;
}
.search-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text-regular);
  font-size: 13px;
  font-family: inherit;
}
.search-input::placeholder {
  color: var(--text-placeholder);
}
.search-clear {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  background: var(--bg-input-hover);
  border: none;
  border-radius: 50%;
  color: var(--text-placeholder);
  cursor: pointer;
  transition: all 0.2s;
}
.search-clear:hover {
  background: var(--border-color);
  color: var(--text-regular);
}

/* ====== Hero Section ====== */
.hero {
  position: relative;
  min-height: 420px;
  display: flex;
  align-items: center;
  padding: 60px 64px 50px;
  overflow: hidden;
}
.hero-overlay {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at 30% 50%, rgba(200, 220, 190, 0.08) 0%, transparent 60%),
              radial-gradient(ellipse at 70% 80%, rgba(139, 181, 117, 0.06) 0%, transparent 50%);
  pointer-events: none;
}

/* Hero 流动动画 */
.hero-flows {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 1;
}

/* 波浪形状（用 SVG 路径 + CSS 动画实现流动） */
.flow-wave {
  position: absolute;
  bottom: -10%;
  left: -10%;
  width: 130%;
  height: 60%;
  opacity: 0.5;
}
.flow-wave::before {
  content: '';
  position: absolute;
  inset: 0;
  background-repeat: repeat-x;
  border-radius: 50% 50% 0 0 / 100% 100% 0 0;
}
.wave-1 {
  animation: waveDrift1 12s ease-in-out infinite;
}
.wave-1::before {
  background: linear-gradient(180deg, rgba(139, 181, 117, 0.12) 0%, rgba(139, 181, 117, 0.04) 100%);
  transform: scaleX(1.2);
}
.wave-2 {
  animation: waveDrift2 15s ease-in-out infinite;
  bottom: -15%;
  animation-delay: -4s;
}
.wave-2::before {
  background: linear-gradient(180deg, rgba(200, 220, 190, 0.1) 0%, rgba(200, 220, 190, 0.03) 100%);
  transform: scaleX(1.4);
}
.wave-3 {
  animation: waveDrift3 18s ease-in-out infinite;
  bottom: -20%;
  animation-delay: -8s;
}
.wave-3::before {
  background: linear-gradient(180deg, rgba(139, 181, 117, 0.08) 0%, rgba(139, 181, 117, 0.02) 100%);
  transform: scaleX(1.6);
}

@keyframes waveDrift1 {
  0%, 100% { transform: translateX(0) scaleY(1); }
  33% { transform: translateX(-30px) scaleY(1.05); }
  66% { transform: translateX(20px) scaleY(0.95); }
}
@keyframes waveDrift2 {
  0%, 100% { transform: translateX(0) scaleY(1); }
  50% { transform: translateX(40px) scaleY(1.08); }
}
@keyframes waveDrift3 {
  0%, 100% { transform: translateX(0) scaleY(1); }
  25% { transform: translateX(-50px) scaleY(0.92); }
  75% { transform: translateX(30px) scaleY(1.06); }
}

/* 浮动光球 */
.flow-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
  opacity: 0.35;
}
.orb-1 {
  width: 280px;
  height: 280px;
  background: radial-gradient(circle, rgba(139, 181, 117, 0.5) 0%, transparent 70%);
  top: 10%;
  right: 15%;
  animation: orbFloat1 10s ease-in-out infinite;
}
.orb-2 {
  width: 200px;
  height: 200px;
  background: radial-gradient(circle, rgba(200, 220, 190, 0.4) 0%, transparent 70%);
  top: 40%;
  right: 35%;
  animation: orbFloat2 14s ease-in-out infinite;
  animation-delay: -3s;
}
.orb-3 {
  width: 160px;
  height: 160px;
  background: radial-gradient(circle, rgba(139, 181, 117, 0.3) 0%, transparent 70%);
  bottom: 20%;
  right: 5%;
  animation: orbFloat3 12s ease-in-out infinite;
  animation-delay: -6s;
}

@keyframes orbFloat1 {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(-30px, 20px); }
}
@keyframes orbFloat2 {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(25px, -25px); }
}
@keyframes orbFloat3 {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(-20px, -15px); }
}
.hero-content {
  position: relative;
  z-index: 2;
  max-width: 600px;
}
.hero-label {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 3px;
  color: var(--accent);
  margin-bottom: 16px;
}
.hero-title {
  font-size: clamp(48px, 8vw, 96px);
  font-weight: 800;
  line-height: 0.95;
  color: var(--text-primary);
  letter-spacing: -2px;
  margin: 0 0 20px;
}
.hero-desc {
  font-size: 16px;
  line-height: 1.6;
  color: var(--text-secondary);
  max-width: 420px;
  margin: 0 0 36px;
}
.hero-cta {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 14px 28px;
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: 999px;
  color: var(--text-regular);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-family: inherit;
  letter-spacing: 0.3px;
}
.hero-cta:hover {
  background: var(--accent-bg-hover);
  border-color: var(--accent);
  color: var(--accent);
  gap: 14px;
}
.hero-scroll {
  position: absolute;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  color: var(--text-muted);
  opacity: 0.5;
  animation: bounce 2.5s ease-in-out infinite;
}
@keyframes bounce {
  0%, 100% { transform: translate(-50%, 0); }
  50% { transform: translate(-50%, 6px); }
}

/* ====== Main Section ====== */
.main-section {
  flex: 1;
  display: flex;
  gap: 40px;
  padding: 40px 48px 60px;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

/* Side Nav */
.side-nav {
  width: 140px;
  flex-shrink: 0;
  padding-top: 12px;
  position: sticky;
  top: 100px;
  align-self: flex-start;
}
.side-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  margin-bottom: 4px;
  cursor: pointer;
  color: var(--text-muted);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 6px;
}
.side-item:hover {
  color: var(--text-secondary);
}
.side-item.active {
  color: var(--accent-light);
  background: var(--accent-bg-hover);
}
.side-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.4;
  transition: all 0.25s;
}
.side-item.active .side-dot {
  opacity: 1;
  transform: scale(1.5);
  background: var(--accent);
}
.side-label {
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.5px;
}

/* Gallery */
.gallery-area {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  position: relative;
}

/* 筛选条 */
.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
  padding: 12px 16px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-lighter);
  border-radius: 12px;
  backdrop-filter: blur(10px);
}
.filter-tabs {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.filter-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  user-select: none;
  letter-spacing: 0.3px;
}
.filter-tab:hover {
  color: var(--text-regular);
  background: var(--bg-hover);
}
.filter-tab.active {
  color: var(--text-on-accent);
  background: linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%);
  box-shadow: 0 2px 8px var(--accent-bg);
}
.tab-count {
  min-width: 18px;
  height: 18px;
  padding: 0 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
  border-radius: 999px;
  background: var(--bg-input-hover);
  color: var(--text-muted);
}
.filter-tab.active .tab-count {
  background: rgba(0, 0, 0, 0.15);
  color: var(--text-on-accent);
}
.filter-sort {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
.sort-label {
  font-size: 12px;
  color: var(--text-placeholder);
  letter-spacing: 0.3px;
}
.sort-select {
  height: 30px;
  padding: 0 10px;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: var(--text-regular);
  font-size: 12px;
  font-family: inherit;
  outline: none;
  cursor: pointer;
  transition: all 0.2s;
}
.sort-select:hover {
  border-color: var(--accent);
}
.sort-select option {
  background: var(--bg-overlay);
  color: var(--text-regular);
}
.gallery {
  column-count: 4;
  column-gap: 20px;
}

/* Gallery Card */
.g-card {
  break-inside: avoid;
  margin-bottom: 20px;
  background: var(--bg-card);
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--border-lighter);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  content-visibility: auto;
  contain-intrinsic-size: auto 300px;
}
.g-card:hover {
  transform: translateY(-3px);
  border-color: var(--accent);
  box-shadow: var(--shadow-card);
}

.g-media {
  position: relative;
  width: 100%;
  background: var(--bg-base);
  overflow: hidden;
}
.g-media img,
.g-media video {
  width: 100%;
  height: auto;
  display: block;
  transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}
.g-card:hover .g-media img {
  transform: scale(1.03);
}

.video-media {
  cursor: pointer;
  aspect-ratio: 16 / 9;
}
.video-media video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.g-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 50%, rgba(0, 0, 0, 0.4) 100%);
  opacity: 0;
  transition: opacity 0.3s;
  pointer-events: none;
}
.video-media:hover .g-overlay {
  opacity: 1;
}
.g-play {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #d4e0d4;
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.8);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  padding-left: 3px;
}
.video-media:hover .g-play {
  opacity: 1;
  transform: translate(-50%, -50%) scale(1);
  background: rgba(139, 181, 117, 0.8);
  color: #1a2a1f;
}
.g-tag {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 3px 10px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.5px;
  color: var(--text-on-accent);
  background: var(--accent);
  border-radius: 4px;
}

/* Placeholder / error */
.g-placeholder {
  width: 100%;
  height: 180px;
  background: linear-gradient(135deg, var(--bg-elevated) 0%, var(--bg-base) 100%);
}
.g-error {
  width: 100%;
  height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-placeholder);
  background: var(--bg-base);
}

/* Card meta */
.g-meta {
  padding: 14px 16px 16px;
  cursor: pointer;
  transition: background 0.25s;
  border-radius: 0 0 12px 12px;
}
.g-meta:hover {
  background: var(--bg-hover);
}
.g-detail-hint {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--border-lighter);
  font-size: 11px;
  color: var(--text-placeholder);
  letter-spacing: 0.3px;
  transition: color 0.2s;
}
.g-meta:hover .g-detail-hint {
  color: var(--accent);
}
.g-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 8px;
  letter-spacing: 0.2px;
}
.g-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--text-placeholder);
  margin-bottom: 12px;
}
.g-stat {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.g-divider {
  color: var(--border-color);
}
.g-actions {
  display: flex;
  gap: 8px;
}
.g-btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 12px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: transparent;
  color: var(--text-muted);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.25s;
  font-family: inherit;
  letter-spacing: 0.3px;
}
.g-btn:hover {
  color: var(--text-regular);
  border-color: var(--text-muted);
  background: var(--bg-hover);
}
.g-btn-play:hover {
  color: var(--accent);
  border-color: var(--accent);
  background: var(--accent-bg-hover);
}

/* 点赞数显示 */
.g-like-count {
  cursor: pointer;
  transition: color 0.2s, transform 0.2s;
  user-select: none;
}
.g-like-count:hover {
  color: var(--danger);
  transform: scale(1.08);
}
.g-like-count.active {
  color: var(--danger);
}

/* 点赞按钮 */
.g-btn-like.active {
  color: var(--danger);
  border-color: var(--danger);
  background: rgba(200, 100, 90, 0.1);
}
.g-btn-like:hover {
  color: var(--danger);
  border-color: var(--danger);
  background: rgba(200, 100, 90, 0.08);
}
.g-btn-fav {
  color: var(--text-muted);
  border-color: var(--border-color);
}
.g-btn-fav.active {
  color: var(--warning);
  border-color: var(--warning);
  background: rgba(232, 179, 57, 0.1);
}
.g-btn-fav:hover {
  color: var(--warning);
  border-color: var(--warning);
  background: rgba(232, 179, 57, 0.06);
}
.g-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Empty state */
.empty-state {
  column-span: all;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80px 20px;
  color: var(--text-placeholder);
}
.empty-circle {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-input);
  margin-bottom: 20px;
  color: var(--text-placeholder);
}
.empty-state h3 {
  font-size: 18px;
  color: var(--text-muted);
  margin: 0 0 6px;
  font-weight: 600;
}
.empty-state p {
  font-size: 14px;
  color: var(--text-placeholder);
  margin: 0;
}

/* Pagination */
.g-pagination {
  margin-top: 40px;
  padding-top: 24px;
  border-top: 1px solid var(--border-lighter);
  display: flex;
  justify-content: center;
}

/* Footer */
.app-footer {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  padding: 30px;
  font-size: 12px;
  color: var(--text-faint);
  letter-spacing: 0.5px;
  border-top: 1px solid var(--border-lighter);
}
.footer-dot {
  opacity: 0.5;
}

/* Video dialog */
.video-wrap {
  background: #0a140c;
  border-radius: 12px;
  overflow: hidden;
}
.video-wrap video {
  width: 100%;
  max-height: 70vh;
  display: block;
}

/* ====== 详情弹窗 ====== */
.detail-content {
  display: flex;
  gap: 24px;
}
.detail-preview {
  flex: 1;
  min-width: 0;
  background: #0a140c;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
.detail-media {
  width: 100%;
  max-height: 60vh;
  object-fit: contain;
  display: block;
}
.detail-info {
  width: 300px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
}
.detail-name {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.3;
  margin-bottom: 14px;
  word-break: break-word;
}
.detail-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 18px;
}
.d-tag {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  font-size: 11px;
  font-weight: 600;
  border-radius: 6px;
  letter-spacing: 0.3px;
  background: var(--bg-input);
  color: var(--text-secondary);
}
.d-tag.tag-avatar { background: rgba(139, 181, 117, 0.15); color: var(--accent); }
.d-tag.tag-wallpaper { background: rgba(180, 160, 100, 0.15); color: var(--warning); }
.d-tag.tag-4k { background: rgba(100, 160, 200, 0.15); color: var(--info); }
.d-tag.tag-anime { background: rgba(180, 120, 180, 0.15); color: #c47cb4; }
.d-tag.tag-video { background: rgba(200, 100, 90, 0.15); color: var(--danger); }
.d-tag.tag-type { background: var(--bg-input); color: var(--text-muted); }
.d-tag.tag-on { background: rgba(139, 181, 117, 0.15); color: var(--accent); }
.d-tag.tag-off { background: rgba(200, 100, 90, 0.15); color: var(--danger); }

.detail-stats {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}
.stat-item {
  flex: 1;
  padding: 14px;
  background: var(--bg-input);
  border: 1px solid var(--border-lighter);
  border-radius: 10px;
  text-align: center;
}
.stat-num {
  font-size: 18px;
  font-weight: 700;
  color: var(--accent);
  margin-bottom: 4px;
}
.stat-label {
  font-size: 11px;
  color: var(--text-placeholder);
  letter-spacing: 0.3px;
}

.detail-rows {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 22px;
  padding: 14px;
  background: var(--bg-input);
  border-radius: 10px;
}
.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  font-size: 13px;
}
.row-key {
  color: var(--text-placeholder);
  flex-shrink: 0;
  letter-spacing: 0.3px;
}
.row-val {
  color: var(--text-secondary);
  text-align: right;
  word-break: break-all;
}
.path-val {
  font-family: 'SF Mono', Monaco, Consolas, monospace;
  font-size: 12px;
  color: var(--text-muted);
}

.detail-actions {
  display: flex;
  gap: 8px;
  margin-top: auto;
  flex-wrap: wrap;
}
.d-btn {
  flex: 1;
  min-width: 80px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 40px;
  padding: 0 14px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s;
  font-family: inherit;
  border: none;
  letter-spacing: 0.3px;
}
.d-btn-primary {
  background: linear-gradient(180deg, var(--accent) 0%, var(--accent-dark) 100%);
  color: var(--text-on-accent);
  box-shadow: 0 2px 8px var(--accent-bg);
}
.d-btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 14px var(--accent-bg);
}
.d-btn-ghost {
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
}
.d-btn-ghost:hover {
  background: var(--bg-input-hover);
  border-color: var(--accent);
  color: var(--text-regular);
}
.d-btn-edit {
  background: rgba(100, 160, 200, 0.1);
  border: 1px solid rgba(100, 160, 200, 0.25);
  color: var(--info);
}
.d-btn-edit:hover {
  background: rgba(100, 160, 200, 0.18);
  border-color: var(--info);
  color: var(--info);
}
.d-btn-danger {
  background: rgba(200, 100, 90, 0.1);
  border: 1px solid rgba(200, 100, 90, 0.25);
  color: var(--danger);
}
.d-btn-danger:hover {
  background: rgba(200, 100, 90, 0.2);
  border-color: var(--danger);
  color: var(--danger);
}
.d-btn-like {
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
}
.d-btn-like:hover {
  border-color: var(--danger);
  color: var(--danger);
  background: rgba(200, 100, 90, 0.08);
}
.d-btn-like.active {
  background: rgba(200, 100, 90, 0.12);
  border-color: var(--danger);
  color: var(--danger);
}
.d-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
}

/* 编辑表单 */
.edit-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.edit-form-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-light);
}
.edit-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.edit-label {
  font-size: 12px;
  color: var(--text-muted);
  font-weight: 500;
  letter-spacing: 0.3px;
}
.edit-readonly {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  background: var(--bg-input);
  border-radius: 10px;
  border: 1px solid var(--border-lighter);
}
.edit-actions {
  display: flex;
  gap: 10px;
  margin-top: 8px;
}

/* Responsive */
@media (max-width: 1200px) {
  .gallery { column-count: 3; }
  .detail-content { flex-direction: column; }
  .detail-info { width: 100%; }
  .detail-media { max-height: 40vh; }
}
@media (max-width: 900px) {
  .gallery { column-count: 2; }
  .main-section { padding: 30px 24px; gap: 24px; }
  .side-nav { width: 100px; }
  .side-label { font-size: 12px; }
  .hero { padding: 40px 32px; min-height: 320px; }
  .top-nav { padding: 14px 24px; }
  .filter-bar { flex-direction: column; align-items: flex-start; }
  .filter-tabs { width: 100%; }
}
@media (max-width: 600px) {
  .gallery { column-count: 1; }
  .side-nav { display: none; }
}

/* ====== 骨架屏 ====== */
.g-skeleton {
  pointer-events: none;
  user-select: none;
}
.g-skeleton-media {
  width: 100%;
  aspect-ratio: 3 / 4;
  background: linear-gradient(90deg, var(--bg-input) 25%, var(--bg-hover) 50%, var(--bg-input) 75%);
  background-size: 200% 100%;
  animation: skeletonShimmer 1.5s infinite;
  border-radius: 0;
}
.g-skeleton-meta {
  padding: 14px 16px 16px;
}
.g-skeleton-line {
  height: 12px;
  border-radius: 6px;
  background: linear-gradient(90deg, var(--bg-input) 25%, var(--bg-hover) 50%, var(--bg-input) 75%);
  background-size: 200% 100%;
  animation: skeletonShimmer 1.5s infinite;
  margin-bottom: 8px;
}
.g-skeleton-line.w-70 { width: 70%; }
.g-skeleton-line.w-50 { width: 50%; }
@keyframes skeletonShimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* ====== VIP 专区模糊锁屏 ====== */
.gallery-vip-locked .g-card {
  filter: blur(14px);
  pointer-events: none;
  user-select: none;
  opacity: 0.7;
}
/* 锁定状态下视频卡片也保持模糊（覆盖原 pointer-events） */
.gallery-vip-locked .g-media-locked {
  pointer-events: none !important;
}

.vip-lock-overlay {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  pointer-events: none;
}
.vip-lock-card {
  position: relative;
  max-width: 380px;
  width: 100%;
  padding: 40px 32px 32px;
  background: var(--bg-overlay);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid var(--border-color);
  border-radius: 20px;
  box-shadow: var(--shadow-dialog);
  text-align: center;
  pointer-events: auto;
  animation: vipCardIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes vipCardIn {
  from { opacity: 0; transform: translateY(20px) scale(0.95); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
.vip-lock-icon {
  width: 72px;
  height: 72px;
  margin: 0 auto 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #e8b339;
  background: linear-gradient(135deg, rgba(232, 179, 57, 0.18) 0%, rgba(232, 179, 57, 0.06) 100%);
  border: 1px solid rgba(232, 179, 57, 0.3);
  border-radius: 20px;
}
.vip-lock-badge {
  position: absolute;
  top: -10px;
  left: 50%;
  transform: translateX(-50%);
  padding: 3px 14px;
  background: linear-gradient(135deg, #e8b339 0%, #c98d1e 100%);
  color: #2a1c00;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.5px;
  border-radius: 999px;
  box-shadow: 0 4px 12px rgba(232, 179, 57, 0.4);
}
.vip-lock-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 8px;
}
.vip-lock-desc {
  font-size: 13px;
  color: var(--text-muted);
  margin: 0 0 22px;
  line-height: 1.6;
}
.vip-lock-price {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 2px;
  margin-bottom: 8px;
}
.vip-lock-price .price-symbol {
  font-size: 18px;
  font-weight: 600;
  color: #e8b339;
}
.vip-lock-price .price-num {
  font-size: 38px;
  font-weight: 800;
  color: #e8b339;
  line-height: 1;
}
.vip-lock-price .price-unit {
  font-size: 13px;
  color: var(--text-muted);
  margin-left: 4px;
}
.vip-lock-balance {
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: 18px;
}
.vip-lock-balance .insufficient { color: var(--danger); font-weight: 600; }
.vip-lock-balance .balance-tip { color: var(--danger); margin-left: 4px; }

.vip-unlock-btn {
  width: 100%;
  height: 46px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: linear-gradient(135deg, #e8b339 0%, #c98d1e 100%);
  border: none;
  border-radius: 12px;
  color: #2a1c00;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  font-family: inherit;
  box-shadow: 0 6px 18px rgba(232, 179, 57, 0.35);
}
.vip-unlock-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(232, 179, 57, 0.5);
}
.vip-unlock-btn:active { transform: translateY(0); }

.vip-lock-perks {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 20px;
  padding-top: 18px;
  border-top: 1px solid var(--border-lighter);
}
.perk-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--text-secondary);
}
.perk-item svg { color: var(--accent); flex-shrink: 0; }

/* ====== 每日推荐横幅 ====== */
.daily-banner {
  margin: 0 48px;
  padding: 20px 28px;
  background: linear-gradient(135deg, var(--accent-bg) 0%, rgba(139, 181, 117, 0.08) 100%);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  margin-bottom: 32px;
}
.daily-banner-inner {
  display: flex;
  align-items: center;
  gap: 24px;
}
.daily-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--accent);
  letter-spacing: 1px;
  text-transform: uppercase;
  white-space: nowrap;
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  flex-shrink: 0;
}
.daily-img {
  width: 120px;
  height: 80px;
  object-fit: cover;
  border-radius: 10px;
  flex-shrink: 0;
  cursor: pointer;
  transition: transform 0.2s;
}
.daily-img:hover { transform: scale(1.05); }
.daily-info { flex: 1; min-width: 0; }
.daily-name {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.daily-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: 10px;
}
.daily-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 16px;
  background: var(--accent);
  color: var(--text-on-accent);
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
}
.daily-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px var(--accent-bg);
}

/* ====== 通知徽标 ====== */
.notif-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  background: var(--danger);
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ====== 标签编辑器 ====== */
.tag-editor-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.tag-tags-display {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 40px;
  padding: 12px;
  background: var(--bg-input);
  border-radius: 10px;
  border: 1px solid var(--border-lighter);
}
.tag-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  background: var(--accent-bg);
  border: 1px solid var(--accent);
  border-radius: 20px;
  font-size: 12px;
  color: var(--accent);
  font-weight: 500;
}
.tag-remove {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: transparent;
  border: none;
  color: var(--accent);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  font-size: 14px;
  line-height: 1;
}
.tag-remove:hover { background: rgba(139, 181, 117, 0.2); }
.tag-empty {
  font-size: 13px;
  color: var(--text-placeholder);
}
.tag-input-row {
  display: flex;
  gap: 8px;
  align-items: center;
}
.tag-add-btn {
  padding: 6px 16px;
  background: var(--accent);
  color: var(--text-on-accent);
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
  flex-shrink: 0;
}
.tag-add-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px var(--accent-bg);
}
.tag-add-btn:disabled { opacity: 0.5; cursor: not-allowed; }

/* 详情弹窗标签样式 */
.d-tag-cloud {
  background: rgba(100, 160, 200, 0.12);
  color: var(--info);
  cursor: default;
}
.d-tag-plus {
  background: var(--bg-input);
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s;
}
.d-tag-plus:hover {
  background: var(--accent-bg);
  color: var(--accent);
  border-color: var(--accent);
}

/* ====== VIP 解锁对话框（由 VipUnlockDialog 组件管理） ====== */
</style>
