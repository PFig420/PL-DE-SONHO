# PL DE SONHO

A "build your striker" browser game for Liga Portugal 2026/27, in Portuguese (Portugal).

**Play it:** https://xi-de-sonho.pedrofigueiredoproject.workers.dev

You spin a reel of the league's 18 clubs, then a reel of that club's real strikers, and give the striker's rating to one of seven attributes. After seven spins you have a striker with an overall rating. Then you pick a club for him, or spin for one, and the game simulates a full 34-round season with him in the team. It plays the season back round by round, and ends on his goals, his place in the top-scorer race, and an image you can download or share.

## What's inside

- **Frontend only.** React 19 and TypeScript (strict), built with Vite. There is no backend: the squads ship with the app as JSON.
- **Season simulation.** The engine in `app/src/sim/` is pure, seeded TypeScript. It simulates all 306 matches of a double round-robin before the playback starts. Each team's expected goals come from its strength rating and turn into Poisson-distributed chances. The built striker's seven attributes decide how many of those chances he gets, what kind they are, and how often he scores. All tuning constants live in one config file, and calibration tests keep the league's averages in a realistic range.
- **Weighted reels.** Each club's chance on the club reel depends on how many strikers it has left to give. A striker can come up again, never twice in a row, and less often once seen.
- **A player figure that dresses up as you build.** Each attribute you fill unlocks part of the kit in the chosen club's colours and pattern. One base picture is recoloured in the browser through luminance masks and CSS blend modes. The masks were generated offline with a Python script (NumPy, SciPy, Pillow).
- **A shareable season image.** A 1080×1920 PNG is drawn on a canvas. The drawing code takes its canvas from an injected environment, so the same code also runs outside the browser, under Node.
- **Accessibility.** The reels and the season playback respect reduced-motion settings, and the dialogs trap focus and close with Escape.
- **Tests.** Vitest and React Testing Library cover the game rules, the simulation and the components. The site is hosted on Cloudflare Workers.

## Running it

You need Node 22.

```bash
cd app
npm install
npm run dev       # http://localhost:5173
npm test
npm run lint
npm run build     # static site in app/dist/
```

## Code layout

| Folder (in `app/src/`) | What it holds |
|---|---|
| `game/` | The build: reels, weights, attributes, overall |
| `sim/` | The season simulation and its calibration tests |
| `season/` | The season playback state |
| `share/` | The season image drawn on canvas |
| `components/` | The UI, one folder per component |
| `data/` | The strikers and the clubs (codes, colours, kits, strength) |
| `i18n/` | All the game's text, in Portuguese |

## Data

- **Squads:** taken from the English Wikipedia club pages in November 2026, then edited by hand. Strikers were tagged by hand, since Wikipedia only lists forwards.
- **Ratings:** the striker attributes and club strengths are my own judgement. They don't come from any video game.
- **Kits:** simplified from each club's Wikipedia infobox and its public-domain (CC0) kit images.

## Licence

- **Code and images:** MIT. See [LICENSE](LICENSE).
- **Squad data:** `app/src/data/strikers.json` is adapted from Wikipedia, so it is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), not MIT.

PL de Sonho is a fan project. It isn't affiliated with or endorsed by Liga Portugal or any club, and it uses no club badges or player photos.

Built by Pedro Figueiredo.
