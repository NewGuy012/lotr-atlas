# Architecture Overview

**Middle-Earth Atlas** (`lotr-atlas`) is an offline-capable, zero-backend web app built with **React 19**, **TypeScript 7**, **Bun**, and **Cloudflare Workers**. All lore, vector cartography, bundled illustrations, procedural Web Audio, and real-time battles run locally in the browser under a strict `connect-src 'none'` Content Security Policy.

## 1. System & Deployment

The app deploys as a static Single-Page Application (SPA) behind a thin, fail-closed Cloudflare Worker:

```mermaid
flowchart LR
  SRC["src/client/ (React, TS, CSS, Assets)"] -->|"bun run dev"| DEV["src/dev.ts (Local HMR :3000)"]
  SRC -->|"bun run build"| DIST["dist/client/ (Static Bundle)"]
  DIST --> ASSETS["env.ASSETS"]
  ASSETS --> WORKER["src/worker/index.ts (GET/HEAD, URL <= 2048)"]
  SEC["src/security.ts (Strict CSP & Headers)"] --> WORKER
  WORKER --> SPA["Browser SPA (App + localStorage + Web Audio)"]
```

- **Zero-cost static edge (`wrangler.json`, `scripts/generate-headers.ts`, `src/security.ts`)**: `wrangler.json` serves `dist/client/` directly from Cloudflare Workers Static Assets (`run_worker_first` unset/false) so all static assets, split JS/CSS chunks, illustrations, and SPA routes incur **0 Worker invocations** on the Cloudflare Free tier. `bun run build` emits `dist/client/_headers` directly from `src/security.ts`, enforcing strict CSP and security headers on `/*` and `Cache-Control: public, max-age=31536000, immutable` on `/assets/*` (2 rules total). `src/worker/index.ts` remains as the fail-closed fallback (GET/HEAD `405`, URL <= 2048 `414`, asset errors `500`, and matching cache/security headers).
- **Zero runtime network calls (`connect-src 'none'`)**: Production CSP blocks all `fetch`, XHR, and WebSocket requests (allowing only Google Fonts via `style-src` and `font-src`). All datasets and illustrations (`src/client/assets/illustrations/`) are imported in TypeScript and emitted as fingerprinted files under `dist/client/assets/` using `bun build --splitting`.
- **Dev CSP parity (`src/dev.ts`)**: Local HMR attaches non-CSP security headers plus `Content-Security-Policy-Report-Only`.

## 2. Codebase Layers

Static data and pure simulation logic stay decoupled from React components so `bun test` can verify lore, math, CSP headers, SSR markup, and battle simulations without a browser DOM:

