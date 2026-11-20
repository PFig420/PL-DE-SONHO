import type { AttributeKey } from '../data/attributes'

export type Ratings = Record<AttributeKey, number>

// Any striker in the simulation, including the one the user built.
export interface SimStriker {
  id: number
  name: string
  club: string
  ratings: Ratings
  isUser: boolean
}

export interface SimClub {
  name: string
  forca: number
}

export type GoalType = 'area' | 'isolado' | 'cabeca' | 'distancia' | 'penalti'
export type Side = 'home' | 'away'

export interface GoalEvent {
  minute: number
  side: Side
  scorerId: number | null // null = a teammate who isn't modelled (not a striker)
  assistId: number | null // only ever the starting striker
  type: GoalType
}

export interface MissedPenalty {
  minute: number
  side: Side
  takerId: number | null
}

export interface Appearance {
  strikerId: number
  side: Side
  rating: number // match rating, one decimal
}

export interface MatchResult {
  round: number // 1-based jornada
  home: string
  away: string
  homeGoals: number
  awayGoals: number
  goals: GoalEvent[] // sorted by minute
  missedPenalties: MissedPenalty[]
  appearances: Appearance[] // the starting striker of each side (0, 1 or 2 entries)
  injuredOut: number[] // strikers of these two clubs who missed this match injured
  newInjuries: number[] // strikers injured in this match
}

export interface SeasonLine {
  strikerId: number
  name: string
  club: string
  isUser: boolean
  matches: number
  minutes: number
  goals: number
  goalsByType: Record<GoalType, number>
  penaltiesTaken: number
  penaltiesScored: number
  assists: number
  injuries: number
  matchesInjured: number
  avgRating: number | null // null until he has played
}

export interface SeasonResult {
  club: string // the user's club this season
  userId: number
  strikers: SimStriker[]
  rounds: MatchResult[][] // rounds[0] = jornada 1
  userLine: SeasonLine
  scorers: SeasonLine[] // final ranking, best first
}
