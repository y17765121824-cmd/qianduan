<template>
  <div class="uc-root">
    <!-- 顶部导航 -->
    <nav class="uc-nav">
      <div class="nav-left">
        <button class="back-btn" @click="goBack">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
          </svg>
          <span>返回</span>
        </button>
        <div class="nav-title">用户中心</div>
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

    <!-- Tab 切换 -->
    <div class="uc-tabs">
      <button
        class="uc-tab"
        :class="{ active: activeTab === 'settings' }"
        @click="switchTab('settings')"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
        </svg>
        账号设置
      </button>
      <button
        class="uc-tab"
        :class="{ active: activeTab === 'likes' }"
        @click="switchTab('likes')"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
        我的点赞
        <span v-if="likeTotal > 0" class="tab-badge">{{ likeTotal }}</span>
      </button>
      <button
        class="uc-tab"
        :class="{ active: activeTab === 'downloads' }"
        @click="switchTab('downloads')"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
        下载记录
      </button>
      <button
        class="uc-tab"
        :class="{ active: activeTab === 'favorites' }"
        @click="switchTab('favorites')"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
        </svg>
        我的收藏
        <span v-if="favTotal > 0" class="tab-badge">{{ favTotal }}</span>
      </button>
    </div>

    <!-- 主体内容 -->
    <div class="uc-container" v-loading="loading">
      <!-- 左侧：用户卡片 -->
      <aside class="uc-aside">
        <div class="user-card">
          <div class="user-avatar-lg">
            {{ (userInfo.nickname || userInfo.username || 'U').charAt(0).toUpperCase() }}
            <span v-if="userInfo.isActive" class="vip-crown-badge" title="VIP 会员">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                <path d="M5 16L3 7l5.5 4L12 4l3.5 7L21 7l-2 9H5zm0 2h14v2H5v-2z"/>
              </svg>
            </span>
          </div>
          <div class="user-name">
            {{ userInfo.nickname || userInfo.username }}
            <span v-if="userInfo.isActive" class="vip-tag-sm">{{ userInfo.shortName || 'VIP' }}</span>
          </div>
          <div class="user-account">@{{ userInfo.username }}</div>

          <!-- VIP 状态与余额 -->
          <div class="user-vip-box" :class="{ active: userInfo.isActive }">
            <div class="vip-status-row">
              <div class="vip-status-icon">
                <svg v-if="userInfo.isActive" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M5 16L3 7l5.5 4L12 4l3.5 7L21 7l-2 9H5zm0 2h14v2H5v-2z"/></svg>
                <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              </div>
              <div class="vip-status-text">
                <div class="vip-status-label">{{ userInfo.isActive ? (userInfo.shortName || 'VIP 会员') : '普通用户' }}</div>
                <div class="vip-status-desc">{{ userInfo.isActive ? '已解锁全部专享内容' : '开通后可观看 VIP 视频' }}</div>
              </div>
            </div>

            <!-- VIP 详情：到期时间 / 今日下载配额 -->
            <div v-if="userInfo.isActive" class="vip-detail-list">
              <div class="vip-detail-row">
                <span class="vd-label">套餐名称</span>
                <span class="vd-value">{{ userInfo.planName || '-' }}</span>
              </div>
              <div class="vip-detail-row">
                <span class="vd-label">到期时间</span>
                <span class="vd-value">
                  <template v-if="userInfo.permanent">永久有效</template>
                  <template v-else>{{ formatTime(userInfo.expireTime) }}</template>
                </span>
              </div>
              <div class="vip-detail-row">
                <span class="vd-label">今日视频下载</span>
                <span class="vd-value">
                  <template v-if="userInfo.dailyVideoLimit < 0">无限制</template>
                  <template v-else>{{ userInfo.todayRemainingQuota }} / {{ userInfo.dailyVideoLimit }} 次</template>
                </span>
              </div>
            </div>

            <div class="vip-balance-row">
              <span class="balance-label">账户余额</span>
              <span class="balance-num">¥{{ Number(userInfo.balance || 0).toFixed(2) }}</span>
            </div>
            <button v-if="!userInfo.isActive" class="uc-vip-btn" @click="goUnlockVip">开通 VIP</button>
            <button v-else class="uc-vip-btn uc-vip-btn-outline" @click="goUnlockVip">升级 / 续费</button>
            <button class="uc-recharge-btn" @click="openRecharge">充值余额</button>
          </div>

          <div class="user-meta">
            <div class="meta-row">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              <span>{{ formatTime(userInfo.createTime) }}</span>
            </div>
            <div class="meta-row">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
              <span>ID: #{{ userInfo.id }}</span>
            </div>
            <div class="meta-row">
              <span class="status-tag" :class="userInfo.isEnabled ? 'on' : 'off'">
                {{ userInfo.isEnabled ? '账号正常' : '账号已禁用' }}
              </span>
            </div>
          </div>
        </div>
      </aside>

      <!-- 右侧：操作区 -->
      <section class="uc-main">
        <!-- ====== 账号设置 Tab ====== -->
        <template v-if="activeTab === 'settings'">
        <!-- 修改昵称 -->
        <div class="panel">
          <div class="panel-header">
            <div class="panel-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </div>
            <div>
              <div class="panel-title">修改昵称</div>
              <div class="panel-desc">设置一个展示给其他人的名称</div>
            </div>
          </div>
          <div class="panel-body">
            <div class="form-row">
              <el-input v-model="profileForm.nickname" placeholder="请输入新昵称" clearable maxlength="20" show-word-limit />
            </div>
            <div class="form-actions">
              <button class="uc-btn uc-btn-primary" :disabled="profileSaving" @click="saveProfile">
                {{ profileSaving ? '保存中...' : '保存昵称' }}
              </button>
            </div>
          </div>
        </div>

        <!-- 修改密码 -->
        <div class="panel">
          <div class="panel-header">
            <div class="panel-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
            </div>
            <div>
              <div class="panel-title">修改密码</div>
              <div class="panel-desc">建议定期更换密码以保证账号安全</div>
            </div>
          </div>
          <div class="panel-body">
            <div class="form-row">
              <el-input v-model="passwordForm.oldPassword" type="password" placeholder="原密码" show-password />
            </div>
            <div class="form-row">
              <el-input v-model="passwordForm.newPassword" type="password" placeholder="新密码（至少6位）" show-password />
            </div>
            <div class="form-row">
              <el-input v-model="passwordForm.confirmPassword" type="password" placeholder="确认新密码" show-password />
            </div>
            <div class="form-actions">
              <button class="uc-btn uc-btn-primary" :disabled="passwordSaving" @click="savePassword">
                {{ passwordSaving ? '保存中...' : '修改密码' }}
              </button>
            </div>
          </div>
        </div>

        <!-- 退出登录 -->
        <div class="panel panel-danger">
          <div class="panel-header">
            <div class="panel-icon danger">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
            </div>
            <div>
              <div class="panel-title">退出登录</div>
              <div class="panel-desc">退出当前账号，需要重新登录</div>
            </div>
          </div>
          <div class="panel-body">
            <div class="form-actions">
              <button class="uc-btn uc-btn-danger" @click="handleLogout">退出登录</button>
            </div>
          </div>
        </div>
        </template>

        <!-- ====== 我的点赞 Tab ====== -->
        <template v-else-if="activeTab === 'likes'">
          <div class="panel likes-panel">
            <div class="panel-header">
              <div class="panel-icon">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              </div>
              <div>
                <div class="panel-title">我的点赞</div>
                <div class="panel-desc">你点赞过的所有作品（共 {{ likeTotal }} 个）</div>
              </div>
            </div>
            <div class="panel-body">
              <div v-loading="likeLoading" class="likes-wrap">
                <div v-if="likeList.length === 0 && !likeLoading" class="likes-empty">
                  <div class="empty-circle">
                    <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                    </svg>
                  </div>
                  <h3>暂无点赞</h3>
                  <p>去首页点赞喜欢的作品吧</p>
                </div>

                <div v-for="img in likeList" :key="img.id" class="like-card">
                  <div class="like-media">
                    <video v-if="isVideo(img.imagePath)" :src="img.imagePath" muted preload="metadata" />
                    <img v-else :src="img.imagePath" :alt="img.imageName" />
                    <span v-if="isVideo(img.imagePath)" class="like-tag">视频</span>
                  </div>
                  <div class="like-info">
                    <div class="like-name" :title="img.imageName">{{ img.imageName }}</div>
                    <div class="like-meta">
                      <span class="like-cat">{{ getCategoryLabel(img.imageCategory) }}</span>
                      <span class="like-divider">·</span>
                      <span>{{ formatSize(img.fileSize) }}</span>
                      <span class="like-divider">·</span>
                      <span>{{ img.likeCount || 0 }} 赞</span>
                    </div>
                    <button
                      class="uc-btn uc-btn-danger-outline"
                      :disabled="likePending[img.id]"
                      @click="unlikeImage(img)"
                    >
                      {{ likePending[img.id] ? '取消中...' : '取消点赞' }}
                    </button>
                  </div>
                </div>
              </div>

              <div class="likes-pagination" v-if="likeTotal > likePageSize">
                <el-pagination
                  v-model:current-page="likePageNum"
                  :page-size="likePageSize"
                  :total="likeTotal"
                  layout="prev, pager, next"
                  background
                  @current-change="loadMyLikes"
                />
              </div>
            </div>
          </div>
        </template>

        <!-- ====== 下载记录 Tab ====== -->
        <template v-else-if="activeTab === 'downloads'">
          <div class="panel">
            <div class="panel-header">
              <div class="panel-icon">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
              </div>
              <div>
                <div class="panel-title">下载记录</div>
                <div class="panel-desc">你下载过的所有资源</div>
              </div>
            </div>
            <div class="panel-body">
              <div v-loading="downloadLoading" class="downloads-list">
                <div v-if="downloadList.length === 0 && !downloadLoading" class="downloads-empty">
                  <div class="empty-circle">
                    <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                  </div>
                  <h3>暂无下载</h3>
                  <p>去首页下载资源后这里会显示记录</p>
                </div>
                <div v-for="rec in downloadList" :key="rec.id" class="download-item">
                  <div class="download-icon">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                  </div>
                  <div class="download-info">
                    <div class="download-name">{{ rec.imageName || '未知资源' }}</div>
                    <div class="download-meta">
                      <span class="download-cat">{{ getCategoryLabel(rec.imageCategory) }}</span>
                      <span class="download-divider">·</span>
                      <span class="download-time">{{ formatTime(rec.downloadTime) }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="likes-pagination" v-if="downloadTotal > downloadPageSize">
                <el-pagination
                  v-model:current-page="downloadPageNum"
                  :page-size="downloadPageSize"
                  :total="downloadTotal"
                  layout="prev, pager, next"
                  background
                  @current-change="loadDownloads"
                />
              </div>
            </div>
          </div>
        </template>

        <!-- ====== 我的收藏 Tab ====== -->
        <template v-else-if="activeTab === 'favorites'">
          <div class="panel favorites-panel">
            <div class="panel-header">
              <div class="panel-icon" style="color: var(--warning);">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
                </svg>
              </div>
              <div>
                <div class="panel-title">我的收藏</div>
                <div class="panel-desc">你收藏的所有资源（共 {{ favTotal }} 个）</div>
              </div>
            </div>
            <div class="panel-body">
              <div v-loading="favLoading" class="likes-wrap">
                <div v-if="favList.length === 0 && !favLoading" class="likes-empty">
                  <div class="empty-circle">
                    <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
                    </svg>
                  </div>
                  <h3>暂无收藏</h3>
                  <p>在首页长按图片或点击右上角星号即可收藏</p>
                </div>
                <div v-for="img in favList" :key="img.id" class="like-card">
                  <div class="like-media">
                    <video v-if="isVideo(img.imagePath)" :src="img.imagePath" muted preload="metadata" />
                    <img v-else :src="img.imagePath" :alt="img.imageName" />
                    <span v-if="isVideo(img.imagePath)" class="like-tag">视频</span>
                  </div>
                  <div class="like-info">
                    <div class="like-name" :title="img.imageName">{{ img.imageName }}</div>
                    <div class="like-meta">
                      <span class="like-cat">{{ getCategoryLabel(img.imageCategory) }}</span>
                      <span class="like-divider">·</span>
                      <span>{{ formatSize(img.fileSize) }}</span>
                      <span class="like-divider">·</span>
                      <span>{{ img.likeCount || 0 }} 赞</span>
                    </div>
                    <button
                      class="uc-btn uc-btn-ghost-outline"
                      @click="removeFavorite(img)"
                    >
                      取消收藏
                    </button>
                  </div>
                </div>
              </div>
              <div class="likes-pagination" v-if="favTotal > favPageSize">
                <el-pagination
                  v-model:current-page="favPageNum"
                  :page-size="favPageSize"
                  :total="favTotal"
                  layout="prev, pager, next"
                  background
                  @current-change="loadFavorites"
                />
              </div>
            </div>
          </div>
        </template>
      </section>
    </div>

    <!-- 充值对话框 -->
    <el-dialog v-model="rechargeVisible" title="余额充值" width="420px">
      <div class="recharge-body">
        <div class="recharge-balance">
          <span>当前余额</span>
          <span class="rb-num">¥{{ Number(userInfo.balance || 0).toFixed(2) }}</span>
        </div>
        <div class="recharge-amount-label">选择充值金额</div>
        <div class="recharge-quick">
          <button
            v-for="amt in RECHARGE_AMOUNTS"
            :key="amt"
            class="recharge-quick-btn"
            :class="{ active: rechargeAmount === amt }"
            @click="rechargeAmount = amt"
          >¥{{ amt }}</button>
        </div>
        <div class="recharge-custom">
          <span>自定义金额</span>
          <el-input-number v-model="rechargeAmount" :min="1" :max="10000" :precision="2" :step="10" />
        </div>
        <p class="recharge-tip">演示环境：点击确认即模拟支付到账，无需真实付款</p>
      </div>
      <template #footer>
        <button class="uc-btn uc-btn-primary" :disabled="rechargeSaving" @click="confirmRecharge">
          {{ rechargeSaving ? '充值中...' : '确认充值 ¥' + Number(rechargeAmount).toFixed(2) }}
        </button>
      </template>
    </el-dialog>

    <!-- VIP 解锁对话框 -->
    <VipUnlockDialog
      v-model="vipUnlockVisible"
      :vipPlans="vipPlans"
      :balance="Number(userInfo.balance || 0)"
      :currentVipLevel="userInfo.vipLevel"
      :isCurrentVip="userInfo.isActive"
      @unlock-success="handleVipUnlockSuccess"
      @need-recharge="handleVipNeedRecharge"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getUser, setUser, logout } from '../utils/auth'
