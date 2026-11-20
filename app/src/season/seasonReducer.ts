// State of the season screen. Pure, like game/reducer.ts: the season itself is simulated in the
// click handler and arrives with START, so this reducer never uses randomness.
// The club has already been decided (spun or picked) in the ClubChooser pop-up before START.
import type { SeasonResult } from '../sim/types'

export type SeasonPhase =
  | 'idle' // no season screen
  | 'ready' // season screen open, waiting for COMEÇAR ÉPOCA
  | 'playing' // jornadas are being revealed one by one
  | 'done' // final card

export interface SeasonState {
  phase: SeasonPhase
  result: SeasonResult | null
  roundsShown: number // how many jornadas the playback has revealed
}

export type SeasonAction =
  | { type: 'START'; result: SeasonResult } // opens the season screen (only from idle, once per build)
  // COMEÇAR ÉPOCA. skipPlayback (reduced motion) goes straight to the end.
  | { type: 'BEGIN'; skipPlayback: boolean }
  | { type: 'TICK' } // reveal the next jornada
  | { type: 'SKIP' } // SALTAR: reveal everything
  | { type: 'CLOSE' } // leave the season screen

export const initialSeasonState = (): SeasonState => ({ phase: 'idle', result: null, roundsShown: 0 })

const totalRounds = (s: SeasonState) => s.result?.rounds.length ?? 0

export function seasonReducer(state: SeasonState, action: SeasonAction): SeasonState {
  switch (action.type) {
    case 'START':
      if (state.phase !== 'idle') return state
      return { phase: 'ready', result: action.result, roundsShown: 0 }
    case 'BEGIN':
      if (state.phase !== 'ready') return state
      return action.skipPlayback
        ? { ...state, phase: 'done', roundsShown: totalRounds(state) }
        : { ...state, phase: 'playing' }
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
