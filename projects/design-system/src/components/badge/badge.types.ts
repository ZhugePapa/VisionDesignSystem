import type { TagProps as ElementTagProps } from 'element-plus'

import type { IconName } from '../icons/generated/names.generated'
import type { VisTone } from '../../styles/state.types'

export type VisBadgeColor =
  | 'grey'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'moss'
  | 'green'
  | 'aqua'
  | 'cyan'
  | 'blue'
  | 'purple'
  | 'violet'
  | 'scarlet'
  | 'pink'

export type VisBadgeSize = 'sm' | 'md'
export type VisBadgeVariantType = 'default' | 'icon' | 'dot' | 'icon-only' | 'dot-only'

/** @deprecated Use the Figma `color` prop. Legacy semantic values remain supported. */
export type VisBadgeColorType = VisBadgeColor | 'danger' | 'warning' | 'success' | 'brand' | 'info'

/** @deprecated Prefer `default | icon | dot | icon-only | dot-only`. Legacy values remain supported during migration. */
export type VisBadgeType = VisBadgeVariantType | 'status' | 'text' | 'number'

export interface VisBadgeProps {
  /** Figma color axis. */
  color?: VisBadgeColor
  /** Shared semantic tone mapped to palette color when `color` is omitted. */
  tone?: VisTone
  /** Figma size axis. */
  size?: VisBadgeSize
  /** Figma type axis, plus legacy aliases. */
  type?: VisBadgeType
  solid?: boolean
  /** @deprecated 请优先使用 type="dot-only" */
  dotOnly?: boolean
  /** @deprecated 请优先使用 type="icon-only" */
  iconOnly?: boolean
  label?: string
  iconName?: IconName
  /** @deprecated Use `color`. */
  colorType?: VisBadgeColorType
  /** @deprecated Use `label`. Kept for the legacy number badge. */
  count?: string | number
  /** @deprecated Figma Badge no longer has a subtle variant. */
  subtle?: boolean
  /** Additional Element Plus Tag props. Vision-owned props always take precedence. */
  elProps?: Partial<ElementTagProps>
}
