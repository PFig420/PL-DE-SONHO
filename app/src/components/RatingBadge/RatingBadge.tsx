import { ratingColour } from './ratingColour'
import styles from './RatingBadge.module.css'

export function RatingBadge({ value }: { value: number }) {
  return <span className={`${styles.badge} ${styles[ratingColour(value)]}`}>{value}</span>
}
