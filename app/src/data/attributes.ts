// The 7 attributes, in display order (the order used everywhere in the UI).
export const ATTRIBUTE_KEYS = [
  'fisico',
  'velocidade',
  'jogo_aereo',
  'faro_de_golo',
  'passe',
  'remate',
  'drible',
] as const

export type AttributeKey = (typeof ATTRIBUTE_KEYS)[number]

export type Category = 'fisico' | 'tecnico'

export const CATEGORIES: readonly Category[] = ['fisico', 'tecnico']

export interface AttributeInfo {
  key: AttributeKey
  category: Category
}

export const ATTRIBUTES: readonly AttributeInfo[] = [
  { key: 'fisico', category: 'fisico' },
  { key: 'velocidade', category: 'fisico' },
  { key: 'jogo_aereo', category: 'fisico' },
  { key: 'faro_de_golo', category: 'tecnico' },
  { key: 'passe', category: 'tecnico' },
  { key: 'remate', category: 'tecnico' },
  { key: 'drible', category: 'tecnico' },
]