import { getTheme, toggleTheme, THEMES } from '../utils/theme'
import { VIDEO_EXTS, CATEGORY_LABEL_MAP, RECHARGE_AMOUNTS } from '../utils/constants'
import { formatSize, isVideo, getCategoryLabel, formatTime } from '../utils/helpers'
import VipUnlockDialog from '../components/VipUnlockDialog.vue'
import api from '../utils/request'

const emit = defineEmits(['back', 'need-login'])

const loading = ref(false)
const userInfo = reactive({
  id: null,
  username: '',
  nickname: '',
  createTime: null,
  isEnabled: 1,
  // VIP 多档套餐状态字段（与后端 buildVipStatus 返回一致）
  vipLevel: 0,
  isActive: false,
  planName: null,
  shortName: null,
  expireTime: null,
  permanent: false,
  todayVideoDownloadCount: 0,
  todayRemainingQuota: 0,
  dailyVideoLimit: 0,
  balance: 0
})

const profileForm = reactive({ nickname: '' })
const profileSaving = ref(false)

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})
const passwordSaving = ref(false)

// Tab 切换：'settings' 账号设置 | 'likes' 我的点赞
const activeTab = ref('settings')

// 我的点赞
const likeList = ref([])
const likeTotal = ref(0)
const likePageNum = ref(1)
const likePageSize = ref(12)
const likeLoading = ref(false)
const likePending = ref({})

