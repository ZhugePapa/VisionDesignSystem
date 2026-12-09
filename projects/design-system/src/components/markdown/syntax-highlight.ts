export type SyntaxTokenKind =
  | 'plain'
  | 'comment'
  | 'string'
  | 'number'
  | 'keyword'
  | 'type'
  | 'constant'
  | 'function'
  | 'property'
  | 'operator'
  | 'punctuation'
  | 'tag'
  | 'attribute'
  | 'builtin'

export interface SyntaxToken {
  kind: SyntaxTokenKind
  value: string
}

export type NormalizedSyntaxLanguage =
  | 'ts'
  | 'tsx'
  | 'js'
  | 'jsx'
  | 'vue'
  | 'html'
  | 'css'
  | 'json'
  | 'python'
  | 'shell'
  | 'yaml'
  | 'sql'
  | 'plain'

const LANGUAGE_ALIASES: Record<string, NormalizedSyntaxLanguage> = {
  ts: 'ts',
  typescript: 'ts',
  mts: 'ts',
  cts: 'ts',
  tsx: 'tsx',
  js: 'js',
  javascript: 'js',
  mjs: 'js',
  cjs: 'js',
  jsx: 'jsx',
  vue: 'vue',
  'vue-html': 'html',
  html: 'html',
  htm: 'html',
  xml: 'html',
  svg: 'html',
  css: 'css',
  scss: 'css',
  less: 'css',
  json: 'json',
  jsonc: 'json',
  py: 'python',
  python: 'python',
  sh: 'shell',
  bash: 'shell',
  zsh: 'shell',
  shell: 'shell',
  yml: 'yaml',
  yaml: 'yaml',
  sql: 'sql',
  text: 'plain',
  txt: 'plain',
  plain: 'plain',
  plaintext: 'plain',
}

const HASH_COMMENT_LANGUAGES = new Set<NormalizedSyntaxLanguage>(['python', 'shell', 'yaml'])
const MARKUP_LANGUAGES = new Set<NormalizedSyntaxLanguage>(['html', 'vue', 'tsx', 'jsx'])

const KEYWORDS = new Set([
  'abstract',
  'as',
  'async',
  'await',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'debugger',
  'declare',
  'def',
  'default',
  'delete',
  'do',
  'elif',
  'else',
  'enum',
  'export',
  'extends',
  'final',
  'finally',
  'for',
  'from',
  'function',
  'get',
  'if',
  'implements',
  'import',
  'in',
  'instanceof',
  'interface',
  'is',
  'keyof',
  'lambda',
  'let',
  'match',
  'module',
  'namespace',
  'new',
  'of',
  'package',
  'private',
  'protected',
  'public',
  'raise',
  'readonly',
  'require',
  'return',
  'set',
  'static',
  'super',
  'switch',
  'this',
  'throw',
  'try',
  'type',
  'typeof',
  'var',
  'void',
  'while',
  'with',
  'yield',
  'SELECT',
  'FROM',
  'WHERE',
  'INSERT',
  'INTO',
  'VALUES',
  'UPDATE',
  'SET',
  'DELETE',
  'JOIN',
  'LEFT',
  'RIGHT',
  'INNER',
  'ON',
  'ORDER',
  'BY',
  'GROUP',
  'LIMIT',
])

const CONSTANTS = new Set([
  'true',
  'false',
  'null',
  'undefined',
  'None',
  'True',
  'False',
  'NaN',
  'Infinity',
])

const PRIMITIVE_TYPES = new Set([
  'any',
  'bigint',
  'boolean',
  'never',
  'number',
  'object',
  'string',
  'symbol',
  'unknown',
])

const BUILTIN_TYPES = new Set([
  'Array',
  'Boolean',
  'Date',
  'Dict',
  'Error',
  'Event',
  'HTMLElement',
  'HTMLButtonElement',
  'HTMLInputElement',
  'List',
  'Map',
  'Number',
  'Object',
  'Partial',
  'Pick',
  'Omit',
  'Promise',
  'Readonly',
  'Record',
  'RegExp',
  'Required',
  'Set',
  'String',
  'Tuple',
])

const BUILTIN_GLOBALS = new Set([
  'JSON',
  'Math',
  'console',
  'document',
  'print',
  'window',
  'globalThis',
])

const CSS_AT_RULE_RE = /@[a-zA-Z][\w-]*/

export function normalizeSyntaxLanguage(language?: string): NormalizedSyntaxLanguage {
  if (!language) return 'ts'
  const cleaned = language.trim().toLowerCase().replace(/^\./, '')
  return LANGUAGE_ALIASES[cleaned] ?? 'ts'
}

