import type {
  VisConditionCombinator, VisConditionError, VisConditionField, VisConditionGroupValue,
  VisConditionNode, VisConditionOperator, VisConditionRule, VisConditionScalar, VisConditionValue,
} from './condition-group.types'

let sequence = 0
const nextId = () => `condition-${Date.now().toString(36)}-${++sequence}`
export const visConditionOperatorLabels: Record<VisConditionOperator, string> = {
  contains: '包含', notContains: '不包含', eq: '等于', ne: '不等于', in: '属于', notIn: '不属于',
  gt: '大于', gte: '大于等于', lt: '小于', lte: '小于等于', between: '区间', empty: '为空', notEmpty: '不为空',
}

export function getVisConditionOperators(field?: VisConditionField): VisConditionOperator[] {
  if (field?.operators) return field.operators
  if (field?.type === 'enum' || field?.type === 'user') return ['in', 'notIn', 'empty', 'notEmpty']
  if (field?.type === 'date' || field?.type === 'number') return ['eq', 'ne', 'gt', 'gte', 'lt', 'lte', 'between', 'empty', 'notEmpty']
  if (field?.type === 'boolean') return ['eq', 'ne', 'empty', 'notEmpty']
  return ['contains', 'notContains', 'eq', 'ne', 'empty', 'notEmpty']
}

export function isVisConditionValueless(operator: VisConditionOperator): boolean {
  return operator === 'empty' || operator === 'notEmpty'
}

export function createVisConditionRule(field?: VisConditionField): VisConditionRule {
  return { kind: 'rule', id: nextId(), field: field?.key ?? '', operator: getVisConditionOperators(field)[0] ?? 'eq', value: null }
}

export function createVisConditionGroup(children: VisConditionNode[] = [], combinator: VisConditionCombinator = 'and'): VisConditionGroupValue {
  return { kind: 'group', id: nextId(), combinator, children }
}

/** Clone plain query data so editing never mutates the caller's committed expression. */
export function cloneVisCondition<T extends VisConditionNode>(node: T): T {
  if (node.kind === 'rule') return { ...node, value: Array.isArray(node.value) ? [...node.value] : node.value } as T
  return { ...node, children: node.children.map((child) => cloneVisCondition(child)) } as T
}

export function getVisConditionRules(node: VisConditionNode | null): VisConditionRule[] {
  if (!node) return []
  return node.kind === 'rule' ? [node] : node.children.flatMap(getVisConditionRules)
}

export function isVisConditionEmpty(value: unknown): boolean {
  return value === null || value === undefined || (typeof value === 'string' && value.trim() === '') || (Array.isArray(value) && value.length === 0)
}

function dateNumber(value: unknown): number {
  if (typeof value !== 'string') return NaN
  const match = /^(\d{4})[/-](\d{2})[/-](\d{2})$/.exec(value)
  if (!match) return NaN
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date.getTime() : NaN
}

function comparable(value: unknown, field: VisConditionField): number | string | boolean {
  if (field.type === 'date') return dateNumber(value)
  if (field.type === 'number') return isVisConditionEmpty(value) || typeof value === 'boolean' ? NaN : Number(value)
  if (field.type === 'enum' || field.type === 'user') return typeof value === 'number' || typeof value === 'boolean' ? value : String(value ?? '')
  return typeof value === 'boolean' ? value : String(value ?? '').toLocaleLowerCase()
}

