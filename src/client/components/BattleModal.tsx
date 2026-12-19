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
  BattleSoundCue,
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
  activateHeroSkill,
  canSideAttackObjective,
  castBattlePower,
  clearSelection,
  clientToBattleWorldPoint,
  createBattleState,
  drainBattleSounds,
  extractBattleHud,
  extractCompanySnapshot,
  findBestPowerTarget,
  findCompanyAtPoint,
  findStructureAtPoint,
  getEnemySide,
  hasSelectedPlayerCompanies,
  issueAttackObjectiveOrder,
  issueAttackOrder,
  issueAttackStructureOrder,
  issueMoveOrder,
  selectAllPlayerCompanies,
  selectCompaniesInRect,
  selectCompanyById,
  setBattleSpeed,
  setSelectedStance,
  startBattle,
  stepBattleState,
  togglePause,
} from "../lib/battleSim.ts";
import { useModalEscape } from "../hooks/useModalEscape.ts";
import {
  BattlePalantirHud,
  PALANTIR_MINIMAP_SIZE,
} from "./BattlePalantirHud.tsx";
import {
  BattleUnitCard,
  type BattleUnitCardData,
  buildUnitCardDataFromHud,
  buildUnitCardDataFromSpawn,
} from "./BattleUnitCard.tsx";
import {
  BattleSwordsIcon,
  CloseIcon,
  MaximizeIcon,
  RestartIcon,
  SoundIcon,
} from "./Heraldry.tsx";
import { ModalDialog } from "./ModalDialog.tsx";

interface BattleModalProps {
  open: boolean;
  battleId: string | null;
  defaultCommandSide?: BattleSide;
  defaultMaximized?: boolean;
  defaultAutoStart?: boolean;
  ambientFx?: boolean;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  onSelectBattle: (battleId: string) => void;
  onBattleComplete?: (result: {
    battleId: string;
    side: BattleSide;
    outcome: "victory" | "defeat";
  }) => void;
  onPlayCue?: (cue: BattleSoundCue) => void;
  onOpenJournal?: () => void;
  onClose: () => void;
}

const BATTLE_SPEEDS: readonly BattleSpeed[] = [0.5, 1, 2];

function isBattleSpeed(value: number): value is BattleSpeed {
  return value === 0.5 || value === 1 || value === 2;
}

