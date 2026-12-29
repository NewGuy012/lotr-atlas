import { AGES_CHRONICLE } from "../data/ages.ts";
import { BATTLES, CHARACTERS, LOCATIONS } from "../data/lore.ts";
import { NUMENOREAN_HEIRLOOMS, ROYAL_LINEAGE } from "../data/numenor.ts";
import { TIMELINE_ERAS } from "../data/timeline.ts";
import type {
  AgeChronicle,
  Battle,
  Character,
  Faction,
  LineageMilestone,
  Location,
  NumenorHeirloom,
  TimelineEraConfig,
} from "../data/types.ts";

interface ScoredEntry<T> {
  item: T;
  score: number;
}

interface ScoredCategory<T> {
  entries: ScoredEntry<T>[];
  bestScore: number;
}

interface CodexSearchResults {
  locations: ScoredCategory<Location>;
  characters: ScoredCategory<Character>;
  battles: ScoredCategory<Battle>;
  timelines: ScoredCategory<TimelineEraConfig>;
  ages: ScoredCategory<AgeChronicle>;
  lineage: ScoredCategory<LineageMilestone>;
  heirlooms: ScoredCategory<NumenorHeirloom>;
  totalCount: number;
  usedFuzzyFallback: boolean;
}

interface IndexedField {
  norm: string;
  words: string[];
}

interface IndexedEntity<T> {
  item: T;
  primary: IndexedField[];
  secondary: IndexedField[];
  primaryJoined: string;
  allJoined: string;
}

const MAX_SEARCH_QUERY_LEN = 120;

/** Fold diacritics, apostrophes, and case so searches like "theoden" or "helms deep" match. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .toLowerCase();
}

/** Returns true when two lowercase strings differ by at most one edit or adjacent swap. */
export function isWithinOneEdit(a: string, b: string): boolean {
  const lenA = a.length;
  const lenB = b.length;
  if (Math.abs(lenA - lenB) > 1) return false;
  if (a === b) return true;

  if (lenA === lenB) {
    let firstDiff = -1;
    let diffs = 0;
    for (let i = 0; i < lenA; i++) {
      if (a[i] !== b[i]) {
        diffs++;
        if (diffs === 1) {
          firstDiff = i;
        } else if (
          diffs === 2 &&
          i === firstDiff + 1 &&
          a[firstDiff] === b[i] &&
          a[i] === b[firstDiff]
        ) {
          return a.slice(i + 1) === b.slice(i + 1);
        } else {
          return false;
        }
      }
    }
    return diffs === 1;
  }

  const shorter = lenA < lenB ? a : b;
  const longer = lenA < lenB ? b : a;
  let i = 0;
  let j = 0;
  let skipped = false;
  while (i < shorter.length && j < longer.length) {
    if (shorter[i] === longer[j]) {
      i++;
      j++;
    } else if (skipped) {
      return false;
    } else {
      skipped = true;
      j++;
    }
  }
  return true;
}

function splitWords(normalized: string): string[] {
  return normalized.split(/[^a-z0-9-]+/).filter(Boolean);
}

function indexFields(
  fields: ReadonlyArray<string | undefined>,
): IndexedField[] {
  const out: IndexedField[] = [];
  for (const raw of fields) {
    if (!raw) continue;
    const norm = normalizeSearchText(raw);
    if (!norm) continue;
    out.push({ norm, words: splitWords(norm) });
  }
  return out;
}

function buildSearchIndex<T>(
  items: readonly T[],
  getPrimary: (item: T) => ReadonlyArray<string | undefined>,
  getSecondary: (item: T) => ReadonlyArray<string | undefined>,
): IndexedEntity<T>[] {
  return items.map((item) => {
    const primary = indexFields(getPrimary(item));
    const secondary = indexFields(getSecondary(item));
    return {
      item,
      primary,
      secondary,
      primaryJoined: primary.map((f) => f.norm).join(" "),
      allJoined: [...primary, ...secondary].map((f) => f.norm).join(" "),
    };
  });
}

const INDEXED_LOCATIONS = buildSearchIndex(
  LOCATIONS,
  (loc) => [loc.name, loc.sindarinName, loc.region],
  (loc) => [
    loc.ruler,
    ...loc.highlights,
    loc.summary,
    loc.thirdAgeSignificance,
    loc.secondAgeOrigin,
    loc.aftermath,
  ],
);

const INDEXED_CHARACTERS = buildSearchIndex(
  CHARACTERS,
  (char) => [char.name, char.title, char.race],
  (char) => [
    char.eraActive,
    char.summary,
    char.thirdAgeRole,
    char.secondAgeOrigin,
    char.aftermath,
  ],
);

const INDEXED_BATTLES = buildSearchIndex(
  BATTLES,
  (b) => [b.name, b.theater],
  (b) => [
    b.date,
    b.outcome,
    b.belligerents.freePeoples,
    b.belligerents.shadow,
    ...b.commanders,
    b.summary,
    b.significance,
    b.aftermath,
  ],
);

const INDEXED_TIMELINES = buildSearchIndex(
  TIMELINE_ERAS,
  (era) => [era.title, era.subtitle, era.travelers],
  (era) => [
    era.span,
    era.roleLabel,
    era.summary,
    ...era.tracks.map((tr) => tr.name),
    ...era.milestones.flatMap((m) => [m.title, m.chapter, m.note]),
  ],
);

