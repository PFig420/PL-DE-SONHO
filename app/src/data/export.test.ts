// strikers.json is a copy made by scripts/export_strikers.py. This fails when data/squads.json
// changed and the script wasn't rerun. data/ isn't on GitHub, so in a clone of app/ alone it's skipped.
import { ATTRIBUTE_KEYS } from './attributes'
import strikersJson from './strikers.json'

type SquadPlayer = { id: number; status: string; number: string; name: string; position: string } & Record<string, unknown>
type Squads = { club: string; players: SquadPlayer[] }[]

// A glob instead of a plain import, so a missing file gives {} instead of a build error.
const found = import.meta.glob<Squads>('../../../data/squads.json', { eager: true, import: 'default' })
const squads = Object.values(found)[0]

describe.skipIf(!squads)('strikers.json', () => {
  it('matches data/squads.json (if not: python3 -I scripts/export_strikers.py)', () => {
    const expected = squads.flatMap((c) =>
      c.players
        .filter((p) => p.position === 'PL' && p.status === 'first_team')
        .map((p) => ({
          id: p.id,
          name: p.name,
          number: p.number,
          club: c.club,
          ratings: Object.fromEntries(ATTRIBUTE_KEYS.filter((k) => k in p).map((k) => [k, p[k]])),
        })),
    )
    expect(strikersJson).toEqual(expected)
  })
})
