# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Hiring managers and client leads at Korean game companies. They skim several portfolios in a row, usually on desktop, and decide in a minute or two whether to read a project in depth or send an email. Korean only for now.

## Product Purpose

Personal portfolio of Hwankee Baik (pulppixel), Game Client Engineer. Success is a visitor who opens a project detail page and then makes contact (email, GitHub, LinkedIn).

## Positioning

Unity is the main engine (about 6 years, most shipped work). Unreal Engine is a real secondary skill (STELSI UE5, Culturelit factory digital twin with engine customization), shown as "can do", not as the headline. Strengths to surface: client architecture for realtime social features, shipping across Unity, Flutter and UE5, and heavy use of AI coding tools (Claude Code) in daily development.

## Operating Context

- Home is a terminal: a shell first, then a LazyGit-style TUI with Profile and Work (projects grouped by company; a company is a header line with its period, not a selectable row).
- Each case study has its own page under `/projects/<slug>/`, rendered from `src/content/projects/<slug>.md`.
- Five playable minigames under `/play/<key>/`, linked from the related project. They stay, but are not promoted on the home screen.

## Capabilities and Constraints

- Astro static build on GitHub Pages. No backend.
- Detail body markdown supports only what `src/scripts/terminal/markdown.ts` handles, including `::youtube ID title`.
- First screen budget: 3MB or less. `public/images` is about 28MB today and needs compressing.
- Undecided: whether an English version is needed later.

## Brand Commitments

- The terminal identity stays.
- Copy is short. One sentence per project summary, three short highlights at most. No meta lines listing year, engine, keywords under a title.
- No characters that are hard to type on a keyboard (em dash, en dash, arrows, middle dot and similar) in copy or code.
- No defensive or apologetic sentences, no disclaimers, no README.
- No logos, ASCII art or illustrations drawn by Claude. Only real screenshots and footage.
- Ieum (ieum-name.kr): no mention of engine, algorithm or one-person development.

## Evidence on Hand

- Screenshots: `public/images` (31 files).
- YouTube demos embedded in case studies (21 references).
- Culturelit digital twin footage: `~/Downloads/scan_take_207_p06-p08_layout_b.mp4`. Shows the client name "TCC"; allowed only as a placeholder until the user reshoots it.
- Projects without a case study: Ieum, PEEKAR (external links only). BoneCloth (Godot 4 addon) is planned but not added yet.
- No testimonials, metrics dashboards or press beyond the awards already in the copy. Do not invent any.

## Product Principles

1. The work leads. Footage and screenshots carry the page, text supports them.
2. Fewer words. Cut before adding.
3. Unity first, Unreal as proof of range.
4. Fast on first load, heavy media only on demand.
