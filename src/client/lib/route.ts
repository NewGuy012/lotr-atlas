import type { Point, RouteStop } from "../data/types.ts";
import { clamp } from "./camera.ts";

const CURVE_TENSION = 0.22;

function segmentControlPoints(stops: RouteStop[], index: number) {
  const p0 = stops[Math.max(0, index - 1)]!.coords;
  const p1 = stops[index]!.coords;
  const p2 = stops[index + 1]!.coords;
  const p3 = stops[Math.min(stops.length - 1, index + 2)]!.coords;

  return {
    p1,
    cp1: { x: p1.x + (p2.x - p0.x) * CURVE_TENSION, y: p1.y + (p2.y - p0.y) * CURVE_TENSION },
    cp2: { x: p2.x - (p3.x - p1.x) * CURVE_TENSION, y: p2.y - (p3.y - p1.y) * CURVE_TENSION },
    p2,
  };
}

function evalCubic(p1: Point, cp1: Point, cp2: Point, p2: Point, t: number): Point {
  const u = 1 - t;
  const uu = u * u;
  const tt = t * t;
  return {
    x: uu * u * p1.x + 3 * uu * t * cp1.x + 3 * u * tt * cp2.x + tt * t * p2.x,
    y: uu * u * p1.y + 3 * uu * t * cp1.y + 3 * u * tt * cp2.y + tt * t * p2.y,
  };
}

/** Generate a smooth SVG path passing strictly through each stop coordinate. */
export function buildSmoothRoutePath(stops: RouteStop[], upToStopIndex?: number): string {
  const limit =
    upToStopIndex === undefined
      ? stops.length - 1
      : clamp(Math.floor(upToStopIndex), 0, Math.max(0, stops.length - 1));
  if (stops.length === 0) return "";
  const first = stops[0]!.coords;
  const commands = [`M ${first.x.toFixed(1)} ${first.y.toFixed(1)}`];
  for (let i = 0; i < limit; i++) {
    const { cp1, cp2, p2 } = segmentControlPoints(stops, i);
    commands.push(
      `C ${cp1.x.toFixed(1)} ${cp1.y.toFixed(1)}, ${cp2.x.toFixed(1)} ${cp2.y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`,
    );
  }
  return commands.join(" ");
}

export interface InterpolatedTraveler {
  point: Point;
  stopIndex: number;
  headingDeg: number;
}

/** Interpolate position and heading along the curved route for continuous progress [0..stops.length-1]. */
export function interpolateStops(stops: RouteStop[], progress: number): InterpolatedTraveler {
  if (stops.length === 0) {
    return { point: { x: 0, y: 0 }, stopIndex: 0, headingDeg: 0 };
  }
  if (stops.length === 1) {
    return { point: stops[0]!.coords, stopIndex: 0, headingDeg: 0 };
  }

  const maxIndex = stops.length - 1;
  const clamped = clamp(progress, 0, maxIndex);
  const segIndex = Math.min(Math.floor(clamped), maxIndex - 1);
  const localT = clamped - segIndex;
  const { p1, cp1, cp2, p2 } = segmentControlPoints(stops, segIndex);
  const point = evalCubic(p1, cp1, cp2, p2, localT);

  const probeT = clamp(localT + 0.02, 0, 1);
  const ahead = evalCubic(p1, cp1, cp2, p2, probeT);
  const dx = ahead.x - point.x || p2.x - p1.x;
  const dy = ahead.y - point.y || p2.y - p1.y;

  return {
    point,
    stopIndex: Math.min(Math.round(clamped), maxIndex),
    headingDeg: (Math.atan2(dy, dx) * 180) / Math.PI,
  };
}
