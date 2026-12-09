// All UI text lives here (Portuguese from Portugal). No strings in components.
import type { AttributeKey, Category } from '../data/attributes'

export const attributeLabels: Record<AttributeKey, string> = {
  fisico: 'Físico',
  velocidade: 'Velocidade',
  jogo_aereo: 'Jogo Aéreo',
  faro_de_golo: 'Faro de Golo',
  passe: 'Passe',
  remate: 'Remate',
  drible: 'Drible',
}

export const categoryLabels: Record<Category, string> = {
  fisico: 'FÍSICO',
  tecnico: 'TÉCNICO',
}

export const pt = {
  logo: 'PL DE SONHO',
  position: 'PONTA DE LANÇA',
  spin: 'RODAR',
  reset: 'RECOMEÇAR',
  playAgain: 'JOGAR OUTRA VEZ',
  clubReel: 'CLUBE',
  strikerReel: 'JOGADOR',
  overall: 'GERAL',
  creditSquads: 'Plantéis', // footer: "Plantéis: Wikipedia (CC BY-SA 4.0)"
  creditAuthor: 'Built by Pedro Figueiredo', // footer, second line (English on purpose)
  figureLabel: 'Ponta de lança, equipado à medida que escolhes jogadores',
  noStriker: 'Carrega em RODAR para começar',
  closeResult: 'FECHAR',
  resultTitle: 'O TEU PONTA DE LANÇA',
  dataErrorTitle: 'Erro nos dados',
  dataErrorHelp: 'Os dados dos pontas de lança têm problemas. Corrige data/squads.json e corre scripts/export_strikers.py.',
  chooseAttribute: (name: string) => `Escolhe um atributo para ${name}`,
  slotsRemaining: (n: number) =>
    n === 1 ? '1 VAGA POR PREENCHER' : `${n} VAGAS POR PREENCHER`,

  // Season simulation
  simulateSeason: 'SIMULAR ÉPOCA',
  seasonTitle: 'A TUA ÉPOCA',
  seasonClubReel: 'O TEU CLUBE',
  // club pop-up after SIMULAR ÉPOCA
  chooserTitle: 'CLUBE DA ÉPOCA', // placeholder wording
  chooserSpinMode: 'RODAR',
  chooserPickMode: 'ESCOLHER',
  chooserSpin: 'GIRAR', // placeholder wording: the button that spins the wheel
  userStriker: 'O TEU PONTA DE LANÇA', // his name in the match log and scorer tables
  round: (n: number, total: number) => `Jornada ${n}/${total}`,
  roundShort: (n: number) => `J${n}`,
  statMatches: 'Jogos',
  statGoals: 'Golos',
  statAssists: 'Assistências',
  statRating: 'Média',
  topScorers: 'Melhores marcadores',
  matchLog: 'Jogos da época',
  injured: 'lesionado',
  penaltyMark: '(g.p.)',
  penaltyMissed: 'penálti falhado',
  goalsLabel: 'Golos',
  assistsLabel: 'Assistências',
  seasonBegin: 'COMEÇAR ÉPOCA',
  skip: 'SALTAR',
  bolaDePrata: 'BOLA DE PRATA!',
  goalsByType: 'Golos por tipo',
  penalties: (scored: number, taken: number) => `Penáltis: ${scored}/${taken}`,
  scorerPlace: (n: number) => `${n}.º nos melhores marcadores`,

  // Shareable season image
  shareDownload: 'DESCARREGAR IMAGEM',
  shareShare: 'PARTILHAR',
  shareView: 'VER IMAGEM',
  buildSummary: 'O teu ponta de lança: geral e atributos',
  shareDialogTitle: 'A TUA ÉPOCA EM IMAGEM',
  shareImageAlt: 'Imagem da época: o teu ponta de lança, a época, a construção e os melhores marcadores',
  shareBusy: 'A PREPARAR…',
  shareError: 'Não foi possível criar a imagem.',
  shareTitle: 'A minha época no PL de Sonho',
  shareFileName: 'pl-de-sonho-epoca.png',
  shareHeading: 'A MINHA ÉPOCA',
  shareLeague: 'LIGA PORTUGAL 2026/27',
  shareBuild: 'A CONSTRUÇÃO',
  shareMe: 'O MEU PONTA DE LANÇA', // the built striker's row in the image's scorer race
}

export const goalTypeLabels = {
  area: 'Pé',
  isolado: 'Isolado',
  cabeca: 'Cabeça',
  distancia: 'De fora da área',
  penalti: 'Penálti',
} as const
