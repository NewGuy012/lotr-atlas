import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AtlasToolsDock } from "./components/AtlasToolsDock.tsx";
import { CodexDrawer } from "./components/CodexDrawer.tsx";
import {
  type ActiveBattleTacticState,
  DetailDrawer,
} from "./components/DetailDrawer.tsx";
import { ChevronDownIcon, CompendiumBookIcon } from "./components/Heraldry.tsx";
import {
  IllustrationLightbox,
  type LightboxPlate,
} from "./components/IllustrationLightbox.tsx";
import { MapToolTray } from "./components/MapToolTray.tsx";
import { MiddleEarthMap } from "./components/MiddleEarthMap.tsx";
import { ModesLauncher } from "./components/ModesLauncher.tsx";
import { QuestDrawer } from "./components/QuestDrawer.tsx";
import { TimelineBar } from "./components/TimelineBar.tsx";
import { TopBar } from "./components/TopBar.tsx";
import type { WraithKnockbackSignal } from "./components/WraithWorldLayer.tsx";

const BattleModal = lazy(() =>
  import("./components/BattleModal.tsx").then((m) => ({
    default: m.BattleModal,
  })),
);
const PalantirModal = lazy(() =>
  import("./components/PalantirModal.tsx").then((m) => ({
    default: m.PalantirModal,
  })),
);
const RedBookModal = lazy(() =>
  import("./components/RedBookModal.tsx").then((m) => ({
    default: m.RedBookModal,
  })),
);
const RiddleModal = lazy(() =>
  import("./components/RiddleModal.tsx").then((m) => ({
    default: m.RiddleModal,
  })),
);
const StorybookModal = lazy(() =>
  import("./components/StorybookModal.tsx").then((m) => ({
    default: m.StorybookModal,
  })),
);
import { ATMOSPHERE_BY_ID } from "./data/atmosphere.ts";
import { hasPlayableBattleScenario } from "./data/battleCatalog.ts";
import { BATTLE_TACTICS_BY_ID } from "./data/battleTactics.ts";
import { BEACON_STATIONS, EASTER_EGG_COORDS } from "./data/geography.ts";
import { getChronicleIllustration } from "./data/illustrations.ts";
import { MAP_COMBO_BY_ID } from "./data/mapCombos.ts";
import {
  AMON_HEN_COORDS,
  CARTOUCHE_COLOPHONS,
  EASTER_EGG_SPECS,
  OATHBREAKERS_STATIONS,
  SCALE_BAR_BENCHMARKS,
} from "./data/mapWonders.ts";
import {
  BATTLE_BY_ID,
  BATTLES,
  CHARACTER_BY_ID,
  LOCATION_BY_ID,
  LOCATIONS,
} from "./data/lore.ts";
import { PALANTIR_BY_ID } from "./data/palantiri.ts";
import {
  STORYBOOK_VOLUME_COUNT,
  STORYBOOK_VOLUME_META_BY_ID,
} from "./data/storybookManifest.ts";
import {
  ALL_QUEST_NODE_BY_ID,
  QUEST_CAMPAIGN_LIST,
  QUEST_CAMPAIGNS,
} from "./data/quest.ts";
import { VALID_QUEST_ENDING_IDS } from "./data/questManifest.ts";
import { getTimelineEra } from "./data/timeline.ts";
import type {
  AtlasToast,
  BattleSide,
  CodexTab,
  DwarvenDelving,
  EasterEggId,
  Faction,
  GreatHornSpec,
  MapAtmosphere,
  MapComboId,
  MapLens,
  NumenorLandmark,
  PalantirId,
  Point,
  QuestCampaignId,
  QuestChoice,
  QuestFlag,
  QuestStats,
  RedBookActionKind,
  RedBookProgress,
  RiddlePuzzleId,
  RingOfPowerNode,
  Selection,
  StorybookProgress,
  StorybookVolumeId,
  TimelineEraId,
  TimelinePartyId,
  TimelineSpeed,
} from "./data/types.ts";
import { useDrawerWidths } from "./hooks/useDrawerWidths.ts";
import { useOutsidePointerDismiss } from "./hooks/useDropdownMenu.ts";
import { useMapCamera } from "./hooks/useMapCamera.ts";
import { type FocusInsets, clamp, getFitCamera } from "./lib/camera.ts";
import { type DividerWaypoint, measureDividerPath } from "./lib/dividers.ts";
import {
  type AtlasPanelMode,
  DRAWER_DESKTOP_MIN_VIEWPORT,
  resolveModesToClose,
} from "./lib/drawerLayout.ts";
import { type EagleFlightArcSpec, buildEagleArc } from "./lib/eagleRelay.ts";
import {
  RIDDLE_PUZZLE_IDS,
  addUniqueId,
  createEmptyJournalProgress,
  evaluateRedBookStamps,
  getNewlyEarnedStamps,
  loadJournalProgress,
  saveJournalProgress,
} from "./lib/journal.ts";
import { loadStoredSet, saveStoredSet } from "./lib/storage.ts";
import { parseHashSelection } from "./lib/hashSelection.ts";
import { type SearchMemeMatch, matchSearchMeme } from "./lib/mapCombos.ts";
import { getPalantirVision } from "./lib/palantiri.ts";
import { resolveQuestChoice } from "./lib/quest.ts";
import {
  type SteppedSequenceCallbacks,
  type SteppedSequenceController,
  createSteppedSequenceController,
} from "./lib/sequence.ts";
import type { SeatTrayState } from "./lib/seatOfSeeing.ts";
import { AtlasSoundEngine, type WonderSoundCue } from "./lib/sound.ts";
import {
  loadStorybookProgress,
  recordStorybookSpreadVisit,
  saveStorybookProgress,
} from "./lib/storybook.ts";
import {
  evaluateTimelineFocusBounds,
  evaluateTimelinePartyPoint,
  evaluateTimelineSnapshot,
  findAdjacentTimelineMilestone,
  findTimelineDayForLocation,
  getTimelinePlaybackRate,
} from "./lib/timeline.ts";

const DEFAULT_CODEX_TAB: CodexTab = "all";
const DEFAULT_BATTLE_ID = BATTLES[0]!.id;
const DEFAULT_TIMELINE_ERA_ID: TimelineEraId = "last-alliance";
const QUEST_ENDINGS_STORAGE_KEY = "lotr-atlas-quest-endings";
const RIDDLES_STORAGE_KEY = "lotr-atlas-riddles-solved";
const DIVIDERS_TOAST_TITLE = "Cartographer's Brass Dividers";

const EGG_SOUND_CUES: Partial<Record<EasterEggId, WonderSoundCue>> = {
  numenor: "numenor-chime",
  prancingPony: "tavern-bell",
  beornTracks: "bear-rumble",
  stoneTrolls: "stone-crack",
  fangornEnts: "ent-rumble",
  mirkwoodFeast: "mirkwood-wink",
  blueWizards: "numenor-chime",
  dorwinionBarge: "sea-sail",
  haradOliphaunts: "oliphaunt-horn",
  corsairsUmbar: "sea-sail",
  dolAmrothSwan: "sea-sail",
  nurnenFields: "bloom-chime",
  carnDumCrown: "frost-gale",
  witheredHeathDrake: "frost-gale",
  annuminasStar: "numenor-chime",
  tharbadBridge: "sea-sail",
  tolMorwen: "numenor-chime",
  entwivesGardens: "bloom-chime",
  shadowfaxRohan: "horse-gallop",
  caradhrasStorm: "frost-gale",
  barrowDowns: "blade-glint",
  titleCartouche: "page-turn",
};

const PAIR_EGG_COMBOS: ReadonlyArray<
  readonly [EasterEggId, EasterEggId, MapComboId]
> = [
  ["entwivesGardens", "fangornEnts", "entwives-song"],
  ["dolAmrothSwan", "corsairsUmbar", "swan-meets-corsairs"],
  ["barrowDowns", "bombadil", "barrow-bombadil"],
];

const LENS_EGG_COMBOS: ReadonlyArray<
  readonly [EasterEggId, MapLens, MapComboId]
> = [
  ["stoneTrolls", "moon", "moon-stone-trolls"],
  ["blueWizards", "moon", "moon-blue-wizards"],
  ["carnDumCrown", "ring", "ring-carn-dum"],
  ["secondBreakfast", "ring", "ring-second-breakfast"],
];

const VALID_ENDING_IDS = VALID_QUEST_ENDING_IDS;
const VALID_RIDDLE_IDS = new Set<string>(RIDDLE_PUZZLE_IDS);

function clearUrlHash(): void {
  if (typeof window !== "undefined" && window.location.hash) {
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );
  }
}

