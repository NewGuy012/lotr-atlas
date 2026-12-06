import { useMemo } from "react";
import { BATTLES, CHARACTERS, FACTION_META, LOCATIONS, ROUTES } from "../data/lore.ts";
import type { CodexTab, Faction, Selection } from "../data/types.ts";
import { BattleSwordsIcon, FactionCrest } from "./Heraldry.tsx";

interface CodexDrawerProps {
  open: boolean;
  activeTab: CodexTab;
  searchQuery: string;
  factionFilter: Faction | "all";
  selection: Selection;
  activeRouteId: string | null;
  onFactionFilterChange: (faction: Faction | "all") => void;
  onSelect: (selection: Selection) => void;
  onStartRoute: (routeId: string) => void;
  onClose: () => void;
}

const FACTIONS: Array<Faction | "all"> = [
  "all",
  "gondor",
  "rohan",
  "elves",
  "dwarves",
  "shire",
  "free-peoples",
  "shadow",
];

function matchesQuery(fields: Array<string | undefined>, q: string): boolean {
  if (!q) return true;
  return fields.some((f) => f?.toLowerCase().includes(q));
}

export function CodexDrawer({
  open,
  activeTab,
  searchQuery,
  factionFilter,
  selection,
  activeRouteId,
  onFactionFilterChange,
  onSelect,
  onStartRoute,
  onClose,
}: CodexDrawerProps) {
  const q = searchQuery.trim().toLowerCase();

  const filteredLocations = useMemo(
    () =>
      LOCATIONS.filter(
        (loc) =>
          (factionFilter === "all" || loc.faction === factionFilter) &&
          matchesQuery([loc.name, loc.sindarinName, loc.region, loc.summary, loc.aftermath], q),
      ),
    [factionFilter, q],
  );

  const filteredCharacters = useMemo(
    () =>
      CHARACTERS.filter(
        (char) =>
          (factionFilter === "all" || char.faction === factionFilter) &&
          matchesQuery([char.name, char.title, char.race, char.summary, char.aftermath], q),
      ),
    [factionFilter, q],
  );

  const filteredBattles = useMemo(
    () =>
      BATTLES.filter((b) =>
        matchesQuery([b.name, b.date, b.theater, b.outcome, b.summary, b.aftermath], q),
      ),
    [q],
  );

  const filteredRoutes = useMemo(
    () =>
      ROUTES.filter((r) =>
        matchesQuery(
          [r.name, r.travelers, r.summary, ...r.stops.map((s) => s.title)],
          q,
        ),
      ),
    [q],
  );

  if (!open) return null;

  const showFactionFilter = activeTab === "locations" || activeTab === "characters";

  return (
    <aside className="codex-drawer parchment-panel" aria-label="Third Age Codex">
      <div className="drawer-header">
        <div>
          <p className="drawer-eyebrow">Lore Compendium</p>
          <h2 className="drawer-title">
            {activeTab === "locations" && "Cities & Strongholds"}
            {activeTab === "characters" && "Heroes & Foes"}
            {activeTab === "battles" && "Battles of the Third Age"}
            {activeTab === "routes" && "Follow the Fellowship Routes"}
          </h2>
        </div>
        <button
          type="button"
          className="close-btn"
          onClick={onClose}
          aria-label="Close codex panel"
        >
          ×
        </button>
      </div>

      {showFactionFilter && (
        <div className="faction-chips" role="group" aria-label="Filter by faction">
          {FACTIONS.map((faction) => (
            <button
              key={faction}
              type="button"
              className={`chip-btn ${factionFilter === faction ? "is-active" : ""}`}
              onClick={() => onFactionFilterChange(faction)}
            >
              {faction === "all" ? "All Realms" : FACTION_META[faction].label}
            </button>
          ))}
        </div>
      )}

      <div className="codex-list">
        {activeTab === "locations" &&
          filteredLocations.map((loc) => {
            const active = selection?.kind === "location" && selection.id === loc.id;
            return (
              <button
                key={loc.id}
                type="button"
                className={`codex-card ${active ? "is-selected" : ""}`}
                onClick={() => onSelect({ kind: "location", id: loc.id })}
              >
                <span className="codex-crest" data-faction={loc.faction}>
                  <FactionCrest faction={loc.faction} size={20} />
                </span>
                <span className="codex-card-body">
                  <span className="codex-card-title">{loc.name}</span>
                  <span className="codex-card-meta">
                    {loc.sindarinName ? `${loc.sindarinName} · ` : ""}
                    {loc.region}
                  </span>
                </span>
                <span className="codex-badge">{loc.kind}</span>
              </button>
            );
          })}

        {activeTab === "characters" &&
          filteredCharacters.map((char) => {
            const active = selection?.kind === "character" && selection.id === char.id;
            return (
              <button
                key={char.id}
                type="button"
                className={`codex-card ${active ? "is-selected" : ""}`}
                onClick={() => onSelect({ kind: "character", id: char.id })}
              >
                <span className="codex-crest" data-faction={char.faction}>
                  <FactionCrest faction={char.faction} size={20} />
                </span>
                <span className="codex-card-body">
                  <span className="codex-card-title">{char.name}</span>
                  <span className="codex-card-meta">
                    {char.race} · {char.title}
                  </span>
                </span>
                {char.routeId && <span className="codex-badge badge-gold">Route</span>}
              </button>
            );
          })}

        {activeTab === "battles" &&
          filteredBattles.map((battle) => {
            const active = selection?.kind === "battle" && selection.id === battle.id;
            return (
              <button
                key={battle.id}
                type="button"
                className={`codex-card ${active ? "is-selected" : ""}`}
                onClick={() => onSelect({ kind: "battle", id: battle.id })}
              >
                <span className="codex-crest" data-faction="shadow">
                  <BattleSwordsIcon size={18} />
                </span>
                <span className="codex-card-body">
                  <span className="codex-card-title">{battle.name}</span>
                  <span className="codex-card-meta">
                    {battle.date} · {battle.theater}
                  </span>
                </span>
              </button>
            );
          })}

        {activeTab === "routes" &&
          filteredRoutes.map((route) => {
            const active = activeRouteId === route.id;
            return (
              <button
                key={route.id}
                type="button"
                className={`codex-card route-card ${active ? "is-selected" : ""}`}
                onClick={() => onStartRoute(route.id)}
              >
                <span className="codex-crest">
                  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="10" cy="10" r="7" fill={route.color} stroke="#2a1a0e" strokeWidth="1.4" />
                  </svg>
                </span>
                <span className="codex-card-body">
                  <span className="codex-card-title">{route.name}</span>
                  <span className="codex-card-meta">
                    {route.era} · {route.stops.length} stops
                  </span>
                </span>
                <span className="codex-badge badge-gold">{active ? "Active" : "Follow"}</span>
              </button>
            );
          })}

        {((activeTab === "locations" && filteredLocations.length === 0) ||
          (activeTab === "characters" && filteredCharacters.length === 0) ||
          (activeTab === "battles" && filteredBattles.length === 0) ||
          (activeTab === "routes" && filteredRoutes.length === 0)) && (
          <p className="empty-state">No chronicles match your search in this chapter.</p>
        )}
      </div>
    </aside>
  );
}
