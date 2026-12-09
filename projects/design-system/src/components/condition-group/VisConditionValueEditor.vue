<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import VisInput from '../input/VisInput.vue'
import VisSelect from '../select/VisSelect.vue'
import VisDatePicker from '../date-picker/VisDatePicker.vue'
import type { VisConditionField, VisConditionOperator, VisConditionValue } from './condition-group.types'
import { isVisConditionValueless } from './condition-expression'

const props = defineProps<{ field?: VisConditionField; operator: VisConditionOperator; modelValue: VisConditionValue; disabled?: boolean; ariaLabel?: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: VisConditionValue] }>()
const editorRoot = ref<HTMLElement>()
const dateOpen = ref(false)
const datePanelStyle = ref<Record<string, string>>({})
let positionFrame: number | undefined
function positionDatePanel(): void {
  const picker = editorRoot.value?.querySelector<HTMLElement>('.vis-date-picker')
  const panel = picker?.querySelector<HTMLElement>('.vis-date-picker__panel')
  if (!picker || !panel) return
  const anchor = picker.getBoundingClientRect()
  const width = panel.offsetWidth, height = panel.offsetHeight
  const left = Math.max(16, Math.min(anchor.left, window.innerWidth - width - 16))
  const preferredTop = anchor.bottom + 4
  const top = preferredTop + height <= window.innerHeight - 16 ? preferredTop : anchor.top - height - 4 >= 16 ? anchor.top - height - 4 : Math.max(16, window.innerHeight - height - 16)
  datePanelStyle.value = { '--vis-condition-date-left': `${left - anchor.left}px`, '--vis-condition-date-top': `${top - anchor.top}px` }
}
function scheduleDatePosition(): void {
  if (positionFrame !== undefined) cancelAnimationFrame(positionFrame)
  positionFrame = requestAnimationFrame(positionDatePanel)
}
function removeDateListeners(): void {
  window.removeEventListener('resize', scheduleDatePosition)
  window.removeEventListener('scroll', scheduleDatePosition, true)
  if (positionFrame !== undefined) cancelAnimationFrame(positionFrame)
}
watch(dateOpen, async value => {
  removeDateListeners()
  if (!value) return
  await nextTick()
  if (!dateOpen.value || !editorRoot.value) return
  positionDatePanel()
  window.addEventListener('resize', scheduleDatePosition)
  window.addEventListener('scroll', scheduleDatePosition, true)
})
watch(() => [props.field?.key, props.operator, props.disabled], () => { dateOpen.value = false })
onBeforeUnmount(removeDateListeners)
const isMultiple = computed(() => props.operator === 'in' || props.operator === 'notIn')
const options = computed(() => (props.field?.options ?? []).map((option) => ({
  value: `${typeof option.value}:${option.value}`, label: option.label,
  disabled: option.disabled, title: option.label, subtitle: option.subtitle, avatarImageVariant: option.avatarImageVariant,
})))
const selectValue = computed(() => props.modelValue === null ? undefined : props.field?.type === 'boolean' ? String(props.modelValue) : Array.isArray(props.modelValue) ? props.modelValue.map(value => `${typeof value}:${value}`) : `${typeof props.modelValue}:${props.modelValue}`)
function updateSelection(value: string | number | (string | number)[] | undefined): void {
  const decode = (entry: string | number) => props.field?.options?.find(option => `${typeof option.value}:${option.value}` === entry)?.value
  emit('update:modelValue', Array.isArray(value) ? value.flatMap(entry => { const decoded = decode(entry); return decoded === undefined ? [] : [decoded] }) : value === undefined ? null : decode(value) ?? null)
}
const dateValue = computed(() => Array.isArray(props.modelValue) ? props.modelValue.map(String) as [string, string] : typeof props.modelValue === 'string' ? props.modelValue : null)
function numberValue(value: string): number | null { return value.trim() === '' ? null : Number(value) }
function updateBound(index: number, value: string): void {
  const range = Array.isArray(props.modelValue) ? [...props.modelValue] : ['', '']
  range[index] = value.trim() === '' ? '' : Number(value)
  emit('update:modelValue', range)
}
</script>

