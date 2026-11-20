import { ATTRIBUTE_KEYS, type AttributeKey } from '../data/attributes'

export type Slots = Record<AttributeKey, { strikerId: number; value: number } | null>

// Plain average of the filled slots; null while none is filled.
export function overall(slots: Slots): number | null {
  const values = ATTRIBUTE_KEYS.flatMap((k) => (slots[k] ? [slots[k].value] : []))
  if (values.length === 0) return null
  return values.reduce((sum, v) => sum + v, 0) / values.length
}

export function formatOverall(value: number | null): string {
  return value === null ? '–' : value.toFixed(1)
}
