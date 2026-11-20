// 1–2 red, 3–4 orange, 5–6 yellow, 7–8 green, 9–10 blue
const COLOURS = ['red', 'orange', 'yellow', 'green', 'blue'] as const
export function ratingColour(value: number): (typeof COLOURS)[number] {
  return COLOURS[Math.min(4, Math.max(0, Math.ceil(value / 2) - 1))]
}
