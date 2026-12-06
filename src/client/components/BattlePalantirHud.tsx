import type { RefObject } from "react";
import { ARCHETYPE_STATS, BATTLE_WORLD_HEIGHT, BATTLE_WORLD_WIDTH } from "../data/battleScenarios.ts";
import { getBattleUnitProfile } from "../data/battleUnits.ts";
import type { BattleAbilityId, BattlePowerId, BattleStance, Point } from "../data/types.ts";
import { type BattleHudSnapshot, STANCE_MODIFIERS } from "../lib/battleSim.ts";
import { PalantirOrbIcon } from "./Heraldry.tsx";

export const PALANTIR_MINIMAP_SIZE = 112;

const STANCE_ORDER: BattleStance[] = ["aggressive", "battle", "defensive"];

interface BattlePalantirHudProps {
  hud: BattleHudSnapshot;
  minimapCanvasRef: RefObject<HTMLCanvasElement | null>;
  aimingPower: BattlePowerId | null;
  tapMoveMode: boolean;
  inspectedOpen: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onMinimapOrder: (worldPoint: Point) => void;
  onSelectCompany: (companyId: string, shiftKey: boolean) => void;
  onSelectAll: () => void;
  onSetStance: (stance: BattleStance) => void;
  onActivateAbility: (id: BattleAbilityId) => void;
  onTriggerPower: (id: BattlePowerId) => void;
  onToggleInspect: () => void;
  onToggleTapMove: () => void;
}

