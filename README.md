<div align="center">

<img src="./assets/logo.png" alt="Middle-earth Third Age Interactive Atlas Logo" width="144" />

# Middle-earth · Third Age Interactive Atlas

An interactive Red Book cartographic atlas of Tolkien's Third Age — pure SVG geography, painted bookplates, cross-linked lore, and animated Fellowship journeys.

<p>
  <img src="https://img.shields.io/badge/Bun-1.x-000000?style=flat-square&logo=bun&logoColor=fbf0df" alt="Bun" />
  <img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5.8" />
  <img src="https://img.shields.io/badge/Cloudflare_Workers-Static_Assets-F38020?style=flat-square&logo=cloudflareworkers&logoColor=white" alt="Cloudflare Workers" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-4d6b38?style=flat-square" alt="MIT License" /></a>
</p>

<p>
  <strong>Live App:</strong> <a href="https://lotr-maps.juyoung-m-yoo.workers.dev/">https://lotr-maps.juyoung-m-yoo.workers.dev/</a>
</p>

<img src="./assets/preview.jpg" alt="Middle-earth Third Age Interactive Atlas showing the Red Book SVG map and Minas Tirith detail drawer" width="100%" />

</div>

## Features

- **Pure SVG Cartography** — Pan-and-zoom map with biome washes, terrain contours, roads, beacons, and Mount Doom embers.
- **Cross-Linked Lore & 21 Bookplates** — Folios for 21 cities, 16 figures, and 9 Third Age battles with lightbox plates and URL deep links (`#location/minas-tirith`).
- **Animated Battle Tactics Overlays** — Multi-phase tactical maneuver diagrams (flanking wedges, siege encirclements, river fleets, dawn charges) for all 9 Third Age battles via **Replay Battle Plan**.
- **War-Table Tactical RTS (All 9 Battles)** — Real-time-with-pause tactical command across all 9 Third Age battles (`Azanulbizar`, `Five Armies`, `Weathertop`, `Amon Hen`, `Helm's Deep`, `Isengard`, `Osgiliath`, `Pelennor Fields`, and `Morannon`) with Defend, Assault, and Survive objectives, 4 counter-matrix unit archetypes, tactical stances (`Aggressive` / `Battle` / `Hold Ground`), global & targeted abilities (`Horn` / `Shield Wall` / `Heal Ring` / `Arrow Volley`), a Palantír minimap HUD with unit portraits, and Phase 2 reinforcements (`Command Battle` from any battle folio or the TopBar **Battle** switcher).
- **Codex & Live Search** — Instant search and faction filtering across realms, Sindarin names, heroes, battles, and routes.
- **Follow the Route** — Smooth animated playback with camera tracking for 6 Middle-earth journeys (including King Elessar's Peace & the Fourth Age aftermath).
- **Synchronized War of the Ring Timeline** — Multi-party simultaneous playback (`Sep 3018` → `Mar 3019`) with adaptive pacing, battle shockwaves, Dawnless Day shadow wash, Golden Dawn finale, and Eagle rescue flight.
- **Multi-Campaign Choose Your Path** — Branching adventures for both *The Ring Goes South (3018)* and *There & Back Again (2941)* with Hope/Courage, Stealth/Burglary, and Shadow/Wrath meters, clickable map choice beacons, and 12 canon & "What If?" endings.
- **Interactive Palantíri Network** — Toggleable Seeing-stones overlay (`P`) linking all 7 canonical stones with crystal orb visions, cross-stone peering, and a Lidless Eye encounter twist.
- **Moon-Letters & One Ring Lenses** — Night vellum mode revealing hidden passes (`M`) and Wraith-World mode featuring Nazgûl sightings and a cursor-tracking Eye of Sauron (`R`).
- **Interactive Beacons, Riddles & Living Map Secrets** — Light the 7 Beacons of Gondor (`B`), solve the Doors of Durin & Riddles in the Dark, sail a White Ship from Grey Havens, stir Mount Doom, puff Bag End smoke rings, summon Great Eagles, spin the Compass Rose, trigger Minas Morgul's corpselight beam, scatter Lothlórien mallorn leaves, flood Isengard's sluices, or vent dragon smoke from Erebor.

## Controls

| Input | Action |
| :--- | :--- |
| **Drag** / **Scroll** / **`+`** **`-`** | Pan and zoom the atlas |
| **`0`** or **`⌖`** | Reset camera to fit Middle-earth |
| **`Space`** / **`←`** **`→`** | Play, pause, or step through active journey routes or War Timeline |
| **`M`** / **`R`** / **`B`** / **`P`** | Toggle Moon-Letters, One Ring Wraith-World, Light the Beacons, or Palantíri Network |
| **`1`** **`2`** / **`3`** **`4`** / **`Z`** **`X`** **`C`** / **`A`** / **`Space`** *(War Table)* | Trigger global (`1`/`2`) or targeted (`3`/`4`) abilities, set stances (`Z`/`X`/`C`), select all companies, or toggle pause |
| **`Esc`** | Close active modal → lightbox → battle tactics → detail / quest → timeline / route → codex → active lens |

## Quick Start

The live app is hosted on Cloudflare Workers at **[https://lotr-maps.juyoung-m-yoo.workers.dev/](https://lotr-maps.juyoung-m-yoo.workers.dev/)**. To run or deploy locally:

```sh
bun install
bun run dev        # Dev server with HMR (http://localhost:3000)
bun lint           # Type-aware lint check (zero warnings)
bun run typecheck  # Strict TypeScript check
bun test           # Lore, camera, route, CSP & SSR tests
bun run build      # Bundle production SPA -> ./dist/client
bun run check      # Run lint, typecheck, tests, and production build
bun run deploy     # Deploy to Cloudflare Workers Static Assets
```

## Disclaimer & License

Unofficial, non-commercial fan project created in tribute to **J.R.R. Tolkien**; not affiliated with or endorsed by **The Tolkien Estate**, **Middle-earth Enterprises**, **HarperCollins**, or **New Line Cinema / Warner Bros.** Names, lore, and quotations remain property of their respective holders.

- **Artwork**: The 21 bookplates and 33 War-Table unit portraits (`src/client/assets/illustrations/`) are original AI-generated fan illustrations; the SVG cartography and emblem (`assets/logo.png`) are hand-authored for this project. Fonts via Google Fonts ([Cinzel](https://fonts.google.com/specimen/Cinzel), [EB Garamond](https://fonts.google.com/specimen/EB+Garamond)).
- **Code**: Original source code is licensed under the [MIT License](./LICENSE).
