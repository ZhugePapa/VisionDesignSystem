<script setup lang="ts">
import { computed } from 'vue'
import VisButton from '../button/VisButton.vue'
import VisSelect from '../select/VisSelect.vue'
import VisDivider from '../divider/VisDivider.vue'
import VisConditionValueEditor from './VisConditionValueEditor.vue'
import { createVisConditionGroup, createVisConditionRule, getVisConditionOperators, getVisConditionRules, isVisConditionValueless, visConditionOperatorLabels } from './condition-expression'
import type { VisConditionCombinator, VisConditionError, VisConditionField, VisConditionGroupValue, VisConditionNode, VisConditionOperator, VisConditionRule, VisConditionValue } from './condition-group.types'

defineOptions({ name: 'VisConditionGroupNode' })
defineSlots<{ value(props: { field?: VisConditionField; value: VisConditionValue; operator: VisConditionOperator; disabled?: boolean; updateValue: (value: VisConditionValue) => void; rule: VisConditionRule }): any }>()
const props = withDefaults(defineProps<{ group: VisConditionGroupValue; fields: VisConditionField[]; depth?: number; maxDepth: number; remaining: number; disabled?: boolean; errors: VisConditionError[] }>(), { depth: 0 })
const emit = defineEmits<{ change: [value: VisConditionGroupValue] }>()
const fieldOptions = computed(() => props.fields.map((field) => ({ value: field.key, label: field.label, disabled: field.disabled })))
const relations = [{ value: 'and', label: '且' }, { value: 'or', label: '或' }]
const fieldFor = (rule: VisConditionRule) => props.fields.find((field) => field.key === rule.field)
const operatorsFor = (rule: VisConditionRule) => getVisConditionOperators(fieldFor(rule)).map((operator) => ({ value: operator, label: visConditionOperatorLabels[operator] }))
const errorFor = (id: string) => props.errors.find((error) => error.id === id)?.message
function change(next: VisConditionGroupValue): void { if (!props.disabled) emit('change', next) }
function updateNode(index: number, node: VisConditionNode): void { change({ ...props.group, children: props.group.children.map((child, i) => i === index ? node : child) }) }
function remove(index: number): void { change({ ...props.group, children: props.group.children.filter((_, i) => i !== index) }) }
function updateRule(index: number, rule: VisConditionRule, value: VisConditionValue): void { updateNode(index, { ...rule, value }) }
function changeField(index: number, rule: VisConditionRule, key: unknown): void {
  const field = props.fields.find((entry) => entry.key === key)
  updateNode(index, { ...rule, field: field?.key ?? '', operator: getVisConditionOperators(field)[0] ?? 'eq', value: null })
}
function changeOperator(index: number, rule: VisConditionRule, operator: VisConditionOperator): void {
  const oldShape = rule.operator === 'between' ? 'range' : ['in', 'notIn'].includes(rule.operator) ? 'multi' : 'single'
  const shape = operator === 'between' ? 'range' : ['in', 'notIn'].includes(operator) ? 'multi' : 'single'
  updateNode(index, { ...rule, operator, value: oldShape !== shape || isVisConditionValueless(operator) || isVisConditionValueless(rule.operator) ? null : rule.value })
}
function setRelation(value: unknown): void { change({ ...props.group, combinator: value as VisConditionCombinator }) }
function addRule(): void {
  if (props.remaining <= 0) return
  const rule = createVisConditionRule(props.fields.find((field) => !field.disabled))
  const last = props.group.children.at(-1)
  if (props.depth === 0 && last?.kind === 'group') updateNode(props.group.children.length - 1, { ...last, children: [...last.children, rule] })
  else change({ ...props.group, children: [...props.group.children, rule] })
}
function addGroup(): void {
  if (props.depth + 1 >= props.maxDepth || props.remaining <= 0) return
  const newGroup = createVisConditionGroup([createVisConditionRule(props.fields.find((field) => !field.disabled))])
  const hasOnlyRules = props.group.children.length > 0 && props.group.children.every((child) => child.kind === 'rule')
  if (hasOnlyRules) change({ ...props.group, combinator: 'or', children: [createVisConditionGroup(props.group.children, props.group.combinator), newGroup] })
  else change({ ...props.group, children: [...props.group.children, newGroup] })
}
</script>

