<template>
  <el-dialog v-model="visible" width="720px" :show-close="true" class="vip-unlock-dialog" @closed="handleClosed">
    <div class="vip-unlock-body">
      <div class="vu-crown">
        <svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor">
          <path d="M5 16L3 7l5.5 4L12 4l3.5 7L21 7l-2 9H5zm0 2h14v2H5v-2z"/>
        </svg>
      </div>
      <h3 class="vu-title">开通 VIP 会员</h3>
      <p class="vu-sub">图片资源无限下载 · 解锁视频分类</p>

      <!-- 套餐选择网格 -->
      <div class="vu-plans">
        <div
          v-for="plan in vipPlans"
          :key="plan.level"
          class="vu-plan"
          :class="{
            active: selectedPlanLevel === plan.level,
            'vu-plan-supreme': plan.unlimited,
            'vu-plan-current': currentVipLevel === plan.level && isCurrentVip
          }"
          @click="selectedPlanLevel = plan.level"
        >
          <div v-if="plan.unlimited" class="vu-plan-flag">推荐</div>
          <div v-if="currentVipLevel === plan.level && isCurrentVip" class="vu-plan-current-flag">当前</div>
          <div class="vu-plan-name">{{ plan.shortName }}</div>
          <div class="vu-plan-period">{{ plan.periodLabel }}</div>
          <div class="vu-plan-price">
            <span class="vu-plan-symbol">¥</span>
            <span class="vu-plan-num">{{ Number(plan.price).toFixed(0) }}</span>
          </div>
          <div class="vu-plan-quota">
            <template v-if="plan.unlimited">视频下载无限制</template>
            <template v-else>视频每日 {{ plan.dailyVideoLimit }} 次</template>
          </div>
          <div class="vu-plan-duration">
            <template v-if="plan.unlimited">永久有效</template>
            <template v-else>{{ plan.durationDays }} 天</template>
          </div>
        </div>
      </div>

      <!-- 通用权益说明 -->
      <div class="vu-perks">
        <div class="vu-perk"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>图片资源无限下载</div>
        <div class="vu-perk"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>解锁视频分类</div>
        <div class="vu-perk"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>支付后立即生效</div>
      </div>

      <div class="vu-pay-info">
        <div class="vu-pay-row">
          <span>当前余额</span>
          <span :class="{ 'vu-insufficient': !balanceEnough }">¥{{ Number(balance).toFixed(2) }}</span>
        </div>
        <div class="vu-pay-row">
          <span>{{ selectedPlan ? selectedPlan.shortName : '已选套餐' }}</span>
          <span>¥{{ selectedPlan ? Number(selectedPlan.price).toFixed(2) : '0.00' }}</span>
        </div>
        <div class="vu-pay-row vu-pay-result">
          <span>支付后余额</span>
          <span>{{ balanceEnough && selectedPlan ? '¥' + (Number(balance) - Number(selectedPlan.price)).toFixed(2) : '余额不足' }}</span>
        </div>
      </div>

      <button class="vu-confirm-btn" :disabled="unlocking || !balanceEnough || !selectedPlan" @click="handleConfirm">
        {{ unlocking ? '解锁中...' : (selectedPlan ? (balanceEnough ? '确认支付 ¥' + Number(selectedPlan.price).toFixed(2) + ' 开通' + selectedPlan.shortName : '余额不足，请先充值') : '请选择套餐') }}
      </button>
      <p class="vu-tip">支付后立即生效</p>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import api from '../utils/request'
import { DEFAULT_VIP_PLAN_LEVEL } from '../utils/constants'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  vipPlans: { type: Array, default: () => [] },
  balance: { type: Number, default: 0 },
  currentVipLevel: { type: Number, default: 0 },
  isCurrentVip: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'unlock-success', 'need-recharge'])

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v)
})

const unlocking = ref(false)
const selectedPlanLevel = ref(0)

// 当前选中套餐
const selectedPlan = computed(() =>
  props.vipPlans.find(p => p.level === selectedPlanLevel.value) || null
)

// 余额是否足够
const balanceEnough = computed(() => {
  if (!selectedPlan.value) return false
  return Number(props.balance) >= Number(selectedPlan.value.price)
})

// 初始化默认选中
watch(() => props.modelValue, (isOpen) => {
  if (isOpen) {
    if (!selectedPlanLevel.value || !props.vipPlans.find(p => p.level === selectedPlanLevel.value)) {
      const gold = props.vipPlans.find(p => p.level === DEFAULT_VIP_PLAN_LEVEL)
      selectedPlanLevel.value = gold ? gold.level : (props.vipPlans[0]?.level || 0)
    }
  }
})

function handleClosed () {
  selectedPlanLevel.value = 0
}

async function handleConfirm () {
  if (unlocking.value) return
  if (!selectedPlan.value) {
    ElMessage.warning('请选择要开通的套餐')
    return
  }
  if (!balanceEnough.value) {
    ElMessage.warning('余额不足，请先充值')
    emit('need-recharge')
    return
  }
  unlocking.value = true
  try {
    const { data } = await api.post('/api/auth/unlock-vip', { level: selectedPlan.value.level })
    if (data.code === 200 && data.data) {
      emit('unlock-success', data.data)
    } else {
      ElMessage.error(data.message || '开通失败')
    }
  } catch (e) {
    ElMessage.error('开通失败，请稍后重试')
  } finally {
    unlocking.value = false
  }
}
</script>