// 下载记录
const downloadList = ref([])
const downloadTotal = ref(0)
const downloadPageNum = ref(1)
const downloadPageSize = ref(12)
const downloadLoading = ref(false)

// 我的收藏
const favList = ref([])
const favTotal = ref(0)
const favPageNum = ref(1)
const favPageSize = ref(12)
const favLoading = ref(false)
const favPending = ref({})

// 视频扩展名 / 分类标签 / 工具函数均来自共享模块

// 主题
const isDark = ref(getTheme() === THEMES.DARK)
function handleToggleTheme () {
  const next = toggleTheme()
  isDark.value = next === THEMES.DARK
  ElMessage.success(next === THEMES.DARK ? '已切换到深色主题' : '已切换到浅色主题')
}

function goBack () {
  emit('back')
}

// formatTime 来自共享模块

// 切换 Tab
function switchTab (tab) {
  if (activeTab.value === tab) return
  activeTab.value = tab
  if (tab === 'likes' && likeList.value.length === 0) {
    likePageNum.value = 1
    loadMyLikes()
  }
  if (tab === 'downloads' && downloadList.value.length === 0) {
    downloadPageNum.value = 1
    loadDownloads()
  }
  if (tab === 'favorites' && favList.value.length === 0) {
    favPageNum.value = 1
    loadFavorites()
  }
}

