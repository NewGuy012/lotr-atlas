import {
  EASTER_EGG_COORDS,
  MAP_HEIGHT,
  MAP_WIDTH,
  NAZGUL_POINTS,
} from "../data/geography.ts";
import { LOCATION_BY_ID } from "../data/lore.ts";
import type { Point } from "../data/types.ts";
import { clamp, headingFromVec } from "./camera.ts";

export const DEFAULT_RING_TARGET: Point =
  LOCATION_BY_ID.get("hobbiton")!.coords;

export interface NazgulPursuitUnit {
  id: string;
  label: string;
  x: number;
  y: number;
  headingDeg: number;
  distToTarget: number;
  proximity: number;
}

interface WraithThreatSummary {
  minDist: number;
  closeCount: number;
  isClose: boolean;
}

const BASE_ORBIT_OFFSET_RAD = Math.atan2(
  350 - DEFAULT_RING_TARGET.y,
  468 - DEFAULT_RING_TARGET.x,
);
const ORBIT_ANGULAR_SPEED = 0.42;
const PROXIMITY_HORIZON = 340;

interface RingSanctuary {
  id: "old-forest" | "rivendell" | "lothlorien";
  name: string;
  coords: Point;
  radius: number;
}

export const RING_SANCTUARIES: readonly RingSanctuary[] = [
  {
    id: "old-forest",
    name: "Tom Bombadil's Glade",
    coords: EASTER_EGG_COORDS.bombadilWillow,
    radius: 34,
  },
  {
    id: "rivendell",
    name: "Imladris (Vilya)",
    coords: LOCATION_BY_ID.get("rivendell")!.coords,
    radius: 42,
  },
  {
    id: "lothlorien",
    name: "Lothlórien (Nenya)",
    coords: LOCATION_BY_ID.get("lothlorien")!.coords,
    radius: 44,
  },
];

export function getCursorSanctuary(target: Point): RingSanctuary | null {
  for (const s of RING_SANCTUARIES) {
    if (Math.hypot(target.x - s.coords.x, target.y - s.coords.y) <= s.radius) {
      return s;
    }
  }
  return null;
}

function pushOutsideSanctuaries(x: number, y: number): Point {
  let outX = x;
  let outY = y;
  for (const s of RING_SANCTUARIES) {
    const dx = outX - s.coords.x;
    const dy = outY - s.coords.y;
    const dist = Math.hypot(dx, dy);
    if (dist < s.radius) {
      const ux = dist > 1e-3 ? dx / dist : 1;
      const uy = dist > 1e-3 ? dy / dist : 0;
      outX = s.coords.x + ux * s.radius;
      outY = s.coords.y + uy * s.radius;
    }
  }
  return { x: outX, y: outY };
}

export function createInitialNazgulPursuit(
  target: Point = DEFAULT_RING_TARGET,
): NazgulPursuitUnit[] {
  return NAZGUL_POINTS.map((wraith) => {
    const dx = target.x - wraith.x;
    const dy = target.y - wraith.y;
    const dist = Math.hypot(dx, dy);
    return {
      id: wraith.id,
      label: wraith.label,
      x: wraith.x,
      y: wraith.y,
      headingDeg: headingFromVec(dx, dy, 0),
      distToTarget: dist,
      proximity: clamp(1 - dist / PROXIMITY_HORIZON, 0, 1),
    };
  });
}

