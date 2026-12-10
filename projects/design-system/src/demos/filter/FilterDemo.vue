<script setup lang="ts">
import { computed, ref } from 'vue'
import { VisFilter } from '../../components/filter'
import type { VisFilterModel } from '../../components/filter'
import { cloneVisCondition, matchesVisCondition } from '../../components/condition-group'
import VisButton from '../../components/button/VisButton.vue'
import VisInput from '../../components/input/VisInput.vue'
import VisCheckbox from '../../components/checkbox/VisCheckbox.vue'
import { VisTable } from '../../components/table'
import { demoExpression, filterColumns, filterFields, filterRows } from './demo-data'

const basic = ref<VisFilterModel>({ keyword: '', scope: 'all', expression: null })
const advanced = ref<VisFilterModel>({ keyword: '', scope: 'all', expression: demoExpression() })
const expanded = ref(true)
const disabled = ref(false)
const scopes = [{ value: 'all', label: '全部' }, { value: 'mine', label: '我处理的' }, { value: 'created', label: '我创建的' }]
const saved = ref<{ name: string; model: VisFilterModel }[]>([])
const pendingSave = ref<VisFilterModel | null>(null)
const viewName = ref('')
const notice = ref('')
function rows(model: VisFilterModel) {
  const keyword = model.keyword.trim().toLocaleLowerCase()
  return filterRows.filter(row => (model.scope !== 'mine' || row.assignee === 'chen') && (model.scope !== 'created' || ['VDS-101', 'VDS-104'].includes(String(row.id))) && (!keyword || `${row.id} ${row.title}`.toLocaleLowerCase().includes(keyword)) && matchesVisCondition(row, model.expression, filterFields))
}
const basicRows = computed(() => rows(basic.value))
const advancedRows = computed(() => rows(advanced.value))
function saveView(model: VisFilterModel) { pendingSave.value = model; viewName.value = ''; notice.value = '' }
function confirmSave() {
  const name = viewName.value.trim()
  if (!name || !pendingSave.value) return
  saved.value.push({ name, model: pendingSave.value }); pendingSave.value = null
  notice.value = `已保存视图「${name}」（当前演示会话）`
}
function loadView(model: VisFilterModel) { advanced.value = { ...model, expression: model.expression && cloneVisCondition(model.expression) }; expanded.value = true; notice.value = '已载入保存的筛选视图' }
</script>

<template>
  <div class="filter-demo">
    <div class="filter-demo__intro">
      <p>普通筛选与高级筛选共用一份表达式。候选项支持搜索；取消不会改变已应用的条件。高级条件须点击“筛选”后生效。</p>
      <VisCheckbox v-model="disabled">禁用筛选器</VisCheckbox>
    </div>
    <section class="filter-demo__section" aria-label="普通筛选演示">
      <h3>普通筛选</h3>
      <VisFilter v-model="basic" :fields="filterFields" :scopes="scopes" :disabled="disabled" @save-view="saveView" @scope-settings="notice = '范围设置由业务页面接管，本示例固定提供三个范围。'" />
      <p class="filter-demo__count" aria-live="polite">普通筛选结果：{{ basicRows.length }} / {{ filterRows.length }} 条</p>
      <VisTable :data="basicRows" :columns="filterColumns" row-key="id" empty-text="没有匹配的工作项" />
    </section>
    <section class="filter-demo__section" aria-label="高级筛选演示">
      <h3>高级筛选与保存视图</h3>
      <VisFilter v-model="advanced" v-model:expanded="expanded" mode="advanced" :fields="filterFields" :scopes="scopes" :show-scope-settings="false" :disabled="disabled" @save-view="saveView" />
      <div v-if="pendingSave" class="filter-demo__save" role="group" aria-label="保存视图名称">
        <VisInput v-model="viewName" placeholder="输入视图名称" aria-label="视图名称" @keydown.enter="confirmSave" />
        <VisButton :disabled="!viewName.trim()" @click="confirmSave">保存视图</VisButton>
        <VisButton variant="secondary" @click="pendingSave = null">取消保存</VisButton>
      </div>
      <div v-if="saved.length" class="filter-demo__saved"><span>已保存视图：</span><VisButton v-for="(view, index) in saved" :key="index" variant="secondary" @click="loadView(view.model)">{{ view.name }}</VisButton></div>
      <p v-if="notice" role="status">{{ notice }}</p>
      <p class="filter-demo__count" aria-live="polite">高级筛选结果：{{ advancedRows.length }} / {{ filterRows.length }} 条</p>
      <VisTable :data="advancedRows" :columns="filterColumns" row-key="id" empty-text="没有匹配的工作项" />
      <details><summary>查看已应用的数据模型</summary><pre>{{ JSON.stringify(advanced, null, 2) }}</pre></details>
    </section>
    <p class="filter-demo__note">保存视图通过 save-view 事件交给业务层处理；示例仅保存在内存中。组件不发起网络请求，API 可接收 keyword、scope 与 expression。</p>
  </div>
</template>

<style scoped>
.filter-demo { display: flex; flex-direction: column; gap: var(--space-32); min-inline-size: 0; }
.filter-demo__intro { display: flex; gap: var(--space-16); align-items: center; justify-content: space-between; }
.filter-demo__intro > .vis-checkbox { flex-shrink: 0; }
.filter-demo p { margin: 0; color: var(--color-text-secondary); }
.filter-demo h3 { margin: 0; font-size: var(--font-text-lg-size); }
.filter-demo__section { display: flex; flex-direction: column; gap: var(--space-16); min-inline-size: 0; }
.filter-demo__save, .filter-demo__saved { display: flex; align-items: center; flex-wrap: wrap; gap: var(--space-8); }
.filter-demo__save .vis-input { inline-size: 240px; }
.filter-demo pre { padding: var(--space-16); background: var(--color-bg-secondary); overflow: auto; max-block-size: 320px; font-size: var(--font-code-sm-size); line-height: var(--font-code-sm-line-height); }
.filter-demo summary { cursor: pointer; }
.filter-demo__note { font-size: var(--font-text-sm-size); }
@media (max-width: 760px) { .filter-demo__intro { align-items: start; flex-direction: column; } }
</style>
