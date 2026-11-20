// Checks the simulation's averages against realistic Liga Portugal numbers (docs/SeasonPlan.md).
// Uses made-up leagues only, so these keep passing whatever the real ratings are.
import type { AttributeKey } from '../data/attributes'
import { mulberry32 } from '../game/rng'
import { seasonPenalties } from './season'
import { averageSeason, flatRatings } from './testLeague'

const SEASONS = 500

describe('calibration (500 seeded seasons per case)', () => {
  it('league: 2.4–2.8 goals per match, about 3 penalties per team at forca 5, 70–85% scored', () => {
    const a = averageSeason(flatRatings(5), 5, SEASONS)
    expect(a.leagueGoalsPerMatch).toBeGreaterThanOrEqual(2.4)
    expect(a.leagueGoalsPerMatch).toBeLessThanOrEqual(2.8)
    expect(a.penaltiesPerTeamSeason).toBeGreaterThanOrEqual(2.7)
    expect(a.penaltiesPerTeamSeason).toBeLessThanOrEqual(3.7)
    expect(a.penaltyRate).toBeGreaterThanOrEqual(0.7)
    expect(a.penaltyRate).toBeLessThanOrEqual(0.85)
  })

  it.each([
    // ratings, forca, min goals, max goals
    [5, 5, 8, 14],
    [10, 10, 28, 40],
    // 0–5 rather than 0–4: he still takes his team's penalties (about 1–2 a season at forca 1)
    [1, 1, 0, 5],
  ])('all %is at a forca-%i club scores %i–%i goals', (rating, forca, min, max) => {
    const { goals } = averageSeason(flatRatings(rating), forca, SEASONS)
    expect(goals).toBeGreaterThanOrEqual(min)
    expect(goals).toBeLessThanOrEqual(max)
  })

  it('season penalties: always 0–7, more for stronger clubs', () => {
    const rng = mulberry32(9)
    const mean = (forca: number) => {
      let sum = 0
      for (let i = 0; i < 5000; i++) {
        const n = seasonPenalties(forca, rng)
        expect(Number.isInteger(n) && n >= 0 && n <= 7).toBe(true)
        sum += n
      }
      return sum / 5000
    }
    const [weak, mid, strong] = [mean(1), mean(5.5), mean(10)]
    expect(weak).toBeLessThan(mid)
    expect(mid).toBeLessThan(strong)
    expect(mid).toBeCloseTo(3.5, 0)
  })

  // Raising one attribute (3 → 8, others at 5) must raise what that attribute is for.
  it.each<[AttributeKey, 'goals' | 'assists' | 'matches']>([
    ['faro_de_golo', 'goals'],
    ['remate', 'goals'],
    ['jogo_aereo', 'goals'],
    ['velocidade', 'goals'],
    ['drible', 'goals'],
    ['passe', 'assists'],
    ['fisico', 'matches'],
  ])('more %s gives more %s', (key, output) => {
    const low = averageSeason({ ...flatRatings(5), [key]: 3 }, 5, SEASONS)
    const high = averageSeason({ ...flatRatings(5), [key]: 8 }, 5, SEASONS)
    expect(high[output]).toBeGreaterThan(low[output])
  })
})
