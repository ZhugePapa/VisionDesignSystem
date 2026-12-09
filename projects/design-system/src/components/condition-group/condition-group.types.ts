import type { VisAvatarImageVariant } from '../avatar/avatar.types'

export type VisConditionScalar = string | number | boolean
export type VisConditionValue = VisConditionScalar | VisConditionScalar[] | null
export type VisConditionCombinator = 'and' | 'or'
export type VisConditionFieldType = 'text' | 'enum' | 'user' | 'date' | 'number' | 'boolean' | 'custom'
export type VisConditionOperator = 'contains' | 'notContains' | 'eq' | 'ne' | 'in' | 'notIn' | 'gt' | 'gte' | 'lt' | 'lte' | 'between' | 'empty' | 'notEmpty'

export interface VisConditionOption {
  value: VisConditionScalar
  label: string
  disabled?: boolean
  subtitle?: string
  avatarSrc?: string
  avatarImageVariant?: VisAvatarImageVariant
}

/** Field schema shared by the condition builder and Filter. Values use stable keys, not labels. */
export interface VisConditionField {
  key: string
  label: string
  type: VisConditionFieldType
  quick?: boolean
  disabled?: boolean
  placeholder?: string
  operators?: VisConditionOperator[]
  options?: VisConditionOption[]
  validate?: (value: VisConditionValue, rule: VisConditionRule) => string | undefined
}

export interface VisConditionRule {
  kind: 'rule'
  id: string
  field: string
  operator: VisConditionOperator
  value: VisConditionValue
}

export interface VisConditionGroupValue {
  kind: 'group'
  id: string
  combinator: VisConditionCombinator
  children: VisConditionNode[]
}

export type VisConditionNode = VisConditionRule | VisConditionGroupValue
export interface VisConditionError { id: string; message: string }

export interface VisConditionGroupProps {
  modelValue: VisConditionGroupValue
  fields: VisConditionField[]
  disabled?: boolean
  /** Root is depth 0; the default allows one layer of groups. */
  maxDepth?: number
  maxConditions?: number
  errors?: VisConditionError[]
  ariaLabel?: string
}
