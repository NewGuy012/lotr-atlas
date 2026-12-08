import { PHIAL_CREATURES, PHIAL_SHRINES } from "../data/mapWonders.ts";
import type { PhialCreatureSpec, PhialShrineSpec, Point } from "../data/types.ts";
import { clamp } from "./camera.ts";

export const PHIAL_DEFAULT_TARGET: Point = { x: 842, y: 446 };
export const PHIAL_LANTERN_RADIUS = 112;

export interface PhialCreatureUnit {
  id: string;
  name: string;
  kind: PhialCreatureSpec["kind"];
  home: Point;
  x: number;
  y: number;
  headingDeg: number;
  fleeIntensity: number;
}

function headingFromVec(dx: number, dy: number, fallback = 0): number {
  if (Math.hypot(dx, dy) <= 1e-4) return fallback;
  return (Math.atan2(dx, -dy) * 180) / Math.PI;
}

export function createInitialPhialCreatures(): PhialCreatureUnit[] {
  return PHIAL_CREATURES.map((spec) => ({
    id: spec.id,
    name: spec.name,
    kind: spec.kind,
    home: spec.home,
    x: spec.home.x,
    y: spec.home.y,
    headingDeg: 0,
    fleeIntensity: 0,
  }));
}

/** Pushes Shadow creatures away from the Phial's starlight and lets them creep back in darkness. */
export function stepPhialCreatures(
  units: readonly PhialCreatureUnit[],
  lanternTarget: Point,
  dt: number,
  lanternRadius = PHIAL_LANTERN_RADIUS,
): PhialCreatureUnit[] {
  const safeDt = clamp(dt, 0, 0.1);
  const scatterRange = lanternRadius * 1.42;

  return units.map((unit) => {
    const dx = unit.x - lanternTarget.x;
    const dy = unit.y - lanternTarget.y;
    const dist = Math.hypot(dx, dy);

    if (dist < scatterRange) {
      const safeDist = Math.max(1, dist);
      const ux = dist > 1e-3 ? dx / safeDist : 1;
      const uy = dist > 1e-3 ? dy / safeDist : 0;
      const strength = clamp(1 - dist / scatterRange, 0.08, 1);
      const fleeSpeed = 120 + strength * 190;
      const step = fleeSpeed * safeDt;
      const nx = clamp(unit.x + ux * step, 40, 1560);
      const ny = clamp(unit.y + uy * step, 40, 1060);
      return {
        ...unit,
        x: nx,
        y: ny,
        headingDeg: headingFromVec(ux, uy, unit.headingDeg),
        fleeIntensity: strength,
      };
    }

    // Drift gently back toward home lair when the starlight has moved away.
    const hdx = unit.home.x - unit.x;
    const hdy = unit.home.y - unit.y;
    const homeDist = Math.hypot(hdx, hdy);
    if (homeDist <= 0.5) {
      return unit.fleeIntensity === 0 ? unit : { ...unit, fleeIntensity: 0 };
    }

    const returnStep = Math.min(homeDist, 26 * safeDt);
    const nx = unit.x + (hdx / homeDist) * returnStep;
    const ny = unit.y + (hdy / homeDist) * returnStep;
    // Do not walk back straight into the lantern edge.
    if (Math.hypot(nx - lanternTarget.x, ny - lanternTarget.y) < scatterRange * 0.96) {
      return { ...unit, fleeIntensity: Math.max(0, unit.fleeIntensity - safeDt * 1.8) };
    }

    return {
      ...unit,
      x: nx,
      y: ny,
      headingDeg: headingFromVec(hdx, hdy, unit.headingDeg),
      fleeIntensity: Math.max(0, unit.fleeIntensity - safeDt * 2.2),
    };
  });
}

/** Returns starlight shrines currently revealed inside the Phial lantern beam. */
export function getIlluminatedShrines(
  lanternTarget: Point,
  lanternRadius = PHIAL_LANTERN_RADIUS,
): PhialShrineSpec[] {
  return PHIAL_SHRINES.filter(
    (shrine) => Math.hypot(shrine.coords.x - lanternTarget.x, shrine.coords.y - lanternTarget.y) <= lanternRadius * 0.92,
  );
}
