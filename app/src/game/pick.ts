import type { Striker } from '../data/types'

// A striker who already came up earlier in this game is this much as likely as a new one.
export const REPEAT_WEIGHT = 0.25

export interface SpinResult {
  clubName: string
  strikerId: number
}

// 0 = just came up (never twice in a row), REPEAT_WEIGHT = came up earlier, 1 = new.
export function strikerWeight(id: number, history: readonly number[]): number {
  if (history.length > 0 && history[history.length - 1] === id) return 0
  if (history.includes(id)) return REPEAT_WEIGHT
  return 1
}

// Picks one item; each item's chance is its weight divided by the total.
export function pickWeighted<T>(items: readonly T[], weights: readonly number[], rng: () => number): T {
  const total = weights.reduce((sum, w) => sum + w, 0)
  if (total <= 0) throw new Error('pickWeighted: all weights are 0')
  let r = rng() * total
  for (let i = 0; i < items.length; i++) {
    r -= weights[i]
    if (r < 0) return items[i]
  }
  // Only reachable through floating-point rounding: take the last item that can be picked.
  for (let i = items.length - 1; i >= 0; i--) if (weights[i] > 0) return items[i]
  throw new Error('unreachable')
}

// Picks the club first, then a striker inside it. Both are decided here, before any animation.
export function pickSpin(strikers: readonly Striker[], history: readonly number[], rng: () => number): SpinResult {
  const weightOf = (s: Striker) => strikerWeight(s.id, history)

  const clubNames = [...new Set(strikers.map((s) => s.club))]
  const byClub = clubNames.map((name) => strikers.filter((s) => s.club === name))

  // Club weight = MEAN of its strikers' weights, so at the start every club is equally likely.
  // (Switch to a sum to make every striker equally likely instead.)
  const clubWeights = byClub.map((list) => list.reduce((sum, s) => sum + weightOf(s), 0) / list.length)
  const chosenIndex = clubNames.indexOf(pickWeighted(clubNames, clubWeights, rng))

  const inClub = byClub[chosenIndex]
  const striker = pickWeighted(inClub, inClub.map(weightOf), rng)
  return { clubName: clubNames[chosenIndex], strikerId: striker.id }
}
