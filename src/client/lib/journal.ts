import { ATMOSPHERE_IDS } from "../data/atmosphere.ts";
import { RED_BOOK_RANKS, RED_BOOK_STAMPS, type RedBookRankSpec, type RedBookStampSpec } from "../data/journal.ts";
import { BATTLE_BY_ID, LOCATION_BY_ID } from "../data/lore.ts";
import { PALANTIR_BY_ID } from "../data/palantiri.ts";
import { TIMELINE_ERA_BY_ID } from "../data/timeline.ts";
import { MAP_COMBO_IDS } from "./mapCombos.ts";
import { readStorageJson, writeStorageJson } from "./storage.ts";
import type {
  EasterEggId,
  MapAtmosphere,
  MapComboId,
  MapLens,
  PalantirId,
  RedBookProgress,
  RedBookStampId,
  RiddlePuzzleId,
  TimelineEraId,
} from "../data/types.ts";

const RED_BOOK_STORAGE_KEY = "lotr-atlas-red-book-v1";
const MAX_STORED_ITEMS = 128;

const LEGACY_ROUTE_TO_TIMELINE_ID: Record<string, TimelineEraId> = {
  "route-last-alliance": "last-alliance",
  "route-kings-peace": "kings-peace",
  "route-bilbo": "bilbo-thorin",
  "route-frodo-sam": "frodo-sam",
  "route-three-hunters": "three-hunters",
  "route-gandalf": "gandalf",
  "route-merry-pippin": "merry-pippin",
};

export const RIDDLE_PUZZLE_IDS: readonly RiddlePuzzleId[] = [
  "doors-of-durin",
  "riddles-in-the-dark",
  "erebor-keyhole",
  "dimholt-door",
  "cirith-ungol-watchers",
];

export const EASTER_EGG_IDS: readonly EasterEggId[] = [
  "ship",
  "volcano",
  "compass",
  "smoke",
  "eagles",
  "morgul",
  "leaves",
  "flood",
  "dragon",
  "bruinen",
  "barrels",
  "marshes",
  "mirrormere",
  "gladden",
  "bombadil",
  "rauros",
  "blackArrow",
  "whiteTree",
  "aurora",
  "woses",
  "watcher",
  "crebain",
  "secondBreakfast",
  "potatoes",
  "scaleBar",
];

const VALID_LENSES = new Set<string>(["moon", "ring", "phial", "wards"]);
const VALID_EASTER_EGG_IDS = new Set<string>(EASTER_EGG_IDS);

export function loadStoredSet<T extends string>(key: string, validIds: ReadonlySet<string>): Set<T> {
  return new Set(sanitizeIdList(readStorageJson(key), (value): value is T => validIds.has(value)));
}

export function saveStoredSet(key: string, values: ReadonlySet<string>): void {
  writeStorageJson(key, Array.from(values));
}

export function createEmptyJournalProgress(): RedBookProgress {
  return {
    visitedLocations: [],
    followedRoutes: [],
    freeBattleWins: [],
    shadowBattleWins: [],
    gazedPalantiri: [],
    usedLenses: [],
    usedAtmospheres: [],
    triggeredEggs: [],
    discoveredCombos: [],
    litBeacons: false,
  };
}

function sanitizeIdList<T extends string>(
  raw: unknown,
  isValid: (value: string) => value is T,
): T[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<T>();
  const limit = Math.min(raw.length, MAX_STORED_ITEMS);
  for (let i = 0; i < limit; i++) {
    const item: unknown = raw[i];
    if (typeof item === "string" && isValid(item)) seen.add(item);
  }
  return Array.from(seen);
}

function sanitizeTimelineIds(raw: unknown): TimelineEraId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<TimelineEraId>();
  const limit = Math.min(raw.length, MAX_STORED_ITEMS);
  for (let i = 0; i < limit; i++) {
    const item: unknown = raw[i];
    if (typeof item !== "string") continue;
    const mapped = Object.hasOwn(LEGACY_ROUTE_TO_TIMELINE_ID, item)
      ? LEGACY_ROUTE_TO_TIMELINE_ID[item]!
      : item;
    if (TIMELINE_ERA_BY_ID.has(mapped as TimelineEraId)) {
      seen.add(mapped as TimelineEraId);
    }
  }
  return Array.from(seen);
}

function ownField(rec: Record<string, unknown>, key: string): unknown {
  return Object.hasOwn(rec, key) ? rec[key] : undefined;
}