export function validateVisCondition(node: VisConditionGroupValue, fields: VisConditionField[], maxDepth = 2, maxConditions = 50): VisConditionError[] {
  const errors: VisConditionError[] = []
  const ids = new Set<string>()
  function visit(item: VisConditionNode, depth: number): void {
    if (ids.has(item.id)) errors.push({ id: item.id, message: '条件 ID 重复' })
    ids.add(item.id)
    if (item.kind === 'group') {
      if (depth >= maxDepth && depth > 0) errors.push({ id: item.id, message: '条件组超过最大层级' })
      if (depth > 0 && !item.children.length) errors.push({ id: item.id, message: '条件组至少需要一个条件' })
      item.children.forEach((child) => visit(child, child.kind === 'group' ? depth + 1 : depth))
      return
    }
    const field = fields.find((entry) => entry.key === item.field)
    let message: string | undefined
    if (!field || field.disabled) message = '请选择有效字段'
    else if (!getVisConditionOperators(field).includes(item.operator)) message = '请选择有效运算符'
    else if (!isVisConditionValueless(item.operator)) {
      const values = Array.isArray(item.value) ? item.value : [item.value]
      if (isVisConditionEmpty(item.value) || values.some(isVisConditionEmpty)) message = '请填写条件值'
      else if (item.operator === 'between' && (!Array.isArray(item.value) || item.value.length !== 2)) message = '请填写完整区间'
      else if ((item.operator === 'in' || item.operator === 'notIn') && !Array.isArray(item.value)) message = '请选择条件值'
      else if (item.operator !== 'in' && item.operator !== 'notIn' && item.operator !== 'between' && Array.isArray(item.value)) message = '该运算符需要单个值'
      else if ((field.type === 'number' || field.type === 'date') && values.some((value) => !Number.isFinite(comparable(value, field)))) message = field.type === 'date' ? '日期格式无效' : '请输入有效数字'
      else if (item.operator === 'between' && comparable(values[0], field) > comparable(values[1], field)) message = '区间起点不能大于终点'
      else if (field.type === 'boolean' && values.some((value) => typeof value !== 'boolean')) message = '请选择布尔值'
      else if ((field.type === 'enum' || field.type === 'user') && field.options && values.some((value) => !field.options!.some((option) => option.value === value && !option.disabled))) message = '选项已失效，请重新选择'
      else message = field.validate?.(item.value, item)
    }
    if (message) errors.push({ id: item.id, message })
  }
  visit(node, 0)
  if (getVisConditionRules(node).length > maxConditions) errors.push({ id: node.id, message: `最多支持 ${maxConditions} 个条件` })
  return errors
}

/** A small local evaluator for demos/client-side lists. API adapters can consume the same tree. */
export function matchesVisCondition(row: Record<string, unknown>, expression: VisConditionGroupValue | null, fields: VisConditionField[]): boolean {
  if (!expression || !expression.children.length) return true
  if (validateVisCondition(expression, fields, Infinity, Infinity).length) return false
  function matches(node: VisConditionNode): boolean {
    if (node.kind === 'group') return node.combinator === 'and' ? node.children.every(matches) : node.children.some(matches)
    const field = fields.find((entry) => entry.key === node.field)!
    const actual = row[node.field]
    if (node.operator === 'empty') return isVisConditionEmpty(actual)
    if (node.operator === 'notEmpty') return !isVisConditionEmpty(actual)
    if (isVisConditionEmpty(actual)) return false
    const actuals = Array.isArray(actual) ? actual : [actual]
    const expected = Array.isArray(node.value) ? node.value : [node.value]
    const equal = (a: unknown, b: unknown) => comparable(a, field) === comparable(b, field)
    const intersects = actuals.some((a) => expected.some((b) => equal(a, b)))
    if (node.operator === 'in' || node.operator === 'eq') return intersects
    if (node.operator === 'notIn' || node.operator === 'ne') return !intersects
    if (node.operator === 'contains' || node.operator === 'notContains') {
      const found = actuals.some((value) => String(value).toLocaleLowerCase().includes(String(node.value).toLocaleLowerCase()))
      return node.operator === 'contains' ? found : !found
    }
    const left = comparable(actual, field), right = comparable(expected[0], field)
    if (typeof left === 'number' && !Number.isFinite(left)) return false
    if (node.operator === 'gt') return left > right
    if (node.operator === 'gte') return left >= right
    if (node.operator === 'lt') return left < right
    if (node.operator === 'lte') return left <= right
    return left >= right && left <= comparable(expected[1], field)
  }
  return matches(expression)
}

export function summarizeVisCondition(rule: VisConditionRule, field: VisConditionField): string {
  if (isVisConditionValueless(rule.operator)) return visConditionOperatorLabels[rule.operator]
  const values: VisConditionScalar[] = Array.isArray(rule.value) ? rule.value : rule.value === null ? [] : [rule.value]
  const labels = values.map((value) => field.options?.find((option) => option.value === value)?.label ?? String(value))
  const text = labels.join(rule.operator === 'between' ? ' 至 ' : ',')
  return ['in', 'eq', 'between', 'contains'].includes(rule.operator) ? text : `${visConditionOperatorLabels[rule.operator]} ${text}`
}

/** Only simple AND rules are representable in quick cells; complex trees remain intact. */
export function getVisConditionQuickRules(expression: VisConditionGroupValue | null): VisConditionRule[] | null {
  if (!expression) return []
  let group = expression
  while (group.children.length === 1 && group.children[0]?.kind === 'group') group = group.children[0]
  if (group.combinator !== 'and' && group.children.length > 1) return null
  if (group.children.some((child) => child.kind !== 'rule')) return null
  const rules = group.children as VisConditionRule[]
  return new Set(rules.map((rule) => rule.field)).size === rules.length ? rules : null
}
