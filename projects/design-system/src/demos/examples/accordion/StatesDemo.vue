<script setup lang="ts">
import { computed, ref } from 'vue'

import { DocPlayground } from '../../../docs/components'
import {
  VisAccordion,
  VisAccordionItem,
  VisSegmented,
  type VisAccordionValue,
  type VisSegmentedOption,
} from '../../../index'

type AccordionStateMode = 'default' | 'hover' | 'focus' | 'expanded' | 'disabled'

const stateMode = ref<AccordionStateMode>('default')

const stateOptions: VisSegmentedOption[] = [
  { value: 'default', label: '默认' },
  { value: 'hover', label: '悬停' },
  { value: 'focus', label: '聚焦' },
  { value: 'expanded', label: '展开' },
  { value: 'disabled', label: '禁用' },
]

const accordionValue = computed<VisAccordionValue>(() => (stateMode.value === 'expanded' ? 'a' : null))
const isDisabled = computed(() => stateMode.value === 'disabled')
</script>

<template>
  <DocPlayground :max-width="560">
    <template #controls>
      <VisSegmented
        v-model="stateMode"
        :options="stateOptions"
        size="md"
        :icon="false"
        aria-label="折叠面板状态切换"
      />
    </template>

    <div
      class="states-preview"
      :class="`is-state-${stateMode}`"
    >
      <VisAccordion :model-value="accordionValue">
        <VisAccordionItem
          item-key="a"
          title="构建缓存策略"
          :disabled="isDisabled"
        >
          缓存按分支独立隔离，默认保留 7 天，命中缓存时跳过依赖全量拉取。
        </VisAccordionItem>
      </VisAccordion>
    </div>
  </DocPlayground>
</template>

<style scoped>
.states-preview {
  inline-size: 100%;
  min-block-size: 108px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.states-preview.is-state-hover :deep(.vis-accordion-item__leading-icon),
.states-preview.is-state-hover :deep(.vis-accordion-item__indicator) {
  color: var(--color-fg-primary);
}

.states-preview.is-state-focus :deep(.vis-accordion-item__trigger) {
  position: relative;
  z-index: 1;
  outline: var(--focus-outline-width) solid var(--focus-outline);
  outline-offset: -2px;
}
</style>
