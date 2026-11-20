import { ATTRIBUTE_KEYS, type AttributeKey } from '../data/attributes'
import { strikers } from '../data/strikers'
import { pickSpin } from './pick'
import type { Slots } from './overall'

export type Phase =
  | 'ready' // RODAR enabled
  | 'spinningClub' // club reel animating
  | 'spinningStriker' // striker reel animating
  | 'choosing' // user picks an empty slot
  | 'finished' // 7/7 filled

export interface GameState {
  phase: Phase
  slots: Slots
  history: number[] // striker ids in spin order (drives the weights)
  current: { clubName: string; strikerId: number } | null // result of the latest spin
}

export type Action =
  | { type: 'SPIN'; rng: () => number }
  | { type: 'CLUB_REEL_STOPPED' }
  | { type: 'STRIKER_REEL_STOPPED' }
  | { type: 'ASSIGN'; attribute: AttributeKey }
  | { type: 'RESET' }

export function initialState(): GameState {
  const slots = Object.fromEntries(ATTRIBUTE_KEYS.map((k) => [k, null])) as Slots
  return { phase: 'ready', slots, history: [], current: null }
}

// Pure: no React in here. An action sent in the wrong phase returns the same state object.
export function gameReducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'SPIN': {
      if (state.phase !== 'ready') return state
      const result = pickSpin(strikers, state.history, action.rng)
      return {
        ...state,
        phase: 'spinningClub',
        current: result,
        history: [...state.history, result.strikerId],
      }
    }
    case 'CLUB_REEL_STOPPED':
      return state.phase === 'spinningClub' ? { ...state, phase: 'spinningStriker' } : state
    case 'STRIKER_REEL_STOPPED':
      return state.phase === 'spinningStriker' ? { ...state, phase: 'choosing' } : state
    case 'ASSIGN': {
      if (state.phase !== 'choosing' || !state.current) return state
      if (state.slots[action.attribute] !== null) return state
      const striker = strikers.find((s) => s.id === state.current?.strikerId)
      if (!striker) return state
      const slots = {
        ...state.slots,
        [action.attribute]: { strikerId: striker.id, value: striker.ratings[action.attribute] },
      }
      const full = ATTRIBUTE_KEYS.every((k) => slots[k] !== null)
      return { ...state, slots, phase: full ? 'finished' : 'ready' }
    }
    case 'RESET':
      return initialState()
  }
}
