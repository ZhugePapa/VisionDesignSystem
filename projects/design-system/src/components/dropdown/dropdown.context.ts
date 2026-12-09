import type { ComputedRef, InjectionKey } from 'vue'

export const visDropdownContextKey: InjectionKey<{
  isPanel: ComputedRef<boolean>
  closeMenu: () => void
}> = Symbol('visDropdown')
