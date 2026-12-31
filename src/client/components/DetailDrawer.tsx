import { type ReactNode, useEffect, useRef, useState } from "react";
import {
  BATTLE_OBJECTIVE_LABELS,
  hasPlayableBattleScenario,
} from "../data/battleCatalog.ts";
import { BATTLE_TACTICS_BY_ID } from "../data/battleTactics.ts";
import { getChronicleIllustration } from "../data/illustrations.ts";
import {
  BATTLE_BY_ID,
  BATTLES,
  CHARACTER_BY_ID,
  FACTION_META,
  LOCATION_BY_ID,
  getRelatedForBattle,
  getRelatedForCharacter,
  getRelatedForLocation,
} from "../data/lore.ts";
import {
  NUMENOR_LANDMARKS,
  getLineageDetailLink,
  isNumenorLocationId,
} from "../data/numenor.ts";
import {
  STORYBOOK_VOLUME_META_BY_ID,
  getStorybookDetailLink,
} from "../data/storybookManifest.ts";
import type {
  BattleSide,
  EntityIllustration,
  Faction,
  Point,
  QuestCampaignId,
  Selection,
  StorybookVolumeId,
  TimelineEraConfig,
  TimelineEraId,
} from "../data/types.ts";
import { clamp } from "../lib/camera.ts";
import { DrawerPicker } from "./DrawerPicker.tsx";
import {
  AtlasToolsIcon,
  BattleSwordsIcon,
  CloseIcon,
  FactionCrest,
  NumenorStarIcon,
  QuestScrollIcon,
  SeatOfSeeingIcon,
  StorybookIcon,
  TacticsArrowIcon,
  TimelineClockIcon,
} from "./Heraldry.tsx";
import { IllustrationLightbox } from "./IllustrationLightbox.tsx";
import {
  type DrawerResizeProps,
  PanelResizeHandle,
} from "./PanelResizeHandle.tsx";

export interface ActiveBattleTacticState {
  battleId: string;
  phaseIndex: number;
  playing: boolean;
}

interface DetailDrawerProps {
  selection: Selection;
  activeBattleTactic?: ActiveBattleTacticState | null;
  freeWonBattleIds?: ReadonlySet<string>;
  shadowWonBattleIds?: ReadonlySet<string>;
  defaultBattleMenuOpen?: boolean;
  defaultLightboxOpen?: boolean;
  defaultLightboxMaximized?: boolean;
  resize?: DrawerResizeProps;
  onSelect: (selection: Selection) => void;
  onFocusPoint: (point: Point) => void;
  onOpenTimeline: (eraId: TimelineEraId, locationId?: string) => void;
  onOpenLineage?: () => void;
  onOpenQuest?: (campaignId: QuestCampaignId) => void;
  onOpenStorybook?: (volumeId?: StorybookVolumeId) => void;
  onLaunchBattle?: (battleId: string, side?: BattleSide) => void;
  onToggleBattleTactics?: (battleId: string) => void;
  onStepBattleTactic?: (phaseIndex: number) => void;
  onToggleBattleTacticPlay?: () => void;
  onClose: () => void;
}

function getBattlePickerBadge(
  battleId: string,
  date: string,
  active: boolean,
  freeWonBattleIds?: ReadonlySet<string>,
  shadowWonBattleIds?: ReadonlySet<string>,
): { label: string; className: string } {
  const wonFree = freeWonBattleIds?.has(battleId) ?? false;
  const wonShadow = shadowWonBattleIds?.has(battleId) ?? false;
  if (wonFree && wonShadow) {
    return { label: "Free · Shadow ✓", className: "codex-badge badge-gold" };
  }
  if (wonFree) {
    return { label: "Free ✓", className: "codex-badge badge-gold" };
  }
  if (wonShadow) {
    return { label: "Shadow ✓", className: "codex-badge badge-shadow" };
  }
  if (active) {
    return { label: "Active", className: "codex-badge badge-gold" };
  }
  return {
    label: date.startsWith("S.A.") ? "2nd Age" : "3rd Age",
    className: "codex-badge",
  };
}

