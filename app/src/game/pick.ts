import type { Striker } from '../data/types'

// A striker who already came up earlier in this game is this much as likely as a new one.
export const REPEAT_WEIGHT = 0.25

// Club wheel: each club also gets this much (1 percentage point) per striker it has that can come up
// this spin (the one who just came up doesn't count).
export const CLUB_STRIKER_BOOST = 0.01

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

// The club wheel's weights (they don't need to add up to 1; pickWeighted scales them).
// Base: the mean of the club's strikers' weights (1 at the start of a game, lower once they've come
// up), shared out over the clubs, so at the start it is 1/18 each. On top of that, the boost per
// striker who can come up this spin. At the start (18 clubs) that's 6.25% for a club with 4 strikers,
// 5.59% with 3, 4.94% with 2 and 4.28% with 1 (with 53 strikers).
export function clubWeights(byClub: readonly (readonly Striker[])[], history: readonly number[]): number[] {
  return byClub.map((list) => {
    const weights = list.map((s) => strikerWeight(s.id, history))
    const base = weights.reduce((sum, w) => sum + w, 0) / list.length
    const pickable = weights.filter((w) => w > 0).length
    return base / byClub.length + CLUB_STRIKER_BOOST * pickable
  })
}

// Picks the club first, then a striker inside it. Both are decided here, before any animation.
export function pickSpin(strikers: readonly Striker[], history: readonly number[], rng: () => number): SpinResult {
  const weightOf = (s: Striker) => strikerWeight(s.id, history)

  const clubNames = [...new Set(strikers.map((s) => s.club))]
  const byClub = clubNames.map((name) => strikers.filter((s) => s.club === name))

  const chosenIndex = clubNames.indexOf(pickWeighted(clubNames, clubWeights(byClub, history), rng))

  const inClub = byClub[chosenIndex]
  const striker = pickWeighted(inClub, inClub.map(weightOf), rng)
  return { clubName: clubNames[chosenIndex], strikerId: striker.id }
}
