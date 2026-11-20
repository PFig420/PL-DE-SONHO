import { ATTRIBUTE_KEYS } from '../data/attributes'
import { strikers } from '../data/strikers'
import type { Striker } from '../data/types'
import { formatOverall, overall } from './overall'
import { REPEAT_WEIGHT, pickSpin } from './pick'
import { gameReducer, initialState, type Action, type GameState } from './reducer'
import { mulberry32 } from './rng'

const mk = (id: number, club: string): Striker => ({
  id,
  name: `S${id}`,
  number: '9',
  club,
  ratings: Object.fromEntries(ATTRIBUTE_KEYS.map((k) => [k, 5])) as Striker['ratings'],
})

describe('pickSpin', () => {
  it('never picks the previous striker (10,000 seeded spins)', () => {
    const rng = mulberry32(1)
    let history: number[] = []
    for (let i = 0; i < 10000; i++) {
      const prev = history[history.length - 1]
      const r = pickSpin(strikers, history, rng)
      expect(r.strikerId).not.toBe(prev)
      // keep the history short-ish so the test stays fast but still has repeats
      history = [...history, r.strikerId].slice(-30)
    }
  })

  it('picks a repeat striker about REPEAT_WEIGHT times as often as a new one', () => {
    // one club, 3 strikers: 1 = previous (weight 0), 2 = came up earlier, 3 = new
    const list = [mk(1, 'A'), mk(2, 'A'), mk(3, 'A')]
    const history = [2, 1]
    const rng = mulberry32(7)
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0 }
    for (let i = 0; i < 20000; i++) counts[pickSpin(list, history, rng).strikerId]++
    expect(counts[1]).toBe(0)
    expect(counts[2] / counts[3]).toBeCloseTo(REPEAT_WEIGHT, 1)
  })

  it('never picks a club whose only striker was the previous result', () => {
    const list = [mk(1, 'Solo'), mk(2, 'B'), mk(3, 'B')]
    const rng = mulberry32(3)
    for (let i = 0; i < 2000; i++) {
      expect(pickSpin(list, [1], rng).clubName).toBe('B')
    }
  })

  it('makes every club equally likely at the start of a game', () => {
    const list = [mk(1, 'Solo'), mk(2, 'B'), mk(3, 'B'), mk(4, 'B'), mk(5, 'B')]
    const rng = mulberry32(5)
    let solo = 0
    const n = 20000
    for (let i = 0; i < n; i++) if (pickSpin(list, [], rng).clubName === 'Solo') solo++
    expect(solo / n).toBeCloseTo(0.5, 1)
  })
})

describe('overall', () => {
  const empty = initialState().slots
  it('is null (shown as –) with no slots', () => {
    expect(overall(empty)).toBeNull()
    expect(formatOverall(null)).toBe('–')
  })
  it('averages the filled slots with one decimal', () => {
    const slots = { ...empty, fisico: { strikerId: 1, value: 7 }, passe: { strikerId: 2, value: 8 } }
    expect(overall(slots)).toBe(7.5)
    expect(formatOverall(7.4444)).toBe('7.4')
  })
})

describe('gameReducer', () => {
  const rng = mulberry32(11)
  const run = (s: GameState, ...actions: Action[]) => actions.reduce(gameReducer, s)

  it('ignores actions in the wrong phase (same state object)', () => {
    const s = initialState()
    expect(gameReducer(s, { type: 'CLUB_REEL_STOPPED' })).toBe(s)
    expect(gameReducer(s, { type: 'STRIKER_REEL_STOPPED' })).toBe(s)
    expect(gameReducer(s, { type: 'ASSIGN', attribute: 'fisico' })).toBe(s)
    const spinning = gameReducer(s, { type: 'SPIN', rng })
    expect(spinning.phase).toBe('spinningClub')
    expect(gameReducer(spinning, { type: 'SPIN', rng })).toBe(spinning)
    expect(gameReducer(spinning, { type: 'ASSIGN', attribute: 'fisico' })).toBe(spinning)
  })

  it('moves through the phases and records the spin', () => {
    let s = run(initialState(), { type: 'SPIN', rng })
    expect(s.current).not.toBeNull()
    expect(s.history).toEqual([s.current!.strikerId])
    s = run(s, { type: 'CLUB_REEL_STOPPED' })
    expect(s.phase).toBe('spinningStriker')
    s = run(s, { type: 'STRIKER_REEL_STOPPED' })
    expect(s.phase).toBe('choosing')
  })

  it('does not allow filling a slot twice', () => {
    let s = run(initialState(), { type: 'SPIN', rng }, { type: 'CLUB_REEL_STOPPED' }, { type: 'STRIKER_REEL_STOPPED' })
    s = gameReducer(s, { type: 'ASSIGN', attribute: 'fisico' })
    expect(s.phase).toBe('ready')
    s = run(s, { type: 'SPIN', rng }, { type: 'CLUB_REEL_STOPPED' }, { type: 'STRIKER_REEL_STOPPED' })
    expect(gameReducer(s, { type: 'ASSIGN', attribute: 'fisico' })).toBe(s)
  })

  it('reaches finished after 7 assigns, and RESET starts clean', () => {
    let s = initialState()
    ATTRIBUTE_KEYS.forEach((attribute, i) => {
      expect(s.phase).toBe('ready')
      s = run(s, { type: 'SPIN', rng }, { type: 'CLUB_REEL_STOPPED' }, { type: 'STRIKER_REEL_STOPPED' })
      s = gameReducer(s, { type: 'ASSIGN', attribute })
      expect(Object.values(s.slots).filter(Boolean)).toHaveLength(i + 1)
    })
    expect(s.phase).toBe('finished')
    // Each slot holds its striker's real rating, and the overall is their plain average.
    // Computed from the data, so it keeps passing whatever the ratings are.
    const values = ATTRIBUTE_KEYS.map((key) => {
      const slot = s.slots[key]!
      const striker = strikers.find((x) => x.id === slot.strikerId)!
      expect(slot.value).toBe(striker.ratings[key])
      return slot.value
    })
    expect(overall(s.slots)).toBeCloseTo(values.reduce((a, b) => a + b, 0) / values.length)
    expect(gameReducer(s, { type: 'SPIN', rng })).toBe(s)
    expect(gameReducer(s, { type: 'RESET' })).toEqual(initialState())
  })
})
