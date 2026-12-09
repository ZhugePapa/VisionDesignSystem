import { computed, defineComponent, h } from 'vue'

import './icon.css'
import type { IconName } from './generated/names.generated'
import {
  getNumericIconSize,
  normalizeIconSize,
  normalizeIconStrokeWidth,
  resolveIconStrokeWidth,
  sanitizeSvgMarkup,
  type IconSvgElementTag,
  type IconSvgNode,
} from './iconMetrics'

export {
  getNumericIconSize,
  normalizeIconSize,
  normalizeIconStrokeWidth,
  resolveIconStrokeWidth,
  sanitizeSvgMarkup,
}
export type { IconSvgElementTag, IconSvgNode }

export type IconComponentProps = {
  size?: number | string
  strokeWidth?: number | string
  label?: string
  decorative?: boolean
}

export function createIconComponent(
  name: IconName,
  componentName: string,
  nodes: readonly IconSvgNode[],
) {
  return defineComponent({
    name: componentName,
    props: {
      size: {
        type: [Number, String],
        default: 16,
      },
      strokeWidth: {
        type: [Number, String],
        default: undefined,
      },
      label: {
        type: String,
        default: undefined,
      },
      decorative: {
        type: Boolean,
        default: true,
      },
    },
    setup(props) {
      const resolvedSize = computed(() => normalizeIconSize(props.size))
      const resolvedStrokeWidth = computed(() => resolveIconStrokeWidth(props.size, props.strokeWidth))
      const iconStyle = computed(() => ({
        width: resolvedSize.value,
        height: resolvedSize.value,
        '--vis-icon-stroke-width': resolvedStrokeWidth.value,
      }))

      return () =>
        h(
          'svg',
          {
            xmlns: 'http://www.w3.org/2000/svg',
            viewBox: '0 0 16 16',
            fill: 'none',
            class: 'vis-icon',
            style: iconStyle.value,
            focusable: 'false',
            'aria-hidden': props.decorative ? 'true' : undefined,
            'aria-label': props.decorative ? undefined : props.label ?? name,
            role: props.decorative ? undefined : 'img',
          },
          nodes.map(([tag, attrs]) =>
            h(
              tag,
              'stroke' in attrs
                ? { ...attrs, 'stroke-width': resolvedStrokeWidth.value }
                : attrs,
            ),
          ),
        )
    },
  })
}
