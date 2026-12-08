import { clamp } from "./camera.ts";

export type DrawerSide = "left" | "right";

export const DRAWER_DESKTOP_MIN_VIEWPORT = 980;
export const LEFT_DRAWER_STORAGE_KEY = "lotr-atlas-left-drawer-width";
export const RIGHT_DRAWER_STORAGE_KEY = "lotr-atlas-right-drawer-width";

export const LEFT_DRAWER_MIN_WIDTH = 300;
export const RIGHT_DRAWER_MIN_WIDTH = 320;
export const LEFT_DRAWER_DEFAULT_BASE = 348;
export const RIGHT_DRAWER_DEFAULT_BASE = 396;
export const LEFT_DRAWER_DEFAULT_CAP = 480;
export const RIGHT_DRAWER_DEFAULT_CAP = 560;
export const DRAWER_MAX_CAP = 960;
export const DRAWER_EDGE_MARGIN = 14;
export const DRAWER_FOCUS_CLEARANCE = 14;

export interface DrawerWidthSpec {
  width: number;
  minWidth: number;
  maxWidth: number;
  defaultWidth: number;
}

/** Responsive default drawer width that preserves compact laptop sizes and scales on wide screens. */
export function getDefaultDrawerWidth(side: DrawerSide, viewportWidth: number): number {
  if (side === "left") {
    return clamp(Math.round(viewportWidth * 0.24), LEFT_DRAWER_DEFAULT_BASE, LEFT_DRAWER_DEFAULT_CAP);
  }
  return clamp(
    Math.round(viewportWidth * 0.27),
    RIGHT_DRAWER_DEFAULT_BASE,
    RIGHT_DRAWER_DEFAULT_CAP,
  );
}

/** Valid resizable width bounds for a side drawer, reserving room for the map stage. */
export function getDrawerWidthBounds(
  side: DrawerSide,
  viewportWidth: number,
): { minWidth: number; maxWidth: number } {
  const minWidth = side === "left" ? LEFT_DRAWER_MIN_WIDTH : RIGHT_DRAWER_MIN_WIDTH;
  const maxByRatio = Math.floor(viewportWidth * 0.58);
  const maxByMapSpace = Math.floor(viewportWidth - 320);
  const maxWidth = Math.max(minWidth, Math.min(DRAWER_MAX_CAP, maxByRatio, maxByMapSpace));
  return { minWidth, maxWidth };
}

/** Resolve the effective pixel width, clamping any stored custom width within current viewport bounds. */
export function resolveDrawerWidthSpec(
  side: DrawerSide,
  customWidth: number | null,
  viewportWidth: number,
): DrawerWidthSpec {
  const { minWidth, maxWidth } = getDrawerWidthBounds(side, viewportWidth);
  const defaultWidth = clamp(getDefaultDrawerWidth(side, viewportWidth), minWidth, maxWidth);
  const width =
    customWidth !== null && Number.isFinite(customWidth)
      ? clamp(Math.round(customWidth), minWidth, maxWidth)
      : defaultWidth;
  return { width, minWidth, maxWidth, defaultWidth };
}

/** Convert a drawer width into the map camera focus inset from that screen edge. */
export function getDrawerInsetPx(drawerWidth: number): number {
  return drawerWidth + DRAWER_EDGE_MARGIN + DRAWER_FOCUS_CLEARANCE;
}

/** Parse and validate a persisted drawer width value from untrusted storage. */
export function sanitizeStoredDrawerWidth(raw: string | null): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return Math.round(parsed);
}

/** Safely load a persisted drawer width preference from localStorage. */
export function loadStoredDrawerWidth(key: string): number | null {
  if (typeof window === "undefined") return null;
  try {
    return sanitizeStoredDrawerWidth(window.localStorage.getItem(key));
  } catch {
    return null;
  }
}

/** Safely persist or clear a drawer width preference in localStorage. */
export function saveStoredDrawerWidth(key: string, width: number | null): void {
  if (typeof window === "undefined") return;
  try {
    if (width === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, String(Math.round(width)));
    }
  } catch {
    // Ignore storage failures in private browsing or restricted contexts.
  }
}
