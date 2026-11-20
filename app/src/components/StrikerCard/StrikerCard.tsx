import { clubInfoByName } from '../../data/strikers'
import type { Striker } from '../../data/types'
import { pt } from '../../i18n/pt'
import styles from './StrikerCard.module.css'

// First letters of the first and last word of the name, e.g. "Mohamed Bouldini" -> "MB".
function initials(name: string): string {
  const words = name.split(/\s+/).filter(Boolean)
  const first = words[0]?.[0] ?? ''
  const last = words.length > 1 ? words[words.length - 1][0] : ''
  return (first + last).toUpperCase()
}

export function StrikerCard({ striker }: { striker: Striker | null }) {
  if (!striker) return <div className={`${styles.card} ${styles.empty}`}>{pt.noStriker}</div>

  const club = clubInfoByName(striker.club)
  return (
    <div className={styles.card}>
      <div
        className={styles.avatar}
        style={{ background: club?.primary, color: club?.secondary }}
        aria-hidden="true"
      >
        {initials(striker.name)}
      </div>
      <div className={styles.text}>
        <div className={styles.name}>{striker.name}</div>
        <div className={styles.meta}>
          {striker.club}
          {striker.number && ` · #${striker.number}`}
        </div>
      </div>
    </div>
  )
}
