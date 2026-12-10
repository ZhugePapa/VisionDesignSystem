<script setup lang="ts">
import { computed, ref } from 'vue'
import { VisConditionGroup, cloneVisCondition, matchesVisCondition, validateVisCondition } from '../../components/condition-group'
import type { VisConditionError, VisConditionField, VisConditionGroupValue } from '../../components/condition-group'
import VisButton from '../../components/button/VisButton.vue'
import VisCheckbox from '../../components/checkbox/VisCheckbox.vue'
import VisInput from '../../components/input/VisInput.vue'
import { VisTable } from '../../components/table'
import { demoExpression, demoRule, filterColumns, filterFields, filterRows } from './demo-data'
import { createVisConditionGroup } from '../../components/condition-group'
const draft = ref(demoExpression())
const applied = ref<VisConditionGroupValue>(cloneVisCondition(draft.value))
const errors = ref<VisConditionError[]>([])
const disabled = ref(false)
const rows = computed(() => filterRows.filter(row => matchesVisCondition(row, applied.value, filterFields)))
function apply() { errors.value = validateVisCondition(draft.value, filterFields); if (!errors.value.length) applied.value = cloneVisCondition(draft.value) }
function reset() { draft.value = demoExpression(); errors.value = [] }
const customFields: VisConditionField[] = [{ key: 'repository', label: '仓库地址', type: 'custom', operators: ['eq', 'empty'], validate: value => typeof value === 'string' && value.startsWith('https://') ? undefined : '请输入 https:// 开头的仓库地址' }]
const custom = ref(createVisConditionGroup([{ ...demoRule('title', 'eq', 'https://github.com/ZhugePapa/VisionDesignSystem'), field: 'repository' }]))
const customErrors = ref<VisConditionError[]>([])
</script>

<template>
  <div class="condition-demo">
    <p>ConditionGroup 只负责编辑表达式，不包含搜索栏、弹出层或提交按钮，适用于高级筛选、规则配置与自动化触发条件。</p>
    <div class="condition-demo__heading"><h3>独立条件组</h3><VisCheckbox v-model="disabled">只读 / 禁用</VisCheckbox></div>
    <div class="condition-demo__editor"><VisConditionGroup v-model="draft" :fields="filterFields" :disabled="disabled" :errors="errors" :max-depth="2" :max-conditions="8" @change="errors = []" /></div>
    <div class="condition-demo__actions"><VisButton :disabled="disabled" @click="apply">校验并应用</VisButton><VisButton variant="secondary" :disabled="disabled" @click="reset">还原示例</VisButton></div>
    <p aria-live="polite">已应用结果：{{ rows.length }} / {{ filterRows.length }} 条。默认最多两层条件组，本示例上限 8 个条件。</p>
    <VisTable :data="rows" :columns="filterColumns" row-key="id" empty-text="没有匹配的工作项" />
    <details><summary>查看当前编辑表达式</summary><pre>{{ JSON.stringify(draft, null, 2) }}</pre></details>
    <h3>自定义值编辑器</h3>
    <VisConditionGroup v-model="custom" :fields="customFields" :max-depth="1" :max-conditions="1" :errors="customErrors" @change="customErrors = []">
      <template #value="{ value, updateValue, disabled: editorDisabled }"><VisInput :model-value="String(value ?? '')" prefix prefix-icon="link-01" :disabled="editorDisabled" aria-label="仓库地址" placeholder="https://github.com/组织/仓库" @update:model-value="updateValue" /></template>
    </VisConditionGroup>
    <div><VisButton variant="secondary" @click="customErrors = validateVisCondition(custom, customFields, 1, 1)">校验自定义字段</VisButton></div>
  </div>
</template>

<style scoped>
.condition-demo { display: flex; flex-direction: column; gap: var(--space-20); min-inline-size: 0; }
.condition-demo p { margin: 0; color: var(--color-text-secondary); }
.condition-demo h3 { margin: 0; font-size: var(--font-text-lg-size); }
.condition-demo__heading, .condition-demo__actions { display: flex; align-items: center; gap: var(--space-12); }
.condition-demo__heading { justify-content: space-between; }
.condition-demo__editor { padding: var(--space-20); background: var(--color-bg-canvas); border: 1px solid var(--color-border-default); border-radius: var(--radius-md); }
.condition-demo pre { overflow: auto; max-block-size: 360px; padding: var(--space-16); background: var(--color-bg-secondary); font-size: var(--font-code-sm-size); line-height: var(--font-code-sm-line-height); }
.condition-demo summary { cursor: pointer; }
</style>