const INDEXED_AGES = buildSearchIndex(
  AGES_CHRONICLE,
  (age) => [age.title, age.subtitle, age.eraSpan],
  (age) => [
    age.roleLabel,
    age.summary,
    age.transitionNote,
    ...(age.searchKeywords ?? []),
    ...(age.parties?.flatMap((p) => [p.realm, p.leaders, p.role]) ?? []),
  ],
);

const INDEXED_LINEAGE = buildSearchIndex(
  ROYAL_LINEAGE,
  (node) => [node.name, node.epithet, node.realm, node.dates],
  (node) => [node.summary, node.bridgeNote, ...node.links.map((l) => l.label)],
);

const INDEXED_HEIRLOOMS = buildSearchIndex(
  NUMENOREAN_HEIRLOOMS,
  (item) => [item.name],
  (item) => [item.origin, item.thirdAgeFate],
);

function scoreFieldGroup(
  fields: readonly IndexedField[],
  normQuery: string,
): number {
  let best = 0;
  for (const field of fields) {
    if (field.norm.startsWith(normQuery)) {
      return 5;
    }
    if (field.words.some((word) => word.startsWith(normQuery))) {
      best = Math.max(best, 4);
    } else if (field.norm.includes(normQuery)) {
      best = Math.max(best, 3);
    }
  }
  return best;
}

function scoreExactEntity<T>(
  entity: IndexedEntity<T>,
  normQuery: string,
  queryTokens: readonly string[],
): number {
  const primaryScore = scoreFieldGroup(entity.primary, normQuery);
  if (primaryScore > 0) return primaryScore;

  if (queryTokens.length > 1) {
    if (queryTokens.every((token) => entity.primaryJoined.includes(token)))
      return 2.5;
  }

  if (scoreFieldGroup(entity.secondary, normQuery) > 0) return 1;

  if (queryTokens.length > 1) {
    if (queryTokens.every((token) => entity.allJoined.includes(token)))
      return 1;
  }

  return 0;
}

function scoreFuzzyPrimary(
  primaryFields: readonly IndexedField[],
  normQuery: string,
): number {
  if (normQuery.length < 5) return 0;
  for (const field of primaryFields) {
    for (const word of field.words) {
      if (word.length >= 4 && isWithinOneEdit(normQuery, word)) {
        return 2;
      }
    }
  }
  return 0;
}

function filterAndScore<T>(
  indexed: readonly IndexedEntity<T>[],
  normQuery: string,
  queryTokens: readonly string[],
  fuzzy: boolean,
): ScoredCategory<T> {
  if (!normQuery) {
    return {
      entries: indexed.map((entry) => ({ item: entry.item, score: 0 })),
      bestScore: 0,
    };
  }

  const entries: ScoredEntry<T>[] = [];
  let bestScore = 0;
  for (const entity of indexed) {
    const score = fuzzy
      ? scoreFuzzyPrimary(entity.primary, normQuery)
      : scoreExactEntity(entity, normQuery, queryTokens);
    if (score > 0) {
      entries.push({ item: entity.item, score });
      if (score > bestScore) bestScore = score;
    }
  }

  entries.sort((a, b) => b.score - a.score);
  return { entries, bestScore };
}

/** Search across all codex categories with relevance ranking, diacritic folding, and typo fallback. */
export function searchCodexEntries(
  rawQuery: string,
  factionFilter: Faction | "all" = "all",
): CodexSearchResults {
  const normQuery = normalizeSearchText(
    rawQuery.trim().slice(0, MAX_SEARCH_QUERY_LEN).trim(),
  );
  const queryTokens = normQuery ? normQuery.split(/\s+/).filter(Boolean) : [];

  const scopedLocations =
    factionFilter === "all"
      ? INDEXED_LOCATIONS
      : INDEXED_LOCATIONS.filter((e) => e.item.faction === factionFilter);
  const scopedCharacters =
    factionFilter === "all"
      ? INDEXED_CHARACTERS
      : INDEXED_CHARACTERS.filter((e) => e.item.faction === factionFilter);

  const runPass = (fuzzy: boolean) => {
    const locations = filterAndScore(
      scopedLocations,
      normQuery,
      queryTokens,
      fuzzy,
    );
    const characters = filterAndScore(
      scopedCharacters,
      normQuery,
      queryTokens,
      fuzzy,
    );
    const battles = filterAndScore(
      INDEXED_BATTLES,
      normQuery,
      queryTokens,
      fuzzy,
    );
    const timelines = filterAndScore(
      INDEXED_TIMELINES,
      normQuery,
      queryTokens,
      fuzzy,
    );
    const ages = filterAndScore(INDEXED_AGES, normQuery, queryTokens, fuzzy);
    const lineage = filterAndScore(
      INDEXED_LINEAGE,
      normQuery,
      queryTokens,
      fuzzy,
    );
    const heirlooms = filterAndScore(
      INDEXED_HEIRLOOMS,
      normQuery,
      queryTokens,
      fuzzy,
    );
    const totalCount =
      locations.entries.length +
      characters.entries.length +
      battles.entries.length +
      timelines.entries.length +
      ages.entries.length +
      lineage.entries.length +
      heirlooms.entries.length;
    return {
      locations,
      characters,
      battles,
      timelines,
      ages,
      lineage,
      heirlooms,
      totalCount,
    };
  };

  const exact = runPass(false);
  if (
    !normQuery ||
    exact.totalCount > 0 ||
    queryTokens.length !== 1 ||
    normQuery.length < 5
  ) {
    return { ...exact, usedFuzzyFallback: false };
  }

  const fuzzy = runPass(true);
  return { ...fuzzy, usedFuzzyFallback: fuzzy.totalCount > 0 };
}
