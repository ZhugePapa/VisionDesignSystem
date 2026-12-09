export type VisCodeBlockType = 'default' | 'show_more'
export type VisCodeBlockSize = 'sm' | 'md'

export interface VisCodeBlockProps {
  type?: VisCodeBlockType
  size?: VisCodeBlockSize
  collapsed?: boolean
  autoHeight?: boolean
  heading?: boolean
  copy?: boolean
  language?: string
  code?: string
}
