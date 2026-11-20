import { ATTRIBUTES } from '../../data/attributes'
import { strikerById } from '../../data/strikers'
import { formatOverall, overall, type Slots } from '../../game/overall'
import { attributeLabels, pt } from '../../i18n/pt'
import { RatingBadge } from '../RatingBadge/RatingBadge'
import styles from './BuildSummary.module.css'

// The build at a glance: the overall rating, then each attribute with the striker it came from.
export function BuildSummary({ slots }: { slots: Slots }) {
  return (
    <section className={styles.build} aria-label={pt.buildSummary}>
      <div className={styles.overall}>
        <span className={styles.overallLabel}>{pt.overall}</span>
        <span className={styles.overallValue}>{formatOverall(overall(slots))}</span>
      </div>
      <ul className={styles.slots}>
        {ATTRIBUTES.map(({ key }) => {
          const slot = slots[key]
          return (
            <li key={key} className={styles.slot}>
              <div className={styles.text}>
                <div className={styles.label}>{attributeLabels[key]}</div>
                <div className={styles.name}>{slot ? strikerById(slot.strikerId)?.name : '–'}</div>
              </div>
              {slot && <RatingBadge value={slot.value} />}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
