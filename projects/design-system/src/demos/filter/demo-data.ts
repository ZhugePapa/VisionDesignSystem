import { createVisConditionGroup, createVisConditionRule } from '../../components/condition-group'
import type { VisConditionField, VisConditionOperator, VisConditionValue } from '../../components/condition-group'
import type { VisTableColumn, VisTableRowData } from '../../components/table/table.types'

export const filterFields: VisConditionField[] = [
  { key: 'status', label: '状态', type: 'enum', quick: true, options: [
    { value: 'todo', label: '未开始' }, { value: 'doing', label: '进行中' }, { value: 'review', label: '待验收' }, { value: 'done', label: '已完成' },
  ] },
  { key: 'assignee', label: '处理人', type: 'user', quick: true, options: [
    { value: 'lin', label: '林晓', subtitle: '产品设计', avatarImageVariant: '01' },
    { value: 'chen', label: '陈可', subtitle: '前端研发', avatarImageVariant: '02' },
    { value: 'zhou', label: '周宁', subtitle: '质量保障', avatarImageVariant: '03' },
    { value: 'wang', label: '王悦', subtitle: '项目管理', avatarImageVariant: '04' },
  ] },
  { key: 'createdAt', label: '创建时间', type: 'date', quick: true },
  { key: 'priority', label: '优先级', type: 'enum', options: [{ value: 'high', label: '高' }, { value: 'normal', label: '普通' }, { value: 'low', label: '低' }] },
  { key: 'title', label: '标题', type: 'text', placeholder: '请输入标题关键字' },
  { key: 'estimate', label: '预估工时', type: 'number' },
  { key: 'blocked', label: '是否阻塞', type: 'boolean' },
]
const rawRows = [
  ['VDS-101', '制作筛选器组件', 'doing', 'chen', '2026/10/12', 'high', 8, false],
  ['VDS-102', '整理条件组交互', 'review', 'lin', '2026/10/10', 'high', 5, false],
  ['VDS-103', '验证表格冻结列', 'done', 'zhou', '2026/10/08', 'normal', 3, false],
  ['VDS-104', '完善暗色主题', 'todo', 'chen', '2026/10/09', 'normal', 8, true],
  ['VDS-105', '整理版本记录', 'todo', 'wang', '2026/10/11', 'low', 2, false],
  ['VDS-106', '检查组件无障碍', 'doing', 'zhou', '2026/10/12', 'high', 6, true],
]
const label = (key: string, value: unknown) => filterFields.find(field => field.key === key)?.options?.find(option => option.value === value)?.label ?? String(value)
export const filterRows: VisTableRowData[] = rawRows.map(([id, title, status, assignee, createdAt, priority, estimate, blocked]) => ({ id, title, status, assignee, createdAt, priority, estimate, blocked, statusText: label('status', status), assigneeText: label('assignee', assignee) }))
export const filterColumns: VisTableColumn[] = [
  { key: 'id', prop: 'id', label: '编号', width: 100 }, { key: 'title', prop: 'title', label: '标题', minWidth: 200 },
  { key: 'status', prop: 'statusText', label: '状态', width: 110 },
  { key: 'assignee', prop: 'assigneeText', label: '处理人', width: 100 },
  { key: 'createdAt', prop: 'createdAt', label: '创建时间', width: 130 }, { key: 'estimate', prop: 'estimate', label: '工时', width: 70 },
]
export function demoRule(key: string, operator: VisConditionOperator, value: VisConditionValue) {
  return { ...createVisConditionRule(filterFields.find(field => field.key === key)), operator, value }
}
export function demoExpression() {
  return createVisConditionGroup([
    createVisConditionGroup([demoRule('status', 'in', ['doing', 'review']), demoRule('priority', 'in', ['high'])]),
    createVisConditionGroup([demoRule('assignee', 'in', ['chen']), demoRule('blocked', 'eq', true)]),
  ], 'or')
}
