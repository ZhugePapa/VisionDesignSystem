import type { ComputedRef, InjectionKey } from 'vue'

export interface DocApiColumn {
  key: 'api' | 'elementApi' | 'description' | 'type' | 'defaultValue'
  label: string
}

export interface DocApiRow {
  api: string
  elementApi?: string
  description: string
  type?: string
  defaultValue?: string
}

export interface DocApiSection {
  title: string
  columns: DocApiColumn[]
  rows: DocApiRow[]
}

export interface DocPageContext {
  pageId: ComputedRef<string>
  theme: ComputedRef<'light' | 'dark'>
  visionApiSections: ComputedRef<DocApiSection[]>
  elementApiSections: ComputedRef<DocApiSection[]>
}

export const docPageContextKey: InjectionKey<DocPageContext> = Symbol('vis-doc-page-context')