<template>
  <div class="vis-condition-node" :class="{ 'is-nested': depth > 1 }" :data-depth="depth" role="group" :aria-label="depth ? '条件组' : '条件表达式'">
    <p v-if="errorFor(group.id)" class="vis-condition-node__error" role="alert">{{ errorFor(group.id) }}</p>
    <template v-for="(node, index) in group.children" :key="node.id">
      <template v-if="node.kind === 'group'">
        <div v-if="index > 0" class="vis-condition-node__separator">
          <VisDivider type="content" :decorative="false">
            <button type="button" class="vis-condition-node__relation" :disabled="disabled" :aria-label="`切换组间关系，当前${group.combinator === 'and' ? '且' : '或'}`" @click="setRelation(group.combinator === 'and' ? 'or' : 'and')">{{ group.combinator === 'and' ? '且' : '或' }}</button>
          </VisDivider>
        </div>
        <div class="vis-condition-node__group">
          <VisConditionGroupNode :group="node" :fields="fields" :depth="depth + 1" :max-depth="maxDepth" :remaining="remaining" :disabled="disabled" :errors="errors" @change="updateNode(index, $event)">
            <template v-if="$slots.value" #value="context"><slot name="value" v-bind="context" /></template>
          </VisConditionGroupNode>
          <VisButton v-if="!disabled" class="vis-condition-node__remove-group" variant="text" size="md" icon-only icon-name="x-close" label="删除条件组" @click="remove(index)" />
        </div>
      </template>
      <div v-else class="vis-condition-node__rule-stack">
        <div class="vis-condition-node__row">
          <span v-if="index === 0" class="vis-condition-node__when">当</span>
          <VisSelect v-else :model-value="group.combinator" :options="relations" :disabled="disabled || index > 1" :prefix="false" :width="64" aria-label="组内关系" @update:model-value="setRelation" />
          <VisSelect :model-value="node.field || undefined" :options="fieldOptions" :disabled="disabled" :prefix="false" :width="128" placeholder="字段" :aria-label="`条件 ${index + 1} 字段`" @update:model-value="changeField(index, node, $event)" />
          <VisSelect :model-value="node.operator" :options="operatorsFor(node)" :disabled="disabled || !fieldFor(node)" :prefix="false" :width="96" :aria-label="`条件 ${index + 1} 运算符`" @update:model-value="changeOperator(index, node, $event as VisConditionOperator)" />
          <VisConditionValueEditor class="vis-condition-node__value" :field="fieldFor(node)" :operator="node.operator" :model-value="node.value" :disabled="disabled" :aria-label="`条件 ${index + 1} 值`" @update:model-value="updateRule(index, node, $event)">
            <template v-if="$slots.value" #default="context"><slot name="value" v-bind="context" :rule="node" /></template>
          </VisConditionValueEditor>
          <VisButton v-if="index > 0 && !disabled" variant="text" size="md" icon-only icon-name="minus-circle" :label="`删除条件 ${index + 1}`" @click="remove(index)" />
          <span v-else class="vis-condition-node__spacer" />
        </div>
        <p v-if="errorFor(node.id)" class="vis-condition-node__error" role="alert">{{ errorFor(node.id) }}</p>
      </div>
    </template>
    <p v-if="!group.children.length" class="vis-condition-node__empty">暂无条件</p>
    <div v-if="!disabled && (depth === 0 || depth + 1 < maxDepth)" class="vis-condition-node__actions">
      <VisButton variant="link-color" size="md" prefix icon-name="plus" :disabled="remaining <= 0 || !fields.some(field => !field.disabled)" @click="addRule">添加条件</VisButton>
      <VisButton v-if="depth + 1 < maxDepth" variant="link-color" size="md" prefix icon-name="folder-plus" :disabled="remaining <= 0 || !fields.some(field => !field.disabled)" @click="addGroup">添加条件组</VisButton>
    </div>
    <span v-if="depth === 0 && getVisConditionRules(group).length && remaining <= 0" class="vis-condition-node__empty">已达到条件数量上限</span>
  </div>
</template>

<style scoped>
.vis-condition-node { min-inline-size: 0; display: flex; flex-direction: column; gap: 14px; }
.vis-condition-node.is-nested { padding: var(--space-16); border-inline-start: 2px solid var(--color-border-default); }
.vis-condition-node__row { inline-size: min(100%, var(--space-768)); display: grid; grid-template-columns: 64px 128px 96px minmax(0, 1fr) 32px; gap: var(--space-12); align-items: center; }
.vis-condition-node__when { block-size: var(--space-32); display: flex; align-items: center; padding-inline: var(--space-12); }
.vis-condition-node__spacer { inline-size: var(--space-32); }
.vis-condition-node__group { position: relative; }
.vis-condition-node__remove-group { position: absolute; inset-inline-end: 0; inset-block-start: 0; }
.vis-condition-node__separator { margin-block: var(--space-6); }
.vis-condition-node__relation { border: 0; padding: 0 var(--space-4); background: transparent; color: inherit; font: inherit; cursor: pointer; }
.vis-condition-node__relation:focus-visible { outline: var(--focus-outline-width) solid var(--focus-outline); outline-offset: var(--focus-outline-offset); border-radius: var(--radius-sm); }
.vis-condition-node__actions { display: flex; gap: var(--space-12); margin-block-start: var(--space-6); }
.vis-condition-node__error { margin: var(--space-4) 0 0; color: var(--color-text-danger-primary); font-size: var(--font-text-sm-size); }
.vis-condition-node__empty { margin: 0; color: var(--color-text-tertiary); }
@media (max-width: 760px) {
  .vis-condition-node__row { grid-template-columns: 64px minmax(80px, 1fr) minmax(80px, 1fr) 32px; gap: var(--space-8); }
  .vis-condition-node__row > .vis-select { inline-size: 100% !important; }
  .vis-condition-node__value { grid-row: 2; grid-column: 2 / 4; }
  .vis-condition-node__row > .vis-button, .vis-condition-node__spacer { grid-row: 1; grid-column: 4; }
}
</style>
