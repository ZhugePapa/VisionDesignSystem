import { onBeforeUnmount, watch, watchPostEffect, type Ref } from 'vue'

import './dialog.css'

export function useModalDialog(
  element: Ref<HTMLElement | null>,
  isModalOpen: () => boolean,
  isCloseable: () => boolean,
  requestClose: () => void,
) {
  let previouslyFocused: HTMLElement | null = null

  function finalizeClose(): void {
    const dialog = element.value
    if (dialog && dialog instanceof HTMLDialogElement && dialog.open) {
      dialog.close()
    }
    if (previouslyFocused && previouslyFocused.isConnected) {
      previouslyFocused.focus({ preventScroll: true })
    }
    previouslyFocused = null
  }

  watch(isModalOpen, (open) => {
    const dialog = element.value
    if (open) {
      if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
        previouslyFocused = document.activeElement
      }
    } else if (dialog && dialog instanceof HTMLDialogElement) {
      dialog.inert = true
    }
  })

  onBeforeUnmount(finalizeClose)

  watchPostEffect(() => {
    const dialog = element.value
    if (isModalOpen() && dialog instanceof HTMLDialogElement && !dialog.open) {
      dialog.inert = false
      if (!previouslyFocused && typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
        previouslyFocused = document.activeElement
      }
      dialog.showModal()
    }
  })

  function onCancelRequest(): void {
    if (isCloseable()) requestClose()
  }

  function onNativeClose(): void {
    const dialog = element.value
    if (isModalOpen() && dialog instanceof HTMLDialogElement && !dialog.open) requestClose()
  }

  return { onCancelRequest, onNativeClose, onAfterLeave: finalizeClose }
}
