<script setup lang="ts">
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ElPopover } from 'element-plus'
import { visionConfigKey } from '../config-provider/config-provider.context'
import VisButton from '../button/VisButton.vue'
import VisBadge from '../badge/VisBadge.vue'
import VisCheckbox from '../checkbox/VisCheckbox.vue'
import { VisAvatarLabel } from '../avatar'
import VisInputSearchBox from '../input-search-box/VisInputSearchBox.vue'
import VisSegmented from '../segmented/VisSegmented.vue'
import { VisConditionGroup, cloneVisCondition, createVisConditionGroup, createVisConditionRule, getVisConditionQuickRules, getVisConditionRules, isVisConditionEmpty, validateVisCondition } from '../condition-group'
import { getVisConditionOperators, isVisConditionValueless } from '../condition-group/condition-expression'
import VisConditionValueEditor from '../condition-group/VisConditionValueEditor.vue'
import type { VisConditionError, VisConditionGroupValue, VisConditionOption, VisConditionRule, VisConditionValue } from '../condition-group'
import type { VisFilterField, VisFilterModel, VisFilterProps } from './filter.types'
import VisFilterCell from './VisFilterCell.vue'

defineOptions({ name: 'VisFilter' })
const props = withDefaults(defineProps<VisFilterProps>(), {
  modelValue: undefined, mode: 'basic', scopes: () => [], showScopeSettings: true, search: true,
  searchPlaceholder: '请输入标题/编号/描述关键字', debounce: 300, disabled: false, expanded: undefined,
  saveView: true, maxDepth: 2, maxConditions: 50, ariaLabel: '筛选器',
})
const emit = defineEmits<{
  'update:modelValue': [value: VisFilterModel]
  change: [value: VisFilterModel]
  'update:expanded': [value: boolean]
  'save-view': [value: VisFilterModel]
  'scope-settings': []
  'validation-error': [errors: VisConditionError[]]
}>()
const config = inject(visionConfigKey, undefined)
const root = ref<HTMLElement>()
const popupRoot = ref<HTMLElement>()
const reference = ref<HTMLElement>()
const popupWidth = ref(504)
const internal = ref<VisFilterModel>({ keyword: '', scope: props.scopes[0]?.value, expression: null })
const model = computed(() => props.modelValue ?? internal.value)
const keyword = ref(model.value.keyword)
const open = ref(false)
const activeFieldKey = ref('')
const optionSearch = ref('')
const popupDraft = ref<VisConditionGroupValue>(createVisConditionGroup())
const advancedDraft = ref<VisConditionGroupValue>(createVisConditionGroup())
const internalExpanded = ref(false)
const expanded = computed(() => props.expanded ?? internalExpanded.value)
const errors = ref<VisConditionError[]>([])
const availableFields = computed(() => props.fields.filter((field) => !field.disabled))
const activeField = computed(() => availableFields.value.find((field) => field.key === activeFieldKey.value))
const quickRules = computed(() => getVisConditionQuickRules(model.value.expression))
const complex = computed(() => quickRules.value === null)
const activeCount = computed(() => getVisConditionRules(model.value.expression).length)
const cells = computed(() => props.fields.filter((field) => field.quick || quickRules.value?.some((rule) => rule.field === field.key)))
const panelRule = computed(() => popupDraft.value.children.find((node): node is VisConditionRule => node.kind === 'rule' && node.field === activeFieldKey.value))
const panelValue = computed(() => panelRule.value?.value ?? null)
const filteredOptions = computed(() => {
  const query = optionSearch.value.trim().toLocaleLowerCase()
  return (activeField.value?.options ?? []).filter((option) => !query || `${option.label} ${option.subtitle ?? ''}`.toLocaleLowerCase().includes(query))
})
const activeSelected = computed(() => isVisConditionEmpty(panelValue.value) ? 0 : Array.isArray(panelValue.value) ? panelValue.value.length : 1)
const hasFilters = computed(() => activeCount.value > 0 || Boolean(keyword.value.trim()) || (props.scopes.length > 0 && model.value.scope !== props.scopes[0]?.value))
let searchTimer: ReturnType<typeof setTimeout> | undefined

