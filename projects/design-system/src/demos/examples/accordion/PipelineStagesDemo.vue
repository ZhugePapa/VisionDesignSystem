<script setup lang="ts">
import { computed, ref } from 'vue'

import { VisAccordion, VisAccordionItem, VisBadge, VisButton, type VisAccordionValue } from '../../../index'
import { AlertCircleIcon } from '../../../components/icons/generated/icons/AlertCircleIcon'
import { CheckCircleIcon } from '../../../components/icons/generated/icons/CheckCircleIcon'
import { ClockIcon } from '../../../components/icons/generated/icons/ClockIcon'
import { Loading01Icon } from '../../../components/icons/generated/icons/Loading01Icon'

type StageStatus = 'success' | 'failed' | 'running' | 'pending'

interface Stage {
  key: string
  name: string
  status: StageStatus
  duration: string
  log: string
}

const STATUS_META: Record<StageStatus, { label: string; color: 'green' | 'red' | 'blue' | 'grey'; tone: string }> = {
  success: { label: '成功', color: 'green', tone: 'var(--color-fg-success-primary)' },
  failed: { label: '失败', color: 'red', tone: 'var(--color-fg-danger-primary)' },
  running: { label: '运行中', color: 'blue', tone: 'var(--color-fg-brand-primary)' },
  pending: { label: '等待中', color: 'grey', tone: 'var(--color-fg-tertiary)' },
}

const stages: Stage[] = [
  { key: 'build', name: '构建', status: 'success', duration: '2m 14s', log: '$ pnpm install --frozen-lockfile\nDone in 38.2s\n$ pnpm build\nbuild completed · 1,204 modules' },
  { key: 'test', name: '单元测试', status: 'failed', duration: '3m 41s', log: '$ pnpm test --coverage\n FAIL  src/order/pricing.spec.ts\n  ● 优惠券叠加 › 满减与折扣同时生效\n    Expected: 188.00\n    Received: 198.00\nTests: 1 failed, 1,283 passed' },
  { key: 'scan', name: '安全扫描', status: 'running', duration: '1m 05s', log: '$ trivy fs --severity HIGH,CRITICAL .\nscanning dependencies… 62%' },
  { key: 'deploy', name: '部署到预发', status: 'pending', duration: '—', log: '等待前置阶段完成后自动开始。' },
]

const failedKeys = stages.filter((stage) => stage.status === 'failed').map((stage) => stage.key)
const open = ref<VisAccordionValue>(failedKeys)

const openCount = computed(() => (Array.isArray(open.value) ? open.value.length : 0))

function iconFor(status: StageStatus) {
  if (status === 'success') return CheckCircleIcon
  if (status === 'failed') return AlertCircleIcon
  if (status === 'running') return Loading01Icon
  return ClockIcon
}
</script>

<template>
  <div class="stages">
    <div class="stages__bar">
      <span class="stages__hint">失败阶段默认展开 · 已展开 {{ openCount }} / {{ stages.length }}</span>
      <div class="stages__actions">
        <VisButton variant="secondary" size="sm" @click="open = failedKeys">仅看失败</VisButton>
        <VisButton variant="secondary" size="sm" @click="open = stages.map((s) => s.key)">全部展开</VisButton>
        <VisButton variant="secondary" size="sm" :disabled="openCount === 0" @click="open = []">全部收起</VisButton>
      </div>
    </div>

    <VisAccordion v-model="open" multiple>
      <VisAccordionItem v-for="stage in stages" :key="stage.key" :item-key="stage.key">
        <template #leading>
          <component :is="iconFor(stage.status)" :size="16" decorative :style="{ color: STATUS_META[stage.status].tone }" />
        </template>
        <template #title>
          <span class="stages__title">
            <span class="stages__name">{{ stage.name }}</span>
            <span class="stages__meta">
              <VisBadge :color="STATUS_META[stage.status].color" size="sm" :label="STATUS_META[stage.status].label" />
              <span class="stages__duration">{{ stage.duration }}</span>
            </span>
          </span>
        </template>
        <pre class="stages__log">{{ stage.log }}</pre>
      </VisAccordionItem>
    </VisAccordion>
  </div>
</template>

<style scoped>
.stages {
  inline-size: 100%;
  max-inline-size: 720px;
  margin-inline: auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.stages__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-12);
}

.stages__hint {
  color: var(--color-text-secondary);
  font-size: var(--font-text-sm-size);
  line-height: var(--font-text-sm-line-height);
}

.stages__actions {
  display: flex;
  gap: var(--space-8);
}

.stages__title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-12);
}

.stages__meta {
  display: inline-flex;
  align-items: center;
  gap: var(--space-12);
}

.stages__duration {
  min-inline-size: var(--space-48);
  color: var(--color-text-tertiary);
  font-family: var(--font-family-mono);
  font-size: var(--font-code-sm-size);
  font-weight: 400;
  text-align: end;
}

.stages__log {
  box-sizing: border-box;
  inline-size: 100%;
  margin: 0;
  border-radius: var(--radius-sm);
  padding: var(--space-8) var(--space-12);
  overflow-x: auto;
  background: var(--color-bg-secondary);
  color: var(--color-text-primary);
  font-family: var(--font-family-mono);
  font-size: var(--font-code-sm-size);
  line-height: var(--font-code-sm-line-height);
}
</style>
