/**
 * Shared component state and tone primitives for Vision Design System.
 */

/** 1. Static semantic tone (Alert / Message / Notification / Badge / ModalConfirm / Progress) */
export type VisTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

/** 2. Tri-state selection value (eliminates checked + indeterminate invalid boolean combinations) */
export type VisCheckedState = boolean | 'indeterminate'

/** 3. Generic async action lifecycle */
export type VisAsyncStatus = 'idle' | 'pending' | 'success' | 'error'

/** 4. File and attachment upload lifecycle */
export type VisUploadStatus = 'ready' | 'uploading' | 'parsing' | 'done' | 'error'

/** 5. AI generation and reasoning lifecycle */
export type VisAiStatus = 'idle' | 'thinking' | 'streaming' | 'done' | 'stopped' | 'error'

/** 6. Transient interaction preview states for docs / Figma visual parity only */
export type VisPreviewInteractionState = 'default' | 'hover' | 'pressing' | 'focus'
