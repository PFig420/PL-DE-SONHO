export type Rng = () => number

// Number of events in a period when `lambda` happen on average (Knuth's method; fine for small λ).
export function poisson(lambda: number, rng: Rng): number {
  if (lambda <= 0) return 0
  const limit = Math.exp(-lambda)
  let k = 0
  let p = rng()
  while (p > limit) {
    k++
    p *= rng()
  }
  return k
}

// Whole number from min to max, both included.
export function randInt(min: number, max: number, rng: Rng): number {
  return min + Math.floor(rng() * (max - min + 1))
}

// Rating 1–10 → −1…+1 (5.5 → 0), the scale every attribute effect uses.
export const norm = (rating: number) => (rating - 5.5) / 4.5

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

// Standard normal (mean 0, sd 1), Box–Muller.
export function normal(rng: Rng): number {
  const u = 1 - rng() // (0, 1], so log(u) is finite
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng())
}

// Whole number from a normal curve, redrawn until it lands between min and max.
export function truncatedNormalInt(mean: number, sd: number, min: number, max: number, rng: Rng): number {
  for (;;) {
    const v = Math.round(mean + sd * normal(rng))
    if (v >= min && v <= max) return v
  }
}