<template>
  <div ref="editorRoot" class="vis-condition-value" :style="datePanelStyle">
    <span v-if="isVisConditionValueless(operator)" class="vis-condition-value__none">无需填写值</span>
    <slot v-else-if="field?.type === 'custom'" :field="field" :value="modelValue" :operator="operator" :disabled="disabled" :update-value="(value: VisConditionValue) => emit('update:modelValue', value)">
      <VisInput :model-value="String(modelValue ?? '')" :disabled="disabled" :placeholder="field.placeholder" :aria-label="ariaLabel" @update:model-value="emit('update:modelValue', $event)" />
    </slot>
    <VisSelect v-else-if="field?.type === 'enum' || field?.type === 'user'" :model-value="selectValue" :options="options" :multi-select="isMultiple" :type="field.type === 'user' ? 'avatar' : 'default'" :prefix="false" :disabled="disabled" filterable width="100%" :placeholder="field.placeholder ?? '请选择'" :aria-label="ariaLabel" @update:model-value="updateSelection" />
    <VisSelect v-else-if="field?.type === 'boolean'" :model-value="selectValue ?? undefined" :options="[{ value: 'true', label: '是' }, { value: 'false', label: '否' }]" :prefix="false" :disabled="disabled" width="100%" :aria-label="ariaLabel" @update:model-value="emit('update:modelValue', $event === undefined ? null : $event === 'true')" />
    <VisDatePicker v-else-if="field?.type === 'date'" v-model:open="dateOpen" :model-value="dateValue" :range="operator === 'between'" :disabled="disabled" :aria-label="ariaLabel" @update:model-value="emit('update:modelValue', $event)" />
    <div v-else-if="field?.type === 'number' && operator === 'between'" class="vis-condition-value__range">
      <VisInput type="number" :model-value="Array.isArray(modelValue) ? String(modelValue[0] ?? '') : ''" :disabled="disabled" placeholder="起点" :aria-label="`${ariaLabel ?? field.label}起点`" @update:model-value="updateBound(0, $event)" />
      <span>至</span>
      <VisInput type="number" :model-value="Array.isArray(modelValue) ? String(modelValue[1] ?? '') : ''" :disabled="disabled" placeholder="终点" :aria-label="`${ariaLabel ?? field.label}终点`" @update:model-value="updateBound(1, $event)" />
    </div>
    <VisInput v-else :model-value="String(modelValue ?? '')" :type="field?.type === 'number' ? 'number' : 'text'" :disabled="disabled || !field" :placeholder="field?.placeholder ?? '请输入'" :aria-label="ariaLabel" @update:model-value="emit('update:modelValue', field?.type === 'number' ? numberValue($event) : $event)" />
  </div>
</template>

<style scoped>
.vis-condition-value { min-inline-size: 0; inline-size: 100%; }
.vis-condition-value :deep(.vis-input), .vis-condition-value :deep(.vis-date-picker) { inline-size: 100%; }
.vis-condition-value :deep(.vis-date-picker__control) { inline-size: 100%; }
.vis-condition-value :deep(.vis-date-picker__panel) { inset-inline-start: var(--vis-condition-date-left, 0); inset-block-start: var(--vis-condition-date-top, calc(100% + 4px)); max-inline-size: calc(100vw - 32px); max-block-size: calc(100vh - 32px); overflow: auto; }
.vis-condition-value__range { display: flex; align-items: center; gap: var(--space-8); }
.vis-condition-value__range > .vis-input { min-inline-size: 0; flex: 1; }
.vis-condition-value__none { display: flex; align-items: center; min-block-size: var(--space-32); color: var(--color-text-tertiary); }
</style>
