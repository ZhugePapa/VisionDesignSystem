<script setup lang="ts">
import { reactive, ref, watch } from 'vue'

import {
  VisAccordion,
  VisAccordionItem,
  VisButton,
  VisLoading,
  type VisAccordionValue,
} from '../../../index'

type LoadStatus = 'idle' | 'loading' | 'success' | 'error' | 'empty'

interface Section {
  key: string
  title: string
  status: LoadStatus
  result: string
  attempts: number
}

const sections = reactive<Section[]>([
  { key: 'artifacts', title: '制品清单（加载成功）', status: 'idle', result: '3 个制品，共 84.6 MB', attempts: 0 },
  { key: 'deploy', title: '部署记录（首次失败，可重试）', status: 'idle', result: '最近 5 次部署，均已成功', attempts: 0 },
  { key: 'scan', title: '安全扫描报告（无数据）', status: 'idle', result: '', attempts: 0 },
])

const open = ref<VisAccordionValue>([])

function load(section: Section): void {
  section.status = 'loading'
  section.attempts += 1
  window.setTimeout(() => {
    if (section.key === 'deploy' && section.attempts === 1) section.status = 'error'
    else if (section.key === 'scan') section.status = 'empty'
    else section.status = 'success'
  }, 1200)
}

// 首次展开时才请求；收起后再展开直接使用已有结果
watch(open, (value) => {
  const keys = Array.isArray(value) ? value : []
  for (const section of sections) {
    if (keys.includes(section.key) && section.status === 'idle') load(section)
  }
})

function reset(): void {
  open.value = []
  for (const section of sections) {
    section.status = 'idle'
    section.attempts = 0
  }
}
</script>

<template>
  <div class="async">
    <div class="async__bar">
      <span class="async__hint">展开任一项触发请求；收起再展开不会重复请求。</span>
      <VisButton variant="secondary" size="sm" @click="reset">重置演示</VisButton>
    </div>

    <VisAccordion v-model="open" multiple>
      <VisAccordionItem v-for="section in sections" :key="section.key" :item-key="section.key" :title="section.title">
        <div class="async__body" :aria-busy="section.status === 'loading'">
          <template v-if="section.status === 'loading'">
            <VisLoading size="xs" />
            <span>正在加载…</span>
          </template>
          <template v-else-if="section.status === 'error'">
            <span class="async__error">加载失败：请求超时（504）。</span>
            <VisButton variant="secondary" size="sm" @click="load(section)">重试</VisButton>
          </template>
          <template v-else-if="section.status === 'empty'">
            <span class="async__muted">暂无扫描记录。流水线首次运行安全扫描后将在此显示。</span>
          </template>
          <template v-else>
            <span>{{ section.result }}</span>
          </template>
        </div>
      </VisAccordionItem>
    </VisAccordion>
  </div>
</template>

<style scoped>
.async {
  inline-size: 100%;
  max-inline-size: 680px;
  margin-inline: auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.async__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-12);
}

.async__hint {
  color: var(--color-text-secondary);
  font-size: var(--font-text-sm-size);
  line-height: var(--font-text-sm-line-height);
}

.async__body {
  min-block-size: var(--space-24);
  display: flex;
  align-items: center;
  gap: var(--space-8);
}

.async__error {
  color: var(--color-text-danger-primary);
}

.async__muted {
  color: var(--color-text-tertiary);
}
</style>
