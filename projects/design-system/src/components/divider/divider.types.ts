export type VisDividerOrientation = 'horizontal' | 'vertical'
export type VisDividerType = VisDividerOrientation | 'content'

export interface VisDividerProps {
  /** @deprecated 请优先使用正交属性 `orientation` + `label`。 */
  type?: VisDividerType
  orientation?: VisDividerOrientation
  label?: boolean
  dashed?: boolean
  length?: number | string
  content?: string
  decorative?: boolean
}
