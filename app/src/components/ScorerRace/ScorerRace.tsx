import { clubInfoByName } from '../../data/strikers'
import { pt } from '../../i18n/pt'
import type { SeasonLine } from '../../sim/types'
import styles from './ScorerRace.module.css'

const TOP = 5

// The top scorers so far, plus the built striker's place if he isn't in the top 5.
export function ScorerRace({ ranking }: { ranking: readonly SeasonLine[] }) {
  const userIndex = ranking.findIndex((l) => l.isUser)
  const rows = ranking.slice(0, TOP).map((line, i) => ({ line, place: i + 1 }))
  if (userIndex >= TOP) rows.push({ line: ranking[userIndex], place: userIndex + 1 })

  return (
    <section className={styles.race} aria-label={pt.topScorers}>
      <h3 className={styles.heading}>{pt.topScorers}</h3>
      <ol className={styles.list}>
        {rows.map(({ line, place }) => (
          <li key={line.strikerId} className={`${styles.row} ${line.isUser ? styles.user : ''}`}>
            <span className={styles.place}>{place}.</span>
            <span className={styles.name}>
              {line.name}
              <span className={styles.club}>{clubInfoByName(line.club)?.code ?? line.club}</span>
            </span>
            <span className={styles.goals}>{line.goals}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
