import { useState } from "react";
import type { MapLens, RiddlePuzzleId } from "../data/types.ts";
import {
  BeaconFlameIcon,
  DurinRuneIcon,
  MoonCrescentIcon,
  OneRingIcon,
  PalantirOrbIcon,
} from "./Heraldry.tsx";

interface AtlasToolsDockProps {
  lens: MapLens;
  beaconsLighting: boolean;
  showPalantiri?: boolean;
  solvedRiddles: ReadonlySet<RiddlePuzzleId>;
  onToggleLens: (target: "moon" | "ring") => void;
  onTriggerBeacons: () => void;
  onTogglePalantiri?: () => void;
  onOpenRiddle: (id: RiddlePuzzleId) => void;
}

export function AtlasToolsDock({
  lens,
  beaconsLighting,
  showPalantiri = false,
  solvedRiddles,
  onToggleLens,
  onTriggerBeacons,
  onTogglePalantiri,
  onOpenRiddle,
}: AtlasToolsDockProps) {
  const [secretsOpen, setSecretsOpen] = useState(false);
  const solvedCount = solvedRiddles.size;

  return (
    <div className="atlas-tools-dock" role="region" aria-label="Cartographic lenses and secrets">
      {secretsOpen && (
        <div className="secrets-popover parchment-panel" role="menu" aria-label="Riddles and secrets">
          <p className="secrets-popover-title">Riddles &amp; Hidden Doors</p>
          <button
            type="button"
            role="menuitem"
            className="secrets-menu-item"
            onClick={() => {
              setSecretsOpen(false);
              onOpenRiddle("doors-of-durin");
            }}
          >
            <span>Doors of Durin (Moria)</span>
            <span className="secrets-status">
              {solvedRiddles.has("doors-of-durin") ? "Opened" : "Locked"}
            </span>
          </button>
          <button
            type="button"
            role="menuitem"
            className="secrets-menu-item"
            onClick={() => {
              setSecretsOpen(false);
              onOpenRiddle("riddles-in-the-dark");
            }}
          >
            <span>Riddles in the Dark (Gollum)</span>
            <span className="secrets-status">
              {solvedRiddles.has("riddles-in-the-dark") ? "Won" : "5 Riddles"}
            </span>
          </button>
        </div>
      )}

      <div className="tools-dock-bar">
        <button
          type="button"
          className={`dock-tool-btn ${lens === "moon" ? "is-active is-moon" : ""}`}
          aria-pressed={lens === "moon"}
          onClick={() => onToggleLens("moon")}
          title="Moon-Letters Night Mode (M) — reveal hidden passes & silver runes"
        >
          <MoonCrescentIcon size={15} />
          <span className="dock-tool-label">Moon</span>
        </button>

        <button
          type="button"
          className={`dock-tool-btn ${lens === "ring" ? "is-active is-ring" : ""}`}
          aria-pressed={lens === "ring"}
          onClick={() => onToggleLens("ring")}
          title="Put On the One Ring (R) — enter the Wraith-World & awaken the Eye"
        >
          <OneRingIcon size={15} />
          <span className="dock-tool-label">Ring</span>
        </button>

        <button
          type="button"
          className={`dock-tool-btn ${beaconsLighting ? "is-active is-beacons" : ""}`}
          aria-pressed={beaconsLighting}
          onClick={onTriggerBeacons}
          title={
            beaconsLighting
              ? "Extinguish the Beacons of Gondor (B)"
              : "Light the Beacons of Gondor (B)"
          }
        >
          <BeaconFlameIcon size={15} />
          <span className="dock-tool-label">Beacons</span>
        </button>

        <button
          type="button"
          className={`dock-tool-btn ${showPalantiri ? "is-active is-palantir" : ""}`}
          aria-pressed={showPalantiri}
          onClick={() => onTogglePalantiri?.()}
          title="Palantíri Seeing-Stones Network (P) — connect & gaze across all 7 stones"
        >
          <PalantirOrbIcon size={15} />
          <span className="dock-tool-label">Palantír</span>
        </button>

        <button
          type="button"
          className={`dock-tool-btn ${secretsOpen ? "is-active" : ""}`}
          aria-expanded={secretsOpen}
          onClick={() => setSecretsOpen((o) => !o)}
          title="Open Doors of Durin & Riddles in the Dark"
        >
          <DurinRuneIcon size={15} />
          <span className="dock-tool-label">Riddles</span>
          <span className="dock-badge">{solvedCount}/2</span>
        </button>
      </div>
    </div>
  );
}
