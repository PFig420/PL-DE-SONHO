import type { Rng } from './random'

export interface Fixture {
  home: string
  away: string
}

// Double round-robin (the "circle method"): with n clubs, n − 1 rounds where everyone plays once,
// then the same rounds again with home and away swapped. 18 clubs → 34 rounds of 9 matches.
// With an odd number of clubs, one club rests each round.
export function makeFixtures(clubNames: readonly string[], rng: Rng): Fixture[][] {
  // Shuffle so the calendar differs every season (Fisher–Yates).
  const teams: (string | null)[] = [...clubNames]
  for (let i = teams.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[teams[i], teams[j]] = [teams[j], teams[i]]
  }
  if (teams.length % 2 === 1) teams.push(null) // null = rest this round

  const n = teams.length
  const firstHalf: Fixture[][] = []
  // Keep teams[0] fixed and rotate the rest one step each round.
  let rest = teams.slice(1)
  for (let r = 0; r < n - 1; r++) {
    const circle = [teams[0], ...rest]
    const round: Fixture[] = []
    for (let i = 0; i < n / 2; i++) {
      const a = circle[i]
      const b = circle[n - 1 - i]
      if (a === null || b === null) continue
      // Alternate who plays at home so no club is always home or always away.
      round.push(r % 2 === 0 ? { home: a, away: b } : { home: b, away: a })
    }
    firstHalf.push(round)
    rest = [rest[rest.length - 1], ...rest.slice(0, -1)]
  }

  const secondHalf = firstHalf.map((round) => round.map((f) => ({ home: f.away, away: f.home })))
  return [...firstHalf, ...secondHalf]
}
