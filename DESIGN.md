---
name: "SurBench Riyaaz Studio"
description: "Oiled-teak acoustic transport dock paired with a warm parchment riyaaz ledger for Indian classical music practice."
colors:
  accent-brass: "#b45309"
  accent-brass-hover: "#92400e"
  accent-amber: "#d97706"
  accent-amber-soft: "#fef3c7"
  signal-sam: "#b91c1c"
  signal-sam-soft: "#fee2e2"
  signal-pitch: "#15803d"
  signal-pitch-soft: "#dcfce7"
  rail-bg: "#1c1510"
  rail-surface: "#241b15"
  rail-surface-hover: "#2d221a"
  rail-surface-active: "#34271d"
  rail-border: "#3a2c22"
  rail-text: "#f5efe6"
  rail-secondary: "#cbbba8"
  surface-ground: "#f7f3eb"
  surface-panel: "#fdfbf7"
  surface-stone: "#ede6d8"
  surface-stone-hover: "#e4dbc8"
  border-hairline: "#d8cebe"
  border-strong: "#b6a792"
  ink-primary: "#1f1915"
  ink-secondary: "#4e4237"
  ink-muted: "#695b4d"
  white: "#ffffff"
typography:
  display:
    fontFamily: "'Source Sans 3', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.1
  headline:
    fontFamily: "'Source Sans 3', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "'Source Sans 3', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "0.98rem"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "'Source Sans 3', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "'Source Sans 3', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "0.78rem"
    fontWeight: 600
    lineHeight: 1.3
  mono:
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.84rem"
    fontWeight: 600
    lineHeight: 1.3
    fontFeature: "tnum"
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
  pill: "999px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  gutter: "28px"
components:
  button-primary:
    backgroundColor: "{colors.accent-brass}"
    textColor: "{colors.white}"
    rounded: "{rounded.sm}"
    padding: "7px 13px"
  button-primary-hover:
    backgroundColor: "{colors.accent-brass-hover}"
  button-secondary:
    backgroundColor: "{colors.surface-stone}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.sm}"
    padding: "7px 12px"
  button-secondary-hover:
    backgroundColor: "{colors.surface-stone-hover}"
  button-transport:
    backgroundColor: "{colors.accent-brass}"
    textColor: "{colors.white}"
    rounded: "{rounded.sm}"
    padding: "8px 14px"
  button-transport-playing:
    backgroundColor: "{colors.signal-sam}"
    textColor: "{colors.white}"
  button-record:
    backgroundColor: "{colors.surface-panel}"
    textColor: "{colors.signal-sam}"
    rounded: "{rounded.sm}"
    padding: "8px 14px"
  button-record-active:
    backgroundColor: "{colors.signal-sam}"
    textColor: "{colors.white}"
  nav-tab:
    backgroundColor: "{colors.surface-stone}"
    textColor: "{colors.ink-secondary}"
    rounded: "{rounded.sm}"
    padding: "8px 14px"
  nav-tab-active:
    backgroundColor: "{colors.ink-primary}"
    textColor: "{colors.surface-ground}"
  tile-button:
    backgroundColor: "{colors.surface-ground}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.sm}"
    padding: "8px 6px"
  tile-button-selected:
    backgroundColor: "{colors.ink-primary}"
    textColor: "{colors.surface-ground}"
  panel-card:
    backgroundColor: "{colors.surface-panel}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.md}"
    padding: "16px 18px"
  channel-item:
    backgroundColor: "{colors.rail-surface}"
    textColor: "{colors.rail-text}"
    rounded: "{rounded.md}"
    padding: "10px 12px"
  channel-item-enabled:
    backgroundColor: "{colors.rail-surface-active}"
    textColor: "{colors.rail-text}"
  field-input:
    backgroundColor: "{colors.surface-ground}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.sm}"
    padding: "8px 10px"
---

# Design System: SurBench Riyaaz Studio

## Overview

**Creative North Star: "The Miraj Acoustic Workshop Ledger"**

SurBench pairs a dark oiled-teak instrument transport dock with a warm, unbleached parchment acoustic ledger. Built for vocalists, instrumentalists, and percussion learners seated at arm's length during daily *riyaaz*, every surface prioritizes mid-phrase glanceability—putting *taal matra* position, live *shruti* pitch deviation, tonic *Sa* Hz, and instrument channel mix into crisp, high-contrast focus without visual glare.