function pushToken(tokens: SyntaxToken[], kind: SyntaxTokenKind, value: string): void {
  if (!value) return
  const prev = tokens[tokens.length - 1]
  if (prev && prev.kind === kind) {
    prev.value += value
  } else {
    tokens.push({ kind, value })
  }
}

/** 将反引号模板字符串拆分为静态 string 片段与 `${...}` 表达式片段 */
function tokenizeTemplateLiteral(
  literal: string,
  language: NormalizedSyntaxLanguage,
  out: SyntaxToken[],
): void {
  let cursor = 0
  let i = 1
  const end = literal.endsWith('`') && literal.length > 1 ? literal.length - 1 : literal.length

  while (i < end) {
    if (literal[i] === '\\') {
      i += 2
      continue
    }
    if (literal[i] === '$' && literal[i + 1] === '{') {
      if (i > cursor) {
        pushToken(out, 'string', literal.slice(cursor, i))
      }
      pushToken(out, 'punctuation', '${')
      let depth = 1
      let exprStart = i + 2
      let j = exprStart
      while (j < end && depth > 0) {
        if (literal[j] === '\\') {
          j += 2
          continue
        }
        if (literal[j] === '{') depth += 1
        else if (literal[j] === '}') depth -= 1
        j += 1
      }
      const exprEnd = depth === 0 ? j - 1 : j
      const exprTokens = tokenizeCodeSegment(literal.slice(exprStart, exprEnd), language)
      for (const t of exprTokens) pushToken(out, t.kind, t.value)
      if (depth === 0) {
        pushToken(out, 'punctuation', '}')
      }
      cursor = j
      i = j
      continue
    }
    i += 1
  }

  if (cursor < literal.length) {
    pushToken(out, 'string', literal.slice(cursor))
  }
}

/** 对 Vue SFC 顶层 `<script>` 与 `<style>` 区块按对应子语言切分高亮 */
function tokenizeVueSfc(source: string): SyntaxToken[] {
  const tokens: SyntaxToken[] = []
  const blockRe = /(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2\s*>)/gi
  let cursor = 0

  for (const match of source.matchAll(blockRe)) {
    const index = match.index ?? 0
    if (index > cursor) {
      for (const token of tokenizeCodeSegment(source.slice(cursor, index), 'html')) {
        pushToken(tokens, token.kind, token.value)
      }
    }

    const openTag = match[1]
    const tagName = match[2].toLowerCase()
    const body = match[3]
    const closeTag = match[4]
    const innerLang: NormalizedSyntaxLanguage = tagName === 'style' ? 'css' : 'ts'

    for (const token of tokenizeCodeSegment(openTag, 'html')) {
      pushToken(tokens, token.kind, token.value)
    }
    for (const token of tokenizeCodeSegment(body, innerLang)) {
      pushToken(tokens, token.kind, token.value)
    }
    for (const token of tokenizeCodeSegment(closeTag, 'html')) {
      pushToken(tokens, token.kind, token.value)
    }

    cursor = index + match[0].length
  }

  if (cursor < source.length) {
    for (const token of tokenizeCodeSegment(source.slice(cursor), 'html')) {
      pushToken(tokens, token.kind, token.value)
    }
  }

  return tokens
}

