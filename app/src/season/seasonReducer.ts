// State of the season screen. Pure, like game/reducer.ts: the season itself is simulated in the
// click handler and arrives with START, so this reducer never uses randomness.
// The club has already been decided (spun or picked) in the ClubChooser pop-up before START.
import type { SeasonResult } from '../sim/types'

export type SeasonPhase =
  | 'idle' // no season screen
  | 'playing' // jornadas are being revealed one by one
  | 'done' // final card

export interface SeasonState {
  phase: SeasonPhase
  result: SeasonResult | null
  roundsShown: number // how many jornadas the playback has revealed
}

export type SeasonAction =
  // Only from idle (once per build). skipPlayback (reduced motion) goes straight to the end.
  | { type: 'START'; result: SeasonResult; skipPlayback?: boolean }
  | { type: 'TICK' } // reveal the next jornada
  | { type: 'SKIP' } // SALTAR: reveal everything
  | { type: 'CLOSE' } // leave the season screen

export const initialSeasonState = (): SeasonState => ({ phase: 'idle', result: null, roundsShown: 0 })

const totalRounds = (s: SeasonState) => s.result?.rounds.length ?? 0

export function seasonReducer(state: SeasonState, action: SeasonAction): SeasonState {
  switch (action.type) {
    case 'START':
      if (state.phase !== 'idle') return state
      return action.skipPlayback
        ? { phase: 'done', result: action.result, roundsShown: action.result.rounds.length }
        : { phase: 'playing', result: action.result, roundsShown: 0 }
    case 'TICK': {
      if (state.phase !== 'playing') return state
      const roundsShown = state.roundsShown + 1
      return { ...state, roundsShown, phase: roundsShown >= totalRounds(state) ? 'done' : 'playing' }
    }
    case 'SKIP':
      return state.phase === 'playing' ? { ...state, phase: 'done', roundsShown: totalRounds(state) } : state
    case 'CLOSE':
      return initialSeasonState()
  }
}
