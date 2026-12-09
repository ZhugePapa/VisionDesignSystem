import type { VisAccordionItemKey, VisAccordionValue } from './accordion.types'

export function normalizeAccordionKeys(
  value: VisAccordionValue | undefined,
  multiple: boolean,
): VisAccordionItemKey[] {
  if (value == null) return []

  if (Array.isArray(value)) {
    const deduped: VisAccordionItemKey[] = []
    for (const key of value) {
      if (!deduped.includes(key)) deduped.push(key)
    }
    return multiple ? deduped : deduped.slice(0, 1)
  }

  return [value]
}

export function formatAccordionValue(
  keys: readonly VisAccordionItemKey[],
  multiple: boolean,
): VisAccordionValue {
  if (multiple) return [...keys]
  return keys[0] ?? null
}

export function toggleAccordionValue(
  currentKeys: readonly VisAccordionItemKey[],
  key: VisAccordionItemKey,
  multiple: boolean,
  forceExpanded?: boolean,
): {
  keys: VisAccordionItemKey[]
  value: VisAccordionValue
  expanded: boolean
} {
  const isCurrentlyExpanded = currentKeys.includes(key)
  const nextExpanded = forceExpanded ?? !isCurrentlyExpanded

  let nextKeys: VisAccordionItemKey[]
  if (multiple) {
    if (nextExpanded) {
      nextKeys = isCurrentlyExpanded ? [...currentKeys] : [...currentKeys, key]
    } else {
      nextKeys = currentKeys.filter((itemKey) => itemKey !== key)
    }
  } else {
    nextKeys = nextExpanded ? [key] : []
  }

  return {
    keys: nextKeys,
    value: formatAccordionValue(nextKeys, multiple),
    expanded: nextExpanded,
  }
}

export function resolveAccordionNavigationIndex(
  currentIndex: number,
  key: string,
  total: number,
): number | null {
  if (total <= 0) return null

  switch (key) {
    case 'ArrowDown':
      return currentIndex < 0 ? 0 : (currentIndex + 1) % total
    case 'ArrowUp':
      return currentIndex <= 0 ? total - 1 : currentIndex - 1
    case 'Home':
      return 0
    case 'End':
      return total - 1
    default:
      return null
  }
}
