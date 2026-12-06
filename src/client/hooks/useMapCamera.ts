import { useCallback, useEffect, useRef, useState } from "react";
import type { Point } from "../data/types.ts";
import {
  type CameraState,
  type FocusInsets,
  type Viewport,
  clampCamera,
  easeOutCubic,
  focusMapPoint,
  getFitCamera,
  zoomAtPoint,
} from "../lib/camera.ts";

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  camX: number;
  camY: number;
  moved: boolean;
}

export function useMapCamera(containerRef: React.RefObject<SVGSVGElement | null>) {
  const [viewport, setViewport] = useState<Viewport>({ width: 1280, height: 800 });
  const [camera, setCamera] = useState<CameraState>(() =>
    getFitCamera({ width: 1280, height: 800 }),
  );

  const cameraRef = useRef(camera);
  cameraRef.current = camera;
  const viewportRef = useRef(viewport);
  viewportRef.current = viewport;

  const animFrameRef = useRef<number | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const pointersRef = useRef<Map<number, Point>>(new Map());
  const pinchDistanceRef = useRef<number | null>(null);
  const suppressClickRef = useRef(false);
  const initializedRef = useRef(false);

  const cancelAnimation = useCallback(() => {
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = (width: number, height: number) => {
      if (width <= 0 || height <= 0) return;
      const nextVp = { width, height };
      setViewport(nextVp);
      if (!initializedRef.current) {
        initializedRef.current = true;
        setCamera(getFitCamera(nextVp));
      } else {
        setCamera((prev) => clampCamera(prev, nextVp));
      }
    };

    const rect = el.getBoundingClientRect();
    updateSize(rect.width, rect.height);

    const observer = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (box) updateSize(box.width, box.height);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimation();
    };
  }, [containerRef, cancelAnimation]);

  const animateTo = useCallback(
    (target: CameraState, durationMs = 520) => {
      cancelAnimation();
      const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion || durationMs <= 0) {
        setCamera(target);
        return;
      }

      const start = cameraRef.current;
      const startTime = performance.now();

      const step = (now: number) => {
        const t = easeOutCubic((now - startTime) / durationMs);
        setCamera({
          x: start.x + (target.x - start.x) * t,
          y: start.y + (target.y - start.y) * t,
          scale: start.scale + (target.scale - start.scale) * t,
        });
        if (now - startTime < durationMs) {
          animFrameRef.current = requestAnimationFrame(step);
        } else {
          animFrameRef.current = null;
        }
      };

      animFrameRef.current = requestAnimationFrame(step);
    },
    [cancelAnimation],
  );

  const flyToPoint = useCallback(
    (point: Point, targetScale = 1.65, insets: FocusInsets = {}, durationMs = 560) => {
      const target = focusMapPoint(point, viewportRef.current, targetScale, insets);
      animateTo(target, durationMs);
    },
    [animateTo],
  );

  const resetView = useCallback(() => {
    animateTo(getFitCamera(viewportRef.current), 460);
  }, [animateTo]);

  const zoomBy = useCallback(
    (factor: number, center?: Point) => {
      cancelAnimation();
      const vp = viewportRef.current;
      const anchor = center ?? { x: vp.width / 2, y: vp.height / 2 };
      setCamera((prev) => zoomAtPoint(prev, factor, anchor, vp));
    },
    [cancelAnimation],
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      cancelAnimation();
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointersRef.current.size === 1) {
        dragRef.current = {
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          camX: cameraRef.current.x,
          camY: cameraRef.current.y,
          moved: false,
        };
        pinchDistanceRef.current = null;
      } else if (pointersRef.current.size === 2) {
        const pts = Array.from(pointersRef.current.values());
        pinchDistanceRef.current = Math.hypot(pts[1]!.x - pts[0]!.x, pts[1]!.y - pts[0]!.y);
        dragRef.current = null;
      }
    },
    [cancelAnimation],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!pointersRef.current.has(e.pointerId)) return;
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointersRef.current.size === 2) {
        const pts = Array.from(pointersRef.current.values());
        const dist = Math.hypot(pts[1]!.x - pts[0]!.x, pts[1]!.y - pts[0]!.y);
        const prevDist = pinchDistanceRef.current;
        if (prevDist && prevDist > 0 && dist > 0) {
          const rect = e.currentTarget.getBoundingClientRect();
          const mid = {
            x: (pts[0]!.x + pts[1]!.x) / 2 - rect.left,
            y: (pts[0]!.y + pts[1]!.y) / 2 - rect.top,
          };
          setCamera((prev) => zoomAtPoint(prev, dist / prevDist, mid, viewportRef.current));
        }
        pinchDistanceRef.current = dist;
        suppressClickRef.current = true;
        return;
      }

      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) > 5) {
        drag.moved = true;
        suppressClickRef.current = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer events without active capture support.
        }
      }
      if (drag.moved) {
        setCamera((prev) =>
          clampCamera(
            { ...prev, x: drag.camX + dx, y: drag.camY + dy },
            viewportRef.current,
          ),
        );
      }
    },
    [],
  );

  const releasePointer = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (dragRef.current?.pointerId === e.pointerId) {
      dragRef.current = null;
    }
    if (pointersRef.current.size < 2) {
      pinchDistanceRef.current = null;
    }
    if (suppressClickRef.current) {
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      cancelAnimation();
      const rect = el.getBoundingClientRect();
      const factor = Math.exp(-e.deltaY * 0.0018);
      setCamera((prev) =>
        zoomAtPoint(
          prev,
          factor,
          { x: e.clientX - rect.left, y: e.clientY - rect.top },
          viewportRef.current,
        ),
      );
    };

    el.addEventListener("wheel", handleNativeWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleNativeWheel);
  }, [containerRef, cancelAnimation]);

  const shouldIgnoreClick = useCallback(() => suppressClickRef.current, []);

  return {
    viewport,
    camera,
    flyToPoint,
    resetView,
    zoomBy,
    shouldIgnoreClick,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: releasePointer,
      onPointerCancel: releasePointer,
    },
  };
}
