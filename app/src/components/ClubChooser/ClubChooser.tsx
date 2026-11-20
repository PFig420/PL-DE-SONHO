import { useEffect, useRef, useState } from 'react'
import { CLUB_INFO } from '../../data/clubs'
import { useDialogKeys } from '../../hooks/useDialogKeys'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { pt } from '../../i18n/pt'
import { Reel } from '../Reel/Reel'
import styles from './ClubChooser.module.css'

const CLUB_ITEMS = CLUB_INFO.map((c) => ({ key: c.name, label: c.code, sublabel: c.name }))
const SPIN_MS = 1600
const LANDED_MS = 800 // pause on the landed club before the season starts

interface Props {
  randomClub: () => string // decides the spin's club (the reel only shows it)
  onChoose: (club: string) => void // starts the season at that club
}

// Pop-up after SIMULAR ÉPOCA: the season's club is spun on the wheel (RODAR, the default) or
// picked from the league's clubs (ESCOLHER). A club must be chosen; there is no way back.
export function ClubChooser({ randomClub, onChoose }: Props) {
  const [mode, setMode] = useState<'rodar' | 'escolher'>('rodar')
  const [spin, setSpin] = useState<{ club: string; index: number } | null>(null)
  const reduced = usePrefersReducedMotion()
  const dialogRef = useRef<HTMLDivElement>(null)
  const spinRef = useRef<HTMLButtonElement>(null)
  const onKeyDown = useDialogKeys(dialogRef, () => {}) // Escape doesn't close it
  const landedTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    spinRef.current?.focus()
    return () => window.clearTimeout(landedTimer.current)
  }, [])

  const startSpin = () => {
    const club = randomClub()
    setSpin({ club, index: CLUB_INFO.findIndex((c) => c.name === club) })
  }
  const onStopped = () => {
    if (!spin) return
    landedTimer.current = window.setTimeout(() => onChoose(spin.club), reduced ? 0 : LANDED_MS)
  }
  const busy = spin !== null

  return (
    <div className={styles.backdrop}>
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="club-chooser-title"
        onKeyDown={onKeyDown}
      >
        <h2 id="club-chooser-title" className={styles.title}>
          {pt.chooserTitle}
        </h2>

        <div className={styles.modes}>
          <button type="button" aria-pressed={mode === 'rodar'} disabled={busy} onClick={() => setMode('rodar')}>
            {pt.chooserSpinMode}
          </button>
          <button type="button" aria-pressed={mode === 'escolher'} disabled={busy} onClick={() => setMode('escolher')}>
            {pt.chooserPickMode}
          </button>
        </div>

        {mode === 'rodar' ? (
          <div className={styles.wheel}>
            <Reel
              title={pt.seasonClubReel}
              items={CLUB_ITEMS}
              targetIndex={spin?.index ?? null}
              spinning={busy}
              durationMs={SPIN_MS}
              onStopped={onStopped}
              idle={!busy}
            />
            <button ref={spinRef} type="button" className={styles.spin} disabled={busy} onClick={startSpin}>
              {pt.chooserSpin}
            </button>
          </div>
        ) : (
          <ul className={styles.grid}>
            {CLUB_INFO.map((c) => (
              <li key={c.name}>
                <button
                  type="button"
                  className={styles.club}
                  style={{ background: c.primary, color: c.secondary }}
                  onClick={() => onChoose(c.name)}
                >
                  <span className={styles.code}>{c.code}</span>
                  <span className={styles.name}>{c.name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
