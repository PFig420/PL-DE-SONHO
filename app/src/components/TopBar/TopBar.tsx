import { pt } from '../../i18n/pt'
import styles from './TopBar.module.css'

export function TopBar({ onReset }: { onReset: () => void }) {
  return (
    <header className={styles.bar}>
      <h1 className={styles.logo}>{pt.logo}</h1>
      <div className={styles.position}>{pt.position}</div>
      <button type="button" className={styles.reset} onClick={onReset}>
        {pt.reset}
      </button>
    </header>
  )
}
