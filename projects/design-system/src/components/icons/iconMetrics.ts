export type IconSvgElementTag =
  | 'path'
  | 'circle'
  | 'rect'
  | 'line'
  | 'polyline'
  | 'polygon'
  | 'ellipse'

export type IconSvgNode = readonly [tag: IconSvgElementTag, attrs: Readonly<Record<string, string>>]

const ICON_VIEWBOX_SIZE = 16
const ICON_BASE_SIZE = 12
const ICON_BASE_RENDERED_STROKE_WIDTH = 1
const ICON_STROKE_INCREMENT_PER_PX = 0.05 // 尺寸每增加 2px，线宽增加 0.1px
const ICON_DEFAULT_FALLBACK_SIZE = 16

export function normalizeIconSize(size: number | string): string {
  if (typeof size === 'number') return `${size}px`
  const trimmed = size.trim()
  if (/^[\d.]+$/.test(trimmed)) return `${trimmed}px`
  return trimmed
}

export function normalizeIconStrokeWidth(strokeWidth: number | string): string {
  return typeof strokeWidth === 'number' ? String(strokeWidth) : strokeWidth.trim()
}

function formatIconStrokeWidth(strokeWidth: number): string {
  return Number(strokeWidth.toFixed(6)).toString()
}

export function getNumericIconSize(size: number | string): number | undefined {
  if (typeof size === 'number') return size

  const trimmed = size.trim()
  const rawSize = trimmed.match(/^(\d+(?:\.\d+)?)(?:px)?$/)
  if (rawSize) return Number(rawSize[1])

  const spacingToken = trimmed.match(/^var\(--space-(\d+(?:\.\d+)?)\)$/)
  if (spacingToken) return Number(spacingToken[1])

  return undefined
}

/**
 * 图标默认线宽规则（基于 16×16 SVG viewBox）：
 * - 以 12px 尺寸对应 1px 视觉渲染线宽为基准，尺寸每增加 2px，线宽增加 0.1px（如 16px -> 1.2px，24px -> 1.6px）；
 * - 当尺寸小于 12px 时，视觉渲染线宽保持 1px 不变；
 * - 返回换算后的 SVG user-unit stroke-width 值。
 */
export function resolveIconStrokeWidth(size: number | string, strokeWidth?: number | string): string {
  if (strokeWidth != null) return normalizeIconStrokeWidth(strokeWidth)

  const numericSize = getNumericIconSize(size)
  if (!numericSize || numericSize <= 0) {
    const fallbackRendered =
      ICON_BASE_RENDERED_STROKE_WIDTH +
      (ICON_DEFAULT_FALLBACK_SIZE - ICON_BASE_SIZE) * ICON_STROKE_INCREMENT_PER_PX
    return formatIconStrokeWidth((fallbackRendered * ICON_VIEWBOX_SIZE) / ICON_DEFAULT_FALLBACK_SIZE)
  }

  const renderedStrokeWidth =
    numericSize <= ICON_BASE_SIZE
      ? ICON_BASE_RENDERED_STROKE_WIDTH
      : ICON_BASE_RENDERED_STROKE_WIDTH + (numericSize - ICON_BASE_SIZE) * ICON_STROKE_INCREMENT_PER_PX

  return formatIconStrokeWidth((renderedStrokeWidth * ICON_VIEWBOX_SIZE) / numericSize)
}

export function sanitizeSvgMarkup(markup: string): string {
  const trimmed = markup.trim()
  if (!trimmed.startsWith('<svg ') || !trimmed.endsWith('</svg>')) return ''

  return trimmed
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s(?:href|xlink:href)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi, '')
}
