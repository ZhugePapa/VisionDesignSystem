import type { VisAvatarImageVariant } from '../avatar/avatar.types'
import type { IconName } from '../icons/generated/names.generated'
import type { VisTone } from '../../styles/state.types'

export type VisNotificationLeading = 'semantic' | 'avatar' | 'icon' | 'none'
export type VisNotificationType = 'info' | 'success' | 'warning' | 'danger' | 'avatar' | 'icon' | 'no_icon'

export interface VisNotificationProps {
  /** @deprecated 请优先使用正交属性 `leading` + `tone`。 */
  type?: VisNotificationType
  leading?: VisNotificationLeading
  tone?: VisTone
  title?: string
  description?: string
  actions?: boolean
  closeable?: boolean
  modelValue?: boolean
  width?: number | string
  iconName?: IconName
  avatarImageVariant?: VisAvatarImageVariant
  avatarName?: string
  avatarTime?: string
  actionPrimaryText?: string
  actionSecondaryText?: string
  autoClose?: boolean
}
