# Architecture Overview

**Middle-Earth Atlas** (`lotr-maps`) is a zero-backend, offline-capable static web application built with **React 19**, **TypeScript 7**, **Bun**, and **Cloudflare Workers**. All lore, vector cartography, illustrations, branching quests, timeline splines, Web Audio sound synthesis, and tactical RTS battles run locally in the browser under a strict `connect-src 'none'` Content Security Policy.

---

## 1. System & Deployment Architecture

The project uses a thin edge wrapper in front of a prebuilt Single-Page Application (SPA):

```mermaid
flowchart LR
  subgraph Build["Build & Local Dev (Bun)"]
    SRC["src/client/ (React 19 + TS + CSS + 173 JPGs)"]
    DEV["src/dev.ts (Bun.serve HMR on 127.0.0.1:3000)"]
    DIST["dist/client/ (Production static bundle)"]
    SRC --> DEV
    SRC -->|"bun run build"| DIST
  end

  subgraph Edge["Production Edge (Cloudflare Workers)"]
    WRANGLER["wrangler.json (run_worker_first: true)"]
    WORKER["src/worker/index.ts (GET/HEAD + URL <= 2048)"]
    SEC["src/security.ts (Strict CSP & security headers)"]
    ASSETS["env.ASSETS (Static asset binding)"]
    WRANGLER --> WORKER
    WORKER --> ASSETS
    WORKER --> SEC
  end

  subgraph Browser["Client Runtime (No Backend APIs)"]
    SPA["React SPA (ErrorBoundary -> App)"]
    STORE["localStorage (storage.ts, <= 32 KB/key)"]
    AUDIO["Web Audio API (AtlasSoundEngine)"]
    SPA <--> STORE
    SPA --> AUDIO
  end

  DIST --> ASSETS
  SEC -->|"Static bundle + headers"| SPA
```

### Key Takeaways