// 加载我的点赞列表
async function loadMyLikes () {
  likeLoading.value = true
  try {
    const { data } = await api.get('/api/images/my-likes', {
      params: { pageNum: likePageNum.value, pageSize: likePageSize.value }
    })
    if (data.code === 200 && data.data) {
      likeList.value = data.data.records || []
      likeTotal.value = data.data.total || 0
    } else {
      ElMessage.error(data.message || '加载点赞列表失败')
    }
  } catch (e) {
    ElMessage.error('加载点赞列表失败')
  } finally {
    likeLoading.value = false
  }
}

// 加载下载记录
async function loadDownloads () {
  downloadLoading.value = true
  try {
    const { data } = await api.get('/api/images/my-downloads', {
      params: { pageNum: downloadPageNum.value, pageSize: downloadPageSize.value }
    })
    if (data.code === 200 && data.data) {
      downloadList.value = data.data.records || []
      downloadTotal.value = data.data.total || 0
    } else {
      ElMessage.error(data.message || '加载下载记录失败')
    }
  } catch (e) {
    ElMessage.error('加载下载记录失败')
  } finally {
    downloadLoading.value = false
  }
}

// 加载我的收藏
async function loadFavorites () {
  favLoading.value = true
  try {
    const { data } = await api.get('/api/images/my-favorites', {
      params: { pageNum: favPageNum.value, pageSize: favPageSize.value }
    })
    if (data.code === 200 && data.data) {
      favList.value = data.data.records || []
      favTotal.value = data.data.total || 0
    } else {
      ElMessage.error(data.message || '加载收藏列表失败')
    }
  } catch (e) {
    ElMessage.error('加载收藏列表失败')
  } finally {
    favLoading.value = false
  }
}

// 取消收藏
async function removeFavorite (img) {
  if (!img || !img.id) return
  if (favPending.value[img.id]) return
  try {
    await ElMessageBox.confirm(`确定取消收藏「${img.imageName}」吗？`, '取消收藏', {
      confirmButtonText: '确认',
      cancelButtonText: '再想想',
      type: 'warning'
    })
  } catch (e) {
    return
  }
  favPending.value[img.id] = true
  try {
    const { data } = await api.post(`/api/images/unlike/${img.id}`)
    if (data.code === 200) {
      ElMessage.success('已取消收藏')
      favList.value = favList.value.filter(i => i.id !== img.id)
      favTotal.value = Math.max(0, favTotal.value - 1)
      if (favList.value.length === 0 && favPageNum.value > 1) {
        favPageNum.value--
        loadFavorites()
      }
    } else {
      ElMessage.error(data.message || '取消收藏失败')
    }
  } catch (e) {
    ElMessage.error('取消收藏失败')
  } finally {
    favPending.value[img.id] = false
  }
}

