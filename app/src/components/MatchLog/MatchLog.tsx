import { pt } from '../../i18n/pt'
import type { MatchResult } from '../../sim/types'
import styles from './MatchLog.module.css'

interface Props {
  rounds: readonly MatchResult[][]
  roundsShown: number
  club: string // the user's club
  userId: number
}

// The user's club's matches so far, newest first, with what the built striker did in each.
export function MatchLog({ rounds, roundsShown, club, userId }: Props) {
  const matches = rounds
    .slice(0, roundsShown)
    .map((round) => round.find((m) => m.home === club || m.away === club))
    .filter((m): m is MatchResult => m !== undefined)
    .reverse()

  return (
    <section className={styles.log} aria-label={pt.matchLog}>
      <h3 className={styles.heading}>{pt.matchLog}</h3>
      <ol className={styles.list}>
        {matches.map((m) => {
          const goals = m.goals.filter((g) => g.scorerId === userId)
          const assists = m.goals.filter((g) => g.assistId === userId)
          const missed = m.missedPenalties.filter((p) => p.takerId === userId)
          const injured = m.injuredOut.includes(userId)
          return (
            <li key={m.round} className={styles.row}>
              <span className={styles.round}>{pt.roundShort(m.round)}</span>
              <span className={styles.score}>
                <span className={m.home === club ? styles.own : ''}>{m.home}</span> {m.homeGoals}–{m.awayGoals}{' '}
                <span className={m.away === club ? styles.own : ''}>{m.away}</span>
              </span>
              <span className={styles.events}>
                {injured && <span className={styles.injured}>{pt.injured}</span>}
                {goals.length > 0 && (
                  <span title={pt.goalsLabel}>
                    ⚽ {goals.map((g) => `${g.minute}'${g.type === 'penalti' ? ` ${pt.penaltyMark}` : ''}`).join(' ')}
                  </span>
                )}
                {assists.length > 0 && <span title={pt.assistsLabel}>🅰️ {assists.map((g) => `${g.minute}'`).join(' ')}</span>}
                {missed.map((p) => (
                  <span key={p.minute} className={styles.missed}>
                    {pt.penaltyMissed} {p.minute}'
                  </span>
                ))}
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