function isReloadNavigation(): boolean {
  if (typeof window === "undefined") return false;
  const navEntry = window.performance?.getEntriesByType?.("navigation")?.[0] as
    PerformanceNavigationTiming | undefined;
  return navEntry?.type === "reload";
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

function createInitialCampaignProgress(
  campaignId: QuestCampaignId,
): QuestCampaignProgress {
  const meta = QUEST_CAMPAIGNS[campaignId];
  return {
    nodeId: meta.startNodeId,
    stats: meta.initialStats,
    flags: [],
    history: [],
  };
}

function createInitialQuestProgress(): Record<
  QuestCampaignId,
  QuestCampaignProgress
> {
  const progress = {} as Record<QuestCampaignId, QuestCampaignProgress>;
  for (const campaign of QUEST_CAMPAIGN_LIST) {
    progress[campaign.id] = createInitialCampaignProgress(campaign.id);
  }
  return progress;
}

type RedBookListField = {
  [K in keyof RedBookProgress]: RedBookProgress[K] extends unknown[]
    ? K
    : never;
}[keyof RedBookProgress];

function getQuestNode(nodeId: string, campaignId: QuestCampaignId) {
  return (
    ALL_QUEST_NODE_BY_ID.get(nodeId) ??
    ALL_QUEST_NODE_BY_ID.get(QUEST_CAMPAIGNS[campaignId].startNodeId)!
  );
}

const LENS_TOASTS: Record<
  Exclude<MapLens, "parchment" | "ring">,
  [title: string, message: string, tone: AtlasToast["tone"]]
> = {
  moon: [
    "Moon-Letters Revealed",
    "Crescent moonlight illuminates hidden passes and silver runes across Middle-earth.",
    "moon",
  ],
  phial: [
    "Phial of Galadriel",
    "Move your pointer to sweep the starlight of Eärendil over Shadow creatures and hidden shrines.",
    "moon",
  ],
  wards: [
    "Rings of Power & Realm-Wards",
    "Three Elven sanctuaries, Seven Dwarven lords, Nine Ringwraith strongholds, and forging strands from Eregion.",
    "gold",
  ],
};

const RIDDLE_SOLVE_TOASTS: Partial<
  Record<
    RiddlePuzzleId,
    { title: string; message: string; tone?: AtlasToast["tone"] }
  >
> = {
  "doors-of-durin": {
    title: "Mellon!",
    message: "The West-gate of Khazad-dûm swings open in silver starlight.",
    tone: "moon",
  },
  "riddles-in-the-dark": {
    title: "Riddle-Master!",
    message: "You outwitted Gollum beneath the Misty Mountains.",
  },
  "erebor-keyhole": {
    title: "Durin's Day Keyhole",
    message:
      "The thrush knocks and Erebor's secret side-door yields to the silver key!",
    tone: "moon",
  },
  "cirith-ungol-watchers": {
    title: "The Two Watchers Passed",
    message:
      "With Phial and iron will, the silent sentinels of the cleft are broken.",
    tone: "gold",
  },
};

function usePersistedIdSet<T extends string>(
  storageKey: string,
  validIds: ReadonlySet<string>,
) {
  const [set, setSet] = useState<Set<T>>(() =>
    loadStoredSet<T>(storageKey, validIds),
  );
  const ref = useRef(set);
  ref.current = set;

  const add = useCallback(
    (id: T): boolean => {
      if (ref.current.has(id)) return true;
      const hadAny = ref.current.size > 0;
      const next = new Set(ref.current);
      next.add(id);
      ref.current = next;
      setSet(next);
      saveStoredSet(storageKey, next);
      return hadAny;
    },
    [storageKey],
  );

  const reset = useCallback(() => {
    const empty = new Set<T>();
    ref.current = empty;
    setSet(empty);
    saveStoredSet(storageKey, empty);
  }, [storageKey]);

  return { set, ref, add, reset };
}

export function App() {
  const mainRef = useRef<HTMLElement | null>(null);
  const mapSvgRef = useRef<SVGSVGElement | null>(null);
  const eggTimersRef = useRef<Map<EasterEggId, number>>(new Map());
  const beaconControllerRef = useRef<SteppedSequenceController | null>(null);
  const beaconCallbacksRef = useRef<SteppedSequenceCallbacks>({
    setStep: () => {},
  });
  const oathbreakersControllerRef = useRef<SteppedSequenceController | null>(
    null,
  );
  const oathbreakersCallbacksRef = useRef<SteppedSequenceCallbacks>({
    setStep: () => {},
  });
  const hornTimerRef = useRef<number | null>(null);
  const hornBurstNonceRef = useRef(0);
  const eagleFlightNonceRef = useRef(0);
  const knockbackIdRef = useRef(0);
  const scaleBenchmarkIdxRef = useRef(0);
  const cartoucheColophonIdxRef = useRef(0);
  const lastMemeIdRef = useRef<string | null>(null);
  const searchMemeTimerRef = useRef<number | null>(null);
  const searchReactionTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const pendingFocusFrameRef = useRef<number | null>(null);
  const toastIdRef = useRef(0);
  const soundRef = useRef<AtlasSoundEngine | null>(null);

  const [codexOpen, setCodexOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<CodexTab>(DEFAULT_CODEX_TAB);
  const preSearchTabRef = useRef<CodexTab>(DEFAULT_CODEX_TAB);
  const [searchQuery, setSearchQuery] = useState("");
  const [factionFilter, setFactionFilter] = useState<Faction | "all">("all");
  const [showTopography, setShowTopography] = useState(true);
  const [showBattles, setShowBattles] = useState(true);
  const [ambientFx, setAmbientFx] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [mapLens, setMapLens] = useState<MapLens>("parchment");
  const [atmosphere, setAtmosphere] = useState<MapAtmosphere>("clear");
  const atmosphereRef = useRef<MapAtmosphere>(atmosphere);
  atmosphereRef.current = atmosphere;
  const [toast, setToast] = useState<AtlasToast | null>(null);
  const toastRef = useRef<AtlasToast | null>(toast);
  toastRef.current = toast;
  const toastElRef = useRef<HTMLDivElement>(null);

  const [selection, setSelection] = useState<Selection>(() => {
    if (typeof window === "undefined" || isReloadNavigation()) return null;
    return parseHashSelection(window.location.hash);
  });
  const selectionRef = useRef(selection);
  selectionRef.current = selection;

  const [timelineOpen, setTimelineOpen] = useState(false);
  const [timelineEraId, setTimelineEraId] = useState<TimelineEraId>(
    DEFAULT_TIMELINE_ERA_ID,
  );
  const timelineEraIdRef = useRef(timelineEraId);
  timelineEraIdRef.current = timelineEraId;
  const [timelineDay, setTimelineDay] = useState(0);
  const timelineDayRef = useRef(0);
  const [timelinePlaying, setTimelinePlaying] = useState(false);
  const [timelineSpeed, setTimelineSpeed] = useState<TimelineSpeed>(1);
  const [focusParty, setFocusParty] = useState<TimelinePartyId | "all">("all");
  const focusPartyRef = useRef(focusParty);
  focusPartyRef.current = focusParty;
  const timelineAutoFollowRef = useRef(true);

  const [questOpen, setQuestOpen] = useState(false);
  const [activeCampaignId, setActiveCampaignId] =
    useState<QuestCampaignId>("ring-goes-south");
  const activeCampaignIdRef = useRef(activeCampaignId);
  activeCampaignIdRef.current = activeCampaignId;
  const [questProgressByCampaign, setQuestProgressByCampaign] = useState<
    Record<QuestCampaignId, QuestCampaignProgress>
  >(createInitialQuestProgress);
  const questProgressRef = useRef(questProgressByCampaign);
  questProgressRef.current = questProgressByCampaign;
  const [hoveredChoiceId, setHoveredChoiceId] = useState<string | null>(null);
  const {
    set: unlockedEndings,
    ref: unlockedEndingsRef,
    add: addUnlockedEnding,
    reset: resetUnlockedEndings,
  } = usePersistedIdSet<string>(QUEST_ENDINGS_STORAGE_KEY, VALID_ENDING_IDS);

  const [battleTacticState, setBattleTacticState] =
    useState<ActiveBattleTacticState | null>(null);
  const [selectedBattleId, setSelectedBattleId] = useState(() =>
    selection?.kind === "battle" ? selection.id : DEFAULT_BATTLE_ID,
  );
  const [activeBattleId, setActiveBattleId] = useState<string | null>(null);
  const [battleLaunchSide, setBattleLaunchSide] = useState<BattleSide>("free");

  const [showPalantiri, setShowPalantiri] = useState(false);
  const [activePalantirId, setActivePalantirId] = useState<PalantirId | null>(
    null,
  );
  const [palantirVisionIdx, setPalantirVisionIdx] = useState(0);
  const palantirVisionIdxRef = useRef(0);
  palantirVisionIdxRef.current = palantirVisionIdx;

  const [activeRiddle, setActiveRiddle] = useState<RiddlePuzzleId | null>(null);
  const {
    set: solvedRiddles,
    ref: solvedRiddlesRef,
    add: addSolvedRiddle,
    reset: resetSolvedRiddles,
  } = usePersistedIdSet<RiddlePuzzleId>(RIDDLES_STORAGE_KEY, VALID_RIDDLE_IDS);
  const [beaconLitCount, setBeaconLitCount] = useState(0);
  const [activeEggs, setActiveEggs] = useState<
    Partial<Record<EasterEggId, boolean>>
  >({});
  const [showSeatOfSeeing, setShowSeatOfSeeing] = useState(false);
  const [oathbreakersStage, setOathbreakersStage] = useState(0);
  const oathbreakersStageRef = useRef(oathbreakersStage);
  oathbreakersStageRef.current = oathbreakersStage;
  const [showHorns, setShowHorns] = useState(false);
  const [activeHornBurst, setActiveHornBurst] = useState<{
    id: string;
    nonce: number;
  } | null>(null);
  const [showDelvings, setShowDelvings] = useState(false);
  const [selectedDelving, setSelectedDelving] = useState<DwarvenDelving | null>(
    null,
  );
  const [showEagles, setShowEagles] = useState(false);
  const [eagleCustomMode, setEagleCustomMode] = useState(false);
  const [customEagleOrigin, setCustomEagleOrigin] = useState<Point | null>(
    null,
  );
  const [activeEagleFlight, setActiveEagleFlight] = useState<{
    arc: EagleFlightArcSpec;
    nonce: number;
    blocked: boolean;
  } | null>(null);
  const [dividersActive, setDividersActive] = useState(false);
  const [dividerWaypoints, setDividerWaypoints] = useState<DividerWaypoint[]>(
    [],
  );
  const [selectedRing, setSelectedRing] = useState<RingOfPowerNode | null>(
    null,
  );
  const [wraithKnockbackSignal, setWraithKnockbackSignal] =
    useState<WraithKnockbackSignal | null>(null);
  const [searchTremor, setSearchTremor] = useState(false);
  const [searchReactionPulse, setSearchReactionPulse] = useState<{
    x: number;
    y: number;
    color: string;
  } | null>(null);
  const [seatTrayState, setSeatTrayState] = useState<SeatTrayState | null>(
    null,
  );

  const [journalOpen, setJournalOpen] = useState(false);
  const [mapLightboxPlate, setMapLightboxPlate] =
    useState<LightboxPlate | null>(null);
  const [storybookVolume, setStorybookVolume] = useState<
    StorybookVolumeId | "shelf" | null
  >(null);
  const storybookOpen = storybookVolume !== null;
  const storybookVolumeId =
    storybookVolume === "shelf" ? null : storybookVolume;
  const [storybookProgress, setStorybookProgress] = useState<StorybookProgress>(
    loadStorybookProgress,
  );
  const storybookProgressRef = useRef(storybookProgress);
  storybookProgressRef.current = storybookProgress;
  const [journalProgress, setJournalProgress] =
    useState<RedBookProgress>(loadJournalProgress);
  const journalProgressRef = useRef(journalProgress);
  journalProgressRef.current = journalProgress;

  const journalEvaluation = useMemo(
    () =>
      evaluateRedBookStamps(journalProgress, {
        solvedRiddles,
        unlockedEndings,
      }),
    [journalProgress, solvedRiddles, unlockedEndings],
  );
  const freeWonBattleSet = useMemo(
    () => new Set(journalProgress.freeBattleWins),
    [journalProgress.freeBattleWins],
  );
  const shadowWonBattleSet = useMemo(
    () => new Set(journalProgress.shadowBattleWins),
    [journalProgress.shadowBattleWins],
  );
  const dividerMeasurement = useMemo(
    () => (dividersActive ? measureDividerPath(dividerWaypoints) : null),
    [dividersActive, dividerWaypoints],
  );

  const scheduleKeyedTimer = useCallback(
    (key: EasterEggId, fn: () => void, ms: number) => {
      if (typeof window === "undefined") return;
      const prev = eggTimersRef.current.get(key);
      if (prev !== undefined) window.clearTimeout(prev);
      const id = window.setTimeout(() => {
        eggTimersRef.current.delete(key);
        fn();
      }, ms);
      eggTimersRef.current.set(key, id);
    },
    [],
  );

  const showToast = useCallback(
    (
      title: string,
      message: string,
      tone: AtlasToast["tone"] = "gold",
      ms = 3800,
      action?: { actionLabel: string; onAction: () => void },
    ) => {
      if (typeof window === "undefined") return;
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      const next: AtlasToast = {
        id: ++toastIdRef.current,
        title,
        message,
        tone,
        ...(action ? action : {}),
      };
      toastRef.current = next;
      setToast(next);
      toastTimerRef.current = window.setTimeout(() => {
        toastRef.current = null;
        setToast(null);
        toastTimerRef.current = null;
      }, ms);
    },
    [],
  );

  const dismissToast = useCallback((...titles: string[]) => {
    if (!toastRef.current) return;
    if (titles.length > 0 && !titles.includes(toastRef.current.title)) return;
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    toastRef.current = null;
    setToast(null);
  }, []);

  useOutsidePointerDismiss(toast !== null, toastElRef, dismissToast);

  const closeDividers = useCallback(() => {
    setDividersActive(false);
    dismissToast(DIVIDERS_TOAST_TITLE);
  }, [dismissToast]);

  const recordJournalUpdate = useCallback(
    (
      updater: (prev: RedBookProgress) => RedBookProgress,
      announceStamp = true,
    ) => {
      const prev = journalProgressRef.current;
      const next = updater(prev);
      if (next === prev) return;
      journalProgressRef.current = next;
      setJournalProgress(next);
      saveJournalProgress(next);

      if (!announceStamp) return;
      const extras = {
        solvedRiddles: solvedRiddlesRef.current,
        unlockedEndings: unlockedEndingsRef.current,
      };
      const newlyEarned = getNewlyEarnedStamps(
        evaluateRedBookStamps(prev, extras),
        evaluateRedBookStamps(next, extras),
      );
      if (newlyEarned.length > 0) {
        const first = newlyEarned[0]!;
        showToast(
          `Red Book Seal Earned: ${first.spec.title}`,
          newlyEarned.length > 1
            ? `${newlyEarned.length} new Westmarch seals unlocked in your journal.`
            : first.spec.description,
          first.spec.tone === "crimson"
            ? "crimson"
            : first.spec.tone === "moon"
              ? "moon"
              : "gold",
        );
      }
    },
    [showToast, solvedRiddlesRef, unlockedEndingsRef],
  );

  const recordJournalId = useCallback(
    <K extends RedBookListField>(
      field: K,
      value: RedBookProgress[K][number],
      announceStamp = true,
    ) => {
      recordJournalUpdate((prev) => {
        const list: readonly RedBookProgress[K][number][] = prev[field];
        const nextList = addUniqueId(list, value);
        return nextList === list ? prev : { ...prev, [field]: nextList };
      }, announceStamp);
    },
    [recordJournalUpdate],
  );

  const activeEggsRef = useRef(activeEggs);
  activeEggsRef.current = activeEggs;
  const mapLensRef = useRef(mapLens);
  mapLensRef.current = mapLens;

  const unlockCombo = useCallback(
    (
      comboId: MapComboId,
      alwaysToast = false,
      action?: { actionLabel: string; onAction: () => void },
    ) => {
      const alreadyUnlocked =
        journalProgressRef.current.discoveredCombos.includes(comboId);
      const spec = MAP_COMBO_BY_ID.get(comboId);
      if (spec && (!alreadyUnlocked || alwaysToast)) {
        showToast(
          spec.toastTitle,
          spec.toastMessage,
          spec.tone,
          action ? 5600 : 4400,
          action,
        );
      }
      recordJournalId("discoveredCombos", comboId, !alreadyUnlocked);
    },
    [recordJournalId, showToast],
  );

  const closeAllModals = useCallback(() => {
    if (searchMemeTimerRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(searchMemeTimerRef.current);
      searchMemeTimerRef.current = null;
    }
    setTimelinePlaying(false);
    setActiveRiddle(null);
    setActivePalantirId(null);
    setActiveBattleId(null);
    setJournalOpen(false);
    setMapLightboxPlate(null);
    setStorybookVolume(null);
  }, []);

  const handleInspectPlate = useCallback(
    (plate: LightboxPlate) => {
      closeAllModals();
      setMapLightboxPlate(plate);
    },
    [closeAllModals],
  );

  const handleOpenJournal = useCallback(() => {
    closeAllModals();
    setJournalOpen(true);
  }, [closeAllModals]);

  const handleInspectNumenorLandmark = useCallback(
    (landmark: NumenorLandmark) => {
      const plate = getChronicleIllustration(
        "numenor",
        landmark.illustrationId,
      );
      if (!plate) return;
      closeAllModals();
      setMapLightboxPlate({
        eyebrow: landmark.eyebrow,
        title: landmark.title,
        illustration: plate,
      });
      soundRef.current?.play("numenor-chime");
      if (landmark.eggId) {
        recordJournalId("triggeredEggs", landmark.eggId, false);
      }
    },
    [closeAllModals, recordJournalId],
  );

  const handleOpenStorybook = useCallback(
    (volumeId?: StorybookVolumeId) => {
      closeAllModals();
      setStorybookVolume(volumeId ?? "shelf");
      soundRef.current?.play("book-open");
    },
    [closeAllModals],
  );

  const handleVisitStorybookSpread = useCallback(
    (volumeId: StorybookVolumeId, spreadIndex: number) => {
      const { next, newlyCompleted } = recordStorybookSpreadVisit(
        storybookProgressRef.current,
        volumeId,
        spreadIndex,
      );
      if (next === storybookProgressRef.current) return;
      storybookProgressRef.current = next;
      setStorybookProgress(next);
      saveStorybookProgress(next);
      if (newlyCompleted) {
        soundRef.current?.play("storybook-finish");
        const volume = STORYBOOK_VOLUME_META_BY_ID.get(volumeId);
        if (volume) {
          showToast(
            "Storybook Volume Completed",
            `Finished "${volume.title}" (${next.completed.length}/${STORYBOOK_VOLUME_COUNT} volumes read).`,
            "gold",
          );
        }
      }
    },
    [showToast],
  );

  useEffect(() => {
    const eggTimers = eggTimersRef.current;
    return () => {
      for (const id of eggTimers.values()) window.clearTimeout(id);
      eggTimers.clear();
      beaconControllerRef.current?.dispose();
      oathbreakersControllerRef.current?.dispose();
      if (hornTimerRef.current !== null)
        window.clearTimeout(hornTimerRef.current);
      if (searchMemeTimerRef.current !== null)
        window.clearTimeout(searchMemeTimerRef.current);
      if (searchReactionTimerRef.current !== null)
        window.clearTimeout(searchReactionTimerRef.current);
      if (toastTimerRef.current !== null)
        window.clearTimeout(toastTimerRef.current);
      if (pendingFocusFrameRef.current !== null)
        cancelAnimationFrame(pendingFocusFrameRef.current);
      soundRef.current?.dispose();
    };
  }, []);

  const scheduleFocusFrame = useCallback((fn: () => void) => {
    if (typeof requestAnimationFrame !== "function") return;
    if (pendingFocusFrameRef.current !== null) {
      cancelAnimationFrame(pendingFocusFrameRef.current);
    }
    pendingFocusFrameRef.current = requestAnimationFrame(() => {
      pendingFocusFrameRef.current = null;
      fn();
    });
  }, []);

  const {
    viewport,
    camera,
    cameraRef,
    cameraGroupRef,
    subscribeCamera,
    getLiveViewport,
    flyToPoint,
    followPoint,
    commitCamera,
    cancelAnimation: cancelCameraAnimation,
    resetView,
    zoomBy,
    shouldIgnoreClick,
    handlers,
  } = useMapCamera(mapSvgRef, {
    onUserPan: () => {
      timelineAutoFollowRef.current = false;
      if (focusPartyRef.current !== "all") {
        focusPartyRef.current = "all";
        setFocusParty("all");
      }
    },
    onUserZoom: () => {
      timelineAutoFollowRef.current = false;
    },
  });

  const { leftResize, rightResize, getLiveInsetWidths } = useDrawerWidths(
    mainRef,
    viewport.width,
  );

  const cameraScaleRef = useRef(camera.scale);
  cameraScaleRef.current = camera.scale;
  const hasRightDrawer = Boolean(selection) || questOpen || timelineOpen;
  const hasRightDrawerRef = useRef(hasRightDrawer);
  hasRightDrawerRef.current = hasRightDrawer;

  const timelineSnapshot = useMemo(
    () =>
      timelineOpen
        ? evaluateTimelineSnapshot(timelineDay, timelineEraId)
        : null,
    [timelineOpen, timelineDay, timelineEraId],
  );

  const activeCampaign = QUEST_CAMPAIGNS[activeCampaignId];
  const activeCampaignProgress = questProgressByCampaign[activeCampaignId];
  const questFlags = useMemo(
    () => new Set(activeCampaignProgress.flags),
    [activeCampaignProgress.flags],
  );

  const currentQuestNode = useMemo(
    () => getQuestNode(activeCampaignProgress.nodeId, activeCampaignId),
    [activeCampaignProgress.nodeId, activeCampaignId],
  );

  const questTrailPoints = useMemo(
    () => [
      ...activeCampaignProgress.history.map(
        (entry) =>
          (ALL_QUEST_NODE_BY_ID.get(entry.nodeId) ?? currentQuestNode).coords,
      ),
      currentQuestNode.coords,
    ],
    [activeCampaignProgress.history, currentQuestNode],
  );

  const getInsets = useCallback(
    (hasRightDrawer: boolean, hasCodex = codexOpen): FocusInsets => {
      const wide = viewport.width >= DRAWER_DESKTOP_MIN_VIEWPORT;
      const bottomDrawer = !wide && (hasRightDrawer || hasCodex);
      const { left, right } = getLiveInsetWidths();
      return {
        top: 56,
        left: wide && hasCodex ? left : 16,
        right: wide && hasRightDrawer ? right : 16,
        bottom: bottomDrawer ? Math.round(viewport.height * 0.58) : 16,
      };
    },
    [viewport.width, viewport.height, codexOpen, getLiveInsetWidths],
  );
  const getInsetsRef = useRef(getInsets);
  getInsetsRef.current = getInsets;

  const focusPoint = useCallback(
    (pt: Point, minScale = 1.58, durationMs?: number) => {
      flyToPoint(
        pt,
        Math.max(cameraScaleRef.current, minScale),
        getInsetsRef.current(hasRightDrawerRef.current),
        durationMs,
      );
    },
    [flyToPoint],
  );

  const focusWithRightDrawer = useCallback(
    (pt: Point, minScale = 1.48, durationMs = 520) => {
      flyToPoint(
        pt,
        Math.max(cameraScaleRef.current, minScale),
        getInsetsRef.current(true),
        durationMs,
      );
    },
    [flyToPoint],
  );

  const syncSelection = useCallback((next: Selection) => {
    setSelection(next);
    setBattleTacticState((prev) =>
      prev && (next?.kind !== "battle" || next.id !== prev.battleId)
        ? null
        : prev,
    );
  }, []);

  const closeTimeline = useCallback(() => {
    setTimelinePlaying(false);
    setTimelineOpen(false);
  }, []);

  const closeQuest = useCallback(() => {
    setHoveredChoiceId(null);
    setQuestOpen(false);
  }, []);

  const closeModes = useCallback(
    (keep?: AtlasPanelMode) => {
      const toClose = resolveModesToClose(keep, getLiveViewport().width);
      if (toClose.codex) setCodexOpen(false);
      if (toClose.selection) syncSelection(null);
      if (toClose.quest) closeQuest();
      if (toClose.timeline) closeTimeline();
    },
    [getLiveViewport, syncSelection, closeQuest, closeTimeline],
  );

  const flyToSelection = useCallback(
    (next: NonNullable<Selection>) => {
      if (next.kind === "location") {
        const loc = LOCATION_BY_ID.get(next.id);
        if (loc) focusWithRightDrawer(loc.coords, 1.58);
      } else if (next.kind === "battle") {
        const battle = BATTLE_BY_ID.get(next.id);
        if (battle) focusWithRightDrawer(battle.coords, 1.58);
      } else if (next.kind === "character") {
        const char = CHARACTER_BY_ID.get(next.id);
        const home = char ? LOCATION_BY_ID.get(char.homeLocationId) : undefined;
        if (home) focusWithRightDrawer(home.coords, 1.35);
      }
    },
    [focusWithRightDrawer],
  );

  const handleSelect = useCallback(
    (next: Selection) => {
      syncSelection(next);
      if (!next) return;

      if (next.kind === "battle") {
        setSelectedBattleId(next.id);
      } else if (next.kind === "location") {
        recordJournalId("visitedLocations", next.id);
        if (next.id === "sunken-numenor") {
          recordJournalId("triggeredEggs", "numenor", false);
          soundRef.current?.play("numenor-chime");
          if (mapLensRef.current === "moon") {
            unlockCombo("moon-sunken-numenor", false);
          }
        }
      }

      closeModes("selection");
      flyToSelection(next);
    },
    [syncSelection, closeModes, flyToSelection, recordJournalId, unlockCombo],
  );

  // Reset URL hash back to home on page reload; otherwise fly to valid deep link.
  useEffect(() => {
    if (isReloadNavigation()) {
      clearUrlHash();
      return;
    }
    const initial = selectionRef.current;
    if (!initial) return;
    if (initial.kind === "location") {
      recordJournalId("visitedLocations", initial.id);
      if (initial.id === "sunken-numenor") {
        recordJournalId("triggeredEggs", "numenor", false);
      }
    }
    const frameId = requestAnimationFrame(() => flyToSelection(initial));
    return () => cancelAnimationFrame(frameId);
  }, [flyToSelection, recordJournalId]);

  useEffect(() => {
    const onHashChange = () => {
      closeAllModals();
      handleSelect(parseHashSelection(window.location.hash));
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [closeAllModals, handleSelect]);

  const closeHorns = useCallback(() => {
    if (hornTimerRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(hornTimerRef.current);
      hornTimerRef.current = null;
    }
    setShowHorns(false);
    setActiveHornBurst(null);
  }, []);

  const closeEagles = useCallback(() => {
    setShowEagles(false);
    setEagleCustomMode(false);
    setCustomEagleOrigin(null);
    setActiveEagleFlight(null);
  }, []);

  const handleClearWonders = useCallback(() => {
    beaconControllerRef.current?.stop(false);
    oathbreakersControllerRef.current?.stop(false);
    closeHorns();
    closeEagles();
    setShowPalantiri(false);
    setActivePalantirId(null);
    setShowSeatOfSeeing(false);
    setShowDelvings(false);
    setSelectedDelving(null);
  }, [closeEagles, closeHorns]);

  const clearSearchReaction = useCallback(() => {
    if (
      searchReactionTimerRef.current !== null &&
      typeof window !== "undefined"
    ) {
      window.clearTimeout(searchReactionTimerRef.current);
      searchReactionTimerRef.current = null;
    }
    setSearchTremor(false);
    setSearchReactionPulse(null);
  }, []);

  const triggerEasterEgg = useCallback(
    (
      id: EasterEggId,
      options?: { suppressToast?: boolean; suppressSound?: boolean },
    ) => {
      const modalEggs: Partial<
        Record<
          EasterEggId,
          { moonCombo?: MapComboId; actionLabel: string; open: () => void }
        >
      > = {
        numenor: {
          moonCombo: "moon-sunken-numenor",
          actionLabel: "Inspect Sunken Númenor →",
          open: () => handleSelect({ kind: "location", id: "sunken-numenor" }),
        },
        tolMorwen: {
          moonCombo: "moon-tol-morwen",
          actionLabel: "Read Children of Húrin →",
          open: () => handleOpenStorybook("children-of-hurin"),
        },
      };
      const modalEgg = Object.hasOwn(modalEggs, id) ? modalEggs[id] : undefined;
      const needsMoonCombo = Boolean(
        modalEgg?.moonCombo &&
        mapLensRef.current === "moon" &&
        !journalProgressRef.current.discoveredCombos.includes(
          modalEgg.moonCombo,
        ),
      );
      if (
        modalEgg &&
        activeEggsRef.current[id] &&
        !options?.suppressToast &&
        !needsMoonCombo
      ) {
        dismissToast();
        modalEgg.open();
        return;
      }

      const spec = EASTER_EGG_SPECS[id];
      setActiveEggs((prev) => ({ ...prev, [id]: true }));
      if (!modalEgg && spec.toast && !options?.suppressToast) {
        showToast(...spec.toast);
      }
      recordJournalId("triggeredEggs", id, false);
      scheduleKeyedTimer(
        id,
        () => setActiveEggs((prev) => ({ ...prev, [id]: false })),
        spec.durationMs,
      );

      if (!options?.suppressSound) {
        const eggCue = EGG_SOUND_CUES[id];
        if (eggCue) soundRef.current?.play(eggCue);
      }

      if (id === "scaleBar") {
        const idx = scaleBenchmarkIdxRef.current % SCALE_BAR_BENCHMARKS.length;
        scaleBenchmarkIdxRef.current = idx + 1;
        showToast(
          "Cartographer's Scale",
          SCALE_BAR_BENCHMARKS[idx]!,
          "gold",
          4200,
        );
        return;
      }

      if (id === "titleCartouche") {
        const idx =
          cartoucheColophonIdxRef.current % CARTOUCHE_COLOPHONS.length;
        cartoucheColophonIdxRef.current = idx + 1;
        showToast("Red Book Colophon", CARTOUCHE_COLOPHONS[idx]!, "gold", 4800);
        return;
      }

      if (modalEgg) {
        const action = {
          actionLabel: modalEgg.actionLabel,
          onAction: () => {
            dismissToast();
            modalEgg.open();
          },
        };
        if (modalEgg.moonCombo && mapLensRef.current === "moon") {
          unlockCombo(modalEgg.moonCombo, !options?.suppressToast, action);
        } else if (spec.toast && !options?.suppressToast) {
          showToast(spec.toast[0], spec.toast[1], spec.toast[2], 5600, action);
        }
        return;
      }

      for (const [eggId, lens, comboId] of LENS_EGG_COMBOS) {
        if (id === eggId && mapLensRef.current === lens) {
          unlockCombo(comboId, !options?.suppressToast);
          return;
        }
      }

      if (
        id === "caradhrasStorm" &&
        atmosphereRef.current === "caradhras-snow"
      ) {
        unlockCombo("caradhras-blizzard", !options?.suppressToast);
        return;
      }

      if (id === "corsairsUmbar" && oathbreakersStageRef.current > 0) {
        unlockCombo("swan-meets-corsairs", !options?.suppressToast);
        return;
      }

      for (const [eggA, eggB, comboId] of PAIR_EGG_COMBOS) {
        if (
          (id === eggA && activeEggsRef.current[eggB]) ||
          (id === eggB && activeEggsRef.current[eggA])
        ) {
          unlockCombo(comboId, !options?.suppressToast);
          return;
        }
      }

      if (id === "bruinen" && mapLensRef.current === "ring") {
        setWraithKnockbackSignal({
          id: ++knockbackIdRef.current,
          origin: EASTER_EGG_COORDS.bruinenFord,
          radius: 195,
          impulse: 135,
        });
        unlockCombo("ring-bruinen", !options?.suppressToast);
        return;
      }

      if (id === "blackArrow" && activeEggsRef.current.dragon) {
        if (typeof window !== "undefined") {
          const dragonTimer = eggTimersRef.current.get("dragon");
          if (dragonTimer !== undefined) {
            window.clearTimeout(dragonTimer);
            eggTimersRef.current.delete("dragon");
          }
        }
        setActiveEggs((prev) => ({ ...prev, dragon: false }));
        unlockCombo("black-arrow-smaug", !options?.suppressToast);
        return;
      }

      if (id === "compass") {
        const pool: Array<{ sel: NonNullable<Selection>; label: string }> = [
          ...LOCATIONS.map((l) => ({
            sel: { kind: "location", id: l.id } as const,
            label: l.name,
          })),
          ...BATTLES.map((b) => ({
            sel: { kind: "battle", id: b.id } as const,
            label: b.name,
          })),
        ].filter(
          (item) =>
            !(
              selectionRef.current?.kind === item.sel.kind &&
              selectionRef.current?.id === item.sel.id
            ),
        );
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (pick) {
          handleSelect(pick.sel);
          showToast(
            "An Unexpected Journey!",
            `The compass rose carries you to ${pick.label}.`,
          );
        }
      }
    },
    [
      dismissToast,
      handleOpenStorybook,
      handleSelect,
      recordJournalId,
      scheduleKeyedTimer,
      showToast,
      unlockCombo,
    ],
  );

  const getBeaconController = useCallback(() => {
    if (!beaconControllerRef.current) {
      beaconControllerRef.current = createSteppedSequenceController(
        () => beaconCallbacksRef.current,
        {
          total: BEACON_STATIONS.length,
          stepMs: 360,
          holdMs: 5200,
        },
      );
    }
    return beaconControllerRef.current;
  }, []);

  const runSearchMemeReaction = useCallback(
    (meme: SearchMemeMatch) => {
      lastMemeIdRef.current = meme.id;
      if (meme.triggerBeacons) {
        getBeaconController().trigger();
        return;
      }
      showToast(meme.title, meme.message, meme.tone, 4400);
      flyToPoint(
        meme.focusPoint,
        Math.max(cameraScaleRef.current, meme.focusScale ?? 1.48),
        getInsetsRef.current(hasRightDrawerRef.current, true),
        620,
      );
      if (meme.triggerEgg) {
        triggerEasterEgg(meme.triggerEgg, {
          suppressToast: true,
          suppressSound: Boolean(meme.soundCue),
        });
      }
      if (meme.soundCue) {
        soundRef.current?.play(meme.soundCue);
      }
      if (meme.pulseColor || meme.tremor) {
        if (typeof window !== "undefined") {
          for (const id of eggTimersRef.current.values()) {
            window.clearTimeout(id);
          }
        }
        eggTimersRef.current.clear();
        setActiveEggs({});
        clearSearchReaction();
        if (meme.tremor) setSearchTremor(true);
        if (meme.pulseColor) {
          setSearchReactionPulse({
            x: meme.focusPoint.x,
            y: meme.focusPoint.y,
            color: meme.pulseColor,
          });
        }
        if (typeof window !== "undefined") {
          searchReactionTimerRef.current = window.setTimeout(() => {
            searchReactionTimerRef.current = null;
            setSearchTremor(false);
            setSearchReactionPulse(null);
          }, 2200);
        }
      }
    },
    [
      clearSearchReaction,
      flyToPoint,
      getBeaconController,
      showToast,
      triggerEasterEgg,
    ],
  );

  const handleGoHome = useCallback(() => {
    if (searchMemeTimerRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(searchMemeTimerRef.current);
      searchMemeTimerRef.current = null;
    }
    lastMemeIdRef.current = null;
    if (typeof window !== "undefined") {
      for (const id of eggTimersRef.current.values()) {
        window.clearTimeout(id);
      }
    }
    eggTimersRef.current.clear();
    setActiveEggs({});
    clearSearchReaction();
    closeModes();
    handleClearWonders();
    setSearchQuery("");
    setFactionFilter("all");
    preSearchTabRef.current = DEFAULT_CODEX_TAB;
    setActiveTab(DEFAULT_CODEX_TAB);
    setMapLens("parchment");
    setAtmosphere("clear");
    closeDividers();
    setDividerWaypoints([]);
    setSelectedRing(null);
    setWraithKnockbackSignal(null);
    closeAllModals();
    clearUrlHash();
    resetView();
  }, [
    clearSearchReaction,
    closeAllModals,
    closeDividers,
    closeModes,
    handleClearWonders,
    resetView,
  ]);

  const handleOpenCodex = useCallback(() => {
    closeModes("codex");
    setCodexOpen(true);
  }, [closeModes]);

  const handleSelectTab = useCallback(
    (tab: CodexTab) => {
      if (!codexOpen) handleOpenCodex();
      setActiveTab(tab);
    },
    [codexOpen, handleOpenCodex],
  );

  const getTimelineFocusTarget = useCallback(
    (
      day: number,
      party: TimelinePartyId | "all",
      eraId: TimelineEraId = timelineEraIdRef.current,
      vp = getLiveViewport(),
    ) => {
      const insets = getInsetsRef.current(true);
      if (party !== "all") {
        const pt = evaluateTimelinePartyPoint(party, day, eraId);
        return pt
          ? { point: pt, scale: Math.max(cameraScaleRef.current, 1.48), insets }
          : null;
      }
      const bounds = evaluateTimelineFocusBounds(day, eraId);
      const availW = Math.max(
        120,
        vp.width - (insets.left ?? 0) - (insets.right ?? 0),
      );
      const availH = Math.max(
        120,
        vp.height - (insets.top ?? 0) - (insets.bottom ?? 0),
      );
      const fitScale = Math.min(
        availW / (bounds.spanWidth + 190),
        availH / (bounds.spanHeight + 140),
      );
      return {
        point: bounds.center,
        scale: clamp(fitScale, getFitCamera(vp).scale, 1.62),
        insets,
      };
    },
    [getLiveViewport],
  );

  const handleManualResetView = useCallback(() => {
    timelineAutoFollowRef.current = false;
    resetView();
  }, [resetView]);

  const flyToTimelineTarget = useCallback(
    (
      day: number,
      party: TimelinePartyId | "all",
      eraId: TimelineEraId,
      durationMs: number,
    ) => {
      timelineAutoFollowRef.current = true;
      const target = getTimelineFocusTarget(day, party, eraId);
      if (target)
        flyToPoint(target.point, target.scale, target.insets, durationMs);
      return Boolean(target);
    },
    [getTimelineFocusTarget, flyToPoint],
  );

  const openTimelineEra = useCallback(
    (
      eraId: TimelineEraId,
      options?: { restartFromZero?: boolean; locationId?: string },
    ) => {
      const era = getTimelineEra(eraId);
      recordJournalId("followedRoutes", era.id);
      closeModes("timeline");
      timelineEraIdRef.current = eraId;
      setTimelineEraId(eraId);
      setTimelineOpen(true);
      const initialFocus: TimelinePartyId | "all" =
        era.tracks.length === 1 ? era.tracks[0]!.id : "all";
      setFocusParty(initialFocus);
      focusPartyRef.current = initialFocus;
      timelineAutoFollowRef.current = true;
      const restartFromZero = options?.restartFromZero ?? true;
      const nextDay = options?.locationId
        ? findTimelineDayForLocation(eraId, options.locationId)
        : restartFromZero || timelineDayRef.current >= era.maxDay - 0.5
          ? 0
          : timelineDayRef.current;
      timelineDayRef.current = nextDay;
      setTimelineDay(nextDay);
      setTimelinePlaying(false);
      scheduleFocusFrame(() => {
        if (!flyToTimelineTarget(nextDay, initialFocus, eraId, 560))
          resetView();
      });
    },
    [
      closeModes,
      recordJournalId,
      flyToTimelineTarget,
      resetView,
      scheduleFocusFrame,
    ],
  );

  const handleToggleTimeline = useCallback(
    (eraId?: TimelineEraId, locationId?: string) => {
      if (eraId) {
        openTimelineEra(eraId, { restartFromZero: true, locationId });
        return;
      }
      if (timelineOpen) {
        closeTimeline();
        return;
      }
      openTimelineEra(timelineEraIdRef.current, { restartFromZero: false });
    },
    [timelineOpen, closeTimeline, openTimelineEra],
  );

  const handleOpenQuestCampaign = useCallback(
    (campaignId: QuestCampaignId) => {
      closeModes("quest");
      activeCampaignIdRef.current = campaignId;
      setHoveredChoiceId(null);
      setActiveCampaignId(campaignId);
      setQuestOpen(true);
      scheduleFocusFrame(() => {
        const node = getQuestNode(
          questProgressRef.current[campaignId].nodeId,
          campaignId,
        );
        focusWithRightDrawer(node.coords, 1.48);
      });
    },
    [closeModes, focusWithRightDrawer, scheduleFocusFrame],
  );

  const handleToggleQuest = useCallback(() => {
    if (questOpen) {
      closeQuest();
      return;
    }
    handleOpenQuestCampaign(activeCampaignIdRef.current);
  }, [questOpen, closeQuest, handleOpenQuestCampaign]);

  const handleSearchChange = useCallback(
    (value: string) => {
      const prevHasQuery = searchQuery.trim().length > 0;
      const nextHasQuery = value.trim().length > 0;
      setSearchQuery(value);

      if (
        searchMemeTimerRef.current !== null &&
        typeof window !== "undefined"
      ) {
        window.clearTimeout(searchMemeTimerRef.current);
        searchMemeTimerRef.current = null;
      }

      if (nextHasQuery) {
        if (!codexOpen) handleOpenCodex();
        if (!prevHasQuery) {
          preSearchTabRef.current = activeTab;
        }
        if (!prevHasQuery || !codexOpen) {
          setActiveTab("all");
          setFactionFilter("all");
        }
        const meme = matchSearchMeme(value);
        if (!meme) {
          lastMemeIdRef.current = null;
        } else if (
          meme.id !== lastMemeIdRef.current &&
          typeof window !== "undefined"
        ) {
          searchMemeTimerRef.current = window.setTimeout(() => {
            searchMemeTimerRef.current = null;
            runSearchMemeReaction(meme);
          }, 350);
        }
      } else {
        lastMemeIdRef.current = null;
        if (prevHasQuery && activeTab === "all") {
          setActiveTab(preSearchTabRef.current);
        }
      }
    },
    [searchQuery, codexOpen, activeTab, handleOpenCodex, runSearchMemeReaction],
  );

  const hasOpenModal = Boolean(
    activeBattleId ||
    activeRiddle ||
    activePalantirId ||
    journalOpen ||
    storybookOpen ||
    mapLightboxPlate,
  );

  useEffect(() => {
    if (!timelineOpen || !timelinePlaying || hasOpenModal) return;
    const era = getTimelineEra(timelineEraId);
    let lastTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const dt = clamp((now - lastTime) / 1000, 0, 0.1);
      lastTime = now;

      const prevDay = timelineDayRef.current;
      const rate = getTimelinePlaybackRate(
        prevDay,
        timelineSpeed,
        timelineEraId,
      );
      const nextDay = Math.min(era.maxDay, prevDay + dt * rate);
      timelineDayRef.current = nextDay;
      setTimelineDay(nextDay);

      if (timelineAutoFollowRef.current) {
        const target = getTimelineFocusTarget(
          nextDay,
          focusPartyRef.current,
          timelineEraId,
        );
        if (target) {
          const rateFactor = focusPartyRef.current === "all" ? 4.2 : 5.2;
          const alpha = 1 - Math.exp(-dt * rateFactor);
          followPoint(target.point, target.insets, alpha, target.scale);
        }
      }

      if (nextDay >= era.maxDay) {
        setTimelinePlaying(false);
        return;
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frameId);
      commitCamera();
    };
  }, [
    timelineOpen,
    timelinePlaying,
    hasOpenModal,
    timelineSpeed,
    timelineEraId,
    getTimelineFocusTarget,
    followPoint,
    commitCamera,
  ]);

  const handleSeekTimelineDay = useCallback(
    (day: number) => {
      const era = getTimelineEra(timelineEraIdRef.current);
      const clamped = clamp(day, 0, era.maxDay);
      setTimelinePlaying(false);
      timelineDayRef.current = clamped;
      setTimelineDay(clamped);
      flyToTimelineTarget(clamped, focusPartyRef.current, era.id, 480);
    },
    [flyToTimelineTarget],
  );

  const handleFocusParty = useCallback(
    (party: TimelinePartyId | "all") => {
      focusPartyRef.current = party;
      setFocusParty(party);
      flyToTimelineTarget(
        timelineDayRef.current,
        party,
        timelineEraIdRef.current,
        500,
      );
    },
    [flyToTimelineTarget],
  );

  const handleSwitchQuestCampaign = useCallback(
    (nextCampaignId: QuestCampaignId) => {
      if (nextCampaignId === activeCampaignIdRef.current) return;
      activeCampaignIdRef.current = nextCampaignId;
      setHoveredChoiceId(null);
      setActiveCampaignId(nextCampaignId);
      const node = getQuestNode(
        questProgressRef.current[nextCampaignId].nodeId,
        nextCampaignId,
      );
      focusWithRightDrawer(node.coords, 1.48);
    },
    [focusWithRightDrawer],
  );

  const handleQuestChoice = useCallback(
    (choice: QuestChoice) => {
      setHoveredChoiceId(null);
      const campaignId = activeCampaignIdRef.current;
      const campaignMeta = QUEST_CAMPAIGNS[campaignId];
      const prevMap = questProgressRef.current;
      const current = prevMap[campaignId];
      const currentNode = getQuestNode(current.nodeId, campaignId);
      if (!currentNode.choices.some((c) => c.id === choice.id)) return;

      const resolved = resolveQuestChoice(
        choice,
        current.stats,
        new Set(current.flags),
        campaignMeta.startNodeId,
      );
      const nextMap: Record<QuestCampaignId, QuestCampaignProgress> = {
        ...prevMap,
        [campaignId]: {
          nodeId: resolved.nextNodeId,
          stats: resolved.nextStats,
          flags: Array.from(resolved.nextFlags),
          history: [
            ...current.history,
            {
              nodeId: current.nodeId,
              stats: current.stats,
              flags: current.flags,
            },
          ],
        },
      };
      questProgressRef.current = nextMap;
      setQuestProgressByCampaign(nextMap);

      const nextNode = ALL_QUEST_NODE_BY_ID.get(resolved.nextNodeId);
      if (nextNode) {
        focusWithRightDrawer(nextNode.coords, 1.52, 540);
        if (nextNode.ending) {
          const hadAnyEnding = addUnlockedEnding(nextNode.ending.id);
          showToast(
            `Ending Unlocked: ${nextNode.ending.title}`,
            hadAnyEnding
              ? nextNode.ending.subtitle
              : `${nextNode.ending.subtitle} · Red Book Seal earned!`,
            nextNode.ending.tone === "shadow" ? "crimson" : "gold",
          );
        }
      }
    },
    [focusWithRightDrawer, addUnlockedEnding, showToast],
  );

  const handleQuestRewind = useCallback(() => {
    const campaignId = activeCampaignIdRef.current;
    const prevMap = questProgressRef.current;
    const current = prevMap[campaignId];
    const last = current.history[current.history.length - 1];
    if (!last) return;

    const nextMap: Record<QuestCampaignId, QuestCampaignProgress> = {
      ...prevMap,
      [campaignId]: {
        nodeId: last.nodeId,
        stats: last.stats,
        flags: last.flags,
        history: current.history.slice(0, -1),
      },
    };
    questProgressRef.current = nextMap;
    setQuestProgressByCampaign(nextMap);

    const node = ALL_QUEST_NODE_BY_ID.get(last.nodeId);
    if (node) focusWithRightDrawer(node.coords, 1.48, 450);
  }, [focusWithRightDrawer]);

  const handleQuestRestart = useCallback(() => {
    const campaignId = activeCampaignIdRef.current;
    const initial = createInitialCampaignProgress(campaignId);
    const nextMap: Record<QuestCampaignId, QuestCampaignProgress> = {
      ...questProgressRef.current,
      [campaignId]: initial,
    };
    questProgressRef.current = nextMap;
    setQuestProgressByCampaign(nextMap);
    const startNode = ALL_QUEST_NODE_BY_ID.get(initial.nodeId)!;
    focusWithRightDrawer(startNode.coords, 1.52);
  }, [focusWithRightDrawer]);

  beaconCallbacksRef.current = {
    setStep: setBeaconLitCount,
    onStart: () => {
      setAmbientFx(true);
      soundRef.current?.playBeacon(0);
      recordJournalUpdate(
        (prev) => (prev.litBeacons ? prev : { ...prev, litBeacons: true }),
        false,
      );
      focusPoint(BEACON_STATIONS[0]!, 1.62, 520);
      if (
        atmosphereRef.current === "dawnless-day" ||
        atmosphereRef.current === "helms-deep-storm"
      ) {
        unlockCombo("beacons-dark-sky", true);
      } else {
        showToast(
          "Minas Tirith Calls for Aid!",
          "Lighting the seven warning beacons of the White Mountains...",
        );
      }
    },
    onStep: (step, total) => {
      soundRef.current?.playBeacon(step - 1);
      const station = BEACON_STATIONS[step - 1];
      if (station && (step === 4 || step === total)) {
        focusPoint(station, 1.56, 650);
      }
    },
    onComplete: () => {
      soundRef.current?.play("beacon-finish");
      showToast(
        "The Beacons Are Lit!",
        "From Amon Dîn to Halifirien—Rohan will answer Gondor's call.",
      );
    },
    onStop: () => {
      cancelCameraAnimation();
      dismissToast("Minas Tirith Calls for Aid!", "The Beacons Are Lit!");
    },
  };

  const handleTriggerBeacons = useCallback(() => {
    getBeaconController().toggle();
  }, [getBeaconController]);

  oathbreakersCallbacksRef.current = {
    setStep: setOathbreakersStage,
    onStart: () => {
      setAmbientFx(true);
      soundRef.current?.play("oathbreakers-start");
      const startPt = OATHBREAKERS_STATIONS[0]?.coords;
      if (startPt) {
        focusPoint(startPt, 1.38, 520);
      }
      showToast(
        "The Paths of the Dead",
        "Aragorn summons the Oathbreakers from Dunharrow beneath the White Mountains.",
        "moon",
      );
    },
    onStep: (stage) => {
      const station = OATHBREAKERS_STATIONS[stage - 1];
      if (station && (stage === 3 || stage === 5)) {
        focusPoint(station.coords, 1.38, 640);
      }
    },
    onComplete: () => {
      soundRef.current?.play("oathbreakers-complete");
      showToast(
        "The Oath Is Fulfilled!",
        "The Shadow Host sweeps Pelargir's Corsairs away and lowers its black sails before Elendil's heir.",
        "gold",
      );
    },
    onStop: () => {
      cancelCameraAnimation();
      dismissToast("The Paths of the Dead", "The Oath Is Fulfilled!");
    },
  };

  const getOathbreakersController = useCallback(() => {
    if (!oathbreakersControllerRef.current) {
      oathbreakersControllerRef.current = createSteppedSequenceController(
        () => oathbreakersCallbacksRef.current,
        { total: OATHBREAKERS_STATIONS.length, stepMs: 580, holdMs: 5800 },
      );
    }
    return oathbreakersControllerRef.current;
  }, []);

  const handleTriggerOathbreakers = useCallback(() => {
    getOathbreakersController().toggle();
  }, [getOathbreakersController]);

  const handleToggleLens = useCallback(
    (target: Exclude<MapLens, "parchment">) => {
      const next: MapLens = mapLens === target ? "parchment" : target;
      setMapLens(next);
      if (next !== "wards") setSelectedRing(null);
      if (next !== "ring") setWraithKnockbackSignal(null);
      if (next === "parchment") return;
      recordJournalId("usedLenses", next, false);
      if (next === "ring") {
        const hobbiton = LOCATION_BY_ID.get("hobbiton")?.coords;
        const vp = getLiveViewport();
        const cam = cameraRef.current;
        const viewCenterX = (vp.width * 0.5 - cam.x) / cam.scale;
        const viewCenterY = (vp.height * 0.5 - cam.y) / cam.scale;
        const distFromShire = hobbiton
          ? Math.hypot(viewCenterX - hobbiton.x, viewCenterY - hobbiton.y)
          : Infinity;
        if (
          (selectionRef.current?.kind === "location" &&
            selectionRef.current.id === "hobbiton") ||
          (cam.scale >= 1.35 && distFromShire <= 165)
        ) {
          unlockCombo("ring-bag-end", true);
        } else {
          showToast(
            "The Wraith-World",
            "You slip on the One Ring—Sauron's Lidless Eye and the Nazgûl close in on your pointer.",
            "crimson",
          );
        }
      } else {
        showToast(...LENS_TOASTS[next]);
      }
    },
    [
      cameraRef,
      getLiveViewport,
      mapLens,
      recordJournalId,
      showToast,
      unlockCombo,
    ],
  );

  const handleToggleSeatOfSeeing = useCallback(() => {
    const next = !showSeatOfSeeing;
    setShowSeatOfSeeing(next);
    if (next) {
      focusPoint(
        { x: AMON_HEN_COORDS.x + 80, y: AMON_HEN_COORDS.y },
        1.05,
        520,
      );
      showToast(
        "Seat of Seeing (Amon Hen)",
        "Sweep your pointer around the hilltop stone—gaze east toward Barad-dûr at your peril.",
        "gold",
      );
    }
  }, [focusPoint, showSeatOfSeeing, showToast]);

  const handleToggleHorns = useCallback(() => {
    if (showHorns) {
      closeHorns();
    } else {
      setShowHorns(true);
      showToast(
        "Great Horns of Middle-earth",
        "Click any gleaming horn to send concentric shockwaves—and stagger Wraiths with Gondor's horn.",
        "gold",
      );
    }
  }, [closeHorns, showHorns, showToast]);

  const handleSoundHorn = useCallback(
    (horn: GreatHornSpec) => {
      setShowHorns(true);
      soundRef.current?.playHorn(horn.id);
      setActiveHornBurst({ id: horn.id, nonce: ++hornBurstNonceRef.current });
      if (typeof window !== "undefined") {
        if (hornTimerRef.current !== null)
          window.clearTimeout(hornTimerRef.current);
        hornTimerRef.current = window.setTimeout(() => {
          setActiveHornBurst(null);
          hornTimerRef.current = null;
        }, 2100);
      }
      if (horn.id === "horn-gondor" && mapLensRef.current === "ring") {
        setWraithKnockbackSignal({
          id: ++knockbackIdRef.current,
          origin: horn.coords,
          radius: horn.waveRadius,
          impulse: 170,
        });
        unlockCombo("ring-horn-gondor", true);
        return;
      }
      if (horn.id === "horn-buckland" && mapLensRef.current === "ring") {
        setWraithKnockbackSignal({
          id: ++knockbackIdRef.current,
          origin: horn.coords,
          radius: horn.waveRadius,
          impulse: 110,
        });
      }
      showToast(horn.name, `${horn.holder} — “${horn.quote}”`, "gold", 4000);
    },
    [showToast, unlockCombo],
  );

  const handleToggleDelvings = useCallback(() => {
    if (showDelvings) {
      setShowDelvings(false);
      setSelectedDelving(null);
    } else {
      setShowDelvings(true);
      showToast(
        "Dwarven Great Delvings & Mithril Roads",
        "Ancient halls beneath the Blue Mountains, Khazad-dûm, Erebor, and the Iron Hills. Click any gate to inspect.",
        "gold",
      );
    }
  }, [showDelvings, showToast]);

  const handleSelectDelving = useCallback(
    (delving: DwarvenDelving) => {
      setShowDelvings(true);
      setSelectedDelving(delving);
      focusPoint(delving.coords, 1.24, 480);
    },
    [focusPoint],
  );

  const handleLaunchEagleArc = useCallback(
    (arc: EagleFlightArcSpec) => {
      const blocked = arc.crossesMordor && !arc.postRingFall;
      setShowEagles(true);
      soundRef.current?.play(blocked ? "eagle-blocked" : "eagle-launch");
      setActiveEagleFlight({
        arc,
        nonce: ++eagleFlightNonceRef.current,
        blocked,
      });
      if (blocked) {
        unlockCombo("eagles-mordor-meme", true);
      } else {
        showToast(arc.label, arc.subtitle, "gold");
      }
    },
    [showToast, unlockCombo],
  );

  const handleToggleEagles = useCallback(() => {
    if (showEagles) {
      closeEagles();
    } else {
      setShowEagles(true);
      closeDividers();
      showToast(
        "Great Eagles' Flight Relay",
        "Launch a Windlord flight arc or plot a custom Origin → Destination dispatch in the tray below.",
        "gold",
      );
    }
  }, [closeDividers, closeEagles, showEagles, showToast]);

  const handleToggleEagleCustomMode = useCallback(() => {
    const next = !eagleCustomMode;
    setShowEagles(true);
    closeDividers();
    setCustomEagleOrigin(null);
    setEagleCustomMode(next);
    if (next) {
      showToast(
        "Custom Eagle Dispatch",
        "Click any location pin or point for takeoff, then click your destination.",
        "gold",
      );
    }
  }, [closeDividers, eagleCustomMode, showToast]);

  const handleToggleDividers = useCallback(() => {
    if (dividersActive) {
      closeDividers();
      return;
    }
    setDividersActive(true);
    setEagleCustomMode(false);
    setCustomEagleOrigin(null);
    showToast(
      DIVIDERS_TOAST_TITLE,
      "Click pins or terrain to step off leagues, walking marches, and Shadowfax's gallop.",
      "gold",
    );
  }, [closeDividers, dividersActive, showToast]);

  const handleSelectRing = useCallback(
    (ring: RingOfPowerNode) => {
      setSelectedRing(ring);
      focusPoint(ring.coords, 1.24, 480);
    },
    [focusPoint],
  );

  const handleMapCanvasClick = useCallback(
    (pt: Point, label?: string) => {
      if (dividersActive) {
        setDividerWaypoints((prev) =>
          prev.length >= 32 ? prev : [...prev, { x: pt.x, y: pt.y }],
        );
        return;
      }
      if (eagleCustomMode) {
        if (!customEagleOrigin) {
          setCustomEagleOrigin(pt);
          showToast(
            "Windlord Takeoff Set",
            label
              ? `Gwaihir awaits at ${label}. Now click your destination.`
              : "Now click any destination on the map (or Mordor, if you dare!).",
            "gold",
          );
        } else {
          const arc = buildEagleArc(
            `custom-${Date.now()}`,
            label ? `Windlord to ${label}` : "Custom Windlord Dispatch",
            "Soaring over ridge and vale along the winds of Manwë.",
            customEagleOrigin,
            pt,
          );
          setCustomEagleOrigin(null);
          setEagleCustomMode(false);
          handleLaunchEagleArc(arc);
        }
      }
    },
    [
      customEagleOrigin,
      dividersActive,
      eagleCustomMode,
      handleLaunchEagleArc,
      showToast,
    ],
  );

  const handleSeatOfSeeingBaradDur = useCallback(() => {
    soundRef.current?.play("barad-dur-gaze");
    if (mapLensRef.current === "ring") {
      unlockCombo("ring-seat-of-seeing", false);
    } else {
      showToast(
        "The Dark Tower Looms East",
        "Upon Amon Hen, even far-off gazes brush Barad-dûr—beware wearing the One Ring here!",
        "crimson",
      );
    }
  }, [showToast, unlockCombo]);

  const handleToggleSound = useCallback(() => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      if (!soundRef.current) soundRef.current = new AtlasSoundEngine();
      soundRef.current.setEnabled(true);
      soundRef.current.play("confirm");
    } else {
      soundRef.current?.setEnabled(false);
    }
  }, [soundEnabled]);

  const handleChangeAtmosphere = useCallback(
    (next: MapAtmosphere) => {
      setAtmosphere(next);
      if (next !== "clear") recordJournalId("usedAtmospheres", next, false);
      const spec = ATMOSPHERE_BY_ID.get(next);
      if (spec) {
        showToast(spec.toastTitle, spec.toastMessage, spec.toastTone);
      }
    },
    [recordJournalId, showToast],
  );

  const handleTogglePalantiri = useCallback(() => {
    const next = !showPalantiri;
    setShowPalantiri(next);
    if (next) {
      showToast(
        "Palantíri Network Revealed",
        "Seven Seeing-stones shimmer across Arnor, Orthanc, and Gondor—click any orb to gaze.",
        "moon",
      );
    } else {
      setActivePalantirId(null);
    }
  }, [showPalantiri, showToast]);

  const handleSelectPalantir = useCallback(
    (stoneId: PalantirId) => {
      const stone = PALANTIR_BY_ID.get(stoneId);
      if (!stone) return;
      closeAllModals();
      setShowPalantiri(true);
      setActivePalantirId(stoneId);
      palantirVisionIdxRef.current = 0;
      setPalantirVisionIdx(0);
      const vision = getPalantirVision(stoneId, 0, mapLens === "ring");
      recordJournalId("gazedPalantiri", stoneId, !vision.isEyeEncounter);
      if (vision.isEyeEncounter) {
        showToast(
          "The Lidless Eye Answers!",
          "Wearing the One Ring inside a Seeing-stone draws Barad-dûr directly onto your mind.",
          "crimson",
        );
      }
      focusPoint(stone.coords, 1.35, 520);
    },
    [closeAllModals, mapLens, focusPoint, recordJournalId, showToast],
  );

  const handleGazeDeeper = useCallback(() => {
    if (!activePalantirId) return;
    const nextIdx = palantirVisionIdxRef.current + 1;
    palantirVisionIdxRef.current = nextIdx;
    setPalantirVisionIdx(nextIdx);
    const vision = getPalantirVision(
      activePalantirId,
      nextIdx,
      mapLens === "ring",
    );
    if (vision.isEyeEncounter) {
      showToast(
        "The Lidless Eye Locks On!",
        "You peered too deep toward Barad-dûr—wrench your gaze away!",
        "crimson",
      );
    }
  }, [activePalantirId, mapLens, showToast]);

  const handleOpenRiddle = useCallback(
    (id: RiddlePuzzleId) => {
      closeAllModals();
      setActiveRiddle(id);
      if (id === "erebor-keyhole" && mapLensRef.current === "moon") {
        unlockCombo("moon-erebor-keyhole", true);
      } else if (
        id === "cirith-ungol-watchers" &&
        mapLensRef.current === "phial"
      ) {
        unlockCombo("phial-cirith-ungol", true);
      }
    },
    [closeAllModals, unlockCombo],
  );

  const summonDimholtOathbreakers = useCallback(() => {
    getOathbreakersController().trigger();
    unlockCombo("dimholt-oathbreakers", true);
  }, [getOathbreakersController, unlockCombo]);

  const handleSolveRiddle = useCallback(
    (id: RiddlePuzzleId) => {
      const hadAnyRiddle = addSolvedRiddle(id);
      if (id === "dimholt-door") {
        summonDimholtOathbreakers();
        if (!hadAnyRiddle) {
          showToast(
            "Door of the Dimholt Unsealed",
            "The oath-breakers answer! · Red Book Seal earned!",
            "moon",
          );
        }
        return;
      }
      const spec = RIDDLE_SOLVE_TOASTS[id];
      if (spec) {
        const sealSuffix = hadAnyRiddle ? "" : " · Red Book Seal earned!";
        showToast(spec.title, `${spec.message}${sealSuffix}`, spec.tone);
      }
    },
    [addSolvedRiddle, showToast, summonDimholtOathbreakers],
  );

  const handleToggleBattleTactics = useCallback(
    (battleId: string) => {
      if (battleTacticState?.battleId === battleId) {
        setBattleTacticState(null);
        return;
      }
      const tactic = BATTLE_TACTICS_BY_ID.get(battleId);
      if (!tactic) return;
      setBattleTacticState({ battleId, phaseIndex: 0, playing: true });
      focusWithRightDrawer(tactic.focusCoords, tactic.focusScale, 560);
    },
    [battleTacticState?.battleId, focusWithRightDrawer],
  );

  const handleStepBattleTactic = useCallback((phaseIndex: number) => {
    setBattleTacticState((prev) => {
      if (!prev) return null;
      const tactic = BATTLE_TACTICS_BY_ID.get(prev.battleId);
      if (!tactic) return null;
      return {
        ...prev,
        phaseIndex: clamp(phaseIndex, 0, tactic.phases.length - 1),
        playing: false,
      };
    });
  }, []);

  const handleToggleBattleTacticPlay = useCallback(() => {
    setBattleTacticState((prev) => {
      if (!prev) return null;
      const tactic = BATTLE_TACTICS_BY_ID.get(prev.battleId);
      if (!tactic) return null;
      if (!prev.playing && prev.phaseIndex >= tactic.phases.length - 1) {
        return { ...prev, phaseIndex: 0, playing: true };
      }
      return { ...prev, playing: !prev.playing };
    });
  }, []);

  const handleOpenBattle = useCallback(
    (battleId = DEFAULT_BATTLE_ID, side: BattleSide = "free") => {
      setTimelinePlaying(false);
      closeAllModals();
      setBattleLaunchSide(side);
      setSelectedBattleId(battleId);
      setActiveBattleId(battleId);
    },
    [closeAllModals],
  );

  const handleBattleComplete = useCallback(
    (result: {
      battleId: string;
      side: BattleSide;
      outcome: "victory" | "defeat";
    }) => {
      if (result.outcome !== "victory") return;
      recordJournalId(
        result.side === "shadow" ? "shadowBattleWins" : "freeBattleWins",
        result.battleId,
      );
    },
    [recordJournalId],
  );

  const handleRedBookAction = useCallback(
    (action: RedBookActionKind) => {
      setJournalOpen(false);
      switch (action) {
        case "timeline-last-alliance":
          openTimelineEra("last-alliance");
          break;
        case "timeline-kings-peace":
          openTimelineEra("kings-peace");
          break;
        case "codex-locations":
          handleSelectTab("locations");
          break;
        case "battle-free":
          handleOpenBattle(selectedBattleId, "free");
          break;
        case "battle-shadow":
          handleOpenBattle(selectedBattleId, "shadow");
          break;
        case "quest":
          if (!questOpen) {
            handleToggleQuest();
          } else {
            focusWithRightDrawer(currentQuestNode.coords, 1.48);
          }
          break;
        case "riddle":
          handleOpenRiddle("doors-of-durin");
          break;
        case "palantiri":
          if (!showPalantiri) {
            handleTogglePalantiri();
          } else {
            showToast(
              "Palantíri Network Active",
              "Click any glowing Seeing-stone orb across Arnor, Orthanc, or Gondor to gaze.",
              "moon",
            );
          }
          break;
        case "beacons":
          getBeaconController().trigger();
          break;
        case "sky-lens":
          if (mapLens !== "moon") {
            handleToggleLens("moon");
          } else {
            showToast(
              "Moon-Letters Active",
              "Crescent moonlight is already illuminating hidden passes across Middle-earth.",
              "moon",
            );
          }
          break;
        case "easter-egg-hint":
          focusPoint(LOCATION_BY_ID.get("hobbiton")!.coords, 1.45, 520);
          showToast(
            "Hidden Map Wonders",
            "Click Bag End's smoke rings, Grey Havens' ship, Mount Doom, Lórien's leaves, or the Compass Rose.",
          );
          break;
      }
    },
    [
      currentQuestNode.coords,
      focusPoint,
      focusWithRightDrawer,
      getBeaconController,
      handleOpenBattle,
      handleOpenRiddle,
      handleSelectTab,
      openTimelineEra,
      handleToggleLens,
      handleTogglePalantiri,
      handleToggleQuest,
      mapLens,
      questOpen,
      selectedBattleId,
      showPalantiri,
      showToast,
    ],
  );

  const handleResetJournalProgress = useCallback(() => {
    const empty = createEmptyJournalProgress();
    journalProgressRef.current = empty;
    setJournalProgress(empty);
    saveJournalProgress(empty);
    resetUnlockedEndings();
    resetSolvedRiddles();

    showToast(
      "Red Book Reset",
      "Your Westmarch Stamp Journal has been cleared to blank parchment.",
    );
  }, [resetSolvedRiddles, resetUnlockedEndings, showToast]);

  const handleToggleBattle = useCallback(() => {
    if (selection?.kind === "battle") {
      syncSelection(null);
      return;
    }
    handleSelect({ kind: "battle", id: selectedBattleId });
  }, [selection?.kind, syncSelection, handleSelect, selectedBattleId]);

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
        return { ...prev, phaseIndex: nextIdx };
      });
    }, 3800);

    return () => window.clearInterval(timerId);
  }, [battleTacticState?.battleId, battleTacticState?.playing]);

  const battleTacticOverlay = useMemo(() => {
    if (!battleTacticState) return null;
    if (
      selection?.kind !== "battle" ||
      selection.id !== battleTacticState.battleId
    )
      return null;
    const tactic = BATTLE_TACTICS_BY_ID.get(battleTacticState.battleId);
    return tactic ? { tactic, phaseIndex: battleTacticState.phaseIndex } : null;
  }, [battleTacticState, selection]);

  const handleToggleTimelinePlay = useCallback(() => {
    if (!timelineOpen) return;
    const era = getTimelineEra(timelineEraIdRef.current);
    if (!timelinePlaying) {
      if (timelineDayRef.current >= era.maxDay - 0.1) {
        timelineDayRef.current = 0;
        setTimelineDay(0);
      }
      if (era.tracks.length === 1 && focusPartyRef.current === "all") {
        const onlyId = era.tracks[0]!.id;
        focusPartyRef.current = onlyId;
        setFocusParty(onlyId);
      }
      timelineAutoFollowRef.current = true;
    }
    setTimelinePlaying((p) => !p);
  }, [timelineOpen, timelinePlaying]);

  const handleRestartTimeline = useCallback(() => {
    if (!timelineOpen) return;
    const era = getTimelineEra(timelineEraIdRef.current);
    if (era.tracks.length === 1) {
      const onlyId = era.tracks[0]!.id;
      focusPartyRef.current = onlyId;
      setFocusParty(onlyId);
    }
    timelineDayRef.current = 0;
    setTimelineDay(0);
    timelineAutoFollowRef.current = true;
    setTimelinePlaying(true);
  }, [timelineOpen]);

  // Global keyboard shortcuts (registered once via ref; ignores typing & modal-captured keys).
  const keyHandlerRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyHandlerRef.current = (e: KeyboardEvent) => {
    const lightboxOpen =
      typeof document !== "undefined" &&
      Boolean(document.querySelector(".folio-lightbox-dialog"));
    const menuOpen =
      typeof document !== "undefined" &&
      Boolean(document.querySelector('[role="menu"]'));
    if (
      e.defaultPrevented ||
      activeBattleId ||
      activeRiddle ||
      lightboxOpen ||
      menuOpen ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey
    ) {
      return;
    }
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable)
    ) {
      if (e.key === "Escape") target.blur();
      return;
    }

    if (activePalantirId || journalOpen || storybookOpen) {
      if (activePalantirId && e.key.toLowerCase() === "r")
        handleToggleLens("ring");
      if (journalOpen && e.key.toLowerCase() === "j") setJournalOpen(false);
      if (storybookOpen && e.key.toLowerCase() === "k") {
        setStorybookVolume(null);
      }
      return;
    }

    if (e.key === "Escape") {
      if (battleTacticState) setBattleTacticState(null);
      else if (selectedDelving) setSelectedDelving(null);
      else if (selectedRing) setSelectedRing(null);
      else if (eagleCustomMode) {
        setEagleCustomMode(false);
        setCustomEagleOrigin(null);
      } else if (dividersActive) {
        closeDividers();
      } else if (selection) syncSelection(null);
      else if (questOpen) closeQuest();
      else if (timelineOpen) closeTimeline();
      else if (codexOpen) setCodexOpen(false);
      else if (showPalantiri) setShowPalantiri(false);
      else if (showSeatOfSeeing) setShowSeatOfSeeing(false);
      else if (
        oathbreakersStage > 0 ||
        oathbreakersControllerRef.current?.isActive()
      ) {
        oathbreakersControllerRef.current?.stop(true);
      } else if (showHorns) closeHorns();
      else if (showDelvings) {
        setShowDelvings(false);
        setSelectedDelving(null);
      } else if (showEagles) closeEagles();
      else if (beaconLitCount > 0 || beaconControllerRef.current?.isActive()) {
        beaconControllerRef.current?.stop(true);
      } else if (mapLens !== "parchment") {
        if (mapLens === "ring") setWraithKnockbackSignal(null);
        setMapLens("parchment");
      } else if (atmosphere !== "clear") setAtmosphere("clear");
      else if (toastRef.current) dismissToast();
    } else if (
      e.key === " " &&
      timelineOpen &&
      !target?.closest(
        'button, a, [role="button"], [role^="menuitem"], [role="tab"], [role="separator"]',
      )
    ) {
      e.preventDefault();
      handleToggleTimelinePlay();
    } else if (
      (e.key === "ArrowRight" || e.key === "ArrowLeft") &&
      timelineOpen
    ) {
      const era = getTimelineEra(timelineEraIdRef.current);
      const next = findAdjacentTimelineMilestone(
        era,
        timelineDayRef.current,
        e.key === "ArrowRight" ? 1 : -1,
      );
      if (next) {
        e.preventDefault();
        handleSeekTimelineDay(next.day);
      }
    } else {
      const keyActions: Record<string, () => void> = {
        "+": () => zoomBy(1.25),
        "=": () => zoomBy(1.25),
        "-": () => zoomBy(0.8),
        "0": handleManualResetView,
        m: () => handleToggleLens("moon"),
        r: () => handleToggleLens("ring"),
        l: () => handleToggleLens("phial"),
        w: () => handleToggleLens("wards"),
        b: handleTriggerBeacons,
        p: handleTogglePalantiri,
        s: handleToggleSeatOfSeeing,
        o: handleTriggerOathbreakers,
        h: handleToggleHorns,
        d: handleToggleDelvings,
        e: handleToggleEagles,
        v: handleToggleDividers,
        j: handleOpenJournal,
        k: () => handleOpenStorybook(),
      };
      const key = e.key.toLowerCase();
      if (Object.hasOwn(keyActions, key)) keyActions[key]!();
    }
  };

  useEffect(() => {
    const listener = (e: KeyboardEvent) => keyHandlerRef.current(e);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  const mainClassName = [
    "atlas-main",
    codexOpen ? "has-codex" : "",
    hasRightDrawer ? "has-detail" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="app-shell">
      <TopBar
        searchQuery={searchQuery}
        showBattles={showBattles}
        showTopography={showTopography}
        ambientFx={ambientFx}
        soundEnabled={soundEnabled}
        atmosphere={atmosphere}
        tools={
          <AtlasToolsDock
            lens={mapLens}
            beaconsLighting={beaconLitCount > 0}
            showPalantiri={showPalantiri}
            showSeatOfSeeing={showSeatOfSeeing}
            oathbreakersActive={oathbreakersStage > 0}
            showHorns={showHorns}
            showDelvings={showDelvings}
            showEagles={showEagles}
            dividersActive={dividersActive}
            solvedRiddles={solvedRiddles}
            onToggleLens={handleToggleLens}
            onTriggerBeacons={handleTriggerBeacons}
            onTogglePalantiri={handleTogglePalantiri}
            onToggleSeatOfSeeing={handleToggleSeatOfSeeing}
            onTriggerOathbreakers={handleTriggerOathbreakers}
            onToggleHorns={handleToggleHorns}
            onToggleDelvings={handleToggleDelvings}
            onToggleEagles={handleToggleEagles}
            onToggleDividers={handleToggleDividers}
            onClearWonders={handleClearWonders}
            onOpenRiddle={handleOpenRiddle}
          />
        }
        onGoHome={handleGoHome}
        onSearchChange={handleSearchChange}
        onToggleBattles={() => setShowBattles((v) => !v)}
        onToggleTopography={() => setShowTopography((v) => !v)}
        onToggleAmbientFx={() => {
          const next = !ambientFx;
          setAmbientFx(next);
          if (!next) {
            beaconControllerRef.current?.stop(true);
            oathbreakersControllerRef.current?.stop(true);
          }
        }}
        onToggleSound={handleToggleSound}
        onChangeAtmosphere={handleChangeAtmosphere}
      />

      <main ref={mainRef} className={mainClassName}>
        <MiddleEarthMap
          svgRef={mapSvgRef}
          cameraGroupRef={cameraGroupRef}
          liveCameraRef={cameraRef}
          subscribeCamera={subscribeCamera}
          camera={camera}
          selection={selection}
          lens={mapLens}
          atmosphere={atmosphere}
          showBattles={showBattles}
          showTopography={showTopography}
          ambientFx={ambientFx}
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
          activeEggs={activeEggs}
          solvedRiddles={solvedRiddles}
          dividersActive={dividersActive}
          dividerWaypoints={dividerWaypoints}
          dividerMeasurement={dividerMeasurement}
          showSeatOfSeeing={showSeatOfSeeing}
          oathbreakersStage={oathbreakersStage}
          showHorns={showHorns}
          activeHornBurst={activeHornBurst}
          showDelvings={showDelvings}
          selectedDelvingId={selectedDelving?.id ?? null}
          showEagles={showEagles}
          eagleCustomMode={eagleCustomMode}
          customEagleOrigin={customEagleOrigin}
          activeEagleFlight={activeEagleFlight}
          selectedRingId={selectedRing?.id ?? null}
          wraithKnockbackSignal={wraithKnockbackSignal}
          mapTremor={searchTremor}
          searchReactionPulse={searchReactionPulse}
          shouldIgnoreClick={shouldIgnoreClick}
          onSelect={handleSelect}
          onSelectPalantir={handleSelectPalantir}
          onSelectTimelineParty={handleFocusParty}
          onTriggerBeacons={handleTriggerBeacons}
          onTriggerEgg={triggerEasterEgg}
          onOpenRiddle={handleOpenRiddle}
          onMapCanvasClick={handleMapCanvasClick}
          onSeatStateChange={setSeatTrayState}
          onSeatOfSeeingBaradDur={handleSeatOfSeeingBaradDur}
          onSanctuaryEnter={(sanctuaryId) => {
            if (sanctuaryId === "old-forest") unlockCombo("ring-bombadil");
          }}
          onIlluminateCirithUngol={() => unlockCombo("phial-cirith-ungol")}
          onSoundHorn={handleSoundHorn}
          onSelectDelving={handleSelectDelving}
          onLaunchEagleArc={handleLaunchEagleArc}
          onTriggerOathbreakers={handleTriggerOathbreakers}
          onSelectRing={handleSelectRing}
          onInspectNumenorLandmark={handleInspectNumenorLandmark}
          onZoomIn={() => zoomBy(1.25)}
          onZoomOut={() => zoomBy(0.8)}
          onResetView={handleManualResetView}
          toolTray={
            <MapToolTray
              dividersActive={dividersActive}
              dividerWaypoints={dividerWaypoints}
              dividerMeasurement={dividerMeasurement}
              onUndoDivider={() =>
                setDividerWaypoints((prev) => prev.slice(0, -1))
              }
              onClearDividers={() => setDividerWaypoints([])}
              onCloseDividers={closeDividers}
              seatState={seatTrayState}
              onCloseSeatOfSeeing={() => setShowSeatOfSeeing(false)}
              showEagles={showEagles}
              eagleCustomMode={eagleCustomMode}
              customEagleOrigin={customEagleOrigin}
              onToggleEagleCustomMode={handleToggleEagleCustomMode}
              onLaunchEagleArc={handleLaunchEagleArc}
              onCloseEagles={closeEagles}
              selectedDelving={selectedDelving}
              onCloseDelving={() => setSelectedDelving(null)}
              selectedRing={selectedRing}
              onCloseRing={() => setSelectedRing(null)}
            />
          }
          handlers={handlers}
        />

        <div className={`codex-launcher-wrap ${codexOpen ? "is-open" : ""}`}>
          <button
            type="button"
            className={`codex-launcher ${codexOpen ? "is-open" : ""}`}
            aria-expanded={codexOpen}
            onClick={() =>
              codexOpen ? setCodexOpen(false) : handleOpenCodex()
            }
            aria-label={
              codexOpen ? "Close Lore Compendium" : "Open Lore Compendium"
            }
            title="Browse Cities, Characters, Battles & Timelines"
          >
            <CompendiumBookIcon size={14} />
            <span>Lore Codex</span>
            <ChevronDownIcon
              size={11}
              className={`tools-trigger-chevron ${codexOpen ? "is-open" : ""}`}
            />
          </button>

          <CodexDrawer
            open={codexOpen}
            activeTab={activeTab}
            searchQuery={searchQuery}
            factionFilter={factionFilter}
            selection={selection}
            activeTimelineEra={timelineOpen ? timelineEraId : null}
            resize={leftResize}
            onSelectTab={handleSelectTab}
            onFactionFilterChange={setFactionFilter}
            onSelect={handleSelect}
            onOpenTimeline={handleToggleTimeline}
            onOpenStorybook={handleOpenStorybook}
            onInspectPlate={handleInspectPlate}
            onReplaySearchMeme={runSearchMemeReaction}
            onClose={() => setCodexOpen(false)}
          />
        </div>

        {!hasRightDrawer && (
          <ModesLauncher
            timelineOpen={timelineOpen}
            questOpen={questOpen}
            battleOpen={selection?.kind === "battle" || Boolean(activeBattleId)}
            storybookOpen={storybookOpen}
            storybookReadCount={storybookProgress.completed.length}
            storybookTotalCount={STORYBOOK_VOLUME_COUNT}
            journalOpen={journalOpen}
            journalEarnedCount={journalEvaluation.earnedCount}
            journalTotalCount={journalEvaluation.totalCount}
            onToggleTimeline={() => handleToggleTimeline()}
            onToggleQuest={handleToggleQuest}
            onToggleBattle={handleToggleBattle}
            onToggleStorybook={() => {
              if (storybookOpen) {
                setStorybookVolume(null);
              } else {
                handleOpenStorybook();
              }
            }}
            onToggleJournal={() =>
              journalOpen ? setJournalOpen(false) : handleOpenJournal()
            }
          />
        )}

        {toast && (
          <div
            ref={toastElRef}
            key={toast.id}
            className={`atlas-toast parchment-panel tone-${toast.tone ?? "gold"} ${
              toast.actionLabel && toast.onAction ? "has-action" : ""
            }`.trim()}
            role="status"
            aria-live="polite"
          >
            <strong className="atlas-toast-title">{toast.title}</strong>
            <span className="atlas-toast-msg">{toast.message}</span>
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                className="atlas-toast-action"
                onClick={toast.onAction}
              >
                {toast.actionLabel}
              </button>
            )}
          </div>
        )}

        <DetailDrawer
          selection={selection}
          activeBattleTactic={battleTacticState}
          freeWonBattleIds={freeWonBattleSet}
          shadowWonBattleIds={shadowWonBattleSet}
          resize={rightResize}
          onSelect={handleSelect}
          onFocusPoint={focusPoint}
          onOpenTimeline={(eraId, locationId) =>
            openTimelineEra(eraId, { restartFromZero: true, locationId })
          }
          onOpenLineage={() => handleSelectTab("lineage")}
          onOpenQuest={handleOpenQuestCampaign}
          onOpenStorybook={handleOpenStorybook}
          onInspectNumenorLandmark={handleInspectNumenorLandmark}
          onLaunchBattle={handleOpenBattle}
          onToggleBattleTactics={handleToggleBattleTactics}
          onStepBattleTactic={handleStepBattleTactic}
          onToggleBattleTacticPlay={handleToggleBattleTacticPlay}
          onClose={() => syncSelection(null)}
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
          resize={rightResize}
          onSwitchCampaign={handleSwitchQuestCampaign}
          onHoverChoice={setHoveredChoiceId}
          onChoose={handleQuestChoice}
          onRewind={handleQuestRewind}
          onRestart={handleQuestRestart}
          onClose={closeQuest}
        />

        {timelineOpen && timelineSnapshot && (
          <TimelineBar
            snapshot={timelineSnapshot}
            isPlaying={timelinePlaying}
            speed={timelineSpeed}
            focusParty={focusParty}
            resize={rightResize}
            onSelectEra={openTimelineEra}
            onTogglePlay={handleToggleTimelinePlay}
            onRestart={handleRestartTimeline}
            onSeekDay={handleSeekTimelineDay}
            onChangeSpeed={setTimelineSpeed}
            onFocusParty={handleFocusParty}
            onSelectEntity={handleSelect}
            onClose={closeTimeline}
          />
        )}
      </main>

      <Suspense fallback={null}>
        {activeRiddle && (
          <RiddleModal
            open
            puzzleId={activeRiddle}
            solvedPuzzles={solvedRiddles}
            isMoonMode={mapLens === "moon"}
            isPhialMode={mapLens === "phial"}
            onSwitchPuzzle={handleOpenRiddle}
            onSolvePuzzle={handleSolveRiddle}
            onSummonOathbreakers={() => {
              setActiveRiddle(null);
              summonDimholtOathbreakers();
            }}
            onClose={() => setActiveRiddle(null)}
          />
        )}

        {activePalantirId && (
          <PalantirModal
            open
            stoneId={activePalantirId}
            visionIndex={palantirVisionIdx}
            isRingMode={mapLens === "ring"}
            onGazeDeeper={handleGazeDeeper}
            onSelectStone={handleSelectPalantir}
            onSelectSunkenNumenor={() =>
              handleSelect({ kind: "location", id: "sunken-numenor" })
            }
            onClose={() => setActivePalantirId(null)}
          />
        )}

        {activeBattleId && (
          <BattleModal
            open
            battleId={activeBattleId}
            defaultCommandSide={battleLaunchSide}
            ambientFx={ambientFx}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onSelectBattle={(nextId) => {
              if (!hasPlayableBattleScenario(nextId)) return;
              setSelectedBattleId(nextId);
              setActiveBattleId(nextId);
              if (selection?.kind === "battle") {
                syncSelection({ kind: "battle", id: nextId });
              }
            }}
            onBattleComplete={handleBattleComplete}
            onPlayCue={(cue) => soundRef.current?.play(cue)}
            onOpenJournal={handleOpenJournal}
            onClose={() => setActiveBattleId(null)}
          />
        )}

        {journalOpen && (
          <RedBookModal
            open
            evaluation={journalEvaluation}
            onPerformAction={handleRedBookAction}
            onResetProgress={handleResetJournalProgress}
            onClose={() => setJournalOpen(false)}
          />
        )}

        {storybookOpen && (
          <StorybookModal
            open
            initialVolumeId={storybookVolumeId}
            progress={storybookProgress}
            onVisitSpread={handleVisitStorybookSpread}
            onPlayCue={(cue) => soundRef.current?.play(cue)}
            onSelectEntity={handleSelect}
            onOpenCodexTab={(tab) => {
              closeAllModals();
              handleSelectTab(tab);
            }}
            onClose={() => setStorybookVolume(null)}
          />
        )}
      </Suspense>

      {mapLightboxPlate && (
        <IllustrationLightbox
          open
          eyebrow={mapLightboxPlate.eyebrow}
          title={mapLightboxPlate.title}
          illustration={mapLightboxPlate.illustration}
          onClose={() => setMapLightboxPlate(null)}
        />
      )}
    </div>
  );
}
