import { ATTRIBUTES } from '../../data/attributes'
import { strikerById } from '../../data/strikers'
import { attributeLabels, pt } from '../../i18n/pt'
import { formatOverall, overall, type Slots } from '../../game/overall'
import { RatingBadge } from '../RatingBadge/RatingBadge'
import styles from './SummaryPanel.module.css'

const RADIUS = 52
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

function OverallGauge({ value }: { value: number | null }) {
  const fraction = value === null ? 0 : value / 10
  return (
    <div className={styles.gauge}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r={RADIUS} className={styles.track} />
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          className={styles.ring}
          strokeDasharray={`${fraction * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
          transform="rotate(-90 60 60)"
        />
      </svg>
      <div className={styles.gaugeText}>
        <span className={styles.gaugeLabel}>{pt.overall}</span>
        <span className={styles.gaugeValue}>{formatOverall(value)}</span>
      </div>
    </div>
  )
}

export function SummaryPanel({ slots }: { slots: Slots }) {
  const remaining = ATTRIBUTES.filter((a) => slots[a.key] === null).length
  return (
    <aside className={styles.panel}>
      <OverallGauge value={overall(slots)} />
      <p className={styles.remaining}>{pt.slotsRemaining(remaining)}</p>
      <ul className={styles.slots}>
        {ATTRIBUTES.map(({ key }) => {
          const slot = slots[key]
          return (
            <li key={key} className={`${styles.slot} ${slot ? '' : styles.dim}`}>
              <div>
                <div className={styles.slotLabel}>{attributeLabels[key]}</div>
                <div className={styles.slotName}>{slot ? strikerById(slot.strikerId)?.name : '–'}</div>
              </div>
              {slot && <RatingBadge value={slot.value} />}
            </li>
          )
        })}
      </ul>
    </aside>
  )
}
