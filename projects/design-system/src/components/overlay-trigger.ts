import { onBeforeUnmount, onUpdated, shallowRef, watchPostEffect, type Ref } from 'vue'

const triggerSelector = 'button, a[href], input:not([type="hidden"]), select, textarea, summary, [tabindex], [role="button"]'

export function useOverlayTrigger(
  host: Ref<HTMLElement | null | undefined>,
  attributes: () => Record<string, string | undefined>,
  provideButton: () => boolean = () => false,
) {
  const trigger = shallowRef<HTMLElement>()
  const applied = new Map<string, { original: string | null; value: string }>()

  function clear(): void {
    const element = trigger.value
    if (!element) return
    for (const [name, { original, value }] of applied) {
      if (element.getAttribute(name) !== value) continue
      if (original === null) element.removeAttribute(name)
      else element.setAttribute(name, original)
    }
    applied.clear()
  }

  function sync(): void {
    const wrapper = host.value
    const fallback = provideButton()
    const next = wrapper?.querySelector<HTMLElement>(triggerSelector) ?? (fallback ? wrapper ?? undefined : undefined)
    const nextAttributes = attributes()
    if (next !== trigger.value) clear()
    trigger.value = next
    if (!next) return

    if (next === wrapper) {
      nextAttributes.role = 'button'
      nextAttributes.tabindex = '0'
    }

    for (const name of new Set([...applied.keys(), ...Object.keys(nextAttributes)])) {
      const value = nextAttributes[name]
      const previous = applied.get(name)
      const current = next.getAttribute(name)
      const original = previous && current === previous.value ? previous.original : current
      if (value === undefined) {
        if (original === null) next.removeAttribute(name)
        else if (current !== original) next.setAttribute(name, original)
        applied.delete(name)
        continue
      }
      const resolved = name === 'aria-describedby' && original
        ? [...new Set([...original.split(/\s+/), value])].join(' ')
        : original ?? value
      if (current !== resolved) next.setAttribute(name, resolved)
      if (original !== resolved) applied.set(name, { original, value: resolved })
      else applied.delete(name)
    }
  }

  watchPostEffect(sync)
  onUpdated(sync)
  onBeforeUnmount(clear)
  return trigger
}
