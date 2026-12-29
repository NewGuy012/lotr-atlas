import { BATTLE_BY_ID, CHARACTER_BY_ID, LOCATION_BY_ID } from "../data/lore.ts";
import type { Selection } from "../data/types.ts";

/** Strict URL hash validator preventing invalid/injected selection IDs. */
export function parseHashSelection(hash: string): Selection {
  const clean = hash.replace(/^#/, "");
  if (clean.length === 0 || clean.length > 64) return null;
  const parts = clean.split("/");
  if (parts.length !== 2) return null;
  const [kind, id] = parts;
  if (!id) return null;
  if (kind === "location" && LOCATION_BY_ID.has(id)) return { kind, id };
  if (kind === "character" && CHARACTER_BY_ID.has(id)) return { kind, id };
  if (kind === "battle" && BATTLE_BY_ID.has(id)) return { kind, id };
  return null;
}
