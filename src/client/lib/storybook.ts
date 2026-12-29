import { STORYBOOK_VOLUME_META_BY_ID } from "../data/storybookManifest.ts";
import type { StorybookProgress, StorybookVolumeId } from "../data/types.ts";
import {
  readStorageJson,
  sanitizeIdList,
  writeStorageJson,
} from "./storage.ts";

const STORYBOOK_STORAGE_KEY = "lotr-atlas-storybook-progress";

export function createEmptyStorybookProgress(): StorybookProgress {
  return {
    bookmarks: {},
    completed: [],
  };
}

export function sanitizeStorybookProgress(raw: unknown): StorybookProgress {
  const clean = createEmptyStorybookProgress();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return clean;
  }

  const record = raw as Record<string, unknown>;
  if (
    Object.hasOwn(record, "bookmarks") &&
    record.bookmarks &&
    typeof record.bookmarks === "object" &&
    !Array.isArray(record.bookmarks)
  ) {
    const rawBookmarks = record.bookmarks as Record<string, unknown>;
    for (const [volumeId, meta] of STORYBOOK_VOLUME_META_BY_ID) {
      if (!Object.hasOwn(rawBookmarks, volumeId)) continue;
      const idx = rawBookmarks[volumeId];
      if (
        typeof idx === "number" &&
        Number.isInteger(idx) &&
        idx >= 0 &&
        idx < meta.spreadCount
      ) {
        clean.bookmarks[volumeId] = idx;
      }
    }
  }

  if (Object.hasOwn(record, "completed")) {
    clean.completed = sanitizeIdList(
      record.completed,
      (v): v is StorybookVolumeId =>
        STORYBOOK_VOLUME_META_BY_ID.has(v as StorybookVolumeId),
    );
  }

  return clean;
}

export function loadStorybookProgress(): StorybookProgress {
  return sanitizeStorybookProgress(readStorageJson(STORYBOOK_STORAGE_KEY));
}

export function saveStorybookProgress(progress: StorybookProgress): void {
  writeStorageJson(STORYBOOK_STORAGE_KEY, progress);
}

function clampSpreadCount(spreadCount: number, index: number): number {
  if (spreadCount <= 0) return 0;
  const safeIdx = Number.isFinite(index) ? Math.trunc(index) : 0;
  return Math.max(0, Math.min(spreadCount - 1, safeIdx));
}

export function clampSpreadIndex(
  volume: { spreads: readonly unknown[] },
  index: number,
): number {
  return clampSpreadCount(volume.spreads.length, index);
}

export function recordStorybookSpreadVisit(
  progress: StorybookProgress,
  volumeId: StorybookVolumeId,
  spreadIndex: number,
): { next: StorybookProgress; newlyCompleted: boolean } {
  const meta = STORYBOOK_VOLUME_META_BY_ID.get(volumeId);
  if (!meta || meta.spreadCount === 0) {
    return { next: progress, newlyCompleted: false };
  }

  const clampedIdx = clampSpreadCount(meta.spreadCount, spreadIndex);
  const isFinalSpread = clampedIdx === meta.spreadCount - 1;
  const targetBookmark = isFinalSpread ? 0 : clampedIdx;
  const alreadyCompleted = progress.completed.includes(volumeId);
  const newlyCompleted = isFinalSpread && !alreadyCompleted;
  const bookmarkUnchanged =
    Object.hasOwn(progress.bookmarks, volumeId) &&
    progress.bookmarks[volumeId] === targetBookmark;

  if (bookmarkUnchanged && !newlyCompleted) {
    return { next: progress, newlyCompleted: false };
  }

  const next: StorybookProgress = {
    bookmarks: {
      ...progress.bookmarks,
      [volumeId]: targetBookmark,
    },
    completed: newlyCompleted
      ? [...progress.completed, volumeId]
      : progress.completed,
  };
  return { next, newlyCompleted };
}

export function getInitialSpreadIndex(
  progress: StorybookProgress,
  volumeId: StorybookVolumeId,
): number {
  const meta = STORYBOOK_VOLUME_META_BY_ID.get(volumeId);
  if (!meta || meta.spreadCount === 0) return 0;
  const saved = Object.hasOwn(progress.bookmarks, volumeId)
    ? progress.bookmarks[volumeId]
    : undefined;
  if (typeof saved !== "number" || !Number.isInteger(saved)) return 0;
  return clampSpreadCount(meta.spreadCount, saved);
}
