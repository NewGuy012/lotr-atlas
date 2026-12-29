import { SEARCH_MEME_RULES, type SearchMemeMatch } from "../data/mapCombos.ts";
import { normalizeSearchText } from "./codexSearch.ts";

export type { SearchMemeMatch };

/** Matches classic Tolkien lore phrases & fan memes typed in the search field. */
export function matchSearchMeme(rawQuery: string): SearchMemeMatch | null {
  const norm = normalizeSearchText(rawQuery.trim().slice(0, 120));
  if (norm.length < 4) return null;
  for (const rule of SEARCH_MEME_RULES) {
    if (
      rule.patterns.some((p) =>
        typeof p === "string" ? norm.includes(p) : p.test(norm),
      )
    ) {
      return rule.match;
    }
  }
  return null;
}
