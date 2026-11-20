import { useCallback, type KeyboardEvent, type RefObject } from 'react'

// Keyboard handling for a modal dialog: Escape closes it, and Tab stays inside it
// (wrapping from the last control to the first and back). Put the result on the dialog's onKeyDown.
export function useDialogKeys(dialogRef: RefObject<HTMLElement | null>, onClose: () => void) {
  return useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
        return
      }
      if (e.key !== 'Tab') return
      const buttons = dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), select')
      if (!buttons || buttons.length === 0) return
      const first = buttons[0]
      const last = buttons[buttons.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    },
    [dialogRef, onClose],
  )
}