| Path                          | Responsibility                                                                                                                                                                                                                                                |
| :---------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/worker/index.ts`         | Cloudflare Worker entrypoint wrapping `env.ASSETS` with request validation.                                                                                                                                                                                   |
| `src/security.ts`             | `CSP_HEADER`, `SECURITY_HEADERS`, `applySecurityHeaders()`, and `renderCloudflareHeadersFile()`.                                                                                                                                                              |
| `scripts/generate-headers.ts` | Build-time generator emitting `dist/client/_headers` from `src/security.ts` for free-tier edge headers.                                                                                                                                                       |
| `src/dev.ts`                  | Local Bun dev server (`127.0.0.1:3000`) with HMR and Report-Only CSP headers.                                                                                                                                                                                 |
| `src/client/main.tsx`         | Client entrypoint mounting `<ErrorBoundary><App /></ErrorBoundary>`.                                                                                                                                                                                          |
| `src/client/App.tsx`          | Top-level state store, lazy modal boundaries (`React.lazy` + `Suspense`), keyboard shortcuts, deep links, and shell layout.                                                                                                                                   |
| `src/client/data/`            | Pure static datasets plus thin manifests (`battleCatalog.ts`, `questManifest.ts`, `storybookManifest.ts`), `mapCombos.ts`, and pre-indexed relations in `lore.ts`.                                                                                            |
| `src/client/lib/`             | Pure logic: math, camera, hash validation, search, label layout, timeline splines, battle engine/renderers, ambient Canvas, Web Audio, quest/riddle/palantír evaluators, and safe storage.                                                                    |
| `src/client/hooks/`           | Stateful browser hooks: camera (`useMapCamera`), fixed-timestep battle loop (`useBattleLoop`), resizable panels (`useDrawerWidths`), Escape stack (`useModalEscape`), dropdowns (`useDropdownMenu`), and visibility-aware `rAF` (`useVisibleAnimationFrame`). |
| `src/client/components/`      | UI shell, memoized map SVG/Canvas layers, drawers, modals (with `ModalDialog` Tab focus trap), and SVG heraldry (`Heraldry.tsx`).                                                                                                                             |
| `src/client/styles/`          | `theme.css` `@import` manifest bundling 11 strict-cascade-ordered CSS partials (`tokens.css` → `responsive.css`) into one minified asset.                                                                                                                     |
| `tests/`                      | `tests/core.test.ts` plus `tests/regressions.test.ts` covering canon symmetry, manifest sync, free-tier `_headers`, fixed-timestep DoT invariance, AI hero skills, focus trap, ranking, and bookmarks.                                                        |

## 3. UI Shell & State Flow

`src/client/App.tsx` serves as the single central state coordinator without an external state library.

- **Responsive drawer stacking (`src/client/lib/drawerLayout.ts`)**: On desktop (`>= 980px`), `resolveModesToClose()` lets the left `CodexDrawer` stay open alongside one right-side panel (`DetailDrawer`, `QuestDrawer`, or `TimelineBar`), closing any previous right panel. On narrower viewports, drawers behave as mutually exclusive sheets.
- **Camera inset compensation**: Opening or resizing drawers passes `FocusInsets` to `useMapCamera.flyToPoint()` so selected pins and active routes center inside the unobstructed map area.
- **LIFO Escape stack (`src/client/hooks/useModalEscape.ts`)**: Open modals (`BattleModal`, `PalantirModal`, `RiddleModal`, `RedBookModal`, `StorybookModal`, `IllustrationLightbox`) and dropdowns push handlers onto a global `escapeStack`. Pressing `Escape` dismisses the topmost overlay first; when none are open, `App.tsx` clears active tools, drawers, wonders, lenses, and atmospheres in priority order.
- **Deep links & bounded storage**: Hash URLs (`#location/<id>`, `#character/<id>`, `#battle/<id>`) are validated by `parseHashSelection()` (`src/client/data/lore.ts`). Persistent progress and panel sizes go through `src/client/lib/storage.ts`, which caps payloads at 32 KB per key and sanitizes stored IDs on load.

## 4. Map Rendering & 60 FPS Camera

`MiddleEarthMap.tsx` layers three planes inside `.map-stage`:

1. **SVG World (`1600×1100`)**: `StaticCartographyLayer` (memoized landmass, sunken Númenor, contours, rivers, roads), interactive overlays (lenses, wonders, timelines, quests, easter eggs), and map pins inside a single `<g>` (`cameraGroupRef`).
2. **Ambient 2D Canvas (`MapAmbientCanvas.tsx`)**: Viewport-sized `<canvas>` rendering water ripples, river currents, starfields, sparks, and pulse rings via `renderMapAmbientFrame()`.
3. **Atmosphere & HUD**: Paper grain, weather overlays, `MapToolTray`, and zoom controls.

### Imperative Pan & Zoom

Active gestures update the SVG transform and ambient Canvas directly, keeping React idle until motion settles:

```mermaid
sequenceDiagram
  participant Input as Pointer / Wheel / FlyTo
  participant Cam as useMapCamera
  participant DOM as SVG cameraGroupRef + Ambient Canvas
  participant React as MiddleEarthMap State

  Input->>Cam: Drag, wheel, pinch, or flyToPoint()
  loop Each frame while active
    Cam->>DOM: Update SVG transform and redraw ambient frame
  end
  Input->>Cam: Pointer up, wheel settle (120 ms), or animation end
  Cam->>React: Commit camera state
  React->>React: Recompute pinScale and resolveMapLabelLayout()
```

