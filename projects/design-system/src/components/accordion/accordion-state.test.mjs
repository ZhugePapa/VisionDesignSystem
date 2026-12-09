import assert from 'node:assert/strict'
import test from 'node:test'

import {
  formatAccordionValue,
  normalizeAccordionKeys,
  resolveAccordionNavigationIndex,
  toggleAccordionValue,
} from './accordion-state.ts'

test('normalizes single and multiple accordion values safely', () => {
  assert.deepEqual(normalizeAccordionKeys(null, false), [])
  assert.deepEqual(normalizeAccordionKeys(undefined, true), [])
  assert.deepEqual(normalizeAccordionKeys('a', false), ['a'])
  assert.deepEqual(normalizeAccordionKeys('a', true), ['a'])
  assert.deepEqual(normalizeAccordionKeys(['a', 'b', 'a'], true), ['a', 'b'])
  assert.deepEqual(normalizeAccordionKeys(['a', 'b'], false), ['a'])
})

test('toggles single-mode accordion items exclusively and supports collapse to null', () => {
  const openFirst = toggleAccordionValue([], 'a', false)
  assert.deepEqual(openFirst, { keys: ['a'], value: 'a', expanded: true })

  const switchToSecond = toggleAccordionValue(openFirst.keys, 'b', false)
  assert.deepEqual(switchToSecond, { keys: ['b'], value: 'b', expanded: true })

  const collapseSecond = toggleAccordionValue(switchToSecond.keys, 'b', false)
  assert.deepEqual(collapseSecond, { keys: [], value: null, expanded: false })
})

test('toggles multiple-mode accordion items independently without duplicates', () => {
  const openA = toggleAccordionValue([], 'a', true)
  assert.deepEqual(openA, { keys: ['a'], value: ['a'], expanded: true })

  const openB = toggleAccordionValue(openA.keys, 'b', true)
  assert.deepEqual(openB, { keys: ['a', 'b'], value: ['a', 'b'], expanded: true })

  const forceOpenA = toggleAccordionValue(openB.keys, 'a', true, true)
  assert.deepEqual(forceOpenA, { keys: ['a', 'b'], value: ['a', 'b'], expanded: true })

  const closeA = toggleAccordionValue(openB.keys, 'a', true)
  assert.deepEqual(closeA, { keys: ['b'], value: ['b'], expanded: false })
})

test('formats values according to single/multiple mode', () => {
  assert.equal(formatAccordionValue([], false), null)
  assert.equal(formatAccordionValue(['a', 'b'], false), 'a')
  assert.deepEqual(formatAccordionValue([], true), [])
  assert.deepEqual(formatAccordionValue(['a', 'b'], true), ['a', 'b'])
})

test('resolves WAI-ARIA keyboard navigation indices with wrap-around', () => {
  assert.equal(resolveAccordionNavigationIndex(0, 'ArrowDown', 3), 1)
  assert.equal(resolveAccordionNavigationIndex(2, 'ArrowDown', 3), 0)
  assert.equal(resolveAccordionNavigationIndex(0, 'ArrowUp', 3), 2)
  assert.equal(resolveAccordionNavigationIndex(2, 'ArrowUp', 3), 1)
  assert.equal(resolveAccordionNavigationIndex(1, 'Home', 3), 0)
  assert.equal(resolveAccordionNavigationIndex(1, 'End', 3), 2)
  assert.equal(resolveAccordionNavigationIndex(1, 'Enter', 3), null)
  assert.equal(resolveAccordionNavigationIndex(0, 'ArrowDown', 0), null)
})
