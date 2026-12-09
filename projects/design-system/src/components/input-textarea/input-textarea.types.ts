export type VisInputTextareaState = 'default' | 'hover' | 'focus' | 'danger'

export interface VisInputTextareaProps {
  modelValue?: string
  placeholder?: string
  valueText?: string
  state?: VisInputTextareaState
  disabled?: boolean
  readonly?: boolean
  error?: string | boolean
  /** @deprecated 请优先由 modelValue 控制空值/已填状态，内部自动推导 data-empty */
  filled?: boolean
  maxLength?: number | boolean
  textCount?: boolean
  name?: string
  ariaLabel?: string
  ariaLabelledby?: string
  ariaDescribedby?: string
  id?: string
}
