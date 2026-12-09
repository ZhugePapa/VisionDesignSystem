import assert from 'node:assert/strict'
import test from 'node:test'

import {
  normalizeDocMarkdown,
  parseDocFrontmatter,
  slugifyDocHeading,
} from './doc-markdown.ts'

test('parses YAML-like frontmatter and strips quotes cleanly', () => {
  const raw = `---
title: Accordion
subtitle: "折叠面板"
description: '按主题分组折叠内容。'
importPath: import { VisAccordion } from 'vision-design-system'
---

## 交互演练场
正文内容`

  const parsed = parseDocFrontmatter(raw)
  assert.deepEqual(parsed.meta, {
    title: 'Accordion',
    subtitle: '折叠面板',
    description: '按主题分组折叠内容。',
    importPath: "import { VisAccordion } from 'vision-design-system'",
  })
  assert.equal(parsed.body, '## 交互演练场\n正文内容')
})

test('normalizes self-closing custom doc tags while preserving fenced code blocks', () => {
  const input = [
    '## 示例',
    '',
    '<doc-demo name="accordion/PlaygroundDemo" surface="secondary" />',
    '',
    '<doc-note tone="tip">支持 `multiple` 模式。</doc-note>',
    '',
    '```markdown',
    '<doc-demo name="keep-self-closing" />',
    '```',
    '',
    '<doc-api name="accordion" />',
  ].join('\n')

  const output = normalizeDocMarkdown(input)

  assert.ok(
    output.includes(
      '<div class="doc-md-block"><doc-demo name="accordion/PlaygroundDemo" surface="secondary"></doc-demo></div>',
    ),
  )
  assert.ok(
    output.includes(
      '<div class="doc-md-block">\n<doc-note tone="tip">\n\n支持 `multiple` 模式。\n\n</doc-note>\n</div>',
    ),
  )
  assert.ok(output.includes('<doc-demo name="keep-self-closing" />'))
  assert.ok(output.includes('<div class="doc-md-block"><doc-api name="accordion"></doc-api></div>'))
})

test('generates unique heading slugs for Chinese and English titles', () => {
  const used = new Set()
  assert.equal(slugifyDocHeading('交互演练场', 'accordion', used), 'accordion-交互演练场')
  assert.equal(slugifyDocHeading('交互演练场', 'accordion', used), 'accordion-交互演练场-2')
  assert.equal(slugifyDocHeading('API & Props', 'accordion', used), 'accordion-api-props')
})
