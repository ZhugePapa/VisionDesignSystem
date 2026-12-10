<script setup lang="ts">
import { nextTick, ref } from 'vue'

import { VisAccordion, VisAccordionItem, VisButton, type VisAccordionValue } from '../../../index'

const stages = ['checkout', 'build', 'unit-test', 'integration', 'scan', 'package', 'staging', 'release']
const labels: Record<string, string> = {
  checkout: '拉取代码',
  build: '构建',
  'unit-test': '单元测试',
  integration: '集成测试',
  scan: '安全扫描',
  package: '制品打包',
  staging: '部署预发',
  release: '发布生产',
}

const open = ref<VisAccordionValue>(null)
const url = ref('https://devops.example.com/pipelines/1024')
const scroller = ref<HTMLElement | null>(null)
const highlighted = ref('')

async function openFromLink(key: string): Promise<void> {
  url.value = `https://devops.example.com/pipelines/1024#${key}`
  open.value = key
  highlighted.value = key
  await nextTick()
  // 等待展开动画（300ms）结束后再滚动，才能把完整内容区带入可视范围
  window.setTimeout(() => {
    scroller.value
      ?.querySelector<HTMLElement>(`[data-stage="${key}"]`)
      ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, 320)
  window.setTimeout(() => {
    if (highlighted.value === key) highlighted.value = ''
  }, 1600)
}
</script>

<template>
  <div class="deeplink">
    <div class="deeplink__url" aria-live="polite"><span>访问</span><code>{{ url }}</code></div>
    <div class="deeplink__actions">
      <VisButton variant="secondary" size="sm" @click="openFromLink('scan')">打开 #scan</VisButton>
      <VisButton variant="secondary" size="sm" @click="openFromLink('release')">打开 #release</VisButton>
    </div>

    <div ref="scroller" class="deeplink__scroller">
      <VisAccordion v-model="open">
        <VisAccordionItem
          v-for="key in stages"
          :key="key"
          :item-key="key"
          :title="labels[key]"
          :data-stage="key"
          :class="{ 'is-highlighted': highlighted === key }"
        >
          展开并滚动到可视区域；目标项短暂高亮后恢复，便于从告警、通知链接直达问题阶段。
        </VisAccordionItem>
      </VisAccordion>
    </div>
  </div>
</template>

<style scoped>
.deeplink {
  inline-size: 100%;
  max-inline-size: 680px;
  margin-inline: auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.deeplink__url {
  display: flex;
  align-items: center;
  gap: var(--space-8);
  border-radius: var(--radius-sm);
  padding: var(--space-8) var(--space-12);
  background: var(--color-bg-secondary);
  color: var(--color-text-secondary);
  font-size: var(--font-text-sm-size);
}

.deeplink__url code {
  color: var(--color-text-primary);
  font-family: var(--font-family-mono);
  font-size: var(--font-code-sm-size);
  overflow-wrap: anywhere;
}

.deeplink__actions {
  display: flex;
  gap: var(--space-8);
}

.deeplink__scroller {
  max-block-size: 280px;
  overflow-y: auto;
  border-radius: var(--radius-sm);
}

.deeplink :deep(.vis-accordion-item) {
  transition: background-color var(--duration-considered) var(--ease-standard);
}

.deeplink :deep(.vis-accordion-item.is-highlighted) {
  background: var(--color-bg-secondary);
}
</style>