function tokenizeCss(source: string): SyntaxToken[] {
  const tokens: SyntaxToken[] = []
  const cssRe =
    /(\/\*[\s\S]*?\*\/)|("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*')|(@[a-zA-Z][\w-]*)|(#[0-9a-fA-F]{3,8}\b)|(--[a-zA-Z0-9_-]+)|(\b\d+(?:\.\d+)?(?:px|rem|em|vh|vw|dvh|%|ms|s|deg|fr|ch)?\b)|([a-zA-Z-]+(?=\s*\())|([a-zA-Z-]+(?=\s*:))|([.#][a-zA-Z_-][\w-]*)|([{}()[\],.;:])/g

  let cursor = 0
  for (const match of source.matchAll(cssRe)) {
    const index = match.index ?? 0
    if (index > cursor) {
      pushToken(tokens, 'plain', source.slice(cursor, index))
    }

    const [full, comment, str, atRule, hexColor, cssVar, num, fn, prop, selector, punct] = match
    if (comment) pushToken(tokens, 'comment', full)
    else if (str) pushToken(tokens, 'string', full)
    else if (atRule && CSS_AT_RULE_RE.test(full)) pushToken(tokens, 'keyword', full)
    else if (hexColor) pushToken(tokens, 'constant', full)
    else if (cssVar) pushToken(tokens, 'property', full)
    else if (num) pushToken(tokens, 'number', full)
    else if (fn) pushToken(tokens, 'function', full)
    else if (prop) pushToken(tokens, 'property', full)
    else if (selector) pushToken(tokens, 'tag', full)
    else if (punct) pushToken(tokens, 'punctuation', full)
    else pushToken(tokens, 'plain', full)

    cursor = index + full.length
  }

  if (cursor < source.length) {
    pushToken(tokens, 'plain', source.slice(cursor))
  }

  return tokens
}

function tokenizeMarkupTag(tagChunk: string): SyntaxToken[] {
  const tokens: SyntaxToken[] = []
  const openMatch = tagChunk.match(/^(<\/?)([A-Za-z][\w:-]*)/)
  if (!openMatch) {
    pushToken(tokens, 'plain', tagChunk)
    return tokens
  }

  pushToken(tokens, 'punctuation', openMatch[1])
  pushToken(tokens, 'tag', openMatch[2])

  const rest = tagChunk.slice(openMatch[0].length)
  const attrRe =
    /("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*')|((?:v-[\w:.-]+|[:@#][\w.-]+|[a-zA-Z_][\w:.-]*)(?=\s*(?:=|\/>|>|\s)))|(\/?>)|(=)/g

  let cursor = 0
  for (const match of rest.matchAll(attrRe)) {
    const index = match.index ?? 0
    if (index > cursor) {
      pushToken(tokens, 'plain', rest.slice(cursor, index))
    }
    const [full, str, attr, closeBracket, eq] = match
    if (str) pushToken(tokens, 'string', full)
    else if (attr) pushToken(tokens, 'attribute', full)
    else if (closeBracket) pushToken(tokens, 'punctuation', full)
    else if (eq) pushToken(tokens, 'operator', full)
    else pushToken(tokens, 'plain', full)

    cursor = index + full.length
  }

  if (cursor < rest.length) {
    pushToken(tokens, 'plain', rest.slice(cursor))
  }

  return tokens
}

/** 检查 `<TagName ...>` 前文是否位于合法 JSX/HTML 标签位置（排除 TS 泛型如 `ref<Foo>()` 与比较运算 `a < b`） */
function isMarkupTagStart(source: string, index: number, fullTag: string): boolean {
  if (fullTag.startsWith('</')) return true

  const before = source.slice(0, index).trimEnd()
  if (!before) return true

  const lastChar = before[before.length - 1]
  // 紧跟在标识符、闭括号或数字后的 `<` 属于泛型或比较运算符，例如 ref<Foo> / Array<string> / a < b
  if (/[A-Za-z0-9_$)\]]/.test(lastChar)) {
    // 排除 return <div /> / export default <div /> 等关键字前缀
    const prevWord = before.match(/([A-Za-z_$][\w$]*)$/)?.[1]
    if (!prevWord || !KEYWORDS.has(prevWord)) {
      return false
    }
  }

  return true
}

