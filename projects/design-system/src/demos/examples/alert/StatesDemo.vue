<script setup lang="ts">
import { computed, ref } from 'vue'

import { DocPlayground } from '../../../docs/components'
import {
  VisAlert,
  VisSegmented,
  type VisAlertType,
  type VisSegmentedOption,
} from '../../../index'

const activeType = ref<VisAlertType>('info')

const typeOptions: VisSegmentedOption[] = [
  { value: 'info', label: '信息' },
  { value: 'primary', label: '品牌' },
  { value: 'success', label: '成功' },
  { value: 'warning', label: '警告' },
  { value: 'danger', label: '危险' },
]

const stateConfig: Record<VisAlertType, { note: string; title: string; description: string }> = {
  info: {
    note: '中性辅助说明，用于展示背景信息、状态备注或不影响操作流的一般通知。',
    title: '当前展示为近 7 天汇总数据',
    description: '如需查看更早周期的历史审计记录，可切换顶部时间范围筛选器。',
  },
  primary: {
    note: '品牌强调提示，用于突出新能力指引、推荐配置或需要重点关注的功能公告。',
    title: '已支持按分支策略自动生成发布基线',
    description: '在流水线设置中开启后，每次合入主干将自动归档校验报告。',
  },
  success: {
    note: '正向结果确认，用于告知前置校验通过、同步完成或关键配置已生效。',
    title: '环境配置同步完成',
    description: '所有目标集群均已拉取最新密钥配置并完成健康检查。',
  },
  warning: {
    note: '潜在风险预警，用于提醒即将触发的限制、降级状态或需要提前干预的异常。',
    title: '证书将在 7 天后到期',
    description: '请尽快更新域名 TLS 证书并重新下发至入口网关，避免影响线上访问。',
  },
  danger: {
    note: '阻断性错误或严重告警，自动标记 role="alert" 以确保关键故障被立即感知。',
    title: '构建镜像签名校验失败，已阻断部署',
    description: '产物摘要与登记记录不一致，请核查构建环境并重新发起受信任构建。',
  },
}

const current = computed(() => stateConfig[activeType.value])
</script>

<template>
  <DocPlayground :max-width="640">
    <template #controls>
      <div class="alert-states-controls">
        <VisSegmented
          v-model="activeType"
          :options="typeOptions"
          size="md"
          :icon="false"
          aria-label="警告提示语义状态切换"
        />
        <p class="alert-states-controls__desc">{{ current.note }}</p>
      </div>
    </template>

    <div class="alert-states-stage">
      <VisAlert
        :type="activeType"
        :title="current.title"
        description
        :description-text="current.description"
        closeable
      />
    </div>
  </DocPlayground>
</template>

<style scoped>
.alert-states-controls {
  inline-size: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-12);
}

.alert-states-controls__desc {
  margin: 0;
  min-block-size: var(--font-text-md-line-height);
  color: var(--color-text-secondary);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
}

.alert-states-stage {
  inline-size: 100%;
  min-block-size: 96px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
