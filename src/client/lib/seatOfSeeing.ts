import { LOCATION_BY_ID } from "../data/lore.ts";
import { AMON_HEN_COORDS, SEAT_OF_SEEING_SECTORS } from "../data/mapWonders.ts";
import type { Point, SeatOfSeeingSector } from "../data/types.ts";
import { clamp } from "./camera.ts";

export interface SeatOfSeeingResult {
  bearingDeg: number;
  sector: SeatOfSeeingSector;
  conePoints: string;
  isLookingAtBaradDur: boolean;
}

export type SeatTrayState = Pick<SeatOfSeeingResult, "sector" | "isLookingAtBaradDur">;

export const DEFAULT_SEAT_TARGET: Point = LOCATION_BY_ID.get("minas-tirith")!.coords;
const BARAD_DUR_POINT: Point = LOCATION_BY_ID.get("barad-dur")!.coords;
const BARAD_DUR_BEARING_DEG = (() => {
  const dx = BARAD_DUR_POINT.x - AMON_HEN_COORDS.x;
  const dy = BARAD_DUR_POINT.y - AMON_HEN_COORDS.y;
  return (((Math.atan2(dx, -dy) * 180) / Math.PI) + 360) % 360;
})();

function angularDiffDeg(a: number, b: number): number {
  const diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
}

/** Evaluates Amon Hen's 360° horizon sightline wedge, active octant vision, and Barad-dûr peril. */
export function evaluateSeatOfSeeing(target: Point, isRingMode = false): SeatOfSeeingResult {
  const dx = target.x - AMON_HEN_COORDS.x;
  const dy = target.y - AMON_HEN_COORDS.y;
  const dist = Math.hypot(dx, dy);
  const bearingDeg =
    dist < 1e-3 ? 90 : (((Math.atan2(dx, -dy) * 180) / Math.PI) + 360) % 360;

  const octantIndex = Math.round(bearingDeg / 45) % 8;
  const sector = SEAT_OF_SEEING_SECTORS[octantIndex] ?? SEAT_OF_SEEING_SECTORS[0]!;

  const rad = (bearingDeg * Math.PI) / 180;
  const ux = Math.sin(rad);
  const uy = -Math.cos(rad);
  const px = -uy;
  const py = ux;

  const beamLen = clamp(Math.max(dist, 240), 240, 680);
  const spread = beamLen * 0.28;
  const tipX = AMON_HEN_COORDS.x + ux * beamLen;
  const tipY = AMON_HEN_COORDS.y + uy * beamLen;

  const conePoints = `${AMON_HEN_COORDS.x},${AMON_HEN_COORDS.y} ${(tipX + px * spread).toFixed(1)},${(tipY + py * spread).toFixed(1)} ${(tipX - px * spread).toFixed(1)},${(tipY - py * spread).toFixed(1)}`;

  const isLookingAtBaradDur =
    angularDiffDeg(bearingDeg, BARAD_DUR_BEARING_DEG) <= (isRingMode ? 26 : 16) &&
    dist >= 85;

  return {
    bearingDeg,
    sector,
    conePoints,
    isLookingAtBaradDur,
  };
}