interface BriefingRosterSummary {
  cards: BattleUnitCardData[];
  startingCount: number;
  startingComposition: string;
  phase2Summary: string | null;
  phase3Summary: string | null;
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
): BriefingRosterSummary {
  const starting = scenario.startingCompanies.filter((s) => s.side === side);
  const phase2 = scenario.phase2Companies.filter((s) => s.side === side);
  const phase3 = (scenario.phase3Companies ?? []).filter(
    (s) => s.side === side,
  );
  const seen = new Set<string>();
  const allCards: BattleUnitCardData[] = [];

  for (const [spawns, wave] of [
    [starting, undefined],
    [phase2, "Phase II"],
    [phase3, "Phase III"],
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
      ? phase2
          .map((s) => `${s.name} (${ARCHETYPE_STATS[s.archetype].label})`)
          .join(", ")
      : null;
  const phase3Summary =
    phase3.length > 0
      ? phase3
          .map((s) => `${s.name} (${ARCHETYPE_STATS[s.archetype].label})`)
          .join(", ")
      : null;

  return {
    cards: allCards.slice(0, 4),
    startingCount: starting.length,
    startingComposition: summarizeArchetypes(starting),
    phase2Summary,
    phase3Summary,
  };
}

function formatBriefingObjective(
  scenario: BattleScenario,
  side: BattleSide,
): string {
  const maxHp = scenario.objective.maxHp ?? 300;
  if (canSideAttackObjective(scenario, side)) {
    return `Assault ${scenario.objective.label} (${maxHp} HP)`;
  }
  if (scenario.objective.mode === "survive") {
    const duration = formatClock(scenario.objective.surviveSec ?? 45);
    return side === "free"
      ? `Survive ${duration}`
      : `Break defenders in ${duration}`;
  }
  return `Defend ${scenario.objective.label} (${maxHp} HP)`;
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
  const enemy = findCompanyAtPoint(
    state,
    pt,
    getEnemySide(state.playerSide),
    enemyPad,
  );
  if (enemy) return issueAttackOrder(state, enemy.id);
  const struct = findStructureAtPoint(
    state,
    pt,
    getEnemySide(state.playerSide),
    enemyPad,
  );
  if (struct) return issueAttackStructureOrder(state, struct.id);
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
  defaultMaximized = false,
  defaultAutoStart = false,
  ambientFx = true,
  soundEnabled = false,
  onToggleSound,
  onSelectBattle,
  onBattleComplete,
  onPlayCue,
  onOpenJournal,
  onClose,
}: BattleModalProps) {
  const defaultScenario = BATTLE_SCENARIOS[0]!;
  const scenario: BattleScenario =
    (battleId ? BATTLE_SCENARIO_BY_ID.get(battleId) : undefined) ??
    defaultScenario;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [commandSide, setCommandSide] =
    useState<BattleSide>(defaultCommandSide);
  const commandSideRef = useRef<BattleSide>(defaultCommandSide);
  commandSideRef.current = commandSide;
  const simRef = useRef<BattleState | null>(null);
  const initialSim = (simRef.current ??= defaultAutoStart
    ? startBattle(createBattleState(scenario, defaultCommandSide))
    : createBattleState(scenario, defaultCommandSide));
  const initializedRef = useRef<{
    scenarioId: string;
    defaultCommandSide: BattleSide;
  } | null>({
    scenarioId: scenario.id,
    defaultCommandSide,
  });
  const reportedResultRef = useRef(false);
  const onBattleCompleteRef = useRef(onBattleComplete);
  onBattleCompleteRef.current = onBattleComplete;
  const onPlayCueRef = useRef(onPlayCue);
  onPlayCueRef.current = onPlayCue;
  const interactionRef = useRef<BattleRenderInteraction>({
    hoveredCompanyId: null,
    marqueeRect: null,
    aimingPower: null,
    hoverWorldPoint: null,
  });
  const dragRef = useRef<DragGesture | null>(null);
  const aimingPowerRef = useRef<BattlePowerId | null>(null);

  const [hud, setHud] = useState<BattleHudSnapshot>(() =>
    extractBattleHud(initialSim, scenario),
  );
  const [tapMoveMode, setTapMoveMode] = useState(false);
  const [aimingPower, setAimingPower] = useState<BattlePowerId | null>(null);
  const [hoveredCompanyId, setHoveredCompanyId] = useState<string | null>(null);
  const [inspectedOpen, setInspectedOpen] = useState(false);
  const [footerCollapsed, setFooterCollapsed] = useState(false);
  const [maximized, setMaximized] = useState(defaultMaximized);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches),
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  const effectiveAmbientFx = ambientFx && !prefersReducedMotion;

  const activeBriefing = useMemo(
    () => buildBriefingRoster(scenario, commandSide),
    [scenario, commandSide],
  );

  const drawFrame = useCallback(() => {
    const state = simRef.current;
    if (!state) return;
    const dpr =
      typeof window !== "undefined"
        ? Math.min(window.devicePixelRatio || 1, 2)
        : 1;
    interactionRef.current.ambientFx = effectiveAmbientFx;
    interactionRef.current.dpr = dpr;
    const ctx = prepareCanvasContext(
      canvasRef.current,
      BATTLE_WORLD_WIDTH,
      BATTLE_WORLD_HEIGHT,
      dpr,
    );
    if (ctx) {
      renderBattleCanvas(ctx, state, scenario, interactionRef.current);
    }

    const mctx = prepareCanvasContext(
      minimapCanvasRef.current,
      PALANTIR_MINIMAP_SIZE,
      PALANTIR_MINIMAP_SIZE,
      dpr,
    );
    if (mctx) {
      renderBattleMinimap(mctx, state, scenario, PALANTIR_MINIMAP_SIZE);
    }
  }, [scenario, effectiveAmbientFx]);

  const clearAimingMode = useCallback(() => {
    aimingPowerRef.current = null;
    interactionRef.current.aimingPower = null;
    setAimingPower(null);
  }, []);

  const clearTransientUi = useCallback(() => {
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
  }, []);

  const reportIfComplete = useCallback(
    (state: BattleState) => {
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
    },
    [scenario.id],
  );

  const flushBattleSounds = useCallback((state: BattleState) => {
    const cues = drainBattleSounds(state);
    for (const cue of cues) onPlayCueRef.current?.(cue);
  }, []);

  const syncHudAndDraw = useCallback(() => {
    const state = simRef.current;
    if (!state) return;
    flushBattleSounds(state);
    setHud(extractBattleHud(state, scenario));
    drawFrame();
    reportIfComplete(state);
  }, [drawFrame, flushBattleSounds, reportIfComplete, scenario]);

  const resetBattle = useCallback(
    (autoStart = false, sideOverride?: BattleSide) => {
      const nextSide = sideOverride ?? commandSideRef.current;
      commandSideRef.current = nextSide;
      setCommandSide(nextSide);
      const fresh = createBattleState(scenario, nextSide);
      if (autoStart) startBattle(fresh);
      simRef.current = fresh;
      reportedResultRef.current = false;
      clearTransientUi();
      syncHudAndDraw();
    },
    [clearTransientUi, scenario, syncHudAndDraw],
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

  useEffect(() => {
    if (!open) {
      initializedRef.current = null;
      setMaximized(defaultMaximized);
      return;
    }
    const prev = initializedRef.current;
    if (
      prev &&
      prev.scenarioId === scenario.id &&
      prev.defaultCommandSide === defaultCommandSide
    ) {
      drawFrame();
      return;
    }
    const nextSide =
      prev && prev.defaultCommandSide === defaultCommandSide
        ? commandSideRef.current
        : defaultCommandSide;
    initializedRef.current = { scenarioId: scenario.id, defaultCommandSide };
    resetBattle(!prev ? defaultAutoStart : false, nextSide);
  }, [
    open,
    scenario.id,
    defaultCommandSide,
    defaultAutoStart,
    resetBattle,
    drawFrame,
    defaultMaximized,
  ]);

  useEffect(() => {
    if (open && !footerCollapsed) drawFrame();
  }, [open, footerCollapsed, drawFrame]);

  useEffect(() => {
    if (!hud.primarySelectedCompany || hud.phase !== "playing") {
      setInspectedOpen(false);
    }
  }, [hud.primarySelectedCompany, hud.phase]);

  // Auto-pause if user switches browser tabs during active combat
  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    const onVisibilityChange = () => {
      const state = simRef.current;
      if (
        document.hidden &&
        state &&
        state.phase === "playing" &&
        !state.paused
      ) {
        togglePause(state);
        syncHudAndDraw();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [open, syncHudAndDraw]);

  // Run 60 FPS loop only during active unpaused combat
  useEffect(() => {
    if (
      !open ||
      hud.phase !== "playing" ||
      hud.paused ||
      typeof window === "undefined"
    )
      return;
    let lastTime = performance.now();
    let lastHudSync = lastTime;
    let frameId = 0;

    const tick = (now: number) => {
      const rawDt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const state = simRef.current;
      if (!state) return;
      const prevPhase = state.phase;
      const prevPhase2 = state.phase2Triggered;
      const prevPhase3 = state.phase3Triggered;

      stepBattleState(state, rawDt * BATTLE_PLAYBACK_PACE, scenario);
      flushBattleSounds(state);
      if (state.phase !== "playing" && prevPhase === "playing") {
        clearTransientUi();
      }
      drawFrame();

      const phaseChanged =
        state.phase !== prevPhase ||
        state.phase2Triggered !== prevPhase2 ||
        state.phase3Triggered !== prevPhase3;
      if (phaseChanged || now - lastHudSync >= 100) {
        lastHudSync = now;
        setHud(extractBattleHud(state, scenario));
      }

      reportIfComplete(state);

      if (state.phase === "playing") {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [
    open,
    hud.phase,
    hud.paused,
    scenario,
    clearTransientUi,
    drawFrame,
    flushBattleSounds,
    reportIfComplete,
  ]);

  const handleTriggerPower = useCallback(
    (powerId: BattlePowerId) => {
      const state = simRef.current;
      if (!state || state.phase !== "playing") return;
      const power = Object.hasOwn(state.powers, powerId)
        ? state.powers[powerId]
        : undefined;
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
      if (simRef.current && setSelectedStance(simRef.current, stance)) {
        syncHudAndDraw();
      }
    },
    [syncHudAndDraw],
  );

  const handleActivateHeroSkill = useCallback(() => {
    const state = simRef.current;
    if (state && activateHeroSkill(state, scenario)) {
      clearAimingMode();
      syncHudAndDraw();
    }
  }, [clearAimingMode, scenario, syncHudAndDraw]);

  // Modal keyboard controls (captured so atlas shortcuts behind the modal stay quiet)
  useEffect(() => {
    if (!open || typeof window === "undefined") return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          (e.key === " " && target.getAttribute("role") === "separator"))
      ) {
        return;
      }

      const state = simRef.current;
      if (
        !state ||
        e.repeat ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        state.phase !== "playing"
      ) {
        return;
      }

      let handled = true;
      switch (e.key.toLowerCase()) {
        case " ":
          togglePause(state);
          syncHudAndDraw();
          break;
        case "1":
          if (activateBattleAbility(state, "horn", scenario)) syncHudAndDraw();
          break;
        case "2":
          if (activateBattleAbility(state, "shield-wall", scenario))
            syncHudAndDraw();
          break;
        case "3":
          handleTriggerPower("heal-ring");
          break;
        case "4":
          handleTriggerPower("arrow-volley");
          break;
        case "q":
          handleActivateHeroSkill();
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
  }, [
    open,
    scenario,
    syncHudAndDraw,
    handleTriggerPower,
    handleSetStance,
    handleActivateHeroSkill,
  ]);

  const toWorldPoint = (clientX: number, clientY: number): Point | null =>
    clientToBattleWorldPoint(canvasRef.current, clientX, clientY);

  const handleCanvasPointerDown = (
    e: React.PointerEvent<HTMLCanvasElement>,
  ) => {
    const state = simRef.current;
    if (!state || state.phase !== "playing") return;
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

  const handleCanvasPointerMove = (
    e: React.PointerEvent<HTMLCanvasElement>,
  ) => {
    const state = simRef.current;
    if (!state) return;
    const pt = toWorldPoint(e.clientX, e.clientY);
    if (!pt) return;

    interactionRef.current.hoverWorldPoint = pt;

    const drag = dragRef.current;
    if (drag && drag.pointerId === e.pointerId && state.phase === "playing") {
      const distPx = Math.hypot(
        e.clientX - drag.startClientX,
        e.clientY - drag.startClientY,
      );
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
    const hoveredChanged =
      nextHoverId !== interactionRef.current.hoveredCompanyId;
    if (hoveredChanged) {
      interactionRef.current.hoveredCompanyId = nextHoverId;
      setHoveredCompanyId(nextHoverId);
    }
    if (
      state.phase === "playing" &&
      state.paused &&
      (aimingPowerRef.current || drag?.isMarquee || hoveredChanged)
    ) {
      drawFrame();
    }
  };

  const handleCanvasPointerLeave = () => {
    const hadAim = Boolean(
      aimingPowerRef.current && interactionRef.current.hoverWorldPoint,
    );
    interactionRef.current.hoverWorldPoint = null;
    const hadHover = interactionRef.current.hoveredCompanyId !== null;
    if (hadHover) {
      interactionRef.current.hoveredCompanyId = null;
      setHoveredCompanyId(null);
    }
    if (
      simRef.current?.phase === "playing" &&
      simRef.current.paused &&
      (hadAim || hadHover)
    ) {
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

    if (!state || state.phase !== "playing" || !pt) {
      drawFrame();
      return;
    }

    if (drag.isMarquee && marquee) {
      selectCompaniesInRect(state, marquee, e.shiftKey);
      syncHudAndDraw();
      return;
    }

    const friendly = findCompanyAtPoint(state, pt, state.playerSide, 12);
    if (friendly) {
      selectCompanyById(state, friendly.id, e.shiftKey);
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

  const handleCanvasPointerCancel = (
    e: React.PointerEvent<HTMLCanvasElement>,
  ) => {
    if (dragRef.current?.pointerId === e.pointerId) {
      dragRef.current = null;
    }
    if (interactionRef.current.marqueeRect) {
      interactionRef.current.marqueeRect = null;
      drawFrame();
    }
  };

  const handleTogglePause = () => {
    if (!simRef.current) return;
    togglePause(simRef.current);
    syncHudAndDraw();
  };

  const handleSetBattleSpeed = (next: BattleSpeed) => {
    if (!simRef.current) return;
    setBattleSpeed(simRef.current, next);
    syncHudAndDraw();
  };

  const handleAbility = (id: BattleAbilityId) => {
    if (simRef.current && activateBattleAbility(simRef.current, id, scenario)) {
      syncHudAndDraw();
    }
  };

  const handleSelectSquadPill = (companyId: string, shiftKey: boolean) => {
    if (!simRef.current) return;
    selectCompanyById(simRef.current, companyId, shiftKey);
    syncHudAndDraw();
  };

  const handleSelectAll = () => {
    if (!simRef.current) return;
    selectAllPlayerCompanies(simRef.current);
    syncHudAndDraw();
  };

  const handleMinimapOrder = (worldPoint: Point, button = 0) => {
    const state = simRef.current;
    if (!state || state.phase !== "playing") return;
    if (aimingPowerRef.current) {
      if (button === 2) {
        clearAimingMode();
        drawFrame();
        return;
      }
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
    if (!simRef.current) return;
    setInspectedOpen(false);
    startBattle(simRef.current);
    syncHudAndDraw();
  };

  const handleSwitchCommandSide = (nextSide: BattleSide) => {
    if (nextSide === commandSide) return;
    resetBattle(false, nextSide);
  };

  if (!open) return null;

  const briefingHeadline =
    commandSide === "shadow"
      ? (scenario.shadowBriefing ?? scenario.briefing)
      : scenario.briefing;
  const briefingObjective = formatBriefingObjective(scenario, commandSide);

  const isShadowPlayer = hud.playerSide === "shadow";
  const won = hud.phase === "victory";
  const outcome = isShadowPlayer
    ? won
      ? {
          eyebrow: "Triumph of the Shadow",
          title: scenario.shadowVictoryTitle ?? scenario.defeatTitle,
          prose: scenario.shadowVictoryEpilogue ?? scenario.defeatEpilogue,
        }
      : {
          eyebrow: "The Free Peoples Endure",
          title: scenario.shadowDefeatTitle ?? scenario.victoryTitle,
          prose: scenario.shadowDefeatEpilogue ?? scenario.victoryEpilogue,
        }
    : won
      ? {
          eyebrow: "Victory of the Free Peoples",
          title: scenario.victoryTitle,
          prose: scenario.victoryEpilogue,
        }
      : {
          eyebrow: "The Shadow Prevails",
          title: scenario.defeatTitle,
          prose: scenario.defeatEpilogue,
        };

  const aimingPowerSpec = aimingPower
    ? (hud.powers.find((p) => p.id === aimingPower) ?? null)
    : null;

  const hoveredCompany =
    hud.phase === "playing" && !aimingPower && simRef.current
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
      <header
        className={`battle-header ${hud.phase === "briefing" ? "is-briefing" : ""}`}
      >
        <div className="battle-header-group battle-header-battle">
          <span className="battle-crest" aria-hidden="true">
            <BattleSwordsIcon size={16} />
          </span>
          <div className="battle-identity-stack">
            <span
              className="battle-header-label"
              title={
                hud.phase === "briefing"
                  ? `War Council Briefing · ${scenario.dateLabel}`
                  : `War Table · ${scenario.dateLabel}`
              }
            >
              {hud.phase === "briefing"
                ? `War Council Briefing · ${scenario.dateLabel}`
                : scenario.dateLabel}
            </span>
            <h2 className="sr-only">
              {hud.phase === "briefing"
                ? `War Council Briefing — ${scenario.title}`
                : scenario.title}
            </h2>
            <select
              className="battle-switcher"
              aria-label="Choose Second or Third Age battle"
              value={scenario.id}
              onChange={(e) => {
                onSelectBattle(e.target.value);
                e.currentTarget.blur();
              }}
            >
              {BATTLE_SCENARIOS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {hud.phase === "briefing" ? (
          <div className="battle-header-command">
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
          </div>
        ) : (
          <div
            className="battle-header-group battle-header-status"
            aria-label="Battlefield status"
          >
            <span className="sr-only">Status</span>
            <div className="battle-metrics">
              <div
                className="battle-gate-meter"
                title={`${hud.objectiveLabel}: ${objectiveText}`}
              >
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

              <span className="battle-clock" aria-label="Battle elapsed time">
                {formatClock(hud.elapsedSec)}
              </span>
              {hud.twistStatus && (
                <span
                  className="battle-twist-pill"
                  title="Active battlefield mechanic"
                >
                  {hud.twistStatus}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="battle-header-group battle-header-controls">
          <span className="sr-only">Controls</span>
          <div className="battle-header-actions">
            {hud.phase === "briefing" && (
              <button
                type="button"
                className="btn-primary battle-begin-btn"
                onClick={handleBeginBattle}
              >
                Begin Battle
              </button>
            )}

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
                <select
                  className="battle-speed-select"
                  aria-label="Battle playback speed"
                  title="Battle playback speed"
                  value={String(hud.speed)}
                  onChange={(e) => {
                    const nextSpeed = Number(e.target.value);
                    if (isBattleSpeed(nextSpeed)) {
                      handleSetBattleSpeed(nextSpeed);
                    }
                    e.currentTarget.blur();
                  }}
                >
                  {BATTLE_SPEEDS.map((s) => (
                    <option key={s} value={String(s)}>
                      {s}×
                    </option>
                  ))}
                </select>
              </>
            )}

            {hud.phase !== "briefing" && (
              <>
                {onToggleSound && (
                  <button
                    type="button"
                    className={`battle-ctrl-btn battle-icon-btn ${soundEnabled ? "is-active" : ""}`}
                    onClick={onToggleSound}
                    aria-pressed={soundEnabled}
                    title={
                      soundEnabled
                        ? "Mute battle sound effects"
                        : "Enable battle sound effects"
                    }
                    aria-label={
                      soundEnabled
                        ? "Mute battle sound effects"
                        : "Enable battle sound effects"
                    }
                  >
                    <SoundIcon size={14} enabled={soundEnabled} />
                  </button>
                )}
                <button
                  type="button"
                  className="battle-ctrl-btn battle-icon-btn"
                  onClick={() => resetBattle(true)}
                  title="Restart the battle"
                  aria-label="Restart battle"
                >
                  <RestartIcon size={14} />
                </button>
              </>
            )}

            <button
              type="button"
              className={`battle-ctrl-btn battle-icon-btn battle-maximize-btn ${maximized ? "is-active" : ""}`}
              onClick={() => setMaximized((prev) => !prev)}
              aria-pressed={maximized}
              title={
                maximized
                  ? "Restore battle window size"
                  : "Maximize battle modal"
              }
              aria-label={
                maximized
                  ? "Restore battle window size"
                  : "Maximize battle modal"
              }
            >
              <MaximizeIcon size={14} maximized={maximized} />
            </button>

            <button
              ref={closeBtnRef}
              type="button"
              className="close-btn"
              onClick={onClose}
              title="Close battle modal (Esc)"
              aria-label="Close battle modal"
            >
              <CloseIcon size={12} />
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

        {hud.phase === "playing" &&
          (aimingPower || hud.paused || hud.bannerText) && (
            <div className="battle-stage-top-stack">
              {aimingPowerSpec && (
                <div className="battle-aim-pill" role="status">
                  Aiming [{aimingPowerSpec.hotkey}] {aimingPowerSpec.label} —
                  Left-click map to cast · Press again to auto-target ·
                  Right-click or Esc cancels
                </div>
              )}

              {hud.paused && !aimingPower && (
                <div className="battle-pause-pill" role="status">
                  Tactical Pause — Click squads, change stances &amp; issue
                  orders, then press Space to resume
                </div>
              )}

              {hud.bannerText && (
                <div
                  className="battle-phase-banner"
                  role="status"
                  aria-live="polite"
                >
                  {hud.bannerText}
                </div>
              )}
            </div>
          )}

        {hoveredCompany && !inspectedOpen && (
          <BattleUnitCard
            data={buildUnitCardDataFromHud(hoveredCompany, hud.playerSide)}
            variant="tooltip"
          />
        )}

        {hud.phase === "playing" &&
          inspectedOpen &&
          hud.primarySelectedCompany && (
            <div className="battle-inspector-dock">
              <BattleUnitCard
                data={buildUnitCardDataFromHud(
                  hud.primarySelectedCompany,
                  hud.playerSide,
                )}
                onClose={() => setInspectedOpen(false)}
              />
            </div>
          )}

        {hud.phase === "briefing" && (
          <div className="battle-overlay-scrim is-briefing">
            <section
              className="battle-overlay-card is-briefing parchment-panel"
              aria-label="War Council Briefing"
            >
              <div className="battle-briefing-body">
                <p className="battle-overlay-prose">{briefingHeadline}</p>

                <div
                  className={`battle-briefing-intel ${commandSide === "shadow" ? "is-shadow" : ""}`}
                  aria-label="Battlefield deployment and objective"
                >
                  <span>
                    <strong>Theater:</strong> {scenario.theater}
                  </span>
                  <span>
                    <strong>Objective:</strong> {briefingObjective}
                  </span>
                  <span>
                    <strong>Starting ({activeBriefing.startingCount}):</strong>{" "}
                    {activeBriefing.startingComposition}
                  </span>
                  {activeBriefing.phase2Summary && (
                    <span>
                      <strong>Phase II (~{scenario.phase2TriggerSec}s):</strong>{" "}
                      {activeBriefing.phase2Summary}
                    </span>
                  )}
                  {activeBriefing.phase3Summary &&
                    scenario.phase3TriggerSec !== undefined && (
                      <span>
                        <strong>
                          Phase III (~{scenario.phase3TriggerSec}s):
                        </strong>{" "}
                        {activeBriefing.phase3Summary}
                      </span>
                    )}
                </div>

                <div
                  className={`battle-briefing-twist ${commandSide === "shadow" ? "is-shadow" : ""}`}
                  aria-label="Battlefield signature mechanic"
                >
                  <span className="battle-twist-tag">Battle Twist</span>
                  {scenario.battleStyleTag && (
                    <span className="battle-style-tag">
                      {scenario.battleStyleTag}
                    </span>
                  )}
                  <span>
                    {commandSide === "shadow"
                      ? scenario.shadowTwistSummary
                      : scenario.twistSummary}
                  </span>
                </div>

                <div
                  className="battle-briefing-units"
                  aria-label={
                    commandSide === "shadow"
                      ? "Shadow forces"
                      : "Free Peoples forces"
                  }
                >
                  {activeBriefing.cards.map((card) => (
                    <BattleUnitCard
                      key={`${commandSide}:${card.name}`}
                      data={card}
                      compact
                    />
                  ))}
                </div>

                <div
                  className="battle-counter-strip"
                  aria-label="Unit archetype matchups"
                >
                  <span className="battle-counter-label">Counters</span>
                  <span>
                    <strong>Cavalry</strong> ▸ Archers
                  </span>
                  <span>
                    <strong>Archers</strong> ▸ Heavy Shock
                  </span>
                  <span>
                    <strong>Heavy Shock</strong> ▸ Infantry
                  </span>
                  <span>
                    <strong>Infantry</strong> ▸ Cavalry
                  </span>
                </div>

                <div className="battle-briefing-tactics">
                  <section
                    className="battle-briefing-section"
                    aria-labelledby="briefing-abilities-heading"
                  >
                    <div className="battle-briefing-section-head">
                      <h4
                        id="briefing-abilities-heading"
                        className="battle-briefing-section-title"
                      >
                        Abilities
                      </h4>
                      <span className="battle-briefing-section-hint">
                        Q Hero · 1–2 Global · 3–4 Aimed
                      </span>
                    </div>

                    <div
                      className="battle-ability-briefing"
                      aria-label="Battlefield abilities"
                    >
                      {hud.activeHeroSkill && (
                        <div className="battle-ability-briefing-item is-hero">
                          <div className="battle-ability-briefing-head">
                            <strong>
                              [Q] {hud.activeHeroSkill.heroName}:{" "}
                              {hud.activeHeroSkill.label}
                            </strong>
                            <span className="battle-ability-kind-tag is-hero">
                              Hero · {hud.activeHeroSkill.cooldownSec}s
                            </span>
                          </div>
                          <span>{hud.activeHeroSkill.effectSummary}</span>
                        </div>
                      )}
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
                              {item.isPower ? "Aimed" : "Global"} ·{" "}
                              {item.cooldownSec}s
                            </span>
                          </div>
                          <span>
                            {item.effectSummary.replace(
                              /^Target Area:\s*/i,
                              "",
                            )}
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
                      <h4
                        id="briefing-stances-heading"
                        className="battle-briefing-section-title"
                      >
                        Stances
                      </h4>
                      <span className="battle-briefing-section-hint">
                        Z · X · C
                      </span>
                    </div>

                    <div
                      className="battle-stance-briefing"
                      aria-label="Tactical stances"
                    >
                      {STANCE_ORDER.map((stance) => {
                        const spec = STANCE_MODIFIERS[stance];
                        return (
                          <div
                            key={stance}
                            className={`battle-stance-briefing-item is-${stance}`}
                          >
                            <strong>
                              [{spec.hotkey}] {spec.label}
                            </strong>
                            <span>{spec.effectSummary}</span>
                          </div>
                        );
                      })}
                    </div>
                  </section>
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
              <p className="drawer-eyebrow">{outcome.eyebrow}</p>
              <div className="battle-outcome-head">
                <h3 className="battle-overlay-title">{outcome.title}</h3>
                {hud.commendation && (
                  <span className="battle-commendation-badge">
                    {hud.commendation}
                  </span>
                )}
              </div>
              <p className="battle-overlay-prose">{outcome.prose}</p>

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
                  <dt>
                    {isShadowPlayer ? "Free Peoples Routed" : "Shadow Routed"}
                  </dt>
                  <dd>
                    {isShadowPlayer
                      ? `${hud.stats.freeCompaniesLost} companies (${hud.stats.freeKilledSoldiers} slain)`
                      : `${hud.stats.shadowCompaniesRouted} companies (${hud.stats.shadowKilledSoldiers} slain)`}
                  </dd>
                </div>
                <div>
                  <dt>Tactical Execution</dt>
                  <dd>
                    {hud.stats.flankHits} flanks · {hud.stats.chargeHits}{" "}
                    charges ·{" "}
                    {isShadowPlayer
                      ? hud.stats.shadowKilledSoldiers
                      : hud.stats.freeKilledSoldiers}{" "}
                    fallen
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
                    resetBattle(false, flipped);
                  }}
                >
                  Command{" "}
                  {commandSide === "free" ? "The Shadow" : "Free Peoples"}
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
        maximized={maximized}
        onToggleCollapse={() => setFooterCollapsed((v) => !v)}
        onMinimapOrder={handleMinimapOrder}
        onSelectCompany={handleSelectSquadPill}
        onSelectAll={handleSelectAll}
        onSetStance={handleSetStance}
        onActivateAbility={handleAbility}
        onTriggerPower={handleTriggerPower}
        onActivateHeroSkill={handleActivateHeroSkill}
        onToggleInspect={() => setInspectedOpen((v) => !v)}
        onToggleTapMove={() => setTapMoveMode((v) => !v)}
      />
    </ModalDialog>
  );
}
