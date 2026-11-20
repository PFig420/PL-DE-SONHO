import { useEffect, useRef } from 'react'
import { ATTRIBUTES } from '../../data/attributes'
import { strikerById } from '../../data/strikers'
import { formatOverall, overall, type Slots } from '../../game/overall'
import { useDialogKeys } from '../../hooks/useDialogKeys'
import { attributeLabels, pt } from '../../i18n/pt'
import { RatingBadge } from '../RatingBadge/RatingBadge'
import styles from './ResultOverlay.module.css'

interface Props {
  slots: Slots
  onPlayAgain: () => void
  onClose: () => void
  onSimulate: () => void // SIMULAR ÉPOCA
}

export function ResultOverlay({ slots, onPlayAgain, onClose, onSimulate }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const simulateRef = useRef<HTMLButtonElement>(null)

  // Move focus into the dialog when it opens, and give it back to where it was when it closes.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    simulateRef.current?.focus()
    return () => {
      if (before && document.contains(before)) before.focus()
    }
  }, [])

  const onKeyDown = useDialogKeys(dialogRef, onClose)

  return (
    <div className={styles.backdrop}>
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="result-title"
        onKeyDown={onKeyDown}
      >
        <h2 id="result-title" className={styles.title}>
          {pt.resultTitle}
        </h2>
        <div className={styles.overall}>
          <span className={styles.overallLabel}>{pt.overall}</span>
          <span className={styles.overallValue}>{formatOverall(overall(slots))}</span>
        </div>
        <ul className={styles.slots}>
          {ATTRIBUTES.map(({ key }) => {
            const slot = slots[key]
            return (
              <li key={key} className={styles.slot}>
                <div>
                  <div className={styles.slotLabel}>{attributeLabels[key]}</div>
                  <div className={styles.slotName}>{slot ? strikerById(slot.strikerId)?.name : '–'}</div>
                </div>
                {slot && <RatingBadge value={slot.value} />}
              </li>
            )
          })}
        </ul>
        <button ref={simulateRef} type="button" className={styles.simulate} onClick={onSimulate}>
          {pt.simulateSeason}
        </button>
        <div className={styles.actions}>
          <button type="button" className={styles.secondary} onClick={onClose}>
            {pt.closeResult}
          </button>
          <button type="button" className={styles.secondary} onClick={onPlayAgain}>
            {pt.playAgain}
          </button>
        </div>
      </div>
    </div>
  )
}
