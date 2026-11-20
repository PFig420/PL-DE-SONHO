import squads from '../../../data/squads.json'
import { ATTRIBUTE_KEYS, type AttributeKey } from './attributes'
import { CLUB_INFO } from './clubs'
import type { Striker } from './types'
import { validateClubs, validateStrikers } from './validate'

// Only the fields we read from the JSON. Ratings only exist on strikers.
type RawPlayer = {
  id: number
  status: string
  number: string
  name: string
  position: string
} & Partial<Record<AttributeKey, number>>

type RawClub = { club: string; players: RawPlayer[] }

export const strikers: Striker[] = (squads as RawClub[]).flatMap((c) =>
  c.players
    .filter((p) => p.position === 'PL' && p.status === 'first_team')
    .map((p) => ({
      id: p.id,
      name: p.name,
      number: p.number,
      club: c.club,
      // Missing ratings stay undefined so validateStrikers can report them.
      ratings: Object.fromEntries(ATTRIBUTE_KEYS.map((k) => [k, p[k]])) as Record<AttributeKey, number>,
    })),
)

// Clubs that have at least one striker, in the same order as CLUB_INFO.
export const clubs = CLUB_INFO.filter((c) => strikers.some((s) => s.club === c.name))

// Problems found at startup (the app shows an error screen if this isn't empty).
export function checkData(): string[] {
  const errors = [...validateStrikers(strikers), ...validateClubs(CLUB_INFO)]
  for (const s of strikers) {
    if (!CLUB_INFO.some((c) => c.name === s.club)) errors.push(`Clube sem dados de apresentação: ${s.club}`)
  }
  return errors
}

export const strikerById = (id: number): Striker | undefined => strikers.find((s) => s.id === id)
export const clubInfoByName = (name: string) => CLUB_INFO.find((c) => c.name === name)
