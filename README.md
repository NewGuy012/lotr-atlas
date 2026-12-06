<div align="center">

<img src="./assets/logo.png" alt="Middle-earth Third Age Interactive Atlas Logo" width="168" />

# Middle-earth · Third Age Interactive Atlas

**An interactive Red Book cartographic atlas of Tolkien's Third Age — pure SVG geography, painted manuscript bookplates, cross-linked lore, and animated Fellowship journeys.**

<p>
  <img src="https://img.shields.io/badge/Bun-1.x-000000?style=for-the-badge&logo=bun&logoColor=fbf0df" alt="Bun" />
  <img src="https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5.8" />
  <img src="https://img.shields.io/badge/Cloudflare_Workers-Static_Assets-F38020?style=for-the-badge&logo=cloudflareworkers&logoColor=white" alt="Cloudflare Workers" />
  <img src="https://img.shields.io/badge/Cartography-Pure_SVG-8b6914?style=for-the-badge" alt="Pure SVG Cartography" />
  <img src="https://img.shields.io/badge/CSP-Strict_Zero_Inline-8f241d?style=for-the-badge" alt="Strict CSP" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT_(Code)-4d6b38?style=for-the-badge" alt="MIT Code License" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Cities_%26_Strongholds-21-573e29?style=flat-square" alt="21 Cities and Strongholds" />
  <img src="https://img.shields.io/badge/Heroes_%26_Foes-16-3b5670?style=flat-square" alt="16 Heroes and Foes" />
  <img src="https://img.shields.io/badge/Third_Age_Battles-9-8a231c?style=flat-square" alt="9 Third Age Battles" />
  <img src="https://img.shields.io/badge/Guided_Journeys-5-587236?style=flat-square" alt="5 Guided Journeys" />
  <img src="https://img.shields.io/badge/Painted_Bookplates-21-b68627?style=flat-square" alt="21 Painted Bookplates" />
</p>

