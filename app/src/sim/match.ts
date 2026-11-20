import { pickWeighted } from '../game/pick'
import * as C from './config'
import { clamp, norm, poisson, randInt, type Rng } from './random'
import type { Appearance, GoalEvent, GoalType, MatchResult, MissedPenalty, Ratings, Side, SimClub, SimStriker } from './types'

export interface TeamInMatch {
  club: SimClub
  starter: SimStriker | null // null when every striker of the club is injured
  penalties: number // penalties this team gets in this match (decided by the season)
}

// Expected open-play goals for `own` against `opp`.
export function teamLambda(own: SimClub, opp: SimClub, atHome: boolean): number {
  return Math.exp(C.BASE + C.SLOPE * (own.forca - opp.forca) + (atHome ? C.HOME : 0))
}

// Every rating on the −1…+1 scale.
function normRatings(r: Ratings) {
  return {
    fisico: norm(r.fisico),
    velocidade: norm(r.velocidade),
    jogoAereo: norm(r.jogo_aereo),
    faro: norm(r.faro_de_golo),
    passe: norm(r.passe),
    remate: norm(r.remate),
    drible: norm(r.drible),
  }
}
type X = ReturnType<typeof normRatings>

// Probability that the striker scores a chance of this type.
export function goalProbability(type: GoalType, x: X): number {
  if (type === 'penalti') {
    return clamp(C.PEN_BASE * (1 + C.PEN_REMATE * x.remate) * (1 + C.PEN_FARO * x.faro), 0, C.PEN_CAP)
  }
  const composure = 1 + C.COMPOSURE_FARO * x.faro
  let p: number
  switch (type) {
    case 'area':
      p = C.P_GOAL.area * (1 + C.AREA_REMATE * x.remate) * (1 + C.AREA_FISICO * x.fisico)
      break
    case 'isolado':
      p = C.P_GOAL.isolado * (1 + C.ISOLADO_REMATE * x.remate)
      break
    case 'cabeca':
      p = C.P_GOAL.cabeca * (1 + C.HEAD_JOGO * x.jogoAereo) * (1 + C.HEAD_FISICO * x.fisico)
      break
    case 'distancia':
      p = C.P_GOAL.distancia * (1 + C.DIST_REMATE * x.remate)
      break
  }
  return clamp(p * composure, 0, C.P_GOAL_CAP)
}

export const injuryProbability = (r: Ratings) => C.INJURY_BASE * (1 - C.INJURY_FISICO * norm(r.fisico))

const TEAM_CHANCE_TYPES = ['area', 'cabeca', 'distancia'] as const

// One side's goals and missed penalties in a match.
function playSide(side: Side, own: TeamInMatch, opp: TeamInMatch, rng: Rng) {
  const goals: GoalEvent[] = []
  const missed: MissedPenalty[] = []
  const striker = own.starter
  const x = striker ? normRatings(striker.ratings) : null
  const minute = () => randInt(1, C.MINUTES_PER_MATCH, rng)

  // A goal by a teammate; the striker may have set it up.
  const teammateGoal = () => {
    const assistP = x ? C.ASSIST_BASE * (1 + C.ASSIST_PASSE * x.passe) : 0
    const assistId = striker && rng() < assistP ? striker.id : null
    goals.push({ minute: minute(), side, scorerId: null, assistId, type: 'area' })
  }
  const strikerShot = (type: GoalType) => {
    if (rng() < goalProbability(type, x!)) goals.push({ minute: minute(), side, scorerId: striker!.id, assistId: null, type })
  }

  // Team chances: some fall to the striker, the rest to teammates.
  const chances = poisson(teamLambda(own.club, opp.club, side === 'home') / C.AVG_XG_PER_CHANCE, rng)
  const share = x ? clamp(C.SHARE_BASE * (1 + C.SHARE_FARO * x.faro), 0, 0.9) : 0
  const typeWeights = x
    ? [
        C.TYPE_WEIGHT.area,
        C.TYPE_WEIGHT.cabeca * (1 + C.TYPE_HEAD_JOGO * x.jogoAereo),
        C.TYPE_WEIGHT.distancia * (1 + C.TYPE_DIST_REMATE * x.remate),
      ]
    : []
  for (let i = 0; i < chances; i++) {
    if (x && rng() < share) strikerShot(pickWeighted(TEAM_CHANCE_TYPES, typeWeights, rng))
    else if (rng() < C.AVG_XG_PER_CHANCE) teammateGoal()
  }

  // Chances the striker makes himself.
  if (x) {
    const oneOnOnes = poisson(C.EXTRA_ISOLADO * (1 + x.velocidade), rng)
    for (let i = 0; i < oneOnOnes; i++) strikerShot('isolado')
    const dribbles = poisson(C.EXTRA_DRIBLE * (1 + x.drible), rng)
    for (let i = 0; i < dribbles; i++) strikerShot('area')
  }

  // Penalties (how many was decided by the season), taken by the starting striker.
  for (let i = 0; i < own.penalties; i++) {
    const p = x ? goalProbability('penalti', x) : C.PEN_BASE
    const takerId = striker?.id ?? null
    if (rng() < p) goals.push({ minute: minute(), side, scorerId: takerId, assistId: null, type: 'penalti' })
    else missed.push({ minute: minute(), side, takerId })
  }
  return { goals, missed }
}

function matchRating(strikerId: number, goals: GoalEvent[], rng: Rng): number {
  const scored = goals.filter((g) => g.scorerId === strikerId).length
  const assisted = goals.filter((g) => g.assistId === strikerId).length
  const noise = (rng() * 2 - 1) * C.RATING_NOISE
  const r = C.RATING_BASE + C.RATING_GOAL * scored + C.RATING_ASSIST * assisted + noise
  return Math.round(clamp(r, C.RATING_MIN, C.RATING_MAX) * 10) / 10
}

// Plays one match. Injuries are handled by the season, which knows who is available.
export function simulateMatch(
  round: number,
  home: TeamInMatch,
  away: TeamInMatch,
  rng: Rng,
): Omit<MatchResult, 'injuredOut' | 'newInjuries'> {
  const h = playSide('home', home, away, rng)
  const a = playSide('away', away, home, rng)
  const goals = [...h.goals, ...a.goals].sort((g1, g2) => g1.minute - g2.minute)

  const appearances: Appearance[] = []
  for (const [side, team] of [['home', home], ['away', away]] as const) {
    if (team.starter) appearances.push({ strikerId: team.starter.id, side, rating: matchRating(team.starter.id, goals, rng) })
  }

  return {
    round,
    home: home.club.name,
    away: away.club.name,
    homeGoals: h.goals.length,
    awayGoals: a.goals.length,
    goals,
    missedPenalties: [...h.missed, ...a.missed].sort((m1, m2) => m1.minute - m2.minute),
    appearances,
  }
}