function copyModel(value: VisFilterModel): VisFilterModel { return { ...value, expression: value.expression ? cloneVisCondition(value.expression) : null } }
function commit(value: VisFilterModel): void {
  if (props.disabled) return
  clearTimeout(searchTimer)
  const next = copyModel(value)
  if (props.modelValue === undefined) internal.value = next
  emit('update:modelValue', next)
  emit('change', copyModel(next))
}
function commitExpression(expression: VisConditionGroupValue | null): void { commit({ ...model.value, keyword: keyword.value, expression }) }
function onSearch(value: string): void {
  if (props.disabled) return
  keyword.value = value
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => commit({ ...model.value, keyword: value }), Math.max(0, props.debounce))
}
function setExpanded(value: boolean): void {
  if (props.disabled) return
  if (props.expanded === undefined) internalExpanded.value = value
  emit('update:expanded', value)
}
function buildAdvanced(): VisConditionGroupValue {
  if (model.value.expression?.children.length) return cloneVisCondition(model.value.expression)
  return createVisConditionGroup([createVisConditionRule(availableFields.value[0])])
}
function toggleAdvanced(): void {
  closePopup()
  if (!expanded.value) { advancedDraft.value = buildAdvanced(); errors.value = [] }
  setExpanded(!expanded.value)
}
function closePopup(restoreFocus = false): void {
  open.value = false
  optionSearch.value = ''
  errors.value = []
  if (restoreFocus) void nextTick(() => reference.value?.focus())
}
function openPopup(field: VisFilterField | undefined, event: MouseEvent): void {
  if (props.disabled || complex.value || !availableFields.value.length) return
  const trigger = event.currentTarget as HTMLElement
  if (open.value && reference.value === trigger) { closePopup(); return }
  reference.value = trigger
  popupDraft.value = createVisConditionGroup((quickRules.value ?? []).map((rule) => cloneVisCondition(rule)))
  activeFieldKey.value = field?.key ?? availableFields.value[0]!.key
  optionSearch.value = ''
  errors.value = []
  open.value = true
  void nextTick(() => (popupRoot.value?.querySelector<HTMLElement>('input') ?? popupRoot.value?.querySelector<HTMLElement>('.vis-filter-dropdown__field.is-active'))?.focus())
}
function draftRule(field: VisFilterField): VisConditionRule {
  const existing = popupDraft.value.children.find((node): node is VisConditionRule => node.kind === 'rule' && node.field === field.key)
  if (existing) return existing
  const rule = createVisConditionRule(field)
  const preferred = field.type === 'enum' || field.type === 'user' ? 'in' : field.type === 'date' ? 'between' : field.type === 'text' ? 'contains' : 'eq'
  return { ...rule, operator: getVisConditionOperators(field).includes(preferred) ? preferred : rule.operator }
}
function updateValue(value: VisConditionValue): void {
  if (!activeField.value || props.disabled) return
  const rule = draftRule(activeField.value)
  const others = popupDraft.value.children.filter((node) => node.kind !== 'rule' || node.field !== activeFieldKey.value)
  popupDraft.value = { ...popupDraft.value, children: isVisConditionEmpty(value) ? others : [...others, { ...rule, value }] }
  errors.value = []
}
function isSelected(option: VisConditionOption): boolean { return Array.isArray(panelValue.value) ? panelValue.value.includes(option.value) : panelValue.value === option.value }
function selectOption(option: VisConditionOption): void {
  if (option.disabled || props.disabled) return
  const values = Array.isArray(panelValue.value) ? [...panelValue.value] : isVisConditionEmpty(panelValue.value) ? [] : [panelValue.value!]
  const rule = activeField.value && draftRule(activeField.value)
  const next = isSelected(option) ? values.filter((value) => value !== option.value) : [...values, option.value]
  updateValue(rule && !['in', 'notIn'].includes(rule.operator) ? next.at(-1) ?? null : next)
}
function countFor(field: string): number {
  const rule = popupDraft.value.children.find((node): node is VisConditionRule => node.kind === 'rule' && node.field === field)
  return rule ? Array.isArray(rule.value) ? rule.value.length : 1 : 0
}
function validate(expression: VisConditionGroupValue): boolean {
  errors.value = validateVisCondition(expression, props.fields, props.maxDepth, props.maxConditions)
  if (errors.value.length) emit('validation-error', errors.value)
  return errors.value.length === 0
}
function confirmPopup(): void {
  if (!validate(popupDraft.value)) return
  commitExpression(popupDraft.value.children.length ? popupDraft.value : null)
  closePopup(true)
}
function applyAdvanced(save = false): void {
  if (props.disabled || !validate(advancedDraft.value)) return
  const value = { ...model.value, keyword: keyword.value, expression: advancedDraft.value.children.length ? advancedDraft.value : null }
  if (save) emit('save-view', copyModel(value))
  else commit(value)
}
function reset(): void {
  if (props.disabled) return
  keyword.value = ''
  commit({ keyword: '', scope: props.scopes[0]?.value, expression: null })
  advancedDraft.value = createVisConditionGroup([createVisConditionRule(availableFields.value[0])])
  closePopup()
}
function onPointerDown(event: PointerEvent): void {
  if (!open.value || !(event.target instanceof Node)) return
  if (popupRoot.value?.contains(event.target) || reference.value?.contains(event.target)) return
  closePopup()
}
function updateWidth(): void { popupWidth.value = Math.min(504, window.innerWidth - 32) }
watch(() => model.value, (value) => { keyword.value = value.keyword }, { deep: true })
watch(() => JSON.stringify(model.value.expression), () => { if (expanded.value) { advancedDraft.value = buildAdvanced(); errors.value = [] } })
watch(expanded, (value, old) => { if (value && !old) { advancedDraft.value = buildAdvanced(); errors.value = [] } })
watch(() => props.disabled, (value) => { if (value) { closePopup(); clearTimeout(searchTimer) } })
watch(() => props.fields, () => { if (!availableFields.value.some((field) => field.key === activeFieldKey.value)) activeFieldKey.value = availableFields.value[0]?.key ?? '' }, { deep: true })
onMounted(() => { updateWidth(); document.addEventListener('pointerdown', onPointerDown, true); window.addEventListener('resize', updateWidth); if (expanded.value) advancedDraft.value = buildAdvanced() })
onBeforeUnmount(() => { clearTimeout(searchTimer); document.removeEventListener('pointerdown', onPointerDown, true); window.removeEventListener('resize', updateWidth) })
defineExpose({ reset, apply: () => applyAdvanced(), validate: () => validateVisCondition(advancedDraft.value, props.fields, props.maxDepth, props.maxConditions) })
</script>