export function BattlePalantirHud({
  hud,
  minimapCanvasRef,
  aimingPower,
  tapMoveMode,
  inspectedOpen,
  collapsed,
  onToggleCollapse,
  onMinimapOrder,
  onSelectCompany,
  onSelectAll,
  onSetStance,
  onActivateAbility,
  onTriggerPower,
  onToggleInspect,
  onToggleTapMove,
}: BattlePalantirHudProps) {
  const isPlaying = hud.phase === "playing";
  const primary = hud.primarySelectedCompany;
  const primaryProfile = primary ? getBattleUnitProfile(primary.unitProfileId) : null;

  const handleMinimapPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isPlaying || (e.button !== 0 && e.button !== 2)) return;
    e.preventDefault();
    const canvas = minimapCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    onMinimapOrder({
      x: nx * BATTLE_WORLD_WIDTH,
      y: ny * BATTLE_WORLD_HEIGHT,
    });
  };

  return (
    <footer
      className={`battle-palantir-hud ${collapsed ? "is-collapsed" : ""}`}
      aria-label="Battlefield Palantír command console"
    >
      {collapsed ? (
        <div className="battle-footer-compact">
          <div className="battle-footer-compact-summary">
            <span className="battle-footer-compact-pill">
              Companies: {hud.selectedCount}/{hud.freeAliveCount}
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
            {hud.abilities.map((ability) => {
              const isActive = ability.activeRemainingSec > 0;
              const onCooldown = !isActive && ability.cooldownRemainingSec > 0;
              return (
                <button
                  key={ability.id}
                  type="button"
                  disabled={!isPlaying || !ability.ready}
                  className={`battle-compact-ability ${isActive ? "is-active" : ""} ${onCooldown ? "is-cooldown" : ""}`}
                  onClick={() => onActivateAbility(ability.id)}
                  title={`${ability.description} (${ability.cooldownSec}s cooldown)`}
                >
                  [{ability.hotkey}] {ability.label}
                </button>
              );
            })}
            {hud.powers.map((power) => {
              const isAiming = aimingPower === power.id;
              const onCooldown = power.cooldownRemainingSec > 0;
              return (
                <button
                  key={power.id}
                  type="button"
                  disabled={!isPlaying || !power.ready}
                  aria-pressed={isAiming}
                  className={`battle-compact-ability ${isAiming ? "is-active" : ""} ${onCooldown ? "is-cooldown" : ""}`}
                  onClick={() => onTriggerPower(power.id)}
                  title={`${power.description} (${power.cooldownSec}s cooldown)`}
                >
                  [{power.hotkey}] {power.label}
                </button>
              );
            })}
          </div>

          <div className="battle-header-actions">
            <button
              type="button"
              className={`battle-tapmove-btn ${tapMoveMode ? "is-active" : ""}`}
              aria-pressed={tapMoveMode}
              onClick={onToggleTapMove}
              title="Enable Tap-Move so left-clicking open ground moves selected companies"
            >
              {tapMoveMode ? "Tap-Move: On" : "Tap-Move"}
            </button>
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
          {/* Left: Bronze Palantír Minimap + Selected Unit Portrait Medallion + Stance Arc */}
          <div className="battle-footer-group battle-palantir-console-group">
            <span className="battle-footer-label">Command</span>
            <div className="battle-palantir-console">
              <div
                className={`palantir-minimap-ring ${hud.phase2Triggered ? "is-phase2" : ""}`}
                title="Palantír Tactical Minimap — click to move selected companies"
              >
                <div
                  className="palantir-jewel-cap"
                  aria-label={hud.phase2Triggered ? "Phase 2 reinforcements arrived" : "Battlefield watch"}
                  title={hud.phase2Triggered ? "Phase II Surge Active" : "Watching the Field"}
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

                <div className="palantir-minimap-foot" aria-label="Battalions on the field">
                  <span>{hud.freeAliveCount} Free</span>
                  <span className="palantir-foot-sep">·</span>
                  <span>{hud.shadowAliveCount} Foe</span>
                </div>
              </div>

              <div className="palantir-command-hub">
                <div className="palantir-medallion-slot">
                  <button
                    type="button"
                    className={`palantir-portrait-medallion ${primary ? `is-${primary.faction}` : "is-empty"} ${inspectedOpen ? "is-inspected" : ""}`}
                    disabled={!primary}
                    onClick={onToggleInspect}
                    title={
                      primary
                        ? `Inspect ${primary.name} Unit Profile Card`
                        : "Select a battalion to inspect"
                    }
                  >
                    {primary && primaryProfile ? (
                      <>
                        <img src={primaryProfile.portraitSrc} alt={primaryProfile.portraitAlt} />
                        {primary.isHero && <span className="medallion-hero-crown">Hero</span>}
                        <span className="medallion-troops">
                          {primary.soldiers}/{primary.maxSoldiers}
                        </span>
                      </>
                    ) : (
                      <span className="medallion-empty-sigil">
                        <PalantirOrbIcon size={22} />
                      </span>
                    )}
                  </button>

                  <div className="palantir-selected-meta">
                    <strong className="palantir-selected-title">
                      {primary
                        ? hud.selectedCount > 1
                          ? `${primary.shortName} (+${hud.selectedCount - 1})`
                          : primary.name
                        : "No Battalion"}
                    </strong>
                    <span className="palantir-selected-sub">
                      {primary && primaryProfile
                        ? `${primaryProfile.factionLabel} · ${ARCHETYPE_STATS[primary.archetype].label}`
                        : "Select unit or press A"}
                    </span>
                    {primary && (
                      <progress
                        className="palantir-selected-hp"
                        value={primary.hp}
                        max={primary.maxHp}
                        aria-label={`${primary.name} health`}
                      />
                    )}
                  </div>
                </div>

                <div className="palantir-stance-cluster" role="group" aria-label="Tactical stances">
                  {STANCE_ORDER.map((stance) => {
                    const spec = STANCE_MODIFIERS[stance];
                    const isActive = hud.selectedStance === stance;
                    return (
                      <button
                        key={stance}
                        type="button"
                        disabled={!isPlaying || hud.selectedCount === 0}
                        aria-pressed={isActive}
                        className={`palantir-stance-btn is-${stance} ${isActive ? "is-active" : ""}`}
                        onClick={() => onSetStance(stance)}
                        title={`[${spec.hotkey}] ${spec.label}: ${spec.effectSummary}`}
                      >
                        <span className="stance-key">[{spec.hotkey}]</span>
                        <span className="stance-name">{spec.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Center: Illustrated Battalion Roster Medallions */}
          <div className="battle-footer-group battle-footer-squads">
            <span className="battle-footer-label">Companies</span>
            <div className="battle-roster-group" role="group" aria-label="Free Peoples companies">
              <button
                type="button"
                className="battle-all-btn"
                onClick={onSelectAll}
                disabled={!isPlaying}
                title="Select all living companies (A)"
              >
                All (A)
              </button>

              <div className="battle-roster-strip">
                {hud.playerCompanies.map((company) => {
                  const profile = getBattleUnitProfile(company.unitProfileId);
                  return (
                    <button
                      key={company.id}
                      type="button"
                      disabled={!company.alive || !isPlaying}
                      className={`battle-roster-medallion is-${company.faction} ${company.selected ? "is-selected" : ""} ${!company.alive ? "is-fallen" : ""}`}
                      onClick={(e) => onSelectCompany(company.id, e.shiftKey)}
                      title={`${company.name} · ${ARCHETYPE_STATS[company.archetype].label} (${company.soldiers}/${company.maxSoldiers}) · ${STANCE_MODIFIERS[company.stance].label}`}
                    >
                      <div className="roster-portrait-wrap">
                        <img src={profile.portraitSrc} alt={profile.portraitAlt} />
                        {company.isHero && <span className="roster-hero-dot" aria-hidden="true" />}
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
                      <span className="roster-medallion-name">{company.shortName}</span>
                      <progress
                        className="battle-squad-hp"
                        value={company.hp}
                        max={company.maxHp}
                        aria-label={`${company.name} health`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: BFME Powers + Orders & Collapse */}
          <div className="battle-footer-side">
            <div className="battle-footer-group battle-footer-abilities">
              <span className="battle-footer-label">Powers</span>
              <div
                className="battle-powers-grid"
                role="group"
                aria-label="Battlefield command abilities and powers"
              >
                {hud.abilities.map((ability) => {
                  const isActive = ability.activeRemainingSec > 0;
                  const onCooldown = !isActive && ability.cooldownRemainingSec > 0;
                  return (
                    <button
                      key={ability.id}
                      type="button"
                      disabled={!isPlaying || !ability.ready}
                      className={`battle-ability-btn ${isActive ? "is-active" : ""} ${onCooldown ? "is-cooldown" : ""}`}
                      onClick={() => onActivateAbility(ability.id)}
                      title={`${ability.label} — ${ability.description} (${ability.cooldownSec}s cooldown)`}
                    >
                      <span className="ability-btn-head">
                        <span className="ability-hotkey">[{ability.hotkey}]</span>
                        <span className="ability-label">{ability.label}</span>
                        <span className="ability-status">
                          {isActive
                            ? `Active ${Math.ceil(ability.activeRemainingSec)}s`
                            : onCooldown
                              ? `CD ${Math.ceil(ability.cooldownRemainingSec)}s`
                              : "Ready"}
                        </span>
                      </span>
                      <span className="ability-effect">{ability.effectSummary}</span>
                    </button>
                  );
                })}

                {hud.powers.map((power) => {
                  const isAiming = aimingPower === power.id;
                  const onCooldown = power.cooldownRemainingSec > 0;
                  return (
                    <button
                      key={power.id}
                      type="button"
                      disabled={!isPlaying || !power.ready}
                      aria-pressed={isAiming}
                      className={`battle-ability-btn is-power ${isAiming ? "is-aiming" : ""} ${onCooldown ? "is-cooldown" : ""}`}
                      onClick={() => onTriggerPower(power.id)}
                      title={`${power.label} — ${power.description} Click battlefield to cast, or press again to auto-cast (${power.cooldownSec}s cooldown).`}
                    >
                      <span className="ability-btn-head">
                        <span className="ability-hotkey">[{power.hotkey}]</span>
                        <span className="ability-label">{power.label}</span>
                        <span className="ability-status">
                          {isAiming
                            ? "Aiming…"
                            : onCooldown
                              ? `CD ${Math.ceil(power.cooldownRemainingSec)}s`
                              : "Ready"}
                        </span>
                      </span>
                      <span className="ability-effect">
                        {isAiming ? "Click ground (or press again)" : power.effectSummary}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="battle-footer-group battle-footer-orders">
              <div className="battle-footer-group-head">
                <span className="battle-footer-label">Orders</span>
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
              <button
                type="button"
                className={`battle-tapmove-btn ${tapMoveMode ? "is-active" : ""}`}
                aria-pressed={tapMoveMode}
                onClick={onToggleTapMove}
                title="Enable Tap-Move so left-clicking open ground moves selected companies (helpful on trackpads)"
              >
                {tapMoveMode ? "Tap-Move: On" : "Tap-Move"}
              </button>
            </div>
          </div>
        </>
      )}
    </footer>
  );
}
