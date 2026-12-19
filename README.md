<div align="center">

<img src="./assets/logo.png" alt="Middle-Earth Atlas Logo" width="144" />

# Middle-Earth Atlas

An interactive atlas of Tolkien's Middle-earth — explore realms across the Ages, trace iconic journeys, play branching quests, and command real-time battles.

<p>
  <img src="https://img.shields.io/badge/Bun-1.x-000000?style=flat-square&logo=bun&logoColor=fbf0df" alt="Bun" />
  <img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 7" />
  <img src="https://img.shields.io/badge/Cloudflare_Workers-Static_Assets-F38020?style=flat-square&logo=cloudflareworkers&logoColor=white" alt="Cloudflare Workers" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-4d6b38?style=flat-square" alt="MIT License" /></a>
</p>

<p>
  🌐 <strong>Live App:</strong> <a href="https://lotr-atlas.juyoung-m-yoo.workers.dev/">https://lotr-atlas.juyoung-m-yoo.workers.dev/</a>
</p>

<img src="./assets/preview.jpg" alt="Middle-Earth Atlas showing Rohan, Gondor, and Mordor alongside the illustrated Minas Tirith folio across the Second, Third, and Fourth Ages" width="100%" />

</div>

## ✨ Features

- 🗺️ **Interactive Map & Atmospheres** — Pan and zoom across Middle-earth with toggleable terrain relief, Living Map motion, opt-in Web Audio, and 4 sky presets.
- 📖 **Illustrated Codex & Ages** — Browse 31 realms, 52 figures, and 12 battles with painted bookplates, **Sunken Númenor & Lineage of Kings** (13 milestones, 5 heirlooms), and Second-to-Fourth Age context.
- ⚔️ **War-Table Battles** — Command all 12 Second and Third Age battles in real time as either the Free Peoples or Shadow, with tactical pause, unit stances, and hero skills.
- 🧭 **Era & Smaller Timelines** — Scrub 4 synchronized _Era Timelines_ (_Westernesse_ through _The King's Peace_) or follow 5 focused _Smaller Timelines_ with animated kindred markers.
- 📜 **Branching Quests** — Play 6 _Choose Your Path_ campaigns across the Second and Third Ages with 36 canon and alternate endings.
- 📚 **Storybook & Red Book Journal** — Read 6 illuminated Storybook volumes (_Elder Days_ & _Akallabêth_, 36 spreads) and earn 12 Westmarch stamps across ages, battles, riddles, and wonders.
- 🔮 **Lenses, Wonders & Secrets** — Switch between 4 map lenses, trigger 7 Middle-earth wonders, measure leagues with _Brass Dividers_, solve 5 riddles, and uncover 48 easter eggs and 21 combos.

## ⌨️ Controls

| Scope                 | Shortcuts                                                                                                                               |
| :-------------------- | :-------------------------------------------------------------------------------------------------------------------------------------- |
| 🗺️ **Map**            | **Drag** Pan · **Scroll** / **`+`** **`=`** **`-`** Zoom · **`0`** or **Double-click** Reset · **`Esc`** Close active overlay           |
| 🧭 **Timelines**      | **`Space`** Play / pause · **`←`** **`→`** Step milestones                                                                              |
| 🔮 **Lenses**         | **`M`** Moon-Letters · **`R`** One Ring · **`L`** Phial · **`W`** Rings & Wards                                                         |
| 🔥 **Wonders**        | **`B`** Beacons · **`P`** Palantíri · **`S`** Seat of Seeing · **`O`** Oathbreakers · **`H`** Horns · **`D`** Delvings · **`E`** Eagles |
| 🧰 **Panels & Tools** | **`J`** Red Book Journal · **`K`** Storybook (**`←`** **`→`** **`PgUp`** **`PgDn`** **`Home`** **`End`**) · **`V`** Brass Dividers      |
| ⚔️ **War-Table**      | **`1–4`** Abilities · **`Q`** Hero skill · **`Z`** **`X`** **`C`** Stances · **`A`** Select all · **`Space`** Tactical pause            |

## 🚀 Run Locally

```sh
bun install      # Install dependencies
bun run dev      # Start local dev server (http://127.0.0.1:3000)
bun run check    # Run fmt check, lint, typecheck, tests, and production build
bun run deploy   # Build and deploy to Cloudflare Workers
```

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for architecture details and engineering guardrails.

## ⚖️ Disclaimer & License

Unofficial, non-commercial fan tribute to **J.R.R. Tolkien**; not affiliated with or endorsed by **The Tolkien Estate**, **Middle-earth Enterprises**, **HarperCollins**, or **New Line Cinema / Warner Bros.** Names, lore, and quotations belong to their respective owners.

- 💻 **Code**: Licensed under the [MIT License](./LICENSE).
- 🎨 **Artwork & Fonts**: Hand-authored SVG map and logo (`assets/logo.png`), original AI-generated bookplates and unit portraits (`src/client/assets/illustrations/`), and [Cinzel](https://fonts.google.com/specimen/Cinzel) / [EB Garamond](https://fonts.google.com/specimen/EB+Garamond) via Google Fonts.
