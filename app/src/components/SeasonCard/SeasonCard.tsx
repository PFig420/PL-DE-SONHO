import { useEffect, useRef } from 'react'
import { goalTypeLabels, pt } from '../../i18n/pt'
import type { GoalType, SeasonLine } from '../../sim/types'
import styles from './SeasonCard.module.css'

interface Props {
  line: SeasonLine
  place: number // 1 = top scorer
  onPlayAgain: () => void
  onShowImage: () => void // reopens the season image pop-up
}

const TYPES: GoalType[] = ['area', 'isolado', 'cabeca', 'distancia', 'penalti']

// End-of-season summary of the built striker.
export function SeasonCard({ line, place, onPlayAgain, onShowImage }: Props) {
  const playAgainRef = useRef<HTMLButtonElement>(null)
  useEffect(() => playAgainRef.current?.focus(), [])

  return (
    <section className={styles.card}>
      {place === 1 && <p className={styles.prata}>{pt.bolaDePrata}</p>}
      <p className={styles.place}>{pt.scorerPlace(place)}</p>

      <dl className={styles.stats}>
        <div>
          <dt>{pt.statMatches}</dt>
          <dd>{line.matches}</dd>
        </div>
        <div>
          <dt>{pt.statGoals}</dt>
          <dd>{line.goals}</dd>
        </div>
        <div>
          <dt>{pt.statAssists}</dt>
          <dd>{line.assists}</dd>
        </div>
        <div>
          <dt>{pt.statRating}</dt>
          <dd>{line.avgRating?.toFixed(1) ?? '–'}</dd>
        </div>
      </dl>

      <h4 className={styles.subheading}>{pt.goalsByType}</h4>
      <ul className={styles.types}>
        {TYPES.map((t) => (
          <li key={t}>
            <span>{goalTypeLabels[t]}</span>
            <span>{line.goalsByType[t]}</span>
          </li>
        ))}
      </ul>
      <p className={styles.penalties}>{pt.penalties(line.penaltiesScored, line.penaltiesTaken)}</p>

      <div className={styles.share}>
        <button type="button" onClick={onShowImage}>
          {pt.shareView}
        </button>
      </div>

      <div className={styles.actions}>
        <button ref={playAgainRef} type="button" className={styles.primary} onClick={onPlayAgain}>
          {pt.playAgain}
        </button>
      </div>
    </section>
  )
}
