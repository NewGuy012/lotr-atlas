import { useDropdownMenu } from "../hooks/useDropdownMenu.ts";
import {
  BattleSwordsIcon,
  BeaconFlameIcon,
  ChevronDownIcon,
  FactionCrest,
  QuestScrollIcon,
  SettingsGearIcon,
  TerrainContourIcon,
  TimelineClockIcon,
} from "./Heraldry.tsx";

interface TopBarProps {
  timelineOpen: boolean;
  questOpen: boolean;
  battleOpen?: boolean;
  searchQuery: string;
  showBattles: boolean;
  showTopography: boolean;
  ambientFx: boolean;
  defaultLayersOpen?: boolean;
  onGoHome: () => void;
  onToggleTimeline: () => void;
  onToggleQuest: () => void;
  onToggleBattle?: () => void;
  onSearchChange: (value: string) => void;
  onToggleBattles: () => void;
  onToggleTopography: () => void;
  onToggleAmbientFx: () => void;
}

export function TopBar({
  timelineOpen,
  questOpen,
  battleOpen = false,
  searchQuery,
  showBattles,
  showTopography,
  ambientFx,
  defaultLayersOpen = false,
  onGoHome,
  onToggleTimeline,
  onToggleQuest,
  onToggleBattle,
  onSearchChange,
  onToggleBattles,
  onToggleTopography,
  onToggleAmbientFx,
}: TopBarProps) {
  const {
    open: layersOpen,
    setOpen: setLayersOpen,
    menuId: layersMenuId,
    containerRef: layersRef,
    triggerRef: layersTriggerRef,
    menuRef: layersMenuRef,
    handleTriggerKeyDown: handleLayersTriggerKeyDown,
    handleMenuKeyDown: handleLayersMenuKeyDown,
  } = useDropdownMenu(defaultLayersOpen);

  const layerItems = [
    {
      id: "terrain",
      label: "Terrain",
      subtitle: "Relief & roads",
      title: "Toggle elevation contours, relief shading, roads & topographic labels",
      active: showTopography,
      icon: <TerrainContourIcon size={15} />,
      onToggle: onToggleTopography,
    },
    {
      id: "battles",
      label: "Battles",
      subtitle: "Map markers",
      title: "Toggle battle markers on map",
      active: showBattles,
      icon: <BattleSwordsIcon size={15} />,
      onToggle: onToggleBattles,
    },
    {
      id: "beacons",
      label: "Beacons",
      subtitle: "Embers & flames",
      title: "Toggle Mount Doom embers & Beacons of Gondor",
      active: ambientFx,
      icon: <BeaconFlameIcon size={15} />,
      onToggle: onToggleAmbientFx,
    },
  ];

  const activeLayerCount = layerItems.filter((item) => item.active).length;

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

        <div ref={layersRef} className="layer-settings">
          <button
            ref={layersTriggerRef}
            type="button"
            className={`layer-settings-trigger ${layersOpen ? "is-open" : ""} ${
              activeLayerCount < layerItems.length ? "has-modified" : ""
            }`}
            aria-haspopup="menu"
            aria-expanded={layersOpen}
            aria-controls={layersOpen ? layersMenuId : undefined}
            aria-label={`Map layer settings (${activeLayerCount} of ${layerItems.length} active)`}
            title={layersOpen ? undefined : "Map layer settings — Terrain, Battles & Beacons"}
            onClick={() => setLayersOpen((prev) => !prev)}
            onKeyDown={handleLayersTriggerKeyDown}
          >
            <SettingsGearIcon size={16} />
            <ChevronDownIcon
              size={11}
              className={`tools-trigger-chevron ${layersOpen ? "is-open" : ""}`}
            />
          </button>

          {layersOpen && (
            <div
              id={layersMenuId}
              ref={layersMenuRef}
              className="tools-dropdown-menu layer-settings-menu"
              role="menu"
              aria-label="Map layer settings"
              onKeyDown={handleLayersMenuKeyDown}
            >
              <div className="tools-menu-heading-row">
                <p className="tools-menu-heading">Map Layers</p>
                <span className="dock-badge">
                  {activeLayerCount}/{layerItems.length}
                </span>
              </div>
              {layerItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked={item.active}
                  className={`tools-menu-item layer-menu-item ${item.active ? "is-active" : ""}`}
                  title={item.title}
                  onClick={item.onToggle}
                >
                  <span className="tools-menu-item-main">
                    <span className="tools-menu-icon">{item.icon}</span>
                    <span className="tools-menu-label">
                      {item.label}
                      <span className="tools-menu-sublabel">{item.subtitle}</span>
                    </span>
                  </span>
                  <span className="tools-menu-meta">
                    <span className={`layer-status-pill ${item.active ? "is-on" : ""}`}>
                      {item.active ? "On" : "Off"}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
