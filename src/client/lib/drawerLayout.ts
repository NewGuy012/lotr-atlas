import { clamp } from "./camera.ts";
import { readStorageRaw, writeStorageRaw } from "./storage.ts";

export type DrawerSide = "left" | "right";

export const DRAWER_DESKTOP_MIN_VIEWPORT = 980;
export const LEFT_DRAWER_STORAGE_KEY = "lotr-atlas-left-drawer-width";
export const RIGHT_DRAWER_STORAGE_KEY = "lotr-atlas-right-drawer-width";

export const DRAWER_MIN_WIDTH = 310;
export const DRAWER_DEFAULT_BASE = 372;
export const DRAWER_DEFAULT_CAP = 520;
const DRAWER_DEFAULT_RATIO = 0.255;

export const LEFT_DRAWER_MIN_WIDTH = DRAWER_MIN_WIDTH;
export const RIGHT_DRAWER_MIN_WIDTH = DRAWER_MIN_WIDTH;
export const LEFT_DRAWER_DEFAULT_BASE = DRAWER_DEFAULT_BASE;
export const RIGHT_DRAWER_DEFAULT_BASE = DRAWER_DEFAULT_BASE;
export const LEFT_DRAWER_DEFAULT_CAP = DRAWER_DEFAULT_CAP;
export const RIGHT_DRAWER_DEFAULT_CAP = DRAWER_DEFAULT_CAP;
export const DRAWER_MAX_CAP = 960;
const DRAWER_EDGE_MARGIN = 14;
const DRAWER_FOCUS_CLEARANCE = 14;

interface DrawerWidthSpec {
  width: number;
  minWidth: number;
  maxWidth: number;
  defaultWidth: number;
}

export function getDefaultDrawerWidth(_side: DrawerSide, viewportWidth: number): number {
  return clamp(
    Math.round(viewportWidth * DRAWER_DEFAULT_RATIO),
    DRAWER_DEFAULT_BASE,
    DRAWER_DEFAULT_CAP,
  );
}

export function getDrawerWidthBounds(
  _side: DrawerSide,
  viewportWidth: number,
): { minWidth: number; maxWidth: number } {
  const minWidth = DRAWER_MIN_WIDTH;
  const maxByRatio = Math.floor(viewportWidth * 0.58);
  const maxByMapSpace = Math.floor(viewportWidth - 320);
  const maxWidth = Math.max(minWidth, Math.min(DRAWER_MAX_CAP, maxByRatio, maxByMapSpace));
  return { minWidth, maxWidth };
}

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

export function getDrawerInsetPx(drawerWidth: number): number {
  return drawerWidth + DRAWER_EDGE_MARGIN + DRAWER_FOCUS_CLEARANCE;
}

export function sanitizeStoredDrawerWidth(raw: string | null): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return Math.round(parsed);
}

export function loadStoredDrawerWidth(key: string): number | null {
  return sanitizeStoredDrawerWidth(readStorageRaw(key));
}

export function saveStoredDrawerWidth(key: string, width: number | null): void {
  writeStorageRaw(key, width === null ? null : String(Math.round(width)));
}

export const BATTLE_HUD_STORAGE_KEY = "lotr-atlas-battle-hud-height";
export const BATTLE_HUD_MIN_HEIGHT = 96;
export const BATTLE_HUD_DEFAULT_HEIGHT = 118;
export const BATTLE_HUD_EXPANDED_HEIGHT = 204;
export const BATTLE_HUD_MAX_CAP = 320;
export const BATTLE_HUD_TIGHT_THRESHOLD = 110;
export const BATTLE_HUD_EXPANDED_THRESHOLD = 172;

interface BattleHudHeightSpec {
  height: number;
  minHeight: number;
  maxHeight: number;
  defaultHeight: number;
  expandedHeight: number;
}

export function getBattleHudHeightBounds(
  viewportHeight: number,
  maximized: boolean,
): { minHeight: number; maxHeight: number } {
  const safeViewport = Number.isFinite(viewportHeight) && viewportHeight > 0 ? viewportHeight : 900;
  const dialogHeight = maximized
    ? safeViewport
    : Math.min(Math.round(safeViewport * 0.92), 890);
  const minStage = Math.min(Math.round(safeViewport * 0.4), 240);
  const available = dialogHeight - 56 - minStage;
  const maxHeight = Math.max(BATTLE_HUD_MIN_HEIGHT, Math.min(BATTLE_HUD_MAX_CAP, available));
  return { minHeight: BATTLE_HUD_MIN_HEIGHT, maxHeight };
}

export function resolveBattleHudHeightSpec(
  customHeight: number | null,
  viewportHeight: number,
  maximized: boolean,
): BattleHudHeightSpec {
  const { minHeight, maxHeight } = getBattleHudHeightBounds(viewportHeight, maximized);
  const defaultHeight = clamp(BATTLE_HUD_DEFAULT_HEIGHT, minHeight, maxHeight);
  const expandedHeight = clamp(BATTLE_HUD_EXPANDED_HEIGHT, minHeight, maxHeight);
  const height =
    customHeight !== null && Number.isFinite(customHeight)
      ? clamp(Math.round(customHeight), minHeight, maxHeight)
      : defaultHeight;
  return { height, minHeight, maxHeight, defaultHeight, expandedHeight };
}

export type AtlasPanelMode = "codex" | "selection" | "quest" | "timeline";

/** Allows left Lore Codex and a right mode drawer to stay open together on desktop viewports. */
export function resolveModesToClose(
  keep: AtlasPanelMode | undefined,
  viewportWidth: number,
): Record<AtlasPanelMode, boolean> {
  const stackLeftAndRight = Boolean(keep) && viewportWidth >= DRAWER_DESKTOP_MIN_VIEWPORT;
  if (keep === "codex" && stackLeftAndRight) {
    return { codex: false, selection: false, quest: false, timeline: false };
  }
  return {
    codex: keep !== "codex" && !stackLeftAndRight,
    selection: keep !== "selection",
    quest: keep !== "quest",
    timeline: keep !== "timeline",
  };
}