// 取消点赞
async function unlikeImage (img) {
  if (!img || !img.id) return
  if (likePending.value[img.id]) return
  try {
    await ElMessageBox.confirm(`确定取消点赞「${img.imageName}」吗？`, '取消点赞', {
      confirmButtonText: '确认',
      cancelButtonText: '再想想',
      type: 'warning'
    })
  } catch (e) {
    return
  }
  likePending.value[img.id] = true
  try {
    const { data } = await api.post(`/api/images/unlike/${img.id}`)
    if (data.code === 200) {
      ElMessage.success('已取消点赞')
      // 从列表中移除
      likeList.value = likeList.value.filter(i => i.id !== img.id)
      likeTotal.value = Math.max(0, likeTotal.value - 1)
      // 若当前页删空且不是第一页，回到上一页重新加载
      if (likeList.value.length === 0 && likePageNum.value > 1) {
        likePageNum.value--
        loadMyLikes()
      }
    } else {
      ElMessage.error(data.message || '取消点赞失败')
    }
  } catch (e) {
    ElMessage.error('取消点赞失败')
  } finally {
    likePending.value[img.id] = false
  }
}

// ==================== VIP 与余额 ====================
const rechargeVisible = ref(false)
const rechargeAmount = ref(50)
const rechargeSaving = ref(false)
const vipUnlockVisible = ref(false)

// 多档套餐列表（来自后端 /api/auth/vip-info）
const vipPlans = ref([])

// 拉取最新 VIP 套餐列表 + 当前用户状态
async function refreshVipStatus () {
  try {
    const { data } = await api.get('/api/auth/vip-info')
    if (data.code === 200 && data.data) {
      vipPlans.value = (data.data.plans || []).map(p => ({
        ...p,
        price: Number(p.price)
      }))
      // 同步用户 VIP 状态字段
      userInfo.vipLevel = data.data.vipLevel || 0
      userInfo.isActive = data.data.isActive === true
      userInfo.planName = data.data.planName || null
      userInfo.shortName = data.data.shortName || null
      userInfo.expireTime = data.data.expireTime || null
      userInfo.permanent = data.data.permanent === true
      userInfo.todayVideoDownloadCount = data.data.todayVideoDownloadCount || 0
      userInfo.todayRemainingQuota = data.data.todayRemainingQuota || 0
      userInfo.dailyVideoLimit = data.data.dailyVideoLimit || 0
      userInfo.balance = Number(data.data.balance) || 0
    }
  } catch (e) { /* 静默 */ }
}

// 打开 VIP 开通对话框
function goUnlockVip () {
  // 打开前刷新一次状态，确保余额和套餐最新
  refreshVipStatus()
  vipUnlockVisible.value = true
}

// 打开充值对话框
function openRecharge () {
  rechargeVisible.value = true
}

// 确认充值
async function confirmRecharge () {
  const amount = Number(rechargeAmount.value)
  if (!amount || amount <= 0) {
    ElMessage.warning('请输入有效的充值金额')
    return
  }
  if (amount > 10000) {
    ElMessage.warning('单次充值不能超过 10000 元')
    return
  }
  rechargeSaving.value = true
  try {
    const { data } = await api.post('/api/auth/recharge', { amount })
    if (data.code === 200 && data.data) {
      userInfo.balance = data.data.balance
      // 同步本地缓存
      const cached = getUser() || {}
      setUser({ ...cached, balance: data.data.balance })
      rechargeVisible.value = false
      ElMessage.success(`充值成功，到账 ¥${Number(data.data.rechargeAmount).toFixed(2)}`)
    } else {
      ElMessage.error(data.message || '充值失败')
    }
  } catch (e) {
    ElMessage.error('充值失败')
  } finally {
    rechargeSaving.value = false
  }
}

// 同步 VIP 状态到 userInfo 和本地缓存
function applyVipStatus (data) {
  userInfo.balance = Number(data.balance) || 0
  userInfo.vipLevel = data.vipLevel || 0
  userInfo.isActive = data.isActive === true
  userInfo.planName = data.planName || null
  userInfo.shortName = data.shortName || null
  userInfo.expireTime = data.expireTime || null
  userInfo.permanent = data.permanent === true
  userInfo.todayVideoDownloadCount = data.todayVideoDownloadCount || 0
  userInfo.todayRemainingQuota = data.todayRemainingQuota || 0
  userInfo.dailyVideoLimit = data.dailyVideoLimit || 0
  // 同步本地缓存
  const cached = getUser() || {}
  setUser({
    ...cached,
    vipLevel: userInfo.vipLevel,
    vipExpireTime: userInfo.expireTime,
    balance: userInfo.balance
  })
}

// VIP 开通成功（来自共享组件事件）
function handleVipUnlockSuccess (data) {
  applyVipStatus(data)
  vipUnlockVisible.value = false
  ElMessage.success(data.message || 'VIP 开通成功')
}

// VIP 余额不足需要充值
function handleVipNeedRecharge () {
  vipUnlockVisible.value = false
  openRecharge()
}

async function loadUserInfo () {
  loading.value = true
  try {
    const { data } = await api.get('/api/auth/me')
    if (data.code === 200 && data.data) {
      Object.assign(userInfo, data.data)
      profileForm.nickname = data.data.nickname || ''
      // 同步本地缓存的用户信息（含 VIP 多档字段）
      const cached = getUser() || {}
      setUser({
        ...cached,
        userId: data.data.id,
        username: data.data.username,
        nickname: data.data.nickname,
        vipLevel: data.data.vipLevel || 0,
        vipExpireTime: data.data.expireTime || null,
        balance: data.data.balance
      })
    } else {
      ElMessage.error(data.message || '获取用户信息失败')
    }
  } catch (e) {
    ElMessage.error('获取用户信息失败')
  } finally {
    loading.value = false
  }
}

