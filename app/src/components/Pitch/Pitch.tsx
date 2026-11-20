import { useState } from 'react'
import { ATTRIBUTES, CATEGORIES, type Category } from '../../data/attributes'
import { strikerById } from '../../data/strikers'
import type { Slots } from '../../game/overall'
import { attributeLabels, categoryLabels } from '../../i18n/pt'
import { ANCHOR_OF } from '../PlayerFigure/anchors'
import { PlayerFigure } from '../PlayerFigure/PlayerFigure'
import { CALLOUT_BOX, boxX } from './callouts'
import { BOX_H, BOX_W, FIGURE_BOX, STAGE_H, STAGE_W, toStage } from './stage'
import styles from './Pitch.module.css'

const pct = (value: number, total: number) => `${(value / total) * 100}%`

export function Pitch({ slots }: { slots: Slots }) {
  const [tab, setTab] = useState<Category>('fisico')
  const shown = ATTRIBUTES.filter((a) => a.category === tab)

  return (
    <section className={styles.pitch}>
      {/* viewBox is a portrait pitch; stripes first, then the white lines */}
      <svg className={styles.background} viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x="0" y={i * 14} width="100" height="14" fill={i % 2 ? '#1f6b35' : '#247a3c'} />
        ))}
        <g fill="none" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="0.5">
          <rect x="6" y="6" width="88" height="128" />
          <line x1="6" y1="70" x2="94" y2="70" />
          <circle cx="50" cy="70" r="10" />
          <rect x="26" y="6" width="48" height="18" />
          <rect x="38" y="6" width="24" height="7" />
          <rect x="26" y="116" width="48" height="18" />
          <rect x="38" y="127" width="24" height="7" />
        </g>
      </svg>

      <div className={styles.tabs}>
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            className={`${styles.tab} ${category === tab ? styles.tabActive : ''}`}
            aria-pressed={category === tab}
            onClick={() => setTab(category)}
          >
            {categoryLabels[category]}
          </button>
        ))}
      </div>

      <div className={styles.stage}>
        <svg className={styles.stageSvg} viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}>
          <PlayerFigure slots={slots} {...FIGURE_BOX} />
          {/* a line from each visible box to its part of the player */}
          {shown.map(({ key }) => {
            const anchor = toStage(ANCHOR_OF[key])
            const { side, y } = CALLOUT_BOX[key]
            const startX = side === 'left' ? boxX(key) + BOX_W : boxX(key)
            const startY = y + BOX_H / 2
            return (
              <g key={key}>
                <line data-callout-line x1={startX} y1={startY} x2={anchor.x} y2={anchor.y} className={styles.line} />
                <circle cx={anchor.x} cy={anchor.y} r={7} className={styles.dot} />
              </g>
            )
          })}
        </svg>

        <div data-testid="callouts">
          {shown.map(({ key }) => {
            const striker = slots[key] ? strikerById(slots[key].strikerId) : undefined
            return (
              <div
                key={key}
                className={`${styles.callout} ${striker ? '' : styles.calloutEmpty}`}
                style={{
                  left: pct(boxX(key), STAGE_W),
                  top: pct(CALLOUT_BOX[key].y, STAGE_H),
                  width: pct(BOX_W, STAGE_W),
                  height: pct(BOX_H, STAGE_H),
                }}
              >
                <div className={styles.calloutHeader}>{attributeLabels[key]}</div>
                <div className={styles.calloutBody}>{striker?.name}</div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