function tokenizeCodeSegment(source: string, language: NormalizedSyntaxLanguage): SyntaxToken[] {
  if (!source) return []
  if (language === 'plain') return [{ kind: 'plain', value: source }]
  if (language === 'css') return tokenizeCss(source)

  const allowHashComment = HASH_COMMENT_LANGUAGES.has(language)
  const allowMarkup = MARKUP_LANGUAGES.has(language)

  const commentPart = allowHashComment
    ? '(\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n\\r]*|#[^\\n\\r]*|<!--[\\s\\S]*?-->)'
    : '(\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n\\r]*|<!--[\\s\\S]*?-->)'
  const stringPart = '(`(?:\\\\[\\s\\S]|[^`\\\\])*`|"(?:\\\\[\\s\\S]|[^"\\\\])*"|\'(?:\\\\[\\s\\S]|[^\'\\\\])*\')'
  const markupPart = allowMarkup
    ? '(<\\/?[A-Za-z][\\w:-]*(?:\\s+(?:[^"\'<>]|"(?:\\\\[\\s\\S]|[^"\\\\])*"|\'(?:\\\\[\\s\\S]|[^\'\\\\])*\')*)?\\s*\\/?>)'
    : '($^)'
  const numberPart = '(\\b(?:0x[\\da-fA-F]+|\\d+(?:\\.\\d+)?(?:e[+-]?\\d+)?)\\b)'
  const identPart = '(\\b[A-Za-z_$][\\w$]*\\b)'
  const opPart = '(=>|===|!==|==|!=|<=|>=|\\|\\||&&|\\?\\?|[+\\-*/%=&|!<>?~^]+)'
  const punctPart = '([{}()[\\],.;:])'

  const pattern = new RegExp(
    `${commentPart}|${stringPart}|${markupPart}|${numberPart}|${identPart}|${opPart}|${punctPart}`,
    'g',
  )

  const tokens: SyntaxToken[] = []
  let cursor = 0

  for (const match of source.matchAll(pattern)) {
    const index = match.index ?? 0
    if (index > cursor) {
      pushToken(tokens, 'plain', source.slice(cursor, index))
    }

    const [full, comment, str, markupTag, num, ident, op, punct] = match

    if (comment) {
      pushToken(tokens, 'comment', full)
    } else if (str) {
      const after = source.slice(index + full.length)
      if (language === 'json' && /^\s*:/.test(after)) {
        pushToken(tokens, 'property', full)
      } else if (full.startsWith('`')) {
        tokenizeTemplateLiteral(full, language, tokens)
      } else {
        pushToken(tokens, 'string', full)
      }
    } else if (markupTag && allowMarkup && isMarkupTagStart(source, index, markupTag)) {
      for (const t of tokenizeMarkupTag(markupTag)) {
        pushToken(tokens, t.kind, t.value)
      }
    } else if (markupTag) {
      // 不是合法 HTML/JSX 标签（如 TS 泛型 `<VisAccordionValue>`）：回退以普通代码解析内部内容
      for (const t of tokenizeCodeSegment(markupTag, 'ts')) {
        pushToken(tokens, t.kind, t.value)
      }
    } else if (num) {
      pushToken(tokens, 'number', full)
    } else if (ident) {
      const before = source.slice(0, index)
      const after = source.slice(index + full.length)
      const isPropertyAccess = /\.\s*$/.test(before)
      const isObjectKey =
        !isPropertyAccess &&
        /^\s*:/.test(after) &&
        !before.trimEnd().endsWith('?')
      const isCall = /^\s*(?:<[^>\n]+>\s*)?\(/.test(after)

      if (CONSTANTS.has(full)) {
        pushToken(tokens, 'constant', full)
      } else if (KEYWORDS.has(full) && !isPropertyAccess && !isObjectKey) {
        pushToken(tokens, 'keyword', full)
      } else if (PRIMITIVE_TYPES.has(full) && !isPropertyAccess && !isObjectKey) {
        pushToken(tokens, 'type', full)
      } else if (BUILTIN_TYPES.has(full) && !isPropertyAccess) {
        pushToken(tokens, 'type', full)
      } else if (BUILTIN_GLOBALS.has(full) && !isPropertyAccess) {
        pushToken(tokens, 'builtin', full)
      } else if (isCall) {
        pushToken(tokens, 'function', full)
      } else if (isPropertyAccess || isObjectKey) {
        pushToken(tokens, 'property', full)
      } else if (/^[A-Z][A-Za-z0-9_]*$/.test(full)) {
        pushToken(tokens, 'type', full)
      } else {
        pushToken(tokens, 'plain', full)
      }
    } else if (op) {
      pushToken(tokens, 'operator', full)
    } else if (punct) {
      pushToken(tokens, 'punctuation', full)
    } else {
      pushToken(tokens, 'plain', full)
    }

    cursor = index + full.length
  }

  if (cursor < source.length) {
    pushToken(tokens, 'plain', source.slice(cursor))
  }

  return tokens
}

export function highlightCode(source: string, language?: string): SyntaxToken[] {
  if (!source) return []
  const normalized = normalizeSyntaxLanguage(language)
  if (normalized === 'vue') {
    return tokenizeVueSfc(source)
  }
  return tokenizeCodeSegment(source, normalized)
}

/** 将高亮后的全局 token 列表安全按行切分，确保跨行注释与多行模板字符串每行保持正确 token 类型 */
export function highlightCodeLines(source: string, language?: string): SyntaxToken[][] {
  const cleaned = source.replace(/\n$/, '')
  const tokens = highlightCode(cleaned, language)
  const lines: SyntaxToken[][] = [[]]

  for (const token of tokens) {
    if (!token.value.includes('\n')) {
      lines[lines.length - 1].push(token)
      continue
    }

    const parts = token.value.split('\n')
    parts.forEach((part, idx) => {
      if (idx > 0) lines.push([])
      if (part) {
        lines[lines.length - 1].push({ kind: token.kind, value: part })
      }
    })
  }

  return lines
}
