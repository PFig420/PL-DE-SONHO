import { useEffect, useRef, useState, type Dispatch } from 'react'
import { CLUB_INFO } from '../../data/clubs'
import type { Slots } from '../../game/overall'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { pt } from '../../i18n/pt'
import type { SeasonAction, SeasonState } from '../../season/seasonReducer'
import type { SeasonResult } from '../../sim/types'
import { browserCanvasEnv } from '../../share/canvasEnv'
import { canvasToPng, drawSeasonImage, seasonImageInput } from '../../share/seasonImage'
import { canShareImages, downloadImage, shareImage } from '../../share/shareImage'
import { rankScorers, seasonLines } from '../../sim/season'
import { BuildSummary } from '../BuildSummary/BuildSummary'
import { MatchLog } from '../MatchLog/MatchLog'
import { PlayerFigure } from '../PlayerFigure/PlayerFigure'
import { ScorerRace } from '../ScorerRace/ScorerRace'
import { SeasonCard } from '../SeasonCard/SeasonCard'
import { SeasonImageDialog, type SeasonImage } from '../SeasonImageDialog/SeasonImageDialog'
import styles from './SeasonView.module.css'

export const ROUND_MS = 600 // playback speed: one jornada every 600 ms

interface Props {
  state: SeasonState
  dispatch: Dispatch<SeasonAction>
  slots: Slots // the build, for the shareable image
  onPlayAgain: () => void
}

// Full-screen season: the jornadas revealed one by one, then the final card (the club was
// already chosen in the ClubChooser pop-up).
// Everything shown here was already simulated; this only decides how much of it to show.
export function SeasonView({ state, dispatch, slots, onPlayAgain }: Props) {
  const { phase, result, roundsShown } = state

  const reduced = usePrefersReducedMotion()
  // The screen opens waiting for COMEÇAR ÉPOCA, so that button gets the focus.
  const beginRef = useRef<HTMLButtonElement>(null)
  useEffect(() => beginRef.current?.focus(), [])

  // When the season ends, draw its image once and pop it up. Both pieces of state remember which
  // season they belong to, so a new season starts with a fresh image and an open pop-up.
  const [drawn, setDrawn] = useState<{ season: SeasonResult; image: SeasonImage } | null>(null)
  const [closedFor, setClosedFor] = useState<SeasonResult | null>(null)
  const image: SeasonImage = drawn && drawn.season === result ? drawn.image : { status: 'loading' }
  const imageOpen = phase === 'done' && closedFor !== result
  useEffect(() => {
    if (phase !== 'done' || !result) return
    let cancelled = false
    let url: string | undefined
    drawSeasonImage(seasonImageInput(result, slots), browserCanvasEnv)
      .then(canvasToPng)
      .then((blob) => {
        if (cancelled) return
        url = URL.createObjectURL(blob)
        setDrawn({ season: result, image: { status: 'ready', blob, url } })
      })
      .catch(() => !cancelled && setDrawn({ season: result, image: { status: 'error' } }))
    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [phase, result, slots])

  // Reveal one jornada per tick while playing.
  useEffect(() => {
    if (phase !== 'playing') return
    const id = window.setInterval(() => dispatch({ type: 'TICK' }), ROUND_MS)
    return () => window.clearInterval(id)
  }, [phase, dispatch])

  if (!result) return null
  const club = CLUB_INFO.find((c) => c.name === result.club)
  const lines = seasonLines(result.strikers, result.rounds, roundsShown)
  const line = lines.get(result.userId)!
  const ranking = rankScorers([...lines.values()])
  const total = result.rounds.length
  const userPlace = ranking.findIndex((l) => l.isUser) + 1

  return (
    <div className={styles.screen} role="dialog" aria-modal="true" aria-labelledby="season-title">
      <div className={styles.inner}>
        <header className={styles.header}>
          <h2 id="season-title" tabIndex={-1} className={styles.title}>
            {pt.seasonTitle}
          </h2>
          <div className={styles.clubBand} style={{ background: club?.primary, color: club?.secondary }}>
            {result.club}
          </div>
          <p className={styles.round}>{pt.round(roundsShown, total)}</p>
        </header>

        {/* the built striker in his kit, with his build beside it, through the whole season */}
        <div className={styles.player}>
          <div className={styles.figure}>
            <PlayerFigure slots={slots} />
          </div>
          <BuildSummary slots={slots} />
        </div>

        <dl className={styles.counters}>
          <div>
            <dt>{pt.statMatches}</dt>
            <dd data-testid="count-matches">{line.matches}</dd>
          </div>
          <div>
            <dt>{pt.statGoals}</dt>
            <dd data-testid="count-goals">{line.goals}</dd>
          </div>
          <div>
            <dt>{pt.statAssists}</dt>
            <dd data-testid="count-assists">{line.assists}</dd>
          </div>
          <div>
            <dt>{pt.statRating}</dt>
            <dd data-testid="count-rating">{line.avgRating?.toFixed(1) ?? '–'}</dd>
          </div>
        </dl>

        {phase === 'ready' && (
          <button
            ref={beginRef}
            type="button"
            className={`${styles.skip} ${styles.begin}`}
            onClick={() => dispatch({ type: 'BEGIN', skipPlayback: reduced })}
          >
            {pt.seasonBegin}
          </button>
        )}
        {phase === 'playing' && (
          <button type="button" className={styles.skip} onClick={() => dispatch({ type: 'SKIP' })}>
            {pt.skip}
          </button>
        )}

        {phase === 'done' && (
          <SeasonCard
            line={line}
            place={userPlace}
            onPlayAgain={onPlayAgain}
            onShowImage={() => setClosedFor(null)}
          />
        )}
        {imageOpen && (
          <SeasonImageDialog
            image={image}
            onDownload={(blob) => downloadImage(blob, pt.shareFileName)}
            onShare={canShareImages() ? (blob) => shareImage(blob, pt.shareFileName, pt.shareTitle) : undefined}
            onClose={() => setClosedFor(result)}
          />
        )}

        <div className={styles.columns}>
          <MatchLog rounds={result.rounds} roundsShown={roundsShown} club={result.club} userId={result.userId} />
          <ScorerRace ranking={ranking} />
        </div>
      </div>
    </div>
  )
}
