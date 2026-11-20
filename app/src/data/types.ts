import type { AttributeKey } from './attributes'

export interface Striker {
  id: number
  name: string
  number: string // shirt number, as in the data (a string there)
  club: string
  ratings: Record<AttributeKey, number>
}
