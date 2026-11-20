import { useEffect, useRef } from 'react'
import { ATTRIBUTES, CATEGORIES, type AttributeKey } from '../../data/attributes'
import type { Striker } from '../../data/types'
import { attributeLabels, categoryLabels, pt } from '../../i18n/pt'
import type { Slots } from '../../game/overall'
import { RatingBadge } from '../RatingBadge/RatingBadge'
import styles from './AttributeList.module.css'

interface Props {
  striker: Striker | null
  slots: Slots
  canChoose: boolean // true only in the "choosing" phase
  onAssign: (attribute: AttributeKey) => void
}

// Lists the EMPTY slots only, grouped by category, with the current striker's rating on each.
export function AttributeList({ striker, slots, canChoose, onAssign }: Props) {
  const ref = useRef<HTMLElement>(null)

  // When it is time to choose, move keyboard focus to the first empty attribute.
  useEffect(() => {
    if (canChoose) ref.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus()
  }, [canChoose])

  return (
    <section className={styles.list} ref={ref}>
      {canChoose && striker && <p className={styles.prompt}>{pt.chooseAttribute(striker.name)}</p>}
      {CATEGORIES.map((category) => {
        const rows = ATTRIBUTES.filter((a) => a.category === category && slots[a.key] === null)
        if (rows.length === 0) return null
        return (
          <div key={category}>
            <h3 className={styles.heading}>{categoryLabels[category]}</h3>
            {rows.map(({ key }) => (
              <button
                key={key}
                type="button"
                className={styles.row}
                disabled={!canChoose}
                onClick={() => onAssign(key)}
              >
                <span>{attributeLabels[key]}</span>
                {striker && <RatingBadge value={striker.ratings[key]} />}
              </button>
            ))}
          </div>
        )
      })}
    </section>
  )
}
