---
paths:
  - "src/scripts/minigames/**"
  - "src/pages/play/**"
---

# Minigames (`/play/<key>/`)

Five Canvas-2D games: `maze`, `spody`, `ruby`, `nomads`, `frenzy-circle` (file `circles.ts`, leaderboard key stays `ninetosix`). `pages/play/[key].astro` prerenders one route per game via `getStaticPaths` and dynamically imports only that game, plus `minigames/audio.ts` after START.

## Base class

All games extend `minigames/base.ts` and implement `resetGame / updateGame / renderGame / onClickAt`. The base owns canvas, DPR (cap 2.5), input routing, mobile virtual controls, particle/popup pools, audio hooks, and the macOS-terminal window chrome (desktop backdrop, traffic lights close the game, title bar).

- Use `this.W / this.H` (window body size, logical CSS px). Never `canvas.width/height`.
- Input coordinates arrive already offset into the window body.
- Leaderboard methods (`startLeaderboard / drawLeaderboard / isLeaderboardBusy`) are no-op stubs left from the Supabase removal.

## Colors

`C` in `base.ts` is the in-game palette mapped onto Rosé Pine (foam/rose/iris/gold/pine/love). `UI` holds chrome colors, kept separate from `C`. Game sprite colors and glyphs count as content; leave them alone during UI restyles.

## Audio

`minigames/audio.ts` is pure Web Audio synthesis, no asset files. `createAudio()` returns a `GameAudio`; the context resumes on first input.

## Adding a game

Extend the base, add a `getStaticPaths` row and a switch case in `pages/play/[key].astro`, and set `play: '/play/<key>/'` on the project in `terminal/data.ts`.

## Verifying

`npm run build` does not run game code. Open `/play/<key>/`, press START, and check for a mounted canvas and a clean console.
