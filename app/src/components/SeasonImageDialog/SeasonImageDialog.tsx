import { useEffect, useRef, useState } from 'react'
import { useDialogKeys } from '../../hooks/useDialogKeys'
import { pt } from '../../i18n/pt'
import styles from './SeasonImageDialog.module.css'

export type SeasonImage =
  | { status: 'loading' }
  | { status: 'ready'; blob: Blob; url: string }
  | { status: 'error' }

interface Props {
  image: SeasonImage
  onDownload: (blob: Blob) => void
  onShare?: (blob: Blob) => Promise<void> // only where the browser can share files
  onClose: () => void
}

// Pop-up with the season image, opened when the season ends: save it, share it or close.
export function SeasonImageDialog({ image, onDownload, onShare, onClose }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const onKeyDown = useDialogKeys(dialogRef, onClose)
  const [shareFailed, setShareFailed] = useState(false)

  // Move focus into the pop-up, and give it back to where it was when it closes.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    return () => {
      if (before && document.contains(before)) before.focus()
    }
  }, [])

  const ready = image.status === 'ready' ? image : null
  const share = async (blob: Blob) => {
    setShareFailed(false)
    try {
      await onShare?.(blob)
    } catch {
      setShareFailed(true)
    }
  }

  return (
    <div className={styles.backdrop}>
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="season-image-title"
        onKeyDown={onKeyDown}
      >
        <h2 id="season-image-title" className={styles.title}>
          {pt.shareDialogTitle}
        </h2>

        <div className={styles.frame}>
          {ready && <img className={styles.image} src={ready.url} alt={pt.shareImageAlt} />}
          {image.status === 'loading' && <p className={styles.note}>{pt.shareBusy}</p>}
          {image.status === 'error' && (
            <p role="alert" className={styles.note}>
              {pt.shareError}
            </p>
          )}
        </div>
        {shareFailed && (
          <p role="alert" className={styles.error}>
            {pt.shareError}
          </p>
        )}

        <div className={styles.actions}>
          <button type="button" className={styles.primary} disabled={!ready} onClick={() => ready && onDownload(ready.blob)}>
            {pt.shareDownload}
          </button>
          {onShare && (
            <button type="button" className={styles.primary} disabled={!ready} onClick={() => ready && share(ready.blob)}>
              {pt.shareShare}
            </button>
          )}
          <button ref={closeRef} type="button" className={styles.secondary} onClick={onClose}>
            {pt.closeResult}
          </button>
        </div>
      </div>
    </div>
  )
}
