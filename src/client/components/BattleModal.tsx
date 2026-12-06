import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BATTLE_SCENARIO_BY_ID,
  BATTLE_SCENARIOS,
  BATTLE_WORLD_HEIGHT,
  BATTLE_WORLD_WIDTH,
  PELENNOR_SCENARIO,
} from "../data/battleScenarios.ts";
import type {
  BattleAbilityId,
  BattlePowerId,
  BattleScenario,
  BattleSpeed,
  BattleStance,
  BattleState,
  Point,
} from "../data/types.ts";
import {
  type BattleRenderInteraction,
  renderBattleCanvas,
  renderBattleMinimap,
} from "../lib/battleRenderer.ts";
import {
  type BattleHudSnapshot,
  type BattleRect,
  activateBattleAbility,
  castBattlePower,
  clearSelection,
  createBattleState,
  drainPendingSfx,
  extractBattleHud,
  extractCompanySnapshot,
  findBestPowerTarget,
  findCompanyAtPoint,
  issueAttackObjectiveOrder,
  issueAttackOrder,
  issueMoveOrder,
  selectAllPlayerCompanies,
  selectCompaniesAtPoint,
  selectCompaniesInRect,
  selectCompanyById,
  setBattleSpeed,
  setSelectedStance,
  startBattle,
  stepBattleState,
  togglePause,
} from "../lib/battleSim.ts";
import { useModalEscape } from "../hooks/useModalEscape.ts";
import { BattlePalantirHud, PALANTIR_MINIMAP_SIZE } from "./BattlePalantirHud.tsx";
import {
  BattleUnitCard,
  buildUnitCardDataFromHud,
  buildUnitCardDataFromSpawn,
} from "./BattleUnitCard.tsx";
import { BattleSwordsIcon } from "./Heraldry.tsx";

interface BattleModalProps {
  open: boolean;
  battleId: string | null;
  onSelectBattle?: (battleId: string) => void;
  onClose: () => void;
}

interface DragGesture {
  pointerId: number;
  startClientX: number;
  startClientY: number;
  startWorld: Point;
  isMarquee: boolean;
}

