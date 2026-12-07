import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ARCHETYPE_STATS,
  BATTLE_SCENARIO_BY_ID,
  BATTLE_SCENARIOS,
  BATTLE_WORLD_HEIGHT,
  BATTLE_WORLD_WIDTH,
} from "../data/battleScenarios.ts";
import type {
  BattleAbilityId,
  BattleArchetype,
  BattleCompanySpawn,
  BattlePowerId,
  BattleScenario,
  BattleSide,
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
  BATTLE_PLAYBACK_PACE,
  type BattleHudSnapshot,
  type BattleRect,
  STANCE_MODIFIERS,
  STANCE_ORDER,
  activateBattleAbility,
  canSideAttackObjective,
  castBattlePower,
  clearSelection,
  createBattleState,
  extractBattleHud,
  extractCompanySnapshot,
  findBestPowerTarget,
  findCompanyAtPoint,
  getEnemySide,
  hasSelectedPlayerCompanies,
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
  type BattleUnitCardData,
  buildUnitCardDataFromHud,
  buildUnitCardDataFromSpawn,
} from "./BattleUnitCard.tsx";
import { BattleSwordsIcon, MaximizeIcon, RestartIcon } from "./Heraldry.tsx";
import { ModalDialog } from "./ModalDialog.tsx";

interface BattleModalProps {
  open: boolean;
  battleId: string | null;
  defaultCommandSide?: BattleSide;
  defaultBriefingSide?: BattleSide;
  defaultMaximized?: boolean;
  onSelectBattle: (battleId: string) => void;
  onBattleComplete?: (result: {
    battleId: string;
    side: BattleSide;
    outcome: "victory" | "defeat";
  }) => void;
  onOpenJournal?: () => void;
  onClose: () => void;
}

interface BriefingRosterSummary {
  cards: BattleUnitCardData[];
  totalCompanies: number;
  startingCount: number;
  phase2Count: number;
  startingComposition: string;
  phase2Summary: string | null;
  behaviorNote: string | null;
}

