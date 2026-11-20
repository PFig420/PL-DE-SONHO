import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import styles from './Reel.module.css'

export interface ReelItem {
  key: string | number
  label: string
  sublabel?: string
}

interface Props {
  title: string
  items: readonly ReelItem[]
  targetIndex: number | null // the result, already decided by the game before the spin starts
  spinning: boolean // goes true when the reel should start spinning towards targetIndex
  durationMs: number
  onStopped: () => void
  idle?: boolean // nothing to select right now: the strip turns slowly on its own
}

const ROW_H = 44 // px, must match the visual row height
const ROWS = 5
const MIDDLE = Math.floor(ROWS / 2)
const COPIES = 8 // the strip repeats this many times so there is always something to scroll through
const REST_COPY = 1 // resting position: second copy, so rows exist above and below
const TRAVEL_COPY = COPIES - 2 // a spin lands on this copy, i.e. several full loops further down
const REDUCED_MS = 150
const EASE_OUT = 'cubic-bezier(0.12, 0.7, 0.2, 1)'
const DRIFT_ROW_MS = 1500 // idle spin speed: one row every 1.5 s

export function Reel({ title, items, targetIndex, spinning, durationMs, onStopped, idle = false }: Props) {
  const n = items.length
  const reduced = usePrefersReducedMotion()
  // `shown` = index of the item resting in the middle row (null = nothing yet).
  const [shown, setShown] = useState<number | null>(null)
  // `travel` = strip position we are animating to (null = not animating).
  const [travel, setTravel] = useState<number | null>(null)
  const onStoppedRef = useRef(onStopped)
  onStoppedRef.current = onStopped
  const stripRef = useRef<HTMLOListElement>(null)
  const driftSince = useRef<number | null>(null) // when the idle spin started (null = not running)
  const stopRef = useRef<(() => void) | null>(null) // lets onTransitionEnd end the current spin

  const drifting = idle && !spinning && travel === null && !reduced && n > 0
  // Note when the idle spin starts, so a real spin can pick up from where it has got to.
  useEffect(() => {
    if (!drifting) return
    driftSince.current = performance.now()
    return () => {
      driftSince.current = null
    }
  }, [drifting])

  // A layout effect: it must move the strip before the browser paints, or the idle spin's
  // position would be lost for a frame (React has already removed its animation).
  useLayoutEffect(() => {
    if (!spinning || targetIndex === null || n === 0) return
    // If the idle spin was running, put the strip where it had got to (its offset grows at a
    // known speed and loops every n rows), so the real spin starts from there without a jump.
    const strip = stripRef.current
    if (strip && driftSince.current !== null) {
      const drifted = ((performance.now() - driftSince.current) / DRIFT_ROW_MS) % n
      const startRows = REST_COPY * n + (shown ?? 0) + drifted
      strip.style.transition = 'none'
      strip.style.transform = `translateY(${-(startRows - MIDDLE) * ROW_H}px)`
      driftSince.current = null
    }
    // A reel that has just been created (the striker reel after a club stops) must be drawn once
    // at its resting position first. Reading the layout forces that; without it the browser
    // only sees the final transform and jumps there with no animation.
    strip?.getBoundingClientRect()
    const ms = reduced ? REDUCED_MS : durationMs
    // Reduced motion: no loops, just a short move to the result.
    const endPosition = (reduced ? REST_COPY : TRAVEL_COPY) * n + targetIndex
    setTravel(endPosition)

    // Fires once, whichever comes first: the CSS transition ending or the timer
    // (the timer also covers a transition that never runs, e.g. when nothing moves).
    let done = false
    const finish = () => {
      if (done) return
      done = true
      setShown(targetIndex)
      setTravel(null)
      onStoppedRef.current()
    }
    stopRef.current = finish
    const timer = window.setTimeout(finish, ms + 60)
    return () => {
      done = true
      window.clearTimeout(timer)
      stopRef.current = null
    }
    // Only a new spin should restart this; the other values are read at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinning])

  const position = travel ?? REST_COPY * n + (shown ?? 0)
  const visible = shown !== null || travel !== null || idle
  const stripItems = Array.from({ length: COPIES }, () => items).flat()

  return (
    <section className={styles.reel} aria-label={title}>
      <h2 className={styles.title}>{title}</h2>
      <div className={styles.viewport} style={{ height: ROWS * ROW_H }}>
        {/* The idle spin moves this wrapper by one full copy of the list, then loops seamlessly. */}
        <div
          data-testid="reel-drift"
          className={`${styles.drift} ${drifting ? styles.drifting : ''}`}
          style={
            {
              '--drift-distance': `${-n * ROW_H}px`,
              '--drift-duration': `${n * DRIFT_ROW_MS}ms`,
            } as CSSProperties
          }
        >
          <ol
            ref={stripRef}
            className={styles.strip}
            aria-hidden="true"
            style={{
              visibility: visible ? 'visible' : 'hidden',
              transform: `translateY(${-(position - MIDDLE) * ROW_H}px)`,
              transition: travel === null ? 'none' : `transform ${reduced ? REDUCED_MS : durationMs}ms ${reduced ? 'linear' : EASE_OUT}`,
            }}
            onTransitionEnd={() => stopRef.current?.()}
          >
            {stripItems.map((item, i) => (
              <li key={i} className={styles.row} style={{ height: ROW_H }}>
                <span className={styles.label}>{item.label}</span>
                {item.sublabel && <span className={styles.sub}>{item.sublabel}</span>}
              </li>
            ))}
          </ol>
        </div>
        <div className={styles.highlight} style={{ top: MIDDLE * ROW_H, height: ROW_H }} />
      </div>
      {/* Screen readers get the result once the reel has stopped. */}
      <span className={styles.srOnly} role="status">
        {shown !== null && travel === null ? items[shown]?.label : ''}
      </span>
    </section>
  )
}
