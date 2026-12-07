---
name: pulppixel
description: A terminal that picks which work is on screen. Rose Pine, real footage, few words.
colors:
  page: "#100f17"
  window: "#1a1826"
  base: "#191724"
  surface: "#1f1d2e"
  stage: "#0e0d14"
  overlay: "#26233a"
  highlight: "#403d52"
  border: "#524f67"
  muted: "#6e6a86"
  subtle: "#908caa"
  body: "#cdc9de"
  text: "#e0def4"
  foam: "#9ccfd8"
  iris: "#c4a7e7"
  love: "#eb6f92"
  gold: "#f6c177"
  rose: "#ebbcba"
  pine: "#31748f"
typography:
  mono:
    fontFamily: "Cascadia Code, JetBrains Mono, monospace"
    fontSize: "13px"
    lineHeight: 1.7
  label:
    fontFamily: "Cascadia Code, JetBrains Mono, monospace"
    fontSize: "11px"
    letterSpacing: "0.06em"
  name:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "clamp(32px, 4.6vw, 56px)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  lead:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "clamp(22px, 2.6vw, 28px)"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "-0.02em"
  scene-heading:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "clamp(24px, 2.8vw, 32px)"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "-0.03em"
  body:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.8
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  window: "12px"
spacing:
  unit: "4px"
  panel: "12px"
  scene-gap: "clamp(96px, 14vh, 160px)"
components:
  window:
    backgroundColor: "{colors.window}"
    rounded: "{rounded.window}"
  titlebar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.subtle}"
    height: "40px"
  panel-title:
    backgroundColor: "{colors.base}"
    textColor: "{colors.iris}"
    typography: "{typography.label}"
  status-bar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.muted}"
    height: "30px"
  stage:
    backgroundColor: "{colors.stage}"
    rounded: "{rounded.lg}"
  credits-label:
    textColor: "{colors.muted}"
    typography: "{typography.label}"
---

# Design System: pulppixel

## Overview

A portfolio that is a terminal window. The visitor lands in zsh with a real-looking neofetch (Debian logo, Rose Pine colors), watches `pulppixel` type itself and run, and arrives in a LazyGit-style screen where the terminal chooses which project fills the right half with footage. Project pages read like a presentation: one result line, then scenes of one short noun title, one large picture, two or three short sentences.

The look is a faithful terminal plus real work. Nothing is drawn for decoration: no glow, no gradients beyond the fade that keeps a caption legible over footage, no illustrations or logos made for the site. Copy is short and never explains how to use the page.

## Colors

Rose Pine, always. Dark by default because the subject is a terminal and the media is game footage.

### Primary
- **Foam** `#9ccfd8`: focus and action. The selected list row marker, links, the git branch, the prompt `❯`.

### Secondary
- **Iris** `#c4a7e7`: structure. Focused panel border and title, the prompt path, the role line.

### Tertiary
- **Love** `#eb6f92`: neofetch only (logo, title, keys), the close traffic light, errors.

### Neutral
- **Page** `#100f17`, **Window** `#1a1826`, **Surface** `#1f1d2e` (title bar, status bar), **Stage** `#0e0d14` (behind media).
- **Text** `#e0def4` for names and headings, **Body** `#cdc9de` for prose, **Subtle** `#908caa` and **Muted** `#6e6a86` for labels and secondary lines.

### Named Rules
- **One accent per job.** Foam acts, iris frames, love belongs to neofetch and errors. Gold, rose and pine appear only inside neofetch color blocks and existing game content.
- **No rainbow chips.** Lists of technologies are never colored per item.

## Typography

Two families with fixed roles.
- **Mono** (Cascadia Code, ligatures off): everything a terminal would print. Shell, neofetch, list rows, panel titles, key hints, fact labels (`role`, `period`, `links`).
- **Pretendard** with `word-break: keep-all`: every Korean sentence and every name. Profile name, stage caption, lead line, scene headings, body text, fact values.

