import type { Language } from 'element-plus/es/locale'

export type VisTheme = 'light' | 'dark'
export type VisDensity = 'default' | 'compact'

export interface VisConfigProviderProps {
  namespace?: string
  zIndex?: number
  locale?: Language
  theme?: VisTheme
  density?: VisDensity
  teleportTo?: string | HTMLElement
}

export interface ResolvedVisConfig {
  namespace: string
  zIndex: number
  teleportTo: string | HTMLElement
  theme: VisTheme
  density: VisDensity
}
