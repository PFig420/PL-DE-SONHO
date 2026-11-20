import { mulberry32 } from '../game/rng'
import { makeFixtures } from './fixtures'
import { poisson } from './random'
import { USER_ID, seasonLines, simulateSeason } from './season'
import { flatRatings, makeLeague } from './testLeague'

const names = Array.from({ length: 18 }, (_, i) => `C${i + 1}`)

describe('makeFixtures', () => {
  const rounds = makeFixtures(names, mulberry32(1))

  it('has 34 rounds of 9 matches', () => {
    expect(rounds).toHaveLength(34)
    for (const r of rounds) expect(r).toHaveLength(9)
  })

  it('never has a club twice in a round', () => {
    for (const r of rounds) {
      const teams = r.flatMap((f) => [f.home, f.away])
      expect(new Set(teams).size).toBe(teams.length)
    }
  })

  it('has every pair meet twice, once at each ground', () => {
    const games = rounds.flat().map((f) => `${f.home}>${f.away}`)
    expect(new Set(games).size).toBe(18 * 17) // each ordered pair exactly once
  })

  it('gives a club with an odd number of clubs one rest per half', () => {
    const odd = makeFixtures(names.slice(0, 17), mulberry32(2))
    expect(odd).toHaveLength(34)
    const plays = odd.flat().filter((f) => f.home === 'C1' || f.away === 'C1').length
    expect(plays).toBe(32)
  })
})

describe('poisson', () => {
  it('averages lambda', () => {
    const rng = mulberry32(3)
    let sum = 0
    for (let i = 0; i < 20000; i++) sum += poisson(2.5, rng)
    expect(sum / 20000).toBeCloseTo(2.5, 1)
  })
})

describe('simulateSeason', () => {
  const { clubs, strikers } = makeLeague()
  const run = (seed: number) =>
    simulateSeason({ userName: 'Eu', userRatings: flatRatings(7), userClub: 'C1', strikers, clubs, rng: mulberry32(seed) })
  const season = run(42)

  it('is the same for the same seed', () => {
    expect(run(42)).toEqual(season)
    expect(run(43)).not.toEqual(season)
  })

  it('makes the built player first choice at his club', () => {
    for (const m of season.rounds.flat()) {
      if (m.home !== 'C1' && m.away !== 'C1') continue
      const side = m.home === 'C1' ? 'home' : 'away'
      const starter = m.appearances.find((a) => a.side === side)?.strikerId
      if (!m.injuredOut.includes(USER_ID)) expect(starter).toBe(USER_ID)
      else expect(starter).not.toBe(USER_ID)
    }
  })

  it('keeps injured strikers out, and has every scoreline match its goal events', () => {
    for (const m of season.rounds.flat()) {
      const playing = m.appearances.map((a) => a.strikerId)
      for (const id of m.injuredOut) expect(playing).not.toContain(id)
      expect(m.goals.filter((g) => g.side === 'home')).toHaveLength(m.homeGoals)
      expect(m.goals.filter((g) => g.side === 'away')).toHaveLength(m.awayGoals)
      // goals and assists only come from that match's starters (or unmodelled teammates)
      for (const g of m.goals) {
        if (g.scorerId !== null) expect(playing).toContain(g.scorerId)
        if (g.assistId !== null) expect(playing).toContain(g.assistId)
      }
    }
  })

  it('has penalties taken by the starting striker of that side', () => {
    let penalties = 0
    for (const m of season.rounds.flat()) {
      const starterOf = (side: string) => m.appearances.find((a) => a.side === side)?.strikerId ?? null
      for (const g of m.goals.filter((g) => g.type === 'penalti')) {
        penalties++
        expect(g.scorerId).toBe(starterOf(g.side))
        expect(g.assistId).toBeNull()
      }
      for (const p of m.missedPenalties) {
        penalties++
        expect(p.takerId).toBe(starterOf(p.side))
      }
    }
    expect(penalties).toBeGreaterThan(0)
  })

  it('gives every team 0–7 penalties over the season', () => {
    const perClub = new Map<string, number>()
    for (const m of season.rounds.flat()) {
      for (const e of [...m.goals.filter((g) => g.type === 'penalti'), ...m.missedPenalties]) {
        const club = e.side === 'home' ? m.home : m.away
        perClub.set(club, (perClub.get(club) ?? 0) + 1)
      }
    }
    for (const club of names) {
      expect(perClub.get(club) ?? 0).toBeGreaterThanOrEqual(0)
      expect(perClub.get(club) ?? 0).toBeLessThanOrEqual(7)
    }
  })

  it('adds up the user line from the matches', () => {
    const goals = season.rounds.flat().flatMap((m) => m.goals).filter((g) => g.scorerId === USER_ID).length
    expect(season.userLine.goals).toBe(goals)
    expect(season.userLine.matches + season.userLine.matchesInjured).toBe(34)
    // the line after all rounds is the final line
    expect(seasonLines(season.strikers, season.rounds, 34).get(USER_ID)).toEqual(season.userLine)
  })

  it('ranks scorers by goals, then fewer matches', () => {
    for (let i = 1; i < season.scorers.length; i++) {
      const [a, b] = [season.scorers[i - 1], season.scorers[i]]
      expect(a.goals > b.goals || (a.goals === b.goals && a.matches <= b.matches)).toBe(true)
    }
  })
})
