import { useEffect, useRef } from 'react'
import { pt } from '../../i18n/pt'
import styles from './SpinButton.module.css'

export function SpinButton({ enabled, onClick }: { enabled: boolean; onClick: () => void }) {
  const ref = useRef<HTMLButtonElement>(null)
  const wasDisabled = useRef(false)

  // A disabled button loses keyboard focus, so give it back when RODAR is enabled again.
  useEffect(() => {
    if (enabled && wasDisabled.current) ref.current?.focus()
    if (!enabled) wasDisabled.current = true
  }, [enabled])

  return (
    <button ref={ref} type="button" className={styles.button} disabled={!enabled} onClick={onClick}>
      {pt.spin}
    </button>
  )
}
