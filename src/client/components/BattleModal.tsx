import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getBattleEnhancement,
  getWarCouncilPerks,
} from "../data/battleEnhancements.ts";
import {
  ARCHETYPE_STATS,
  BATTLE_SCENARIO_BY_ID,
  BATTLE_SCENARIOS,
  BATTLE_WORLD_HEIGHT,
  BATTLE_WORLD_WIDTH,
} from "../data/battleScenarios.ts";
import { getBattleUnitProfile } from "../data/battleUnits.ts";
import { getChronicleIllustration } from "../data/illustrations.ts";
import type {
  BattleAbilityId,
  BattleArchetype,
  BattleCameraState,
  BattleCompanySpawn,
  BattleDifficulty,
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
  disposeBattleRenderCaches,
  renderBattleCanvas,
  renderBattleMinimap,
} from "../lib/battleRenderer.ts";
import {
  type BattleHudCompanySnapshot,
  type BattleHudSnapshot,
  type BattleRect,
  DEFAULT_BATTLE_CAMERA,
  STANCE_MODIFIERS,
  STANCE_ORDER,
  activateBattleAbility,
  activateBattleLandmark,
  activateHeroSkill,
  canSideAttackObjective,
  castBattlePower,
  clampBattleCamera,
  clearSelection,
  clientToBattleWorldPoint,
  createBattleState,
  drainBattleSounds,
  enterDeployPhase,
  extractBattleHud,
  extractCompanySnapshot,
  findBestPowerTarget,
  findCompanyAtPoint,
  findLandmarkAtPoint,
  findStructureAtPoint,
  getEnemySide,
  hasSelectedPlayerCompanies,
  issueAttackObjectiveOrder,
  issueAttackOrder,
  issueAttackStructureOrder,
  issueMoveOrder,
  repositionDeployCompany,
  resetDeployPositions,
  returnToBriefing,
  selectAllPlayerCompanies,
  selectCompaniesInRect,
  selectCompanyById,
  setBattleSpeed,
  setSelectedStance,
  startBattle,
  togglePause,
} from "../lib/battleSim.ts";
import { useBattleLoop } from "../hooks/useBattleLoop.ts";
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

  const summarizeWave = (wave: BattleCompanySpawn[]) =>
    wave.length > 0
      ? wave
          .map((s) => `${s.name} (${ARCHETYPE_STATS[s.archetype].label})`)
          .join(", ")
      : null;

  return {
    cards: allCards.slice(0, 4),
    startingCount: starting.length,
    startingComposition: summarizeArchetypes(starting),
    phase2Summary: summarizeWave(phase2),
    phase3Summary: summarizeWave(phase3),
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
  deployCompanyId?: string;
  isPanning?: boolean;
  startCamCx?: number;
  startCamCy?: number;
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
  const stageRef = useRef<HTMLDivElement | null>(null);
  const minimapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const stageSizeRef = useRef<{ width: number; height: number }>({
    width: BATTLE_WORLD_WIDTH,
    height: BATTLE_WORLD_HEIGHT,
  });
  const cameraRef = useRef<BattleCameraState>({ ...DEFAULT_BATTLE_CAMERA });
  const [cameraZoom, setCameraZoom] = useState(1);
  const [commandSide, setCommandSide] =
    useState<BattleSide>(defaultCommandSide);
  const commandSideRef = useRef<BattleSide>(defaultCommandSide);
  commandSideRef.current = commandSide;
  const [difficulty, setDifficulty] = useState<BattleDifficulty>("standard");
  const difficultyRef = useRef<BattleDifficulty>("standard");
  difficultyRef.current = difficulty;
  const defaultPerkId = getWarCouncilPerks(scenario.id, defaultCommandSide)[0]
    .id;
  const [selectedPerkId, setSelectedPerkId] = useState<string | null>(
    defaultPerkId,
  );
  const selectedPerkIdRef = useRef<string | null>(defaultPerkId);
  selectedPerkIdRef.current = selectedPerkId;
  const [landmarkHovered, setLandmarkHovered] = useState(false);

  const enhancement = useMemo(
    () => getBattleEnhancement(scenario.id),
    [scenario.id],
  );
  const sidePerks = useMemo(
    () => getWarCouncilPerks(scenario.id, commandSide),
    [scenario.id, commandSide],
  );
  const battleArt = useMemo(
    () => getChronicleIllustration("battle", scenario.id),
    [scenario.id],
  );
  const nextScenario = useMemo(() => {
    const idx = BATTLE_SCENARIOS.findIndex((s) => s.id === scenario.id);
    return idx >= 0
      ? BATTLE_SCENARIOS[(idx + 1) % BATTLE_SCENARIOS.length]
      : null;
  }, [scenario.id]);

  const simRef = useRef<BattleState | null>(null);
  const initialSim = (simRef.current ??= defaultAutoStart
    ? startBattle(
        createBattleState(scenario, defaultCommandSide, {
          perkId: defaultPerkId,
          difficulty: "standard",
        }),
        scenario,
      )
    : createBattleState(scenario, defaultCommandSide, {
        perkId: defaultPerkId,
        difficulty: "standard",
      }));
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
    hoveredLandmark: false,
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
  const [hoveredCompany, setHoveredCompany] =
    useState<BattleHudCompanySnapshot | null>(null);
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
    const stageW = stageSizeRef.current.width;
    const stageH = stageSizeRef.current.height;
    const clampedCam = clampBattleCamera(cameraRef.current, stageW, stageH);
    cameraRef.current = clampedCam;
    interactionRef.current.ambientFx = effectiveAmbientFx;
    interactionRef.current.dpr = dpr;
    interactionRef.current.viewWidth = stageW;
    interactionRef.current.viewHeight = stageH;
    interactionRef.current.camera = clampedCam;
    const ctx = prepareCanvasContext(canvasRef.current, stageW, stageH, dpr);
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
      renderBattleMinimap(
        mctx,
        state,
        scenario,
        PALANTIR_MINIMAP_SIZE,
        clampedCam,
      );
    }
  }, [scenario, effectiveAmbientFx]);

  const setCamera = useCallback(
    (next: BattleCameraState) => {
      const clamped = clampBattleCamera(
        next,
        stageSizeRef.current.width,
        stageSizeRef.current.height,
      );
      cameraRef.current = clamped;
      setCameraZoom(Number(clamped.zoom.toFixed(2)));
      drawFrame();
    },
    [drawFrame],
  );

  // ResizeObserver keeps the expanded diorama canvas crisp at 100% of .battle-stage
  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    const el = stageRef.current;
    if (!el) return;
    const syncSize = () => {
      const w = Math.max(320, Math.round(el.clientWidth || BATTLE_WORLD_WIDTH));
      const h = Math.max(
        200,
        Math.round(el.clientHeight || BATTLE_WORLD_HEIGHT),
      );
      stageSizeRef.current = { width: w, height: h };
      drawFrame();
    };
    syncSize();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(syncSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, drawFrame, maximized, footerCollapsed]);

  const clearAimingMode = useCallback(() => {
    aimingPowerRef.current = null;
    interactionRef.current.aimingPower = null;
    setAimingPower(null);
  }, []);

  const clearTransientUi = useCallback(() => {
    interactionRef.current = {
      hoveredCompanyId: null,
      hoveredLandmark: false,
      marqueeRect: null,
      aimingPower: null,
      hoverWorldPoint: null,
    };
    dragRef.current = null;
    aimingPowerRef.current = null;
    setAimingPower(null);
    setHoveredCompany(null);
    setLandmarkHovered(false);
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
    (
      autoStart = false,
      sideOverride?: BattleSide,
      perkOverride?: string | null,
      diffOverride?: BattleDifficulty,
    ) => {
      const nextSide = sideOverride ?? commandSideRef.current;
      const nextDiff = diffOverride ?? difficultyRef.current;
      const nextPerk =
        perkOverride !== undefined
          ? perkOverride
          : sideOverride && sideOverride !== commandSideRef.current
            ? getWarCouncilPerks(scenario.id, nextSide)[0].id
            : (selectedPerkIdRef.current ??
              getWarCouncilPerks(scenario.id, nextSide)[0].id);
      commandSideRef.current = nextSide;
      difficultyRef.current = nextDiff;
      selectedPerkIdRef.current = nextPerk;
      setCommandSide(nextSide);
      setDifficulty(nextDiff);
      setSelectedPerkId(nextPerk);
      cameraRef.current = { ...DEFAULT_BATTLE_CAMERA };
      setCameraZoom(1);
      const fresh = createBattleState(scenario, nextSide, {
        perkId: nextPerk,
        difficulty: nextDiff,
      });
      if (autoStart) startBattle(fresh, scenario);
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
      clearTransientUi();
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
    resetBattle(
      !prev ? defaultAutoStart : false,
      nextSide,
      getWarCouncilPerks(scenario.id, nextSide)[0].id,
      difficultyRef.current,
    );
  }, [
    open,
    scenario.id,
    defaultCommandSide,
    defaultAutoStart,
    clearTransientUi,
    resetBattle,
    drawFrame,
    defaultMaximized,
  ]);

  useEffect(() => () => disposeBattleRenderCaches(), []);

  useEffect(() => {
    if (open && !footerCollapsed) drawFrame();
  }, [open, footerCollapsed, drawFrame]);

  const primarySelectedId = hud.primarySelectedCompany?.id ?? null;
  useEffect(() => {
    if (!primarySelectedId || hud.phase !== "playing") {
      setInspectedOpen(false);
    }
  }, [primarySelectedId, hud.phase]);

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

  const syncHudFromState = useCallback(
    (state: BattleState) => setHud(extractBattleHud(state, scenario)),
    [scenario],
  );

  useBattleLoop({
    open,
    playing: hud.phase === "playing",
    paused: hud.paused,
    ambientFx: effectiveAmbientFx,
    simRef,
    scenario,
    flushBattleSounds,
    clearTransientUi,
    drawFrame,
    onHudSync: syncHudFromState,
    reportIfComplete,
  });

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

  const handleActivateLandmark = useCallback(() => {
    const state = simRef.current;
    if (state && activateBattleLandmark(state, scenario)) {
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
        e.metaKey ||
        e.ctrlKey ||
        (state.phase !== "playing" && state.phase !== "deploy")
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      // Arrow keys pan smoothly through the expanded diorama (works in deploy & playing)
      if (
        key === "arrowleft" ||
        key === "arrowright" ||
        key === "arrowup" ||
        key === "arrowdown"
      ) {
        const panStep = 64 / Math.max(1, cameraRef.current.zoom);
        const dx =
          key === "arrowleft" ? -panStep : key === "arrowright" ? panStep : 0;
        const dy =
          key === "arrowup" ? -panStep : key === "arrowdown" ? panStep : 0;
        setCamera({
          ...cameraRef.current,
          cx: cameraRef.current.cx + dx,
          cy: cameraRef.current.cy + dy,
        });
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (key === "0" || key === "r") {
        setCamera({ ...DEFAULT_BATTLE_CAMERA });
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      if (e.repeat || e.altKey || state.phase !== "playing") {
        return;
      }

      let handled = true;
      switch (key) {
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
        case "e":
          handleActivateLandmark();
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
    handleActivateLandmark,
    setCamera,
  ]);

  const toWorldPoint = (clientX: number, clientY: number): Point | null =>
    clientToBattleWorldPoint(
      canvasRef.current,
      clientX,
      clientY,
      false,
      cameraRef.current,
    );

  const handleCanvasWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const state = simRef.current;
    if (!state || (state.phase !== "playing" && state.phase !== "deploy"))
      return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.14 : 0.88;
    const prevZoom = cameraRef.current.zoom;
    const nextZoom = Math.max(1, Math.min(2, prevZoom * factor));
    const before = toWorldPoint(e.clientX, e.clientY);
    if (!before || Math.abs(nextZoom - prevZoom) < 0.001) return;
    const nextCam: BattleCameraState = { ...cameraRef.current, zoom: nextZoom };
    // Keep cursor anchored on the same world point while zooming
    const ratio = prevZoom / nextZoom;
    nextCam.cx = before.x + (cameraRef.current.cx - before.x) * ratio;
    nextCam.cy = before.y + (cameraRef.current.cy - before.y) * ratio;
    setCamera(nextCam);
  };

  const handleCanvasPointerDown = (
    e: React.PointerEvent<HTMLCanvasElement>,
  ) => {
    const state = simRef.current;
    if (!state || (state.phase !== "playing" && state.phase !== "deploy"))
      return;
    const pt = toWorldPoint(e.clientX, e.clientY);
    if (!pt) return;

    // Middle mouse or Alt+Left drags to pan across the expanded battlefield diorama
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      e.preventDefault();
      dragRef.current = {
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startWorld: pt,
        isMarquee: false,
        isPanning: true,
        startCamCx: cameraRef.current.cx,
        startCamCy: cameraRef.current.cy,
      };
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic events
      }
      return;
    }

    // Deploy phase: left-click drags any friendly starting company inside deployment zone
    if (state.phase === "deploy") {
      if (e.button !== 0) return;
      const friendly = findCompanyAtPoint(state, pt, state.playerSide, 16);
      if (friendly) {
        selectCompanyById(state, friendly.id, false);
        dragRef.current = {
          pointerId: e.pointerId,
          startClientX: e.clientX,
          startClientY: e.clientY,
          startWorld: pt,
          isMarquee: false,
          deployCompanyId: friendly.id,
        };
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic events
        }
        syncHudAndDraw();
      }
      return;
    }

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

    // Interactive On-Map Landmark click activates instantly when ready
    const lm = findLandmarkAtPoint(state, pt, 12);
    if (lm && lm.chargeProgress >= 1) {
      e.preventDefault();
      handleActivateLandmark();
      return;
    }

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
    if (!state || (state.phase !== "playing" && state.phase !== "deploy"))
      return;

    const drag = dragRef.current;
    if (drag && drag.pointerId === e.pointerId && drag.isPanning) {
      const stageW = stageSizeRef.current.width;
      const stageH = stageSizeRef.current.height;
      const baseScale = Math.min(
        stageW / BATTLE_WORLD_WIDTH,
        stageH / BATTLE_WORLD_HEIGHT,
      );
      const scale = baseScale * cameraRef.current.zoom;
      const dx = (e.clientX - drag.startClientX) / scale;
      const dy = (e.clientY - drag.startClientY) / scale;
      setCamera({
        ...cameraRef.current,
        cx: (drag.startCamCx ?? BATTLE_WORLD_WIDTH / 2) - dx,
        cy: (drag.startCamCy ?? BATTLE_WORLD_HEIGHT / 2) - dy,
      });
      return;
    }

    const pt = toWorldPoint(e.clientX, e.clientY);
    if (!pt) return;
    interactionRef.current.hoverWorldPoint = pt;

    if (drag && drag.pointerId === e.pointerId && drag.deployCompanyId) {
      repositionDeployCompany(state, drag.deployCompanyId, pt, scenario);
      drawFrame();
      return;
    }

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

    const hitLm =
      state.phase === "playing" &&
      !aimingPowerRef.current &&
      Boolean(findLandmarkAtPoint(state, pt, 12));
    const lmChanged = hitLm !== Boolean(interactionRef.current.hoveredLandmark);
    if (lmChanged) {
      interactionRef.current.hoveredLandmark = hitLm;
      setLandmarkHovered(hitLm);
    }

    const hovered =
      findCompanyAtPoint(state, pt, state.playerSide, 10) ??
      findCompanyAtPoint(state, pt, getEnemySide(state.playerSide), 10);
    const nextHoverId = hovered?.id ?? null;
    const hoveredChanged =
      nextHoverId !== interactionRef.current.hoveredCompanyId;
    if (hoveredChanged) {
      interactionRef.current.hoveredCompanyId = nextHoverId;
      setHoveredCompany(
        nextHoverId ? extractCompanySnapshot(state, nextHoverId) : null,
      );
    }
    if (
      state.phase === "playing" &&
      state.paused &&
      (aimingPowerRef.current || drag?.isMarquee || hoveredChanged || lmChanged)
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
      setHoveredCompany(null);
    }
    const hadLm = Boolean(interactionRef.current.hoveredLandmark);
    if (hadLm) {
      interactionRef.current.hoveredLandmark = false;
      setLandmarkHovered(false);
    }
    if (
      simRef.current?.phase === "playing" &&
      simRef.current.paused &&
      (hadAim || hadHover || hadLm)
    ) {
      drawFrame();
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const state = simRef.current;
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;
    if (drag.isPanning || drag.deployCompanyId) {
      syncHudAndDraw();
      return;
    }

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
    startBattle(simRef.current, scenario);
    syncHudAndDraw();
  };

  const handleEnterDeploy = () => {
    if (!simRef.current) return;
    enterDeployPhase(simRef.current);
    syncHudAndDraw();
  };

  const handleReturnBriefing = () => {
    if (!simRef.current) return;
    returnToBriefing(simRef.current);
    syncHudAndDraw();
  };

  const handleResetDeploy = () => {
    if (!simRef.current) return;
    resetDeployPositions(simRef.current, scenario);
    syncHudAndDraw();
  };

  const handleSelectPerk = (perkId: string) => {
    const next = selectedPerkId === perkId ? null : perkId;
    resetBattle(false, commandSide, next, difficulty);
  };

  const handleSwitchDifficulty = (nextDiff: BattleDifficulty) => {
    if (nextDiff === difficulty) return;
    resetBattle(false, commandSide, selectedPerkId, nextDiff);
  };

  const handleSwitchCommandSide = (nextSide: BattleSide) => {
    if (nextSide === commandSide) return;
    resetBattle(
      false,
      nextSide,
      getWarCouncilPerks(scenario.id, nextSide)[0].id,
      difficulty,
    );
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

  const visibleHoveredCompany =
    hud.phase === "playing" && !aimingPower ? hoveredCompany : null;

  const objectiveText =
    hud.objectiveMode === "survive"
      ? `${formatClock(hud.objectiveHp)} left`
      : `${hud.objectiveHp} / ${hud.objectiveMaxHp}`;

  return (
    <ModalDialog
      label={`${scenario.title} War Table`}
      backdropClassName={`battle-modal-backdrop ${maximized ? "is-maximized" : ""}`}
      dialogClassName={`battle-dialog is-theater-${enhancement.theaterTheme} ${hud.phase === "briefing" || hud.phase === "victory" || hud.phase === "defeat" ? "is-overlay-open" : ""} ${maximized ? "is-maximized" : ""} ${commandSide === "shadow" ? "is-shadow-command" : ""}`}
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
              <>
                <button
                  type="button"
                  className="btn-primary battle-begin-btn"
                  onClick={handleBeginBattle}
                >
                  Begin Battle
                </button>
                <button
                  type="button"
                  className="battle-ctrl-btn battle-deploy-btn"
                  onClick={handleEnterDeploy}
                >
                  Deploy Forces
                </button>
              </>
            )}

            {hud.phase === "deploy" && (
              <>
                <button
                  type="button"
                  className="battle-ctrl-btn"
                  onClick={handleReturnBriefing}
                >
                  Briefing
                </button>
                <button
                  type="button"
                  className="battle-ctrl-btn"
                  onClick={handleResetDeploy}
                >
                  Reset
                </button>
                <button
                  type="button"
                  className="btn-primary battle-begin-btn"
                  onClick={handleBeginBattle}
                >
                  Sound the Charge!
                </button>
              </>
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

            {hud.phase !== "briefing" && hud.phase !== "deploy" && (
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

      <div ref={stageRef} className="battle-stage">
        <canvas
          ref={canvasRef}
          width={BATTLE_WORLD_WIDTH}
          height={BATTLE_WORLD_HEIGHT}
          className={`battle-canvas ${tapMoveMode ? "is-tap-move" : ""} ${aimingPower ? "is-aiming" : ""} ${hud.phase === "deploy" ? "is-deploying" : ""} ${landmarkHovered ? "is-landmark-hover" : ""}`}
          aria-label={`Tactical battlefield map of ${scenario.title}`}
          onContextMenu={(e) => e.preventDefault()}
          onWheel={handleCanvasWheel}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerLeave={handleCanvasPointerLeave}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerCancel}
        />

        {(hud.phase === "playing" || hud.phase === "deploy") && (
          <div
            className="battle-camera-controls"
            role="group"
            aria-label="Battlefield camera zoom"
          >
            <button
              type="button"
              className="battle-cam-btn"
              onClick={() =>
                setCamera({
                  ...cameraRef.current,
                  zoom: cameraRef.current.zoom - 0.25,
                })
              }
              aria-label="Zoom out battlefield"
              title="Zoom out"
            >
              −
            </button>
            <button
              type="button"
              className="battle-cam-btn battle-cam-fit"
              onClick={() => setCamera({ ...DEFAULT_BATTLE_CAMERA })}
              title="Reset view (R) — Pan with Arrows or Alt+Drag"
            >
              {cameraZoom > 1.02 ? `${cameraZoom.toFixed(1)}×` : "Fit"}
            </button>
            <button
              type="button"
              className="battle-cam-btn"
              onClick={() =>
                setCamera({
                  ...cameraRef.current,
                  zoom: cameraRef.current.zoom + 0.25,
                })
              }
              aria-label="Zoom in battlefield"
              title="Zoom in (Scroll wheel)"
            >
              +
            </button>
          </div>
        )}

        {hud.phase === "deploy" && (
          <div className="battle-stage-top-stack">
            <div className="battle-pause-pill" role="status">
              Deploy Forces — Drag starting companies inside the glowing zone,
              scroll or Arrows to pan, then click Sound the Charge!
            </div>
          </div>
        )}

        {hud.phase === "playing" && hud.cutIn && (
          <aside
            className={`battle-cutin-ribbon is-${hud.cutIn.tone}`}
            role="status"
            aria-live="polite"
          >
            {hud.cutIn.portraitProfileId && (
              <img
                src={
                  getBattleUnitProfile(hud.cutIn.portraitProfileId).portraitSrc
                }
                alt={hud.cutIn.speaker}
                className="battle-cutin-portrait"
              />
            )}
            <div className="battle-cutin-copy">
              <span className="battle-cutin-speaker">{hud.cutIn.speaker}</span>
              <strong className="battle-cutin-title">{hud.cutIn.title}</strong>
              <span className="battle-cutin-quote">“{hud.cutIn.quote}”</span>
            </div>
          </aside>
        )}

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

        {visibleHoveredCompany && !inspectedOpen && (
          <BattleUnitCard
            data={buildUnitCardDataFromHud(
              visibleHoveredCompany,
              hud.playerSide,
            )}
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
                <div className="battle-briefing-hero">
                  {battleArt && (
                    <img
                      src={battleArt.src}
                      alt={battleArt.alt}
                      className="battle-briefing-hero-img"
                    />
                  )}
                  <div className="battle-briefing-hero-overlay">
                    <div className="battle-briefing-hero-meta">
                      <span className="battle-weather-pill">
                        {enhancement.weatherLabel}
                      </span>
                      {scenario.battleStyleTag && (
                        <span className="battle-style-tag">
                          {scenario.battleStyleTag}
                        </span>
                      )}
                      <div
                        className="battle-difficulty-toggle"
                        role="group"
                        aria-label="Battle difficulty"
                      >
                        <button
                          type="button"
                          aria-pressed={difficulty === "standard"}
                          className={`battle-diff-btn ${difficulty === "standard" ? "is-active" : ""}`}
                          onClick={() => handleSwitchDifficulty("standard")}
                        >
                          Standard
                        </button>
                        <button
                          type="button"
                          aria-pressed={difficulty === "heroic"}
                          className={`battle-diff-btn is-heroic ${difficulty === "heroic" ? "is-active" : ""}`}
                          onClick={() => handleSwitchDifficulty("heroic")}
                        >
                          Heroic
                        </button>
                      </div>
                    </div>
                    <p className="battle-overlay-prose">{briefingHeadline}</p>
                  </div>
                </div>

                <section
                  className="battle-perk-strip"
                  aria-label="War Council Perks"
                >
                  <div className="battle-briefing-section-head">
                    <h4 className="battle-briefing-section-title">
                      War Council Doctrine
                    </h4>
                    <span className="battle-briefing-section-hint">
                      Choose 1 bonus (optional)
                    </span>
                  </div>
                  <div className="battle-perk-grid">
                    {sidePerks.map((perk) => {
                      const active = selectedPerkId === perk.id;
                      return (
                        <button
                          key={perk.id}
                          type="button"
                          aria-pressed={active}
                          className={`battle-perk-card ${active ? "is-selected" : ""}`}
                          onClick={() => handleSelectPerk(perk.id)}
                        >
                          <span className="battle-perk-head">
                            <strong>{perk.label}</strong>
                            <span className="battle-perk-sub">
                              {perk.subtitle}
                            </span>
                          </span>
                          <span className="battle-perk-effect">
                            {perk.effectSummary}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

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
              {battleArt && (
                <div className="battle-outcome-hero">
                  <img
                    src={battleArt.src}
                    alt={battleArt.alt}
                    className="battle-outcome-hero-img"
                  />
                  <div className="battle-outcome-hero-scrim">
                    <p className="drawer-eyebrow">{outcome.eyebrow}</p>
                    <div className="battle-outcome-head">
                      <h3 className="battle-overlay-title">{outcome.title}</h3>
                      <div className="battle-outcome-badges">
                        {hud.difficulty === "heroic" && won && (
                          <span className="battle-commendation-badge is-heroic">
                            Heroic Triumph
                          </span>
                        )}
                        {hud.commendation && (
                          <span className="battle-commendation-badge">
                            {hud.commendation}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <p className="battle-overlay-prose">{outcome.prose}</p>

              {hud.mvpCompany && (
                <div className="battle-mvp-card" aria-label="MVP Battalion">
                  <img
                    src={
                      getBattleUnitProfile(hud.mvpCompany.unitProfileId)
                        .portraitSrc
                    }
                    alt={hud.mvpCompany.name}
                    className="battle-mvp-portrait"
                  />
                  <div className="battle-mvp-meta">
                    <span className="battle-mvp-eyebrow">MVP Battalion</span>
                    <strong>{hud.mvpCompany.name}</strong>
                    <span>
                      {hud.mvpCompany.kills} slain ·{" "}
                      {hud.mvpCompany.damageDealt} dmg
                    </span>
                  </div>
                </div>
              )}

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
                    charges · {hud.stats.landmarkUses} landmark ·{" "}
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
                {won && nextScenario && nextScenario.id !== scenario.id && (
                  <button
                    type="button"
                    className="btn-secondary battle-next-btn"
                    onClick={() => onSelectBattle(nextScenario.id)}
                  >
                    Next: {nextScenario.title} →
                  </button>
                )}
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
        onActivateLandmark={handleActivateLandmark}
        onToggleInspect={() => setInspectedOpen((v) => !v)}
        onToggleTapMove={() => setTapMoveMode((v) => !v)}
      />
    </ModalDialog>
  );
}
