import type { VisConditionField, VisConditionGroupValue, VisConditionScalar } from '../condition-group'
import type { VisSegmentedOption } from '../segmented/segmented.types'

export type VisFilterField = VisConditionField
export type VisFilterMode = 'basic' | 'advanced'
export interface VisFilterModel {
  keyword: string
  scope?: VisConditionScalar
  expression: VisConditionGroupValue | null
}

export interface VisFilterProps {
  modelValue?: VisFilterModel
  fields: VisFilterField[]
  /** Basic shows quick cells; advanced shows a collapsible condition builder. */
  mode?: VisFilterMode
  scopes?: VisSegmentedOption[]
  showScopeSettings?: boolean
  search?: boolean
  searchPlaceholder?: string
  debounce?: number
  disabled?: boolean
  expanded?: boolean
  saveView?: boolean
  maxDepth?: number
  maxConditions?: number
  ariaLabel?: string
}
