import { AGES_CHRONICLE } from "../data/ages.ts";
import { BATTLES, CHARACTERS, LOCATIONS, ROUTES } from "../data/lore.ts";
import type { AgeChronicle, Battle, Character, Faction, JourneyRoute, Location } from "../data/types.ts";

export interface ScoredEntry<T> {
  item: T;
  score: number;
}

export interface ScoredCategory<T> {
  entries: ScoredEntry<T>[];
  bestScore: number;
}

export interface CodexSearchResults {
  locations: ScoredCategory<Location>;
  characters: ScoredCategory<Character>;
  battles: ScoredCategory<Battle>;
  routes: ScoredCategory<JourneyRoute>;
  ages: ScoredCategory<AgeChronicle>;
  totalCount: number;
  usedFuzzyFallback: boolean;
}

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

function scoreFieldGroup(fields: ReadonlyArray<string | undefined>, normQuery: string): number {
  let best = 0;
  for (const raw of fields) {
    if (!raw) continue;
    const norm = normalizeSearchText(raw);
    if (!norm) continue;
    if (norm.startsWith(normQuery)) {
      return 5;
    }
    const words = splitWords(norm);
    if (words.some((word) => word.startsWith(normQuery))) {
      best = Math.max(best, 4);
    } else if (norm.includes(normQuery)) {
      best = Math.max(best, 3);
    }
  }
  return best;
}

function scoreAllTokensMatch(
  primaryJoined: string,
  allJoined: string,
  tokens: readonly string[],
): number {
  if (tokens.length <= 1) return 0;
  if (tokens.every((token) => primaryJoined.includes(token))) return 2.5;
  if (tokens.every((token) => allJoined.includes(token))) return 1;
  return 0;
}

function scoreExactEntity(
  primaryFields: ReadonlyArray<string | undefined>,
  secondaryFields: ReadonlyArray<string | undefined>,
  normQuery: string,
  queryTokens: readonly string[],
): number {
  const primaryScore = scoreFieldGroup(primaryFields, normQuery);
  if (primaryScore > 0) return primaryScore;

  const secondaryScore = scoreFieldGroup(secondaryFields, normQuery);
  if (secondaryScore > 0) return 1;

  if (queryTokens.length > 1) {
    const primaryJoined = normalizeSearchText(primaryFields.filter(Boolean).join(" "));
    const allJoined = normalizeSearchText(
      [...primaryFields, ...secondaryFields].filter(Boolean).join(" "),
    );
    return scoreAllTokensMatch(primaryJoined, allJoined, queryTokens);
  }

  return 0;
}

function scoreFuzzyPrimary(
  primaryFields: ReadonlyArray<string | undefined>,
  normQuery: string,
): number {
  if (normQuery.length < 5) return 0;
  for (const raw of primaryFields) {
    if (!raw) continue;
    const words = splitWords(normalizeSearchText(raw));
    for (const word of words) {
      if (word.length >= 4 && isWithinOneEdit(normQuery, word)) {
        return 2;
      }
    }
  }
  return 0;
}

function filterAndScore<T>(
  items: readonly T[],
  getPrimary: (item: T) => ReadonlyArray<string | undefined>,
  getSecondary: (item: T) => ReadonlyArray<string | undefined>,
  normQuery: string,
  queryTokens: readonly string[],
  fuzzy: boolean,
): ScoredCategory<T> {
  if (!normQuery) {
    return {
      entries: items.map((item) => ({ item, score: 0 })),
      bestScore: 0,
    };
  }

  const entries: ScoredEntry<T>[] = [];
  let bestScore = 0;
  for (const item of items) {
    const primary = getPrimary(item);
    const score = fuzzy
      ? scoreFuzzyPrimary(primary, normQuery)
      : scoreExactEntity(primary, getSecondary(item), normQuery, queryTokens);
    if (score > 0) {
      entries.push({ item, score });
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
  const normQuery = normalizeSearchText(rawQuery.trim());
  const queryTokens = normQuery ? normQuery.split(/\s+/).filter(Boolean) : [];

  const scopedLocations =
    factionFilter === "all" ? LOCATIONS : LOCATIONS.filter((l) => l.faction === factionFilter);
  const scopedCharacters =
    factionFilter === "all" ? CHARACTERS : CHARACTERS.filter((c) => c.faction === factionFilter);

  const locPrimary = (loc: Location) => [loc.name, loc.sindarinName, loc.region];
  const locSecondary = (loc: Location) => [
    loc.ruler,
    ...loc.highlights,
    loc.summary,
    loc.thirdAgeSignificance,
    loc.secondAgeOrigin,
    loc.aftermath,
  ];

  const charPrimary = (char: Character) => [char.name, char.title, char.race];
  const charSecondary = (char: Character) => [
    char.eraActive,
    char.summary,
    char.thirdAgeRole,
    char.secondAgeOrigin,
    char.aftermath,
  ];

  const battlePrimary = (b: Battle) => [b.name, b.theater];
  const battleSecondary = (b: Battle) => [
    b.date,
    b.outcome,
    b.belligerents.freePeoples,
    b.belligerents.shadow,
    ...b.commanders,
    b.summary,
    b.significance,
    b.aftermath,
  ];

  const routePrimary = (r: JourneyRoute) => [r.name, r.travelers];
  const routeSecondary = (r: JourneyRoute) => [
    r.era,
    r.summary,
    ...r.stops.flatMap((s) => [s.title, s.note]),
  ];

  const agePrimary = (age: AgeChronicle) => [age.title, age.subtitle, age.eraSpan];
  const ageSecondary = (age: AgeChronicle) => [
    age.roleLabel,
    age.summary,
    age.transitionNote,
    ...(age.parties?.flatMap((p) => [p.realm, p.leaders, p.role]) ?? []),
  ];

  const runPass = (fuzzy: boolean) => {
    const locations = filterAndScore(
      scopedLocations,
      locPrimary,
      locSecondary,
      normQuery,
      queryTokens,
      fuzzy,
    );
    const characters = filterAndScore(
      scopedCharacters,
      charPrimary,
      charSecondary,
      normQuery,
      queryTokens,
      fuzzy,
    );
    const battles = filterAndScore(
      BATTLES,
      battlePrimary,
      battleSecondary,
      normQuery,
      queryTokens,
      fuzzy,
    );
    const routes = filterAndScore(
      ROUTES,
      routePrimary,
      routeSecondary,
      normQuery,
      queryTokens,
      fuzzy,
    );
    const ages = filterAndScore(
      AGES_CHRONICLE,
      agePrimary,
      ageSecondary,
      normQuery,
      queryTokens,
      fuzzy,
    );
    const totalCount =
      locations.entries.length +
      characters.entries.length +
      battles.entries.length +
      routes.entries.length +
      ages.entries.length;
    return { locations, characters, battles, routes, ages, totalCount };
  };

  const exact = runPass(false);
  if (!normQuery || exact.totalCount > 0 || queryTokens.length !== 1 || normQuery.length < 5) {
    return { ...exact, usedFuzzyFallback: false };
  }

  const fuzzy = runPass(true);
  return { ...fuzzy, usedFuzzyFallback: fuzzy.totalCount > 0 };
}
