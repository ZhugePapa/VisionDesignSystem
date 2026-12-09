import type { ComputedRef, InjectionKey } from 'vue'

import type {
  VisAccordionHeadingTag,
  VisAccordionItemData,
  VisAccordionItemKey,
  VisAccordionSize,
} from './accordion.types'

export interface VisAccordionContext {
  borderless: ComputedRef<boolean>
  icon: ComputedRef<boolean>
  size: ComputedRef<VisAccordionSize>
  headingTag: ComputedRef<VisAccordionHeadingTag>
  isItemExpanded: (key: VisAccordionItemKey) => boolean
  toggleItem: (key: VisAccordionItemKey, nextExpanded: boolean, item?: VisAccordionItemData) => void
  onTriggerKeydown: (event: KeyboardEvent) => void
}

export const visAccordionContextKey: InjectionKey<VisAccordionContext> = Symbol('vis-accordion-context')
