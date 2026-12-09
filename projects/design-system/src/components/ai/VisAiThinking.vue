<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import Icon from '../icons/Icon.vue'
import { ChevronDownIcon } from '../icons/generated/icons/ChevronDownIcon'
import { ChevronRightIcon } from '../icons/generated/icons/ChevronRightIcon'
import { VisLoadingText } from '../loading'
import type { VisAiStatus } from '../../styles/state.types'
import type { VisAiThinkingProps } from './ai.types'

defineOptions({ name: 'VisAiThinking' })

const props = withDefaults(defineProps<VisAiThinkingProps>(), {
  expanded: undefined,
  defaultExpanded: false,
  state: 'default',
  loading: true,
  status: undefined,
  label: '正在思考...',
  content: '这里是思考的内容',
})

const emit = defineEmits<{
  'update:expanded': [expanded: boolean]
  toggle: [expanded: boolean]
}>()

const internalExpanded = ref(props.defaultExpanded)
const isControlled = computed(() => props.expanded !== undefined)
const isExpanded = computed(() => (
  isControlled.value ? Boolean(props.expanded) : internalExpanded.value
))
const resolvedStatus = computed<VisAiStatus>(() => props.status ?? (props.loading ? 'thinking' : 'done'))
const isLoading = computed(() => resolvedStatus.value === 'thinking' || resolvedStatus.value === 'streaming')
const resolvedIconName = computed(() => {
  if (resolvedStatus.value === 'error') return 'alert-circle'
  if (resolvedStatus.value === 'stopped') return 'stop-circle'
  return 'atom-02'
})

function toggleExpanded(): void {
  const nextExpanded = !isExpanded.value
  if (!isControlled.value) internalExpanded.value = nextExpanded
  emit('update:expanded', nextExpanded)
  emit('toggle', nextExpanded)
}

watch(
  () => props.defaultExpanded,
  (expanded) => {
    if (!isControlled.value) internalExpanded.value = expanded
  },
)
</script>

<template>
  <div
    class="vis-ai-thinking"
    :class="[
      `state-${state}`,
      { 'is-expanded': isExpanded },
    ]"
    :data-status="resolvedStatus"
    :data-state="isExpanded ? 'open' : 'closed'"
    :aria-busy="isLoading ? 'true' : undefined"
    role="status"
  >
    <button
      class="vis-ai-thinking__trigger"
      type="button"
      :aria-expanded="isExpanded"
      @click="toggleExpanded"
    >
      <VisLoadingText v-if="isLoading" :label="label" />
      <span v-else class="vis-ai-thinking__status">
        <Icon :name="resolvedIconName" :size="16" decorative />
        <span>{{ label }}</span>
      </span>
      <component
        :is="isExpanded ? ChevronDownIcon : ChevronRightIcon"
        class="vis-ai-thinking__chevron"
        :size="16"
        decorative
      />
    </button>

    <div v-if="isExpanded" class="vis-ai-thinking__content">
      <slot>{{ content }}</slot>
    </div>
  </div>
</template>

<style scoped>
.vis-ai-thinking {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-8);
  max-inline-size: 100%;
}

.vis-ai-thinking__trigger {
  border: 0;
  padding: 0;
  display: inline-flex;
  align-items: center;
  gap: var(--space-4);
  color: inherit;
  background: transparent;
  font: inherit;
  cursor: pointer;
}

.vis-ai-thinking__trigger:focus-visible {
  border-radius: var(--radius-sm);
  outline: var(--focus-outline-width) solid var(--focus-outline);
  outline-offset: var(--focus-outline-offset);
}

.vis-ai-thinking__status {
  display: inline-flex;
  align-items: center;
  gap: var(--space-4);
  color: var(--color-text-secondary);
}

.vis-ai-thinking__status > :first-child {
  color: var(--color-fg-secondary);
}

.vis-ai-thinking[data-status="error"] .vis-ai-thinking__status,
.vis-ai-thinking[data-status="error"] .vis-ai-thinking__status > :first-child {
  color: var(--color-text-danger-primary);
}

.vis-ai-thinking[data-status="stopped"] .vis-ai-thinking__status,
.vis-ai-thinking[data-status="stopped"] .vis-ai-thinking__status > :first-child {
  color: var(--color-text-tertiary);
}

.vis-ai-thinking__chevron {
  color: var(--color-fg-tertiary);
  opacity: 0;
}

.vis-ai-thinking:is(:focus-within, .state-hover) .vis-ai-thinking__chevron {
  opacity: 1;
}

@media (hover: hover) and (pointer: fine) {
  .vis-ai-thinking:hover .vis-ai-thinking__chevron {
    opacity: 1;
  }
}

.vis-ai-thinking__content {
  box-sizing: border-box;
  inline-size: 100%;
  padding-inline-start: var(--space-20);
  color: var(--color-text-disabled);
  font-family: var(--font-family-text);
  font-size: var(--font-text-md-size);
  font-weight: 400;
  line-height: var(--font-text-md-line-height);
  letter-spacing: 0;
  white-space: pre-wrap;
}

@media (prefers-reduced-motion: no-preference) {
  .vis-ai-thinking__chevron {
    transition: opacity var(--duration-fast) var(--ease-standard);
  }
}
</style>
