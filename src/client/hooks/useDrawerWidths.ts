import { type RefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { DrawerResizeProps } from "../components/PanelResizeHandle.tsx";
import { clamp } from "../lib/camera.ts";
import {
  type DrawerSide,
  LEFT_DRAWER_STORAGE_KEY,
  RIGHT_DRAWER_STORAGE_KEY,
  getDrawerInsetPx,
  loadStoredDrawerWidth,
  resolveDrawerWidthSpec,
  saveStoredDrawerWidth,
} from "../lib/drawerLayout.ts";

function cssVarForSide(side: DrawerSide): "--left-drawer-width" | "--right-drawer-width" {
  return side === "left" ? "--left-drawer-width" : "--right-drawer-width";
}

function storageKeyForSide(side: DrawerSide): string {
  return side === "left" ? LEFT_DRAWER_STORAGE_KEY : RIGHT_DRAWER_STORAGE_KEY;
}

/** Manages persistent, viewport-bounded widths for left and right atlas side panels. */
export function useDrawerWidths(
  containerRef: RefObject<HTMLElement | null>,
  viewportWidth: number,
) {
  const [leftCustomWidth, setLeftCustomWidth] = useState<number | null>(() =>
    loadStoredDrawerWidth(LEFT_DRAWER_STORAGE_KEY),
  );
  const [rightCustomWidth, setRightCustomWidth] = useState<number | null>(() =>
    loadStoredDrawerWidth(RIGHT_DRAWER_STORAGE_KEY),
  );

  const leftSpec = useMemo(
    () => resolveDrawerWidthSpec("left", leftCustomWidth, viewportWidth),
    [leftCustomWidth, viewportWidth],
  );
  const rightSpec = useMemo(
    () => resolveDrawerWidthSpec("right", rightCustomWidth, viewportWidth),
    [rightCustomWidth, viewportWidth],
  );

  const liveLeftWidthRef = useRef(leftSpec.width);
  const liveRightWidthRef = useRef(rightSpec.width);

  const applyCssWidth = useCallback(
    (side: DrawerSide, widthPx: number) => {
      if (side === "left") {
        liveLeftWidthRef.current = widthPx;
      } else {
        liveRightWidthRef.current = widthPx;
      }
      containerRef.current?.style.setProperty(cssVarForSide(side), `${widthPx}px`);
    },
    [containerRef],
  );

  useEffect(() => {
    applyCssWidth("left", leftSpec.width);
  }, [applyCssWidth, leftSpec.width]);

  useEffect(() => {
    applyCssWidth("right", rightSpec.width);
  }, [applyCssWidth, rightSpec.width]);

  const previewWidth = useCallback(
    (side: DrawerSide, nextWidth: number) => {
      const spec = side === "left" ? leftSpec : rightSpec;
      const clamped = clamp(Math.round(nextWidth), spec.minWidth, spec.maxWidth);
      applyCssWidth(side, clamped);
    },
    [applyCssWidth, leftSpec, rightSpec],
  );

  const commitWidth = useCallback(
    (side: DrawerSide, nextWidth: number) => {
      const spec = side === "left" ? leftSpec : rightSpec;
      const clamped = clamp(Math.round(nextWidth), spec.minWidth, spec.maxWidth);
      applyCssWidth(side, clamped);
      saveStoredDrawerWidth(storageKeyForSide(side), clamped);
      if (side === "left") {
        setLeftCustomWidth(clamped);
      } else {
        setRightCustomWidth(clamped);
      }
    },
    [applyCssWidth, leftSpec, rightSpec],
  );

  const resetWidth = useCallback((side: DrawerSide) => {
    saveStoredDrawerWidth(storageKeyForSide(side), null);
    if (side === "left") {
      setLeftCustomWidth(null);
    } else {
      setRightCustomWidth(null);
    }
  }, []);

  const leftResize = useMemo<DrawerResizeProps>(
    () => ({
      width: leftSpec.width,
      minWidth: leftSpec.minWidth,
      maxWidth: leftSpec.maxWidth,
      defaultWidth: leftSpec.defaultWidth,
      onPreviewWidth: (w) => previewWidth("left", w),
      onCommitWidth: (w) => commitWidth("left", w),
      onResetWidth: () => resetWidth("left"),
    }),
    [leftSpec, previewWidth, commitWidth, resetWidth],
  );

  const rightResize = useMemo<DrawerResizeProps>(
    () => ({
      width: rightSpec.width,
      minWidth: rightSpec.minWidth,
      maxWidth: rightSpec.maxWidth,
      defaultWidth: rightSpec.defaultWidth,
      onPreviewWidth: (w) => previewWidth("right", w),
      onCommitWidth: (w) => commitWidth("right", w),
      onResetWidth: () => resetWidth("right"),
    }),
    [rightSpec, previewWidth, commitWidth, resetWidth],
  );

  const getLiveInsetWidths = useCallback(
    () => ({
      left: getDrawerInsetPx(liveLeftWidthRef.current),
      right: getDrawerInsetPx(liveRightWidthRef.current),
    }),
    [],
  );

  return {
    leftResize,
    rightResize,
    getLiveInsetWidths,
  };
}
