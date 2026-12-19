import {
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { getChronicleIllustration } from "../data/illustrations.ts";
import { FACTION_META, LOCATION_BY_ID } from "../data/lore.ts";
import type {
  CodexTab,
  EntityIllustration,
  Faction,
  LineageBranch,
  LineageMilestone,
  Selection,
  StorybookVolumeId,
  TimelineEraId,
} from "../data/types.ts";
import { searchCodexEntries } from "../lib/codexSearch.ts";
import { type SearchMemeMatch, matchSearchMeme } from "../lib/mapCombos.ts";
import { DrawerPicker } from "./DrawerPicker.tsx";
import {
  AgesHourglassIcon,
  BattleSwordsIcon,
  ChevronDownIcon,
  CloseIcon,
  CompendiumBookIcon,
  FactionCrest,
  NumenorStarIcon,
  TimelineClockIcon,
  TimelineMarkerIcon,
} from "./Heraldry.tsx";
import { IllustrationLightbox } from "./IllustrationLightbox.tsx";
import {
  type DrawerResizeProps,
  PanelResizeHandle,
} from "./PanelResizeHandle.tsx";

interface CodexCardItem {
  key: string;
  active: boolean;
  factionAttr?: Faction;
  crest: ReactNode;
  title: string;
  meta: string;
  badge?: { label: string; gold?: boolean };
  onClick: () => void;
}

type CategoryTab = Exclude<CodexTab, "all">;

interface CodexGroup {
  id: CategoryTab;
  label: string;
  title: string;
  icon: ReactNode;
  bestScore: number;
  cards: CodexCardItem[];
}

type LineageFilter = "all" | "arnor" | "gondor" | "heirlooms";

const LINEAGE_BRANCH_LABELS: Record<LineageBranch, string> = {
  root: "Half-elven Root",
  trunk: "High Kings in Exile",
  arnor: "Line of Isildur · Arnor",
  gondor: "Line of Anárion · Gondor",
  reunited: "Reunited Crown",
};

interface CodexDrawerProps {
  open: boolean;
  activeTab: CodexTab;
  searchQuery: string;
  factionFilter: Faction | "all";
  selection: Selection;
  activeTimelineEra?: TimelineEraId | null;
  defaultMenuOpen?: boolean;
  defaultExpandedGroups?: readonly CategoryTab[];
  resize?: DrawerResizeProps;
  onSelectTab: (tab: CodexTab) => void;
  onFactionFilterChange: (faction: Faction | "all") => void;
  onSelect: (selection: Selection) => void;
  onOpenTimeline?: (eraId?: TimelineEraId) => void;
  onOpenStorybook?: (volumeId?: StorybookVolumeId) => void;
  onReplaySearchMeme?: (meme: SearchMemeMatch) => void;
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

function toggleSetItem<T>(prev: ReadonlySet<T>, item: T): Set<T> {
  const next = new Set(prev);
  if (next.has(item)) next.delete(item);
  else next.add(item);
  return next;
}

function renderCodexCard(card: CodexCardItem) {
  return (
    <button
      key={card.key}
      type="button"
      className={`codex-card ${card.active ? "is-selected" : ""}`}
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
  );
}

export function CodexDrawer({
  open,
  activeTab,
  searchQuery,
  factionFilter,
  selection,
  activeTimelineEra = null,
  defaultMenuOpen = false,
  defaultExpandedGroups = [],
  resize,
  onSelectTab,
  onFactionFilterChange,
  onSelect,
  onOpenTimeline,
  onOpenStorybook,
  onReplaySearchMeme,
  onClose,
}: CodexDrawerProps) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const groupIdPrefix = useId();
  const [expandedGroups, setExpandedGroups] = useState<
    ReadonlySet<CategoryTab>
  >(() => new Set(defaultExpandedGroups));
  const [lineageFilter, setLineageFilter] = useState<LineageFilter>("all");
  const [lightboxPlate, setLightboxPlate] = useState<{
    eyebrow: string;
    title: string;
    illustration: EntityIllustration;
  } | null>(null);
  const [searchCollapsed, setSearchCollapsed] = useState<{
    query: string;
    ids: ReadonlySet<CategoryTab>;
  }>({ query: "", ids: new Set() });
  const q = searchQuery.trim();
  const showFactionFilter =
    activeTab === "locations" || activeTab === "characters";
  const showLineageFilter = activeTab === "lineage";
  const effectiveFaction = showFactionFilter ? factionFilter : "all";

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
  }, [activeTab, factionFilter, lineageFilter, q]);

  const searchResults = useMemo(
    () => searchCodexEntries(q, effectiveFaction),
    [q, effectiveFaction],
  );

  if (!open) return null;

  const filteredLocations = searchResults.locations.entries;
  const filteredCharacters = searchResults.characters.entries;
  const filteredBattles = searchResults.battles.entries;
  const filteredTimelines = searchResults.timelines.entries;
  const filteredAges = searchResults.ages.entries;
  const filteredLineage = searchResults.lineage.entries;
  const filteredHeirlooms = searchResults.heirlooms.entries;

  const groups: CodexGroup[] = [
    {
      id: "locations",
      label: "Cities",
      title: "Cities & Strongholds",
      icon: <FactionCrest faction="gondor" size={15} />,
      bestScore: searchResults.locations.bestScore,
      cards: filteredLocations.map(({ item: loc }) => ({
        key: `loc-${loc.id}`,
        active: selection?.kind === "location" && selection.id === loc.id,
        factionAttr: loc.faction,
        crest: <FactionCrest faction={loc.faction} size={20} />,
        title: loc.name,
        meta: `${loc.sindarinName ? `${loc.sindarinName} · ` : ""}${loc.region}`,
        badge: { label: loc.kind },
        onClick: () => onSelect({ kind: "location", id: loc.id }),
      })),
    },
    {
      id: "characters",
      label: "Characters",
      title: "Heroes & Foes",
      icon: <FactionCrest faction="free-peoples" size={15} />,
      bestScore: searchResults.characters.bestScore,
      cards: filteredCharacters.map(({ item: char }) => ({
        key: `char-${char.id}`,
        active: selection?.kind === "character" && selection.id === char.id,
        factionAttr: char.faction,
        crest: <FactionCrest faction={char.faction} size={20} />,
        title: char.name,
        meta: `${char.race} · ${char.title}`,
        badge: char.timelineId ? { label: "Timeline", gold: true } : undefined,
        onClick: () => onSelect({ kind: "character", id: char.id }),
      })),
    },
    {
      id: "battles",
      label: "Battles",
      title: "Great Battles of the Ages",
      icon: <BattleSwordsIcon size={15} />,
      bestScore: searchResults.battles.bestScore,
      cards: filteredBattles.map(({ item: battle }) => ({
        key: `battle-${battle.id}`,
        active: selection?.kind === "battle" && selection.id === battle.id,
        factionAttr: "shadow",
        crest: <BattleSwordsIcon size={18} />,
        title: battle.name,
        meta: `${battle.date} · ${battle.theater}`,
        onClick: () => onSelect({ kind: "battle", id: battle.id }),
      })),
    },
    {
      id: "timelines",
      label: "Timelines",
      title: "Era & Smaller Timelines",
      icon: <TimelineClockIcon size={15} />,
      bestScore: searchResults.timelines.bestScore,
      cards: filteredTimelines.map(({ item: era }) => {
        const active = activeTimelineEra === era.id;
        const isEra = era.scope === "era";
        const leadTrack = era.tracks[0]!;
        return {
          key: `timeline-${era.id}`,
          active,
          crest: isEra ? (
            <FactionCrest faction={era.crestFaction} size={18} />
          ) : (
            <TimelineMarkerIcon
              kind={leadTrack.kind}
              color={leadTrack.color}
              badge={leadTrack.badge}
              size={19}
            />
          ),
          title: isEra ? era.title : `${era.title} — ${era.subtitle}`,
          meta: isEra
            ? `${era.span} · ${era.subtitle}`
            : `${era.span} · ${era.milestones.length} stops`,
          badge: {
            label: active ? "Active" : isEra ? "Era" : "Smaller",
            gold: true,
          },
          onClick: () => onOpenTimeline?.(era.id),
        };
      }),
    },
    {
      id: "ages",
      label: "Ages",
      title: "Elder Days to Fourth Age",
      icon: <AgesHourglassIcon size={15} />,
      bestScore: searchResults.ages.bestScore,
      cards: filteredAges.map(({ item: age }) => {
        const active = Boolean(
          age.timelineEraId && activeTimelineEra === age.timelineEraId,
        );
        return {
          key: `age-${age.id}`,
          active,
          crest: <AgesHourglassIcon size={18} />,
          title: age.title,
          meta: `${age.eraSpan} · ${age.subtitle}`,
          badge: {
            label: active
              ? "Active"
              : age.opensStorybook
                ? "Storybook"
                : "Timeline",
            gold: true,
          },
          onClick: () => {
            if (age.opensStorybook && onOpenStorybook) {
              onOpenStorybook();
            } else if (age.timelineEraId && onOpenTimeline) {
              onOpenTimeline(age.timelineEraId);
            } else {
              onSelectTab("ages");
            }
          },
        };
      }),
    },
    {
      id: "lineage",
      label: "Lineage",
      title: "Lineage of Kings & Heirlooms",
      icon: <NumenorStarIcon size={15} />,
      bestScore: Math.max(
        searchResults.lineage.bestScore,
        searchResults.heirlooms.bestScore,
      ),
      cards: [
        ...filteredLineage.map(({ item: node }): CodexCardItem => ({
          key: `lineage-${node.id}`,
          active: node.links.some(
            (l) =>
              selection?.kind === l.selection.kind &&
              selection.id === l.selection.id,
          ),
          factionAttr: "gondor",
          crest: <NumenorStarIcon size={18} />,
          title: node.name,
          meta: `${node.dates} · ${node.realm}`,
          badge: {
            label: node.branch === "reunited" ? "Crown" : node.branch,
            gold: node.branch === "reunited",
          },
          onClick: () => {
            if (node.links[0]) onSelect(node.links[0].selection);
            else onSelectTab("lineage");
          },
        })),
        ...filteredHeirlooms.map(({ item: heirloom }): CodexCardItem => ({
          key: `heirloom-${heirloom.id}`,
          active: Boolean(
            heirloom.link &&
            selection?.kind === heirloom.link.kind &&
            selection.id === heirloom.link.id,
          ),
          factionAttr: "free-peoples",
          crest: <NumenorStarIcon size={18} />,
          title: heirloom.name,
          meta: heirloom.origin,
          badge: { label: "Heirloom", gold: true },
          onClick: () => {
            if (heirloom.link) onSelect(heirloom.link);
            else onSelectTab("lineage");
          },
        })),
      ],
    },
  ];

  const chapters: Array<{
    id: CodexTab;
    label: string;
    title: string;
    matchCount: number;
    icon: ReactNode;
  }> = [
    {
      id: "all",
      label: "All",
      title: q ? "All Categories" : "All Chronicles",
      matchCount: searchResults.totalCount,
      icon: <CompendiumBookIcon size={15} />,
    },
    ...groups.map((g) => ({
      id: g.id,
      label: g.label,
      title: g.title,
      matchCount: g.cards.length,
      icon: g.icon,
    })),
  ];

  const activeChapter =
    chapters.find((c) => c.id === activeTab) ?? chapters[0]!;
  const activeGroup =
    activeTab === "all"
      ? null
      : (groups.find((g) => g.id === activeTab) ?? groups[0]!);

  const visibleGroups =
    activeTab === "all"
      ? [...groups]
          .filter((g) => g.cards.length > 0)
          .sort((a, b) => (q ? b.bestScore - a.bestScore : 0))
      : [];

  const otherMatches =
    q && activeTab !== "all"
      ? groups.filter((g) => g.id !== activeTab && g.cards.length > 0)
      : [];

  const visibleLineageMilestones =
    activeTab === "lineage"
      ? filteredLineage
          .map((e) => e.item)
          .filter((node) =>
            lineageFilter === "all"
              ? true
              : lineageFilter === "heirlooms"
                ? false
                : node.branch === lineageFilter,
          )
      : [];
  const visibleHeirlooms =
    activeTab === "lineage" &&
    (lineageFilter === "all" || lineageFilter === "heirlooms")
      ? filteredHeirlooms.map((e) => e.item)
      : [];

  const isEmpty =
    activeTab === "all"
      ? visibleGroups.length === 0
      : activeTab === "lineage"
        ? visibleLineageMilestones.length === 0 && visibleHeirlooms.length === 0
        : (activeGroup?.cards.length ?? 0) === 0;
  const matchedMeme = isEmpty && q ? matchSearchMeme(q) : null;

  const isGroupExpanded = (groupId: CategoryTab): boolean =>
    q
      ? !(searchCollapsed.query === q && searchCollapsed.ids.has(groupId))
      : expandedGroups.has(groupId);

  const toggleGroup = (groupId: CategoryTab) => {
    if (q) {
      setSearchCollapsed((prev) => ({
        query: q,
        ids: toggleSetItem(
          prev.query === q ? prev.ids : new Set<CategoryTab>(),
          groupId,
        ),
      }));
      return;
    }
    setExpandedGroups((prev) => toggleSetItem(prev, groupId));
  };

  return (
    <aside
      className="codex-drawer parchment-panel"
      aria-label="Third Age Codex"
    >
      {resize && (
        <PanelResizeHandle
          edge="right"
          panelLabel="Lore Compendium panel"
          {...resize}
        />
      )}
      <div className="drawer-header codex-drawer-header">
        <div className="codex-header-top">
          <div>
            <p className="drawer-eyebrow">
              {q ? "Search Across Codex" : "Lore Compendium"}
            </p>
            <h2 className="drawer-title">{activeChapter.title}</h2>
          </div>
          <button
            type="button"
            className="close-btn"
            onClick={onClose}
            aria-label="Close codex panel"
          >
            <CloseIcon size={12} />
          </button>
        </div>

        <DrawerPicker
          triggerAriaLabel={`Atlas chapter: ${activeChapter.label} (${activeChapter.title})`}
          menuAriaLabel="Atlas chapters"
          activeIcon={activeChapter.icon}
          activeTitle={activeChapter.label}
          activeTrail={
            <span className="codex-badge">{activeChapter.matchCount}</span>
          }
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
        <div
          className="faction-chips"
          role="group"
          aria-label="Filter by faction"
        >
          {FACTIONS.map((faction) => (
            <button
              key={faction}
              type="button"
              className={`chip-btn ${factionFilter === faction ? "is-active" : ""}`}
              aria-pressed={factionFilter === faction}
              onClick={() => onFactionFilterChange(faction)}
            >
              {faction === "all" ? "All Realms" : FACTION_META[faction].label}
            </button>
          ))}
        </div>
      )}

      {showLineageFilter && (
        <div
          className="faction-chips"
          role="group"
          aria-label="Filter lineage branch"
        >
          {(
            [
              ["all", "All"],
              ["arnor", "Arnor (North)"],
              ["gondor", "Gondor (South)"],
              ["heirlooms", "Heirlooms"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`chip-btn ${lineageFilter === id ? "is-active" : ""}`}
              aria-pressed={lineageFilter === id}
              onClick={() => setLineageFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <div ref={listRef} className="codex-list">
        {q && searchResults.usedFuzzyFallback && !isEmpty && (
          <p className="codex-fuzzy-note">Showing closest matches for “{q}”</p>
        )}

        {activeTab === "all" ? (
          visibleGroups.map((group) => {
            const expanded = isGroupExpanded(group.id);
            const cardsId = `${groupIdPrefix}-${group.id}`;
            return (
              <section
                key={group.id}
                className={`codex-group ${expanded ? "is-expanded" : "is-collapsed"}`}
                aria-label={group.title}
              >
                <div className="codex-group-header">
                  <h3 className="codex-group-heading">
                    <button
                      type="button"
                      className="codex-group-toggle"
                      aria-expanded={expanded}
                      aria-controls={expanded ? cardsId : undefined}
                      onClick={() => toggleGroup(group.id)}
                    >
                      <span className="codex-group-title-wrap">
                        <span className="codex-group-icon" aria-hidden="true">
                          {group.icon}
                        </span>
                        <span className="codex-group-title">{group.title}</span>
                      </span>
                      <ChevronDownIcon
                        size={12}
                        className={`tools-trigger-chevron ${expanded ? "is-open" : ""}`}
                      />
                    </button>
                  </h3>
                  <button
                    type="button"
                    className="codex-group-filter-btn"
                    onClick={() => onSelectTab(group.id)}
                    title={`Show only ${group.title}`}
                    aria-label={`Filter to ${group.title} (${group.cards.length})`}
                  >
                    {group.cards.length}
                  </button>
                </div>
                {expanded && (
                  <div id={cardsId} className="codex-group-cards">
                    {group.cards.map((card) => renderCodexCard(card))}
                  </div>
                )}
              </section>
            );
          })
        ) : activeTab === "ages" ? (
          filteredAges.map(({ item: age }) => {
            const plate = getChronicleIllustration(
              age.illustrationKind,
              age.illustrationId,
            );
            const eraActive = Boolean(
              age.timelineEraId && activeTimelineEra === age.timelineEraId,
            );
            return (
              <article
                key={age.id}
                className={`age-chronicle-card is-${age.id}`}
              >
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
                    <div
                      className="age-parties-box"
                      aria-label="Parties involved"
                    >
                      <h4 className="age-parties-heading">Parties Involved</h4>
                      <ul className="age-parties-list">
                        {age.parties.map((party) => (
                          <li
                            key={party.realm}
                            className={`age-party-item ${party.side === "shadow" ? "is-shadow" : ""}`}
                          >
                            <div className="age-party-head">
                              <strong className="age-party-realm">
                                {party.realm}
                              </strong>
                              <span className="age-party-leaders">
                                {party.leaders}
                              </span>
                            </div>
                            <p className="age-party-role">{party.role}</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="age-card-actions">
                    {age.opensStorybook ? (
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => onOpenStorybook?.()}
                      >
                        {age.actionLabel}
                      </button>
                    ) : (
                      <>
                        {age.timelineEraId && (
                          <button
                            type="button"
                            className={
                              eraActive ? "btn-secondary" : "btn-primary"
                            }
                            onClick={() => onOpenTimeline?.(age.timelineEraId)}
                          >
                            {eraActive ? "Replay Timeline" : age.actionLabel}
                          </button>
                        )}
                        {age.opensCodexTab && (
                          <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => onSelectTab(age.opensCodexTab!)}
                          >
                            {age.secondaryActionLabel ?? "Lineage of Kings"}
                          </button>
                        )}
                        {age.opensStorybookVolumeId && (
                          <button
                            type="button"
                            className="btn-secondary"
                            onClick={() =>
                              onOpenStorybook?.(age.opensStorybookVolumeId)
                            }
                          >
                            Read Akallabêth
                          </button>
                        )}
                      </>
                    )}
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
                          onClick={() =>
                            onSelect({ kind: "location", id: locId })
                          }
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
        ) : activeTab === "lineage" ? (
          <div className="codex-lineage-stack">
            {visibleHeirlooms.length > 0 && (
              <section
                className="codex-lineage-section"
                aria-label="Heirlooms of Westernesse"
              >
                <div className="codex-lineage-head">
                  <h3>Heirlooms of Westernesse</h3>
                  <span>Five tokens carried from sunken Númenor</span>
                </div>
                <div className="codex-heirlooms-list">
                  {visibleHeirlooms.map((item) => (
                    <article key={item.id} className="codex-heirloom-card">
                      <div className="codex-heirloom-head">
                        <h4>{item.name}</h4>
                        {item.link && (
                          <button
                            type="button"
                            className="crosslink-chip"
                            onClick={() => onSelect(item.link!)}
                          >
                            Inspect →
                          </button>
                        )}
                      </div>
                      <p className="codex-heirloom-origin">{item.origin}</p>
                      <p className="codex-heirloom-fate">{item.thirdAgeFate}</p>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {visibleLineageMilestones.length > 0 && (
              <section
                className="codex-lineage-section"
                aria-label="Lineage of Kings from Elros to Aragorn"
              >
                <div className="codex-lineage-head">
                  <h3>The Sundered Crown Reunited</h3>
                  <span>
                    From Elros &amp; Elendil across Arnor and Gondor to King
                    Elessar
                  </span>
                </div>
                <div className="codex-lineage-cards">
                  {visibleLineageMilestones.map((node: LineageMilestone) => {
                    const plate =
                      node.illustrationKind && node.illustrationId
                        ? getChronicleIllustration(
                            node.illustrationKind,
                            node.illustrationId,
                          )
                        : undefined;
                    return (
                      <article
                        key={node.id}
                        className={`lineage-card is-${node.branch}`}
                      >
                        <div className="lineage-card-top">
                          <span className="lineage-dates-pill">
                            {node.dates}
                          </span>
                          <span className="lineage-realm-pill">
                            {LINEAGE_BRANCH_LABELS[node.branch]}
                          </span>
                        </div>
                        <h4 className="lineage-card-title">{node.name}</h4>
                        <p className="lineage-card-epithet">{node.epithet}</p>

                        {plate && (
                          <button
                            type="button"
                            className={`lineage-plate-btn is-${plate.framing}`}
                            onClick={() =>
                              setLightboxPlate({
                                eyebrow: `${node.dates} · ${node.realm}`,
                                title: node.name,
                                illustration: plate,
                              })
                            }
                            aria-label={`Inspect illustration for ${node.name}`}
                          >
                            <img
                              src={plate.src}
                              alt={plate.alt}
                              className="lineage-plate-img"
                              loading="lazy"
                              decoding="async"
                            />
                            <span
                              className="folio-plate-zoom-hint"
                              aria-hidden="true"
                            >
                              Inspect
                            </span>
                          </button>
                        )}

                        <p className="lineage-card-summary">{node.summary}</p>
                        <p className="codex-bridge-callout">
                          <strong>Bridge to Third Age:</strong>{" "}
                          {node.bridgeNote}
                        </p>

                        {node.links.length > 0 && (
                          <div className="crosslink-row">
                            {node.links.map((link) => (
                              <button
                                key={`${node.id}-${link.selection.kind}-${link.selection.id}`}
                                type="button"
                                className="crosslink-chip"
                                onClick={() => onSelect(link.selection)}
                              >
                                {link.label} →
                              </button>
                            ))}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            <div className="codex-lineage-actions">
              {onOpenTimeline && (
                <>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onOpenTimeline("westernesse")}
                  >
                    Westernesse Timeline
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => onOpenTimeline("kings-peace")}
                  >
                    King&apos;s Peace Timeline
                  </button>
                </>
              )}
              {onOpenStorybook && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onOpenStorybook("akallabeth-numenor")}
                >
                  Read Akallabêth Tale
                </button>
              )}
            </div>
          </div>
        ) : (
          activeGroup?.cards.map((card) => renderCodexCard(card))
        )}

        {isEmpty && (
          <div className="codex-empty-wrap">
            {matchedMeme ? (
              <article
                className={`codex-scribe-note tone-${matchedMeme.tone}`}
                aria-label={matchedMeme.title}
              >
                <p className="codex-scribe-eyebrow">
                  {matchedMeme.eyebrow ?? "Middle-earth Lore Echo"}
                </p>
                <h3 className="codex-scribe-title">{matchedMeme.title}</h3>
                <p className="codex-scribe-msg">{matchedMeme.message}</p>
                {onReplaySearchMeme && (
                  <button
                    type="button"
                    className="btn-secondary codex-scribe-btn"
                    onClick={() => onReplaySearchMeme(matchedMeme)}
                  >
                    {matchedMeme.actionLabel} →
                  </button>
                )}
              </article>
            ) : (
              <p className="empty-state">
                {activeTab === "all"
                  ? "No chronicles across Middle-earth match your search."
                  : "No chronicles match your search in this chapter."}
              </p>
            )}
            {otherMatches.length > 0 && (
              <div className="codex-empty-suggestions">
                <span className="codex-empty-hint">
                  Matches in other chapters:
                </span>
                <div className="crosslink-row">
                  <button
                    type="button"
                    className="crosslink-chip"
                    onClick={() => onSelectTab("all")}
                  >
                    All Categories ({searchResults.totalCount})
                  </button>
                  {otherMatches.map((match) => (
                    <button
                      key={match.id}
                      type="button"
                      className="crosslink-chip"
                      onClick={() => onSelectTab(match.id)}
                    >
                      {match.label} ({match.cards.length})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <IllustrationLightbox
        open={Boolean(lightboxPlate)}
        eyebrow={lightboxPlate?.eyebrow ?? ""}
        title={lightboxPlate?.title ?? ""}
        illustration={lightboxPlate?.illustration}
        onClose={() => setLightboxPlate(null)}
      />
    </aside>
  );
}