function formatClock(totalSec: number): string {
  const whole = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function BattleModal({
  open,
  battleId,
  onSelectBattle,
  onClose,
}: BattleModalProps) {
  const [internalBattleId, setInternalBattleId] = useState(
    battleId ?? PELENNOR_SCENARIO.battleId,
  );
  useEffect(() => {
    if (battleId) setInternalBattleId(battleId);
  }, [battleId]);

  const activeBattleKey = onSelectBattle
    ? (battleId ?? PELENNOR_SCENARIO.battleId)
    : internalBattleId;
  const scenario: BattleScenario =
    BATTLE_SCENARIO_BY_ID.get(activeBattleKey) ?? PELENNOR_SCENARIO;

  const handleSwitchBattle = (nextId: string) => {
    if (onSelectBattle) onSelectBattle(nextId);
    else setInternalBattleId(nextId);
  };

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const simRef = useRef<BattleState>(createBattleState(scenario));
  const interactionRef = useRef<BattleRenderInteraction>({
    hoveredCompanyId: null,
    marqueeRect: null,
    aimingPower: null,
    hoverWorldPoint: null,
  });
  const dragRef = useRef<DragGesture | null>(null);
  const aimingPowerRef = useRef<BattlePowerId | null>(null);

  const [hud, setHud] = useState<BattleHudSnapshot>(() => extractBattleHud(simRef.current, scenario));
  const [tapMoveMode, setTapMoveMode] = useState(false);
  const [aimingPower, setAimingPower] = useState<BattlePowerId | null>(null);
  const [hoveredCompanyId, setHoveredCompanyId] = useState<string | null>(null);
  const [inspectedOpen, setInspectedOpen] = useState(false);
  const [headerCollapsed, setHeaderCollapsed] = useState(false);
  const [footerCollapsed, setFooterCollapsed] = useState(false);

  const briefingCards = useMemo(() => {
    const seen = new Set<string>();
    const cards = [];
    for (const spawn of [...scenario.startingCompanies, ...scenario.phase2Companies]) {
      if (spawn.side !== "free") continue;
      const key = `${spawn.unitProfileId}:${Boolean(spawn.isHero)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      cards.push(buildUnitCardDataFromSpawn(spawn));
      if (cards.length >= 3) break;
    }
    return cards;
  }, [scenario]);

  const flushSfx = useCallback(() => {
    drainPendingSfx(simRef.current);
  }, []);

  const drawFrame = useCallback(() => {
    const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        const targetW = Math.round(BATTLE_WORLD_WIDTH * dpr);
        const targetH = Math.round(BATTLE_WORLD_HEIGHT * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        renderBattleCanvas(ctx, simRef.current, scenario, interactionRef.current);
      }
    }

    const minimap = minimapCanvasRef.current;
    if (minimap) {
      const mctx = minimap.getContext("2d");
      if (mctx) {
        const targetMini = Math.round(PALANTIR_MINIMAP_SIZE * dpr);
        if (minimap.width !== targetMini || minimap.height !== targetMini) {
          minimap.width = targetMini;
          minimap.height = targetMini;
        }
        mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        renderBattleMinimap(mctx, simRef.current, scenario, PALANTIR_MINIMAP_SIZE);
      }
    }
  }, [scenario]);

  const clearAimingMode = useCallback(() => {
    aimingPowerRef.current = null;
    interactionRef.current.aimingPower = null;
    setAimingPower(null);
  }, []);

  const syncHudAndDraw = useCallback(() => {
    flushSfx();
    setHud(extractBattleHud(simRef.current, scenario));
    drawFrame();
  }, [drawFrame, flushSfx, scenario]);

  const resetBattle = useCallback(
    (autoStart = false) => {
      const fresh = createBattleState(scenario);
      if (autoStart) startBattle(fresh);
      simRef.current = fresh;
      interactionRef.current = {
        hoveredCompanyId: null,
        marqueeRect: null,
        aimingPower: null,
        hoverWorldPoint: null,
      };
      dragRef.current = null;
      aimingPowerRef.current = null;
      setAimingPower(null);
      setHoveredCompanyId(null);
      setInspectedOpen(false);
      syncHudAndDraw();
    },
    [scenario, syncHudAndDraw],
  );

  const handleModalEscape = useCallback(() => {
    if (aimingPowerRef.current) {
      clearAimingMode();
      drawFrame();
      return;
    }
    if (inspectedOpen) {
      setInspectedOpen(false);
      return;
    }
    onClose();
  }, [clearAimingMode, drawFrame, inspectedOpen, onClose]);

  useModalEscape(open, handleModalEscape, closeBtnRef);

  // Reset simulation cleanly whenever modal opens for a scenario
  useEffect(() => {
    if (!open) return;
    resetBattle(false);
  }, [open, scenario.id, resetBattle]);

  // Auto-pause if user switches browser tabs during active combat
  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    const onVisibilityChange = () => {
      if (document.hidden && simRef.current.phase === "playing" && !simRef.current.paused) {
        togglePause(simRef.current);
        syncHudAndDraw();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [open, syncHudAndDraw]);

  // 60 FPS simulation & render loop while modal is open
  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    let lastTime = performance.now();
    let lastHudSync = lastTime;
    let frameId = 0;

    drawFrame();

    const tick = (now: number) => {
      const rawDt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const state = simRef.current;
      const prevPhase = state.phase;
      const prevPhase2 = state.phase2Triggered;

      if (state.phase === "playing" && !state.paused) {
        stepBattleState(state, rawDt, scenario);
      }

      flushSfx();
      drawFrame();

      const phaseChanged =
        state.phase !== prevPhase || state.phase2Triggered !== prevPhase2;
      if (phaseChanged || now - lastHudSync >= 100) {
        lastHudSync = now;
        setHud(extractBattleHud(state, scenario));
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [open, scenario, drawFrame, flushSfx]);

  const handleTriggerPower = useCallback(
    (powerId: BattlePowerId) => {
      const state = simRef.current;
      if (state.phase !== "playing") return;
      const power = state.powers[powerId];
      if (!power || power.cooldownRemainingSec > 0) return;

      if (aimingPowerRef.current === powerId) {
        const fallbackPt = findBestPowerTarget(state, powerId, scenario);
        castBattlePower(state, powerId, fallbackPt, scenario);
        clearAimingMode();
        syncHudAndDraw();
        return;
      }

      aimingPowerRef.current = powerId;
      interactionRef.current.aimingPower = powerId;
      setAimingPower(powerId);
      drawFrame();
    },
    [clearAimingMode, drawFrame, scenario, syncHudAndDraw],
  );

  const handleSetStance = useCallback(
    (stance: BattleStance) => {
      if (setSelectedStance(simRef.current, stance)) {
        syncHudAndDraw();
      }
    },
    [syncHudAndDraw],
  );

  // Modal keyboard controls (captured so atlas shortcuts behind the modal stay quiet)
  useEffect(() => {
    if (!open || typeof window === "undefined") return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")
      ) {
        return;
      }

      const state = simRef.current;
      const lower = e.key.toLowerCase();
      if (e.key === " " && state.phase === "playing") {
        e.preventDefault();
        e.stopPropagation();
        togglePause(state);
        syncHudAndDraw();
      } else if (e.key === "1" && state.phase === "playing") {
        e.preventDefault();
        e.stopPropagation();
        activateBattleAbility(state, "horn");
        syncHudAndDraw();
      } else if (e.key === "2" && state.phase === "playing") {
        e.preventDefault();
        e.stopPropagation();
        activateBattleAbility(state, "shield-wall");
        syncHudAndDraw();
      } else if (e.key === "3" && state.phase === "playing") {
        e.preventDefault();
        e.stopPropagation();
        handleTriggerPower("heal-ring");
      } else if (e.key === "4" && state.phase === "playing") {
        e.preventDefault();
        e.stopPropagation();
        handleTriggerPower("arrow-volley");
      } else if (lower === "z" && state.phase === "playing") {
        e.preventDefault();
        e.stopPropagation();
        handleSetStance("aggressive");
      } else if (lower === "x" && state.phase === "playing") {
        e.preventDefault();
        e.stopPropagation();
        handleSetStance("battle");
      } else if (lower === "c" && state.phase === "playing") {
        e.preventDefault();
        e.stopPropagation();
        handleSetStance("defensive");
      } else if (lower === "a" && state.phase === "playing") {
        e.preventDefault();
        e.stopPropagation();
        selectAllPlayerCompanies(state);
        syncHudAndDraw();
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [open, syncHudAndDraw, handleTriggerPower, handleSetStance]);

  const toWorldPoint = (clientX: number, clientY: number): Point | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * BATTLE_WORLD_WIDTH,
      y: ((clientY - rect.top) / rect.height) * BATTLE_WORLD_HEIGHT,
    };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const state = simRef.current;
    if (state.phase !== "playing") return;
    const pt = toWorldPoint(e.clientX, e.clientY);
    if (!pt) return;

    // BFME Spell Aiming Mode: left-click casts at target point; right-click cancels aiming
    if (aimingPowerRef.current) {
      e.preventDefault();
      if (e.button === 2) {
        clearAimingMode();
        drawFrame();
        return;
      }
      if (e.button === 0) {
        castBattlePower(state, aimingPowerRef.current, pt, scenario);
        clearAimingMode();
        syncHudAndDraw();
        return;
      }
    }

    // Right-click orders move, focus-fire, or assault objective immediately
    if (e.button === 2) {
      e.preventDefault();
      const enemy = findCompanyAtPoint(state, pt, "shadow", 14);
      const hitObjective =
        scenario.objective.mode === "assault" &&
        Math.hypot(pt.x - scenario.objective.x, pt.y - scenario.objective.y) <=
          scenario.objective.radius + 14;
      if (enemy) {
        issueAttackOrder(state, enemy.id);
      } else if (hitObjective) {
        issueAttackObjectiveOrder(state, scenario);
      } else {
        issueMoveOrder(state, pt, scenario);
      }
      syncHudAndDraw();
      return;
    }

    if (e.button !== 0) return;

    dragRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startWorld: pt,
      isMarquee: false,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without active pointer capture
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const state = simRef.current;
    const pt = toWorldPoint(e.clientX, e.clientY);
    if (!pt) return;

    interactionRef.current.hoverWorldPoint = pt;

    const drag = dragRef.current;
    if (drag && drag.pointerId === e.pointerId && state.phase === "playing") {
      const distPx = Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY);
      if (distPx > 7) {
        drag.isMarquee = true;
        const rect: BattleRect = {
          x1: drag.startWorld.x,
          y1: drag.startWorld.y,
          x2: pt.x,
          y2: pt.y,
        };
        interactionRef.current.marqueeRect = rect;
      }
    }

    const hovered =
      findCompanyAtPoint(state, pt, "free", 10) ?? findCompanyAtPoint(state, pt, "shadow", 10);
    const nextHoverId = hovered?.id ?? null;
    if (nextHoverId !== interactionRef.current.hoveredCompanyId) {
      interactionRef.current.hoveredCompanyId = nextHoverId;
      setHoveredCompanyId(nextHoverId);
    }
  };

  const handleCanvasPointerLeave = () => {
    interactionRef.current.hoverWorldPoint = null;
    if (interactionRef.current.hoveredCompanyId !== null) {
      interactionRef.current.hoveredCompanyId = null;
      setHoveredCompanyId(null);
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const state = simRef.current;
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;

    const pt = toWorldPoint(e.clientX, e.clientY);
    const marquee = interactionRef.current.marqueeRect;
    interactionRef.current.marqueeRect = null;

    if (state.phase !== "playing" || !pt) {
      drawFrame();
      return;
    }

    if (drag.isMarquee && marquee) {
      selectCompaniesInRect(state, marquee, e.shiftKey);
      syncHudAndDraw();
      return;
    }

    // Tap / Click interaction
    const friendly = findCompanyAtPoint(state, pt, "free", 12);
    if (friendly) {
      selectCompaniesAtPoint(state, pt, e.shiftKey);
      syncHudAndDraw();
      return;
    }

    const enemy = findCompanyAtPoint(state, pt, "shadow", 12);
    const hasSelected = state.companies.some((c) => c.side === "free" && c.hp > 0 && c.selected);
    const hitObjective =
      scenario.objective.mode === "assault" &&
      Math.hypot(pt.x - scenario.objective.x, pt.y - scenario.objective.y) <=
        scenario.objective.radius + 14;
    if (enemy && hasSelected) {
      issueAttackOrder(state, enemy.id);
      syncHudAndDraw();
      return;
    }
    if (hitObjective && hasSelected) {
      issueAttackObjectiveOrder(state, scenario);
      syncHudAndDraw();
      return;
    }

    if (hasSelected && (tapMoveMode || e.pointerType === "touch")) {
      issueMoveOrder(state, pt, scenario);
      syncHudAndDraw();
      return;
    }

    if (!e.shiftKey) {
      clearSelection(state);
      syncHudAndDraw();
    }
  };

  const handleCanvasPointerCancel = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current?.pointerId === e.pointerId) {
      dragRef.current = null;
    }
    if (interactionRef.current.marqueeRect) {
      interactionRef.current.marqueeRect = null;
      drawFrame();
    }
  };

  const handleTogglePause = () => {
    togglePause(simRef.current);
    syncHudAndDraw();
  };

  const handleSpeedToggle = () => {
    const next: BattleSpeed = simRef.current.speed === 1 ? 2 : 1;
    setBattleSpeed(simRef.current, next);
    syncHudAndDraw();
  };

  const handleAbility = (id: BattleAbilityId) => {
    activateBattleAbility(simRef.current, id);
    syncHudAndDraw();
  };

  const handleSelectSquadPill = (companyId: string, shiftKey: boolean) => {
    selectCompanyById(simRef.current, companyId, shiftKey);
    syncHudAndDraw();
  };

  const handleSelectAll = () => {
    selectAllPlayerCompanies(simRef.current);
    syncHudAndDraw();
  };

  const handleMinimapOrder = (worldPoint: Point) => {
    const state = simRef.current;
    if (state.phase !== "playing") return;
    if (aimingPowerRef.current) {
      castBattlePower(state, aimingPowerRef.current, worldPoint, scenario);
      clearAimingMode();
      syncHudAndDraw();
      return;
    }
    if (!state.companies.some((c) => c.side === "free" && c.hp > 0 && c.selected)) {
      selectAllPlayerCompanies(state);
    }
    issueMoveOrder(state, worldPoint, scenario);
    syncHudAndDraw();
  };

  const handleBeginBattle = () => {
    startBattle(simRef.current);
    syncHudAndDraw();
  };

  if (!open) return null;

  const hoveredCompany =
    hud.phase === "playing" && !aimingPower
      ? extractCompanySnapshot(simRef.current, hoveredCompanyId)
      : null;

  const objectiveText =
    hud.objectiveMode === "survive"
      ? `${formatClock(hud.objectiveHp)} left`
      : `${hud.objectiveHp} / ${hud.objectiveMaxHp}`;

  return (
    <div
      className="folio-lightbox-backdrop battle-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`battle-dialog parchment-panel ${hud.phase !== "playing" ? "is-overlay-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={`${scenario.title} War Table`}
      >
        <header className={`battle-header ${headerCollapsed ? "is-collapsed" : ""}`}>
          {headerCollapsed ? (
            <div className="battle-header-compact">
              <span className="battle-compact-title">{scenario.title}</span>
              <span className="battle-compact-sep" aria-hidden="true">·</span>
              <span className="battle-compact-stat" title={hud.objectiveLabel}>
                {hud.objectiveLabel}: {objectiveText}
              </span>
              <span className="battle-compact-sep" aria-hidden="true">·</span>
              <span className="battle-compact-forces">
                <span className="force-free">Free {hud.freeAliveCount}</span>
                <span className="force-sep">vs</span>
                <span className="force-shadow">Shadow {hud.shadowAliveCount}</span>
              </span>
              <span className="battle-compact-sep" aria-hidden="true">·</span>
              <span className="battle-clock" aria-label="Battle elapsed time">
                {formatClock(hud.elapsedSec)}
              </span>
            </div>
          ) : (
            <>
              <div className="battle-header-group battle-header-battle">
                <span className="battle-crest" aria-hidden="true">
                  <BattleSwordsIcon size={16} />
                </span>
                <div className="battle-identity-stack">
                  <span className="battle-header-label">War Table · {scenario.dateLabel}</span>
                  <h2 className="sr-only">{scenario.title}</h2>
                  <select
                    className="battle-switcher"
                    aria-label="Choose Third Age battle"
                    value={scenario.battleId}
                    onChange={(e) => handleSwitchBattle(e.target.value)}
                  >
                    {BATTLE_SCENARIOS.map((item) => (
                      <option key={item.battleId} value={item.battleId}>
                        {item.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="battle-header-group battle-header-status" aria-label="Battlefield status">
                <span className="battle-header-label">Status</span>
                <div className="battle-metrics">
                  <div className="battle-gate-meter" title={hud.objectiveLabel}>
                    <div className="battle-gate-labels">
                      <span>{hud.objectiveLabel}</span>
                      <span>{objectiveText}</span>
                    </div>
                    <progress
                      className={`battle-gate-progress ${hud.objectiveMode === "assault" ? "is-assault" : ""}`}
                      value={
                        hud.objectiveMode === "survive"
                          ? hud.objectiveMaxHp - hud.objectiveHp
                          : hud.objectiveHp
                      }
                      max={hud.objectiveMaxHp}
                      aria-label={`${hud.objectiveLabel} status`}
                    />
                  </div>

                  <div className="battle-forces-pill" aria-label="Active companies on the field">
                    <span className="force-free">Free {hud.freeAliveCount}</span>
                    <span className="force-sep">vs</span>
                    <span className="force-shadow">Shadow {hud.shadowAliveCount}</span>
                  </div>

                  <span className="battle-clock" aria-label="Battle elapsed time">
                    {formatClock(hud.elapsedSec)}
                  </span>
                </div>
              </div>
            </>
          )}

          <div
            className={
              headerCollapsed
                ? "battle-header-actions"
                : "battle-header-group battle-header-controls"
            }
          >
            {!headerCollapsed && <span className="battle-header-label">Controls</span>}
            <div className="battle-header-actions">
              {hud.phase === "playing" && (
                <>
                  <button
                    type="button"
                    className={`battle-ctrl-btn ${hud.paused ? "is-paused" : ""}`}
                    onClick={handleTogglePause}
                    aria-pressed={hud.paused}
                    title="Tactical Pause (Space) — issue orders while paused"
                  >
                    {hud.paused ? "Resume" : "Pause"}
                  </button>
                  <button
                    type="button"
                    className={`battle-ctrl-btn ${hud.speed === 2 ? "is-active" : ""}`}
                    onClick={handleSpeedToggle}
                    aria-pressed={hud.speed === 2}
                    title="Toggle 1× / 2× battle speed"
                  >
                    {hud.speed}×
                  </button>
                </>
              )}

              <button
                type="button"
                className="battle-ctrl-btn"
                onClick={() => resetBattle(hud.phase !== "briefing")}
                title="Restart the battle"
              >
                Restart
              </button>

              <button
                ref={closeBtnRef}
                type="button"
                className="battle-ctrl-btn battle-return-btn"
                onClick={onClose}
                title="Return to Atlas (Esc)"
                aria-label="Return to Atlas"
              >
                Return to Atlas
              </button>

              <button
                type="button"
                className="battle-ctrl-btn battle-collapse-btn"
                onClick={() => setHeaderCollapsed((v) => !v)}
                aria-expanded={!headerCollapsed}
                aria-label={headerCollapsed ? "Expand battle header" : "Collapse battle header"}
                title={headerCollapsed ? "Expand war table header" : "Collapse war table header"}
              >
                {headerCollapsed ? "▾ Header" : "▴"}
              </button>
            </div>
          </div>
        </header>

        <div className="battle-stage">
          <canvas
            ref={canvasRef}
            width={BATTLE_WORLD_WIDTH}
            height={BATTLE_WORLD_HEIGHT}
            className={`battle-canvas ${tapMoveMode ? "is-tap-move" : ""} ${aimingPower ? "is-aiming" : ""}`}
            aria-label={`Tactical battlefield map of ${scenario.title}`}
            onContextMenu={(e) => e.preventDefault()}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerLeave={handleCanvasPointerLeave}
            onPointerUp={handleCanvasPointerUp}
            onPointerCancel={handleCanvasPointerCancel}
          />

          {hud.phase === "playing" && aimingPower && (
            <div className="battle-aim-pill" role="status">
              Aiming [{hud.powers.find((p) => p.id === aimingPower)?.hotkey}]{" "}
              {hud.powers.find((p) => p.id === aimingPower)?.label} — Left-click map to cast · Press
              again to auto-target · Right-click or Esc cancels
            </div>
          )}

          {hud.phase === "playing" && hud.paused && !aimingPower && (
            <div className="battle-pause-pill" role="status">
              Tactical Pause — Click squads, change stances &amp; issue orders, then press Space to resume
            </div>
          )}

          {hud.phase === "playing" && hud.bannerText && (
            <div className="battle-phase-banner" role="status" aria-live="polite">
              {hud.bannerText}
            </div>
          )}

          {hoveredCompany && !inspectedOpen && (
            <BattleUnitCard data={buildUnitCardDataFromHud(hoveredCompany)} variant="tooltip" />
          )}

          {hud.phase === "playing" && inspectedOpen && hud.primarySelectedCompany && (
            <div className="battle-inspector-dock">
              <BattleUnitCard
                data={buildUnitCardDataFromHud(hud.primarySelectedCompany)}
                onClose={() => setInspectedOpen(false)}
              />
            </div>
          )}

          {hud.phase === "briefing" && (
            <div className="battle-overlay-scrim">
              <section className="battle-overlay-card is-briefing parchment-panel" aria-label="Battle briefing">
                <p className="drawer-eyebrow">{scenario.theater}</p>
                <h3 className="battle-overlay-title">War Council Briefing</h3>
                <p className="battle-overlay-prose">{scenario.briefing}</p>

                <div className="battle-briefing-units" aria-label="Starting Free Peoples forces">
                  {briefingCards.map((card) => (
                    <BattleUnitCard key={card.name} data={card} compact />
                  ))}
                </div>

                <div className="battle-counter-strip">
                  <div className="battle-counter-item">
                    <strong>Cavalry ▸ Archers</strong>
                    <span>Swift flank charges shatter bow and skirmisher lines.</span>
                  </div>
                  <div className="battle-counter-item">
                    <strong>Infantry ▸ Hold Line</strong>
                    <span>Infantry shield walls brace against cavalry &amp; anchor the field.</span>
                  </div>
                  <div className="battle-counter-item">
                    <strong>Archers ▸ Heavy Shock</strong>
                    <span>Focused volleys bring down heavy trolls, ents, and siege guards fast.</span>
                  </div>
                </div>

                <div className="battle-ability-briefing" aria-label="Battlefield special abilities">
                  {hud.abilities.map((ability) => (
                    <div key={ability.id} className="battle-ability-briefing-item">
                      <strong>
                        [{ability.hotkey}] {ability.label}
                      </strong>
                      <span>
                        {ability.description} ({ability.cooldownSec}s cooldown)
                      </span>
                    </div>
                  ))}
                  {hud.powers.map((power) => (
                    <div key={power.id} className="battle-ability-briefing-item is-power">
                      <strong>
                        [{power.hotkey}] {power.label}
                      </strong>
                      <span>
                        {power.description} ({power.cooldownSec}s cooldown)
                      </span>
                    </div>
                  ))}
                </div>

                <p className="battle-controls-note">
                  Left-click or drag-box to select · Right-click (or Tap-Move) to move ·{" "}
                  <strong>Z / X / C</strong> switches Stances (Aggressive, Battle, Hold Ground) ·{" "}
                  <strong>3 / 4</strong> aims Powers · <strong>Space</strong> pauses.
                </p>

                <div className="battle-overlay-actions">
                  <button type="button" className="btn-primary" onClick={handleBeginBattle}>
                    Begin Battle
                  </button>
                  <button type="button" className="btn-secondary" onClick={onClose}>
                    Return to Atlas
                  </button>
                </div>
              </section>
            </div>
          )}

          {(hud.phase === "victory" || hud.phase === "defeat") && (
            <div className="battle-overlay-scrim">
              <section
                className={`battle-overlay-card parchment-panel is-${hud.phase}`}
                aria-label="Battle outcome chronicle"
              >
                <p className="drawer-eyebrow">
                  {hud.phase === "victory" ? "Victory of the Free Peoples" : "The Shadow Prevails"}
                </p>
                <h3 className="battle-overlay-title">
                  {hud.phase === "victory" ? scenario.victoryTitle : scenario.defeatTitle}
                </h3>
                <p className="battle-overlay-prose">
                  {hud.phase === "victory" ? scenario.victoryEpilogue : scenario.defeatEpilogue}
                </p>

                <dl className="battle-summary-grid">
                  <div>
                    <dt>Time Elapsed</dt>
                    <dd>{formatClock(hud.elapsedSec)}</dd>
                  </div>
                  <div>
                    <dt>{hud.objectiveLabel}</dt>
                    <dd>
                      {hud.objectiveMode === "survive"
                        ? `${formatClock(hud.objectiveHp)} remaining`
                        : `${hud.objectiveHp} / ${hud.objectiveMaxHp} HP`}
                    </dd>
                  </div>
                  <div>
                    <dt>Shadow Routed</dt>
                    <dd>
                      {hud.stats.shadowCompaniesRouted} companies ({hud.stats.shadowKilledSoldiers} slain)
                    </dd>
                  </div>
                  <div>
                    <dt>Free Peoples Lost</dt>
                    <dd>
                      {hud.stats.freeCompaniesLost} companies ({hud.stats.freeKilledSoldiers} fallen)
                    </dd>
                  </div>
                </dl>

                <div className="battle-overlay-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => resetBattle(true)}
                  >
                    Fight Again
                  </button>
                  <button type="button" className="btn-secondary" onClick={onClose}>
                    Return to Atlas
                  </button>
                </div>
              </section>
            </div>
          )}
        </div>

        <BattlePalantirHud
          hud={hud}
          minimapCanvasRef={minimapCanvasRef}
          aimingPower={aimingPower}
          tapMoveMode={tapMoveMode}
          inspectedOpen={inspectedOpen}
          collapsed={footerCollapsed}
          onToggleCollapse={() => setFooterCollapsed((v) => !v)}
          onMinimapOrder={handleMinimapOrder}
          onSelectCompany={handleSelectSquadPill}
          onSelectAll={handleSelectAll}
          onSetStance={handleSetStance}
          onActivateAbility={handleAbility}
          onTriggerPower={handleTriggerPower}
          onToggleInspect={() => setInspectedOpen((v) => !v)}
          onToggleTapMove={() => setTapMoveMode((v) => !v)}
        />
      </div>
    </div>
  );
}
