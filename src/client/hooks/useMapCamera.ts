import { useCallback, useEffect, useRef, useState } from "react";
import type { Point } from "../data/types.ts";
import {
  type CameraState,
  type FocusInsets,
  MAX_SCALE,
  MIN_SCALE,
  type Viewport,
  clamp,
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
  lastX: number;
  lastY: number;
  camX: number;
  camY: number;
  moved: boolean;
}

interface PendingPinch {
  ratio: number;
  dx: number;
  dy: number;
  mid: Point;
}

interface UseMapCameraOptions {
  onUserPan?: () => void;
  onUserZoom?: () => void;
}

export function useMapCamera(
  containerRef: React.RefObject<SVGSVGElement | null>,
  options?: UseMapCameraOptions,
) {
  const [viewport, setViewport] = useState<Viewport>({
    width: 1280,
    height: 800,
  });
  const [camera, setCamera] = useState<CameraState>(() =>
    getFitCamera({ width: 1280, height: 800 }),
  );

  const cameraRef = useRef(camera);
  const committedCameraRef = useRef(camera);
  const viewportRef = useRef(viewport);
  viewportRef.current = viewport;
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const cameraListenersRef = useRef<Set<(cam: CameraState) => void>>(new Set());

  const animFrameRef = useRef<number | null>(null);
  const panFrameRef = useRef<number | null>(null);
  const wheelFrameRef = useRef<number | null>(null);
  const pinchFrameRef = useRef<number | null>(null);
  const wheelSettleTimerRef = useRef<number | null>(null);
  const cameraGroupRef = useRef<SVGGElement | null>(null);
  const pendingPanRef = useRef<Point | null>(null);
  const pendingWheelRef = useRef<{ factor: number; point: Point } | null>(null);
  const pendingPinchRef = useRef<PendingPinch | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const pointersRef = useRef<Map<number, Point>>(new Map());
  const pinchDistanceRef = useRef<number | null>(null);
  const pinchPrevMidRef = useRef<Point | null>(null);
  const suppressClickRef = useRef(false);
  const suppressClickTimerRef = useRef<number | null>(null);
  const reducedMotionRef = useRef(false);
  const initializedRef = useRef(false);

  const setInteractingAttr = useCallback(
    (active: boolean) => {
      const svg = containerRef.current;
      if (!svg) return;
      if (active) svg.setAttribute("data-interacting", "true");
      else svg.removeAttribute("data-interacting");
    },
    [containerRef],
  );

  const clearWheelSettleTimer = useCallback(() => {
    if (wheelSettleTimerRef.current !== null) {
      window.clearTimeout(wheelSettleTimerRef.current);
      wheelSettleTimerRef.current = null;
    }
  }, []);

  const notifyCameraListeners = useCallback((next: CameraState) => {
    for (const listener of cameraListenersRef.current) listener(next);
  }, []);

  const subscribeCamera = useCallback(
    (listener: (cam: CameraState) => void) => {
      cameraListenersRef.current.add(listener);
      return () => {
        cameraListenersRef.current.delete(listener);
      };
    },
    [],
  );

  const syncCameraGroup = useCallback((next: CameraState) => {
    const group = cameraGroupRef.current;
    if (group) {
      group.setAttribute(
        "transform",
        `translate(${next.x.toFixed(2)} ${next.y.toFixed(2)}) scale(${next.scale})`,
      );
    }
  }, []);

  const applyCameraTransform = useCallback(
    (next: CameraState) => {
      cameraRef.current = next;
      syncCameraGroup(next);
      notifyCameraListeners(next);
    },
    [notifyCameraListeners, syncCameraGroup],
  );

  const setCommittedCamera = useCallback(
    (next: CameraState) => {
      cameraRef.current = next;
      committedCameraRef.current = next;
      syncCameraGroup(next);
      setCamera(next);
      notifyCameraListeners(next);
    },
    [notifyCameraListeners, syncCameraGroup],
  );

  const flushPendingPan = useCallback(() => {
    if (panFrameRef.current !== null) {
      cancelAnimationFrame(panFrameRef.current);
      panFrameRef.current = null;
    }
    const pending = pendingPanRef.current;
    if (!pending) return;
    pendingPanRef.current = null;
    const next = clampCamera(
      { ...cameraRef.current, x: pending.x, y: pending.y },
      viewportRef.current,
    );
    applyCameraTransform(next);
  }, [applyCameraTransform]);

  const flushPendingWheel = useCallback(() => {
    if (wheelFrameRef.current !== null) {
      cancelAnimationFrame(wheelFrameRef.current);
      wheelFrameRef.current = null;
    }
    const pending = pendingWheelRef.current;
    if (!pending) return;
    pendingWheelRef.current = null;
    flushPendingPan();
    const next = zoomAtPoint(
      cameraRef.current,
      pending.factor,
      pending.point,
      viewportRef.current,
    );
    applyCameraTransform(next);
    if (dragRef.current) {
      dragRef.current.startX = dragRef.current.lastX;
      dragRef.current.startY = dragRef.current.lastY;
      dragRef.current.camX = next.x;
      dragRef.current.camY = next.y;
    }
  }, [applyCameraTransform, flushPendingPan]);

  const flushPendingPinch = useCallback(() => {
    if (pinchFrameRef.current !== null) {
      cancelAnimationFrame(pinchFrameRef.current);
      pinchFrameRef.current = null;
    }
    const pending = pendingPinchRef.current;
    if (!pending) return;
    pendingPinchRef.current = null;
    const panned = {
      ...cameraRef.current,
      x: cameraRef.current.x + pending.dx,
      y: cameraRef.current.y + pending.dy,
    };
    const next = zoomAtPoint(
      panned,
      pending.ratio,
      pending.mid,
      viewportRef.current,
    );
    applyCameraTransform(next);
  }, [applyCameraTransform]);

  const clearPendingFrames = useCallback(() => {
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (panFrameRef.current !== null) {
      cancelAnimationFrame(panFrameRef.current);
      panFrameRef.current = null;
    }
    if (wheelFrameRef.current !== null) {
      cancelAnimationFrame(wheelFrameRef.current);
      wheelFrameRef.current = null;
    }
    if (pinchFrameRef.current !== null) {
      cancelAnimationFrame(pinchFrameRef.current);
      pinchFrameRef.current = null;
    }
    clearWheelSettleTimer();
    pendingPanRef.current = null;
    pendingWheelRef.current = null;
    pendingPinchRef.current = null;
    setInteractingAttr(false);
  }, [clearWheelSettleTimer, setInteractingAttr]);

  const commitIfDirty = useCallback(() => {
    const cur = cameraRef.current;
    const prev = committedCameraRef.current;
    if (cur.x !== prev.x || cur.y !== prev.y || cur.scale !== prev.scale) {
      setCommittedCamera(cur);
    }
  }, [setCommittedCamera]);

  const cancelAnimation = useCallback(() => {
    clearPendingFrames();
    commitIfDirty();
  }, [clearPendingFrames, commitIfDirty]);

  const releasePointerById = useCallback(
    (pointerId: number) => {
      if (!pointersRef.current.has(pointerId)) return;
      const hadMultiTouch = pointersRef.current.size >= 2;
      pointersRef.current.delete(pointerId);

      if (hadMultiTouch && pointersRef.current.size === 2) {
        flushPendingPinch();
        pinchDistanceRef.current = null;
        pinchPrevMidRef.current = null;
      } else if (hadMultiTouch && pointersRef.current.size === 1) {
        flushPendingPinch();
        pinchDistanceRef.current = null;
        pinchPrevMidRef.current = null;
        const [remId, remPt] = Array.from(pointersRef.current.entries())[0]!;
        dragRef.current = {
          pointerId: remId,
          startX: remPt.x,
          startY: remPt.y,
          lastX: remPt.x,
          lastY: remPt.y,
          camX: cameraRef.current.x,
          camY: cameraRef.current.y,
          moved: true,
        };
        setInteractingAttr(true);
        optionsRef.current?.onUserPan?.();
        try {
          containerRef.current?.setPointerCapture(remId);
        } catch {
          // Ignore synthetic pointer events without active capture support.
        }
      } else if (dragRef.current?.pointerId === pointerId) {
        const hadMoved = dragRef.current.moved;
        dragRef.current = null;
        if (hadMoved) {
          flushPendingPan();
          flushPendingWheel();
          if (wheelSettleTimerRef.current === null) {
            setInteractingAttr(false);
            setCommittedCamera(cameraRef.current);
          }
        }
      }

      if (pointersRef.current.size < 2) {
        pinchDistanceRef.current = null;
        pinchPrevMidRef.current = null;
      }
      if (pointersRef.current.size === 0 && suppressClickRef.current) {
        if (suppressClickTimerRef.current !== null) {
          window.clearTimeout(suppressClickTimerRef.current);
        }
        suppressClickTimerRef.current = window.setTimeout(() => {
          suppressClickTimerRef.current = null;
          suppressClickRef.current = false;
        }, 0);
      }
    },
    [
      containerRef,
      flushPendingPan,
      flushPendingPinch,
      flushPendingWheel,
      setCommittedCamera,
      setInteractingAttr,
    ],
  );

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let removeMqListener: (() => void) | undefined;
    if (mq) {
      reducedMotionRef.current = mq.matches;
      const onChange = () => {
        reducedMotionRef.current = mq.matches;
      };
      mq.addEventListener?.("change", onChange);
      removeMqListener = () => mq.removeEventListener?.("change", onChange);
    }

    const onWindowPointerEnd = (e: PointerEvent) =>
      releasePointerById(e.pointerId);

    const onWindowBlur = () => {
      const hadActive =
        Boolean(dragRef.current?.moved) ||
        pointersRef.current.size >= 2 ||
        wheelSettleTimerRef.current !== null;
      if (hadActive) {
        flushPendingPan();
        flushPendingPinch();
        flushPendingWheel();
      }
      pointersRef.current.clear();
      dragRef.current = null;
      pinchDistanceRef.current = null;
      pinchPrevMidRef.current = null;
      suppressClickRef.current = false;
      clearPendingFrames();
      if (hadActive) setCommittedCamera(cameraRef.current);
    };

    window.addEventListener("pointerup", onWindowPointerEnd);
    window.addEventListener("pointercancel", onWindowPointerEnd);
    window.addEventListener("blur", onWindowBlur);
    return () => {
      removeMqListener?.();
      window.removeEventListener("pointerup", onWindowPointerEnd);
      window.removeEventListener("pointercancel", onWindowPointerEnd);
      window.removeEventListener("blur", onWindowBlur);
      if (suppressClickTimerRef.current !== null) {
        window.clearTimeout(suppressClickTimerRef.current);
        suppressClickTimerRef.current = null;
      }
      clearPendingFrames();
    };
  }, [
    clearPendingFrames,
    flushPendingPan,
    flushPendingPinch,
    flushPendingWheel,
    releasePointerById,
    setCommittedCamera,
  ]);

  const getLiveViewport = useCallback((): Viewport => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect && rect.width > 0 && rect.height > 0) {
      const next = { width: rect.width, height: rect.height };
      viewportRef.current = next;
      return next;
    }
    return viewportRef.current;
  }, [containerRef]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = (width: number, height: number) => {
      if (width <= 0 || height <= 0) return;
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
        if (
          !dragRef.current?.moved &&
          pointersRef.current.size < 2 &&
          wheelSettleTimerRef.current === null
        ) {
          setInteractingAttr(false);
        }
      }
      const nextVp = { width, height };
      viewportRef.current = nextVp;
      setViewport(nextVp);
      if (!initializedRef.current) {
        initializedRef.current = true;
        setCommittedCamera(getFitCamera(nextVp));
      } else {
        setCommittedCamera(clampCamera(cameraRef.current, nextVp));
      }
    };

    const rect = el.getBoundingClientRect();
    updateSize(rect.width, rect.height);

    const observer = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (box) updateSize(box.width, box.height);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [containerRef, setCommittedCamera, setInteractingAttr]);

  const animateTo = useCallback(
    (target: CameraState, durationMs = 520) => {
      clearPendingFrames();
      if (reducedMotionRef.current || durationMs <= 0) {
        setCommittedCamera(target);
        return;
      }

      const start = cameraRef.current;
      const startTime = performance.now();
      setInteractingAttr(true);

      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = easeOutCubic(elapsed / durationMs);
        const next: CameraState = {
          x: start.x + (target.x - start.x) * t,
          y: start.y + (target.y - start.y) * t,
          scale: start.scale + (target.scale - start.scale) * t,
        };
        if (elapsed < durationMs) {
          applyCameraTransform(next);
          animFrameRef.current = requestAnimationFrame(step);
        } else {
          animFrameRef.current = null;
          setInteractingAttr(false);
          setCommittedCamera(target);
        }
      };

      animFrameRef.current = requestAnimationFrame(step);
    },
    [
      applyCameraTransform,
      clearPendingFrames,
      setCommittedCamera,
      setInteractingAttr,
    ],
  );

  const flyToPoint = useCallback(
    (
      point: Point,
      targetScale = 1.65,
      insets: FocusInsets = {},
      durationMs = 560,
    ) => {
      const vp = getLiveViewport();
      const target = focusMapPoint(point, vp, targetScale, insets);
      animateTo(target, durationMs);
    },
    [animateTo, getLiveViewport],
  );

  const followPoint = useCallback(
    (
      point: Point,
      insets: FocusInsets = {},
      smoothing = 0.16,
      targetScale?: number,
    ) => {
      clearPendingFrames();
      const vp = getLiveViewport();
      const prev = cameraRef.current;
      const desiredScale = targetScale ?? prev.scale;
      if (reducedMotionRef.current || smoothing >= 1) {
        setCommittedCamera(focusMapPoint(point, vp, desiredScale, insets));
        return;
      }
      const nextScale =
        targetScale !== undefined
          ? prev.scale + (desiredScale - prev.scale) * smoothing
          : prev.scale;
      const target = focusMapPoint(point, vp, nextScale, insets);
      const next = clampCamera(
        {
          x: prev.x + (target.x - prev.x) * smoothing,
          y: prev.y + (target.y - prev.y) * smoothing,
          scale: nextScale,
        },
        vp,
      );
      setCommittedCamera(next);
    },
    [clearPendingFrames, getLiveViewport, setCommittedCamera],
  );

  const resetView = useCallback(() => {
    const vp = getLiveViewport();
    animateTo(getFitCamera(vp), 460);
  }, [animateTo, getLiveViewport]);

  const zoomBy = useCallback(
    (factor: number, center?: Point) => {
      clearPendingFrames();
      optionsRef.current?.onUserZoom?.();
      const vp = getLiveViewport();
      const anchor = center ?? { x: vp.width / 2, y: vp.height / 2 };
      setCommittedCamera(zoomAtPoint(cameraRef.current, factor, anchor, vp));
    },
    [clearPendingFrames, getLiveViewport, setCommittedCamera],
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if (suppressClickTimerRef.current !== null) {
        window.clearTimeout(suppressClickTimerRef.current);
        suppressClickTimerRef.current = null;
      }
      if (pendingPanRef.current) flushPendingPan();
      if (pendingPinchRef.current) flushPendingPinch();
      if (pendingWheelRef.current) flushPendingWheel();
      clearPendingFrames();
      commitIfDirty();
      if (e.pointerType === "mouse") {
        pointersRef.current.clear();
      }
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointersRef.current.size === 1) {
        dragRef.current = {
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          lastX: e.clientX,
          lastY: e.clientY,
          camX: cameraRef.current.x,
          camY: cameraRef.current.y,
          moved: false,
        };
        pinchDistanceRef.current = null;
        pinchPrevMidRef.current = null;
      } else if (pointersRef.current.size === 2) {
        dragRef.current = null;
        const pts = Array.from(pointersRef.current.values());
        const rect = e.currentTarget.getBoundingClientRect();
        pinchDistanceRef.current = Math.hypot(
          pts[1]!.x - pts[0]!.x,
          pts[1]!.y - pts[0]!.y,
        );
        pinchPrevMidRef.current = {
          x: (pts[0]!.x + pts[1]!.x) / 2 - rect.left,
          y: (pts[0]!.y + pts[1]!.y) / 2 - rect.top,
        };
      } else if (pointersRef.current.size > 2) {
        pinchDistanceRef.current = null;
        pinchPrevMidRef.current = null;
      }
    },
    [
      clearPendingFrames,
      commitIfDirty,
      flushPendingPan,
      flushPendingPinch,
      flushPendingWheel,
    ],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!pointersRef.current.has(e.pointerId)) return;
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointersRef.current.size === 2) {
        const pts = Array.from(pointersRef.current.values());
        const dist = Math.hypot(pts[1]!.x - pts[0]!.x, pts[1]!.y - pts[0]!.y);
        const rect = e.currentTarget.getBoundingClientRect();
        const mid = {
          x: (pts[0]!.x + pts[1]!.x) / 2 - rect.left,
          y: (pts[0]!.y + pts[1]!.y) / 2 - rect.top,
        };
        const prevDist = pinchDistanceRef.current;
        const prevMid = pinchPrevMidRef.current;
        if (prevDist && prevDist > 0 && dist > 0) {
          optionsRef.current?.onUserZoom?.();
          const ratio = dist / prevDist;
          const dx = prevMid ? mid.x - prevMid.x : 0;
          const dy = prevMid ? mid.y - prevMid.y : 0;
          const existing = pendingPinchRef.current;
          pendingPinchRef.current = {
            ratio: existing ? existing.ratio * ratio : ratio,
            dx: existing ? existing.dx + dx : dx,
            dy: existing ? existing.dy + dy : dy,
            mid,
          };
          setInteractingAttr(true);
          if (pinchFrameRef.current === null) {
            pinchFrameRef.current = requestAnimationFrame(flushPendingPinch);
          }
        }
        pinchDistanceRef.current = dist;
        pinchPrevMidRef.current = mid;
        suppressClickRef.current = true;
        return;
      }

      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) > 5) {
        drag.moved = true;
        suppressClickRef.current = true;
        setInteractingAttr(true);
        optionsRef.current?.onUserPan?.();
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer events without active capture support.
        }
      }
      if (drag.moved) {
        pendingPanRef.current = { x: drag.camX + dx, y: drag.camY + dy };
        if (panFrameRef.current === null) {
          panFrameRef.current = requestAnimationFrame(flushPendingPan);
        }
      }
    },
    [flushPendingPan, flushPendingPinch, setInteractingAttr],
  );

  const releasePointer = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => releasePointerById(e.pointerId),
    [releasePointerById],
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (!Number.isFinite(e.deltaY) || e.deltaY === 0) return;
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      setInteractingAttr(true);
      optionsRef.current?.onUserZoom?.();
      const rect = el.getBoundingClientRect();
      const deltaScale =
        e.deltaMode === 1
          ? 16
          : e.deltaMode === 2
            ? Math.max(240, rect.height)
            : 1;
      const factor = Math.exp(clamp(-e.deltaY * deltaScale * 0.0018, -4, 4));
      const point = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      const existing = pendingWheelRef.current;
      pendingWheelRef.current = {
        factor: clamp(
          (existing ? existing.factor : 1) * factor,
          MIN_SCALE / MAX_SCALE,
          MAX_SCALE / MIN_SCALE,
        ),
        point,
      };
      if (wheelFrameRef.current === null) {
        wheelFrameRef.current = requestAnimationFrame(flushPendingWheel);
      }
      clearWheelSettleTimer();
      wheelSettleTimerRef.current = window.setTimeout(() => {
        wheelSettleTimerRef.current = null;
        flushPendingWheel();
        if (
          !dragRef.current?.moved &&
          pointersRef.current.size < 2 &&
          animFrameRef.current === null
        ) {
          setInteractingAttr(false);
          setCommittedCamera(cameraRef.current);
        }
      }, 120);
    };

    el.addEventListener("wheel", handleNativeWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleNativeWheel);
  }, [
    containerRef,
    clearWheelSettleTimer,
    flushPendingWheel,
    setCommittedCamera,
    setInteractingAttr,
  ]);

  const shouldIgnoreClick = useCallback(() => suppressClickRef.current, []);

  return {
    viewport,
    camera,
    cameraRef,
    cameraGroupRef,
    subscribeCamera,
    getLiveViewport,
    flyToPoint,
    followPoint,
    cancelAnimation,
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
