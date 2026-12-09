import type { Component } from 'vue'

import type { IconName } from './generated/names.generated'

type IconModule = Record<string, Component>

const iconComponentLoaders = import.meta.glob<IconModule>('./generated/icons/*Icon.ts')
const loadedIconCache = new Map<IconName, Component>()
const pendingIconLoads = new Map<IconName, Promise<Component | undefined>>()

export function getIconComponentName(name: IconName): string {
  return `${name
    .split('-')
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join('')}Icon`
}

export function getCachedIconComponent(name: IconName): Component | undefined {
  return loadedIconCache.get(name)
}

export async function loadIconComponent(name: IconName): Promise<Component | undefined> {
  const cached = loadedIconCache.get(name)
  if (cached) return cached

  const pending = pendingIconLoads.get(name)
  if (pending) return pending

  const componentName = getIconComponentName(name)
  const loader = iconComponentLoaders[`./generated/icons/${componentName}.ts`]
  if (!loader) return undefined

  const task = loader()
    .then((iconModule) => {
      const component = iconModule[componentName]
      if (component) loadedIconCache.set(name, component)
      return component
    })
    .finally(() => {
      pendingIconLoads.delete(name)
    })

  pendingIconLoads.set(name, task)
  return task
}
