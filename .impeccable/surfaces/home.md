# Surface: home (`/`)

Mode: Experience. Visitor: Korean game studio recruiter or client lead, desktop first.
Approved direction: draft B2 (https://claude.ai/artifact/NqgsZVqvpeaFNdxjK4KCz6), confirmed by the user on 2026-12-02.

## Direction contract

THESIS: the terminal is the tool that picks which work is on screen. Refuses the developer-portfolio default of a hero headline over a card grid, and the fake-terminal default where the terminal is costume and the work is hidden behind it.

OWN-WORLD: Rose Pine dark, flat near-black ground with no glow gradients. One window with the LazyGit panel frame on the left in mono, and a large media stage on the right showing real footage or screenshots edge to edge. Korean prose in Pretendard, mono only for labels, keys, paths and list rows. One accent (foam) for focus.

STORY: the visitor sees the neofetch shell for a moment, watches `pulppixel` type itself and run, lands on the project list with footage playing, moves with j k or clicks, and opens a detail page or contact.

FIRST VIEWPORT: shell with neofetch, auto-typed `pulppixel` at about 1.8s, launch at about 3s unless the visitor starts typing. After launch: left column of panels (Profile with contacts, Projects, Experience), right stage fills the rest with the selected project's clip or poster, name and one-line sub over a bottom fade; the whole stage opens the detail. Window title shows only what runs (zsh, lazygit, file.md); the red traffic light closes. No help text or button labels beyond the status bar keys.

FORM: terminal TUI with media stage. seed: none (pinned) "B2 방향으로 가자" (approved draft B2).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Constraints

- First screen 3MB or less. Clips 6 to 10s, 1280px, muted loop, `preload="none"` except the selected one. Poster WebP for every project.
- Minigames are not promoted on home.
- Unresolved: Culturelit clip shows client name "TCC", placeholder until reshoot.
