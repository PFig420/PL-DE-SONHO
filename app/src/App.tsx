import { useReducer, useState } from 'react'
import { AttributeList } from './components/AttributeList/AttributeList'
import { ClubChooser } from './components/ClubChooser/ClubChooser'
import { Pitch } from './components/Pitch/Pitch'
import { ResultOverlay } from './components/ResultOverlay/ResultOverlay'
import { Reel } from './components/Reel/Reel'
import { SpinButton } from './components/SpinButton/SpinButton'
import { StrikerCard } from './components/StrikerCard/StrikerCard'
import { SummaryPanel } from './components/SummaryPanel/SummaryPanel'
import { TopBar } from './components/TopBar/TopBar'
import { ATTRIBUTE_KEYS } from './data/attributes'
import { CLUB_INFO } from './data/clubs'
import { checkData, clubInfoByName, clubs, strikerById, strikers } from './data/strikers'
import { SeasonView } from './components/SeasonView/SeasonView'
import { gameReducer, initialState } from './game/reducer'
import { initialSeasonState, seasonReducer } from './season/seasonReducer'
import { simulateSeason } from './sim/season'
import type { Ratings } from './sim/types'
import { pt } from './i18n/pt'
import styles from './App.module.css'

const dataErrors = checkData()

const CLUB_REEL_MS = 1600
const STRIKER_REEL_MS = 1200

