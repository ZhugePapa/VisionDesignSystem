import type { IconName } from '../icons/generated/names.generated'

export type VisAccordionItemKey = string | number
export type VisAccordionValue = VisAccordionItemKey | VisAccordionItemKey[] | null
export type VisAccordionSize = 'md' | 'lg'
export type VisAccordionHeadingTag = 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'div'

export interface VisAccordionItemData {
  key: VisAccordionItemKey
  title: string
  content?: string
  disabled?: boolean
  iconName?: IconName
}

export interface VisAccordionTogglePayload {
  key: VisAccordionItemKey
  expanded: boolean
  item?: VisAccordionItemData
}

export interface VisAccordionProps {
  items?: VisAccordionItemData[]
  modelValue?: VisAccordionValue
  defaultValue?: VisAccordionValue
  multiple?: boolean
  size?: VisAccordionSize
  borderless?: boolean
  icon?: boolean
  headingTag?: VisAccordionHeadingTag
}

export interface VisAccordionItemProps {
  itemKey?: VisAccordionItemKey
  title?: string
  expanded?: boolean
  borderless?: boolean
  disabled?: boolean
  icon?: boolean
  iconName?: IconName
  size?: VisAccordionSize
  headingTag?: VisAccordionHeadingTag
}