The aesthetic rejects dark-burgundy skeuomorphic wood-grain clones and neon-lit DAW dashboards. Instead, it anchors interactive controls inside tactile espresso tiles on the left rail while keeping raga, taal, tempo, and preset work on calm paper panels bounded by 1px hairline rules and calibrated tabular readouts.

**Key Characteristics:**
- **Dual-Surface Polarity:** Deep oiled-teak transport dock (`#1c1510`) paired with an unbleached parchment workspace (`#f7f3eb`).
- **Flat Ledger Precision:** Zero drop shadows; hierarchy is established solely through tonal stepping, typographic weight, and 1px hairline borders (`#d8cebe`).
- **Calibrated Acoustic Signals:** Burnished brass (`#b45309`) marks primary transport and active states, vermilion (`#b91c1c`) signals *Sam* (beat 1) and recording, and sage green (`#15803d`) locks onto on-pitch intonation.
- **Tabular Glanceability:** Monospace `JetBrains Mono` with `tabular-nums` prevents jitter on live Hz, cents, and BPM readouts.

## Colors

A tactile craft palette anchored by warm wood-and-paper neutrals, punctuated by three strictly functional acoustic signals: burnished brass for transport and focus, vermilion for *Sam* and recording, and sage for on-pitch lock.

### Primary
- **Burnished Brass** (`#b45309`): Primary actions (`Start` transport, `Tap Beats`, `Save`, `Enable Mic` active state), active *matra* highlight, range slider thumbs, and active Harmonium in-raga key borders.
- **Deep Brass Hover** (`#92400e`): Hover state for primary brass buttons and range thumbs on parchment surfaces.
- **Amber Signal** (`#d97706`): Keyboard `:focus-visible` outlines (`2px solid`), dark-rail slider thumbs, enabled channel square indicators, and active mobile instrument chip borders.
- **Soft Amber Wash** (`#fef3c7`): Pressed Harmonium key background highlight.

### Secondary
- **Vermilion Sam Signal** (`#b91c1c`): Playing `Stop` transport button, `Record Session` border/text and active recording fill, beat-1 *Sam* cell active fill, muted/pan-active icon button state, and microphone error text.
- **Soft Vermilion Wash** (`#fee2e2`): Hover wash on the `Record Session` button before recording starts.
- **Sage Pitch Lock** (`#15803d`): On-pitch *swara* readout (`|cents| <= 9`), centered pitch needle line, and VU meter fill bar.
- **Soft Sage Wash** (`#dcfce7`): Auxiliary soft positive feedback surface token paired with sage pitch lock.

### Neutral
- **Oiled Teak Dock** (`#1c1510`): Background of the fixed left instrument rail and komal (sharp/flat) Harmonium key borders.
- **Espresso Tile** (`#241b15`): Resting background of `.master-card` and `.channel-item` cards inside the rail.
- **Espresso Tile Hover** (`#2d221a`): Hover state for icon buttons inside the rail.
- **Warm Teak Active** (`#34271d`): Enabled instrument channel background, `Free Studio` badge fill, and mobile mixer toggle fill.
- **Teak Seam Border** (`#3a2c22`): Hairline structural borders inside the dark instrument rail and `.swarmandal-board`.
- **Warm Ivory Ink** (`#f5efe6`): Primary text inside the oiled-teak rail and komal Harmonium key labels.
- **Muted Sand Ink** (`#cbbba8`): Secondary metadata, channel subtitles, pan labels, and resting icon color on the dark rail.
- **Unbleached Parchment** (`#f7f3eb`): Main document canvas background, resting `.tile-btn` / `.preset-tile` / `.matra-cell` surfaces, and active tab text on dark ink.
- **Chalk Ledger Card** (`#fdfbf7`): Elevated paper surface for `.panel` containers and `.btn-record` resting background.
- **Warm Stone Surface** (`#ede6d8`): Resting `.nav-tab`, `.btn-secondary`, *vibhag*-start `.matra-cell`, and VU track backgrounds.
- **Warm Stone Hover** (`#e4dbc8`): Hover state for `.nav-tab` and `.btn-secondary`.
- **Parchment Hairline Rule** (`#d8cebe`): Primary 1px divider for panels, topbar bottom rule, resting tiles, pitch scale bottom rule, and range tracks.
- **Aged Ledger Border** (`#b6a792`): Stronger 1px border for inputs, selects, secondary buttons, *vibhag*-start cells, and hovered tiles.
- **Lampblack Charcoal** (`#1f1915`): Primary workspace ink, selected `.nav-tab` / `.tile-btn` / `.preset-tile` fill, and top rule of the pitch scale.
- **Walnut Ink** (`#4e4237`): Resting `.nav-tab` text, pitch readout Western note label, major pitch scale ticks, and form sub-labels.
- **Umber Muted Ink** (`#695b4d`): `.panel-meta` cycle/status counters and `-50c` to `+50c` scale labels.
- **Pure White** (`#ffffff`): Text on brass (`#b45309`) and vermilion (`#b91c1c`) active fills, and shuddha Harmonium keys.