/** Advances Nazgûl markers one frame toward the Ring-bearer into an encircling ring. */
export function stepNazgulPursuit(
  units: readonly NazgulPursuitUnit[],
  target: Point,
  dt: number,
  elapsedSec: number,
  pinScale = 1,
): NazgulPursuitUnit[] {
  const safeDt = Number.isFinite(dt) ? clamp(dt, 0, 0.1) : 0;
  const safeElapsed = Number.isFinite(elapsedSec) ? elapsedSec : 0;
  const safePinScale = Number.isFinite(pinScale) ? pinScale : 1;
  const radiusScale = clamp(safePinScale, 0.55, 1.25);
  const encircleRadius = Math.max(14, 26 - safeElapsed * 1.1) * radiusScale;
  const blendBand = 44 * radiusScale;
  const count = Math.max(1, units.length);

  return units.map((unit, idx) => {
    const tdx = target.x - unit.x;
    const tdy = target.y - unit.y;
    const distToTarget = Math.hypot(tdx, tdy);

    const slotAngle =
      BASE_ORBIT_OFFSET_RAD +
      (idx / count) * Math.PI * 2 +
      safeElapsed * ORBIT_ANGULAR_SPEED;
    const slotX = target.x + Math.cos(slotAngle) * encircleRadius;
    const slotY = target.y + Math.sin(slotAngle) * encircleRadius;

    const orbitBlend = clamp(
      1 - (distToTarget - encircleRadius) / blendBand,
      0,
      1,
    );
    const aimX = target.x + (slotX - target.x) * orbitBlend;
    const aimY = target.y + (slotY - target.y) * orbitBlend;

    const adx = aimX - unit.x;
    const ady = aimY - unit.y;
    const aimDist = Math.hypot(adx, ady);

    const speed = 22 + aimDist * 0.18;
    const moveDist = aimDist > 1e-4 ? Math.min(aimDist, speed * safeDt) : 0;
    const rawX = aimDist > 1e-4 ? unit.x + (adx / aimDist) * moveDist : unit.x;
    const rawY = aimDist > 1e-4 ? unit.y + (ady / aimDist) * moveDist : unit.y;
    const repelled = pushOutsideSanctuaries(rawX, rawY);
    const nx = clamp(repelled.x, 40, MAP_WIDTH - 40);
    const ny = clamp(repelled.y, 40, MAP_HEIGHT - 40);

    const nextTdx = target.x - nx;
    const nextTdy = target.y - ny;
    const nextDist = Math.hypot(nextTdx, nextTdy);

    const travelLen = aimDist > 1e-4 ? aimDist : 1;
    const targetLen = nextDist > 1e-4 ? nextDist : 1;
    const inwardBlend = clamp(
      1 - (nextDist - encircleRadius) / (26 * radiusScale),
      0,
      1,
    );
    const lx =
      (adx / travelLen) * (1 - inwardBlend) +
      (nextTdx / targetLen) * inwardBlend;
    const ly =
      (ady / travelLen) * (1 - inwardBlend) +
      (nextTdy / targetLen) * inwardBlend;

    return {
      id: unit.id,
      label: unit.label,
      x: nx,
      y: ny,
      headingDeg: headingFromVec(lx, ly, unit.headingDeg),
      distToTarget: nextDist,
      proximity: clamp(1 - nextDist / PROXIMITY_HORIZON, 0, 1),
    };
  });
}

export function getWraithThreatSummary(
  units: readonly NazgulPursuitUnit[],
  pinScale = 1,
): WraithThreatSummary {
  const scale = clamp(pinScale, 0.55, 1.25);
  const closeThreshold = 72 * scale;
  const nearThreshold = 58 * scale;
  let minDist = Infinity;
  let closeCount = 0;

  for (const unit of units) {
    if (unit.distToTarget < minDist) minDist = unit.distToTarget;
    if (unit.distToTarget <= closeThreshold) closeCount += 1;
  }

  return {
    minDist,
    closeCount,
    isClose: minDist <= nearThreshold || closeCount >= 2,
  };
}

/** Pushes nearby pursuing Nazgûl back radially (e.g. Bruinen Flood or Horn of Gondor combo). */
export function applyWraithKnockback(
  units: readonly NazgulPursuitUnit[],
  origin: Point,
  radius: number,
  impulse: number,
  target: Point = DEFAULT_RING_TARGET,
): { units: NazgulPursuitUnit[]; knockedCount: number } {
  let knockedCount = 0;
  const updated = units.map((unit) => {
    const dx = unit.x - origin.x;
    const dy = unit.y - origin.y;
    const dist = Math.hypot(dx, dy);
    if (dist > radius) return unit;
    knockedCount += 1;
    const ux = dist > 1e-3 ? dx / dist : 1;
    const uy = dist > 1e-3 ? dy / dist : 0;
    const rawX = clamp(unit.x + ux * impulse, 40, MAP_WIDTH - 40);
    const rawY = clamp(unit.y + uy * impulse, 40, MAP_HEIGHT - 40);
    const repelled = pushOutsideSanctuaries(rawX, rawY);
    const nx = clamp(repelled.x, 40, MAP_WIDTH - 40);
    const ny = clamp(repelled.y, 40, MAP_HEIGHT - 40);
    const nextDist = Math.hypot(target.x - nx, target.y - ny);
    return {
      ...unit,
      x: nx,
      y: ny,
      headingDeg: headingFromVec(ux, uy, unit.headingDeg),
      distToTarget: nextDist,
      proximity: clamp(1 - nextDist / PROXIMITY_HORIZON, 0, 1),
    };
  });
  return { units: updated, knockedCount };
}
