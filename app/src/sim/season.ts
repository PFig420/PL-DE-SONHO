import { ATTRIBUTE_KEYS } from '../data/attributes'
import * as C from './config'
import { makeFixtures } from './fixtures'
import { injuryProbability, simulateMatch } from './match'
import { norm, randInt, truncatedNormalInt, type Rng } from './random'
import type { GoalType, MatchResult, Ratings, SeasonLine, SeasonResult, SimClub, SimStriker } from './types'

export const USER_ID = 0 // real players' ids start at 1

export interface SeasonInput {
  userName: string
  userRatings: Ratings
  userClub: string
  strikers: readonly { id: number; name: string; club: string; ratings: Ratings }[]
  clubs: readonly SimClub[]
  rng: Rng
}

const overallOf = (r: Ratings) => ATTRIBUTE_KEYS.reduce((sum, k) => sum + r[k], 0) / ATTRIBUTE_KEYS.length

// Each club's strikers in order of preference: the built player first at his club,
// then by overall rating, with a random tie-break.
function depthCharts(all: SimStriker[], clubs: readonly SimClub[], rng: Rng): Map<string, SimStriker[]> {
  const charts = new Map<string, SimStriker[]>()
  for (const club of clubs) {
    const tieBreak = new Map<number, number>()
    const list = all.filter((s) => s.club === club.name)
    for (const s of list) tieBreak.set(s.id, rng())
    list.sort(
      (a, b) =>
        Number(b.isUser) - Number(a.isUser) ||
        overallOf(b.ratings) - overallOf(a.ratings) ||
        tieBreak.get(a.id)! - tieBreak.get(b.id)!,
    )
    charts.set(club.name, list)
  }
  return charts
}

// How many penalties a club gets over the season: 0–7, more likely high for a strong club.
export function seasonPenalties(forca: number, rng: Rng): number {
  const mean = C.PEN_SEASON_MID + C.PEN_SEASON_FORCA * norm(forca)
  return truncatedNormalInt(mean, C.PEN_SEASON_SD, C.PEN_SEASON_MIN, C.PEN_SEASON_MAX, rng)
}

// For each club, its penalties per round: the season total spread at random over the rounds it plays.
function penaltySchedule(fixtures: readonly { home: string; away: string }[][], clubs: readonly SimClub[], rng: Rng) {
  const schedule = new Map<string, number[]>()
  for (const club of clubs) {
    const perRound = fixtures.map(() => 0)
    const played = fixtures.flatMap((round, r) => (round.some((f) => f.home === club.name || f.away === club.name) ? [r] : []))
    const total = seasonPenalties(club.forca, rng)
    for (let i = 0; i < total && played.length > 0; i++) perRound[played[randInt(0, played.length - 1, rng)]]++
    schedule.set(club.name, perRound)
  }
  return schedule
}

export function simulateSeason(input: SeasonInput): SeasonResult {
  const { rng, clubs } = input
  const user: SimStriker = { id: USER_ID, name: input.userName, club: input.userClub, ratings: input.userRatings, isUser: true }
  const all: SimStriker[] = [user, ...input.strikers.map((s) => ({ ...s, isUser: false }))]
  const clubByName = new Map(clubs.map((c) => [c.name, c]))
  const charts = depthCharts(all, clubs, rng)
  const fixtures = makeFixtures(clubs.map((c) => c.name), rng)
  const penalties = penaltySchedule(fixtures, clubs, rng)

  // A striker is unavailable while the round index is below his `injuredUntil`.
  const injuredUntil = new Map<number, number>()
  const available = (s: SimStriker, r: number) => (injuredUntil.get(s.id) ?? 0) <= r

  const rounds: MatchResult[][] = fixtures.map((roundFixtures, r) =>
    roundFixtures.map((f) => {
      const homeChart = charts.get(f.home) ?? []
      const awayChart = charts.get(f.away) ?? []
      const home = {
        club: clubByName.get(f.home)!,
        starter: homeChart.find((s) => available(s, r)) ?? null,
        penalties: penalties.get(f.home)![r],
      }
      const away = {
        club: clubByName.get(f.away)!,
        starter: awayChart.find((s) => available(s, r)) ?? null,
        penalties: penalties.get(f.away)![r],
      }
      const injuredOut = [...homeChart, ...awayChart].filter((s) => !available(s, r)).map((s) => s.id)

      const result = simulateMatch(r + 1, home, away, rng)

      // Starters can get injured; an injury rules them out of the next few rounds.
      const newInjuries: number[] = []
      for (const starter of [home.starter, away.starter]) {
        if (starter && rng() < injuryProbability(starter.ratings)) {
          injuredUntil.set(starter.id, r + 1 + randInt(C.INJURY_MIN_MATCHES, C.INJURY_MAX_MATCHES, rng))
          newInjuries.push(starter.id)
        }
      }
      return { ...result, injuredOut, newInjuries }
    }),
  )

  const lines = seasonLines(all, rounds, rounds.length)
  return {
    club: input.userClub,
    userId: USER_ID,
    strikers: all,
    rounds,
    userLine: lines.get(USER_ID)!,
    scorers: rankScorers([...lines.values()]),
  }
}

const emptyByType = (): Record<GoalType, number> => ({ area: 0, isolado: 0, cabeca: 0, distancia: 0, penalti: 0 })

// Each striker's totals after the first `roundsPlayed` rounds. The playback and the final card
// both use this, so the live counters always end on the final numbers.
export function seasonLines(
  strikers: readonly SimStriker[],
  rounds: readonly MatchResult[][],
  roundsPlayed: number,
): Map<number, SeasonLine> {
  const lines = new Map<number, SeasonLine>()
  const ratingSums = new Map<number, number>()
  for (const s of strikers) {
    lines.set(s.id, {
      strikerId: s.id,
      name: s.name,
      club: s.club,
      isUser: s.isUser,
      matches: 0,
      minutes: 0,
      goals: 0,
      goalsByType: emptyByType(),
      penaltiesTaken: 0,
      penaltiesScored: 0,
      assists: 0,
      injuries: 0,
      matchesInjured: 0,
      avgRating: null,
    })
    ratingSums.set(s.id, 0)
  }

  for (const round of rounds.slice(0, roundsPlayed)) {
    for (const m of round) {
      for (const a of m.appearances) {
        const line = lines.get(a.strikerId)!
        line.matches++
        line.minutes += C.MINUTES_PER_MATCH
        ratingSums.set(a.strikerId, ratingSums.get(a.strikerId)! + a.rating)
      }
      for (const g of m.goals) {
        if (g.scorerId !== null) {
          const line = lines.get(g.scorerId)!
          line.goals++
          line.goalsByType[g.type]++
          if (g.type === 'penalti') {
            line.penaltiesTaken++
            line.penaltiesScored++
          }
        }
        if (g.assistId !== null) lines.get(g.assistId)!.assists++
      }
      for (const p of m.missedPenalties) if (p.takerId !== null) lines.get(p.takerId)!.penaltiesTaken++
      for (const id of m.newInjuries) lines.get(id)!.injuries++
      for (const id of m.injuredOut) lines.get(id)!.matchesInjured++
    }
  }

  for (const line of lines.values()) {
    if (line.matches > 0) line.avgRating = Math.round((ratingSums.get(line.strikerId)! / line.matches) * 10) / 10
  }
  return lines
}

// Top scorers: most goals first, then fewer matches, then name.
export function rankScorers(lines: readonly SeasonLine[]): SeasonLine[] {
  return [...lines].sort((a, b) => b.goals - a.goals || a.matches - b.matches || a.name.localeCompare(b.name, 'pt'))
}