<template>
  <div ref="root" class="vis-filter" :data-advanced-state="expanded ? 'open' : 'closed'" :aria-label="ariaLabel" @keydown.esc="closePopup(true)">
    <div class="vis-filter__toolbar">
      <div v-if="scopes.length" class="vis-filter__scopes">
        <VisSegmented :model-value="typeof model.scope === 'boolean' ? String(model.scope) : model.scope" :options="scopes" :disabled="disabled" :icon="false" aria-label="筛选范围" @update:model-value="commit({ ...model, keyword, scope: $event })" />
        <VisButton v-if="showScopeSettings" variant="text" size="md" icon-only icon-name="settings-01" label="筛选视图设置" :disabled="disabled" @click="emit('scope-settings')" />
      </div>
      <VisInputSearchBox v-if="search" class="vis-filter__search" :model-value="keyword" :placeholder="searchPlaceholder" aria-label="搜索关键字" :disabled="disabled" @update:model-value="onSearch" />
      <template v-if="mode === 'basic' && !complex && !expanded">
        <VisFilterCell v-for="field in cells" :key="field.key" :field="field" :rule="quickRules?.find(rule => rule.field === field.key)" :open="open && activeFieldKey === field.key && reference?.dataset.field === field.key" :disabled="disabled" :data-field="field.key" @click="openPopup(field, $event)" />
        <VisButton variant="secondary" size="md" prefix icon-name="filter-funnel-02" :disabled="disabled || !availableFields.length" :aria-expanded="open" @click="openPopup(undefined, $event)">更多筛选</VisButton>
      </template>
      <VisButton class="vis-filter__advanced-trigger" :class="{ 'is-expanded': expanded }" variant="secondary" size="md" suffix :suffix-icon-name="expanded ? 'chevron-up-double' : 'chevron-down-double'" :disabled="disabled || !availableFields.length" :aria-expanded="expanded" @click="toggleAdvanced">高级筛选<template v-if="complex && !expanded"> · {{ activeCount }}</template></VisButton>
      <VisButton v-if="hasFilters" variant="text" size="md" :disabled="disabled" @click="reset">清除全部</VisButton>
      <slot name="actions" :model="model" :reset="reset" />
    </div>

    <ElPopover :visible="open" virtual-triggering :virtual-ref="reference" :trigger="[]" placement="bottom-start" :width="popupWidth" :show-arrow="false" :offset="4" :popper-options="{ modifiers: [{ name: 'preventOverflow', options: { altAxis: true, padding: 16 } }] }" :persistent="false" :teleported="true" :append-to="config?.teleportTo ?? 'body'" popper-class="vis-filter-popper">
      <div ref="popupRoot" class="vision-theme vis-filter-dropdown" :data-theme="config?.theme ?? 'light'" role="dialog" aria-label="筛选字段" @keydown.esc.stop="closePopup(true)">
        <div class="vis-filter-dropdown__body">
          <nav class="vis-filter-dropdown__fields" aria-label="筛选字段列表">
            <button v-for="field in availableFields" :key="field.key" type="button" class="vis-filter-dropdown__field" :class="{ 'is-active': field.key === activeFieldKey }" :aria-pressed="field.key === activeFieldKey" @click="activeFieldKey = field.key; optionSearch = ''; errors = []">
              <span>{{ field.label }}</span><VisBadge v-if="countFor(field.key)" size="sm" color="blue" :label="String(countFor(field.key))" />
            </button>
          </nav>
          <div v-if="activeField" class="vis-filter-dropdown__editor">
            <template v-if="(activeField.type === 'enum' || activeField.type === 'user') && !isVisConditionValueless(draftRule(activeField).operator)">
              <VisInputSearchBox v-model="optionSearch" class="vis-filter-dropdown__search" placeholder="请输入关键字" aria-label="搜索筛选选项" />
              <div class="vis-filter-dropdown__options">
                <VisCheckbox v-for="option in filteredOptions" :key="`${typeof option.value}:${option.value}`" class="vis-filter-dropdown__option" :model-value="isSelected(option)" :disabled="option.disabled" :aria-label="option.label" @update:model-value="selectOption(option)">
                  <VisAvatarLabel v-if="activeField.type === 'user'" size="sm" :title="option.label" :subtitle="option.subtitle" :addition="!!option.subtitle" :avatar-image-src="option.avatarSrc" :avatar-image-variant="option.avatarImageVariant" />
                  <span v-else>{{ option.label }}</span>
                </VisCheckbox>
                <p v-if="!filteredOptions.length" class="vis-filter-dropdown__empty">无匹配选项</p>
              </div>
            </template>
            <template v-else>
              <p class="vis-filter-dropdown__editor-label">{{ activeField.label }}</p>
              <VisConditionValueEditor :field="activeField" :operator="draftRule(activeField).operator" :model-value="panelValue" :aria-label="`${activeField.label}条件值`" @update:model-value="updateValue">
                <template v-if="$slots.value" #default="context"><slot name="value" v-bind="context" :rule="draftRule(activeField)" /></template>
              </VisConditionValueEditor>
              <VisButton v-if="panelRule" variant="text" size="md" @click="updateValue(null)">清除该字段</VisButton>
            </template>
            <p v-for="error in errors" :key="error.id" class="vis-filter__error" role="alert">{{ error.message }}</p>
            <p class="vis-filter-dropdown__count" aria-live="polite">已选 {{ activeSelected }} 项</p>
          </div>
        </div>
        <footer class="vis-filter-dropdown__footer">
          <VisButton variant="secondary" size="md" @click="closePopup(true)">取消</VisButton>
          <VisButton size="md" @click="confirmPopup">确认</VisButton>
        </footer>
      </div>
    </ElPopover>

    <div v-if="expanded" class="vis-filter__advanced-panel" :data-state="expanded ? 'open' : 'closed'">
      <div class="vis-filter__advanced-content">
        <VisConditionGroup v-model="advancedDraft" :fields="fields" :disabled="disabled" :max-depth="maxDepth" :max-conditions="maxConditions" :errors="errors" @change="errors = []">
          <template v-if="$slots.value" #value="context"><slot name="value" v-bind="context" /></template>
        </VisConditionGroup>
      </div>
      <footer class="vis-filter__advanced-footer">
        <VisButton size="md" :disabled="disabled" @click="applyAdvanced()">筛选</VisButton>
        <VisButton v-if="saveView" variant="secondary" size="md" prefix icon-name="save-01" :disabled="disabled" @click="applyAdvanced(true)">保存为视图</VisButton>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.vis-filter { min-inline-size: 0; color: var(--color-text-primary); font-family: var(--font-family-text); font-size: var(--font-text-md-size); line-height: var(--font-text-md-line-height); }
