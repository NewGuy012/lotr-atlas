import {
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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

const SIDE_META: Record<
  DrawerSide,
  { cssVar: "--left-drawer-width" | "--right-drawer-width"; storageKey: string }
> = {
  left: { cssVar: "--left-drawer-width", storageKey: LEFT_DRAWER_STORAGE_KEY },
  right: {
    cssVar: "--right-drawer-width",
    storageKey: RIGHT_DRAWER_STORAGE_KEY,
  },
};

function useSingleDrawerWidth(
  side: DrawerSide,
  containerRef: RefObject<HTMLElement | null>,
  viewportWidth: number,
) {
  const { cssVar, storageKey } = SIDE_META[side];
  const [customWidth, setCustomWidth] = useState<number | null>(() =>
    loadStoredDrawerWidth(storageKey),
  );
  const spec = useMemo(
    () => resolveDrawerWidthSpec(customWidth, viewportWidth),
    [customWidth, viewportWidth],
  );
  const liveWidthRef = useRef(spec.width);

  const applyCssWidth = useCallback(
    (widthPx: number) => {
      liveWidthRef.current = widthPx;
      containerRef.current?.style.setProperty(cssVar, `${widthPx}px`);
    },
    [containerRef, cssVar],
  );

  useEffect(() => {
    applyCssWidth(spec.width);
  }, [applyCssWidth, spec.width]);

  const resize = useMemo<DrawerResizeProps>(() => {
    const clampToSpec = (nextWidth: number) =>
      clamp(Math.round(nextWidth), spec.minWidth, spec.maxWidth);
    return {
      width: spec.width,
      minWidth: spec.minWidth,
      maxWidth: spec.maxWidth,
      defaultWidth: spec.defaultWidth,
      onPreviewWidth: (w) => applyCssWidth(clampToSpec(w)),
      onCommitWidth: (w) => {
        const clamped = clampToSpec(w);
        applyCssWidth(clamped);
        saveStoredDrawerWidth(storageKey, clamped);
        setCustomWidth(clamped);
      },
      onResetWidth: () => {
        saveStoredDrawerWidth(storageKey, null);
        setCustomWidth(null);
      },
    };
  }, [spec, applyCssWidth, storageKey]);

  return { resize, liveWidthRef };
}

/** Manages persistent, viewport-bounded widths for left and right atlas side panels. */
export function useDrawerWidths(
  containerRef: RefObject<HTMLElement | null>,
  viewportWidth: number,
) {
  const left = useSingleDrawerWidth("left", containerRef, viewportWidth);
  const right = useSingleDrawerWidth("right", containerRef, viewportWidth);

  const getLiveInsetWidths = useCallback(
    () => ({
      left: getDrawerInsetPx(left.liveWidthRef.current),
      right: getDrawerInsetPx(right.liveWidthRef.current),
    }),
    [left.liveWidthRef, right.liveWidthRef],
  );

  return {
    leftResize: left.resize,
    rightResize: right.resize,
    getLiveInsetWidths,
  };
}
