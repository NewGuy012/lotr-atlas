import { isInsideMordor } from "../data/geography.ts";
import type { Point } from "../data/types.ts";
import { clamp, headingFromVec } from "./camera.ts";
import { evalCubic, formatCubicSegment } from "./route.ts";

export interface EagleFlightArcSpec {
  id: string;
  label: string;
  subtitle: string;
  from: Point;
  to: Point;
  c1: Point;
  c2: Point;
  d: string;
  crossesMordor: boolean;
  postRingFall?: boolean;
}

interface EagleWingFormation {
  lead: Point;
  leftWing: Point;
  rightWing: Point;
  headingDeg: number;
  flapPhase: number;
}

function evalCubicTangent(
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  t: number,
): Point {
  const u = 1 - t;
  return {
    x:
      3 * u * u * (p1.x - p0.x) +
      6 * u * t * (p2.x - p1.x) +
      3 * t * t * (p3.x - p2.x),
    y:
      3 * u * u * (p1.y - p0.y) +
      6 * u * t * (p2.y - p1.y) +
      3 * t * t * (p3.y - p2.y),
  };
}

/** Detects whether a direct or arched Eagle flight enters Sauron's airspace over Mordor. */
export function doesFlightEnterMordor(
  from: Point,
  to: Point,
  c1?: Point,
  c2?: Point,
): boolean {
  const p1 = c1 ?? {
    x: from.x + (to.x - from.x) * 0.33,
    y: from.y + (to.y - from.y) * 0.33,
  };
  const p2 = c2 ?? {
    x: from.x + (to.x - from.x) * 0.66,
    y: from.y + (to.y - from.y) * 0.66,
  };
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    if (isInsideMordor(evalCubic(from, p1, p2, to, i / steps))) return true;
  }
  return false;
}

/** Builds an elevated cubic Bézier arc for Great Eagle flights between two map points. */
export function buildEagleArc(
  id: string,
  label: string,
  subtitle: string,
  from: Point,
  to: Point,
  postRingFall = false,
): EagleFlightArcSpec {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  const lift = Math.min(88, Math.max(24, dist * 0.24));
  const c1: Point = {
    x: Math.round((from.x + dx * 0.32) * 10) / 10,
    y: Math.round((from.y + dy * 0.32 - lift) * 10) / 10,
  };
  const c2: Point = {
    x: Math.round((from.x + dx * 0.68) * 10) / 10,
    y: Math.round((from.y + dy * 0.68 - lift) * 10) / 10,
  };
  return {
    id,
    label,
    subtitle,
    from,
    to,
    c1,
    c2,
    d: `M ${from.x.toFixed(1)} ${from.y.toFixed(1)} ${formatCubicSegment(c1, c2, to)}`,
    crossesMordor: doesFlightEnterMordor(from, to, c1, c2),
    postRingFall,
  };
}

/** Evaluates position, heading, and 3-eagle V-formation wing offsets at normalized progress t ∈ [0, 1]. */
export function sampleEagleFlight(
  arc: EagleFlightArcSpec,
  progress: number,
): EagleWingFormation {
  const safeProgress = Number.isFinite(progress) ? progress : 0;
  const t = clamp(safeProgress, 0, 1);
  const lead = evalCubic(arc.from, arc.c1, arc.c2, arc.to, t);
  const tangent = evalCubicTangent(arc.from, arc.c1, arc.c2, arc.to, t);
  const fallbackDx = arc.to.x - arc.from.x;
  const fallbackDy = arc.to.y - arc.from.y;
  const mag = Math.hypot(tangent.x, tangent.y);
  const fallbackMag = Math.hypot(fallbackDx, fallbackDy);
  const ux =
    mag > 1e-4
      ? tangent.x / mag
      : fallbackMag > 1e-4
        ? fallbackDx / fallbackMag
        : 1;
  const uy =
    mag > 1e-4
      ? tangent.y / mag
      : fallbackMag > 1e-4
        ? fallbackDy / fallbackMag
        : 0;
  const px = -uy;
  const py = ux;
  const headingDeg = headingFromVec(ux, uy);

  return {
    lead,
    leftWing: { x: lead.x - ux * 11 + px * 9, y: lead.y - uy * 11 + py * 9 },
    rightWing: { x: lead.x - ux * 11 - px * 9, y: lead.y - uy * 11 - py * 9 },
    headingDeg,
    flapPhase: Math.sin(t * Math.PI * 10),
  };
}
