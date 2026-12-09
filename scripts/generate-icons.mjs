#!/usr/bin/env node
/**
 * 统一图标生成脚本
 *
 * 从 projects/design-system/src/components/icons/svg/*.svg 生成：
 * 1. generated/names.generated.ts        - 轻量 iconNames 与 IconName 类型
 * 2. generated/icons/<ComponentName>.ts  - 单个可 Tree-shaking 的 Vue 图标组件
 * 3. generated/components.generated.ts   - 全量具名图标导出索引
 * 4. generated/registry.generated.ts     - 兼容导出的全量 SVG 字符串字典
 *
 * 生成时自动规范化 SVG 根节点，并剥离全画布无意义 <clipPath>（防止同页多实例 ID 冲突）。
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(__dirname, '..')
const ICONS_ROOT = path.join(ROOT, 'projects/design-system/src/components/icons')
const SVG_DIR = path.join(ICONS_ROOT, 'svg')
const GENERATED_DIR = path.join(ICONS_ROOT, 'generated')
const GENERATED_ICONS_DIR = path.join(GENERATED_DIR, 'icons')

function toComponentName(name) {
  return `${name
    .split('-')
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join('')}Icon`
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function escapeTemplateLiteral(value) {
  return value.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${')
}

const ALLOWED_SVG_TAGS = new Set([
  'path',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'ellipse',
])

function escapeHtmlAttr(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function normalizeColorValue(value) {
  const lowered = value.trim().toLowerCase()
  if (lowered === 'none' || lowered === 'transparent' || lowered === 'currentcolor') {
    return lowered === 'currentcolor' ? 'currentColor' : lowered
  }
  return 'currentColor'
}

function parseSvgNodes(rawMarkup, filename) {
  let cleaned = rawMarkup.replace(/^\uFEFF/, '').trim()

  if (!/viewBox=["']0 0 16 16["']/i.test(cleaned)) {
    throw new Error(`[generate-icons] ${filename} 缺少标准 viewBox="0 0 16 16"`)
  }

  // 剥离全画布 16x16 无意义 clipPath，避免同页多实例 id 冲突
  const defsClipRe =
    /<defs>\s*<clipPath\s+id="([^"]+)">\s*<rect\b([^>]*)\/?>\s*(?:<\/rect>\s*)?<\/clipPath>\s*<\/defs>/gi
  const clipIds = []
  cleaned = cleaned.replace(defsClipRe, (match, clipId, rectAttrs) => {
    const isFullWidth = /\bwidth="16"/.test(rectAttrs)
    const isFullHeight = /\bheight="16"/.test(rectAttrs)
    const hasOffset = /\b(?:x|y)="(?!0(?:\.0+)?")[^"]+"/.test(rectAttrs)
    if (!isFullWidth || !isFullHeight || hasOffset) {
      return match
    }
    clipIds.push(clipId)
    return ''
  })
  for (const clipId of clipIds) {
    const gClipRe = new RegExp(
      `<g\\s+clip-path="url\\(#${escapeRegExp(clipId)}\\)">([\\s\\S]*?)<\\/g>`,
      'g',
    )
    cleaned = cleaned.replace(gClipRe, '$1')
  }

  if (/<clipPath\b/i.test(cleaned) || /\bid="/i.test(cleaned)) {
    throw new Error(`[generate-icons] ${filename} 仍包含未剥离的 clipPath 或静态 id`)
  }

  const innerMatch = cleaned.match(/^<svg\b[^>]*>([\s\S]*?)<\/svg>$/i)
  if (!innerMatch) {
    throw new Error(`[generate-icons] ${filename} 规范化后不是合法 SVG`)
  }

  const inner = innerMatch[1].replace(/\r?\n/g, ' ').replace(/>\s+</g, '><').trim()
  const nodes = []
  const elementRe = /<([a-zA-Z][a-zA-Z0-9:-]*)\b([^>]*?)(?:\/>|><\/\1>)/g
  let consumed = 0

  for (const match of inner.matchAll(elementRe)) {
    const gap = inner.slice(consumed, match.index).trim()
    if (gap) {
      throw new Error(`[generate-icons] ${filename} 包含无法解析的 SVG 片段: ${gap}`)
    }
    consumed = match.index + match[0].length

    const tag = match[1].toLowerCase()
    if (!ALLOWED_SVG_TAGS.has(tag)) {
      throw new Error(`[generate-icons] ${filename} 包含不支持的 SVG 元素 <${tag}>`)
    }

    const attrs = {}
    for (const attrMatch of match[2].matchAll(/([a-zA-Z:-]+)="([^"]*)"/g)) {
      const attrName = attrMatch[1]
      const attrValue = attrMatch[2]

      if (attrName === 'stroke-width') {
        // 运行期由 createIconComponent 按 24px -> 2px（<12px 固定 1px）规则统一注入
        continue
      }

      if (attrName === 'stroke' || attrName === 'fill') {
        attrs[attrName] = normalizeColorValue(attrValue)
        continue
      }

      attrs[attrName] = attrValue
    }

    nodes.push([tag, attrs])
  }

  if (inner.slice(consumed).trim() || nodes.length === 0) {
    throw new Error(`[generate-icons] ${filename} 解析 SVG 子节点不完整`)
  }

  return nodes
}

function serializeNodesToSvg(nodes) {
  const children = nodes
    .map(([tag, attrs]) => {
      const serializedAttrs = Object.entries(
        'stroke' in attrs ? { ...attrs, 'stroke-width': '1.33' } : attrs,
      )
        .map(([key, value]) => `${key}="${escapeHtmlAttr(value)}"`)
        .join(' ')
      return `<${tag} ${serializedAttrs}/>`
    })
    .join('')

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none">${children}</svg>`
}

function main() {
  if (!fs.existsSync(SVG_DIR)) {
    throw new Error(`[generate-icons] 未找到 SVG 源目录: ${SVG_DIR}`)
  }

  fs.mkdirSync(GENERATED_ICONS_DIR, { recursive: true })

  const svgFiles = fs
    .readdirSync(SVG_DIR)
    .filter((file) => file.endsWith('.svg'))
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))

  const icons = []
  const seenComponents = new Set()

  for (const file of svgFiles) {
    const name = file.slice(0, -4)
    const componentName = toComponentName(name)
    if (seenComponents.has(componentName)) {
      throw new Error(`[generate-icons] 组件名冲突: ${componentName} (${file})`)
    }
    seenComponents.add(componentName)

    const raw = fs.readFileSync(path.join(SVG_DIR, file), 'utf8')
    const nodes = parseSvgNodes(raw, file)
    const markup = serializeNodesToSvg(nodes)
    icons.push({ name, componentName, nodes, markup })
  }

  // 清理历史孤儿生成文件
  const expectedTsFiles = new Set(icons.map((item) => `${item.componentName}.ts`))
  for (const entry of fs.readdirSync(GENERATED_ICONS_DIR, { withFileTypes: true })) {
    const entryPath = path.join(GENERATED_ICONS_DIR, entry.name)
    if (entry.isDirectory()) {
      fs.rmSync(entryPath, { recursive: true, force: true })
    } else if (entry.name.endsWith('.ts') && !expectedTsFiles.has(entry.name)) {
      fs.rmSync(entryPath, { force: true })
    }
  }

  // 1. 写入单个图标组件模块（直接传入结构化 SVG 节点，渲染原生 <svg> VNode）
  for (const { name, componentName, nodes } of icons) {
    const targetPath = path.join(GENERATED_ICONS_DIR, `${componentName}.ts`)
    const source = [
      `import { createIconComponent } from '../../createIconComponent'`,
      ``,
      `export const ${componentName} = /* @__PURE__ */ createIconComponent(${JSON.stringify(name)}, ${JSON.stringify(componentName)}, ${JSON.stringify(nodes)})`,
      ``,
    ].join('\n')
    fs.writeFileSync(targetPath, source, 'utf8')
  }

  // 2. 写入轻量 names.generated.ts
  const namesSource = [
    `export const iconNames = [`,
    ...icons.map(({ name }) => `  ${JSON.stringify(name)},`),
    `] as const`,
    ``,
    `export type IconName = (typeof iconNames)[number]`,
    ``,
  ].join('\n')
  fs.writeFileSync(path.join(GENERATED_DIR, 'names.generated.ts'), namesSource, 'utf8')

  // 3. 写入 components.generated.ts
  const componentsSource = [
    ...icons.map(({ componentName }) => `export { ${componentName} } from './icons/${componentName}'`),
    ``,
  ].join('\n')
  fs.writeFileSync(path.join(GENERATED_DIR, 'components.generated.ts'), componentsSource, 'utf8')

  // 4. 写入兼容的 registry.generated.ts
  const registrySource = [
    `export { iconNames } from './names.generated'`,
    `export type { IconName } from './names.generated'`,
    `import type { IconName } from './names.generated'`,
    ``,
    `export const iconRegistry: Record<IconName, string> = {`,
    ...icons.map(({ name, markup }) => `  ${JSON.stringify(name)}: \`${escapeTemplateLiteral(markup)}\`,`),
    `}`,
    ``,
  ].join('\n')
  fs.writeFileSync(path.join(GENERATED_DIR, 'registry.generated.ts'), registrySource, 'utf8')

  console.log(
    `[generate-icons] 已统一生成 ${icons.length} 个基础图标组件（0 扩展特例，0 静态 clipPath ID）。`,
  )
}

main()