.vis-filter__toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-8); }
.vis-filter__scopes { display: flex; align-items: center; padding-inline-end: 2px; border-radius: var(--radius-md); background: var(--color-bg-secondary); }
.vis-filter__search { inline-size: 240px; }
.vis-filter__advanced-trigger.is-expanded { background: var(--color-bg-tertiary); }
.vis-filter__advanced-panel { margin-block-start: var(--space-12); border: 1px solid var(--color-border-default); border-radius: var(--radius-sm); background: var(--color-bg-surface); box-shadow: var(--shadow-default-xs); }
.vis-filter__advanced-content { padding: var(--space-20); }
.vis-filter__advanced-footer { min-block-size: 56px; padding: var(--space-12) var(--space-16); box-sizing: border-box; border-block-start: 1px solid var(--color-border-default); display: flex; align-items: center; gap: var(--space-8); }
.vis-filter__error { color: var(--color-text-danger-primary); font-size: var(--font-text-sm-size); margin: var(--space-4) 0; }
.vis-filter-dropdown { border: 1px solid var(--color-border-default); border-radius: var(--radius-md); box-shadow: var(--shadow-default-md); background: var(--color-bg-surface); color: var(--color-text-primary); font-family: var(--font-family-text); font-size: var(--font-text-md-size); line-height: var(--font-text-md-line-height); }
.vis-filter-dropdown__body { display: grid; grid-template-columns: 192px minmax(0, 1fr); min-block-size: 378px; }
.vis-filter-dropdown__fields { border-inline-end: 1px solid var(--color-border-default); padding: var(--space-16); overflow-y: auto; max-block-size: 378px; box-sizing: border-box; }
.vis-filter-dropdown__field { inline-size: 100%; border: 0; border-radius: var(--radius-sm); padding: 0 var(--space-12); min-block-size: 36px; display: flex; align-items: center; justify-content: space-between; gap: var(--space-8); background: transparent; color: var(--color-text-secondary); font: inherit; text-align: start; cursor: pointer; }
.vis-filter-dropdown__field.is-active { background: var(--color-fg-brand-subtle); color: var(--color-text-brand-primary); font-weight: 500; }
.vis-filter-dropdown__field:focus-visible { outline: var(--focus-outline-width) solid var(--focus-outline); outline-offset: -2px; }
.vis-filter-dropdown__editor { min-inline-size: 0; padding: var(--space-16) var(--space-16) var(--space-8); display: flex; flex-direction: column; gap: var(--space-4); }
.vis-filter-dropdown__search { inline-size: 100%; margin-block: var(--space-4); }
.vis-filter-dropdown__options { display: flex; flex-direction: column; max-block-size: 260px; overflow-y: auto; }
.vis-filter-dropdown__options > .vis-filter-dropdown__option { min-block-size: 36px; padding-inline: var(--space-8); border-radius: var(--radius-sm); flex-shrink: 0; }
@media (hover: hover) and (pointer: fine) {
  .vis-filter-dropdown__field:hover { background: var(--color-bg-tertiary); }
  .vis-filter-dropdown__option:hover { background: var(--color-bg-tertiary); }
}
.vis-filter-dropdown__count { margin: auto 0 0; min-block-size: 36px; display: flex; align-items: center; color: var(--color-text-tertiary); font-size: var(--font-text-sm-size); }
.vis-filter-dropdown__editor-label { margin: 0 0 var(--space-8); }
.vis-filter-dropdown__empty { color: var(--color-text-tertiary); margin: var(--space-8); }
.vis-filter-dropdown__footer { border-block-start: 1px solid var(--color-border-default); padding: var(--space-12) var(--space-16); display: flex; justify-content: flex-end; gap: var(--space-8); }
@media (max-width: 560px) { .vis-filter-dropdown__body { grid-template-columns: 120px minmax(0, 1fr); } .vis-filter-dropdown__fields { padding: var(--space-8); } .vis-filter-dropdown__editor { padding: var(--space-12); } .vis-filter__advanced-content { padding: var(--space-12); } }
</style>

<style>
.vis-filter-popper { padding: 0 !important; border: 0 !important; border-radius: var(--radius-md) !important; background: transparent !important; box-shadow: none !important; max-inline-size: calc(100vw - 32px); }
</style>
