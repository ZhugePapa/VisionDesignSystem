import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { resolveIconStrokeWidth } from './iconMetrics.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const GENERATED_ICONS_DIR = path.join(__dirname, 'generated/icons')
const GENERATED_REGISTRY_FILE = path.join(__dirname, 'generated/registry.generated.ts')

function renderedStrokePx(size, userUnitStrokeWidth) {
  return Number(userUnitStrokeWidth) * (size / 16)
}

test('scales stroke width from 12px -> 1px by +0.1px per +2px size', () => {
  const cases = [
    { size: 32, expectedPx: 2, expectedUserUnit: '1' },
    { size: 28, expectedPx: 1.8, expectedUserUnit: '1.028571' },
    { size: 24, expectedPx: 1.6, expectedUserUnit: '1.066667' },
    { size: 20, expectedPx: 1.4, expectedUserUnit: '1.12' },
    { size: 16, expectedPx: 1.2, expectedUserUnit: '1.2' },
    { size: 14, expectedPx: 1.1, expectedUserUnit: '1.257143' },
    { size: 12, expectedPx: 1, expectedUserUnit: '1.333333' },
  ]

  for (const { size, expectedPx, expectedUserUnit } of cases) {
    const userUnit = resolveIconStrokeWidth(size)
    assert.equal(userUnit, expectedUserUnit, `unexpected user-unit at ${size}px`)
    assert.ok(
      Math.abs(renderedStrokePx(size, userUnit) - expectedPx) < 1e-4,
      `expected ~${expectedPx}px rendered stroke at ${size}px`,
    )
  }
})

test('clamps rendered stroke width to 1px when size is below 12px', () => {
  const cases = [
    { size: 10, expectedUserUnit: '1.6' },
    { size: 8, expectedUserUnit: '2' },
    { size: 6, expectedUserUnit: '2.666667' },
  ]

  for (const { size, expectedUserUnit } of cases) {
    const userUnit = resolveIconStrokeWidth(size)
    assert.equal(userUnit, expectedUserUnit)
    assert.ok(Math.abs(renderedStrokePx(size, userUnit) - 1) < 1e-4)
  }
})

test('parses px strings, bare numeric strings, CSS spacing tokens, and preserves explicit override', () => {
  assert.equal(resolveIconStrokeWidth('16px'), '1.2')
  assert.equal(resolveIconStrokeWidth('24'), '1.066667')
  assert.equal(resolveIconStrokeWidth('var(--space-12)'), '1.333333')
  assert.equal(resolveIconStrokeWidth('var(--space-8)'), '2')
  assert.equal(resolveIconStrokeWidth('1em'), '1.2')
  assert.equal(resolveIconStrokeWidth(16, 1.5), '1.5')
  assert.equal(resolveIconStrokeWidth(16, ' 2 '), '2')
})

test('normalizes generated icon stroke and fill colors to currentColor without hardcoded black', () => {
  const iconFiles = fs.readdirSync(GENERATED_ICONS_DIR).filter((file) => file.endsWith('.ts'))
  assert.ok(iconFiles.length >= 1184, `expected at least 1184 icon modules, got ${iconFiles.length}`)

  for (const file of iconFiles) {
    const content = fs.readFileSync(path.join(GENERATED_ICONS_DIR, file), 'utf8')
    assert.ok(!/"(?:stroke|fill)":"(?:black|#[0-9a-fA-F]{3,8})"/i.test(content), `${file} contains hardcoded color`)
    assert.ok(!content.includes('<svg'), `${file} should pass structured nodes instead of raw <svg> markup`)
  }

  const searchSource = fs.readFileSync(path.join(GENERATED_ICONS_DIR, 'SearchLgIcon.ts'), 'utf8')
  assert.ok(searchSource.includes('"stroke":"currentColor"'))

  const robotSource = fs.readFileSync(path.join(GENERATED_ICONS_DIR, 'RobotIcon.ts'), 'utf8')
  assert.ok(robotSource.includes('"fill":"currentColor"'))

  const registrySource = fs.readFileSync(GENERATED_REGISTRY_FILE, 'utf8')
  assert.ok(!/\b(?:stroke|fill)="(?:black|#[0-9a-fA-F]{3,8})"/i.test(registrySource))
})
