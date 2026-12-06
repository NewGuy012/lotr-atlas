import { type ReactNode, useEffect, useMemo, useRef } from "react";
import { BATTLES, CHARACTERS, FACTION_META, LOCATIONS, ROUTES } from "../data/lore.ts";
import type { CodexTab, Faction, Selection } from "../data/types.ts";
import { BattleSwordsIcon, FactionCrest } from "./Heraldry.tsx";

const TABS: Array<{ id: CodexTab; label: string }> = [
  { id: "locations", label: "Cities" },
  { id: "characters", label: "Characters" },
  { id: "battles", label: "Battles" },
  { id: "routes", label: "Routes" },
];

const TAB_TITLES: Record<CodexTab, string> = {
  locations: "Cities & Strongholds",
  characters: "Heroes & Foes",
  battles: "Battles of the Third Age",
  routes: "Fellowship Routes",
};

interface CodexCardItem {
  key: string;
  active: boolean;
  className?: string;
  factionAttr?: Faction | "shadow";
  crest: ReactNode;
  title: string;
  meta: string;
  badge?: { label: string; gold?: boolean };
  onClick: () => void;
}

interface CodexDrawerProps {
  open: boolean;
  activeTab: CodexTab;
  searchQuery: string;
  factionFilter: Faction | "all";
  selection: Selection;
  activeRouteId: string | null;
  onSelectTab: (tab: CodexTab) => void;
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
  onSelectTab,
  onFactionFilterChange,
  onSelect,
  onStartRoute,
  onClose,
}: CodexDrawerProps) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const q = searchQuery.trim().toLowerCase();

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
  }, [activeTab, factionFilter]);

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

  const cards: CodexCardItem[] =
    activeTab === "locations"
      ? filteredLocations.map((loc) => ({
          key: loc.id,
          active: selection?.kind === "location" && selection.id === loc.id,
          factionAttr: loc.faction,
          crest: <FactionCrest faction={loc.faction} size={20} />,
          title: loc.name,
          meta: `${loc.sindarinName ? `${loc.sindarinName} · ` : ""}${loc.region}`,
          badge: { label: loc.kind },
          onClick: () => onSelect({ kind: "location", id: loc.id }),
        }))
      : activeTab === "characters"
        ? filteredCharacters.map((char) => ({
            key: char.id,
            active: selection?.kind === "character" && selection.id === char.id,
            factionAttr: char.faction,
            crest: <FactionCrest faction={char.faction} size={20} />,
            title: char.name,
            meta: `${char.race} · ${char.title}`,
            badge: char.routeId ? { label: "Route", gold: true } : undefined,
            onClick: () => onSelect({ kind: "character", id: char.id }),
          }))
        : activeTab === "battles"
          ? filteredBattles.map((battle) => ({
              key: battle.id,
              active: selection?.kind === "battle" && selection.id === battle.id,
              factionAttr: "shadow",
              crest: <BattleSwordsIcon size={18} />,
              title: battle.name,
              meta: `${battle.date} · ${battle.theater}`,
              onClick: () => onSelect({ kind: "battle", id: battle.id }),
            }))
          : filteredRoutes.map((route) => {
              const active = activeRouteId === route.id;
              return {
                key: route.id,
                active,
                className: "route-card",
                crest: (
                  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="10" cy="10" r="7" fill={route.color} stroke="#2a1a0e" strokeWidth="1.4" />
                  </svg>
                ),
                title: route.name,
                meta: `${route.era} · ${route.stops.length} stops`,
                badge: { label: active ? "Active" : "Follow", gold: true },
                onClick: () => onStartRoute(route.id),
              };
            });

  const tabCounts: Record<CodexTab, number> = {
    locations: filteredLocations.length,
    characters: filteredCharacters.length,
    battles: filteredBattles.length,
    routes: filteredRoutes.length,
  };
  const otherMatches = q
    ? TABS.filter((tab) => tab.id !== activeTab && tabCounts[tab.id] > 0).map((tab) => ({
        ...tab,
        count: tabCounts[tab.id],
      }))
    : [];

  return (
    <aside className="codex-drawer parchment-panel" aria-label="Third Age Codex">
      <div className="drawer-header codex-drawer-header">
        <div className="codex-header-top">
          <div>
            <p className="drawer-eyebrow">Lore Compendium</p>
            <h2 className="drawer-title">{TAB_TITLES[activeTab]}</h2>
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

        <nav className="codex-tabs" role="tablist" aria-label="Atlas sections">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`tab-pill ${active ? "is-active" : ""}`}
                onClick={() => onSelectTab(tab.id)}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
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

      <div ref={listRef} className="codex-list">
        {cards.map((card) => (
          <button
            key={card.key}
            type="button"
            className={`codex-card ${card.className ?? ""} ${card.active ? "is-selected" : ""}`}
            onClick={card.onClick}
          >
            <span className="codex-crest" data-faction={card.factionAttr}>
              {card.crest}
            </span>
            <span className="codex-card-body">
              <span className="codex-card-title">{card.title}</span>
              <span className="codex-card-meta">{card.meta}</span>
            </span>
            {card.badge && (
              <span className={`codex-badge ${card.badge.gold ? "badge-gold" : ""}`}>
                {card.badge.label}
              </span>
            )}
          </button>
        ))}

        {cards.length === 0 && (
          <div className="codex-empty-wrap">
            <p className="empty-state">No chronicles match your search in this chapter.</p>
            {otherMatches.length > 0 && (
              <div className="codex-empty-suggestions">
                <span className="codex-empty-hint">Matches in other chapters:</span>
                <div className="crosslink-row">
                  {otherMatches.map((match) => (
                    <button
                      key={match.id}
                      type="button"
                      className="crosslink-chip"
                      onClick={() => onSelectTab(match.id)}
                    >
                      {match.label} ({match.count})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
