import { ATMOSPHERE_IDS } from "../data/atmosphere.ts";
import { RED_BOOK_RANKS, RED_BOOK_STAMPS, type RedBookRankSpec, type RedBookStampSpec } from "../data/journal.ts";
import { BATTLE_BY_ID, LOCATION_BY_ID, ROUTE_BY_ID } from "../data/lore.ts";
import { PALANTIR_BY_ID } from "../data/palantiri.ts";
import type {
  EasterEggId,
  MapAtmosphere,
  MapLens,
  PalantirId,
  RedBookProgress,
  RedBookStampId,
  RiddlePuzzleId,
} from "../data/types.ts";

export const RED_BOOK_STORAGE_KEY = "lotr-atlas-red-book-v1";

const VALID_LENSES = new Set<string>(["moon", "ring"]);
const VALID_EASTER_EGG_IDS = new Set<string>([
  "ship",
  "volcano",
  "compass",
  "smoke",
  "eagles",
  "morgul",
  "leaves",
  "flood",
  "dragon",
]);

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
    litBeacons: false,
  };
}

function sanitizeIdList<T extends string>(
  raw: unknown,
  isValid: (value: string) => value is T,
): T[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<T>();
  for (const item of raw) {
    if (typeof item === "string" && isValid(item)) {
      seen.add(item);
    }
  }
  return Array.from(seen);
}

export function sanitizeJournalProgress(raw: unknown): RedBookProgress {
  if (!raw || typeof raw !== "object") return createEmptyJournalProgress();
  const rec = raw as Record<string, unknown>;

  return {
    visitedLocations: sanitizeIdList(
      rec.visitedLocations,
      (v): v is string => LOCATION_BY_ID.has(v),
    ),
    followedRoutes: sanitizeIdList(
      rec.followedRoutes,
      (v): v is string => ROUTE_BY_ID.has(v),
    ),
    freeBattleWins: sanitizeIdList(
      rec.freeBattleWins,
      (v): v is string => BATTLE_BY_ID.has(v),
    ),
    shadowBattleWins: sanitizeIdList(
      rec.shadowBattleWins,
      (v): v is string => BATTLE_BY_ID.has(v),
    ),
    gazedPalantiri: sanitizeIdList(
      rec.gazedPalantiri,
      (v): v is PalantirId => PALANTIR_BY_ID.has(v as PalantirId),
    ),
    usedLenses: sanitizeIdList(
      rec.usedLenses,
      (v): v is Exclude<MapLens, "parchment"> => VALID_LENSES.has(v),
    ),
    usedAtmospheres: sanitizeIdList(
      rec.usedAtmospheres,
      (v): v is Exclude<MapAtmosphere, "clear"> => v !== "clear" && ATMOSPHERE_IDS.has(v),
    ),
    triggeredEggs: sanitizeIdList(
      rec.triggeredEggs,
      (v): v is EasterEggId => VALID_EASTER_EGG_IDS.has(v),
    ),
    litBeacons: rec.litBeacons === true,
  };
}

export function loadJournalProgress(): RedBookProgress {
  if (typeof window === "undefined") return createEmptyJournalProgress();
  try {
    const raw = window.localStorage.getItem(RED_BOOK_STORAGE_KEY);
    if (!raw) return createEmptyJournalProgress();
    return sanitizeJournalProgress(JSON.parse(raw));
  } catch {
    return createEmptyJournalProgress();
  }
}

export function saveJournalProgress(progress: RedBookProgress): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(RED_BOOK_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}

export function addUniqueId<T extends string>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? (list as T[]) : [...list, value];
}

export interface EvaluatedRedBookStamp {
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
  };
}

export interface RedBookEvalExtras {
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
      return progress.followedRoutes.includes("route-last-alliance") ? 1 : 0;
    case "third-age-wayfarer":
      return progress.visitedLocations.length;
    case "fourth-age-dawn":
      return progress.followedRoutes.includes("route-kings-peace") ? 1 : 0;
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