### Named Rules
**The Three-Signal Discipline Rule.** Never introduce decorative blues, purples, or neon highlights. Brass (`#b45309`), vermilion (`#b91c1c`), and sage (`#15803d`) are reserved strictly for transport/control focus, *Sam*/recording state, and pitch lock so musicians read system state peripherally without decoding new colors.

**The Teak-and-Parchment Polarity Rule.** Keep instrument mixing and continuous transport anchored in the dark `#1c1510` rail while all analytical configuration, calibration scales, and notation stay on `#f7f3eb` / `#fdfbf7` paper surfaces. Never mix dark rail tiles into general session panels (except physical acoustic boards like the Swarmandal harp).

## Typography

**Display Font:** `Source Sans 3` (self-hosted WOFF2, weights 400–700, fallback `system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`)
**Body Font:** `Source Sans 3`
**Label/Mono Font:** `JetBrains Mono` (self-hosted WOFF2, weights 400–600, fallback `ui-monospace, SFMono-Regular, Menlo, monospace`)

**Character:** Humanist sans-serif clarity paired with crisp tabular monospace instrumentation. Headings stay compact and functional rather than editorial-oversized so the calibration strip and 3-column controls fit cleanly above the fold.

### Hierarchy
- **Display** (`700`, `1.75rem`, `line-height: 1.1`): Live detected *swara* symbol (`.pitch-swara`) in the Calibration Strip.
- **Headline** (`700`, `1.25rem`, `line-height: 1.2`, `letter-spacing: -0.02em`): Studio wordmark (`.brand-title`) and prominent BPM value readouts.
- **Title** (`700`, `0.98rem`, `line-height: 1.3`): Panel headers (`.panel-title`) and active session name (`.master-session-name`).
- **Body** (`400`, `15px`, `line-height: 1.45`): Base document copy, dropdown options, and control descriptions.
- **Label** (`600`, `0.78rem`–`0.9rem`, `line-height: 1.3`): Form labels, `0.9rem` navigation tabs, `0.82rem` panel metadata, and `0.72rem` *matra* numbers.
- **Mono** (`600`, `0.84rem`, `line-height: 1.3`, `font-variant-numeric: tabular-nums`): Applied via `.mono` to Hz, cents, BPM, pan, cycle counts, and `Taal` *matra* indices.

### Named Rules
**The Tabular Numeric Rule.** Every numeric readout that updates during playback or tuning (Hz, cents deviation, BPM, cycle counter, volume percentage, stereo pan) must carry `.mono` (`JetBrains Mono` with `font-variant-numeric: tabular-nums`) so digits never shift horizontally mid-practice.

## Layout

The desktop studio uses a persistent asymmetric two-zone CSS Grid (`.studio-shell`) set to `296px minmax(0, 1fr)` spanning `min-height: 100vh`:
- **Left Oiled-Teak Rail (`.rail`):** Fixed `296px` width, `18px 16px` padding, `12px` vertical stack gap separating the brand header, `.master-card`, and six `.channel-item` strips.
- **Right Parchment Workspace (`.workspace`):** Centered fluid container (`max-width: 1360px`, `padding: 20px 28px 36px`, `18px` vertical section gap) opening with `.topbar` (`padding-bottom: 14px`, `12px` wrap gap), followed by `.calibration-grid` (`minmax(0, 1.35fr) minmax(0, 1fr)`, `16px` gap), and view-specific panels such as `.session-grid` (`repeat(3, minmax(0, 1fr))`, `16px` gap) and `.presets-grid` (`repeat(auto-fit, minmax(230px, 1fr))`, `10px` gap).
- **Responsive Breakpoints:**
  - At `<= 1120px`, `.studio-shell` collapses to `1fr`, `.rail` switches from a right border to a bottom border (`12px 14px` padding), `.mobile-mixer-bar` appears with quick instrument toggle chips and a `Mixer Levels` drawer button, `.channel-list` collapses behind `.is-mobile-open` as an auto-fit grid (`minmax(220px, 1fr)`), and `.calibration-grid`, `.session-grid`, and `.two-col` stack to `1fr`.
  - At `<= 640px`, `.workspace` tightens to `14px 14px 28px` and `.vibhag-grid` locks to `repeat(4, minmax(0, 1fr))`.

