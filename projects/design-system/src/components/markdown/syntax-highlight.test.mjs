import assert from 'node:assert/strict'
import test from 'node:test'

import { highlightCode, highlightCodeLines } from './syntax-highlight.ts'

function kindsByValue(source, language) {
  return highlightCode(source, language).map((token) => `${token.kind}:${token.value}`)
}

test('does not treat # slot shorthand or CSS hex colors as comments in Vue/CSS', () => {
  const vueTokens = highlightCode('<template #controls>\n  <VisButton />\n</template>', 'vue')
  assert.ok(!vueTokens.some((t) => t.kind === 'comment'), 'Vue #controls must not be parsed as comment')
  assert.ok(vueTokens.some((t) => t.kind === 'attribute' && t.value === '#controls'))
  assert.ok(vueTokens.some((t) => t.kind === 'tag' && t.value === 'VisButton'))

  const cssTokens = highlightCode('.card { color: #1a2b3c; padding: 12px; }', 'css')
  assert.ok(!cssTokens.some((t) => t.kind === 'comment'), 'CSS hex color must not be parsed as comment')
  assert.ok(cssTokens.some((t) => t.kind === 'constant' && t.value === '#1a2b3c'))
  assert.ok(cssTokens.some((t) => t.kind === 'property' && t.value === 'color'))
})

test('treats # as comment only in hash-comment languages like Python/Shell/YAML', () => {
  const pyTokens = highlightCode('x = 1 # comment here', 'python')
  assert.ok(pyTokens.some((t) => t.kind === 'comment' && t.value === '# comment here'))

  const shTokens = highlightCode('npm run build # build all', 'bash')
  assert.ok(shTokens.some((t) => t.kind === 'comment' && t.value === '# build all'))
})

test('distinguishes TypeScript generics from HTML/Vue tags', () => {
  const tsTokens = highlightCode("const active = ref<VisAccordionValue>('baseline')", 'ts')
  assert.ok(!tsTokens.some((t) => t.kind === 'tag'), 'TS generic must not be parsed as HTML tag')
  assert.ok(tsTokens.some((t) => t.kind === 'function' && t.value === 'ref'))
  assert.ok(tsTokens.some((t) => t.kind === 'type' && t.value === 'VisAccordionValue'))
  assert.ok(tsTokens.some((t) => t.kind === 'string' && t.value === "'baseline'"))
})

test('handles Vue SFC script/template/style regions accurately', () => {
  const sfc = [
    '<script setup lang="ts">',
    "const size = ref<VisAccordionSize>('md')",
    '</script>',
    '<template>',
    '  <DocPlayground>',
    '    <template #controls />',
    '  </DocPlayground>',
    '</template>',
    '<style scoped>',
    '.demo { color: #3366ff; }',
    '</style>',
  ].join('\n')

  const tokens = highlightCode(sfc, 'vue')
  assert.ok(tokens.some((t) => t.kind === 'tag' && t.value === 'script'))
  assert.ok(tokens.some((t) => t.kind === 'type' && t.value === 'VisAccordionSize'))
  assert.ok(tokens.some((t) => t.kind === 'tag' && t.value === 'DocPlayground'))
  assert.ok(tokens.some((t) => t.kind === 'attribute' && t.value === '#controls'))
  assert.ok(tokens.some((t) => t.kind === 'constant' && t.value === '#3366ff'))
})

test('preserves multi-line block comments and template literal interpolations across lines', () => {
  const multiComment = '/* line 1\n * line 2\n */\nconst ok = true'
  const lines = highlightCodeLines(multiComment, 'ts')
  assert.equal(lines.length, 4)
  assert.equal(lines[0][0].kind, 'comment')
  assert.equal(lines[1][0].kind, 'comment')
  assert.equal(lines[2][0].kind, 'comment')
  assert.ok(lines[3].some((t) => t.kind === 'constant' && t.value === 'true'))

  const tplTokens = highlightCode('`展开全部 ${count} 行`', 'ts')
  assert.ok(tplTokens.some((t) => t.kind === 'string' && t.value === '`展开全部 '))
  assert.ok(tplTokens.some((t) => t.kind === 'punctuation' && t.value === '${'))
  assert.ok(tplTokens.some((t) => t.kind === 'plain' && t.value === 'count'))
  assert.ok(tplTokens.some((t) => t.kind === 'punctuation' && t.value === '}'))
})

test('highlights TypeScript API types, constants, strings, and JSON keys accurately', () => {
  const apiTokens = kindsByValue("VisAccordionItemKey | 'md' | boolean | null", 'ts')
  assert.ok(apiTokens.includes('type:VisAccordionItemKey'))
  assert.ok(apiTokens.includes("string:'md'"))
  assert.ok(apiTokens.includes('type:boolean'))
  assert.ok(apiTokens.includes('constant:null'))

  const jsonTokens = highlightCode('{ "size": "md", "multiple": false }', 'json')
  assert.ok(jsonTokens.some((t) => t.kind === 'property' && t.value === '"size"'))
  assert.ok(jsonTokens.some((t) => t.kind === 'string' && t.value === '"md"'))
  assert.ok(jsonTokens.some((t) => t.kind === 'constant' && t.value === 'false'))
})
