<div align="center">

<img src="./assets/logo.png" alt="Middle-Earth Atlas Logo" width="144" />

# Middle-Earth Atlas

An interactive Third Age atlas of Tolkien's Middle-earth — explore illustrated realms, follow Fellowship journeys, play branching quests, and command iconic battles.

<p>
  <img src="https://img.shields.io/badge/Bun-1.x-000000?style=flat-square&logo=bun&logoColor=fbf0df" alt="Bun" />
  <img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 7" />
  <img src="https://img.shields.io/badge/Cloudflare_Workers-Static_Assets-F38020?style=flat-square&logo=cloudflareworkers&logoColor=white" alt="Cloudflare Workers" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-4d6b38?style=flat-square" alt="MIT License" /></a>
</p>

<p>
  <strong>Live App:</strong> <a href="https://lotr-atlas.juyoung-m-yoo.workers.dev/">https://lotr-atlas.juyoung-m-yoo.workers.dev/</a>
</p>

<img src="./assets/preview.jpg" alt="Middle-Earth Atlas showing Rohan, Gondor, and Mordor alongside the illustrated Minas Tirith folio across the Second, Third, and Fourth Ages" width="100%" />

</div>

## Features

- 🗺️ **Interactive Map & Atmospheres** — Pan and zoom across Middle-earth with toggleable terrain relief, battle markers, Living Map ambient motion & water ripples, opt-in Web Audio sound effects, and 4 atmospheric sky presets (*Dawnless Day*, *Snows of Caradhras*, *Hornburg Storm*, *Starlight of Lórien*).
- 📖 **Illustrated Lore, Codex & Ages** — Search and filter 31 realms & landmarks, 52 figures, and 12 major battles with expandable fullscreen painted bookplates, **Sunken Númenor & Lineage of Kings** (13 royal milestones and 5 heirlooms bridging Elros and Elendil to Aragorn), plus Second Age (*Last Alliance*) and Fourth Age (*King's Peace*) transition context.
- ⚔️ **War-Table Battles (Free Peoples & Shadow)** — Command all 12 Second and Third Age battles from either side in real time with tactical pause, unit stances, global and targeted abilities, and full force briefings.
- 🧭 **Unified Era & Smaller Timelines** — Scrub 4 synchronized *Era Timelines* (*Rise & Exile of Westernesse*, *The Last Alliance*, *War of the Ring*, and *The King's Peace*) or follow 5 focused *Smaller Timelines* (*Bilbo & Thorin's Company*, *Frodo & Sam*, *The Three Hunters*, *Gandalf*, and *Merry & Pippin*) with distinct kindred markers across Middle-earth.
- 📜 **Choose Your Path** — Play 6 branching Second & Third Age campaigns (*The Ring Goes South*, *The Three Hunters*, *There & Back Again*, *The Nine Ships*, *The Last Alliance*, and *Eye of Barad-dûr*) with 36 canon and alternate endings.
- 📕 **Red Book Stamp Journal** — Collect 12 illustrated Westmarch seals across ages, battles, riddles, Palantíri, skies, and hidden map wonders & combos (`J`).
- 📘 **Elder Days Storybook** — Read 6 illuminated First & Second Age anthology volumes (36 spreads) with cross-linked lore, spread bookmarks, and progress tracking (`K`).
- 🔮 **Lenses, Wonders, Dividers & Riddles** — Switch between *Moon-Letters*, *One Ring* Wraith-World, *Phial of Galadriel* starlight, and *Rings & Realm-Wards*; summon the *Beacons*, *Palantíri*, *Seat of Seeing*, *Oathbreakers*, *Great Horns*, *Dwarven Delvings*, and *Great Eagles*; measure leagues with the *Brass Dividers*; solve 5 riddles & hidden doors; and trigger 48 interactive map easter eggs and 21 cross-feature combos.

## Controls

| Shortcut | Action |
| :--- | :--- |
| **Drag** / **Scroll** / **`+`** **`-`** | Pan and zoom the map |
| **`0`**, **`⌖`**, or **Double-click** | Reset map view |
| **`Space`** / **`←`** **`→`** | Play, pause, or step through *Era* and *Smaller Timelines* |
| **`M`** / **`R`** / **`L`** / **`W`** | Toggle *Moon-Letters*, *One Ring*, *Phial of Galadriel*, or *Rings & Wards* lens |
| **`B`** / **`P`** / **`S`** / **`O`** / **`H`** / **`D`** / **`E`** | Toggle *Beacons*, *Palantíri*, *Seat of Seeing*, *Oathbreakers*, *Horns*, *Delvings*, or *Eagles* |
| **`V`** / **`J`** / **`K`** | Toggle *Brass Dividers*, *Red Book Stamp Journal*, or *Elder Days Storybook* |
| **`1–4`** / **`Q`** / **`Z`** **`X`** **`C`** / **`A`** / **`Space`** | *(Battle)* Use abilities, trigger hero skill, switch stances, select all, or pause |
| **`Esc`** | Close the active modal, drawer, tool, or lens |

## Run Locally

```sh
bun install
bun run dev     # Start local dev server (http://127.0.0.1:3000)
bun run check   # Run lint, typecheck, tests, and production build
bun run deploy  # Deploy to Cloudflare Workers
```

## Disclaimer & License

Unofficial, non-commercial fan project created in tribute to **J.R.R. Tolkien**; not affiliated with or endorsed by **The Tolkien Estate**, **Middle-earth Enterprises**, **HarperCollins**, or **New Line Cinema / Warner Bros.** Names, lore, and quotations remain property of their respective holders.

- **Artwork**: Bookplates and War-Table unit portraits (`src/client/assets/illustrations/`) are original AI-generated fan illustrations; the SVG map and logo (`assets/logo.png`) are hand-authored for this project. Fonts via Google Fonts ([Cinzel](https://fonts.google.com/specimen/Cinzel), [EB Garamond](https://fonts.google.com/specimen/EB+Garamond)).
- **Code**: Licensed under the [MIT License](./LICENSE).