interface DetailChip {
  key: string;
  label: string;
  action: () => void;
}

interface DetailActionItem {
  key: string;
  label: string;
  hint: string;
  tone: "primary" | "tactics" | "secondary";
  icon: ReactNode;
  active?: boolean;
  onClick: () => void;
}

interface DetailActionGroup {
  key: string;
  title: string;
  items: DetailActionItem[];
}

interface DetailViewModel {
  eyebrow: string;
  title: string;
  subtitle?: string;
  faction?: Faction;
  isBattle?: boolean;
  illustration?: EntityIllustration;
  meta: Array<{ label: string; value: string }>;
  summary: string;
  secondAgeOrigin?: string;
  secondAgeHeading?: string;
  secondHeading: string;
  secondBody: string;
  aftermath?: string;
  aftermathHeading?: string;
  quote?: string;
  tagsTitle?: string;
  tags?: string[];
  actionGroups: DetailActionGroup[];
  groups: Array<{ title: string; chips: DetailChip[] }>;
}

export function DetailDrawer({
  selection,
  activeBattleTactic = null,
  freeWonBattleIds,
  shadowWonBattleIds,
  defaultBattleMenuOpen = false,
  defaultLightboxOpen = false,
  defaultLightboxMaximized = false,
  resize,
  onSelect,
  onFocusPoint,
  onOpenTimeline,
  onOpenLineage,
  onOpenQuest,
  onOpenStorybook,
  onLaunchBattle,
  onToggleBattleTactics,
  onStepBattleTactic,
  onToggleBattleTacticPlay,
  onClose,
}: DetailDrawerProps) {
  const selectionKey = selection ? `${selection.kind}:${selection.id}` : "";
  const [lightboxKey, setLightboxKey] = useState<string | null>(() =>
    defaultLightboxOpen ? selectionKey : null,
  );
  const detailBodyRef = useRef<HTMLDivElement | null>(null);
  const lightboxOpen = lightboxKey !== null && lightboxKey === selectionKey;

  useEffect(() => {
    setLightboxKey((prev) => (prev && prev !== selectionKey ? null : prev));
    if (detailBodyRef.current) {
      detailBodyRef.current.scrollTop = 0;
    }
  }, [selectionKey]);

  if (!selection) return null;

  const entityChips = (
    items: ReadonlyArray<{ id: string; name: string }>,
    kind: "location" | "character" | "battle",
  ): DetailChip[] =>
    items.map((item) => ({
      key: item.id,
      label: item.name,
      action: () => onSelect({ kind, id: item.id }),
    }));

  const timelineChips = (
    timelines: ReadonlyArray<TimelineEraConfig>,
    locationId?: string,
  ): DetailChip[] =>
    timelines.map((t) => ({
      key: t.id,
      label: t.title,
      action: () => onOpenTimeline(t.id, locationId),
    }));

  const battleTactic =
    selection.kind === "battle"
      ? (BATTLE_TACTICS_BY_ID.get(selection.id) ?? null)
      : null;
  const playableBattleId =
    selection.kind === "battle" && hasPlayableBattleScenario(selection.id)
      ? selection.id
      : null;
  const tacticsActive = Boolean(
    battleTactic &&
    activeBattleTactic &&
    activeBattleTactic.battleId === battleTactic.battleId,
  );
  const lineageLink = getLineageDetailLink(selection);
  const lineageGroup: DetailActionGroup | null =
    lineageLink && onOpenLineage
      ? {
          key: "lineage",
          title: "Lineage of Kings",
          items: [
            {
              key: "open-lineage",
              label: lineageLink.label,
              hint: lineageLink.hint,
              tone: "secondary",
              icon: <NumenorStarIcon size={14} />,
              onClick: onOpenLineage,
            },
          ],
        }
      : null;

  const storybookLink = getStorybookDetailLink(selection);
  const storybookMeta = storybookLink
    ? STORYBOOK_VOLUME_META_BY_ID.get(storybookLink.volumeId)
    : undefined;
  const storybookGroupTitle =
    storybookMeta?.era === "second-age"
      ? "Second Age Chronicle"
      : "Elder Days Storybook";
  const storybookGroup: DetailActionGroup | null =
    storybookLink && onOpenStorybook
      ? {
          key: "storybook",
          title: storybookGroupTitle,
          items: [
            {
              key: "open-storybook",
              label: storybookLink.label,
              hint: storybookLink.hint,
              tone: "secondary",
              icon: <StorybookIcon size={14} />,
              onClick: () => onOpenStorybook(storybookLink.volumeId),
            },
          ],
        }
      : null;

  let vm: DetailViewModel | null = null;

  if (selection.kind === "location") {
    const loc = LOCATION_BY_ID.get(selection.id);
    if (loc) {
      const rel = getRelatedForLocation(loc.id);
      const isNumenorLoc = isNumenorLocationId(loc.id);
      const isNumenorSub = loc.parentLocationId === "sunken-numenor";
      const starIsleChips: DetailChip[] = isNumenorSub
        ? [
            {
              key: "sunken-numenor",
              label: "Sunken Númenor",
              action: () =>
                onSelect({ kind: "location", id: "sunken-numenor" }),
            },
            ...NUMENOR_LANDMARKS.filter((lm) => lm.id !== loc.id).map((lm) => ({
              key: lm.id,
              label: lm.name,
              action: () => onSelect({ kind: "location", id: lm.id }),
            })),
          ]
        : [];
      vm = {
        eyebrow: `${FACTION_META[loc.faction].label} · ${loc.kind}`,
        title: loc.name,
        subtitle: loc.sindarinName
          ? `${loc.sindarinName} · ${loc.region}`
          : loc.region,
        faction: loc.faction,
        illustration: getChronicleIllustration("location", loc.id),
        meta: [
          { label: "Ruler / Steward", value: loc.ruler },
          { label: "Founded", value: loc.founded },
        ],
        summary: loc.summary,
        secondAgeOrigin: loc.secondAgeOrigin,
        secondAgeHeading: isNumenorLoc ? "Second Age Chronicle" : undefined,
        secondHeading: isNumenorLoc
          ? "Legacy in the Third Age"
          : "Third Age Chronicle",
        secondBody: loc.thirdAgeSignificance,
        aftermath: loc.aftermath,
        aftermathHeading: isNumenorLoc ? "After the Downfall" : undefined,
        quote: loc.quote,
        tagsTitle: "Notable Landmarks",
        tags: loc.highlights,
        actionGroups: [
          {
            key: "map",
            title: "Atlas Map",
            items: [
              {
                key: "center",
                label: "Center on Map",
                hint: "Focus Pin",
                tone: "primary",
                icon: <SeatOfSeeingIcon size={14} />,
                onClick: () => onFocusPoint(loc.coords),
              },
              ...(isNumenorLoc
                ? [
                    {
                      key: "westernesse-timeline",
                      label: "Westernesse Timeline",
                      hint: "S.A. 600–3320",
                      tone: "secondary" as const,
                      icon: <TimelineClockIcon size={14} />,
                      onClick: () => onOpenTimeline("westernesse", loc.id),
                    },
                    ...(onOpenQuest
                      ? [
                          {
                            key: "nine-ships-quest",
                            label: "Play The Nine Ships",
                            hint: "Choose-Your-Path",
                            tone: "secondary" as const,
                            icon: <QuestScrollIcon size={14} />,
                            onClick: () => onOpenQuest("the-nine-ships"),
                          },
                        ]
                      : []),
                  ]
                : []),
            ],
          },
          ...(lineageGroup ? [lineageGroup] : []),
          ...(storybookGroup ? [storybookGroup] : []),
        ],
        groups: [
          ...(starIsleChips.length > 0
            ? [{ title: "Star-Isle of Númenor", chips: starIsleChips }]
            : []),
          {
            title: "Notable Figures",
            chips: entityChips(rel.characters, "character"),
          },
          { title: "Battles Here", chips: entityChips(rel.battles, "battle") },
          {
            title: "Timelines Passing Through",
            chips: timelineChips(rel.timelines, loc.id),
          },
        ],
      };
    }
  } else if (selection.kind === "character") {
    const char = CHARACTER_BY_ID.get(selection.id);
    if (char) {
      const rel = getRelatedForCharacter(char);
      const mapItems: DetailActionItem[] = [];
      if (rel.timeline) {
        mapItems.push({
          key: "timeline",
          label: "Open Timeline",
          hint:
            rel.timeline.scope === "journey"
              ? "Smaller Timeline"
              : "Era Timeline",
          tone: "primary",
          icon: <TimelineClockIcon size={14} />,
          onClick: () => onOpenTimeline(rel.timeline!.id),
        });
      }
      if (rel.home) {
        mapItems.push({
          key: "home",
          label: rel.timeline ? "Show Homeland" : "Show Homeland on Map",
          hint: "Focus Pin",
          tone: rel.timeline ? "secondary" : "primary",
          icon: <SeatOfSeeingIcon size={14} />,
          onClick: () => onFocusPoint(rel.home!.coords),
        });
      }
      vm = {
        eyebrow: `${char.race} · ${FACTION_META[char.faction].label}`,
        title: char.name,
        subtitle: char.title,
        faction: char.faction,
        illustration: getChronicleIllustration("character", char.id),
        meta: [
          { label: "Homeland", value: rel.home?.name ?? "Middle-earth" },
          { label: "Era Active", value: char.eraActive },
        ],
        summary: char.summary,
        secondAgeOrigin: char.secondAgeOrigin,
        secondHeading: "Role in the Third Age",
        secondBody: char.thirdAgeRole,
        aftermath: char.aftermath,
        quote: char.quote,
        actionGroups: [
          ...(mapItems.length > 0
            ? [{ key: "map", title: "Atlas Map", items: mapItems }]
            : []),
          ...(lineageGroup ? [lineageGroup] : []),
          ...(storybookGroup ? [storybookGroup] : []),
        ],
        groups: [
          {
            title: "Key Locations",
            chips: entityChips(rel.locations, "location"),
          },
          {
            title: "Battles Fought",
            chips: entityChips(rel.battles, "battle"),
          },
          { title: "Timelines", chips: timelineChips(rel.timelines) },
        ],
      };
    }
  } else if (selection.kind === "battle") {
    const battle = BATTLE_BY_ID.get(selection.id);
    if (battle) {
      const rel = getRelatedForBattle(battle);
      const objectiveLabel = BATTLE_OBJECTIVE_LABELS.get(battle.id);
      const hasPlayableBattle = Boolean(playableBattleId && onLaunchBattle);
      const mapItems: DetailActionItem[] = [
        {
          key: "center",
          label: "Center Battlefield",
          hint: "Focus Pin",
          tone: hasPlayableBattle ? "secondary" : "primary",
          icon: <SeatOfSeeingIcon size={14} />,
          onClick: () => onFocusPoint(battle.coords),
        },
      ];
      if (battleTactic && onToggleBattleTactics) {
        mapItems.push({
          key: "tactics",
          label: tacticsActive ? "Hide Battle Plan" : "Replay Battle Plan",
          hint: tacticsActive ? "Active on Map" : "Map Overlay",
          tone: "tactics",
          active: tacticsActive,
          icon: <TacticsArrowIcon size={14} />,
          onClick: () => onToggleBattleTactics(battleTactic.battleId),
        });
      }
      const actionGroups: DetailActionGroup[] = [
        ...(playableBattleId && onLaunchBattle
          ? [
              {
                key: "war-table",
                title: "War Table",
                items: [
                  {
                    key: "command-battle",
                    label: "Command Battle",
                    hint: "Play RTS",
                    tone: "primary" as const,
                    icon: <BattleSwordsIcon size={14} />,
                    onClick: () => onLaunchBattle(playableBattleId, "free"),
                  },
                ],
              },
            ]
          : []),
        { key: "map", title: "Atlas Map", items: mapItems },
        ...(rel.location
          ? [
              {
                key: "location",
                title: "Location",
                items: [
                  {
                    key: "inspect-location",
                    label: `Inspect ${rel.location.name}`,
                    hint: "Open Entry",
                    tone: "secondary" as const,
                    icon: <AtlasToolsIcon size={14} />,
                    onClick: () =>
                      onSelect({ kind: "location", id: rel.location!.id }),
                  },
                ],
              },
            ]
          : []),
        ...(lineageGroup ? [lineageGroup] : []),
        ...(storybookGroup ? [storybookGroup] : []),
      ];
      vm = {
        eyebrow: `${battle.date.startsWith("S.A.") ? "Second Age Battle" : "Third Age Battle"} · ${battle.date}`,
        title: battle.name,
        subtitle: battle.theater,
        isBattle: true,
        illustration: getChronicleIllustration("battle", battle.id),
        meta: [
          { label: "Free Peoples", value: battle.belligerents.freePeoples },
          { label: "Shadow Forces", value: battle.belligerents.shadow },
          { label: "Outcome", value: battle.outcome },
          ...(objectiveLabel
            ? [
                {
                  label: "War-Table Objective",
                  value: objectiveLabel,
                },
              ]
            : []),
        ],
        summary: battle.summary,
        secondHeading: "Strategic Significance",
        secondBody: battle.significance,
        aftermath: battle.aftermath,
        tagsTitle: "Commanders",
        tags: battle.commanders,
        actionGroups,
        groups: [
          {
            title: "Key Figures Involved",
            chips: entityChips(rel.characters, "character"),
          },
        ],
      };
    }
  }

  if (!vm) return null;

  const clampedPhaseIdx =
    tacticsActive && battleTactic && activeBattleTactic
      ? clamp(activeBattleTactic.phaseIndex, 0, battleTactic.phases.length - 1)
      : 0;
  const activePhase =
    tacticsActive && battleTactic ? battleTactic.phases[clampedPhaseIdx] : null;

  const activeBattleIdx = vm.isBattle
    ? BATTLES.findIndex((b) => b.id === selection.id)
    : -1;

  return (
    <>
      <aside className="detail-drawer parchment-panel" aria-label={vm.title}>
        {resize && (
          <PanelResizeHandle
            edge="left"
            panelLabel="detail panel"
            {...resize}
          />
        )}
        <div
          className={`drawer-header detail-header ${vm.isBattle ? "has-picker" : ""}`}
        >
          <div className="detail-header-top">
            <div className="detail-title-row">
              <span
                className="detail-crest"
                data-faction={vm.faction ?? "shadow"}
              >
                {vm.isBattle ? (
                  <BattleSwordsIcon size={16} />
                ) : (
                  <FactionCrest
                    faction={vm.faction ?? "free-peoples"}
                    size={16}
                  />
                )}
              </span>
              <div className="detail-title-text">
                <p className="drawer-eyebrow">{vm.eyebrow}</p>
                <h2 className="drawer-title">{vm.title}</h2>
                {vm.subtitle && (
                  <p className="detail-subtitle">{vm.subtitle}</p>
                )}
              </div>
            </div>
            <button
              type="button"
              className="close-btn"
              onClick={onClose}
              aria-label="Close detail view"
            >
              <CloseIcon size={11} />
            </button>
          </div>

          {vm.isBattle && (
            <DrawerPicker
              triggerAriaLabel={`Battlefield: ${vm.title}`}
              menuAriaLabel="Select battlefield"
              activeIcon={<BattleSwordsIcon size={13} />}
              activeTitle={vm.title}
              activeTrail={
                <span className="quest-campaign-era">
                  {activeBattleIdx >= 0 ? activeBattleIdx + 1 : 1}/
                  {BATTLES.length}
                </span>
              }
              activeId={selection.id}
              defaultOpen={defaultBattleMenuOpen}
              onSelect={(battleId) =>
                onSelect({ kind: "battle", id: battleId })
              }
              options={BATTLES.map((item) => {
                const active = item.id === selection.id;
                const badge = getBattlePickerBadge(
                  item.id,
                  item.date,
                  active,
                  freeWonBattleIds,
                  shadowWonBattleIds,
                );
                return {
                  id: item.id,
                  title: item.name,
                  subtitle: `${item.date} · ${item.theater}`,
                  icon: <BattleSwordsIcon size={13} />,
                  badge: badge.label,
                  badgeClassName: badge.className,
                };
              })}
            />
          )}
        </div>

        <div ref={detailBodyRef} className="detail-body">
          {vm.illustration && (
            <figure className={`folio-plate is-${vm.illustration.framing}`}>
              <button
                type="button"
                className="folio-plate-trigger"
                onClick={() => setLightboxKey(selectionKey)}
                aria-label={`Expand illustration: ${vm.title}`}
              >
                <img
                  src={vm.illustration.src}
                  alt={vm.illustration.alt}
                  className="folio-plate-img"
                  loading="lazy"
                  decoding="async"
                />
                <span className="folio-plate-zoom-hint" aria-hidden="true">
                  Inspect Plate
                </span>
              </button>
              <figcaption className="folio-plate-caption">
                {vm.illustration.caption}
              </figcaption>
            </figure>
          )}

          <dl className="meta-grid">
            {vm.meta.map((item) => (
              <div key={item.label} className="meta-item">
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>

          {vm.actionGroups.length > 0 && (
            <div className="detail-actions">
              {vm.actionGroups.map((group) => (
                <section
                  key={group.key}
                  className="detail-action-group"
                  aria-label={group.title}
                >
                  <h3 className="detail-action-group-title">{group.title}</h3>
                  <div className="detail-action-list">
                    {group.items.map((item) => {
                      const toneClass =
                        item.tone === "primary"
                          ? "btn-primary"
                          : item.tone === "tactics"
                            ? `btn-tactics ${item.active ? "is-active" : ""}`
                            : "btn-secondary";
                      return (
                        <button
                          key={item.key}
                          type="button"
                          className={`detail-action-btn ${toneClass}`.trim()}
                          aria-pressed={
                            item.tone === "tactics"
                              ? Boolean(item.active)
                              : undefined
                          }
                          onClick={item.onClick}
                        >
                          <span className="detail-action-main">
                            {item.icon}
                            <span className="detail-action-label">
                              {item.label}
                            </span>
                          </span>
                          <span className="detail-action-hint">
                            {item.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}

          {tacticsActive && battleTactic && activePhase && (
            <section
              className="tactical-controller"
              aria-label="Battle tactics phase controller"
            >
              <div className="tactical-header">
                <span className="tactical-eyebrow">
                  Phase {activePhase.step} of {battleTactic.phases.length}
                </span>
                <div
                  className="tactical-pips"
                  role="group"
                  aria-label="Battle tactic phases"
                >
                  {battleTactic.phases.map((phase, idx) => (
                    <button
                      key={phase.step}
                      type="button"
                      className={`tactical-pip ${idx === clampedPhaseIdx ? "is-active" : ""} ${idx < clampedPhaseIdx ? "is-visited" : ""}`}
                      onClick={() => onStepBattleTactic?.(idx)}
                      aria-current={
                        idx === clampedPhaseIdx ? "step" : undefined
                      }
                      aria-label={`Phase ${phase.step}: ${phase.title}`}
                    >
                      {phase.step}
                    </button>
                  ))}
                </div>
              </div>

              <h3 className="tactical-phase-title">{activePhase.title}</h3>
              <p className="tactical-phase-summary">{activePhase.summary}</p>

              <div className="tactic-legend-row" aria-label="Maneuver key">
                <span className="tactic-legend-item is-free">
                  <span className="tactic-swatch" aria-hidden="true" />
                  Free Peoples
                </span>
                <span className="tactic-legend-item is-ally">
                  <span className="tactic-swatch" aria-hidden="true" />
                  Allies / Relief
                </span>
                <span className="tactic-legend-item is-shadow">
                  <span className="tactic-swatch" aria-hidden="true" />
                  Shadow
                </span>
              </div>

              <div className="tactic-transport">
                <button
                  type="button"
                  className="transport-btn"
                  disabled={clampedPhaseIdx <= 0}
                  onClick={() => onStepBattleTactic?.(clampedPhaseIdx - 1)}
                >
                  ‹ Prev
                </button>
                <button
                  type="button"
                  className="btn-primary transport-play"
                  onClick={onToggleBattleTacticPlay}
                >
                  {activeBattleTactic?.playing ? "Pause" : "Play"}
                </button>
                <button
                  type="button"
                  className="transport-btn"
                  disabled={clampedPhaseIdx >= battleTactic.phases.length - 1}
                  onClick={() => onStepBattleTactic?.(clampedPhaseIdx + 1)}
                >
                  Next ›
                </button>
              </div>
            </section>
          )}

          <p className="folio-prose drop-cap">{vm.summary}</p>

          {vm.secondAgeOrigin && (
            <section className="folio-section">
              <h3>
                {vm.secondAgeHeading ?? "Prologue · End of the Second Age"}
              </h3>
              <p className="folio-prose">{vm.secondAgeOrigin}</p>
            </section>
          )}

          <section className="folio-section">
            <h3>{vm.secondHeading}</h3>
            <p className="folio-prose">{vm.secondBody}</p>
          </section>

          {vm.aftermath && (
            <section className="folio-section">
              <h3>
                {vm.aftermathHeading ?? "After the War · The King's Peace"}
              </h3>
              <p className="folio-prose">{vm.aftermath}</p>
            </section>
          )}

          {vm.quote && (
            <blockquote className="folio-quote">“{vm.quote}”</blockquote>
          )}

          {selection.kind === "location" &&
          selection.id === "sunken-numenor" ? (
            <section className="folio-section">
              <h3>Star-Isle Locations</h3>
              <div className="detail-landmarks-list">
                {NUMENOR_LANDMARKS.map((landmark) => {
                  const plate = getChronicleIllustration(
                    "location",
                    landmark.id,
                  );
                  return (
                    <button
                      key={landmark.id}
                      type="button"
                      className="detail-landmark-btn"
                      onClick={() =>
                        onSelect({ kind: "location", id: landmark.id })
                      }
                    >
                      {plate && (
                        <img
                          src={plate.src}
                          alt=""
                          className="detail-landmark-thumb"
                          loading="lazy"
                          decoding="async"
                        />
                      )}
                      <span className="detail-landmark-copy">
                        <span className="detail-landmark-head">
                          <span className="detail-landmark-name">
                            {landmark.name}
                          </span>
                          <span className="detail-landmark-hint">
                            Inspect →
                          </span>
                        </span>
                        <span className="detail-landmark-note">
                          {landmark.note}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : (
            vm.tags &&
            vm.tags.length > 0 && (
              <section className="folio-section">
                <h3>{vm.tagsTitle}</h3>
                <ul className="highlight-list">
                  {vm.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </section>
            )
          )}

          {vm.groups.map(
            (group) =>
              group.chips.length > 0 && (
                <section key={group.title} className="folio-section">
                  <h3>{group.title}</h3>
                  <div className="crosslink-row">
                    {group.chips.map((chip) => (
                      <button
                        key={chip.key}
                        type="button"
                        className="crosslink-chip"
                        onClick={chip.action}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                </section>
              ),
          )}
        </div>
      </aside>

      <IllustrationLightbox
        open={lightboxOpen && Boolean(vm.illustration)}
        eyebrow={vm.eyebrow}
        title={vm.title}
        illustration={vm.illustration}
        defaultMaximized={defaultLightboxMaximized}
        onClose={() => setLightboxKey(null)}
      />
    </>
  );
}
