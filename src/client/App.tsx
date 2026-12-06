import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AtlasToolsDock } from "./components/AtlasToolsDock.tsx";
import { BattleModal } from "./components/BattleModal.tsx";
import { CodexDrawer } from "./components/CodexDrawer.tsx";
import { type ActiveBattleTacticState, DetailDrawer } from "./components/DetailDrawer.tsx";
import { MiddleEarthMap } from "./components/MiddleEarthMap.tsx";
import { PalantirModal } from "./components/PalantirModal.tsx";
import { QuestDrawer } from "./components/QuestDrawer.tsx";
import { RiddleModal } from "./components/RiddleModal.tsx";
import { RoutePlayer } from "./components/RoutePlayer.tsx";
import { TimelineBar } from "./components/TimelineBar.tsx";
import { TopBar } from "./components/TopBar.tsx";
import { BATTLE_TACTICS_BY_ID } from "./data/battleTactics.ts";
import { BEACON_STATIONS } from "./data/geography.ts";
import {
  BATTLE_BY_ID,
  BATTLES,
  CHARACTER_BY_ID,
  LOCATION_BY_ID,
  LOCATIONS,
  ROUTE_BY_ID,
  parseHashSelection,
} from "./data/lore.ts";
import { PALANTIR_BY_ID, getPalantirVision } from "./data/palantiri.ts";
import {
  ALL_QUEST_ENDINGS,
  ALL_QUEST_NODE_BY_ID,
  HOBBIT_QUEST_START_NODE_ID,
  INITIAL_HOBBIT_QUEST_STATS,
  INITIAL_QUEST_STATS,
  QUEST_CAMPAIGNS,
  QUEST_START_NODE_ID,
  resolveQuestChoice,
} from "./data/quest.ts";
import { TIMELINE_MAX_DAY } from "./data/timeline.ts";
import type {
  AtlasToast,
  CodexTab,
  Faction,
  MapLens,
  PalantirId,
  Point,
  QuestCampaignId,
  QuestChoice,
  QuestFlag,
  QuestStats,
  RiddlePuzzleId,
  Selection,
  TimelinePartyId,
  TimelineSpeed,
} from "./data/types.ts";
import { useMapCamera } from "./hooks/useMapCamera.ts";
import { MiddleEarthAudioEngine } from "./lib/audio.ts";
import type { FocusInsets } from "./lib/camera.ts";
import { interpolateStops } from "./lib/route.ts";
import {
  evaluateTimelineSnapshot,
  getTimelinePlaybackRate,
} from "./lib/timeline.ts";

const STOP_SPEED = 0.55; // Stops traversed per second during route playback.
const QUEST_ENDINGS_STORAGE_KEY = "lotr-atlas-quest-endings";
const RIDDLES_STORAGE_KEY = "lotr-atlas-riddles-solved";

const VALID_ENDING_IDS = new Set(ALL_QUEST_ENDINGS.map((e) => e.id));
const VALID_RIDDLE_IDS = new Set<string>(["doors-of-durin", "riddles-in-the-dark"]);

function isReloadNavigation(): boolean {
  if (typeof window === "undefined") return false;
  const navEntry = window.performance?.getEntriesByType?.("navigation")?.[0] as
    | PerformanceNavigationTiming
    | undefined;
  return navEntry?.type === "reload";
}

function loadStoredSet<T extends string>(key: string, validIds: Set<string>): Set<T> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((item): item is T => typeof item === "string" && validIds.has(item)));
  } catch {
    return new Set();
  }
}

function saveStoredSet(key: string, values: ReadonlySet<string>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(Array.from(values)));
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}

interface QuestHistoryEntry {
  nodeId: string;
  stats: QuestStats;
  flags: QuestFlag[];
}

interface QuestCampaignProgress {
  nodeId: string;
  stats: QuestStats;
  flags: QuestFlag[];
  history: QuestHistoryEntry[];
}

function createInitialQuestProgress(): Record<QuestCampaignId, QuestCampaignProgress> {
  return {
    "ring-goes-south": {
      nodeId: QUEST_START_NODE_ID,
      stats: INITIAL_QUEST_STATS,
      flags: [],
      history: [],
    },
    "there-and-back-again": {
      nodeId: HOBBIT_QUEST_START_NODE_ID,
      stats: INITIAL_HOBBIT_QUEST_STATS,
      flags: [],
      history: [],
    },
  };
}

