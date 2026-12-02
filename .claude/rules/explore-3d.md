---
paths:
  - "src/scripts/main.ts"
  - "src/scripts/core/**"
  - "src/scripts/world/**"
  - "src/scripts/entity/**"
  - "src/scripts/system/**"
  - "src/scripts/minigames/**"
  - "src/pages/explore.astro"
  - "src/pages/play/**"
---

# 3D world (`/explore/`) and minigames

Long-form design notes: `README.md` sections "3D World" through "Minigames" (its Leaderboard and Guestbook sections are obsolete — Supabase was removed). Read `src/scripts/PROP_GUIDE.md` before adding voxel landmarks.

## Performance tiers

`core/performance.ts` exports a global `perf`, set once by `initPerf(gl)`. Tiers `high/medium/low`; mobile UA is always `low`. `startFpsMonitor()` samples ~6s and drops one tier if avg < 22 FPS (persisted in `sessionStorage`). Force a tier with `?perf=low|medium|high`.

Never re-detect the device. Branch on `perf.tier`, `perf.shadows`, `perf.particleMul`, `perf.throttleSkip`. Throttled per-frame work: `if (frame % perf.throttleSkip === 0)` with `dt *= perf.throttleSkip`. `world/scene.ts` builds Phase-2 decoration only when `perf.phase2Decor`.

## Draw-call batching

Mobile target: < 100 draw calls.
- `terrain.ts` collects static props into `_ib` keyed by geo+mat; `flushInstances(scene)` emits one `InstancedMesh` per group.
- Static props use `helpers.ts::stdMat(color, roughness)` (cached). Never `new MeshStandardMaterial` for static props.
- Voxel landmarks merge same-color voxels with `mergeGeometries`.
- Not instanced on purpose (per-frame transforms differ): leaves, hedges, flower heads, rocks, platforms, fence rails. Decide which side a new prop falls on first.

## Time, weather, seasons

`world/timeweather.ts` interpolates 4 presets (dawn/day/sunset/night) for light, sky, fog, water. `world/seasons.ts` retints by matching `LEAF_HEX/FLOWER_HEX/GRASS_HEX`. Characters, NPCs, animals are excluded via `userData.isCharacter / isNPC / isAnimal` and `hasTaggedAncestor` (also used by `wind.ts`). Keep those tags on new entity meshes.

## Audio

`system/audio.ts` is pure Web Audio synthesis, no asset files. The context resumes on first input.

## Minigames

All extend `minigames/base.ts` (`resetGame / updateGame / renderGame / onClickAt`). Base owns canvas, DPR (cap 2.5), input, mobile controls, particles, and the macOS-terminal window chrome. Use `this.W / this.H` (window body size), never `canvas.width/height`. Leaderboard methods are no-op stubs.

Adding a game: extend the base, set `minigame` on the `PROJECTS` entry in `core/data.ts`, add a `getStaticPaths` row and a switch case in `pages/play/[key].astro`, add the slug to `MG_KEYS` and the dispatch in `main.ts`.

## Preview harness quirks

The headless preview has a phantom gamepad that can bounce `/explore/` to `/play/*`, and pointer-lock camera rotation does not work there. For overview screenshots use a temporary `import.meta.env.DEV`-guarded camera hook and remove it before committing.
