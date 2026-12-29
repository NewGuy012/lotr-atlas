import { MAP_HEIGHT, MAP_WIDTH } from "../data/geography.ts";
import { LOCATION_BY_ID } from "../data/lore.ts";
import { PHIAL_CREATURES, PHIAL_SHRINES } from "../data/mapWonders.ts";
import type {
  PhialCreatureSpec,
  PhialShrineSpec,
  Point,
} from "../data/types.ts";
import { clamp, headingFromVec } from "./camera.ts";

export const PHIAL_DEFAULT_TARGET: Point =
  LOCATION_BY_ID.get("lothlorien")!.coords;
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
  units: PhialCreatureUnit[],
  lanternTarget: Point,
  dt: number,
  lanternRadius = PHIAL_LANTERN_RADIUS,
): PhialCreatureUnit[] {
  const safeDt = Number.isFinite(dt) ? clamp(dt, 0, 0.1) : 0;
  const scatterRange = lanternRadius * 1.42;

  let changed = false;
  const nextUnits = units.map((unit) => {
    const dx = unit.x - lanternTarget.x;
    const dy = unit.y - lanternTarget.y;
    const dist = Math.hypot(dx, dy);

    if (dist < scatterRange) {
      changed = true;
      const ux = dist > 1e-3 ? dx / dist : 1;
      const uy = dist > 1e-3 ? dy / dist : 0;
      const strength = clamp(1 - dist / scatterRange, 0.08, 1);
      const fleeSpeed = 120 + strength * 190;
      const step = fleeSpeed * safeDt;
      const nx = clamp(unit.x + ux * step, 40, MAP_WIDTH - 40);
      const ny = clamp(unit.y + uy * step, 40, MAP_HEIGHT - 40);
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
      if (unit.fleeIntensity === 0) return unit;
      changed = true;
      return { ...unit, fleeIntensity: 0 };
    }

    changed = true;
    const returnStep = Math.min(homeDist, 26 * safeDt);
    const nx = unit.x + (hdx / homeDist) * returnStep;
    const ny = unit.y + (hdy / homeDist) * returnStep;
    // Do not walk back straight into the lantern edge.
    if (
      Math.hypot(nx - lanternTarget.x, ny - lanternTarget.y) <
      scatterRange * 0.96
    ) {
      return unit.fleeIntensity === 0
        ? unit
        : {
            ...unit,
            fleeIntensity: Math.max(0, unit.fleeIntensity - safeDt * 1.8),
          };
    }

    return {
      ...unit,
      x: nx,
      y: ny,
      headingDeg: headingFromVec(hdx, hdy, unit.headingDeg),
      fleeIntensity: Math.max(0, unit.fleeIntensity - safeDt * 2.2),
    };
  });
  return changed ? nextUnits : units;
}

/** Returns starlight shrines currently revealed inside the Phial lantern beam. */
export function getIlluminatedShrines(
  lanternTarget: Point,
  lanternRadius = PHIAL_LANTERN_RADIUS,
): PhialShrineSpec[] {
  return PHIAL_SHRINES.filter(
    (shrine) =>
      Math.hypot(
        shrine.coords.x - lanternTarget.x,
        shrine.coords.y - lanternTarget.y,
      ) <=
      lanternRadius * 0.92,
  );
}
