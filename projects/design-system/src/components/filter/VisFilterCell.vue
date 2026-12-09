<script setup lang="ts">
import { computed } from 'vue'
import { VisAvatarGroup } from '../avatar'
import { ChevronDownIcon } from '../icons/generated/icons/ChevronDownIcon'
import { summarizeVisCondition } from '../condition-group'
import type { VisConditionRule } from '../condition-group'
import type { VisFilterField } from './filter.types'

const props = defineProps<{ field: VisFilterField; rule?: VisConditionRule; open?: boolean; disabled?: boolean }>()
const emit = defineEmits<{ click: [event: MouseEvent] }>()
const selectedUsers = computed(() => {
  if (props.field.type !== 'user' || !props.rule || !['in', 'eq'].includes(props.rule.operator)) return []
  const values = Array.isArray(props.rule.value) ? props.rule.value : [props.rule.value]
  return values.map((value) => props.field.options?.find((option) => option.value === value)).filter((option) => Boolean(option))
})
const avatars = computed(() => selectedUsers.value.slice(0, 3).map((option) => ({ src: option!.avatarSrc, variant: option!.avatarImageVariant, alt: option!.label })))
const summary = computed(() => props.rule ? summarizeVisCondition(props.rule, props.field) : '')
</script>

<template>
  <button type="button" class="vis-filter-cell" :class="{ 'is-open': open, 'is-filtered': !!rule }" :disabled="disabled || field.disabled" :aria-label="`${field.label}${summary ? `：${summary}` : ''}`" :aria-expanded="open ?? false" aria-haspopup="dialog" @click="emit('click', $event)">
    <span class="vis-filter-cell__label">{{ field.label }}</span>
    <VisAvatarGroup v-if="avatars.length" size="xs" :items="avatars" :addition="selectedUsers.length > 3" :addition-label="`+${selectedUsers.length - 3}`" />
    <span v-else-if="summary" class="vis-filter-cell__value" :title="summary">{{ summary }}</span>
    <ChevronDownIcon :size="16" decorative />
  </button>
</template>

<style scoped>
.vis-filter-cell { box-sizing: border-box; max-inline-size: 360px; min-block-size: var(--space-32); border: 1px solid var(--color-border-default); border-radius: var(--radius-sm); padding: 0 var(--space-12); display: inline-flex; align-items: center; gap: var(--space-8); color: var(--color-text-tertiary); background: var(--color-bg-surface); font: inherit; cursor: pointer; }
.vis-filter-cell.is-open { background: var(--color-bg-secondary); }
@media (hover: hover) and (pointer: fine) {
  .vis-filter-cell:hover:not(:disabled) { background: var(--color-bg-secondary); }
}
.vis-filter-cell:focus-visible { outline: var(--focus-outline-width) solid var(--focus-outline); outline-offset: var(--focus-outline-offset); }
.vis-filter-cell:disabled { cursor: not-allowed; color: var(--color-text-disabled); background: var(--color-bg-secondary); }
.vis-filter-cell__label { flex-shrink: 0; }
.vis-filter-cell__value { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-text-primary); }
.vis-filter-cell > :deep(.vis-icon) { flex-shrink: 0; color: var(--color-fg-tertiary); }
</style>