// `rng` can be replaced in tests with a seeded generator.
export default function App({ rng = Math.random }: { rng?: () => number }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, initialState)
  // Changing the key of the reels throws away their internal state, which a new game needs.
  const [gameNumber, setGameNumber] = useState(0)
  // The result screen can be closed to look at the finished build.
  const [resultClosed, setResultClosed] = useState(false)
  // SIMULAR ÉPOCA opens the club pop-up; the season starts once a club is chosen there
  const [choosingClub, setChoosingClub] = useState(false)
  const [season, seasonDispatch] = useReducer(seasonReducer, undefined, initialSeasonState)

  if (dataErrors.length > 0) {
    return (
      <main className={styles.error}>
        <h1>{pt.dataErrorTitle}</h1>
        <p>{pt.dataErrorHelp}</p>
        <ul>
          {dataErrors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      </main>
    )
  }

  const { phase, current, history } = state
  const clubSpinning = phase === 'spinningClub'
  const strikerSpinning = phase === 'spinningStriker'
  const anySpinning = clubSpinning || strikerSpinning

  // While a spin is running the card still shows the previous striker, so the result isn't spoiled.
  const cardStriker = strikerById((anySpinning ? history[history.length - 2] : current?.strikerId) ?? -1) ?? null

  // The striker reel lists the strikers of the club the club reel last stopped on.
  // While the club reel spins that is still the previous club (empty on the first spin).
  const previousStriker = strikerById(history[history.length - 2] ?? -1)
  const listClub = clubSpinning ? previousStriker?.club : current?.clubName
  const clubStrikers = strikers.filter((s) => s.club === listClub)
  // Before the first club, the striker reel shows the whole league (with club codes) while idle.
  const strikerItems = listClub
    ? clubStrikers.map((s) => ({ key: s.id, label: s.name, sublabel: `#${s.number}` }))
    : strikers.map((s) => ({ key: s.id, label: s.name, sublabel: clubInfoByName(s.club)?.code }))

  // Idle reels turn slowly: while waiting for RODAR and once the build is done. They stay still
  // while a spin is selecting something and while the landed striker is being assigned. The striker
  // reel keeps turning during the club spin, so it never snaps back before its own spin.
  const waiting = phase === 'ready' || phase === 'finished'
  const clubIdle = waiting
  const strikerIdle = waiting || clubSpinning

  const clubTarget = current ? clubs.findIndex((c) => c.name === current.clubName) : null
  const strikerTarget = current ? clubStrikers.findIndex((s) => s.id === current.strikerId) : null

  const resetGame = () => {
    dispatch({ type: 'RESET' })
    setGameNumber((g) => g + 1)
    setResultClosed(false)
    setChoosingClub(false)
    seasonDispatch({ type: 'CLOSE' })
  }

  // SIMULAR ÉPOCA / NOVA ÉPOCA: pick the club and simulate the whole season right here, in the
  // click handler, so the season reducer only stores the result (no randomness in reducers).
  // Runs the whole season at `clubName` (spun or picked in the ClubChooser), then shows it.
  const startSeason = (clubName: string) => {
    if (phase !== 'finished') return
    const userRatings = Object.fromEntries(ATTRIBUTE_KEYS.map((k) => [k, state.slots[k]!.value])) as Ratings
    const result = simulateSeason({
      userName: pt.userStriker,
      userRatings,
      userClub: clubName,
      strikers,
      clubs: CLUB_INFO.map((c) => ({ name: c.name, forca: c.forca })),
      rng,
    })
    setChoosingClub(false)
    seasonDispatch({ type: 'START', result })
  }
  // the club a RODAR spin lands on, decided here (the wheel only shows it)
  const randomClub = () => CLUB_INFO[Math.floor(rng() * CLUB_INFO.length)].name

  return (
    <div className={styles.app}>
      <TopBar onReset={resetGame} />
      <main className={styles.main}>
        <div className={styles.left}>
          <div className={styles.reels}>
            <Reel
              key={`club-${gameNumber}`}
              title={pt.clubReel}
              items={clubs.map((c) => ({ key: c.name, label: c.code, sublabel: c.name }))}
              targetIndex={clubTarget}
              spinning={clubSpinning}
              durationMs={CLUB_REEL_MS}
              onStopped={() => dispatch({ type: 'CLUB_REEL_STOPPED' })}
              idle={clubIdle}
            />
            <Reel
              // New club => new strip, so the reel starts fresh with that club's strikers.
              key={`striker-${gameNumber}-${listClub ?? 'none'}`}
              title={pt.strikerReel}
              items={strikerItems}
              targetIndex={strikerTarget}
              spinning={strikerSpinning}
              durationMs={STRIKER_REEL_MS}
              onStopped={() => dispatch({ type: 'STRIKER_REEL_STOPPED' })}
              idle={strikerIdle}
            />
          </div>
          <SpinButton enabled={phase === 'ready'} onClick={() => dispatch({ type: 'SPIN', rng })} />
          {phase === 'finished' && resultClosed && (
            <button type="button" className={styles.simulate} onClick={() => setChoosingClub(true)}>
              {pt.simulateSeason}
            </button>
          )}
          <StrikerCard striker={cardStriker} />
          <AttributeList
            striker={phase === 'choosing' ? cardStriker : null}
            slots={state.slots}
            canChoose={phase === 'choosing'}
            onAssign={(attribute) => dispatch({ type: 'ASSIGN', attribute })}
          />
        </div>
        <div className={styles.centre}>
          <Pitch slots={state.slots} />
        </div>
        <div className={styles.right}>
          <SummaryPanel slots={state.slots} />
        </div>
      </main>
      {/* the squads come from Wikipedia (CC BY-SA 4.0), which requires credit */}
      <footer className={styles.credits}>
        <p>
          {pt.creditSquads}:{' '}
          <a href="https://en.wikipedia.org" target="_blank" rel="noreferrer">
            Wikipedia
          </a>{' '}
          (
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">
            CC BY-SA 4.0
          </a>
          )
        </p>
        <p>{pt.creditAuthor}</p>
      </footer>
      {phase === 'finished' && !resultClosed && !choosingClub && season.phase === 'idle' && (
        <ResultOverlay
          slots={state.slots}
          onPlayAgain={resetGame}
          onClose={() => setResultClosed(true)}
          onSimulate={() => setChoosingClub(true)}
        />
      )}
      {phase === 'finished' && choosingClub && season.phase === 'idle' && (
        <ClubChooser randomClub={randomClub} onChoose={startSeason} />
      )}
      {season.phase !== 'idle' && (
        <SeasonView state={season} dispatch={seasonDispatch} slots={state.slots} onPlayAgain={resetGame} />
      )}
    </div>
  )
}
