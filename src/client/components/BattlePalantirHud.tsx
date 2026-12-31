import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import {
  ARCHETYPE_STATS,
  BATTLE_WORLD_HEIGHT,
  BATTLE_WORLD_WIDTH,
} from "../data/battleScenarios.ts";
import { getBattleUnitProfile } from "../data/battleUnits.ts";
import type {
  BattleAbilityId,
  BattleHeroSkillId,
  BattlePowerId,
  BattleStance,
  Point,
} from "../data/types.ts";
import {
  type BattleHudSnapshot,
  STANCE_MODIFIERS,
  STANCE_ORDER,
} from "../lib/battleSim.ts";
import { clamp } from "../lib/camera.ts";
import {
  BATTLE_HUD_EXPANDED_THRESHOLD,
  BATTLE_HUD_STORAGE_KEY,
  BATTLE_HUD_TIGHT_THRESHOLD,
  loadStoredDrawerWidth,
  resolveBattleHudHeightSpec,
  saveStoredDrawerWidth,
} from "../lib/drawerLayout.ts";
import { PalantirOrbIcon } from "./Heraldry.tsx";
import { PanelResizeHandle } from "./PanelResizeHandle.tsx";

export const PALANTIR_MINIMAP_SIZE = 66;

type HudHoverTarget =
  | { kind: "stance"; stance: BattleStance }
  | { kind: "ability"; id: BattleAbilityId }
  | { kind: "power"; id: BattlePowerId }
  | { kind: "hero"; id: BattleHeroSkillId }
  | { kind: "landmark"; id: string }
  | null;

interface BattlePalantirHudProps {
  hud: BattleHudSnapshot;
  minimapCanvasRef: RefObject<HTMLCanvasElement | null>;
  aimingPower: BattlePowerId | null;
  tapMoveMode: boolean;
  inspectedOpen: boolean;
  collapsed: boolean;
  maximized?: boolean;
  defaultHoverTarget?: HudHoverTarget;
  onToggleCollapse: () => void;
  onMinimapOrder: (worldPoint: Point, button?: number) => void;
  onSelectCompany: (companyId: string, shiftKey: boolean) => void;
  onSelectAll: () => void;
  onSetStance: (stance: BattleStance) => void;
  onActivateAbility: (id: BattleAbilityId) => void;
  onTriggerPower: (id: BattlePowerId) => void;
  onActivateHeroSkill?: () => void;
  onActivateLandmark?: () => void;
  onToggleInspect: () => void;
  onToggleTapMove: () => void;
}

function formatPctDelta(mult: number): string {
  const pct = Math.round((mult - 1) * 100);
  if (pct === 0) return "Base";
  return pct > 0 ? `+${pct}%` : `${pct}%`;
}

