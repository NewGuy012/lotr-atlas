import { PALANTIR_BY_ID, PALANTIRI } from "../data/palantiri.ts";
import type { PalantirId } from "../data/types.ts";

export interface PalantirVisionResult {
  text: string;
  isEyeEncounter: boolean;
  step: number;
  totalSteps: number;
}

/** Resolves a crystal vision; wearing the One Ring or over-peering a perilous stone reveals the Eye. */
export function getPalantirVision(
  stoneId: PalantirId,
  visionIndex: number,
  isRingMode: boolean,
): PalantirVisionResult {
  const stone = PALANTIR_BY_ID.get(stoneId) ?? PALANTIRI[0]!;
  const totalSteps = stone.perilous
    ? stone.visions.length + 1
    : stone.visions.length;
  const normalized = ((visionIndex % totalSteps) + totalSteps) % totalSteps;

  if (isRingMode || (stone.perilous && normalized >= stone.visions.length)) {
    const ringWarning = isRingMode
      ? "The golden band upon your finger flares inside the crystal! Through swirling smoke, the Lidless Eye of Barad-dûr snaps straight onto your gaze—'I see you!'—burning across every stone in Middle-earth."
      : "The grey mist cracks open in sudden flame! You peer too deep into a stone bound to Barad-dûr, and the Lidless Eye—rimmed with molten fire—wrenches your thoughts toward the Dark Tower!";
    return {
      text: ringWarning,
      isEyeEncounter: true,
      step: normalized + 1,
      totalSteps,
    };
  }

  return {
    text: stone.visions[normalized] ?? stone.visions[0]!,
    isEyeEncounter: false,
    step: normalized + 1,
    totalSteps,
  };
}
