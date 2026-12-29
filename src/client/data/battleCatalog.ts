/** Lightweight battle metadata manifest kept outside the lazy battle engine/scenario chunk. */
export const BATTLE_OBJECTIVE_LABELS: ReadonlyMap<string, string> = new Map([
  ["battle-gwathlo", "Tharbad Bridge"],
  ["battle-last-alliance", "Udûn Gate"],
  ["battle-azanulbizar", "Moria East Gate"],
  ["battle-five-armies", "Erebor Watch"],
  ["skirmish-weathertop", "Hold Dell"],
  ["battle-khazad-dum", "Hold Bridge"],
  ["breaking-fellowship", "Anduin Boats"],
  ["battle-helms-deep", "Deeping Wall"],
  ["destruction-isengard", "Ring of Isengard"],
  ["fall-osgiliath", "West Bank"],
  ["battle-pelennor", "Great Gate"],
  ["battle-morannon", "Mount Doom Clock"],
]);

export function hasPlayableBattleScenario(battleId: string): boolean {
  return BATTLE_OBJECTIVE_LABELS.has(battleId);
}