- **Fail-closed edge shell (`src/worker/index.ts`, `src/security.ts`)**: `wrangler.json` sets `run_worker_first: true` so every HTTP request passes through the Worker before hitting static assets. The Worker rejects non-`GET`/`HEAD` requests (`405`), caps URL length at 2048 chars (`414`), catches asset-fetch errors (`500`), and applies strict security headers (`Content-Security-Policy`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Cross-Origin-Opener-Policy: same-origin`, etc.) to every response.
- **Zero runtime network fetches (`connect-src 'none'`)**: Because CSP blocks all `fetch`/XHR/WebSocket calls, every dataset and illustration (`src/client/assets/illustrations/`) is imported directly by TypeScript modules and bundled into `dist/client/`. Only Google Fonts stylesheets/woff2 files are allowed via `style-src` and `font-src`.

---

## 2. Repository Map & Layer Boundaries

The codebase separates **static world data**, **pure logic/simulation**, **React hooks**, and **UI/rendering components** so domain logic can be unit-tested quickly in `bun test` without a browser DOM:

| Path | Responsibility |
| :--- | :--- |
| `src/worker/index.ts` | Cloudflare Worker entrypoint wrapping `env.ASSETS` with fail-closed validation. |
| `src/security.ts` | Shared `CSP_HEADER`, `SECURITY_HEADERS`, and `applySecurityHeaders()` helper. |
| `src/dev.ts` | Local Bun development server (`127.0.0.1:3000`) with HMR. |
| `src/client/main.tsx` | Client entrypoint mounting `<ErrorBoundary><App /></ErrorBoundary>`. |
| `src/client/App.tsx` | Central state coordinator, keyboard shortcut router, URL hash deep-link loading, and shell layout. |
| `src/client/data/` | Strongly typed static datasets (`types.ts` + lore, ages, Númenor & lineage, geography, topography, timelines, quests, battles, riddles, palantíri, journal, storybook, illustrations). |
| `src/client/lib/` | Pure logic, math, search, label collision layout, timeline splines, RTS battle simulation & Canvas renderer, ambient Canvas renderer, sound synthesizer, and safe storage helpers. |
| `src/client/hooks/` | Stateful browser hooks: camera pan/zoom (`useMapCamera`), resizable panels (`useDrawerWidths`), modal Escape stack (`useModalEscape`), dropdowns (`useDropdownMenu`), and visibility-aware `rAF` (`useVisibleAnimationFrame`). |
| `src/client/components/` | React presentation: top bar, tool docks, map SVG/Canvas layers, drawers, modals, resize handles, and hand-authored SVG heraldry (`Heraldry.tsx`). |
| `src/client/styles/theme.css` | Single global stylesheet defining parchment/lens themes, layout rules, and animations. |
| `tests/core.test.ts` | Bun test suite covering lore integrity, camera/spline math, Worker/CSP headers, SSR UI markup integrity (including zero inline styles), timelines, quests, riddles, storybook, and all 12 tactical RTS battles. |

---

## 3. Application Shell & State Orchestration

`src/client/App.tsx` acts as the single top-level state store—there is no external state library.

```mermaid
flowchart TD
  MAIN["main.tsx"] --> EB["ErrorBoundary"] --> APP["App.tsx (Central State & Keyboard Shortcuts)"]

  APP --> TOP["TopBar (Brand, Search, Layers, Atmosphere, Sound)"]
  TOP --> DOCK["AtlasToolsDock (Lenses, Wonders, Dividers, Riddles)"]

  APP --> STAGE["MiddleEarthMap (1600x1100 Interactive Stage)"]
  STAGE --> TRAY["MapToolTray (Active Tool HUD)"]

  APP --> LAUNCH["Floating Launchers (Lore Codex button, ModesLauncher)"]
  APP --> LEFT["Left Drawer: CodexDrawer (Lore, Ages & Lineage)"]
  APP --> RIGHT["Right Drawers (Mutually Exclusive)"]
  RIGHT --> DETAIL["DetailDrawer (Location / Character / Battle Folio)"]
  RIGHT --> QUEST["QuestDrawer (Branching Campaigns)"]
  RIGHT --> TIME["TimelineBar (Era & Journey Playback)"]

  APP --> MODALS["Modals via ModalDialog + LIFO useModalEscape"]
  MODALS --> BATTLE["BattleModal (Real-Time RTS War Table)"]
  MODALS --> PAL["PalantirModal (Seeing-Stone Visions)"]
  MODALS --> RIDDLE["RiddleModal (5 Doors & Riddles)"]
  MODALS --> REDBOOK["RedBookModal (Stamp Journal)"]
  MODALS --> STORYBOOK["StorybookModal (Elder Days Anthology)"]
  MODALS --> LIGHTBOX["IllustrationLightbox (Fullscreen Bookplates)"]
```

### Layout & Interaction Rules

- **Drawer stacking (`src/client/lib/drawerLayout.ts`)**: On desktop viewports (`>= 980px`), `resolveModesToClose()` lets the left `CodexDrawer` stay open alongside one right-side mode (`DetailDrawer`, `QuestDrawer`, or `TimelineBar`), while switching between right-side modes closes the previous right drawer. On narrower screens, drawers are mutually exclusive bottom sheets.
- **Camera inset compensation**: Opening or resizing drawers adjusts `FocusInsets` passed to `useMapCamera.flyToPoint()` so selected pins and active journeys center cleanly in the unobstructed map area.
- **Modal Escape stack (`src/client/hooks/useModalEscape.ts`)**: Modals and open dropdowns register cleanup handlers on a global LIFO `escapeStack`. Pressing `Escape` dismisses the topmost overlay first; if none are open, `App.tsx` steps down active tools, drawers, wonders, lenses, and atmospheres in priority order.
- **URL hash & storage safety**: Deep links (`#location/<id>`, `#character/<id>`, `#battle/<id>`) are parsed strictly by `parseHashSelection()` in `src/client/data/lore.ts` (cleared on browser page reload). Persistent state—Red Book progress, Storybook progress, solved riddles, quest endings, and drawer/HUD dimensions—goes through `src/client/lib/storage.ts`, which caps payloads at 32 KB and validates IDs on load.

---

## 4. Hybrid Map Rendering & 60 FPS Camera Pipeline

The map combines a **scalable SVG world** (`1600×1100` coordinate system) with a **viewport-sized HTML5 2D Canvas** and **imperative camera transforms** so panning, wheel zooming, and animated fly-tos run smoothly without triggering React re-renders on every frame.

### Layered Stage Stack (`MiddleEarthMap.tsx`)

```mermaid
flowchart TB
  subgraph Stage[".map-stage (Viewport Container)"]
    direction TB
    L3["3. Atmosphere & Vignettes (PaperGrainOverlay, Weather Motes/Storm, Ring Vignette, MapToolTray, Zoom Controls)"]
    L2["2. MapAmbientCanvas (Viewport 2D Canvas: Water Ripples, River Currents, Starfield, Sparks, Pulse Rings)"]
    subgraph L1["1. map-svg -> cameraGroupRef (World Transform: translate + scale)"]
      direction TB
      S6["Cartouche, Compass Rose & Scale Bar"]
      S5["MapWondersLayer & Palantiri Network & RingsOfPowerLayer"]
      S4["Location, Sunken Númenor & Battle Pins, Battle Tactics & Quest Overlay"]
      S3["PhialWorldLayer / WraithWorldLayer & Timeline Trails / Party Tokens"]
      S2["Moon-Letters, Timeline Shadow/Dawn Washes, Beacons & MapEasterEggsLayer"]
      S1["Memoized StaticCartographyLayer (Landmass, Sunken Númenor, Contours, Rivers, Roads, Trees, Peaks)"]
      S6 --> S5 --> S4 --> S3 --> S2 --> S1
    end
    L3 --> L2 --> S6
  end
```

### How 60 FPS Pan & Zoom Works

```mermaid
sequenceDiagram
  participant User as Pointer / Wheel / FlyTo
  participant Cam as useMapCamera.ts
  participant SVG as cameraGroupRef (SVG)
  participant Canvas as MapAmbientCanvas (2D)
  participant React as React State (MiddleEarthMap)

  User->>Cam: Drag / Wheel / Pinch / flyToPoint()
  loop Every animation frame while active
    Cam->>SVG: setAttribute("transform", translate + scale)
    Cam->>Canvas: subscribeCamera(nextCam) -> renderMapAmbientFrame()
  end
  Note over Cam,React: Zero React re-renders during active gesture
  User->>Cam: Pointer up / Wheel settle (120ms) / Animation end
  Cam->>React: setCamera(next)
  React->>React: Recompute pinScale & resolveMapLabelLayout()
```

- **Collision-free map labels (`src/client/lib/mapLabels.ts`)**: When camera state settles (or overlays change), `resolveMapLabelLayout()` computes an inverse-zoom `pinScale` and greedily places labels in priority order (selected items, quests, timeline parties, cities, battles, wonders) using axis-aligned bounding-box checks so overlapping labels automatically relocate or yield.
- **Resource-friendly animation (`MapAmbientCanvas.tsx`, `useVisibleAnimationFrame.ts`)**: Continuous `requestAnimationFrame` loops automatically pause when `document.hidden` is true or `prefers-reduced-motion: reduce` is enabled.

---

## 5. Core Interactive Subsystems

### 1. Unified Timeline Engine (`src/client/lib/timeline.ts`, `route.ts`, `data/timeline.ts`)
- Drives **4 Era Timelines** (*Rise & Exile of Westernesse*, *The Last Alliance*, *War of the Ring*, *The King's Peace*) and **5 Smaller Timelines** (*Bilbo & Thorin's Company*, *Frodo & Sam*, *The Three Hunters*, *Gandalf*, *Merry & Pippin*) through a single evaluator: `evaluateTimelineSnapshot(day, eraId)`.
- Party trajectories use Catmull-Rom-derived cubic Bézier splines (`segmentControlPoints`, `evalCubic`, `sliceCubicTo`), adaptive narrative speed curves (`playbackBands`), battle flare windows, and era-wide shadow/dawn lighting waves.

### 2. Tactical RTS War-Table (`BattleModal.tsx`, `battleSim.ts`, `battleTerrain.ts`, `battleRenderer.ts`, `battleBiomeRenderer.ts`)
- All **12 battles** are playable in real time from either the **Free Peoples** or **Shadow** side inside a `960×560` painterly 2.5D diorama arena (`battleBiomeRenderer.ts`) featuring 7 lighting modes, bespoke landmarks, 4 unit archetypes, 15 specialized traits, elevated ramparts & collapsible bridges, flanking & Hero/Dread auras, `[Q]` hero active skills (including *Shatter Bridge!* at Khazad-dûm), bespoke `[1]`–`[4]` command kits, multi-beat escalations, and `defend` / `assault` / `survive` objectives.
- **Decoupled simulation loop**: Mutable `BattleState` lives in `simRef` inside `BattleModal.tsx`. Each `requestAnimationFrame` steps `stepBattleState()` and draws both the main arena canvas (`renderBattleCanvas`) and the interactive minimap (`renderBattleMinimap` in `BattlePalantirHud.tsx`), while React HUD snapshots (`extractBattleHud`) sync on user commands, phase transitions, or every ~100 ms during active play.

### 3. Branching Quests (`src/client/data/quest.ts`, `data/quests/*.ts`)
- **6 campaigns** (including *The Nine Ships*) with **36 canon & alternate endings**.
- Choices mutate clamped `Hope`, `Stealth`, and `Shadow` meters (`0–100`) and unlock/check `QuestFlag`s via the pure `resolveQuestChoice()` function, while maintaining an undoable history stack for rewinding decisions.

### 4. Lenses, Wonders, Combos & Red Book (`mapWonders.ts`, `mapCombos.ts`, `riddles.ts`, `journal.ts`)
- **4 special lenses** (*Moon-Letters*, *One Ring* Wraith-World with Nazgûl pursuit, *Phial of Galadriel* lantern sweep, *Rings & Realm-Wards*) plus default *Parchment*.
- **7 Map Wonders** (*Beacons of Gondor*, *Palantíri*, *Seat of Seeing*, *Oathbreakers*, *Great Horns*, *Dwarven Delvings*, *Great Eagles*), *Brass Dividers* distance measurement, **5 Riddles & Hidden Doors**, **48 Easter eggs**, and **21 cross-feature combos**.
- Progress feeds into `RedBookProgress` and `evaluateRedBookStamps()` to award **12 Westmarch seals** and progression ranks.

### 5. Elder Days Storybook & Númenor Integration (`storybook.ts`, `numenor.ts`)
- **6 illuminated volumes (36 spreads)** spanning the First & Second Ages (`StorybookModal.tsx`), with cross-linked lore chips and spread-progress tracking via `src/client/lib/storybook.ts`.
- **Sunken Númenor & Lineage of Kings** are integrated directly into the native drawers and map: `5` clickable Star-Isle landmarks (`MiddleEarthMap.tsx` + `DetailDrawer.tsx`) and `13` Royal Lineage milestones + `5` heirlooms (`CodexDrawer.tsx`).

---

## 6. Engineering Guardrails & Development Workflow

Before making changes, keep these repo invariants in mind (enforced by `AGENTS.md` and `tests/core.test.ts`):

1. **No inline `style` attributes in JSX**: Production CSP omits `'unsafe-inline'`. Put styling in `src/client/styles/theme.css`. Dynamic drag dimensions (drawer widths in `useDrawerWidths.ts`, battle HUD height in `BattlePalantirHud.tsx`) update CSS custom properties (`--left-drawer-width`, `--right-drawer-width`, `--battle-hud-height`) via DOM refs instead of JSX `style` props.
2. **No external network dependencies**: `connect-src 'none'` is enforced at the edge. Keep assets bundled and sound procedural (`AtlasSoundEngine`).
3. **Prototype-safe lookups & strict input bounds**: Use `Map` or `Object.hasOwn()` for dynamic keyed records, validate URL hashes via `parseHashSelection()`, and persist via `src/client/lib/storage.ts`.
4. **Reuse shared UI & accessibility primitives**: Use `ModalDialog`, `DrawerPicker`, `PanelResizeHandle`, `IllustrationLightbox`, `useModalEscape`, `useDropdownMenu`, `useVisibleAnimationFrame`, and `createSvgTriggerProps` rather than reimplementing dialogs, menus, lightboxes, or SVG triggers.

### Common Commands

```sh
bun install      # Install dependencies
bun run dev      # Start local HMR dev server at http://127.0.0.1:3000
bun run check    # Run lint (0 warnings), typecheck, bun test, and production build
bun run deploy   # Build dist/client and deploy via Wrangler
```