<style scoped>
.vip-unlock-body {
  text-align: center;
  padding: 8px;
}
.vu-crown {
  width: 60px; height: 60px;
  margin: 0 auto 12px;
  display: flex; align-items: center; justify-content: center;
  color: #e8b339;
  background: linear-gradient(135deg, rgba(232, 179, 57, 0.18) 0%, rgba(232, 179, 57, 0.06) 100%);
  border: 1px solid rgba(232, 179, 57, 0.3);
  border-radius: 16px;
}
.vu-title { font-size: 19px; font-weight: 700; color: var(--text-primary); margin: 0 0 4px; }
.vu-sub { font-size: 13px; color: var(--text-muted); margin: 0 0 16px; }

.vu-plans {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 18px;
}
.vu-plan {
  position: relative;
  padding: 16px 10px 14px;
  background: var(--bg-input);
  border: 1.5px solid var(--border-color);
  border-radius: 14px;
  text-align: center;
  cursor: pointer;
  transition: all 0.22s cubic-bezier(0.4, 0, 0.2, 1);
}
.vu-plan:hover { border-color: rgba(232, 179, 57, 0.5); transform: translateY(-2px); }
.vu-plan.active {
  border-color: #e8b339;
  background: linear-gradient(135deg, rgba(232, 179, 57, 0.12) 0%, rgba(232, 179, 57, 0.03) 100%);
  box-shadow: 0 6px 18px rgba(232, 179, 57, 0.18);
}
.vu-plan-supreme {
  background: linear-gradient(135deg, rgba(232, 179, 57, 0.08) 0%, rgba(232, 179, 57, 0.02) 100%);
}
.vu-plan-current { border-color: var(--accent); }
.vu-plan-flag {
  position: absolute; top: -8px; left: 50%; transform: translateX(-50%);
  padding: 2px 10px;
  background: linear-gradient(135deg, #e8b339 0%, #c98d1e 100%);
  color: #2a1c00; font-size: 10px; font-weight: 700;
  border-radius: 8px; letter-spacing: 0.5px; white-space: nowrap; z-index: 2;
}
.vu-plan-current-flag {
  position: absolute; top: -8px; right: 8px;
  padding: 2px 8px;
  background: var(--accent); color: var(--text-on-accent);
  font-size: 10px; font-weight: 700;
  border-radius: 8px; white-space: nowrap; z-index: 2;
}
.vu-plan-name { font-size: 14px; font-weight: 700; color: var(--text-primary); margin-bottom: 2px; }
.vu-plan-period { font-size: 11px; color: var(--text-muted); margin-bottom: 10px; }
.vu-plan-price { display: flex; align-items: baseline; justify-content: center; gap: 1px; margin-bottom: 10px; }
.vu-plan-symbol { font-size: 13px; font-weight: 600; color: #e8b339; }
.vu-plan-num { font-size: 26px; font-weight: 800; color: #e8b339; line-height: 1; }
.vu-plan-quota { font-size: 11px; color: var(--text-secondary); padding: 3px 0; margin-bottom: 4px; border-top: 1px dashed var(--border-lighter); }
.vu-plan-duration { font-size: 10px; color: var(--text-placeholder); }

.vu-perks {
  display: flex; flex-wrap: wrap; justify-content: center;
  gap: 8px 16px; margin-bottom: 18px;
}
.vu-perk { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text-secondary); }
.vu-perk svg { color: var(--accent); flex-shrink: 0; }

.vu-pay-info { padding: 14px 16px; background: var(--bg-input); border-radius: 12px; margin-bottom: 18px; }
.vu-pay-row { display: flex; justify-content: space-between; align-items: center; font-size: 13px; color: var(--text-secondary); padding: 5px 0; }
.vu-pay-row.vu-pay-result { border-top: 1px solid var(--border-lighter); margin-top: 4px; padding-top: 9px; font-weight: 600; color: var(--text-primary); }
.vu-insufficient { color: var(--danger); font-weight: 600; }

.vu-confirm-btn {
  width: 100%; height: 46px;
  background: linear-gradient(135deg, #e8b339 0%, #c98d1e 100%);
  border: none; border-radius: 12px;
  color: #2a1c00; font-size: 15px; font-weight: 700;
  cursor: pointer; transition: all 0.25s; font-family: inherit;
  box-shadow: 0 6px 18px rgba(232, 179, 57, 0.35);
}
.vu-confirm-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 10px 24px rgba(232, 179, 57, 0.5); }
.vu-confirm-btn:disabled { opacity: 0.55; cursor: not-allowed; box-shadow: none; }
.vu-tip { font-size: 11px; color: var(--text-placeholder); margin: 12px 0 0; }

@media (max-width: 720px) {
  .vu-plans { grid-template-columns: repeat(2, 1fr); }
}
</style>
