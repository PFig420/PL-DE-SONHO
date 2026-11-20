// Every tuning number of the season simulation lives here.
// Change these to rebalance; `SIM_REPORT=1 npx vitest run src/sim/report.test.ts` shows the effect.

// --- Team expected goals (open play): λ = exp(BASE + SLOPE·(forca diff) + HOME for the home side)
export const BASE = 0.06 // sets the league's goals per match (target ≈ 1.3 per team, penalties included)
export const SLOPE = 0.13 // how much one point of forca difference matters
export const HOME = 0.21 // home advantage (≈ +0.25 goals)

// --- Chances
export const AVG_XG_PER_CHANCE = 0.11 // average chance quality: λ / this = number of chances
export const SHARE_BASE = 0.17 // share of the team's chances that fall to the starting striker
export const SHARE_FARO = 0.35 // Faro de Golo: share × (1 + SHARE_FARO·x)

// Type of the striker's team chances (relative weights). Jogo Aéreo raises headers, Remate long shots.
export const TYPE_WEIGHT = { area: 0.6, cabeca: 0.25, distancia: 0.15 } as const
export const TYPE_HEAD_JOGO = 0.6 // cabeca weight × (1 + this·x_jogo_aereo)
export const TYPE_DIST_REMATE = 0.6 // distancia weight × (1 + this·x_remate)

// Extra chances the striker makes on his own, per match (at rating 5.5; ×0 at 1, ×2 at 10).
export const EXTRA_ISOLADO = 0.1 // one-on-ones from his pace (Velocidade)
export const EXTRA_DRIBLE = 0.2 // dribble then shot in the box (Drible)

// --- Probability that a chance goes in, before attribute effects
export const P_GOAL = { area: 0.13, isolado: 0.35, cabeca: 0.1, distancia: 0.04 } as const
export const P_GOAL_CAP = 0.9

// Attribute effects on scoring: probability × (1 + effect·x) for each listed attribute.
export const COMPOSURE_FARO = 0.1 // Faro de Golo, on every open-play chance
export const AREA_REMATE = 0.35
export const AREA_FISICO = 0.1
export const ISOLADO_REMATE = 0.25
export const HEAD_JOGO = 0.4
export const HEAD_FISICO = 0.15
export const DIST_REMATE = 0.5

// --- Penalties: each team's total for the season is drawn once, from a normal curve whose centre
// rises with forca, rounded and kept between PEN_SEASON_MIN and PEN_SEASON_MAX (values outside are redrawn).
// The penalties are then spread at random over the team's matches. The starting striker takes them.
export const PEN_SEASON_MIN = 0
export const PEN_SEASON_MAX = 7
export const PEN_SEASON_MID = 3.5 // centre of the curve for forca 5.5 (middle of 0–7)
export const PEN_SEASON_FORCA = 2.5 // centre = MID + this·x_forca → 1 at forca 1, 6 at forca 10
export const PEN_SEASON_SD = 1.5 // spread of the curve
export const PEN_BASE = 0.78 // conversion at rating 5.5
export const PEN_REMATE = 0.15
export const PEN_FARO = 0.05
export const PEN_CAP = 0.95

// --- Assists: chance the starting striker assists a teammate's goal
export const ASSIST_BASE = 0.12
export const ASSIST_PASSE = 0.5 // × (1 + this·x_passe)

// --- Injuries: chance per match played, and how many matches one lasts
export const INJURY_BASE = 0.04
export const INJURY_FISICO = 0.6 // × (1 − this·x_fisico)
export const INJURY_MIN_MATCHES = 1
export const INJURY_MAX_MATCHES = 5

// --- Match rating shown per match: 6.0 + goals·1.0 + assists·0.6 ± 0.5, kept between 3 and 10
export const RATING_BASE = 6.0
export const RATING_GOAL = 1.0
export const RATING_ASSIST = 0.6
export const RATING_NOISE = 0.5
export const RATING_MIN = 3.0
export const RATING_MAX = 10.0

export const MINUTES_PER_MATCH = 90
