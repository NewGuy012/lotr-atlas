import { type ReactNode, useEffect, useMemo, useRef } from "react";
import { AGES_CHRONICLE } from "../data/ages.ts";
import { getEntityIllustration } from "../data/illustrations.ts";
import { BATTLES, CHARACTERS, FACTION_META, LOCATION_BY_ID, LOCATIONS, ROUTES } from "../data/lore.ts";
import { getTimelineEra } from "../data/timeline.ts";
import type { CodexTab, Faction, Selection, TimelineEraId } from "../data/types.ts";
import { DrawerPicker } from "./DrawerPicker.tsx";
import {
  AgesHourglassIcon,
  BattleSwordsIcon,
  CompendiumBookIcon,
  FactionCrest,
} from "./Heraldry.tsx";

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
  activeTimelineEra?: TimelineEraId | null;
  defaultMenuOpen?: boolean;
  onSelectTab: (tab: CodexTab) => void;
  onFactionFilterChange: (faction: Faction | "all") => void;
  onSelect: (selection: Selection) => void;
  onStartRoute: (routeId: string) => void;
  onOpenTimeline?: (eraId?: TimelineEraId) => void;
  onClose: () => void;
}

const ROUTE_TIMELINE_ERAS: Record<string, TimelineEraId> = {
  "route-last-alliance": "last-alliance",
  "route-kings-peace": "kings-peace",
};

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
  activeTimelineEra = null,
  defaultMenuOpen = false,
  onSelectTab,
  onFactionFilterChange,
  onSelect,
  onStartRoute,
  onOpenTimeline,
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

  const filteredAges = useMemo(
    () =>
      AGES_CHRONICLE.filter((age) =>
        matchesQuery(
          [age.title, age.subtitle, age.eraSpan, age.roleLabel, age.summary, age.transitionNote],
          q,
        ),
      ),
    [q],
  );

  if (!open) return null;

  const chapters: Array<{
    id: CodexTab;
    label: string;
    title: string;
    matchCount: number;
    icon: ReactNode;
  }> = [
    {
      id: "locations",
      label: "Cities",
      title: "Cities & Strongholds",
      matchCount: filteredLocations.length,
      icon: <FactionCrest faction="gondor" size={15} />,
    },
    {
      id: "characters",
      label: "Characters",
      title: "Heroes & Foes",
      matchCount: filteredCharacters.length,
      icon: <FactionCrest faction="free-peoples" size={15} />,
    },
    {
      id: "battles",
      label: "Battles",
      title: "Great Battles of the Ages",
      matchCount: filteredBattles.length,
      icon: <BattleSwordsIcon size={15} />,
    },
    {
      id: "routes",
      label: "Routes",
      title: "Fellowship Routes",
      matchCount: filteredRoutes.length,
      icon: <CompendiumBookIcon size={15} />,
    },
    {
      id: "ages",
      label: "Ages",
      title: "Second to Fourth Age",
      matchCount: filteredAges.length,
      icon: <AgesHourglassIcon size={15} />,
    },
  ];

  const activeChapter = chapters.find((c) => c.id === activeTab) ?? chapters[0]!;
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
              const linkedEra = Object.hasOwn(ROUTE_TIMELINE_ERAS, route.id)
                ? ROUTE_TIMELINE_ERAS[route.id]
                : undefined;
              const active = linkedEra
                ? activeTimelineEra === linkedEra
                : activeRouteId === route.id;
              return {
                key: route.id,
                active,
                className: "route-card",
                crest: linkedEra ? (
                  <FactionCrest faction={getTimelineEra(linkedEra).crestFaction} size={18} />
                ) : (
                  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="10" cy="10" r="7" fill={route.color} stroke="#2a1a0e" strokeWidth="1.4" />
                  </svg>
                ),
                title: route.name,
                meta: `${route.era} · ${route.stops.length} stops`,
                badge: { label: active ? "Active" : linkedEra ? "Timeline" : "Follow", gold: true },
                onClick: () =>
                  linkedEra && onOpenTimeline
                    ? onOpenTimeline(linkedEra)
                    : onStartRoute(route.id),
              };
            });

  const otherMatches = q
    ? chapters.filter((chapter) => chapter.id !== activeTab && chapter.matchCount > 0)
    : [];

  return (
    <aside className="codex-drawer parchment-panel" aria-label="Third Age Codex">
      <div className="drawer-header codex-drawer-header">
        <div className="codex-header-top">
          <div>
            <p className="drawer-eyebrow">Lore Compendium</p>
            <h2 className="drawer-title">{activeChapter.title}</h2>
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

        <DrawerPicker
          triggerAriaLabel={`Atlas chapter: ${activeChapter.label} (${activeChapter.title})`}
          menuAriaLabel="Atlas chapters"
          activeIcon={activeChapter.icon}
          activeTitle={activeChapter.label}
          activeTrail={<span className="codex-badge">{activeChapter.matchCount}</span>}
          activeId={activeTab}
          defaultOpen={defaultMenuOpen}
          onSelect={onSelectTab}
          options={chapters.map((chapter) => ({
            id: chapter.id,
            title: chapter.label,
            subtitle: chapter.title,
            icon: chapter.icon,
            badge: chapter.matchCount,
            badgeClassName: `codex-badge ${chapter.id === activeTab ? "badge-gold" : ""}`,
          }))}
        />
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
        {activeTab === "ages" ? (
          filteredAges.map((age) => {
            const plate = getEntityIllustration(age.illustrationKind, age.illustrationId);
            const eraActive = Boolean(
              (age.timelineEraId && activeTimelineEra === age.timelineEraId) ||
                (age.routeId && activeRouteId === age.routeId),
            );
            return (
              <article key={age.id} className={`age-chronicle-card is-${age.id}`}>
                {plate && (
                  <div className="age-card-banner">
                    <img
                      src={plate.src}
                      alt={plate.alt}
                      className="age-card-banner-img"
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="age-card-role-badge">{age.roleLabel}</span>
                    <span className="age-card-span-badge">{age.eraSpan}</span>
                  </div>
                )}

                <div className="age-card-body">
                  <h3 className="age-card-title">{age.title}</h3>
                  <p className="age-card-subtitle">{age.subtitle}</p>
                  <p className="age-card-prose">{age.summary}</p>
                  <p className="age-card-transition">
                    <strong>Transition:</strong> {age.transitionNote}
                  </p>

                  {age.parties && age.parties.length > 0 && (
                    <div className="age-parties-box" aria-label="Parties involved">
                      <h4 className="age-parties-heading">Parties Involved</h4>
                      <ul className="age-parties-list">
                        {age.parties.map((party) => (
                          <li
                            key={party.realm}
                            className={`age-party-item ${party.side === "shadow" ? "is-shadow" : ""}`}
                          >
                            <div className="age-party-head">
                              <strong className="age-party-realm">{party.realm}</strong>
                              <span className="age-party-leaders">{party.leaders}</span>
                            </div>
                            <p className="age-party-role">{party.role}</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="age-card-actions">
                    <button
                      type="button"
                      className={eraActive ? "btn-secondary" : "btn-primary"}
                      onClick={() => {
                        if (age.timelineEraId && onOpenTimeline) {
                          onOpenTimeline(age.timelineEraId);
                        } else if (age.actionKind === "route" && age.routeId) {
                          onStartRoute(age.routeId);
                        } else {
                          onOpenTimeline?.();
                        }
                      }}
                    >
                      {eraActive ? "Replay Timeline" : age.actionLabel}
                    </button>
                  </div>

                  <div className="crosslink-row">
                    {age.highlightLocationIds.map((locId) => {
                      const loc = LOCATION_BY_ID.get(locId);
                      if (!loc) return null;
                      return (
                        <button
                          key={locId}
                          type="button"
                          className="crosslink-chip"
                          onClick={() => onSelect({ kind: "location", id: locId })}
                        >
                          {loc.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })
        ) : (
          cards.map((card) => (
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
          ))
        )}

        {(activeTab === "ages" ? filteredAges.length === 0 : cards.length === 0) && (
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
                      {match.label} ({match.matchCount})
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