export function sanitizeJournalProgress(raw: unknown): RedBookProgress {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return createEmptyJournalProgress();
  const rec = raw as Record<string, unknown>;

  return {
    visitedLocations: sanitizeIdList(
      ownField(rec, "visitedLocations"),
      (v): v is string => LOCATION_BY_ID.has(v),
    ),
    followedRoutes: sanitizeTimelineIds(ownField(rec, "followedRoutes")),
    freeBattleWins: sanitizeIdList(
      ownField(rec, "freeBattleWins"),
      (v): v is string => BATTLE_BY_ID.has(v),
    ),
    shadowBattleWins: sanitizeIdList(
      ownField(rec, "shadowBattleWins"),
      (v): v is string => BATTLE_BY_ID.has(v),
    ),
    gazedPalantiri: sanitizeIdList(
      ownField(rec, "gazedPalantiri"),
      (v): v is PalantirId => PALANTIR_BY_ID.has(v as PalantirId),
    ),
    usedLenses: sanitizeIdList(
      ownField(rec, "usedLenses"),
      (v): v is Exclude<MapLens, "parchment"> => VALID_LENSES.has(v),
    ),
    usedAtmospheres: sanitizeIdList(
      ownField(rec, "usedAtmospheres"),
      (v): v is Exclude<MapAtmosphere, "clear"> => v !== "clear" && ATMOSPHERE_IDS.has(v),
    ),
    triggeredEggs: sanitizeIdList(
      ownField(rec, "triggeredEggs"),
      (v): v is EasterEggId => VALID_EASTER_EGG_IDS.has(v),
    ),
    discoveredCombos: sanitizeIdList(
      ownField(rec, "discoveredCombos"),
      (v): v is MapComboId => MAP_COMBO_IDS.has(v),
    ),
    litBeacons: ownField(rec, "litBeacons") === true,
  };
}

export function loadJournalProgress(): RedBookProgress {
  const parsed = readStorageJson(RED_BOOK_STORAGE_KEY);
  return parsed === undefined ? createEmptyJournalProgress() : sanitizeJournalProgress(parsed);
}

export function saveJournalProgress(progress: RedBookProgress): void {
  writeStorageJson(RED_BOOK_STORAGE_KEY, progress);
}

export function addUniqueId<T extends string>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? (list as T[]) : [...list, value];
}

interface EvaluatedRedBookStamp {
  spec: RedBookStampSpec;
  current: number;
  target: number;
  earned: boolean;
}

export interface RedBookEvaluation {
  stamps: EvaluatedRedBookStamp[];
  earnedCount: number;
  totalCount: number;
  rank: RedBookRankSpec;
  nextRank: RedBookRankSpec | null;
  tallies: {
    realmsVisited: number;
    routesFollowed: number;
    freeWins: number;
    shadowWins: number;
    endingsUnlocked: number;
    riddlesSolved: number;
    palantiriGazed: number;
    eggsDiscovered: number;
    combosDiscovered: number;
  };
}

interface RedBookEvalExtras {
  solvedRiddles: ReadonlySet<RiddlePuzzleId>;
  unlockedEndings: ReadonlySet<string>;
}

function measureStampProgress(
  id: RedBookStampId,
  progress: RedBookProgress,
  extras: RedBookEvalExtras,
): number {
  switch (id) {
    case "last-alliance":
      return progress.followedRoutes.includes("last-alliance") ? 1 : 0;
    case "third-age-wayfarer":
      return progress.visitedLocations.length;
    case "fourth-age-dawn":
      return progress.followedRoutes.includes("kings-peace") ? 1 : 0;
    case "free-captain":
      return progress.freeBattleWins.length;
    case "shadow-commander":
      return progress.shadowBattleWins.length;
    case "war-master": {
      const distinct = new Set([...progress.freeBattleWins, ...progress.shadowBattleWins]);
      return distinct.size;
    }
    case "fate-chronicler":
      return extras.unlockedEndings.size;
    case "riddle-master":
      return extras.solvedRiddles.size;
    case "palantir-seer":
      return progress.gazedPalantiri.length;
    case "beacons-lit":
      return progress.litBeacons ? 1 : 0;
    case "sky-watcher":
      return (progress.usedLenses.length > 0 ? 1 : 0) + (progress.usedAtmospheres.length > 0 ? 1 : 0);
    case "wonder-seeker":
      return progress.triggeredEggs.length;
  }
}

export function evaluateRedBookStamps(
  progress: RedBookProgress,
  extras: RedBookEvalExtras,
): RedBookEvaluation {
  const stamps: EvaluatedRedBookStamp[] = RED_BOOK_STAMPS.map((spec) => {
    const raw = measureStampProgress(spec.id, progress, extras);
    const current = Math.min(spec.target, raw);
    return {
      spec,
      current,
      target: spec.target,
      earned: current >= spec.target,
    };
  });

  const earnedCount = stamps.filter((s) => s.earned).length;
  let rankIdx = 0;
  for (let i = 0; i < RED_BOOK_RANKS.length; i++) {
    if (earnedCount >= RED_BOOK_RANKS[i]!.minStamps) rankIdx = i;
  }

  return {
    stamps,
    earnedCount,
    totalCount: stamps.length,
    rank: RED_BOOK_RANKS[rankIdx]!,
    nextRank: RED_BOOK_RANKS[rankIdx + 1] ?? null,
    tallies: {
      realmsVisited: progress.visitedLocations.length,
      routesFollowed: progress.followedRoutes.length,
      freeWins: progress.freeBattleWins.length,
      shadowWins: progress.shadowBattleWins.length,
      endingsUnlocked: extras.unlockedEndings.size,
      riddlesSolved: extras.solvedRiddles.size,
      palantiriGazed: progress.gazedPalantiri.length,
      eggsDiscovered: progress.triggeredEggs.length,
      combosDiscovered: progress.discoveredCombos.length,
    },
  };
}

export function getNewlyEarnedStamps(
  prev: RedBookEvaluation,
  next: RedBookEvaluation,
): EvaluatedRedBookStamp[] {
  const prevEarned = new Set(prev.stamps.filter((s) => s.earned).map((s) => s.spec.id));
  return next.stamps.filter((s) => s.earned && !prevEarned.has(s.spec.id));
}