## Elevation & Depth

SurBench uses **zero `box-shadow` tokens**. Depth and hierarchy are conveyed entirely through flat tonal stepping and crisp 1px borders:
- On the dark rail (`#1c1510`), cards step one shade lighter to `#241b15` (`.master-card`, `.channel-item`) and `#34271d` (`.channel-item.is-enabled`), bounded by `#3a2c22` seams.
- On the parchment canvas (`#f7f3eb`), work panels lift gently to `#fdfbf7` (`.panel`), while inset controls and inactive tiles step down to `#ede6d8` (`.nav-tab`, `.btn-secondary`) or return to `#f7f3eb` (`.tile-btn`, `.field-input`, `.matra-cell`) bounded by `1px solid #d8cebe` or `#b6a792`.

### Named Rules
**The Flat-Ledger Rule.** Never add drop shadows, ambient blurs, or glassmorphism to panels, buttons, or rail tiles. Separate planes strictly with 1px borders (`--border-hairline` or `--rail-border`) and controlled surface lightness steps.

## Shapes

The form language is utilitarian and instrument-calibrated:
- **Interactive Controls (`--radius-sm: 6px`):** All buttons, navigation tabs, inputs, selects, pitch/tempo tiles, *matra* cells, preset tiles, and mobile chips share a restrained `6px` corner radius.
- **Containers & Cards (`--radius-md: 8px`):** Master transport card, instrument channel strips, workspace `.panel` containers, and the `.swarmandal-board` use `8px` corners.
- **Pill Tracks (`--radius-pill: 999px`):** Range slider tracks (`5px` tall), circular slider thumbs (`15px`), and `.vu-track` meters (`8px` tall) are fully rounded.
- **Specialized Geometry:** `.channel-indicator` uses a crisp `10px × 10px` square with `2px` radius; `.harmonium-key` uses `0 0 6px 6px` flat-top key caps; `.pitch-scale` is an unrounded `34px`-tall horizontal ruler framed by a `1px solid #1f1915` top line and `1px solid #d8cebe` bottom hairline.

## Components

Components are tactile, compact, and keyboard-accessible, pairing 1px structural borders with immediate state color flips and `120ms–150ms` micro-transitions.

### Buttons
- **Shape:** Subtle rounded corners (`6px` radius).
- **Primary (`.btn-primary`, `.btn-transport`):** Burnished brass fill (`#b45309`) with white text (`#ffffff`), `600` weight; `.btn-primary` uses `7px 13px` padding (`0.85rem`), while `.btn-transport` uses `8px 14px` padding (`0.88rem`). Switches to `#b91c1c` when `.btn-transport.is-playing` is active.
- **Hover / Focus:** Background shifts to `#92400e` (`#991b1b` when playing) over `140ms–150ms ease`; global `:focus-visible` draws a `2px solid #d97706` outline with `2px` offset.
- **Secondary (`.btn-secondary`):** Warm stone fill (`#ede6d8`) with `#b6a792` 1px border, `#1f1915` text, `7px 12px` padding (`0.85rem`); darkens to `#e4dbc8` on hover.
- **Record CTA (`.btn-record`):** `#fdfbf7` fill with `1px solid #b91c1c` border and `#b91c1c` text (`8px 14px` padding); fills `#fee2e2` on hover and solid `#b91c1c` with `#ffffff` text when `.is-recording`.