export function BattlePalantirHud({
  hud,
  minimapCanvasRef,
  aimingPower,
  tapMoveMode,
  inspectedOpen,
  collapsed,
  maximized = false,
  defaultHoverTarget = null,
  onToggleCollapse,
  onMinimapOrder,
  onSelectCompany,
  onSelectAll,
  onSetStance,
  onActivateAbility,
  onTriggerPower,
  onActivateHeroSkill,
  onActivateLandmark,
  onToggleInspect,
  onToggleTapMove,
}: BattlePalantirHudProps) {
  const footerRef = useRef<HTMLElement | null>(null);
  const [hoverTarget, setHoverTarget] =
    useState<HudHoverTarget>(defaultHoverTarget);
  const [viewportHeight, setViewportHeight] = useState(() =>
    typeof window !== "undefined" ? window.innerHeight : 900,
  );
  const [customHeight, setCustomHeight] = useState<number | null>(() =>
    loadStoredDrawerWidth(BATTLE_HUD_STORAGE_KEY),
  );
  const heightSpec = useMemo(
    () => resolveBattleHudHeightSpec(customHeight, viewportHeight, maximized),
    [customHeight, viewportHeight, maximized],
  );
  const [liveHeight, setLiveHeight] = useState(heightSpec.height);

  useEffect(() => {
    setLiveHeight(heightSpec.height);
  }, [heightSpec.height]);

  useEffect(() => {
    footerRef.current?.style.setProperty(
      "--battle-hud-height",
      `${liveHeight}px`,
    );
  }, [liveHeight]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onResize = () => setViewportHeight(window.innerHeight);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const handlePreviewHeight = (next: number) => {
    setLiveHeight(
      clamp(Math.round(next), heightSpec.minHeight, heightSpec.maxHeight),
    );
  };

  const handleCommitHeight = (next: number) => {
    const clamped = clamp(
      Math.round(next),
      heightSpec.minHeight,
      heightSpec.maxHeight,
    );
    setLiveHeight(clamped);
    saveStoredDrawerWidth(BATTLE_HUD_STORAGE_KEY, clamped);
    setCustomHeight(clamped);
  };

  const handleResetOrToggleHeight = () => {
    if (Math.abs(liveHeight - heightSpec.defaultHeight) <= 2) {
      handleCommitHeight(heightSpec.expandedHeight);
      return;
    }
    saveStoredDrawerWidth(BATTLE_HUD_STORAGE_KEY, null);
    setCustomHeight(null);
  };

  const isPlaying = hud.phase === "playing";
  const primary = hud.primarySelectedCompany;
  const primaryProfile = primary
    ? getBattleUnitProfile(primary.unitProfileId)
    : null;
  const heightTierClass = collapsed
    ? ""
    : liveHeight >= BATTLE_HUD_EXPANDED_THRESHOLD
      ? "is-hud-expanded"
      : liveHeight < BATTLE_HUD_TIGHT_THRESHOLD
        ? "is-hud-tight"
        : "";

  const hoverHandlers = (target: NonNullable<HudHoverTarget>) => ({
    onMouseEnter: () => setHoverTarget(target),
    onMouseLeave: () => setHoverTarget(null),
  });
  const focusHandlers = (target: NonNullable<HudHoverTarget>) => ({
    onFocus: () => setHoverTarget(target),
    onBlur: () => setHoverTarget(null),
  });

  const tapMoveBtn = (
    <button
      type="button"
      className={`battle-tapmove-btn ${tapMoveMode ? "is-active" : ""}`}
      aria-pressed={tapMoveMode}
      onClick={onToggleTapMove}
      title="Enable Tap-Move so left-clicking open ground moves selected companies (helpful on trackpads)"
    >
      {tapMoveMode ? "Tap-Move: On" : "Tap-Move"}
    </button>
  );

  const handleMinimapPointerDown = (
    e: React.PointerEvent<HTMLCanvasElement>,
  ) => {
    if (!isPlaying || (e.button !== 0 && e.button !== 2)) return;
    const canvas = minimapCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    // Reject clicks outside the circular Palantír orb bezel.
    if ((nx - 0.5) * (nx - 0.5) + (ny - 0.5) * (ny - 0.5) > 0.25) return;
    e.preventDefault();
    const aspectOffset = (1 - BATTLE_WORLD_HEIGHT / BATTLE_WORLD_WIDTH) * 0.5;
    const wyNorm =
      (ny - aspectOffset) / (BATTLE_WORLD_HEIGHT / BATTLE_WORLD_WIDTH);
    const worldPoint = {
      x: Math.min(1, Math.max(0, nx)) * BATTLE_WORLD_WIDTH,
      y: Math.min(1, Math.max(0, wyNorm)) * BATTLE_WORLD_HEIGHT,
    };
    onMinimapOrder(worldPoint, e.button);
  };

  const hudActions = [
    ...hud.abilities.map((a) => {
      const isActive = a.activeRemainingSec > 0;
      const onCd = !isActive && a.cooldownRemainingSec > 0;
      const statusText = isActive
        ? `Active ${Math.ceil(a.activeRemainingSec)}s`
        : onCd
          ? `CD ${Math.ceil(a.cooldownRemainingSec)}s`
          : "Ready";
      return {
        target: { kind: "ability", id: a.id } as const,
        kind: "ability" as const,
        id: a.id,
        label: a.label,
        hotkey: a.hotkey,
        ready: a.ready,
        isActive,
        onCd,
        ariaPressed: undefined as boolean | undefined,
        statusText,
        popoverBadge: statusText,
        metaLine: `Global Ability · ${a.durationSec}s · ${a.cooldownSec}s CD`,
        effectLine: a.effectSummary,
        descLine: a.description,
        onClick: () => onActivateAbility(a.id),
      };
    }),
    ...hud.powers.map((p) => {
      const isAiming = aimingPower === p.id;
      const onCd = p.cooldownRemainingSec > 0;
      const statusText = isAiming
        ? "Aiming…"
        : onCd
          ? `CD ${Math.ceil(p.cooldownRemainingSec)}s`
          : "Ready";
      return {
        target: { kind: "power", id: p.id } as const,
        kind: "power" as const,
        id: p.id,
        label: p.label,
        hotkey: p.hotkey,
        ready: p.ready,
        isActive: isAiming,
        onCd,
        ariaPressed: isAiming,
        statusText,
        popoverBadge: statusText,
        metaLine: `Targeted Ability · ${p.radius}u · ${p.cooldownSec}s CD`,
        effectLine: isAiming
          ? "Click ground (or press again)"
          : p.effectSummary,
        descLine: `${p.description} Click map to cast, or press [${p.hotkey}] again to auto-target.`,
        onClick: () => onTriggerPower(p.id),
      };
    }),
  ];

  useEffect(() => {
    if (!isPlaying) setHoverTarget(null);
    else if (collapsed && hoverTarget?.kind === "stance") setHoverTarget(null);
  }, [isPlaying, collapsed, hoverTarget?.kind]);

  const visibleHoverTarget =
    isPlaying &&
    !(hoverTarget?.kind === "stance" && (collapsed || hud.selectedCount === 0))
      ? hoverTarget
      : null;
  const hoveredStance =
    visibleHoverTarget?.kind === "stance" ? visibleHoverTarget.stance : null;
  const hoveredStanceSpec = hoveredStance
    ? STANCE_MODIFIERS[hoveredStance]
    : null;
  const heroSkill = hud.activeHeroSkill;
  const heroActionMeta = heroSkill
    ? {
        kind: "hero" as const,
        id: heroSkill.id,
        hotkey: "Q" as const,
        label: `${heroSkill.heroName}: ${heroSkill.label}`,
        popoverBadge: heroSkill.contextualReady
          ? "USE NOW!"
          : heroSkill.ready
            ? "Ready"
            : `CD ${Math.ceil(heroSkill.cooldownRemainingSec)}s`,
        metaLine: `Hero Active Skill · ${heroSkill.cooldownSec}s CD`,
        descLine: `${heroSkill.effectSummary} — ${heroSkill.description}`,
      }
    : null;
  const landmark = hud.landmark;
  const landmarkMeta = landmark
    ? {
        kind: "landmark" as const,
        id: landmark.id,
        hotkey: "E" as const,
        label: landmark.actionLabel,
        popoverBadge: landmark.ready
          ? "READY!"
          : `${Math.round(landmark.chargeProgress * 100)}%${landmark.guardActive ? " (+)" : ""}`,
        metaLine: `Battlefield Landmark · ${landmark.guardActive ? "Guarded (1.75× Charge)" : "Auto-Charging"}`,
        descLine: `${landmark.label}: ${landmark.summary}`,
      }
    : null;
  const hoveredAction =
    visibleHoverTarget && visibleHoverTarget.kind === "hero"
      ? heroActionMeta
      : visibleHoverTarget && visibleHoverTarget.kind === "landmark"
        ? landmarkMeta
        : visibleHoverTarget && visibleHoverTarget.kind !== "stance"
          ? (hudActions.find(
              (item) =>
                item.kind === visibleHoverTarget.kind &&
                item.id === visibleHoverTarget.id,
            ) ?? null)
          : null;
  const isSingleColRoster = hud.playerCompanies.length <= 3;

  return (
    <footer
      ref={footerRef}
      className={`battle-palantir-hud ${collapsed ? "is-collapsed" : ""} ${heightTierClass} ${hud.playerSide === "shadow" ? "is-shadow-command" : ""}`}
      aria-label="Battlefield Palantír command console"
      onMouseLeave={() => setHoverTarget(null)}
    >
      {!collapsed && (
        <PanelResizeHandle
          edge="top"
          panelLabel="battle command bar"
          height={liveHeight}
          minHeight={heightSpec.minHeight}
          maxHeight={heightSpec.maxHeight}
          defaultHeight={heightSpec.defaultHeight}
          onPreviewHeight={handlePreviewHeight}
          onCommitHeight={handleCommitHeight}
          onResetHeight={handleResetOrToggleHeight}
        />
      )}
      {hoveredStance && hoveredStanceSpec && (
        <aside
          className={`battle-hud-popover is-left is-stance is-${hoveredStance}`}
          role="tooltip"
          aria-label={`${hoveredStanceSpec.label} stance details`}
        >
          <div className="hud-popover-head">
            <strong>
              [{hoveredStanceSpec.hotkey}] {hoveredStanceSpec.label} Stance
            </strong>
            <span className="hud-popover-badge">
              {hoveredStance === "aggressive"
                ? "Offensive"
                : hoveredStance === "defensive"
                  ? "Defensive"
                  : "Balanced"}
            </span>
          </div>
          <div className="hud-popover-stats">
            <span>Attack: {formatPctDelta(hoveredStanceSpec.attackMult)}</span>
            <span>Speed: {formatPctDelta(hoveredStanceSpec.speedMult)}</span>
            <span>
              Dmg Taken: {formatPctDelta(hoveredStanceSpec.damageTakenMult)}
            </span>
          </div>
          <p className="hud-popover-desc">{hoveredStanceSpec.pursuitSummary}</p>
        </aside>
      )}

      {hoveredAction && (
        <aside
          className={`battle-hud-popover is-right is-${hoveredAction.kind}`}
          role="tooltip"
          aria-label={`${hoveredAction.label} details`}
        >
          <div className="hud-popover-head">
            <strong>
              [{hoveredAction.hotkey}] {hoveredAction.label}
            </strong>
            <span className="hud-popover-badge">
              {hoveredAction.popoverBadge}
            </span>
          </div>
          <p className="hud-popover-meta">{hoveredAction.metaLine}</p>
          <p className="hud-popover-desc">{hoveredAction.descLine}</p>
        </aside>
      )}

      {collapsed ? (
        <div className="battle-footer-compact">
          <div className="battle-footer-compact-summary">
            <span className="battle-footer-compact-pill">
              Companies: {hud.selectedCount}/{hud.playerAliveCount}
            </span>
            <button
              type="button"
              className="battle-all-btn"
              onClick={onSelectAll}
              disabled={!isPlaying}
              title="Select all living companies (A)"
            >
              All (A)
            </button>
            {heroSkill && (
              <span
                className="hud-compact-slot"
                {...hoverHandlers({ kind: "hero", id: heroSkill.id })}
              >
                <button
                  type="button"
                  disabled={!isPlaying || !heroSkill.ready}
                  className={`battle-compact-ability is-hero ${heroSkill.contextualReady ? "is-context-ready" : ""} ${!heroSkill.ready ? "is-cooldown" : ""}`}
                  onClick={(e) => {
                    if (e.detail === 0) setHoverTarget(null);
                    onActivateHeroSkill?.();
                  }}
                  {...focusHandlers({ kind: "hero", id: heroSkill.id })}
                >
                  [Q] {heroSkill.label}
                </button>
              </span>
            )}
            {landmark && (
              <span
                className="hud-compact-slot"
                {...hoverHandlers({ kind: "landmark", id: landmark.id })}
              >
                <button
                  type="button"
                  disabled={!isPlaying || !landmark.ready}
                  className={`battle-compact-ability is-landmark ${landmark.ready ? "is-context-ready" : "is-cooldown"}`}
                  onClick={(e) => {
                    if (e.detail === 0) setHoverTarget(null);
                    onActivateLandmark?.();
                  }}
                  {...focusHandlers({ kind: "landmark", id: landmark.id })}
                >
                  [E] {landmark.shortLabel}{" "}
                  {landmark.ready
                    ? "READY"
                    : `${Math.round(landmark.chargeProgress * 100)}%`}
                </button>
              </span>
            )}
            {hudActions.map((act) => (
              <span
                key={act.id}
                className="hud-compact-slot"
                {...hoverHandlers(act.target)}
              >
                <button
                  type="button"
                  disabled={!isPlaying || !act.ready}
                  aria-pressed={act.ariaPressed}
                  className={`battle-compact-ability ${act.isActive ? "is-active" : ""} ${act.onCd ? "is-cooldown" : ""}`}
                  onClick={(e) => {
                    if (e.detail === 0) setHoverTarget(null);
                    act.onClick();
                  }}
                  {...focusHandlers(act.target)}
                >
                  [{act.hotkey}] {act.label}
                </button>
              </span>
            ))}
          </div>

          <div className="battle-header-actions">
            {tapMoveBtn}
            <button
              type="button"
              className="battle-ctrl-btn battle-collapse-btn"
              onClick={onToggleCollapse}
              aria-label="Expand command bar"
              title="Expand command bar"
            >
              ▲
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="battle-footer-group battle-palantir-console-group">
            <div className="battle-footer-group-head">
              <span className="battle-footer-label">Command</span>
              {tapMoveBtn}
            </div>
            <div className="battle-palantir-console">
              <div className="palantir-minimap-stack">
                <div
                  className={`palantir-minimap-ring ${hud.phase2Triggered ? "is-phase2" : ""}`}
                  title="Palantír Tactical Minimap — click to move selected companies"
                >
                  <div
                    className="palantir-jewel-cap"
                    aria-label={
                      hud.phase2Triggered
                        ? "Phase 2 reinforcements arrived"
                        : "Battlefield watch"
                    }
                    title={
                      hud.phase2Triggered
                        ? "Phase II Surge Active"
                        : "Watching the Field"
                    }
                  >
                    <PalantirOrbIcon size={13} />
                  </div>

                  <canvas
                    ref={minimapCanvasRef}
                    width={PALANTIR_MINIMAP_SIZE}
                    height={PALANTIR_MINIMAP_SIZE}
                    className="palantir-minimap-canvas"
                    aria-label="Palantír battlefield minimap"
                    onContextMenu={(e) => e.preventDefault()}
                    onPointerDown={handleMinimapPointerDown}
                  />
                </div>

                <div
                  className="palantir-minimap-foot"
                  aria-label="Battalions on the field"
                >
                  <span>{hud.freeAliveCount} Free</span>
                  <span className="palantir-foot-sep">·</span>
                  <span>{hud.shadowAliveCount} Shadow</span>
                </div>
              </div>

              <div className="palantir-command-hub">
                <div className="palantir-medallion-slot">
                  <button
                    type="button"
                    className={`palantir-portrait-medallion ${primary ? `is-${primary.faction}` : "is-empty"} ${inspectedOpen ? "is-inspected" : ""}`}
                    disabled={!primary || !isPlaying}
                    aria-pressed={inspectedOpen}
                    aria-label={
                      primary
                        ? `Inspect ${primary.name} details`
                        : "Select a battalion to inspect"
                    }
                    onClick={onToggleInspect}
                    title={
                      primary
                        ? `Inspect ${primary.name} Unit Profile Card`
                        : "Select a battalion to inspect"
                    }
                  >
                    {primary && primaryProfile ? (
                      <img
                        src={primaryProfile.portraitSrc}
                        alt={primaryProfile.portraitAlt}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <span className="medallion-empty-sigil">
                        <PalantirOrbIcon size={22} />
                      </span>
                    )}
                  </button>

                  <div className="palantir-selected-meta">
                    <div className="palantir-selected-head">
                      <strong className="palantir-selected-title">
                        {primary
                          ? hud.selectedCount > 1
                            ? `${primary.shortName} (+${hud.selectedCount - 1})`
                            : primary.name
                          : "No Battalion"}
                      </strong>
                      {primary?.isHero && (
                        <span className="medallion-hero-crown">Hero</span>
                      )}
                    </div>
                    <span className="palantir-selected-sub">
                      {primary && primaryProfile
                        ? `${primaryProfile.factionLabel} · ${ARCHETYPE_STATS[primary.archetype].label}`
                        : "Select unit or press A"}
                    </span>
                    {primary && (
                      <div className="palantir-selected-hp-row">
                        <progress
                          className="palantir-selected-hp"
                          value={primary.hp}
                          max={primary.maxHp}
                          aria-label={`${primary.name} health`}
                        />
                        <span
                          className="medallion-troops"
                          aria-label={`${primary.soldiers} of ${primary.maxSoldiers} troops remaining`}
                        >
                          {primary.soldiers}/{primary.maxSoldiers}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div
                  className="palantir-stance-cluster"
                  role="group"
                  aria-label="Tactical stances"
                >
                  {STANCE_ORDER.map((stance) => {
                    const spec = STANCE_MODIFIERS[stance];
                    const isActive = hud.selectedStance === stance;
                    const target = { kind: "stance", stance } as const;
                    return (
                      <div
                        key={stance}
                        className="palantir-stance-slot"
                        {...hoverHandlers(target)}
                      >
                        <button
                          type="button"
                          disabled={!isPlaying || hud.selectedCount === 0}
                          aria-pressed={isActive}
                          className={`palantir-stance-btn is-${stance} ${isActive ? "is-active" : ""}`}
                          onClick={() => onSetStance(stance)}
                          {...focusHandlers(target)}
                        >
                          <span className="stance-key">[{spec.hotkey}]</span>
                          <span className="stance-name">{spec.label}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>

                {heroSkill && (
                  <div
                    className="palantir-hero-skill-slot"
                    {...hoverHandlers({ kind: "hero", id: heroSkill.id })}
                  >
                    <button
                      type="button"
                      disabled={!isPlaying || !heroSkill.ready}
                      className={`palantir-hero-skill-btn ${heroSkill.contextualReady ? "is-context-ready" : ""} ${!heroSkill.ready ? "is-cooldown" : ""}`}
                      onClick={(e) => {
                        if (e.detail === 0) setHoverTarget(null);
                        onActivateHeroSkill?.();
                      }}
                      {...focusHandlers({ kind: "hero", id: heroSkill.id })}
                    >
                      <span className="hero-skill-head">
                        <span className="hero-skill-hotkey">[Q]</span>{" "}
                        <span className="hero-skill-name">
                          {heroSkill.heroName}: {heroSkill.label}
                        </span>
                      </span>
                      <span className="hero-skill-status">
                        {heroActionMeta?.popoverBadge}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="battle-footer-group battle-footer-squads">
            <div className="battle-footer-group-head">
              <span className="battle-footer-label">
                {hud.playerSide === "shadow" ? "Shadow Host" : "Companies"}
              </span>
              <button
                type="button"
                className="battle-all-btn"
                onClick={onSelectAll}
                disabled={!isPlaying}
                title="Select all living companies (A)"
              >
                All (A)
              </button>
            </div>
            <div
              className={`battle-roster-strip ${isSingleColRoster ? "is-cols-1" : "is-cols-2"}`}
              role="group"
              aria-label={
                hud.playerSide === "shadow"
                  ? "Shadow companies"
                  : "Free Peoples companies"
              }
            >
              {hud.playerCompanies.map((company, idx) => {
                const profile = getBattleUnitProfile(company.unitProfileId);
                const useFullName =
                  isSingleColRoster ||
                  (hud.playerCompanies.length % 2 === 1 &&
                    idx === hud.playerCompanies.length - 1);
                return (
                  <button
                    key={company.id}
                    type="button"
                    disabled={!company.alive || !isPlaying}
                    className={`battle-roster-medallion is-${company.faction} ${company.selected ? "is-selected" : ""} ${company.alive && company.underAttack ? "is-under-attack" : ""} ${!company.alive ? "is-fallen" : ""}`}
                    onClick={(e) => onSelectCompany(company.id, e.shiftKey)}
                    title={`${company.name} · ${ARCHETYPE_STATS[company.archetype].label} (${company.soldiers}/${company.maxSoldiers}) · ${STANCE_MODIFIERS[company.stance].label}`}
                  >
                    <div className="roster-portrait-wrap">
                      <img
                        src={profile.portraitSrc}
                        alt={profile.portraitAlt}
                        loading="lazy"
                        decoding="async"
                      />
                      {company.isHero && (
                        <span className="roster-hero-dot" aria-hidden="true" />
                      )}
                      {company.alive && company.stance !== "battle" && (
                        <span
                          className={`roster-stance-pip is-${company.stance}`}
                          aria-hidden="true"
                        />
                      )}
                      <span className="roster-count-badge">
                        {company.alive ? company.soldiers : "0"}
                      </span>
                    </div>
                    <span className="roster-medallion-meta">
                      <span className="roster-medallion-name">
                        {useFullName ? company.name : company.shortName}
                      </span>
                      <progress
                        className="battle-squad-hp"
                        value={company.hp}
                        max={company.maxHp}
                        aria-label={`${company.name} health`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="battle-footer-group battle-footer-abilities">
            <div className="battle-footer-group-head">
              <div className="battle-footer-label-row">
                <span className="battle-footer-label">Abilities</span>
                <span className="battle-abilities-hint">
                  1–2 Global · 3–4 Aim · E Landmark
                </span>
              </div>
              <div className="battle-header-actions">
                {landmark && (
                  <span
                    className="hud-compact-slot"
                    {...hoverHandlers({ kind: "landmark", id: landmark.id })}
                  >
                    <button
                      type="button"
                      disabled={!isPlaying || !landmark.ready}
                      className={`battle-landmark-hud-btn ${landmark.ready ? "is-ready" : ""} ${landmark.guardActive ? "is-guarded" : ""}`}
                      onClick={(e) => {
                        if (e.detail === 0) setHoverTarget(null);
                        onActivateLandmark?.();
                      }}
                      title={`${landmark.label} — ${landmark.summary}`}
                      {...focusHandlers({ kind: "landmark", id: landmark.id })}
                    >
                      <span>[E] {landmark.shortLabel}</span>
                      <span className="landmark-hud-pct">
                        {landmark.ready
                          ? "READY"
                          : `${Math.round(landmark.chargeProgress * 100)}%`}
                      </span>
                    </button>
                  </span>
                )}
                <button
                  type="button"
                  className="battle-ctrl-btn battle-collapse-btn"
                  onClick={onToggleCollapse}
                  aria-label="Collapse command bar"
                  title="Collapse command bar"
                >
                  ▼
                </button>
              </div>
            </div>
            <div
              className="battle-powers-grid"
              role="group"
              aria-label="Battlefield abilities"
            >
              {hudActions.map((act) => (
                <div
                  key={act.id}
                  className="battle-power-slot"
                  {...hoverHandlers(act.target)}
                >
                  <button
                    type="button"
                    disabled={!isPlaying || !act.ready}
                    aria-pressed={act.ariaPressed}
                    className={`battle-ability-btn ${act.kind === "power" ? "is-power" : ""} ${act.isActive ? (act.kind === "power" ? "is-aiming" : "is-active") : ""} ${act.onCd ? "is-cooldown" : ""}`}
                    onClick={(e) => {
                      if (e.detail === 0) setHoverTarget(null);
                      act.onClick();
                    }}
                    {...focusHandlers(act.target)}
                  >
                    <span className="ability-btn-head">
                      <span className="ability-title">
                        <span className="ability-hotkey">[{act.hotkey}]</span>{" "}
                        <span className="ability-label">{act.label}</span>
                      </span>
                      <span className="ability-status">{act.statusText}</span>
                    </span>
                    <span className="ability-effect">{act.effectLine}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </footer>
  );
}
