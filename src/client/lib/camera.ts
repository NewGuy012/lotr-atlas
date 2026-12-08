import { MAP_HEIGHT, MAP_WIDTH } from "../data/geography.ts";
import type { Point } from "../data/types.ts";

export interface Viewport {
  width: number;
  height: number;
}

export interface CameraState {
  x: number;
  y: number;
  scale: number;
}

export interface FocusInsets {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

export const MIN_SCALE = 0.22;
export const MAX_SCALE = 4.2;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function easeOutCubic(t: number): number {
  const inv = 1 - clamp(t, 0, 1);
  return 1 - inv * inv * inv;
}

export function headingFromVec(dx: number, dy: number, fallback = 0): number {
  if (Math.hypot(dx, dy) <= 1e-4) return fallback;
  return (Math.atan2(dx, -dy) * 180) / Math.PI;
}

export function buildCurvedArcPath(
  a: Point,
  b: Point,
  bendFactor: number,
  maxBend: number,
): string {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy) || 1;
  const bend = Math.min(maxBend, dist * bendFactor);
  const cx = (a.x + b.x) / 2 - (dy / dist) * bend;
  const cy = (a.y + b.y) / 2 + (dx / dist) * bend;
  return `M ${a.x} ${a.y} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x} ${b.y}`;
}

export function buildUndirectedArcEdges<T extends { id: string; coords: Point }>(
  nodes: readonly T[],
  byId: ReadonlyMap<string, T>,
  getLinkedIds: (node: T) => readonly string[],
  bendFactor: number,
  maxBend: number,
): Array<{ key: string; path: string; a: T; b: T }> {
  const seen = new Set<string>();
  const edges: Array<{ key: string; path: string; a: T; b: T }> = [];
  for (const a of nodes) {
    for (const targetId of getLinkedIds(a)) {
      const b = byId.get(targetId);
      if (!b) continue;
      const key = a.id < b.id ? `${a.id}--${b.id}` : `${b.id}--${a.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ key, path: buildCurvedArcPath(a.coords, b.coords, bendFactor, maxBend), a, b });
    }
  }
  return edges;
}

export function getFitCamera(viewport: Viewport): CameraState {
  const pad = 16;
  const availW = Math.max(120, viewport.width - pad * 2);
  const availH = Math.max(120, viewport.height - pad * 2);
  const scale = clamp(Math.min(availW / MAP_WIDTH, availH / MAP_HEIGHT), MIN_SCALE, MAX_SCALE);
  return {
    x: (viewport.width - MAP_WIDTH * scale) / 2,
    y: (viewport.height - MAP_HEIGHT * scale) / 2,
    scale,
  };
}

export function clampCamera(cam: CameraState, viewport: Viewport): CameraState {
  const scale = clamp(cam.scale, MIN_SCALE, MAX_SCALE);
  const marginX = Math.min(viewport.width * 0.28, 220);
  const marginY = Math.min(viewport.height * 0.28, 180);
  const minX = marginX - MAP_WIDTH * scale;
  const maxX = viewport.width - marginX;
  const minY = marginY - MAP_HEIGHT * scale;
  const maxY = viewport.height - marginY;

  return {
    x: clamp(cam.x, Math.min(minX, maxX), Math.max(minX, maxX)),
    y: clamp(cam.y, Math.min(minY, maxY), Math.max(minY, maxY)),
    scale,
  };
}

/** Zoom toward a specific screen point while keeping the underlying map point fixed. */
export function zoomAtPoint(
  cam: CameraState,
  factor: number,
  screenPoint: Point,
  viewport: Viewport,
): CameraState {
  const nextScale = clamp(cam.scale * factor, MIN_SCALE, MAX_SCALE);
  const mapX = (screenPoint.x - cam.x) / cam.scale;
  const mapY = (screenPoint.y - cam.y) / cam.scale;
  return clampCamera(
    {
      x: screenPoint.x - mapX * nextScale,
      y: screenPoint.y - mapY * nextScale,
      scale: nextScale,
    },
    viewport,
  );
}

/** Center a map coordinate within the unobscured area remaining after UI panels. */
export function focusMapPoint(
  target: Point,
  viewport: Viewport,
  targetScale: number,
  insets: FocusInsets = {},
): CameraState {
  const top = insets.top ?? 64;
  const right = insets.right ?? 0;
  const bottom = insets.bottom ?? 0;
  const left = insets.left ?? 0;
  const centerX = left + Math.max(80, viewport.width - left - right) / 2;
  const centerY = top + Math.max(80, viewport.height - top - bottom) / 2;
  const scale = clamp(targetScale, MIN_SCALE, MAX_SCALE);

  return clampCamera(
    {
      x: centerX - target.x * scale,
      y: centerY - target.y * scale,
      scale,
    },
    viewport,
  );
}