### Hierarchy
- Name: 32 to 56px, 700, tracking -0.035em.
- Lead line: 22 to 28px, 600. One sentence that states the result.
- Scene heading: 24 to 32px, 700. A claim, not a topic ("SDK를 바꿔도 고칠 곳은 한 계층뿐이게 짰습니다", not "설계 판단").
- Body: 17px / 1.8, max about 40em.
- Labels: 11 to 12px mono, muted.

### Named Rules
- **Mono is not a costume.** Never set Korean prose in mono.
- **Terminal output must match the real program.** neofetch field order and colors, p10k lean prompt, zsh error wording. When in doubt, copy the real tool.

## Layout

- **Home window**: max 1340 x 900, centered on the page. Shell fills the window; the TUI has a left column with Profile and a Work list (projects grouped under each company, Bone Cloth and DO under Indie on top, Personal last, newest first inside each group) and a stage that takes the rest. Mobile drops the stage: the profile on top, then the Work list as rows of a 240px thumbnail, name and sub line. A tap opens the detail.
- **Project page**: full-width hero (21:9, 4:3 on mobile) with name and one sub line over a bottom fade. Below, a single column up to 1040px: lead line, scenes separated by 96 to 160px, then credits (role, team, period, verified numbers, links) as a small grid, then prev and next.
- 4px spacing grid; 12px panel gaps.

## Elevation & Depth

Flat. The only shadow is the window's soft drop shadow against the page. Panels are separated by 1px borders, never by shadows or blur.

## Shapes

Radius 4 to 8px for inner elements, 12px for the window. Traffic lights are 12px circles with a larger invisible hit area on the close button.

## Components

### Window chrome
Three traffic lights and a centered title that shows only what is running: `zsh`, `pulppixel`, `eterna.md`. The LazyGit look is borrowed; the program name, git boot lines and branch label are not. The red light closes the current thing (page to list, list to shell). No host or path chip.

### LazyGit panels
Bordered boxes with the title sitting on the top border (`[2] Projects`). Focused panel border is iris. Selected row: foam bar and a tinted background. Dates on the right of each row, as in LazyGit.

### Stage
The selected project's clip (6 to 10s, muted, loop, 1280px, 1 to 2MB) or poster fills the panel. Name and sub sit over a bottom fade. The whole stage is the button that opens the detail; clicking the row that is already selected opens it too. On hover the footage brightens and grows slightly. Projects without media show their name very large in overlay color.

### Status bar
Key hints on the right: in the list `jk 이동`, `enter 열기`, `q 셸`; in a detail `h 이전`, `l 다음`, `esc 닫기`. Desktop only. This is the only place usage is explained.

### Scenes
`::lead` line, then `##` claim, one media (image, `::loop`, or `::youtube`), two or three lines. YouTube is a thumbnail facade that becomes the player on click.

### Credits
Mono labels over Pretendard values in an auto-fit grid. Only facts that were checked: role, team, period, numbers confirmed by the owner, links. Role and team live in `data.ts`, so the in-app detail and `/projects/` show the same credits and the same prev and next order as the home list.

## Do's and Don'ts

### Do:
- Keep neofetch, the Debian logo and the shell intro. Make them more faithful, never remove them.
- Lead every project with its result. Put claims in headings.
- Use real screenshots and footage. Crop out client names and internal codes.
- Verify numbers with the person or the session that owns the project before publishing.

### Don't:
- Don't add help text, welcome lines, "click to start", button labels like `esc 뒤로`, or any other over-friendly copy.
- Don't add meta lines under a name (year, engine, keyword lists), badges, eyebrow labels, or tech-stack chips.
- Don't add glow backgrounds, gradient text, glass, or drawn logos and illustrations.
- Don't type hard-to-type characters (em dash, en dash, arrows, middle dot) in copy or code.
- Don't sum numbers from different sources or periods into one figure.