export function App() {
  const mapSvgRef = useRef<SVGSVGElement | null>(null);
  const followScaleRef = useRef<number | null>(null);
  const routeProgressRef = useRef(0);
  const followCameraRef = useRef(true);
  const audioRef = useRef<MiddleEarthAudioEngine | null>(null);
  const timersRef = useRef<number[]>([]);
  const beaconTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [codexOpen, setCodexOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<CodexTab>("locations");
  const [searchQuery, setSearchQuery] = useState("");
  const [factionFilter, setFactionFilter] = useState<Faction | "all">("all");
  const [showTopography, setShowTopography] = useState(true);
  const [showBattles, setShowBattles] = useState(true);
  const [ambientFx, setAmbientFx] = useState(true);
  const [mapLens, setMapLens] = useState<MapLens>("parchment");
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [toast, setToast] = useState<AtlasToast | null>(null);

  const [selection, setSelection] = useState<Selection>(() => {
    if (typeof window === "undefined" || isReloadNavigation()) return null;
    return parseHashSelection(window.location.hash);
  });
  const selectionRef = useRef(selection);
  selectionRef.current = selection;

  // Single-route playback state
  const [activeRouteId, setActiveRouteId] = useState<string | null>(null);
  const [routeProgress, setRouteProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [followCamera, setFollowCamera] = useState(true);
  followCameraRef.current = followCamera;

  // Synchronized War of the Ring Timeline state
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [timelineDay, setTimelineDay] = useState(0);
  const timelineDayRef = useRef(0);
  const [timelinePlaying, setTimelinePlaying] = useState(false);
  const [timelineSpeed, setTimelineSpeed] = useState<TimelineSpeed>(1);
  const [focusParty, setFocusParty] = useState<TimelinePartyId | "all">("all");
  const focusPartyRef = useRef(focusParty);
  focusPartyRef.current = focusParty;
  const lastCrossedMilestoneDayRef = useRef<number>(-1);

  // Choose Your Path Quest state (supports multiple campaigns)
  const [questOpen, setQuestOpen] = useState(false);
  const [activeCampaignId, setActiveCampaignId] = useState<QuestCampaignId>("ring-goes-south");
  const [questProgressByCampaign, setQuestProgressByCampaign] = useState<
    Record<QuestCampaignId, QuestCampaignProgress>
  >(createInitialQuestProgress);
  const [hoveredChoiceId, setHoveredChoiceId] = useState<string | null>(null);
  const [unlockedEndings, setUnlockedEndings] = useState<Set<string>>(() =>
    loadStoredSet<string>(QUEST_ENDINGS_STORAGE_KEY, VALID_ENDING_IDS),
  );

  // Battle Tactics phase animation state
  const [battleTacticState, setBattleTacticState] = useState<ActiveBattleTacticState | null>(null);

  // Tactical RTS Battle War-Table Modal state
  const [activeBattleId, setActiveBattleId] = useState<string | null>(null);

  // Palantíri Seeing-Stones Network state
  const [showPalantiri, setShowPalantiri] = useState(false);
  const [activePalantirId, setActivePalantirId] = useState<PalantirId | null>(null);
  const [palantirVisionIdx, setPalantirVisionIdx] = useState(0);

  // Riddles & Beacons & Living Map Easter Eggs
  const [activeRiddle, setActiveRiddle] = useState<RiddlePuzzleId | null>(null);
  const [solvedRiddles, setSolvedRiddles] = useState<Set<RiddlePuzzleId>>(() =>
    loadStoredSet<RiddlePuzzleId>(RIDDLES_STORAGE_KEY, VALID_RIDDLE_IDS),
  );
  const [beaconLitCount, setBeaconLitCount] = useState(0);
  const [shipSailing, setShipSailing] = useState(false);
  const [volcanoErupting, setVolcanoErupting] = useState(false);
  const [compassSpinning, setCompassSpinning] = useState(false);
  const [smokePuffing, setSmokePuffing] = useState(false);
  const [eaglesSoaring, setEaglesSoaring] = useState(false);
  const [morgulBeaming, setMorgulBeaming] = useState(false);
  const [leavesDrifting, setLeavesDrifting] = useState(false);
  const [isenFlooding, setIsenFlooding] = useState(false);
  const [dragonSmoking, setDragonSmoking] = useState(false);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    if (typeof window === "undefined") return 0;
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const showToast = useCallback(
    (title: string, message: string, tone: AtlasToast["tone"] = "gold", ms = 3800) => {
      if (typeof window === "undefined") return;
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), title, message, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, ms);
    },
    [],
  );

  useEffect(() => {
    return () => {
      for (const id of timersRef.current) window.clearTimeout(id);
      if (beaconTimerRef.current !== null) window.clearInterval(beaconTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      audioRef.current?.dispose();
    };
  }, []);

  const {
    viewport,
    camera,
    flyToPoint,
    followPoint,
    resetView,
    zoomBy,
    shouldIgnoreClick,
    handlers,
  } = useMapCamera(mapSvgRef, {
    onUserPan: () => {
      if (followCameraRef.current) {
        followCameraRef.current = false;
        setFollowCamera(false);
      }
      if (focusPartyRef.current !== "all") {
        focusPartyRef.current = "all";
        setFocusParty("all");
      }
    },
    onUserZoom: () => {
      followScaleRef.current = null;
    },
  });

  const cameraScaleRef = useRef(camera.scale);
  cameraScaleRef.current = camera.scale;

  // Update optional procedural audio soundscape when camera center or map lens shifts
  useEffect(() => {
    if (!audioEnabled || !audioRef.current) return;
    const centerPoint: Point = {
      x: (viewport.width / 2 - camera.x) / camera.scale,
      y: (viewport.height / 2 - camera.y) / camera.scale,
    };
    audioRef.current.updateEnvironment(centerPoint, mapLens);
  }, [audioEnabled, camera.x, camera.y, camera.scale, viewport.width, viewport.height, mapLens]);

  const handleToggleAudio = useCallback(async () => {
    if (!audioRef.current) {
      audioRef.current = new MiddleEarthAudioEngine();
    }
    const next = !audioEnabled;
    setAudioEnabled(next);
    await audioRef.current.setEnabled(next);
    if (next) {
      const centerPoint: Point = {
        x: (viewport.width / 2 - camera.x) / camera.scale,
        y: (viewport.height / 2 - camera.y) / camera.scale,
      };
      audioRef.current.updateEnvironment(centerPoint, mapLens);
      audioRef.current.playSfx("parchment");
      showToast("Ambient Soundscape On", "Pan across realms to hear Middle-earth shift around you.");
    }
  }, [audioEnabled, viewport.width, viewport.height, camera.x, camera.y, camera.scale, mapLens, showToast]);

  const activeRoute = useMemo(
    () => (activeRouteId ? ROUTE_BY_ID.get(activeRouteId) ?? null : null),
    [activeRouteId],
  );

  const timelineSnapshot = useMemo(
    () => (timelineOpen ? evaluateTimelineSnapshot(timelineDay) : null),
    [timelineOpen, timelineDay],
  );

  const activeCampaign = QUEST_CAMPAIGNS[activeCampaignId];
  const activeCampaignProgress = questProgressByCampaign[activeCampaignId];
  const questFlags = useMemo(
    () => new Set(activeCampaignProgress.flags),
    [activeCampaignProgress.flags],
  );

  const currentQuestNode = useMemo(
    () =>
      ALL_QUEST_NODE_BY_ID.get(activeCampaignProgress.nodeId) ??
      ALL_QUEST_NODE_BY_ID.get(activeCampaign.startNodeId)!,
    [activeCampaignProgress.nodeId, activeCampaign.startNodeId],
  );

  const questTrailPoints = useMemo(
    () => [
      ...activeCampaignProgress.history.map(
        (entry) => (ALL_QUEST_NODE_BY_ID.get(entry.nodeId) ?? currentQuestNode).coords,
      ),
      currentQuestNode.coords,
    ],
    [activeCampaignProgress.history, currentQuestNode],
  );

  const getInsets = useCallback(
    (hasRightDrawer: boolean, hasBottomBar: boolean, hasCodex = codexOpen): FocusInsets => {
      const wide = viewport.width >= 980;
      const bottomDrawer = !wide && (hasRightDrawer || hasCodex);
      return {
        top: 16,
        left: wide && hasCodex ? 356 : 16,
        right: wide && hasRightDrawer ? 412 : 16,
        bottom: bottomDrawer
          ? Math.round(viewport.height * 0.58)
          : hasBottomBar
            ? 150
            : 16,
      };
    },
    [viewport.width, viewport.height, codexOpen],
  );
  const getInsetsRef = useRef(getInsets);
  getInsetsRef.current = getInsets;

  const focusPoint = useCallback(
    (pt: Point, minScale = 1.58) => {
      const targetScale = Math.max(camera.scale, minScale);
      flyToPoint(
        pt,
        targetScale,
        getInsets(Boolean(selection) || questOpen, Boolean(activeRoute) || timelineOpen),
      );
    },
    [camera.scale, flyToPoint, getInsets, selection, questOpen, activeRoute, timelineOpen],
  );

  const handleSelect = useCallback(
    (next: Selection) => {
      setSelection(next);
      if (!next) return;

      audioRef.current?.playSfx("parchment");
      const hadBottomBar = Boolean(activeRoute) || timelineOpen;
      setCodexOpen(false);
      setQuestOpen(false);
      setTimelinePlaying(false);
      setTimelineOpen(false);
      setIsPlaying(false);
      setActiveRouteId(null);

      const insets = getInsets(true, false, false);
      const targetScale = Math.max(cameraScaleRef.current, 1.58);
      const focusSelection = () => {
        if (next.kind === "location") {
          const loc = LOCATION_BY_ID.get(next.id);
          if (loc) flyToPoint(loc.coords, targetScale, insets);
        } else if (next.kind === "battle") {
          const battle = BATTLE_BY_ID.get(next.id);
          if (battle) flyToPoint(battle.coords, targetScale, insets);
        } else if (next.kind === "character") {
          const char = CHARACTER_BY_ID.get(next.id);
          const home = char ? LOCATION_BY_ID.get(char.homeLocationId) : undefined;
          if (home) flyToPoint(home.coords, Math.max(cameraScaleRef.current, 1.35), insets);
        }
      };

      if (hadBottomBar) {
        requestAnimationFrame(focusSelection);
      } else {
        focusSelection();
      }
    },
    [activeRoute, timelineOpen, getInsets, flyToPoint],
  );

  // Reset URL hash back to home on page reload.
  useEffect(() => {
    if (isReloadNavigation() && window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashSelection(window.location.hash);
      setSelection(parsed);
      if (parsed) {
        setCodexOpen(false);
        setQuestOpen(false);
        setTimelinePlaying(false);
        setTimelineOpen(false);
        setIsPlaying(false);
        setActiveRouteId(null);
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const handleGoHome = useCallback(() => {
    const hadBottomBar = Boolean(activeRouteId) || timelineOpen;
    setCodexOpen(false);
    setSelection(null);
    setQuestOpen(false);
    setTimelinePlaying(false);
    setTimelineOpen(false);
    setIsPlaying(false);
    setActiveRouteId(null);
    routeProgressRef.current = 0;
    setRouteProgress(0);
    setSearchQuery("");
    setFactionFilter("all");
    setMapLens("parchment");
    setShowPalantiri(false);
    setActivePalantirId(null);
    if (typeof window !== "undefined" && window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    if (hadBottomBar) {
      requestAnimationFrame(() => resetView());
    } else {
      resetView();
    }
  }, [activeRouteId, timelineOpen, resetView]);

  const handleSelectTab = useCallback(
    (tab: CodexTab) => {
      audioRef.current?.playSfx("parchment");
      if (codexOpen && activeTab === tab) {
        setCodexOpen(false);
      } else {
        setActiveTab(tab);
        setCodexOpen(true);
        setSelection(null);
        setQuestOpen(false);
        setTimelinePlaying(false);
        setTimelineOpen(false);
        setIsPlaying(false);
        setActiveRouteId(null);
      }
    },
    [codexOpen, activeTab],
  );

  const handleToggleTimeline = useCallback(() => {
    audioRef.current?.playSfx("parchment");
    if (timelineOpen) {
      setTimelinePlaying(false);
      setTimelineOpen(false);
      return;
    }
    setCodexOpen(false);
    setSelection(null);
    setQuestOpen(false);
    setIsPlaying(false);
    setActiveRouteId(null);
    setTimelineOpen(true);
    setFocusParty("all");
    focusPartyRef.current = "all";
    lastCrossedMilestoneDayRef.current = -1;
    if (timelineDayRef.current >= TIMELINE_MAX_DAY - 0.5) {
      timelineDayRef.current = 0;
      setTimelineDay(0);
    }
    setTimelinePlaying(true);
    requestAnimationFrame(() => resetView());
  }, [timelineOpen, resetView]);

  const handleToggleQuest = useCallback(() => {
    audioRef.current?.playSfx("parchment");
    if (questOpen) {
      setQuestOpen(false);
      return;
    }
    setCodexOpen(false);
    setSelection(null);
    setTimelinePlaying(false);
    setTimelineOpen(false);
    setIsPlaying(false);
    setActiveRouteId(null);
    setQuestOpen(true);
    requestAnimationFrame(() => {
      const node =
        ALL_QUEST_NODE_BY_ID.get(activeCampaignProgress.nodeId) ??
        ALL_QUEST_NODE_BY_ID.get(activeCampaign.startNodeId)!;
      flyToPoint(node.coords, Math.max(cameraScaleRef.current, 1.48), getInsets(true, false, false));
    });
  }, [questOpen, activeCampaignProgress.nodeId, activeCampaign.startNodeId, flyToPoint, getInsets]);

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchQuery(value);
      if (value.trim() && !codexOpen) {
        setCodexOpen(true);
        setSelection(null);
        setQuestOpen(false);
        setTimelinePlaying(false);
        setTimelineOpen(false);
        setIsPlaying(false);
        setActiveRouteId(null);
      }
    },
    [codexOpen],
  );

  const handleStartRoute = useCallback((routeId: string) => {
    const route = ROUTE_BY_ID.get(routeId);
    if (!route || route.stops.length === 0) return;
    audioRef.current?.playSfx("parchment");
    setCodexOpen(false);
    setSelection(null);
    setQuestOpen(false);
    setTimelinePlaying(false);
    setTimelineOpen(false);
    setActiveRouteId(route.id);
    routeProgressRef.current = 0;
    setRouteProgress(0);
    setIsPlaying(true);
    followCameraRef.current = true;
    setFollowCamera(true);
    followScaleRef.current = Math.max(cameraScaleRef.current, 1.45);
  }, []);

  const handleStepTo = useCallback(
    (index: number) => {
      if (!activeRoute) return;
      const clamped = Math.max(0, Math.min(activeRoute.stops.length - 1, index));
      setIsPlaying(false);
      routeProgressRef.current = clamped;
      setRouteProgress(clamped);
      const stop = activeRoute.stops[clamped];
      if (stop && followCameraRef.current) {
        flyToPoint(
          stop.coords,
          Math.max(cameraScaleRef.current, 1.45),
          getInsetsRef.current(Boolean(selectionRef.current), true),
          480,
        );
      }
    },
    [activeRoute, flyToPoint],
  );

  // Single-route animation loop
  useEffect(() => {
    if (!activeRoute || !isPlaying) return;
    const maxStep = activeRoute.stops.length - 1;
    let lastTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const next = Math.min(maxStep, routeProgressRef.current + dt * STOP_SPEED);
      routeProgressRef.current = next;
      setRouteProgress(next);

      if (followCameraRef.current) {
        const insets = getInsetsRef.current(Boolean(selectionRef.current), true);
        if (next >= maxStep) {
          const finalStop = activeRoute.stops[maxStep];
          if (finalStop) {
            flyToPoint(
              finalStop.coords,
              followScaleRef.current ?? cameraScaleRef.current,
              insets,
              420,
            );
          }
        } else {
          const travelerPoint = interpolateStops(activeRoute.stops, next).point;
          const alpha = 1 - Math.exp(-dt * 5.5);
          followPoint(travelerPoint, insets, alpha, followScaleRef.current ?? undefined);
          if (
            followScaleRef.current !== null &&
            Math.abs(cameraScaleRef.current - followScaleRef.current) < 0.015
          ) {
            followScaleRef.current = null;
          }
        }
      }

      if (next >= maxStep) {
        setIsPlaying(false);
        return;
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [activeRoute, isPlaying, followPoint, flyToPoint]);

  // Synchronized War of the Ring Timeline animation loop
  useEffect(() => {
    if (!timelineOpen || !timelinePlaying) return;
    let lastTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const prevDay = timelineDayRef.current;
      const rate = getTimelinePlaybackRate(prevDay, timelineSpeed);
      const nextDay = Math.min(TIMELINE_MAX_DAY, prevDay + dt * rate);
      timelineDayRef.current = nextDay;
      setTimelineDay(nextDay);

      if (prevDay < 164 && nextDay >= 164 && lastCrossedMilestoneDayRef.current < 164) {
        lastCrossedMilestoneDayRef.current = 164;
        audioRef.current?.playSfx("beacon", 4);
      } else if (prevDay < 182 && nextDay >= 182 && lastCrossedMilestoneDayRef.current < 182) {
        lastCrossedMilestoneDayRef.current = 182;
        audioRef.current?.playSfx("ending-victory");
      }

      if (focusPartyRef.current !== "all") {
        const snap = evaluateTimelineSnapshot(nextDay);
        const target = snap.parties.find((p) => p.id === focusPartyRef.current);
        if (target) {
          const insets = getInsetsRef.current(false, true, false);
          const alpha = 1 - Math.exp(-dt * 5.2);
          followPoint(target.point, insets, alpha, Math.max(cameraScaleRef.current, 1.45));
        }
      }

      if (nextDay >= TIMELINE_MAX_DAY) {
        setTimelinePlaying(false);
        return;
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [timelineOpen, timelinePlaying, timelineSpeed, followPoint]);

  const handleSeekTimelineDay = useCallback(
    (day: number) => {
      const clamped = Math.max(0, Math.min(TIMELINE_MAX_DAY, day));
      setTimelinePlaying(false);
      timelineDayRef.current = clamped;
      setTimelineDay(clamped);
      if (focusPartyRef.current !== "all") {
        const snap = evaluateTimelineSnapshot(clamped);
        const party = snap.parties.find((p) => p.id === focusPartyRef.current);
        if (party) {
          flyToPoint(
            party.point,
            Math.max(cameraScaleRef.current, 1.48),
            getInsetsRef.current(false, true, false),
            440,
          );
        }
      }
    },
    [flyToPoint],
  );

  const handleFocusParty = useCallback(
    (party: TimelinePartyId | "all") => {
      focusPartyRef.current = party;
      setFocusParty(party);
      if (party === "all") {
        resetView();
      } else {
        const snap = evaluateTimelineSnapshot(timelineDayRef.current);
        const target = snap.parties.find((p) => p.id === party);
        if (target) {
          flyToPoint(
            target.point,
            Math.max(cameraScaleRef.current, 1.48),
            getInsetsRef.current(false, true, false),
            480,
          );
        }
      }
    },
    [flyToPoint, resetView],
  );

  // Choose Your Path Quest handlers (multi-campaign)
  const handleSwitchQuestCampaign = useCallback(
    (nextCampaignId: QuestCampaignId) => {
      if (nextCampaignId === activeCampaignId) return;
      setHoveredChoiceId(null);
      setActiveCampaignId(nextCampaignId);
      audioRef.current?.playSfx("parchment");
      const meta = QUEST_CAMPAIGNS[nextCampaignId];
      const nextProgress = questProgressByCampaign[nextCampaignId];
      const node =
        ALL_QUEST_NODE_BY_ID.get(nextProgress.nodeId) ??
        ALL_QUEST_NODE_BY_ID.get(meta.startNodeId)!;
      flyToPoint(
        node.coords,
        Math.max(cameraScaleRef.current, 1.48),
        getInsetsRef.current(true, false, false),
        520,
      );
    },
    [activeCampaignId, questProgressByCampaign, flyToPoint],
  );

  const handleQuestChoice = useCallback(
    (choice: QuestChoice) => {
      setHoveredChoiceId(null);
      const campaignId = activeCampaignId;
      const campaignMeta = QUEST_CAMPAIGNS[campaignId];
      const current = questProgressByCampaign[campaignId];
      const currentFlagSet = new Set(current.flags);
      const resolved = resolveQuestChoice(
        choice,
        current.stats,
        currentFlagSet,
        campaignMeta.startNodeId,
      );

      setQuestProgressByCampaign((prev) => ({
        ...prev,
        [campaignId]: {
          nodeId: resolved.nextNodeId,
          stats: resolved.nextStats,
          flags: Array.from(resolved.nextFlags),
          history: [
            ...prev[campaignId].history,
            { nodeId: prev[campaignId].nodeId, stats: prev[campaignId].stats, flags: prev[campaignId].flags },
          ],
        },
      }));

      const nextNode = ALL_QUEST_NODE_BY_ID.get(resolved.nextNodeId);
      if (nextNode) {
        flyToPoint(
          nextNode.coords,
          Math.max(cameraScaleRef.current, 1.52),
          getInsetsRef.current(true, false, false),
          540,
        );
        if (nextNode.ending) {
          audioRef.current?.playSfx(
            nextNode.ending.tone === "shadow" ? "ending-shadow" : "ending-victory",
          );
          setUnlockedEndings((prev) => {
            const nextSet = new Set(prev);
            nextSet.add(nextNode.ending!.id);
            saveStoredSet(QUEST_ENDINGS_STORAGE_KEY, nextSet);
            return nextSet;
          });
          showToast(
            `Ending Unlocked: ${nextNode.ending.title}`,
            nextNode.ending.subtitle,
            nextNode.ending.tone === "shadow" ? "crimson" : "gold",
          );
        } else {
          audioRef.current?.playSfx("quest-choice");
        }
      }
    },
    [activeCampaignId, questProgressByCampaign, flyToPoint, showToast],
  );

  const handleQuestRewind = useCallback(() => {
    const campaignId = activeCampaignId;
    const current = questProgressByCampaign[campaignId];
    if (current.history.length === 0) return;
    const last = current.history[current.history.length - 1]!;

    setQuestProgressByCampaign((prev) => ({
      ...prev,
      [campaignId]: {
        nodeId: last.nodeId,
        stats: last.stats,
        flags: last.flags,
        history: prev[campaignId].history.slice(0, -1),
      },
    }));

    const node = ALL_QUEST_NODE_BY_ID.get(last.nodeId);
    if (node) {
      flyToPoint(
        node.coords,
        Math.max(cameraScaleRef.current, 1.48),
        getInsetsRef.current(true, false, false),
        450,
      );
    }
    audioRef.current?.playSfx("parchment");
  }, [activeCampaignId, questProgressByCampaign, flyToPoint]);

  const handleQuestRestart = useCallback(() => {
    const campaignId = activeCampaignId;
    const meta = QUEST_CAMPAIGNS[campaignId];
    audioRef.current?.playSfx("parchment");
    setQuestProgressByCampaign((prev) => ({
      ...prev,
      [campaignId]: {
        nodeId: meta.startNodeId,
        stats: meta.initialStats,
        flags: [],
        history: [],
      },
    }));
    const startNode = ALL_QUEST_NODE_BY_ID.get(meta.startNodeId)!;
    flyToPoint(startNode.coords, 1.52, getInsetsRef.current(true, false, false), 520);
  }, [activeCampaignId, flyToPoint]);

  // Interactive Beacons of Gondor chain sequence
  const handleTriggerBeacons = useCallback(() => {
    if (beaconTimerRef.current !== null) {
      window.clearInterval(beaconTimerRef.current);
      beaconTimerRef.current = null;
    }

    setAmbientFx(true);
    let step = 1;
    setBeaconLitCount(1);
    audioRef.current?.playSfx("beacon", 0);
    flyToPoint(
      BEACON_STATIONS[0]!,
      Math.max(cameraScaleRef.current, 1.62),
      getInsetsRef.current(Boolean(selectionRef.current) || questOpen, Boolean(activeRoute) || timelineOpen),
      520,
    );
    showToast("Minas Tirith Calls for Aid!", "Lighting the seven warning beacons of the White Mountains...");

    beaconTimerRef.current = window.setInterval(() => {
      step += 1;
      if (step <= BEACON_STATIONS.length) {
        setBeaconLitCount(step);
        audioRef.current?.playSfx("beacon", step - 1);
        const station = BEACON_STATIONS[step - 1];
        if (station && (step === 4 || step === BEACON_STATIONS.length)) {
          flyToPoint(
            station,
            Math.max(cameraScaleRef.current, 1.56),
            getInsetsRef.current(Boolean(selectionRef.current) || questOpen, Boolean(activeRoute) || timelineOpen),
            650,
          );
        }
        if (step === BEACON_STATIONS.length) {
          audioRef.current?.playSfx("rohan-horn");
          showToast(
            "The Beacons Are Lit!",
            "From Amon Dîn to Halifirien—Rohan will answer Gondor's call.",
          );
          if (beaconTimerRef.current !== null) {
            window.clearInterval(beaconTimerRef.current);
            beaconTimerRef.current = null;
          }
          scheduleTimer(() => setBeaconLitCount(0), 5200);
        }
      }
    }, 360);
  }, [flyToPoint, questOpen, activeRoute, timelineOpen, scheduleTimer, showToast]);

  // Living Map Easter Eggs
  const handleTriggerShip = useCallback(() => {
    setShipSailing(true);
    audioRef.current?.playSfx("ship");
    showToast(
      "White Ship of Mithlond",
      "A swan-ship slips from Círdan's pier along the Straight Road into Belegaer.",
      "moon",
    );
    scheduleTimer(() => setShipSailing(false), 3800);
  }, [scheduleTimer, showToast]);

  const handleTriggerVolcano = useCallback(() => {
    setVolcanoErupting(true);
    audioRef.current?.playSfx("volcano");
    showToast(
      "Orodruin Roars!",
      "Ash and molten embers burst above the Cracks of Doom in Gorgoroth.",
      "crimson",
    );
    scheduleTimer(() => setVolcanoErupting(false), 2100);
  }, [scheduleTimer, showToast]);

  const handleTriggerSmoke = useCallback(() => {
    setSmokePuffing(true);
    audioRef.current?.playSfx("smoke");
    showToast("Old Toby · Bag End", "Fragrant pipe-weed rings drift above Bilbo's green round door.");
    scheduleTimer(() => setSmokePuffing(false), 2400);
  }, [scheduleTimer, showToast]);

  const handleTriggerEagles = useCallback(() => {
    setEaglesSoaring(true);
    audioRef.current?.playSfx("eagles");
    showToast("The Great Eagles", "Gwaihir the Windlord wheels swiftly over the Misty Mountains.");
    scheduleTimer(() => setEaglesSoaring(false), 3200);
  }, [scheduleTimer, showToast]);

  const handleTriggerMorgul = useCallback(() => {
    setMorgulBeaming(true);
    audioRef.current?.playSfx("morgul-beam");
    showToast(
      "Minas Morgul Corpselight",
      "A livid green beam pierces the clouds above Ephel Dúath as the Witch-king rides to war.",
      "crimson",
    );
    scheduleTimer(() => setMorgulBeaming(false), 2600);
  }, [scheduleTimer, showToast]);

  const handleTriggerLeaves = useCallback(() => {
    setLeavesDrifting(true);
    audioRef.current?.playSfx("mallorn-leaves");
    showToast(
      "Golden Wood of Lórien",
      "Sunlit mallorn leaves drift on silver wind over Caras Galadhon and the Anduin.",
      "gold",
    );
    scheduleTimer(() => setLeavesDrifting(false), 3200);
  }, [scheduleTimer, showToast]);

  const handleTriggerFlood = useCallback(() => {
    setIsenFlooding(true);
    audioRef.current?.playSfx("ent-flood");
    showToast(
      "The Ents Break the Dams!",
      "White floodwaters of the Isen surge through Nan Curunír to drown Orthanc's furnaces.",
      "moon",
    );
    scheduleTimer(() => setIsenFlooding(false), 2800);
  }, [scheduleTimer, showToast]);

  const handleTriggerDragonSmoke = useCallback(() => {
    setDragonSmoking(true);
    audioRef.current?.playSfx("smaug-smoke");
    showToast(
      "Smoke Over Erebor",
      "Golden sparks and curling dragon-smoke drift from the ancient gate of the Lonely Mountain.",
      "crimson",
    );
    scheduleTimer(() => setDragonSmoking(false), 3000);
  }, [scheduleTimer, showToast]);

  const handleTriggerCompass = useCallback(() => {
    setCompassSpinning(true);
    audioRef.current?.playSfx("compass");
    scheduleTimer(() => setCompassSpinning(false), 950);

    const pool: Array<{ sel: NonNullable<Selection>; label: string }> = [
      ...LOCATIONS.map((l) => ({ sel: { kind: "location", id: l.id } as const, label: l.name })),
      ...BATTLES.map((b) => ({ sel: { kind: "battle", id: b.id } as const, label: b.name })),
    ].filter((item) => !(selectionRef.current?.kind === item.sel.kind && selectionRef.current?.id === item.sel.id));

    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) {
      handleSelect(pick.sel);
      showToast("An Unexpected Journey!", `The compass rose carries you to ${pick.label}.`);
    }
  }, [handleSelect, scheduleTimer, showToast]);

  const handleToggleLens = useCallback(
    (target: "moon" | "ring") => {
      setMapLens((prev) => {
        const next: MapLens = prev === target ? "parchment" : target;
        if (next === "ring" && activePalantirId) {
          audioRef.current?.playSfx("palantir-eye");
        } else {
          audioRef.current?.playSfx("parchment");
        }
        if (next === "moon") {
          showToast(
            "Moon-Letters Revealed",
            "Crescent moonlight illuminates hidden passes and silver runes across Middle-earth.",
            "moon",
          );
        } else if (next === "ring") {
          showToast(
            "The Wraith-World",
            "You slip on the One Ring—Sauron's Lidless Eye turns toward your pointer.",
            "crimson",
          );
        }
        return next;
      });
    },
    [activePalantirId, showToast],
  );

  const handleTogglePalantiri = useCallback(() => {
    setShowPalantiri((prev) => {
      const next = !prev;
      if (next) {
        audioRef.current?.playSfx("palantir-gaze");
        showToast(
          "Palantíri Network Revealed",
          "Seven Seeing-stones shimmer across Arnor, Orthanc, and Gondor—click any orb to gaze.",
          "moon",
        );
      } else {
        audioRef.current?.playSfx("parchment");
        setActivePalantirId(null);
      }
      return next;
    });
  }, [showToast]);

  const handleSelectPalantir = useCallback(
    (stoneId: PalantirId) => {
      const stone = PALANTIR_BY_ID.get(stoneId);
      if (!stone) return;
      setShowPalantiri(true);
      setActivePalantirId(stoneId);
      setPalantirVisionIdx(0);
      const vision = getPalantirVision(stoneId, 0, mapLens === "ring");
      if (vision.isEyeEncounter) {
        audioRef.current?.playSfx("palantir-eye");
        showToast(
          "The Lidless Eye Answers!",
          "Wearing the One Ring inside a Seeing-stone draws Barad-dûr directly onto your mind.",
          "crimson",
        );
      } else {
        audioRef.current?.playSfx("palantir-gaze");
      }
      flyToPoint(
        stone.coords,
        Math.max(cameraScaleRef.current, 1.35),
        getInsetsRef.current(Boolean(selectionRef.current) || questOpen, Boolean(activeRoute) || timelineOpen),
        520,
      );
    },
    [mapLens, questOpen, activeRoute, timelineOpen, flyToPoint, showToast],
  );

  const handleGazeDeeper = useCallback(() => {
    if (!activePalantirId) return;
    const nextIdx = palantirVisionIdx + 1;
    setPalantirVisionIdx(nextIdx);
    const vision = getPalantirVision(activePalantirId, nextIdx, mapLens === "ring");
    if (vision.isEyeEncounter) {
      audioRef.current?.playSfx("palantir-eye");
      showToast(
        "The Lidless Eye Locks On!",
        "You peered too deep toward Barad-dûr—wrench your gaze away!",
        "crimson",
      );
    } else {
      audioRef.current?.playSfx("palantir-gaze");
    }
  }, [activePalantirId, palantirVisionIdx, mapLens, showToast]);

  const handleSolveRiddle = useCallback(
    (id: RiddlePuzzleId) => {
      setSolvedRiddles((prev) => {
        const next = new Set(prev);
        next.add(id);
        saveStoredSet(RIDDLES_STORAGE_KEY, next);
        return next;
      });
      if (id === "doors-of-durin") {
        audioRef.current?.playSfx("durin-open");
        showToast("Mellon!", "The West-gate of Khazad-dûm swings open in silver starlight.", "moon");
      } else {
        audioRef.current?.playSfx("riddle-correct");
        showToast("Riddle-Master!", "You outwitted Gollum beneath the Misty Mountains.");
      }
    },
    [showToast],
  );

  const handleToggleBattleTactics = useCallback(
    (battleId: string) => {
      if (battleTacticState?.battleId === battleId) {
        audioRef.current?.playSfx("parchment");
        setBattleTacticState(null);
        return;
      }
      const tactic = BATTLE_TACTICS_BY_ID.get(battleId);
      if (!tactic) return;
      audioRef.current?.playSfx("tactic-phase");
      setBattleTacticState({ battleId, phaseIndex: 0, playing: true });
      flyToPoint(
        tactic.focusCoords,
        Math.max(cameraScaleRef.current, tactic.focusScale),
        getInsetsRef.current(true, false, false),
        560,
      );
    },
    [battleTacticState?.battleId, flyToPoint],
  );

  const handleStepBattleTactic = useCallback((phaseIndex: number) => {
    setBattleTacticState((prev) => {
      if (!prev) return null;
      const tactic = BATTLE_TACTICS_BY_ID.get(prev.battleId);
      if (!tactic) return null;
      const clamped = Math.max(0, Math.min(tactic.phases.length - 1, phaseIndex));
      audioRef.current?.playSfx("tactic-phase");
      return { ...prev, phaseIndex: clamped, playing: false };
    });
  }, []);

  const handleToggleBattleTacticPlay = useCallback(() => {
    setBattleTacticState((prev) => {
      if (!prev) return null;
      const tactic = BATTLE_TACTICS_BY_ID.get(prev.battleId);
      if (!tactic) return null;
      if (!prev.playing && prev.phaseIndex >= tactic.phases.length - 1) {
        audioRef.current?.playSfx("tactic-phase");
        return { ...prev, phaseIndex: 0, playing: true };
      }
      return { ...prev, playing: !prev.playing };
    });
  }, []);

  const handleOpenBattle = useCallback((battleId = "battle-pelennor") => {
    audioRef.current?.playSfx("parchment");
    setIsPlaying(false);
    setTimelinePlaying(false);
    setActiveRiddle(null);
    setActivePalantirId(null);
    setActiveBattleId(battleId);
  }, []);

  const handleToggleBattle = useCallback(() => {
    if (activeBattleId) {
      setActiveBattleId(null);
    } else {
      handleOpenBattle("battle-pelennor");
    }
  }, [activeBattleId, handleOpenBattle]);

  // Automatically dismiss battle tactics when leaving the battle's folio
  useEffect(() => {
    if (!battleTacticState) return;
    if (selection?.kind !== "battle" || selection.id !== battleTacticState.battleId) {
      setBattleTacticState(null);
    }
  }, [selection, battleTacticState]);

  // Auto-advance active battle tactic phases while playing
  useEffect(() => {
    if (!battleTacticState?.playing) return;
    const tactic = BATTLE_TACTICS_BY_ID.get(battleTacticState.battleId);
    if (!tactic) return;

    const timerId = window.setInterval(() => {
      setBattleTacticState((prev) => {
        if (!prev || !prev.playing) return prev;
        const nextIdx = prev.phaseIndex + 1;
        if (nextIdx >= tactic.phases.length) {
          return { ...prev, playing: false };
        }
        audioRef.current?.playSfx("tactic-phase");
        return { ...prev, phaseIndex: nextIdx };
      });
    }, 2600);

    return () => window.clearInterval(timerId);
  }, [battleTacticState?.battleId, battleTacticState?.playing]);

  const battleTacticOverlay = useMemo(() => {
    if (!battleTacticState) return null;
    if (selection?.kind !== "battle" || selection.id !== battleTacticState.battleId) return null;
    const tactic = BATTLE_TACTICS_BY_ID.get(battleTacticState.battleId);
    return tactic ? { tactic, phaseIndex: battleTacticState.phaseIndex } : null;
  }, [battleTacticState, selection]);

  const currentRouteStep = useMemo(() => {
    if (!activeRoute) return 0;
    return interpolateStops(activeRoute.stops, routeProgress).stopIndex;
  }, [activeRoute, routeProgress]);

  const handleToggleFollow = useCallback(() => {
    setFollowCamera((prev) => {
      const next = !prev;
      followCameraRef.current = next;
      if (next && activeRoute) {
        const currentPoint = interpolateStops(activeRoute.stops, routeProgressRef.current).point;
        if (!isPlaying) {
          flyToPoint(
            currentPoint,
            Math.max(cameraScaleRef.current, 1.45),
            getInsetsRef.current(Boolean(selectionRef.current), true),
            440,
          );
        } else {
          followScaleRef.current = cameraScaleRef.current;
        }
      }
      return next;
    });
  }, [activeRoute, isPlaying, flyToPoint]);

  const handleTogglePlay = useCallback(() => {
    if (!activeRoute) return;
    const maxStep = activeRoute.stops.length - 1;
    if (!isPlaying && routeProgressRef.current >= maxStep) {
      routeProgressRef.current = 0;
      setRouteProgress(0);
      if (followCameraRef.current) {
        followScaleRef.current = Math.max(cameraScaleRef.current, 1.45);
      }
    }
    setIsPlaying((prev) => !prev);
  }, [activeRoute, isPlaying]);

  const handleToggleTimelinePlay = useCallback(() => {
    if (!timelineOpen) return;
    if (!timelinePlaying && timelineDayRef.current >= TIMELINE_MAX_DAY - 0.1) {
      timelineDayRef.current = 0;
      setTimelineDay(0);
      lastCrossedMilestoneDayRef.current = -1;
    }
    setTimelinePlaying((p) => !p);
  }, [timelineOpen, timelinePlaying]);

  // Global keyboard shortcuts (ignore when typing in inputs or handled by modals).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || activeBattleId) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        if (e.key === "Escape") target.blur();
        return;
      }

      if (e.key === "Escape") {
        if (activePalantirId) {
          setActivePalantirId(null);
        } else if (activeRiddle) {
          setActiveRiddle(null);
        } else if (battleTacticState) {
          setBattleTacticState(null);
        } else if (selection) {
          setSelection(null);
        } else if (questOpen) {
          setQuestOpen(false);
        } else if (timelineOpen) {
          setTimelinePlaying(false);
          setTimelineOpen(false);
        } else if (activeRouteId) {
          setIsPlaying(false);
          setActiveRouteId(null);
        } else if (codexOpen) {
          setCodexOpen(false);
        } else if (showPalantiri) {
          setShowPalantiri(false);
        } else if (mapLens !== "parchment") {
          setMapLens("parchment");
        }
      } else if (e.key === " " && activeRoute) {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === " " && timelineOpen) {
        e.preventDefault();
        handleToggleTimelinePlay();
      } else if (e.key === "ArrowRight" && activeRoute) {
        handleStepTo(currentRouteStep + 1);
      } else if (e.key === "ArrowLeft" && activeRoute) {
        handleStepTo(currentRouteStep - 1);
      } else if (e.key === "ArrowRight" && timelineOpen) {
        handleSeekTimelineDay(timelineDayRef.current + 5);
      } else if (e.key === "ArrowLeft" && timelineOpen) {
        handleSeekTimelineDay(timelineDayRef.current - 5);
      } else if (e.key === "+" || e.key === "=") {
        zoomBy(1.25);
      } else if (e.key === "-") {
        zoomBy(0.8);
      } else if (e.key === "0") {
        resetView();
      } else if (e.key.toLowerCase() === "m") {
        handleToggleLens("moon");
      } else if (e.key.toLowerCase() === "r") {
        handleToggleLens("ring");
      } else if (e.key.toLowerCase() === "b") {
        handleTriggerBeacons();
      } else if (e.key.toLowerCase() === "p") {
        handleTogglePalantiri();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeBattleId,
    activePalantirId,
    activeRiddle,
    battleTacticState,
    selection,
    questOpen,
    timelineOpen,
    activeRouteId,
    codexOpen,
    showPalantiri,
    mapLens,
    activeRoute,
    handleTogglePlay,
    handleToggleTimelinePlay,
    handleStepTo,
    handleSeekTimelineDay,
    currentRouteStep,
    zoomBy,
    resetView,
    handleToggleLens,
    handleTriggerBeacons,
    handleTogglePalantiri,
  ]);

  const mainClassName = [
    "atlas-main",
    codexOpen ? "has-codex" : "",
    selection || questOpen ? "has-detail" : "",
    questOpen ? "has-quest" : "",
    activeRoute || timelineOpen ? "has-active-route" : "",
    timelineOpen ? "has-timeline" : "",
    mapLens === "moon" ? "lens-moon" : "",
    mapLens === "ring" ? "lens-ring" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={`app-shell lens-${mapLens}`}>
      <TopBar
        activeTab={activeTab}
        codexOpen={codexOpen}
        timelineOpen={timelineOpen}
        questOpen={questOpen}
        battleOpen={Boolean(activeBattleId)}
        searchQuery={searchQuery}
        showBattles={showBattles}
        showTopography={showTopography}
        ambientFx={ambientFx}
        audioEnabled={audioEnabled}
        onGoHome={handleGoHome}
        onSelectTab={handleSelectTab}
        onToggleTimeline={handleToggleTimeline}
        onToggleQuest={handleToggleQuest}
        onToggleBattle={handleToggleBattle}
        onSearchChange={handleSearchChange}
        onToggleBattles={() => setShowBattles((v) => !v)}
        onToggleTopography={() => setShowTopography((v) => !v)}
        onToggleAmbientFx={() => setAmbientFx((v) => !v)}
        onToggleAudio={handleToggleAudio}
      />

      <main className={mainClassName}>
        <MiddleEarthMap
          svgRef={mapSvgRef}
          camera={camera}
          selection={selection}
          lens={mapLens}
          showBattles={showBattles}
          showTopography={showTopography}
          ambientFx={ambientFx}
          activeRoute={activeRoute}
          routeProgress={routeProgress}
          timelineSnapshot={timelineSnapshot}
          focusParty={focusParty}
          questOverlay={
            questOpen
              ? {
                  currentNode: currentQuestNode,
                  trailPoints: questTrailPoints,
                  flags: questFlags,
                  hoveredChoiceId,
                  onChoose: handleQuestChoice,
                }
              : null
          }
          battleTacticOverlay={battleTacticOverlay}
          showPalantiri={showPalantiri}
          activePalantirId={activePalantirId}
          beaconLitCount={beaconLitCount}
          easterEggs={{
            shipSailing,
            volcanoErupting,
            compassSpinning,
            smokePuffing,
            eaglesSoaring,
            morgulBeaming,
            leavesDrifting,
            isenFlooding,
            dragonSmoking,
            durinSolved: solvedRiddles.has("doors-of-durin"),
            gollumSolved: solvedRiddles.has("riddles-in-the-dark"),
          }}
          shouldIgnoreClick={shouldIgnoreClick}
          onSelect={handleSelect}
          onSelectPalantir={handleSelectPalantir}
          onSelectRouteStop={handleStepTo}
          onSelectTimelineParty={handleFocusParty}
          onTriggerBeacons={handleTriggerBeacons}
          onTriggerShip={handleTriggerShip}
          onTriggerVolcano={handleTriggerVolcano}
          onTriggerCompass={handleTriggerCompass}
          onTriggerSmoke={handleTriggerSmoke}
          onTriggerEagles={handleTriggerEagles}
          onTriggerMorgul={handleTriggerMorgul}
          onTriggerLeaves={handleTriggerLeaves}
          onTriggerFlood={handleTriggerFlood}
          onTriggerDragonSmoke={handleTriggerDragonSmoke}
          onOpenRiddle={(id) => {
            audioRef.current?.playSfx("parchment");
            setActiveRiddle(id);
          }}
          onZoomIn={() => zoomBy(1.25)}
          onZoomOut={() => zoomBy(0.8)}
          onResetView={resetView}
          handlers={handlers}
        />

        <AtlasToolsDock
          lens={mapLens}
          beaconsLighting={beaconLitCount > 0}
          showPalantiri={showPalantiri}
          solvedRiddles={solvedRiddles}
          onToggleLens={handleToggleLens}
          onTriggerBeacons={handleTriggerBeacons}
          onTogglePalantiri={handleTogglePalantiri}
          onOpenRiddle={(id) => {
            audioRef.current?.playSfx("parchment");
            setActiveRiddle(id);
          }}
        />

        {toast && (
          <div
            key={toast.id}
            className={`atlas-toast parchment-panel tone-${toast.tone ?? "gold"}`}
            role="status"
            aria-live="polite"
          >
            <strong className="atlas-toast-title">{toast.title}</strong>
            <span className="atlas-toast-msg">{toast.message}</span>
          </div>
        )}

        <CodexDrawer
          open={codexOpen}
          activeTab={activeTab}
          searchQuery={searchQuery}
          factionFilter={factionFilter}
          selection={selection}
          activeRouteId={activeRouteId}
          onFactionFilterChange={setFactionFilter}
          onSelect={handleSelect}
          onStartRoute={handleStartRoute}
          onClose={() => setCodexOpen(false)}
        />

        <DetailDrawer
          selection={selection}
          activeBattleTactic={battleTacticState}
          onSelect={handleSelect}
          onFocusPoint={(pt) => focusPoint(pt)}
          onStartRoute={handleStartRoute}
          onLaunchBattle={handleOpenBattle}
          onToggleBattleTactics={handleToggleBattleTactics}
          onStepBattleTactic={handleStepBattleTactic}
          onToggleBattleTacticPlay={handleToggleBattleTacticPlay}
          onClose={() => setSelection(null)}
        />

        <QuestDrawer
          open={questOpen}
          campaign={activeCampaign}
          node={currentQuestNode}
          stats={activeCampaignProgress.stats}
          flags={questFlags}
          historyLength={activeCampaignProgress.history.length}
          unlockedEndings={unlockedEndings}
          hoveredChoiceId={hoveredChoiceId}
          onSwitchCampaign={handleSwitchQuestCampaign}
          onHoverChoice={setHoveredChoiceId}
          onChoose={handleQuestChoice}
          onRewind={handleQuestRewind}
          onRestart={handleQuestRestart}
          onClose={() => setQuestOpen(false)}
        />
      </main>

      {activeRoute && (
        <RoutePlayer
          route={activeRoute}
          currentStep={currentRouteStep}
          isPlaying={isPlaying}
          followCamera={followCamera}
          onTogglePlay={handleTogglePlay}
          onStepTo={handleStepTo}
          onToggleFollow={handleToggleFollow}
          onInspectLocation={(locId) => handleSelect({ kind: "location", id: locId })}
          onClose={() => {
            setIsPlaying(false);
            setActiveRouteId(null);
          }}
        />
      )}

      {timelineOpen && timelineSnapshot && (
        <TimelineBar
          snapshot={timelineSnapshot}
          isPlaying={timelinePlaying}
          speed={timelineSpeed}
          focusParty={focusParty}
          onTogglePlay={handleToggleTimelinePlay}
          onSeekDay={handleSeekTimelineDay}
          onChangeSpeed={setTimelineSpeed}
          onFocusParty={handleFocusParty}
          onSelectEntity={handleSelect}
          onClose={() => {
            setTimelinePlaying(false);
            setTimelineOpen(false);
          }}
        />
      )}

      <RiddleModal
        open={Boolean(activeRiddle)}
        puzzleId={activeRiddle ?? "doors-of-durin"}
        solvedPuzzles={solvedRiddles}
        onSwitchPuzzle={(id) => setActiveRiddle(id)}
        onSolvePuzzle={handleSolveRiddle}
        onCorrectAttempt={() => audioRef.current?.playSfx("riddle-correct")}
        onWrongAttempt={() => audioRef.current?.playSfx("riddle-wrong")}
        onClose={() => setActiveRiddle(null)}
      />

      <PalantirModal
        open={Boolean(activePalantirId)}
        stoneId={activePalantirId}
        visionIndex={palantirVisionIdx}
        isRingMode={mapLens === "ring"}
        onGazeDeeper={handleGazeDeeper}
        onSelectStone={handleSelectPalantir}
        onClose={() => setActivePalantirId(null)}
      />

      <BattleModal
        open={Boolean(activeBattleId)}
        battleId={activeBattleId}
        onPlaySfx={(kind) => audioRef.current?.playSfx(kind)}
        onClose={() => setActiveBattleId(null)}
      />
    </div>
  );
}