[Preview](#preview) • [Features](#features) • [Controls](#keyboard-shortcuts--map-controls) • [Quick Start](#quick-start) • [Architecture](#architecture) • [Security & Deploy](#security--deployment) • [Disclaimer & License](#disclaimer-attribution--license)

</div>

---

## Preview

<p align="center">
  <img src="./assets/preview.jpg" alt="Middle-earth Third Age Interactive Atlas featuring the Red Book SVG map and Minas Tirith illuminated detail drawer" width="100%" />
</p>

---

## Features

- **Red Book Pure SVG Cartography** — Hand-crafted pan-and-zoom vector map with aged vellum parchment gradients, paper grain filter, coastal wave ripples, hand-placed mountain ranges, forests, rivers, compass rose, illuminated map cartouche, Mount Doom embers, and twinkling Beacons of Gondor.
- **21 Painted Bookplates & Lightbox** — Classic Tolkien watercolor-and-ink illustrations covering **all 9 Third Age battles**, **6 flagship cities** (*Hobbiton, Rivendell, Khazad-dûm, Edoras, Minas Tirith, Mount Doom*), and **6 iconic figures** (*Frodo, Aragorn, Gandalf, Legolas, Gimli, Sauron*), framed in aged parchment with an accessible click-to-enlarge folio lightbox and lazy on-demand loading.
- **Cross-Linked Illuminated Lore Folio** — Click any pin, battle diamond, or codex entry to open a Red Book detail drawer linking rulers, dates, quotes, landmarks, related battles, characters, and routes — all synced cleanly to shareable URL hashes (`#location/minas-tirith`, `#character/aragorn`, `#battle/battle-pelennor`).
- **Third Age Codex & Live Search** — Instant search across realms, Sindarin names, heroes, battles, and journey chapters, paired with faction filter chips (*The Shire, Eldar, Durin's Folk, Rohan, Gondor, Free Peoples, The Shadow*).
- **Follow the Route Player** — Animated cubic-bezier journey playback with optional smooth camera tracking for *Frodo & Sam*, *The Three Hunters*, *Gandalf*, *Merry & Pippin*, and *Bilbo & Thorin's Company*.

---

## Keyboard Shortcuts & Map Controls

| Input | Action |
| :--- | :--- |
| **Drag / Touch Pan** | Pan smoothly across Middle-earth |
| **Scroll Wheel / Pinch / `+` / `-`** | Zoom centered on cursor or viewport |
| **`0`** or **`⌖` button** | Reset camera to fit the entire atlas |
| **`Space`** | Play or pause active Journey Route playback |
| **`←` / `→`** | Step backward or forward along route waypoints |
| **`Esc`** | Close lightbox → detail folio → route player → codex drawer (stepwise) |

---

## Quick Start

Built exclusively on the **Bun** toolchain with only `react` and `react-dom` as runtime dependencies.

```sh
# 1. Install dependencies
bun install

# 2. Start the Bun HMR dev server (http://localhost:3000)
bun run dev
```

### Available Commands

```sh
bun run dev        # Start Bun dev server with HMR (set PORT=xxxx to override 3000)
bun run typecheck  # Strict TypeScript check (tsc --noEmit)
bun test           # Run lore integrity, camera math, CSP, and SSR UI render tests
bun run build      # Bundle production SPA and hashed assets into ./dist/client
bun run deploy     # Build and deploy to Cloudflare Workers Static Assets
```

---

## Architecture

```text
lotr-maps/
├── assets/                          # README logo & preview screenshot
├── src/
│   ├── dev.ts                       # Bun.serve HMR dev server with shared security headers
│   ├── security.ts                  # Shared strict CSP & HTTP security headers
│   ├── worker/
│   │   └── index.ts                 # Cloudflare Worker entry wrapping Static Assets (GET/HEAD)
│   └── client/
│       ├── index.html               # HTML shell + Cinzel / EB Garamond fonts
│       ├── main.tsx                 # React 19 root mount
│       ├── App.tsx                  # Atlas state, hash sync, route animation loop, hotkeys
│       ├── assets.d.ts              # Static image module declarations for strict TypeScript
│       ├── assets/illustrations/    # 21 optimized Tolkien painterly bookplates (cities/characters/battles)
│       ├── components/
│       │   ├── TopBar.tsx           # Brand header, codex tabs, full-width search, layer toggles
│       │   ├── MiddleEarthMap.tsx   # Pure SVG cartography, pins, battle markers, ambient FX
│       │   ├── CodexDrawer.tsx      # Searchable & faction-filterable lore compendium
│       │   ├── DetailDrawer.tsx     # Illuminated folio drawer, framed bookplate & lightbox modal
│       │   ├── RoutePlayer.tsx      # Guided journey transport & waypoint scrubber
│       │   └── Heraldry.tsx         # Faction crests, location glyphs, compass rose
│       ├── data/
│       │   ├── types.ts             # Domain types (Location, Character, Battle, JourneyRoute, Illustration)
│       │   ├── geography.ts         # SVG landmass, coastline, river, forest, mountain & beacon paths
│       │   ├── lore.ts              # 21 cities, 16 characters, 9 battles, 5 routes & strict hash parser
│       │   └── illustrations.ts     # Typed ES-imported illustration registry
│       ├── hooks/useMapCamera.ts    # Pointer pan/zoom & smooth fly-to camera interpolation
│       ├── lib/                     # Pure camera math & smooth route path interpolation
│       └── styles/theme.css         # Red Book parchment design system (zero CSS frameworks)
├── tests/core.test.ts               # Invariant, illustration, camera, route, security & SSR tests
└── wrangler.json                    # Cloudflare Workers Static Assets configuration
```

---

## Security & Deployment

- **Strict Content Security Policy** ([src/security.ts](src/security.ts)): Production responses enforce `default-src 'self'`, `script-src 'self'`, `style-src 'self' https://fonts.googleapis.com`, `img-src 'self' data:`, `object-src 'none'`, and `frame-ancestors 'none'`.
- **Zero Inline Styles**: Verified automatically in [tests/core.test.ts](tests/core.test.ts) across `App`, `CodexDrawer`, `DetailDrawer`, and `RoutePlayer`.
- **Self-Hosted Bundled Artwork**: All 21 bookplates are bundled and content-hashed by Bun into `./dist/client` and served under `'self'` via Cloudflare Workers Static Assets (`wrangler.json`) with lazy on-demand loading.
- **Strict Deep-Link Validation**: URL hashes are validated strictly against known entity IDs (`parseHashSelection`) and the Worker rejects non-`GET`/`HEAD` requests with `405 Method Not Allowed`.

---

## Disclaimer, Attribution & License

### Unofficial Fan Project Disclaimer
This atlas is an **unofficial, non-commercial fan project** created for educational and entertainment purposes in tribute to the works of **J.R.R. Tolkien**. It is not affiliated with, endorsed by, or sponsored by **The Tolkien Estate**, **Middle-earth Enterprises**, **HarperCollins**, or **New Line Cinema / Warner Bros.**

*The Hobbit*, *The Lord of the Rings*, Middle-earth, and all associated character names, realms, lore, and referenced quotations remain the property of their respective copyright and trademark holders.

### Artwork & Credits
- **Illustrations & Logo**: The heraldic medallion logo (`assets/logo.png`) and all 21 Third Age bookplates (`src/client/assets/illustrations/`) are original AI-generated fan illustrations created specifically for this project. No film stills or third-party commercial illustrations are used.
- **Cartography**: Base Middle-earth map paths, mountain glyphs, forests, rivers, compass rose, and heraldic crests are original hand-authored SVG.
- **Typography**: Uses [Cinzel](https://fonts.google.com/specimen/Cinzel) and [EB Garamond](https://fonts.google.com/specimen/EB+Garamond) via Google Fonts under the SIL Open Font License 1.1.

### Source Code License
The original source code in this repository is licensed under the [MIT License](./LICENSE). This license applies solely to the original software implementation and does not grant any rights to third-party trademarks, literary works, or referenced quotations.

