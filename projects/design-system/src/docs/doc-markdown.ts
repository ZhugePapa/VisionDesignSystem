export interface DocPageMeta {
  title?: string
  subtitle?: string
  description?: string
  importPath?: string
  badge?: string
  since?: string
  elementEquivalent?: string
}

export interface ParsedDocMarkdown {
  meta: DocPageMeta
  body: string
}

const SELF_CLOSING_CUSTOM_TAG_RE = /<(doc-demo|doc-api|doc-note)\b([^>]*?)\s*\/>/gi
const NOTE_BLOCK_RE = /<doc-note\b([^>]*)>([\s\S]*?)<\/doc-note>/gi

function stripQuotes(value: string): string {
  const trimmed = value.trim()
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1)
  }
  return trimmed
}

/**
 * 解析文档顶部的轻量 YAML Frontmatter（仅支持键值标量）。
 */
export function parseDocFrontmatter(raw: string): ParsedDocMarkdown {
  const normalized = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n+|$)/)
  if (!match) {
    return { meta: {}, body: normalized }
  }

  const meta: DocPageMeta = {}
  const lines = match[1].split('\n')
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const sepIndex = trimmed.indexOf(':')
    if (sepIndex <= 0) continue

    const key = trimmed.slice(0, sepIndex).trim()
    const value = stripQuotes(trimmed.slice(sepIndex + 1))
    if (!value) continue

    if (
      key === 'title' ||
      key === 'subtitle' ||
      key === 'description' ||
      key === 'importPath' ||
      key === 'badge' ||
      key === 'since' ||
      key === 'elementEquivalent'
    ) {
      meta[key] = value
    }
  }

  return {
    meta,
    body: normalized.slice(match[0].length),
  }
}

/**
 * 规范化文档 Markdown 中的自定义组件标签（避开围栏代码块）：
 * 1. 将 <doc-demo ... /> 等自闭合标签转为 HTML5 合法双标签；
 * 2. 确保 <doc-note> 内部前后有空行，使 marked 正常解析其中的行内 Markdown。
 */
export function normalizeDocMarkdown(body: string): string {
  const lines = body.replace(/\r\n/g, '\n').split('\n')
  const segments: Array<{ isCode: boolean; content: string }> = []
  let inFence = false
  let fenceMarker = ''
  let buffer: string[] = []

  const flush = (isCode: boolean) => {
    if (buffer.length > 0) {
      segments.push({ isCode, content: buffer.join('\n') })
      buffer = []
    }
  }

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(```+|~~~+)/)
    if (fenceMatch) {
      const marker = fenceMatch[1][0]
      if (!inFence) {
        flush(false)
        inFence = true
        fenceMarker = marker
        buffer.push(line)
      } else if (marker === fenceMarker) {
        buffer.push(line)
        flush(true)
        inFence = false
        fenceMarker = ''
      } else {
        buffer.push(line)
      }
      continue
    }

    buffer.push(line)
  }

  flush(inFence)

  return segments
    .map((segment) => {
      if (segment.isCode) return segment.content

      let next = segment.content.replace(
        SELF_CLOSING_CUSTOM_TAG_RE,
        (_full, tag: string, attrs: string) => `<${tag.toLowerCase()}${attrs}></${tag.toLowerCase()}>`,
      )

      next = next.replace(
        /<(doc-demo|doc-api)\b([^>]*)><\/\1>/gi,
        (_full, tag: string, attrs: string) =>
          `<div class="doc-md-block"><${tag.toLowerCase()}${attrs}></${tag.toLowerCase()}></div>`,
      )

      next = next.replace(NOTE_BLOCK_RE, (_full, attrs: string, inner: string) => {
        const cleanedInner = inner.trim()
        if (!cleanedInner) return `<div class="doc-md-block"><doc-note${attrs}></doc-note></div>`
        return `<div class="doc-md-block">\n<doc-note${attrs}>\n\n${cleanedInner}\n\n</doc-note>\n</div>`
      })

      return next
    })
    .join('\n')
}

export function slugifyDocHeading(text: string, prefix: string, usedIds: Set<string>): string {
  const base = text
    .trim()
    .toLowerCase()
    .replace(/[`*_~()[\]{}<>'".,:;!?/\\|+=@#$%^&]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

  const candidate = base ? `${prefix}-${base}` : `${prefix}-section`
  let unique = candidate
  let suffix = 2
  while (usedIds.has(unique)) {
    unique = `${candidate}-${suffix}`
    suffix += 1
  }
  usedIds.add(unique)
  return unique
}
