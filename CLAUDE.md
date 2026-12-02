# CLAUDE.md

Game Client Engineer portfolio. Astro static build, deployed to GitHub Pages by Actions on push to `main`. No backend, no env vars, no tests, no linter.

## Commands

```bash
npm run dev      # http://localhost:4321
npm run build    # ./dist/ — the only automated check
```

Verification = `npm run build` passes + checking the page in a browser. Astro build does not execute client scripts, so a passing build can still throw at runtime: a black/empty screen means look for an init exception first.

## Map

| Route | Source |
| --- | --- |
| `/` terminal home (shell → LazyGit-style TUI → in-app detail) | `src/pages/index.astro` + `src/scripts/terminal/{terminal,data,markdown}.ts` |
| `/projects/<slug>/` (×10) | `src/pages/projects/<slug>.astro` → `src/layouts/ProjectLayout.astro` |
| `/play/<key>/` (×5 minigames) | `src/pages/play/[key].astro` + `src/scripts/minigames/` |

The former 3D world (`/explore/`, Three.js) lives on branch `archive/3d-world`. `/explore` now redirects to `/` (`astro.config.mjs`).

## Where content lives

- Home lists (profile, projects, career, skills, contact): `src/scripts/terminal/data.ts`.
- Project detail body: `src/content/projects/<slug>.md` — single source, rendered by `renderMd()` both in the terminal's Open Detail and in the `/projects/` pages. Edit only the `.md`. Supported syntax is minimal (see `markdown.ts`), including `::youtube ID title`.
- Projects without a `.md` (ieum, PEEKAR) fall back to the `data.ts` summary and an external link.
- A project's minigame link is its `play` field in `data.ts`.

## Conventions

- Palette is Rosé Pine (`C` in `terminal/data.ts`). Fonts: JetBrains Mono, Cascadia Code, D2Coding (Korean) from CDN in each page `<head>`.
- UI scale from the 2026-07 polish pass: font 11/12/13/14/15px, spacing on a 4px grid, radius 6/8/12. Keep it.
- Comments and identifiers in `src/scripts/` are Korean. Keep that when editing nearby code.
- `README.md` is outdated (still describes the 3D world, Supabase leaderboard, guestbook). Don't treat it as a source of truth.
- `public/images` is large (≈28MB); check file size before adding media.

## Working rules

- Commit straight to `main` in Korean after the build passes. Never push — pushing deploys, and the user does it.
- Parallel sessions must use separate git worktrees. Sharing one working tree has already caused `git add -A` to sweep in another session's files and broke `/explore/`.
- Stage only your own files.
