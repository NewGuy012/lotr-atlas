import type { CodexTab } from "../data/types.ts";
import {
  AudioSpeakerIcon,
  BattleSwordsIcon,
  FactionCrest,
  QuestScrollIcon,
  TerrainContourIcon,
  TimelineClockIcon,
} from "./Heraldry.tsx";

interface TopBarProps {
  activeTab: CodexTab;
  codexOpen: boolean;
  timelineOpen: boolean;
  questOpen: boolean;
  battleOpen?: boolean;
  searchQuery: string;
  showBattles: boolean;
  showTopography: boolean;
  ambientFx: boolean;
  audioEnabled: boolean;
  onGoHome: () => void;
  onSelectTab: (tab: CodexTab) => void;
  onToggleTimeline: () => void;
  onToggleQuest: () => void;
  onToggleBattle?: () => void;
  onSearchChange: (value: string) => void;
  onToggleBattles: () => void;
  onToggleTopography: () => void;
  onToggleAmbientFx: () => void;
  onToggleAudio: () => void;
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
  timelineOpen,
  questOpen,
  battleOpen = false,
  searchQuery,
  showBattles,
  showTopography,
  ambientFx,
  audioEnabled,
  onGoHome,
  onSelectTab,
  onToggleTimeline,
  onToggleQuest,
  onToggleBattle,
  onSearchChange,
  onToggleBattles,
  onToggleTopography,
  onToggleAmbientFx,
  onToggleAudio,
}: TopBarProps) {
  return (
    <header className="top-bar">
      <button
        type="button"
        className="brand-cluster"
        onClick={onGoHome}
        aria-label="Middle-earth — return to home view"
        title="Return to home view"
      >
        <span className="brand-seal" aria-hidden="true">
          <FactionCrest faction="free-peoples" size={20} />
        </span>
        <span className="brand-titles">
          <span className="brand-title" role="heading" aria-level={1}>
            Middle-earth
          </span>
          <span className="brand-subtitle">Red Book Atlas · Third Age</span>
        </span>
      </button>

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

      <div className="experience-tabs" role="group" aria-label="Interactive chronicle modes">
        <button
          type="button"
          className={`mode-pill ${timelineOpen ? "is-active" : ""}`}
          aria-pressed={timelineOpen}
          onClick={onToggleTimeline}
          title="Watch all Fellowship parties move simultaneously across the War of the Ring"
        >
          <TimelineClockIcon size={14} />
          <span>Timeline</span>
        </button>
        <button
          type="button"
          className={`mode-pill ${questOpen ? "is-active" : ""}`}
          aria-pressed={questOpen}
          onClick={onToggleQuest}
          title="Play Choose Your Path across two Third Age campaigns with 12 canon & alternate endings"
        >
          <QuestScrollIcon size={14} />
          <span>Quest</span>
        </button>
        {onToggleBattle && (
          <button
            type="button"
            className={`mode-pill ${battleOpen ? "is-active" : ""}`}
            aria-pressed={battleOpen}
            onClick={onToggleBattle}
            title="Command all 9 Third Age battles in tactical War-Table real-time mode"
          >
            <BattleSwordsIcon size={14} />
            <span>Battle</span>
          </button>
        )}
      </div>

      <div className="toolbar-actions">
        <label className="search-field">
          <span className="sr-only">Search lore</span>
          <svg
            className="search-icon"
            viewBox="0 0 16 16"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <circle cx="7" cy="7" r="4.6" />
            <path d="M10.4 10.4L13.8 13.8" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search realms, heroes, battles…"
            aria-label="Search realms, heroes, and battles"
          />
        </label>

        <div className="layer-group" role="group" aria-label="Map layers">
          <button
            type="button"
            className={`layer-toggle ${showTopography ? "is-active" : ""}`}
            aria-pressed={showTopography}
            onClick={onToggleTopography}
            title="Toggle elevation contours, relief shading, roads & topographic labels"
          >
            <TerrainContourIcon size={14} />
            <span className="toggle-label">Terrain</span>
          </button>

          <button
            type="button"
            className={`layer-toggle ${showBattles ? "is-active" : ""}`}
            aria-pressed={showBattles}
            onClick={onToggleBattles}
            title="Toggle battle markers on map"
          >
            <BattleSwordsIcon size={14} />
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

          <button
            type="button"
            className={`layer-toggle ${audioEnabled ? "is-active" : ""}`}
            aria-pressed={audioEnabled}
            onClick={onToggleAudio}
            title="Toggle optional Middle-earth ambient soundscape & foley"
            aria-label={audioEnabled ? "Mute regional soundscape" : "Enable regional soundscape"}
          >
            <AudioSpeakerIcon size={14} muted={!audioEnabled} />
            <span className="toggle-label">{audioEnabled ? "Sound On" : "Sound"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