function summarizeArchetypes(spawns: BattleCompanySpawn[]): string {
  const counts = new Map<BattleArchetype, number>();
  for (const spawn of spawns) {
    counts.set(spawn.archetype, (counts.get(spawn.archetype) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([archetype, count]) => `${count} ${ARCHETYPE_STATS[archetype].label}`)
    .join(" · ");
}

export function buildBriefingRoster(
  scenario: BattleScenario,
  side: BattleSide,
  playerSide: BattleSide = "free",
): BriefingRosterSummary {
  const starting = scenario.startingCompanies.filter((s) => s.side === side);
  const phase2 = scenario.phase2Companies.filter((s) => s.side === side);
  const seen = new Set<string>();
  const allCards: BattleUnitCardData[] = [];

  for (const [spawns, wave] of [
    [starting, undefined],
    [phase2, "Phase II"],
  ] as const) {
    for (const spawn of spawns) {
      const key = `${spawn.unitProfileId}:${Boolean(spawn.isHero)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      allCards.push(buildUnitCardDataFromSpawn(spawn, wave));
    }
  }

  const phase2Summary =
    phase2.length > 0
      ? phase2.map((s) => `${s.name} (${ARCHETYPE_STATS[s.archetype].label})`).join(", ")
      : null;

  let behaviorNote: string | null = null;
  if (side !== playerSide) {
    if (canSideAttackObjective(scenario, side)) {
      behaviorNote = `Pushes to destroy ${scenario.objective.label} — intercept melee and shield the breach.`;
    } else if (scenario.objective.mode === "survive") {
      behaviorNote =
        side === "free"
          ? `Holds the perimeter for ${scenario.objective.surviveSec ?? 45}s — shatter them before time runs out.`
          : `Converges relentlessly on your forces for ${scenario.objective.surviveSec ?? 45}s.`;
    } else {
      behaviorNote = `Garrisons ${scenario.objective.label} — break their defenders to storm the objective.`;
    }
  }

  return {
    cards: allCards.slice(0, 4),
    totalCompanies: starting.length + phase2.length,
    startingCount: starting.length,
    phase2Count: phase2.length,
    startingComposition: summarizeArchetypes(starting),
    phase2Summary,
    behaviorNote,
  };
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

function prepareCanvasContext(
  canvas: HTMLCanvasElement | null,
  width: number,
  height: number,
  dpr: number,
): CanvasRenderingContext2D | null {
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function tryAttackAtPoint(
  state: BattleState,
  pt: Point,
  scenario: BattleScenario,
  enemyPad: number,
): boolean {
  const enemy = findCompanyAtPoint(state, pt, getEnemySide(state.playerSide), enemyPad);
  if (enemy) return issueAttackOrder(state, enemy.id);
  const hitObjective =
    canSideAttackObjective(scenario, state.playerSide) &&
    Math.hypot(pt.x - scenario.objective.x, pt.y - scenario.objective.y) <=
      scenario.objective.radius + 14;
  return hitObjective ? issueAttackObjectiveOrder(state, scenario) : false;
}

export function BattleModal({
  open,
  battleId,
  defaultCommandSide = "free",
  defaultBriefingSide,
  defaultMaximized = false,
  onSelectBattle,
  onBattleComplete,
  onOpenJournal,
  onClose,
}: BattleModalProps) {
  const defaultScenario = BATTLE_SCENARIOS[0]!;
  const scenario: BattleScenario =
    (battleId ? BATTLE_SCENARIO_BY_ID.get(battleId) : undefined) ?? defaultScenario;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [commandSide, setCommandSide] = useState<BattleSide>(defaultCommandSide);
  const commandSideRef = useRef<BattleSide>(defaultCommandSide);
  commandSideRef.current = commandSide;
  const [initialSim] = useState(() => createBattleState(scenario, defaultCommandSide));
  const simRef = useRef<BattleState>(initialSim);
  const initializedKeyRef = useRef<string | null>(`${scenario.id}:${defaultCommandSide}`);
  const reportedResultRef = useRef(false);
  const onBattleCompleteRef = useRef(onBattleComplete);
  onBattleCompleteRef.current = onBattleComplete;
  const interactionRef = useRef<BattleRenderInteraction>({
    hoveredCompanyId: null,
    marqueeRect: null,
    aimingPower: null,
    hoverWorldPoint: null,
  });
  const dragRef = useRef<DragGesture | null>(null);
  const aimingPowerRef = useRef<BattlePowerId | null>(null);

  const [hud, setHud] = useState<BattleHudSnapshot>(() => extractBattleHud(initialSim, scenario));
  const [tapMoveMode, setTapMoveMode] = useState(false);
  const [aimingPower, setAimingPower] = useState<BattlePowerId | null>(null);
  const [hoveredCompanyId, setHoveredCompanyId] = useState<string | null>(null);
  const [inspectedOpen, setInspectedOpen] = useState(false);
  const [footerCollapsed, setFooterCollapsed] = useState(false);
  const [maximized, setMaximized] = useState(defaultMaximized);
  const [briefingSide, setBriefingSide] = useState<BattleSide>(
    defaultBriefingSide ?? defaultCommandSide,
  );

  const freeBriefing = useMemo(
    () => buildBriefingRoster(scenario, "free", commandSide),
    [scenario, commandSide],
  );
  const shadowBriefing = useMemo(
    () => buildBriefingRoster(scenario, "shadow", commandSide),
    [scenario, commandSide],
  );
  const activeBriefing = briefingSide === "shadow" ? shadowBriefing : freeBriefing;
  const yourBriefing = commandSide === "shadow" ? shadowBriefing : freeBriefing;
  const enemyBriefing = commandSide === "shadow" ? freeBriefing : shadowBriefing;

  const drawFrame = useCallback(() => {
    const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    const ctx = prepareCanvasContext(
      canvasRef.current,
      BATTLE_WORLD_WIDTH,
      BATTLE_WORLD_HEIGHT,
      dpr,
    );
    if (ctx) {
      renderBattleCanvas(ctx, simRef.current, scenario, interactionRef.current);
    }

    const mctx = prepareCanvasContext(
      minimapCanvasRef.current,
      PALANTIR_MINIMAP_SIZE,
      PALANTIR_MINIMAP_SIZE,
      dpr,
    );
    if (mctx) {
      renderBattleMinimap(mctx, simRef.current, scenario, PALANTIR_MINIMAP_SIZE);
    }
  }, [scenario]);

  const clearAimingMode = useCallback(() => {
    aimingPowerRef.current = null;
    interactionRef.current.aimingPower = null;
    setAimingPower(null);
  }, []);

  const syncHudAndDraw = useCallback(() => {
    setHud(extractBattleHud(simRef.current, scenario));
    drawFrame();
  }, [drawFrame, scenario]);

  const resetBattle = useCallback(
    (autoStart = false, sideOverride?: BattleSide, briefingOverride?: BattleSide) => {
      const nextSide = sideOverride ?? commandSideRef.current;
      commandSideRef.current = nextSide;
      setCommandSide(nextSide);
      const fresh = createBattleState(scenario, nextSide);
      if (autoStart) startBattle(fresh);
      simRef.current = fresh;
      reportedResultRef.current = false;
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
      setBriefingSide(briefingOverride ?? nextSide);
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

  // Reset simulation cleanly when switching scenario, command side, or reopening
  useEffect(() => {
    if (!open) {
      initializedKeyRef.current = null;
      setMaximized(defaultMaximized);
      return;
    }
    const nextKey = `${scenario.id}:${defaultCommandSide}`;
    if (initializedKeyRef.current === nextKey) {
      drawFrame();
      return;
    }
    initializedKeyRef.current = nextKey;
    resetBattle(false, defaultCommandSide, defaultBriefingSide ?? defaultCommandSide);
  }, [open, scenario.id, defaultCommandSide, defaultBriefingSide, resetBattle, drawFrame, defaultMaximized]);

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

  // Run 60 FPS loop only during active unpaused combat
  useEffect(() => {
    if (!open || hud.phase !== "playing" || hud.paused || typeof window === "undefined") return;
    let lastTime = performance.now();
    let lastHudSync = lastTime;
    let frameId = 0;

    const tick = (now: number) => {
      const rawDt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const state = simRef.current;
      const prevPhase = state.phase;
      const prevPhase2 = state.phase2Triggered;

      stepBattleState(state, rawDt * BATTLE_PLAYBACK_PACE, scenario);
      drawFrame();

      const phaseChanged =
        state.phase !== prevPhase || state.phase2Triggered !== prevPhase2;
      if (phaseChanged || now - lastHudSync >= 100) {
        lastHudSync = now;
        setHud(extractBattleHud(state, scenario));
      }

      if (
        (state.phase === "victory" || state.phase === "defeat") &&
        !reportedResultRef.current
      ) {
        reportedResultRef.current = true;
        onBattleCompleteRef.current?.({
          battleId: scenario.id,
          side: state.playerSide,
          outcome: state.phase,
        });
      }

      if (state.phase === "playing") {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [open, hud.phase, hud.paused, scenario, drawFrame]);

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
      if (e.metaKey || e.ctrlKey || e.altKey || state.phase !== "playing") return;

      let handled = true;
      switch (e.key.toLowerCase()) {
        case " ":
          togglePause(state);
          syncHudAndDraw();
          break;
        case "1":
          activateBattleAbility(state, "horn");
          syncHudAndDraw();
          break;
        case "2":
          activateBattleAbility(state, "shield-wall");
          syncHudAndDraw();
          break;
        case "3":
          handleTriggerPower("heal-ring");
          break;
        case "4":
          handleTriggerPower("arrow-volley");
          break;
        case "z":
          handleSetStance("aggressive");
          break;
        case "x":
          handleSetStance("battle");
          break;
        case "c":
          handleSetStance("defensive");
          break;
        case "a":
          selectAllPlayerCompanies(state);
          syncHudAndDraw();
          break;
        default:
          handled = false;
      }
      if (handled) {
        e.preventDefault();
        e.stopPropagation();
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
      if (!tryAttackAtPoint(state, pt, scenario, 14)) {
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
      findCompanyAtPoint(state, pt, state.playerSide, 10) ??
      findCompanyAtPoint(state, pt, getEnemySide(state.playerSide), 10);
    const nextHoverId = hovered?.id ?? null;
    const hoveredChanged = nextHoverId !== interactionRef.current.hoveredCompanyId;
    if (hoveredChanged) {
      interactionRef.current.hoveredCompanyId = nextHoverId;
      setHoveredCompanyId(nextHoverId);
    }
    if (state.phase === "playing" && state.paused && (aimingPowerRef.current || drag?.isMarquee || hoveredChanged)) {
      drawFrame();
    }
  };

  const handleCanvasPointerLeave = () => {
    const hadAim = Boolean(aimingPowerRef.current && interactionRef.current.hoverWorldPoint);
    interactionRef.current.hoverWorldPoint = null;
    const hadHover = interactionRef.current.hoveredCompanyId !== null;
    if (hadHover) {
      interactionRef.current.hoveredCompanyId = null;
      setHoveredCompanyId(null);
    }
    if (simRef.current.phase === "playing" && simRef.current.paused && (hadAim || hadHover)) {
      drawFrame();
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
    const friendly = findCompanyAtPoint(state, pt, state.playerSide, 12);
    if (friendly) {
      selectCompaniesAtPoint(state, pt, e.shiftKey);
      syncHudAndDraw();
      return;
    }

    const hasSelected = hasSelectedPlayerCompanies(state);
    if (hasSelected && tryAttackAtPoint(state, pt, scenario, 12)) {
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

  const handleSetBattleSpeed = (next: BattleSpeed) => {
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
    if (!hasSelectedPlayerCompanies(state)) {
      selectAllPlayerCompanies(state);
    }
    issueMoveOrder(state, worldPoint, scenario);
    syncHudAndDraw();
  };

  const handleBeginBattle = () => {
    startBattle(simRef.current);
    syncHudAndDraw();
  };

  const handleSwitchCommandSide = (nextSide: BattleSide) => {
    if (nextSide === commandSide) return;
    resetBattle(false, nextSide, nextSide);
  };

  if (!open) return null;

  const enemySide = getEnemySide(commandSide);
  const briefingHeadline =
    commandSide === "shadow" ? (scenario.shadowBriefing ?? scenario.briefing) : scenario.briefing;

  const outcomeEyebrow =
    hud.playerSide === "shadow"
      ? hud.phase === "victory"
        ? "Triumph of the Shadow"
        : "The Free Peoples Endure"
      : hud.phase === "victory"
        ? "Victory of the Free Peoples"
        : "The Shadow Prevails";

  const outcomeTitle =
    hud.playerSide === "shadow"
      ? hud.phase === "victory"
        ? (scenario.shadowVictoryTitle ?? scenario.defeatTitle)
        : (scenario.shadowDefeatTitle ?? scenario.victoryTitle)
      : hud.phase === "victory"
        ? scenario.victoryTitle
        : scenario.defeatTitle;

  const outcomeProse =
    hud.playerSide === "shadow"
      ? hud.phase === "victory"
        ? (scenario.shadowVictoryEpilogue ?? scenario.defeatEpilogue)
        : (scenario.shadowDefeatEpilogue ?? scenario.victoryEpilogue)
      : hud.phase === "victory"
        ? scenario.victoryEpilogue
        : scenario.defeatEpilogue;

  const hoveredCompany =
    hud.phase === "playing" && !aimingPower
      ? extractCompanySnapshot(simRef.current, hoveredCompanyId)
      : null;

  const objectiveText =
    hud.objectiveMode === "survive"
      ? `${formatClock(hud.objectiveHp)} left`
      : `${hud.objectiveHp} / ${hud.objectiveMaxHp}`;

  return (
    <ModalDialog
      label={`${scenario.title} War Table`}
      backdropClassName={`battle-modal-backdrop ${maximized ? "is-maximized" : ""}`}
      dialogClassName={`battle-dialog ${hud.phase !== "playing" ? "is-overlay-open" : ""} ${maximized ? "is-maximized" : ""} ${commandSide === "shadow" ? "is-shadow-command" : ""}`}
      onClose={onClose}
    >
        <header className="battle-header">
          <div className="battle-header-group battle-header-battle">
            <span className="battle-crest" aria-hidden="true">
              <BattleSwordsIcon size={16} />
            </span>
            <div className="battle-identity-stack">
              <span className="battle-header-label">War Table · {scenario.dateLabel}</span>
              <h2 className="sr-only">{scenario.title}</h2>
              <select
                className="battle-switcher"
                aria-label="Choose Second or Third Age battle"
                value={scenario.id}
                onChange={(e) => onSelectBattle(e.target.value)}
              >
                {BATTLE_SCENARIOS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="battle-header-group battle-header-status" aria-label="Battlefield status">
            <span className="sr-only">Status</span>
            <div className="battle-metrics">
              <div className="battle-gate-meter" title={`${hud.objectiveLabel}: ${objectiveText}`}>
                <div className="battle-gate-labels">
                  <span className="battle-gate-name">{hud.objectiveLabel}</span>
                  <span className="battle-gate-value">{objectiveText}</span>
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

          <div className="battle-header-group battle-header-controls">
            <span className="sr-only">Controls</span>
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
                  <div
                    className="timeline-speed-group battle-speed-group"
                    role="group"
                    aria-label="Battle playback speed"
                  >
                    {([0.5, 1, 2] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={`timeline-speed-btn battle-speed-btn ${hud.speed === s ? "is-active" : ""}`}
                        aria-pressed={hud.speed === s}
                        onClick={() => handleSetBattleSpeed(s)}
                        title={`Set battle speed to ${s}×`}
                      >
                        {s}×
                      </button>
                    ))}
                  </div>
                </>
              )}

              <button
                type="button"
                className="battle-ctrl-btn battle-icon-btn battle-restart-btn"
                onClick={() => resetBattle(hud.phase !== "briefing")}
                title="Restart the battle"
                aria-label="Restart battle"
              >
                <RestartIcon size={14} />
              </button>

              <button
                type="button"
                className={`battle-ctrl-btn battle-icon-btn battle-maximize-btn ${maximized ? "is-active" : ""}`}
                onClick={() => setMaximized((prev) => !prev)}
                aria-pressed={maximized}
                title={maximized ? "Restore battle window size" : "Maximize battle modal"}
                aria-label={maximized ? "Restore battle window size" : "Maximize battle modal"}
              >
                <MaximizeIcon size={14} maximized={maximized} />
              </button>

              <button
                ref={closeBtnRef}
                type="button"
                className="close-btn battle-return-btn"
                onClick={onClose}
                title="Close battle modal (Esc)"
                aria-label="Close battle modal"
              >
                ×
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

          {hud.phase === "playing" && (aimingPower || hud.paused || hud.bannerText) && (
            <div className="battle-stage-top-stack">
              {aimingPower && (
                <div className="battle-aim-pill" role="status">
                  Aiming [{hud.powers.find((p) => p.id === aimingPower)?.hotkey}]{" "}
                  {hud.powers.find((p) => p.id === aimingPower)?.label} — Left-click map to cast · Press
                  again to auto-target · Right-click or Esc cancels
                </div>
              )}

              {hud.paused && !aimingPower && (
                <div className="battle-pause-pill" role="status">
                  Tactical Pause — Click squads, change stances &amp; issue orders, then press Space to resume
                </div>
              )}

              {hud.bannerText && (
                <div className="battle-phase-banner" role="status" aria-live="polite">
                  {hud.bannerText}
                </div>
              )}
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
                <div className="battle-briefing-head">
                  <div className="battle-briefing-title-stack">
                    <p className="drawer-eyebrow">{scenario.theater}</p>
                    <h3 className="battle-overlay-title">War Council Briefing</h3>
                  </div>

                  <div className="battle-briefing-controls">
                    <div
                      className="battle-command-toggle"
                      role="group"
                      aria-label="Choose commanding side"
                    >
                      <span className="battle-command-label">Command:</span>
                      <button
                        type="button"
                        aria-pressed={commandSide === "free"}
                        className={`battle-briefing-tab ${commandSide === "free" ? "is-active" : ""}`}
                        onClick={() => handleSwitchCommandSide("free")}
                      >
                        Free Peoples
                      </button>
                      <button
                        type="button"
                        aria-pressed={commandSide === "shadow"}
                        className={`battle-briefing-tab is-shadow ${commandSide === "shadow" ? "is-active" : ""}`}
                        onClick={() => handleSwitchCommandSide("shadow")}
                      >
                        The Shadow
                      </button>
                    </div>

                    <div
                      className="battle-briefing-toggle"
                      role="tablist"
                      aria-label="Inspect briefing forces"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={briefingSide === commandSide}
                        className={`battle-briefing-tab ${commandSide === "shadow" ? "is-shadow" : ""} ${briefingSide === commandSide ? "is-active" : ""}`}
                        onClick={() => setBriefingSide(commandSide)}
                      >
                        Your Forces ({yourBriefing.totalCompanies})
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={briefingSide === enemySide}
                        className={`battle-briefing-tab ${enemySide === "shadow" ? "is-shadow" : ""} ${briefingSide === enemySide ? "is-active" : ""}`}
                        onClick={() => setBriefingSide(enemySide)}
                      >
                        Enemy Forces ({enemyBriefing.totalCompanies})
                      </button>
                    </div>
                  </div>
                </div>

                <p className="battle-overlay-prose">{briefingHeadline}</p>

                <div className="battle-briefing-body">
                  <section
                    className="battle-briefing-section"
                    aria-labelledby="briefing-units-heading"
                  >
                    <div className="battle-briefing-section-head">
                      <h4 id="briefing-units-heading" className="battle-briefing-section-title">
                        Units
                      </h4>
                      <span className="battle-briefing-section-hint">
                        Field Roster &amp; Counter Matchups
                      </span>
                    </div>

                    <div
                      className={`battle-briefing-intel ${briefingSide === "shadow" ? "is-shadow" : ""}`}
                      aria-label={
                        briefingSide === enemySide
                          ? "Enemy forces intelligence"
                          : "Allied forces deployment"
                      }
                    >
                      <span>
                        <strong>Starting ({activeBriefing.startingCount}):</strong>{" "}
                        {activeBriefing.startingComposition}
                      </span>
                      {activeBriefing.phase2Summary && (
                        <span>
                          <strong>
                            {briefingSide === enemySide ? "Phase II Surge" : "Phase II Reinforcements"}{" "}
                            (~{scenario.phase2TriggerSec}s):
                          </strong>{" "}
                          {activeBriefing.phase2Summary}
                        </span>
                      )}
                      {activeBriefing.behaviorNote && (
                        <span>
                          <strong>Tactics:</strong> {activeBriefing.behaviorNote}
                        </span>
                      )}
                    </div>

                    <div
                      className={`battle-briefing-units ${activeBriefing.cards.length === 4 ? "is-four-cards" : activeBriefing.cards.length === 2 ? "is-two-cards" : ""}`}
                      role="tabpanel"
                      aria-label={
                        briefingSide === "shadow"
                          ? "Shadow forces"
                          : "Free Peoples forces"
                      }
                    >
                      {activeBriefing.cards.map((card) => (
                        <BattleUnitCard key={`${briefingSide}:${card.name}`} data={card} compact />
                      ))}
                    </div>

                    <div className="battle-counter-strip" aria-label="Unit archetype matchups">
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
                  </section>

                  <section
                    className="battle-briefing-section"
                    aria-labelledby="briefing-abilities-heading"
                  >
                    <div className="battle-briefing-section-head">
                      <h4 id="briefing-abilities-heading" className="battle-briefing-section-title">
                        Abilities
                      </h4>
                      <span className="battle-briefing-section-hint">
                        [1 / 2] Global · [3 / 4] Targeted on Map
                      </span>
                    </div>

                    <div className="battle-ability-briefing" aria-label="Battlefield abilities">
                      {[
                        ...hud.abilities.map((a) => ({ ...a, isPower: false })),
                        ...hud.powers.map((p) => ({ ...p, isPower: true })),
                      ].map((item) => (
                        <div
                          key={item.id}
                          className={`battle-ability-briefing-item ${item.isPower ? "is-power" : ""}`}
                        >
                          <div className="battle-ability-briefing-head">
                            <strong>
                              [{item.hotkey}] {item.label}
                            </strong>
                            <span
                              className={`battle-ability-kind-tag ${item.isPower ? "is-targeted" : ""}`}
                            >
                              {item.isPower ? "Targeted" : "Global"}
                            </span>
                          </div>
                          <span>
                            {item.description} ({item.cooldownSec}s cooldown)
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section
                    className="battle-briefing-section"
                    aria-labelledby="briefing-stances-heading"
                  >
                    <div className="battle-briefing-section-head">
                      <h4 id="briefing-stances-heading" className="battle-briefing-section-title">
                        Stances
                      </h4>
                      <span className="battle-briefing-section-hint">Hotkeys: Z · X · C</span>
                    </div>

                    <div className="battle-stance-briefing" aria-label="Tactical stances">
                      {STANCE_ORDER.map((stance) => {
                        const spec = STANCE_MODIFIERS[stance];
                        return (
                          <div key={stance} className={`battle-stance-briefing-item is-${stance}`}>
                            <strong>
                              [{spec.hotkey}] {spec.label}
                            </strong>
                            <span>{spec.effectSummary}</span>
                            <span className="battle-stance-pursuit">{spec.pursuitSummary}</span>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                </div>

                <div className="battle-briefing-footer">
                  <p className="battle-controls-note">
                    Click/drag select · Right-click/Tap-Move move · <strong>1–4</strong> Abilities (
                    <strong>3/4</strong> aimed) · <strong>Z/X/C</strong> Stances ·{" "}
                    <strong>Space</strong> pause
                  </p>

                  <div className="battle-overlay-actions">
                    <button type="button" className="btn-primary" onClick={handleBeginBattle}>
                      Begin Battle
                    </button>
                  </div>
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
                <p className="drawer-eyebrow">{outcomeEyebrow}</p>
                <h3 className="battle-overlay-title">{outcomeTitle}</h3>
                <p className="battle-overlay-prose">{outcomeProse}</p>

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
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      const flipped = getEnemySide(commandSide);
                      resetBattle(false, flipped, flipped);
                    }}
                  >
                    Command {commandSide === "free" ? "The Shadow" : "Free Peoples"}
                  </button>
                  {onOpenJournal && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        onClose();
                        onOpenJournal();
                      }}
                    >
                      Red Book
                    </button>
                  )}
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
    </ModalDialog>
  );
}
