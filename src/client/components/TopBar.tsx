import type { ReactNode } from "react";
import { ATMOSPHERE_BY_ID, ATMOSPHERE_PRESETS } from "../data/atmosphere.ts";
import type { MapAtmosphere } from "../data/types.ts";
import { useDropdownMenu } from "../hooks/useDropdownMenu.ts";
import {
  AtmosphereIcon,
  BattleSwordsIcon,
  BeaconFlameIcon,
  ChevronDownIcon,
  FactionCrest,
  SettingsGearIcon,
  SoundIcon,
  TerrainContourIcon,
} from "./Heraldry.tsx";

interface TopBarProps {
  searchQuery: string;
  showBattles: boolean;
  showTopography: boolean;
  ambientFx: boolean;
  soundEnabled?: boolean;
  atmosphere?: MapAtmosphere;
  defaultLayersOpen?: boolean;
  tools?: ReactNode;
  onGoHome: () => void;
  onSearchChange: (value: string) => void;
  onToggleBattles: () => void;
  onToggleTopography: () => void;
  onToggleAmbientFx: () => void;
  onToggleSound?: () => void;
  onChangeAtmosphere?: (next: MapAtmosphere) => void;
}

export function TopBar({
  searchQuery,
  showBattles,
  showTopography,
  ambientFx,
  soundEnabled = false,
  atmosphere = "clear",
  defaultLayersOpen = false,
  tools,
  onGoHome,
  onSearchChange,
  onToggleBattles,
  onToggleTopography,
  onToggleAmbientFx,
  onToggleSound,
  onChangeAtmosphere,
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
      title:
        "Toggle elevation contours, relief shading, roads & topographic labels",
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
      label: "Living Map",
      subtitle: "Beacons, waters & drift",
      title:
        "Toggle passive map animations, beacons, river shimmer & regional mists",
      active: ambientFx,
      icon: <BeaconFlameIcon size={15} />,
      onToggle: onToggleAmbientFx,
    },
  ];

  const activeLayerCount = layerItems.filter((item) => item.active).length;
  const activeAtmosphere =
    ATMOSPHERE_BY_ID.get(atmosphere) ?? ATMOSPHERE_PRESETS[0]!;
  const hasModified =
    activeLayerCount < layerItems.length ||
    atmosphere !== "clear" ||
    soundEnabled;

  const renderSettingsItem = (item: {
    key: string;
    role: "menuitemcheckbox" | "menuitemradio";
    active: boolean;
    title: string;
    icon: ReactNode;
    label: string;
    subtitle: string;
    statusLabel: string;
    onClick: () => void;
  }) => (
    <button
      key={item.key}
      type="button"
      role={item.role}
      aria-checked={item.active}
      className={`tools-menu-item layer-menu-item ${item.active ? "is-active" : ""}`}
      title={item.title}
      onClick={item.onClick}
    >
      <span className="tools-menu-item-main">
        <span className="tools-menu-icon">{item.icon}</span>
        <span className="tools-menu-label">
          <span className="tools-menu-title">{item.label}</span>
          <span className="tools-menu-sublabel">{item.subtitle}</span>
        </span>
      </span>
      <span className="tools-menu-meta">
        <span className={`layer-status-pill ${item.active ? "is-on" : ""}`}>
          {item.statusLabel}
        </span>
      </span>
    </button>
  );

  return (
    <header className="top-bar">
      <h1 className="sr-only">Middle-earth</h1>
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
          <span className="brand-title">Middle-earth</span>
          <span className="brand-subtitle">Red Book Atlas · Third Age</span>
        </span>
      </button>

      {tools}

      <label className="search-field">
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
          maxLength={120}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search codex"
          aria-label="Search realms, heroes, and battles"
        />
      </label>

      <div ref={layersRef} className="layer-settings">
        <button
          ref={layersTriggerRef}
          type="button"
          className={`layer-settings-trigger ${layersOpen ? "is-open" : ""} ${
            hasModified ? "has-modified" : ""
          }`}
          aria-haspopup="menu"
          aria-expanded={layersOpen}
          aria-controls={layersOpen ? layersMenuId : undefined}
          aria-label={`Map layer settings (${activeLayerCount} of ${layerItems.length} active, sound: ${soundEnabled ? "on" : "off"}, sky: ${activeAtmosphere.label})`}
          title={
            layersOpen ? undefined : "Map layer, sound & atmosphere settings"
          }
          onClick={() => setLayersOpen((prev) => !prev)}
          onKeyDown={handleLayersTriggerKeyDown}
        >
          <SettingsGearIcon size={16} className="settings-gear-icon" />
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
            {layerItems.map((item) =>
              renderSettingsItem({
                key: item.id,
                role: "menuitemcheckbox",
                active: item.active,
                title: item.title,
                icon: item.icon,
                label: item.label,
                subtitle: item.subtitle,
                statusLabel: item.active ? "On" : "Off",
                onClick: item.onToggle,
              }),
            )}

            <div className="tools-menu-divider" role="separator" />

            <div className="tools-menu-heading-row">
              <p className="tools-menu-heading">Sound</p>
              <span className="dock-badge">{soundEnabled ? "On" : "Off"}</span>
            </div>

            {renderSettingsItem({
              key: "sound-effects",
              role: "menuitemcheckbox",
              active: soundEnabled,
              title:
                "Toggle subtle sound effects for horns, beacons & map wonders (off by default)",
              icon: <SoundIcon size={15} enabled={soundEnabled} />,
              label: "Sound Effects",
              subtitle: "Horns, beacons & wonders",
              statusLabel: soundEnabled ? "On" : "Off",
              onClick: () => onToggleSound?.(),
            })}

            <div className="tools-menu-divider" role="separator" />

            <div className="tools-menu-heading-row">
              <p className="tools-menu-heading">Atmosphere</p>
              <span className="dock-badge">{activeAtmosphere.shortLabel}</span>
            </div>

            {ATMOSPHERE_PRESETS.map((preset) => {
              const active = atmosphere === preset.id;
              return renderSettingsItem({
                key: preset.id,
                role: "menuitemradio",
                active,
                title: preset.subtitle,
                icon: <AtmosphereIcon size={15} />,
                label: preset.label,
                subtitle: preset.subtitle,
                statusLabel: active ? "Active" : preset.shortLabel,
                onClick: () => onChangeAtmosphere?.(preset.id),
              });
            })}
          </div>
        )}
      </div>
    </header>
  );
}
