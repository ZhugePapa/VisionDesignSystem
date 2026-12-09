import type { IconName } from '../icons'

export type VisInputSearchBoxState = 'default' | 'hover' | 'focus'

export interface VisInputSearchBoxProps {
  modelValue?: string
  placeholder?: string
  valueText?: string
  /** @deprecated 请优先由 modelValue 控制空值/已填状态，内部自动推导 data-empty */
  filled?: boolean
  filter?: boolean
  simple?: boolean
  disabled?: boolean
  readonly?: boolean
  state?: VisInputSearchBoxState
  ariaLabel?: string
  ariaLabelledby?: string
  ariaDescribedby?: string
  id?: string
  searchIconName?: IconName
  filterIconName?: IconName
}