async function saveProfile () {
  const nickname = profileForm.nickname.trim()
  if (!nickname) {
    ElMessage.warning('昵称不能为空')
    return
  }
  profileSaving.value = true
  try {
    const { data } = await api.put('/api/auth/profile', { nickname })
    if (data.code === 200 && data.data) {
      userInfo.nickname = data.data.nickname
      // 同步本地缓存
      const cached = getUser() || {}
      setUser({ ...cached, nickname: data.data.nickname })
      ElMessage.success('昵称修改成功')
    } else {
      ElMessage.error(data.message || '修改失败')
    }
  } catch (e) {
    ElMessage.error('修改失败')
  } finally {
    profileSaving.value = false
  }
}

async function savePassword () {
  const { oldPassword, newPassword, confirmPassword } = passwordForm
  if (!oldPassword || !newPassword || !confirmPassword) {
    ElMessage.warning('请填写完整密码信息')
    return
  }
  if (newPassword.length < 6) {
    ElMessage.warning('新密码长度不能少于6位')
    return
  }
  if (newPassword !== confirmPassword) {
    ElMessage.warning('两次输入的新密码不一致')
    return
  }
  passwordSaving.value = true
  try {
    const { data } = await api.put('/api/auth/password', { oldPassword, newPassword })
    if (data.code === 200) {
      ElMessage.success('密码修改成功')
      passwordForm.oldPassword = ''
      passwordForm.newPassword = ''
      passwordForm.confirmPassword = ''
    } else {
      ElMessage.error(data.message || '修改失败')
    }
  } catch (e) {
    ElMessage.error('修改失败')
  } finally {
    passwordSaving.value = false
  }
}

async function handleLogout () {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '退出确认', {
      confirmButtonText: '确认退出',
      cancelButtonText: '取消',
      type: 'warning'
    })
  } catch (e) {
    return
  }
  logout()
  ElMessage.success('已退出登录')
  emit('need-login')
}

onMounted(() => {
  loadUserInfo()
  refreshVipStatus()
  // 预加载点赞总数（用于 tab 徽章显示），不展开列表
  api.get('/api/images/my-likes', { params: { pageNum: 1, pageSize: 1 } })
    .then(({ data }) => {
      if (data.code === 200 && data.data) {
        likeTotal.value = data.data.total || 0
      }
    })
    .catch(() => { /* 静默 */ })
  // 预加载下载记录总数
  api.get('/api/images/my-downloads', { params: { pageNum: 1, pageSize: 1 } })
    .then(({ data }) => {
      if (data.code === 200 && data.data) {
        // 无需额外处理
      }
    })
    .catch(() => { /* 静默 */ })
})
</script>

<style scoped>
.uc-root {
  min-height: 100vh;
  background: var(--bg-base);
  color: var(--text-regular);
  display: flex;
  flex-direction: column;
}

/* 顶部导航 */
.uc-nav {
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
  gap: 20px;
}
.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: 999px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.25s;
  font-family: inherit;
  font-size: 13px;
}
.back-btn:hover {
  background: var(--bg-input-hover);
  border-color: var(--accent);
  color: var(--accent);
}
.nav-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: 0.5px;
}
.nav-right {
  display: flex;
  gap: 10px;
  align-items: center;
}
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
  transition: all 0.25s;
}
.theme-toggle:hover {
  background: var(--bg-input-hover);
  border-color: var(--accent);
  color: var(--accent);
  transform: rotate(15deg);
}

/* 主体 */
.uc-container {
  flex: 1;
  display: flex;
  gap: 32px;
  padding: 40px 48px 60px;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

/* 左侧用户卡片 */
.uc-aside {
  width: 280px;
  flex-shrink: 0;
}
.user-card {
  padding: 32px 24px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-lighter);
  border-radius: 16px;
  text-align: center;
  position: sticky;
  top: 100px;
}
.user-avatar-lg {
  position: relative;
  width: 80px;
  height: 80px;
  margin: 0 auto 16px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: 700;
  color: var(--text-on-accent);
  background: linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%);
  box-shadow: 0 8px 20px var(--accent-bg);
  user-select: none;
}
.user-name {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 4px;
}
.user-account {
  font-size: 13px;
  color: var(--text-muted);
  margin-bottom: 20px;
}
.user-meta {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 20px;
  border-top: 1px solid var(--border-lighter);
  text-align: left;
}
.meta-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-secondary);
}
.meta-row svg {
  color: var(--text-muted);
  flex-shrink: 0;
}
.status-tag {
  display: inline-block;
  padding: 3px 10px;
  font-size: 11px;
  font-weight: 600;
  border-radius: 6px;
}
.status-tag.on {
  background: var(--accent-bg);
  color: var(--accent);
}
.status-tag.off {
  background: rgba(200, 100, 90, 0.15);
  color: var(--danger);
}

