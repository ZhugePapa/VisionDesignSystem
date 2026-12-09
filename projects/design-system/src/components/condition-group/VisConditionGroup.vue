<script setup lang="ts">
import { computed } from 'vue'
import VisConditionGroupNode from './VisConditionGroupNode.vue'
import { getVisConditionRules, validateVisCondition } from './condition-expression'
import type { VisConditionGroupProps, VisConditionGroupValue } from './condition-group.types'

defineOptions({ name: 'VisConditionGroup' })
const props = withDefaults(defineProps<VisConditionGroupProps>(), { disabled: false, maxDepth: 2, maxConditions: 50, errors: () => [], ariaLabel: '条件组编辑器' })
const emit = defineEmits<{ 'update:modelValue': [value: VisConditionGroupValue]; change: [value: VisConditionGroupValue] }>()
const remaining = computed(() => props.maxConditions - getVisConditionRules(props.modelValue).length)
function update(value: VisConditionGroupValue): void { if (!props.disabled) { emit('update:modelValue', value); emit('change', value) } }
defineExpose({ validate: () => validateVisCondition(props.modelValue, props.fields, props.maxDepth, props.maxConditions) })
</script>

<template>
  <div class="vis-condition-group" :aria-label="ariaLabel">
    <VisConditionGroupNode :group="modelValue" :fields="fields" :max-depth="maxDepth" :remaining="remaining" :disabled="disabled" :errors="errors" @change="update">
      <template v-if="$slots.value" #value="context"><slot name="value" v-bind="context" /></template>
    </VisConditionGroupNode>
  </div>
</template>

<style scoped>
.vis-condition-group { color: var(--color-text-primary); font-family: var(--font-family-text); font-size: var(--font-text-md-size); line-height: var(--font-text-md-line-height); min-inline-size: 0; }
</style>
