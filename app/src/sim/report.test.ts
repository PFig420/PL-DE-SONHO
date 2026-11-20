// Tuning report for config.ts. Skipped in normal test runs; run it with:
//   SIM_REPORT=1 npx vitest run src/sim/report.test.ts
// It prints the built striker's average season for flat ratings × his club's forca
// (every other club at forca 5, every other striker all 5s).
import { averageSeason, flatRatings } from './testLeague'

const SEASONS = 100
// process.env without pulling Node's types into the app's TypeScript config
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}
const LEVELS = [1, 3, 5, 7, 10]

describe.skipIf(!env.SIM_REPORT)('season tuning report', () => {
  it('prints the grid', () => {
    const rows: string[] = []
    rows.push(`Average season of the built striker (${SEASONS} seasons per cell): goals / assists / matches`)
    rows.push(`ratings \\ forca  ${LEVELS.map((f) => String(f).padStart(16)).join('')}`)
    for (const r of LEVELS) {
      const cells = LEVELS.map((f) => {
        const a = averageSeason(flatRatings(r), f, SEASONS)
        return `${a.goals.toFixed(1)}/${a.assists.toFixed(1)}/${a.matches.toFixed(0)}`.padStart(16)
      })
      rows.push(`all ${String(r).padEnd(12)}${cells.join('')}`)
    }
    const mid = averageSeason(flatRatings(5), 5, SEASONS)
    rows.push('')
    rows.push(`League goals per match (all 5s, forca 5): ${mid.leagueGoalsPerMatch.toFixed(2)}`)
    rows.push(`Penalties per team per season: ${mid.penaltiesPerTeamSeason.toFixed(2)}`)
    rows.push(`Penalty conversion, all-5s striker: ${(mid.penaltyRate * 100).toFixed(0)}%`)
    console.log(rows.join('\n'))
  }, 300000)
})
