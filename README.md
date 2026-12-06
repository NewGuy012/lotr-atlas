# Middle-earth · Third Age Interactive Atlas

Interactive Lord of the Rings (Third Age) cartographic atlas built exclusively with the **Bun** toolchain, React, TypeScript, and pure SVG cartography — deployable via Cloudflare Workers Static Assets (`wrangler.json`).

## Features
- **Tolkien-themed Red Book Cartography**: Pan/zoom pure SVG map with aged vellum parchment, coastal ripples, mountain ranges, forests, rivers, compass rose, Mount Doom embers, and the Beacons of Gondor.
- **21 Key Cities & Strongholds**: Clickable pins opening illuminated manuscript detail drawers with cross-linked lore.
- **Third Age Codex**: Search and filter across **Cities**, **Characters**, **Battles**, and **Routes**.
- **Follow the Route**: Animated guided journey player for *Frodo & Sam*, *The Three Hunters*, *Gandalf*, *Merry & Pippin*, and *Bilbo & Thorin's Company* with smooth camera tracking.

## Commands
```sh
bun install        # Install minimal dependencies (react, react-dom)
bun run dev        # Start Bun HMR dev server (http://localhost:3000)
bun run typecheck  # Strict TypeScript check
bun test           # Run invariant and UI render test suite
bun run build      # Bundle production SPA into ./dist/client
```
