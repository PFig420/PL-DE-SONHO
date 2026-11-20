// Made-up leagues for tests and the tuning report, so they never depend on Pedro's real ratings.
import { ATTRIBUTE_KEYS } from '../data/attributes'
import { mulberry32 } from '../game/rng'
import { simulateSeason } from './season'
import type { Ratings, SimClub } from './types'

export const flatRatings = (v: number): Ratings => Object.fromEntries(ATTRIBUTE_KEYS.map((k) => [k, v])) as Ratings

// `clubCount` clubs called C1, C2…, all at `forca`, each with `perClub` all-5 strikers.
export function makeLeague(clubCount = 18, perClub = 3, forca = 5) {
  const clubs: SimClub[] = Array.from({ length: clubCount }, (_, i) => ({ name: `C${i + 1}`, forca }))
  const strikers = clubs.flatMap((c, i) =>
    Array.from({ length: perClub }, (_, j) => ({
      id: i * perClub + j + 1,
      name: `S${i * perClub + j + 1}`,
      club: c.name,
      ratings: flatRatings(5),
    })),
  )
  return { clubs, strikers }
}

// The built striker's average season at club C1 (forca `forca`), over `seasons` seeded seasons.
export function averageSeason(ratings: Ratings, forca: number, seasons: number, seedBase = 1) {
  const { clubs, strikers } = makeLeague()
  clubs[0].forca = forca
  const t = { goals: 0, assists: 0, matches: 0, penTaken: 0, penScored: 0, leagueGoals: 0, matchCount: 0, teamPens: 0 }
  for (let i = 0; i < seasons; i++) {
    const s = simulateSeason({
      userName: 'Eu',
      userRatings: ratings,
      userClub: 'C1',
      strikers,
      clubs,
      rng: mulberry32(seedBase + i),
    })
    t.goals += s.userLine.goals
    t.assists += s.userLine.assists
    t.matches += s.userLine.matches
    t.penTaken += s.userLine.penaltiesTaken
    t.penScored += s.userLine.penaltiesScored
    for (const m of s.rounds.flat()) {
      t.leagueGoals += m.homeGoals + m.awayGoals
      t.matchCount++
      t.teamPens += m.goals.filter((g) => g.type === 'penalti').length + m.missedPenalties.length
    }
  }
  return {
    goals: t.goals / seasons,
    assists: t.assists / seasons,
    matches: t.matches / seasons,
    penaltyRate: t.penTaken ? t.penScored / t.penTaken : 0,
    leagueGoalsPerMatch: t.leagueGoals / t.matchCount,
    penaltiesPerTeamSeason: (t.teamPens / t.matchCount / 2) * 34,
  }
}