### Navigation
- **Style:** Wrapped horizontal tab bar (`.nav-tabs`, `6px` gap) inside `.topbar` above a `1px solid #d8cebe` divider.
- **Tabs (`.nav-tab`):** `8px 14px` padding, `6px` radius, `0.9rem` `600`-weight `#4e4237` text on `#ede6d8` with `1px solid #d8cebe`. Hover shifts to `#e4dbc8` and `#1f1915`; `.is-active` flips to `#1f1915` fill/border with `#f7f3eb` text.

### Cards / Containers
- **Corner Style:** `8px` radius (`--radius-md`).
- **Background:** `#fdfbf7` (`.panel`) on parchment; `#241b15` (`.master-card`, `.channel-item`) and `#34271d` (`.channel-item.is-enabled`) on the dark rail.
- **Shadow Strategy:** Flat—no shadows (see Elevation & Depth).
- **Border:** `1px solid #d8cebe` on workspace panels; `1px solid #3a2c22` on rail cards (`#7c4a1e` when channel is enabled).
- **Internal Padding:** `16px 18px` on `.panel`, `12px` on `.master-card`, `10px 12px` on `.channel-item`.

### Inputs / Fields
- **Style:** `.field-input` and `.field-select` use `8px 10px` padding, `6px` radius, `1px solid #b6a792`, `#f7f3eb` background, and `0.92rem` `#1f1915` text.
- **Focus:** Inherits `2px solid #d97706` outline (`2px` offset) via `:focus-visible`.
- **Range Sliders:** `5px` pill track (`#d8cebe` on parchment, `#3d2f24` on rail) with a `15px` circular thumb (`#b45309` with `#fdfbf7` 2px ring on parchment; `#d97706` with `#1c1510` 2px ring on rail) that scales to `1.1` on hover.

### Instrument Channel Tile
- **Structure:** Compact mixer card (`.channel-item`) inside `.rail` housing a square `10px` status indicator (`.channel-indicator`, `#4e3d30` off / `#d97706` on), title + subtitle (`0.9rem` / `0.76rem`), two `28px × 28px` `.icon-btn` actions (mute, pan drawer toggle; `#b91c1c` fill when `.is-active`), a volume slider + `.mono` percentage, and an optional expandable `.pan-row`. Muted channels drop to `opacity: 0.65`.

### Calibration Strip (Taal Vibhag & Shruti Pitch Needle)
- **Taal Vibhag Grid:** Responsive `.vibhag-grid` (`repeat(auto-fit, minmax(68px, 1fr))`, `6px` gap) of `.matra-cell` tiles (`8px 6px` padding, `6px` radius). *Vibhag* starts step to `#ede6d8` with `#b6a792` border; beat 1 rests with `#c8645a` border and `#fdf2f0` tint; active playback flips to `#b45309` (or `#b91c1c` on *Sam*) with `#ffffff` text.
- **Pitch Scale:** `34px`-tall `.pitch-scale` bar bounded top by `1px solid #1f1915` and bottom by `1px solid #d8cebe`, containing 11 vertical ticks (`5px` minor `#b6a792`, `9px` major `#4e4237`), `-50c` to `+50c` `.mono` labels, and a `translateX()` `.pitch-needle-line` (`2px` resting, `3px` `#b45309` active, `3px` `#15803d` when `|cents| <= 9`).

## Do's and Don'ts

### Do:
- **Do** use `.mono` (`JetBrains Mono` + `tabular-nums`) on every live or numeric value (Hz, cents, BPM, cycle count, pan, volume %).
- **Do** pair `1px` borders (`#d8cebe`, `#b6a792`, `#3a2c22`) with surface tone shifts instead of drop shadows to separate panels and controls.
- **Do** preserve keyboard `:focus-visible` (`2px solid #d97706` with `2px` offset) and `@media (prefers-reduced-motion: reduce)` support on every interactive element.
- **Do** keep *Sam* and recording states strictly in `#b91c1c` and in-tune pitch lock strictly in `#15803d`.

### Don't:
- **Don't** add `box-shadow`, glowing neon accents, or dark-burgundy/purple skeuomorphic gradients anywhere in the workspace.
- **Don't** place bright `#f7f3eb` or `#fdfbf7` panels inside the left `#1c1510` instrument rail, or dark `#241b15` mixer cards into general session configuration panels.
- **Don't** use variable-width sans-serif digits for live pitch, tempo, or meter readouts.
- **Don't** gate or style any studio feature as locked, "Pro", or disabled behind a paywall badge.
