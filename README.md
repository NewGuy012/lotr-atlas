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

- 🗺️ **Interactive Map & Atmospheres** — Pan and zoom across Middle-earth with toggleable terrain relief, battle markers, Living Map ambient motion & water ripples, animated Beacons of Gondor, and 4 atmospheric sky presets (*Dawnless Day*, *Snows of Caradhras*, *Hornburg Storm*, *Starlight of Lórien*).
- 📖 **Illustrated Lore, Codex & Ages** — Search and filter 22 realms & landmarks (including **The Argonath / Nen Hithoel**), 16 figures, and 10 major battles with expandable fullscreen painted bookplates plus Second Age (*Last Alliance*) and Fourth Age (*King's Peace*) transition context.
- ⚔️ **War-Table Battles (Free Peoples & Shadow)** — Command all 10 Second and Third Age battles from either side in real time with tactical pause, unit stances, global and targeted abilities, and full force briefings.
- 🧭 **Unified Era Timelines & Journeys** — Follow 7 classic routes or scrub 3 synchronized era timelines (*The Last Alliance*, *War of the Ring*, and *The King's Peace*) with distinct kindred markers across Middle-earth.
- 📜 **Choose Your Path** — Play two branching campaigns (*The Ring Goes South* and *There & Back Again*) with 12 canon and alternate endings.
- 📕 **Red Book Stamp Journal** — Collect 12 illustrated Westmarch seals across ages, battles, riddles, Palantíri, skies, and hidden map wonders & combos (`J`).
- 🔮 **Lenses, Wonders, Dividers & Riddles** — Switch between *Moon-Letters*, *One Ring* Wraith-World, *Phial of Galadriel* starlight, and *Rings & Realm-Wards*; summon the *Beacons*, *Palantíri*, *Seat of Seeing*, *Oathbreakers*, *Great Horns*, *Dwarven Delvings*, and *Great Eagles*; measure leagues with the *Brass Dividers*; solve 5 riddles & hidden doors; and trigger 25 interactive map easter eggs and 12 cross-feature combos.

## Screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./assets/screenshot-battle.jpg" alt="War-Table Battle of the Last Alliance commanded from The Shadow side with Sauron, Durin's Folk, unit cards, Palantír minimap, stances, and abilities" width="100%" />
      <br />
      <sub><strong>War-Table Battles (Free Peoples &amp; Shadow)</strong> — Live Second Age clash at Dagorlad commanding The Shadow with tactical pause, unit cards, stances, and abilities.</sub>
    </td>
    <td width="50%" align="center">
      <img src="./assets/screenshot-timeline.jpg" alt="Unified Chronicle Timeline showing War of the Ring on March 3, T.A. 3019 with distinct kindred markers across Rohan, Isengard, and Mordor" width="100%" />
      <br />
      <sub><strong>Unified Chronicle Timelines</strong> — Synchronized Second to Fourth Age playback with distinct Hobbit, Men, Wizard, Elf, Dwarf, and Shadow markers.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./assets/screenshot-quest.jpg" alt="Choose Your Path interactive quest beneath the Doors of Durin in Moria with Hope, Stealth, and Shadow's Gaze meters" width="100%" />
      <br />
      <sub><strong>Choose Your Path</strong> — Branching Third Age campaigns with live fate meters, map trail overlays, and 12 unlockable endings.</sub>
    </td>
    <td width="50%" align="center">
      <img src="./assets/screenshot-journal.jpg" alt="Red Book of Westmarch Collector's Stamp Journal showing 6 of 12 Westmarch seals stamped across illustrated chapters" width="100%" />
      <br />
      <sub><strong>Red Book Stamp Journal</strong> — Illustrated Westmarch collection tracking 12 seals across ages, battles, quests, riddles, Palantíri, and wonders.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./assets/screenshot-moon-beacons.jpg" alt="Moon-Letters night mode revealing silver hidden inscriptions alongside the lit Beacons of Gondor and the 7 Palantíri network" width="100%" />
      <br />
      <sub><strong>Moon-Letters, Beacons &amp; Palantíri</strong> — Night-vellum mode uncovering hidden silver runes alongside the 7 lit Beacons of Gondor and Palantíri network.</sub>
    </td>
    <td width="50%" align="center">
      <img src="./assets/screenshot-one-ring.jpg" alt="One Ring Wraith-World mode revealing Nazgûl patrols, the Eye of Sauron at Barad-dûr, and the 7 Seeing-stones" width="100%" />
      <br />
      <sub><strong>One Ring Wraith-World</strong> — Enter the Unseen realm with patrolling Ringwraiths, the cursor-tracking Eye of Sauron, and the 7 Seeing-stones.</sub>
    </td>
  </tr>
</table>

## Controls

| Shortcut | Action |
| :--- | :--- |
| **Drag** / **Scroll** / **`+`** **`-`** | Pan and zoom the map |
| **`0`**, **`⌖`**, or **Double-click** | Reset map view |
| **`Space`** / **`←`** **`→`** | Play, pause, or step through routes and Chronicle Timelines |
| **`M`** / **`R`** / **`L`** / **`W`** | Toggle *Moon-Letters*, *One Ring*, *Phial of Galadriel*, or *Rings & Wards* lens |
| **`B`** / **`P`** / **`S`** / **`O`** / **`H`** / **`D`** / **`E`** | Toggle *Beacons*, *Palantíri*, *Seat of Seeing*, *Oathbreakers*, *Horns*, *Delvings*, or *Eagles* |
| **`V`** / **`J`** | Toggle *Brass Dividers* measurement tool or *Red Book Stamp Journal* |
| **`1–4`** / **`Z`** **`X`** **`C`** / **`A`** / **`Space`** | *(Battle)* Use abilities, switch stances, select all, or pause |
| **`Esc`** | Close the active modal, drawer, or lens |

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
