import type { IconName } from '../icons'
import type { VisUploadStatus } from '../../styles/state.types'

export type VisUploadType = 'button' | 'trigger' | 'drag'
/** @deprecated 请优先使用统一 VisUploadStatus（'ready' | 'uploading' | 'parsing' | 'done' | 'error'）。 */
export type VisUploadLegacyFileStatus = 'default' | 'loading' | 'danger'
export type VisUploadFileStatus = VisUploadStatus | VisUploadLegacyFileStatus

export interface VisUploadFileItem {
  id: string | number
  name: string
  status?: VisUploadFileStatus
  url?: string
}

export interface VisUploadProps {
  modelValue?: VisUploadFileItem[]
  type?: VisUploadType
  uploaded?: boolean
  description?: boolean
  disabled?: boolean
  multiple?: boolean
  accept?: string
  buttonText?: string
  ariaLabel?: string
  dragTitle?: string
  dragDescription?: string
  descriptionText?: string
  fileIconName?: IconName
}