- **Collision-free labels (`src/client/lib/mapLabels.ts`)**: After camera state settles or overlays change, `resolveMapLabelLayout()` computes an inverse-zoom `pinScale` and greedily places labels by priority using bounding-box collision checks.
- **Power-conscious animation (`useVisibleAnimationFrame.ts`)**: Frame loops pause automatically when `document.hidden` is true or `prefers-reduced-motion: reduce` is enabled.

## 5. Core Interactive Subsystems

| Subsystem                     | Key Files                                                                                               | Design                                                                                                                                                                                                                                |
| :---------------------------- | :------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Timelines**                 | `data/timeline.ts`, `lib/timeline.ts`, `lib/route.ts`                                                   | Evaluates Era and Smaller timelines through `evaluateTimelineSnapshot()`, interpolating party paths via Catmull-Rom-derived cubic Bézier splines and adaptive speed curves.                                                           |
| **Tactical RTS Battles**      | `components/BattleModal.tsx`, `lib/battleSim.ts`, `lib/battleRenderer.ts`, `lib/battleBiomeRenderer.ts` | Runs real-time battles (Free Peoples or Shadow) on a `960×560` 2.5D Canvas. Mutable `BattleState` updates in `simRef` each frame while React HUD snapshots (`extractBattleHud`) sync on commands, phase transitions, or every 100 ms. |
| **Branching Quests**          | `data/quest.ts`, `data/quests/*.ts`, `components/QuestDrawer.tsx`                                       | Evaluates choices via `resolveQuestChoice()`, mutating `Hope`/`Stealth`/`Shadow` meters (`0–100`), tracking `QuestFlag`s, and keeping an undoable history stack.                                                                      |
| **Lenses, Wonders & Journal** | `data/mapWonders.ts`, `lib/mapCombos.ts`, `data/riddles.ts`, `lib/journal.ts`                           | Coordinates special lenses, map wonders, Brass Dividers, hidden doors/riddles, easter eggs, cross-feature combos, and `evaluateRedBookStamps()` progression.                                                                          |
| **Storybook & Númenor**       | `data/storybook.ts`, `lib/storybook.ts`, `data/numenor.ts`                                              | Powers the Elder Days & _Akallabêth_ anthology (`StorybookModal`), clickable Sunken Númenor landmarks (`MiddleEarthMap`, `DetailDrawer`), and Royal Lineage / heirloom entries in `CodexDrawer`.                                      |

## 6. Guardrails & Commands

Keep these invariants intact (enforced by `AGENTS.md` and `tests/core.test.ts`):

1. **No inline `style` attributes in JSX**: Production CSP omits `'unsafe-inline'`. Put styles in `src/client/styles/theme.css`; update dynamic sizes (`--left-drawer-width`, `--right-drawer-width`, `--battle-hud-height`) via CSS custom properties on DOM refs.
2. **No external network dependencies**: `connect-src 'none'` is enforced at the edge. Keep assets bundled and sound procedural (`AtlasSoundEngine`).
3. **Safe lookups & bounded inputs**: Guard dynamic keyed records with `Object.hasOwn()` (or use `Map`), validate hashes with `parseHashSelection()`, and persist via `src/client/lib/storage.ts`.
4. **Reuse shared UI primitives**: Use `ModalDialog`, `DrawerPicker`, `PanelResizeHandle`, `IllustrationLightbox`, `useModalEscape`, `useDropdownMenu`, `useVisibleAnimationFrame`, and `createSvgTriggerProps`.

```sh
bun install      # Install dependencies
bun run dev      # Start local HMR dev server (http://127.0.0.1:3000)
bun run check    # Run fmt check, lint (0 warnings), typecheck, bun test, and production build
bun run deploy   # Build dist/client and deploy via Wrangler
```