/* 右侧面板 */
.uc-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.panel {
  background: var(--bg-elevated);
  border: 1px solid var(--border-lighter);
  border-radius: 16px;
  overflow: hidden;
}
.panel-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border-lighter);
}
.panel-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: var(--accent-bg);
  color: var(--accent);
  flex-shrink: 0;
}
.panel-icon.danger {
  background: rgba(200, 100, 90, 0.12);
  color: var(--danger);
}
.panel-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
}
.panel-desc {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 2px;
}
.panel-body {
  padding: 20px 24px;
}
.form-row {
  margin-bottom: 14px;
}
.form-row:last-child {
  margin-bottom: 0;
}
.form-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

/* 按钮 */
.uc-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 40px;
  padding: 0 20px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s;
  font-family: inherit;
  border: none;
  letter-spacing: 0.3px;
}
.uc-btn-primary {
  background: linear-gradient(180deg, var(--accent) 0%, var(--accent-dark) 100%);
  color: var(--text-on-accent);
  box-shadow: 0 2px 8px var(--accent-bg);
}
.uc-btn-primary:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 14px var(--accent-bg);
}
.uc-btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.uc-btn-danger {
  background: rgba(200, 100, 90, 0.12);
  border: 1px solid rgba(200, 100, 90, 0.3);
  color: var(--danger);
}
.uc-btn-danger:hover {
  background: rgba(200, 100, 90, 0.2);
  border-color: var(--danger);
}
.uc-btn-danger-outline {
  background: transparent;
  border: 1px solid var(--border-color);
  color: var(--text-muted);
  height: 32px;
  padding: 0 14px;
  font-size: 12px;
  margin-top: 8px;
}
.uc-btn-danger-outline:hover:not(:disabled) {
  border-color: var(--danger);
  color: var(--danger);
  background: rgba(200, 100, 90, 0.08);
}
.uc-btn-danger-outline:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Tab 切换栏 */
.uc-tabs {
  display: flex;
  gap: 8px;
  padding: 16px 48px 0;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}
.uc-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 10px 10px 0 0;
  border-bottom: 2px solid transparent;
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s;
  font-family: inherit;
  letter-spacing: 0.3px;
}
.uc-tab:hover {
  color: var(--text-regular);
  background: var(--bg-hover);
}
.uc-tab.active {
  color: var(--accent);
  border-bottom-color: var(--accent);
  background: var(--bg-elevated);
}
.tab-badge {
  min-width: 18px;
  height: 18px;
  padding: 0 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
  border-radius: 999px;
  background: var(--accent-bg);
  color: var(--accent);
}
.uc-tab.active .tab-badge {
  background: var(--accent);
  color: var(--text-on-accent);
}

/* ====== 我的点赞列表 ====== */
.likes-panel .panel-body {
  padding: 16px;
}
.likes-wrap {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  min-height: 120px;
}
.like-card {
  background: var(--bg-input);
  border: 1px solid var(--border-lighter);
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.25s;
  display: flex;
  flex-direction: column;
}
.like-card:hover {
  border-color: var(--accent);
  transform: translateY(-2px);
  box-shadow: var(--shadow-card);
}
.like-media {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  background: var(--bg-base);
  overflow: hidden;
}
.like-media img,
.like-media video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.like-tag {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 2px 8px;
  font-size: 10px;
  font-weight: 600;
  color: var(--text-on-accent);
  background: var(--danger);
  border-radius: 4px;
}
.like-info {
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.like-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 6px;
}
.like-meta {
  font-size: 11px;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.like-cat {
  color: var(--accent);
  font-weight: 600;
}
.like-divider {
  color: var(--border-color);
}

.likes-empty {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px 20px;
  color: var(--text-placeholder);
}
.likes-empty .empty-circle {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-input);
  margin-bottom: 16px;
  color: var(--text-placeholder);
}
.likes-empty h3 {
  font-size: 16px;
  color: var(--text-muted);
  margin: 0 0 4px;
  font-weight: 600;
}
.likes-empty p {
  font-size: 13px;
  color: var(--text-placeholder);
  margin: 0;
}
.likes-pagination {
  display: flex;
  justify-content: center;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--border-lighter);
}

/* 响应式 */
/* ====== 下载记录列表 ====== */
.downloads-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.downloads-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px 20px;
  color: var(--text-placeholder);
}
.downloads-empty .empty-circle {
  width: 64px; height: 64px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  background: var(--bg-input);
  margin-bottom: 16px;
  color: var(--text-placeholder);
}
.downloads-empty h3 { font-size: 16px; color: var(--text-muted); margin: 0 0 4px; font-weight: 600; }
.downloads-empty p { font-size: 13px; color: var(--text-placeholder); margin: 0; }

.download-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  background: var(--bg-input);
  border: 1px solid var(--border-lighter);
  border-radius: 12px;
  transition: border-color 0.2s;
}
.download-item:hover { border-color: var(--accent); }
.download-icon {
  width: 36px; height: 36px;
  display: flex; align-items: center; justify-content: center;
  border-radius: 8px;
  background: var(--accent-bg);
  color: var(--accent);
  flex-shrink: 0;
}
.download-info { flex: 1; min-width: 0; }
.download-name {
  font-size: 14px; font-weight: 600; color: var(--text-primary);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  margin-bottom: 4px;
}
.download-meta { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text-muted); }
.download-cat { color: var(--accent); font-weight: 500; }
.download-divider { color: var(--border-color); }

