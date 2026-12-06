import type { CodexTab } from "../data/types.ts";
import { BattleSwordsIcon, FactionCrest } from "./Heraldry.tsx";

interface TopBarProps {
  activeTab: CodexTab;
  codexOpen: boolean;
  searchQuery: string;
  showBattles: boolean;
  ambientFx: boolean;
  onSelectTab: (tab: CodexTab) => void;
  onSearchChange: (value: string) => void;
  onToggleBattles: () => void;
  onToggleAmbientFx: () => void;
}

const TABS: Array<{ id: CodexTab; label: string }> = [
  { id: "locations", label: "Cities" },
  { id: "characters", label: "Characters" },
  { id: "battles", label: "Battles" },
  { id: "routes", label: "Routes" },
];

export function TopBar({
  activeTab,
  codexOpen,
  searchQuery,
  showBattles,
  ambientFx,
  onSelectTab,
  onSearchChange,
  onToggleBattles,
  onToggleAmbientFx,
}: TopBarProps) {
  return (
    <header className="top-bar">
      <div className="brand-cluster">
        <span className="brand-seal" aria-hidden="true">
          <FactionCrest faction="free-peoples" size={22} />
        </span>
        <div className="brand-titles">
          <h1 className="brand-title">Middle-earth</h1>
          <p className="brand-subtitle">Red Book Atlas · Third Age</p>
        </div>
      </div>

      <nav className="codex-tabs" aria-label="Atlas sections">
        {TABS.map((tab) => {
          const active = codexOpen && activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              className={`tab-pill ${active ? "is-active" : ""}`}
              aria-pressed={active}
              onClick={() => onSelectTab(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      <div className="toolbar-actions">
        <label className="search-field">
          <span className="sr-only">Search lore</span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search realms, heroes, battles..."
            aria-label="Search realms, heroes, and battles"
          />
        </label>

        <button
          type="button"
          className={`layer-toggle ${showBattles ? "is-active" : ""}`}
          aria-pressed={showBattles}
          onClick={onToggleBattles}
          title="Toggle battle markers on map"
        >
          <BattleSwordsIcon size={15} />
          <span className="toggle-label">Battles</span>
        </button>

        <button
          type="button"
          className={`layer-toggle ${ambientFx ? "is-active" : ""}`}
          aria-pressed={ambientFx}
          onClick={onToggleAmbientFx}
          title="Toggle Mount Doom embers & Beacons of Gondor"
        >
          <span className="toggle-dot" aria-hidden="true" />
          <span className="toggle-label">Beacons</span>
        </button>
      </div>
    </header>
  );
}
