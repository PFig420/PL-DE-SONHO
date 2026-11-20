// Club display data. `name` must match the `club` string in data/squads.json (and strikers.json) exactly.
// TODO(Pedro): verify colours (Académico de Viseu and Alverca are the least certain).
// TODO(Pedro): rate forca 1–10 (team strength for the season simulation). All 5 for now.

// Home shirt, drawn on the figure's torso. Colours come from each club's Wikipedia infobox and
// its (CC0) kit images, simplified to one pattern. `colors` repeat in order: one colour = plain,
// two or more = stripes (vertical), hoops (horizontal) or checks.
// Not current on Wikipedia (2026-11-19): Gil Vicente and Moreirense show 2019/20, Famalicão and
// Vitória 2024/25, Marítimo, Nacional and Estoril 2025/26. Nacional's stripes weren't checked
// against its kit image (it didn't download).
export interface Kit {
  pattern: 'plain' | 'stripes' | 'hoops' | 'checks'
  colors: string[]
  sleeves: string
}

export interface ClubInfo {
  name: string
  code: string
  primary: string
  secondary: string
  forca: number // 1–10, hand-rated: how strong the team around the striker is
  kit: Kit
}

export const CLUB_INFO: readonly ClubInfo[] = [
  { name: 'Académico de Viseu', code: 'ACV', primary: '#000000', secondary: '#ffffff', forca: 6, kit: { pattern: 'plain', colors: ['#000000'], sleeves: '#000000' } },
  { name: 'Alverca', code: 'ALV', primary: '#1e4fa3', secondary: '#ffffff', forca: 5, kit: { pattern: 'plain', colors: ['#0000ff'], sleeves: '#0000ff' } },
  { name: 'Arouca', code: 'ARO', primary: '#f2c500', secondary: '#1d3a8a', forca: 6, kit: { pattern: 'plain', colors: ['#ffff00'], sleeves: '#ffff00' } },
  { name: 'Benfica', code: 'SLB', primary: '#e30613', secondary: '#ffffff', forca: 9, kit: { pattern: 'plain', colors: ['#fe0000'], sleeves: '#fe0000' } },
  { name: 'Braga', code: 'SCB', primary: '#d0021b', secondary: '#ffffff', forca: 8, kit: { pattern: 'plain', colors: ['#ff0000'], sleeves: '#ffffff' } },
  { name: 'Casa Pia', code: 'CPA', primary: '#111111', secondary: '#ffffff', forca: 3, kit: { pattern: 'plain', colors: ['#000000'], sleeves: '#000000' } },
  { name: 'Estoril Praia', code: 'EST', primary: '#f5d300', secondary: '#1b3e94', forca: 4, kit: { pattern: 'plain', colors: ['#ffe000'], sleeves: '#ffe000' } },
  { name: 'Estrela da Amadora', code: 'EAM', primary: '#d81e2a', secondary: '#1f8a3b', forca: 5, kit: { pattern: 'stripes', colors: ['#600020', '#ffffff', '#006633', '#ffffff'], sleeves: '#600020' } },
  { name: 'Famalicão', code: 'FAM', primary: '#1d3f8f', secondary: '#ffffff', forca: 6, kit: { pattern: 'plain', colors: ['#ffffff'], sleeves: '#ffffff' } },
  { name: 'Gil Vicente', code: 'GIL', primary: '#c8102e', secondary: '#1b2f6b', forca: 6, kit: { pattern: 'plain', colors: ['#c30027'], sleeves: '#c30027' } },
  { name: 'Marítimo', code: 'MAR', primary: '#0a7a3b', secondary: '#d0021b', forca: 5, kit: { pattern: 'stripes', colors: ['#ff0000', '#009150'], sleeves: '#ff0000' } },
  { name: 'Moreirense', code: 'MOR', primary: '#0d7a3a', secondary: '#ffffff', forca: 5, kit: { pattern: 'checks', colors: ['#ffffff', '#007b33'], sleeves: '#007b33' } },
  { name: 'Nacional', code: 'NAC', primary: '#111111', secondary: '#ffffff', forca: 4, kit: { pattern: 'stripes', colors: ['#ffffff', '#000000'], sleeves: '#000000' } },
  { name: 'Porto', code: 'FCP', primary: '#003b8e', secondary: '#ffffff', forca: 10, kit: { pattern: 'stripes', colors: ['#ffffff', '#0022ea'], sleeves: '#0022ea' } },
  { name: 'Rio Ave', code: 'RAV', primary: '#0b7a3d', secondary: '#ffffff', forca: 5, kit: { pattern: 'stripes', colors: ['#ffffff', '#007711'], sleeves: '#ffffff' } },
  { name: 'Santa Clara', code: 'STC', primary: '#d0021b', secondary: '#ffffff', forca: 6, kit: { pattern: 'plain', colors: ['#ff0000'], sleeves: '#ff0000' } },
  { name: 'Sporting CP', code: 'SCP', primary: '#007a3d', secondary: '#ffffff', forca: 9, kit: { pattern: 'hoops', colors: ['#ffffff', '#06442e'], sleeves: '#ffffff' } },
  { name: 'Vitória de Guimarães', code: 'VSC', primary: '#ffffff', secondary: '#111111', forca: 7, kit: { pattern: 'plain', colors: ['#ffffff'], sleeves: '#ffffff' } },
]