/* ====== 收藏按钮样式 ====== */
.uc-btn-ghost-outline {
  background: transparent;
  border: 1px solid var(--border-color);
  color: var(--text-muted);
  height: 32px; padding: 0 14px; font-size: 12px; margin-top: 8px;
}
.uc-btn-ghost-outline:hover:not(:disabled) {
  border-color: var(--warning); color: var(--warning); background: rgba(232, 179, 57, 0.08);
}

/* ====== 收藏面板 ====== */
.favorites-panel .panel-body { padding: 16px; }

@media (max-width: 900px) {
  .uc-container {
    flex-direction: column;
    padding: 24px;
    gap: 20px;
  }
  .uc-aside {
    width: 100%;
  }
  .user-card {
    position: static;
  }
  .uc-nav {
    padding: 14px 24px;
  }
  .uc-tabs {
    padding: 12px 24px 0;
  }
  .likes-wrap {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 12px;
  }
}

/* ================================================================
   VIP 状态卡 & 余额 & 充值 & 解锁对话框
   ================================================================ */
.vip-crown-badge {
  position: absolute;
  bottom: -2px;
  right: -2px;
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #2a1c00;
  background: linear-gradient(135deg, #e8b339 0%, #c98d1e 100%);
  border: 2px solid var(--bg-elevated);
  border-radius: 50%;
  box-shadow: 0 2px 6px rgba(232, 179, 57, 0.4);
}
.vip-tag-sm {
  display: inline-block;
  margin-left: 8px;
  padding: 2px 8px;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1px;
  color: #2a1c00;
  background: linear-gradient(135deg, #e8b339 0%, #c98d1e 100%);
  border-radius: 999px;
  vertical-align: middle;
}

.user-vip-box {
  margin: 18px 0;
  padding: 16px;
  border-radius: 14px;
  background: var(--bg-input);
  border: 1px solid var(--border-lighter);
}
.user-vip-box.active {
  background: linear-gradient(135deg, rgba(232, 179, 57, 0.12) 0%, rgba(232, 179, 57, 0.04) 100%);
  border-color: rgba(232, 179, 57, 0.3);
}
.vip-status-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}
.vip-status-icon {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: var(--bg-elevated);
}
.user-vip-box.active .vip-status-icon { color: #e8b339; }
.user-vip-box:not(.active) .vip-status-icon { color: var(--text-muted); }
.vip-status-label {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
}
.user-vip-box.active .vip-status-label { color: #e8b339; }
.vip-status-desc {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 2px;
}
.vip-balance-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  background: var(--bg-elevated);
  border-radius: 10px;
  margin-bottom: 12px;
}
.balance-label {
  font-size: 12px;
  color: var(--text-muted);
}
.balance-num {
  font-size: 18px;
  font-weight: 800;
  color: var(--accent);
}

/* VIP 详情列表（套餐名/到期/下载配额） */
.vip-detail-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
  background: var(--bg-elevated);
  border-radius: 10px;
  margin-bottom: 12px;
}
.vip-detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  padding: 3px 0;
}
.vd-label { color: var(--text-muted); }
.vd-value { color: var(--text-primary); font-weight: 600; }

.uc-vip-btn,
.uc-recharge-btn {
  width: 100%;
  height: 38px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s;
  font-family: inherit;
  margin-bottom: 8px;
}
.uc-vip-btn {
  background: linear-gradient(135deg, #e8b339 0%, #c98d1e 100%);
  border: none;
  color: #2a1c00;
  box-shadow: 0 4px 12px rgba(232, 179, 57, 0.3);
}
.uc-vip-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(232, 179, 57, 0.45); }
.uc-vip-btn.uc-vip-btn-outline {
  background: transparent;
  border: 1px solid rgba(232, 179, 57, 0.5);
  color: #e8b339;
  box-shadow: none;
}
.uc-vip-btn.uc-vip-btn-outline:hover {
  background: rgba(232, 179, 57, 0.08);
  box-shadow: none;
}
.uc-recharge-btn {
  background: transparent;
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
}
.uc-recharge-btn:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-bg-hover); }
.uc-recharge-btn { margin-bottom: 0; }

/* 充值对话框 */
.recharge-body { padding: 4px 0; }
.recharge-balance {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  background: var(--bg-input);
  border-radius: 12px;
  margin-bottom: 18px;
}
.recharge-balance span:first-child { font-size: 13px; color: var(--text-muted); }
.rb-num { font-size: 22px; font-weight: 800; color: var(--accent); }
.recharge-amount-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 10px;
}
.recharge-quick {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 16px;
}
.recharge-quick-btn {
  height: 44px;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  color: var(--text-regular);
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
}
.recharge-quick-btn:hover { border-color: var(--accent); color: var(--accent); }
.recharge-quick-btn.active {
  background: var(--accent-bg);
  border-color: var(--accent);
  color: var(--accent);
}
.recharge-custom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 14px;
  background: var(--bg-input);
  border-radius: 10px;
  margin-bottom: 12px;
}
.recharge-custom span { font-size: 13px; color: var(--text-muted); }
.recharge-tip {
  font-size: 11px;
  color: var(--text-placeholder);
  margin: 0;
  text-align: center;
}

/* VIP 解锁对话框样式由 VipUnlockDialog 组件提供 */
</style>
