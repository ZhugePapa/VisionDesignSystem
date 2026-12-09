import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'
const source = readFileSync(new URL('./condition-expression.ts', import.meta.url), 'utf8')
const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText
const { createVisConditionGroup: group, createVisConditionRule, cloneVisCondition, validateVisCondition: validate, matchesVisCondition: matches, getVisConditionQuickRules: quick, isVisConditionEmpty } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`)
const fields = [
  { key: 'name', label: '名称', type: 'text' }, { key: 'hours', label: '工时', type: 'number' },
  { key: 'date', label: '日期', type: 'date' }, { key: 'blocked', label: '阻塞', type: 'boolean' },
  { key: 'status', label: '状态', type: 'enum', options: [{ value: 'doing', label: '进行中' }, { value: 'done', label: '完成' }] },
  { key: 'ids', label: '标识', type: 'enum', options: [{ value: 1, label: '数字' }, { value: '1', label: '字符串' }, { value: false, label: '布尔' }] },
]
const rule = (field, operator, value) => ({ ...createVisConditionRule(fields.find(entry => entry.key === field)), operator, value })
test('nested AND / OR preserve group semantics', () => {
  const expression = group([group([rule('status', 'in', ['doing']), rule('hours', 'gte', 5)]), group([rule('blocked', 'eq', true)])], 'or')
  assert.deepEqual(validate(expression, fields), [])
  assert.equal(matches({ status: 'doing', hours: 6, blocked: false }, expression, fields), true)
  assert.equal(matches({ status: 'done', hours: 0, blocked: true }, expression, fields), true)
  assert.equal(matches({ status: 'doing', hours: 2, blocked: false }, expression, fields), false)
  assert.equal(quick(expression), null)
})
test('zero and false are valid values, not empty', () => {
  assert.equal(isVisConditionEmpty(0), false); assert.equal(isVisConditionEmpty(false), false)
  const expression = group([rule('hours', 'eq', 0), rule('blocked', 'eq', false)])
  assert.deepEqual(validate(expression, fields), [])
  assert.equal(matches({ hours: 0, blocked: false }, expression, fields), true)
})
test('ranges are inclusive and date formats are normalized', () => {
  const expression = group([rule('date', 'between', ['2026/10/01', '2026/10/12'])])
  assert.equal(matches({ date: '2026-10-12' }, expression, fields), true)
  assert.equal(matches({ date: '2026/10/13' }, expression, fields), false)
  assert.equal(matches({ date: 'nonsense' }, expression, fields), false)
  assert.ok(validate(group([rule('date', 'eq', '2026/02/30')]), fields).length)
  assert.ok(validate(group([rule('hours', 'between', [5, 1])]), fields).length)
})
test('membership supports array-valued records and typed identifiers', () => {
  assert.equal(matches({ status: ['doing', 'done'] }, group([rule('status', 'in', ['doing'])]), fields), true)
  assert.equal(matches({ status: ['done'] }, group([rule('status', 'notIn', ['doing'])]), fields), true)
  assert.equal(matches({}, group([rule('status', 'notIn', ['doing'])]), fields), false)
  assert.equal(matches({ ids: '1' }, group([rule('ids', 'in', [1])]), fields), false)
  assert.equal(matches({ ids: false }, group([rule('ids', 'in', [false])]), fields), true)
})
test('empty operators do not require values; empty root is unrestricted', () => {
  assert.deepEqual(validate(group([rule('name', 'empty', null)]), fields), [])
  assert.equal(matches({}, group([rule('name', 'empty', null)]), fields), true)
  assert.equal(matches({}, null, fields), true)
  assert.equal(matches({}, group(), fields), true)
  assert.ok(validate(group([group()]), fields).length)
})
test('invalid fields/options/shape prevent silently matching records', () => {
  const expressions = [group([rule('missing', 'eq', 'x')]), group([rule('status', 'in', ['gone'])]), group([rule('hours', 'eq', Infinity)]), group([rule('hours', 'eq', [1])]), group([rule('status', 'in', 'doing')]), group([rule('name', 'contains', '')])]
  for (const expression of expressions) { assert.ok(validate(expression, fields).length); assert.equal(matches({}, expression, fields), false) }
  assert.ok(validate(group([rule('status', 'in', ['doing'])]), [{ ...fields[4], disabled: true }]).length)
})
test('depth/count/ID constraints and field validators', () => {
  const leaf = rule('hours', 'eq', 1)
  assert.ok(validate(group([group([group([leaf])])]), fields, 2).length)
  assert.ok(validate(group([leaf, leaf]), fields, 2, 1).length >= 2)
  assert.ok(validate(group([rule('hours', 'eq', -1)]), fields.map(field => field.key === 'hours' ? { ...field, validate: value => value < 0 ? '不能小于 0' : undefined } : field)).length)
})
test('draft cloning isolates rule arrays and nested groups', () => {
  const original = group([group([rule('status', 'in', ['doing'])])])
  const draft = cloneVisCondition(original)
  draft.children[0].children[0].value.push('done'); draft.children.push(group())
  assert.deepEqual(original.children[0].children[0].value, ['doing'])
  assert.equal(original.children.length, 1)
})
test('quick mapping only accepts lossless unique-field AND expressions', () => {
  assert.equal(quick(group([group([rule('name', 'contains', 'Vue')])])).length, 1)
  assert.equal(quick(group([rule('name', 'contains', 'a'), rule('name', 'contains', 'b')])), null)
  assert.equal(quick(group([rule('name', 'contains', 'a'), rule('hours', 'eq', 1)], 'or')), null)
})
