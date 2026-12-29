import { useCallback, useEffect, useRef } from "react";
import type { CameraState } from "../lib/camera.ts";
import {
  type MapAmbientScene,
  hasActiveAmbientLoop,
  renderMapAmbientFrame,
} from "../lib/mapAmbientRenderer.ts";

interface MapAmbientCanvasProps {
  camera: CameraState;
  liveCameraRef?: React.RefObject<CameraState>;
  subscribeCamera?: (listener: (cam: CameraState) => void) => () => void;
  scene: MapAmbientScene;
}

function isReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
  );
}

/** Viewport-sized 2D canvas synced to the camera transform for ambient FX and pin pulses. */
export function MapAmbientCanvas({
  camera,
  liveCameraRef,
  subscribeCamera,
  scene,
}: MapAmbientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  const cameraPropRef = useRef(camera);
  cameraPropRef.current = camera;

  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const reducedMotionRef = useRef(isReducedMotion());
  const loopFrameIdRef = useRef(0);
  const loopTickRef = useRef<((now: number) => void) | null>(null);
  const loopRunningRef = useRef(false);
  const mountedSceneEffectRef = useRef(false);

  const drawFrame = useCallback(
    (camOverride?: CameraState, nowMs = performance.now()) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const { width, height, dpr } = sizeRef.current;
      if (width <= 0 || height <= 0) return;
      const ctx = (ctxRef.current ??= canvas.getContext("2d"));
      if (!ctx) return;
      const cam =
        camOverride ?? liveCameraRef?.current ?? cameraPropRef.current;
      renderMapAmbientFrame(
        ctx,
        width,
        height,
        dpr,
        cam,
        sceneRef.current,
        nowMs / 1000,
        reducedMotionRef.current,
      );
    },
    [liveCameraRef],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const syncCanvasSize = () => {
      reducedMotionRef.current = isReducedMotion();
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        sizeRef.current = { width: 0, height: 0, dpr: sizeRef.current.dpr };
        return;
      }
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      sizeRef.current = { width, height, dpr };
      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      drawFrame();
    };

    syncCanvasSize();
    const observer = new ResizeObserver(syncCanvasSize);
    observer.observe(canvas);
    const dprQuery = window.matchMedia?.(
      `(resolution: ${window.devicePixelRatio || 1}dppx)`,
    );
    dprQuery?.addEventListener?.("change", syncCanvasSize);
    return () => {
      observer.disconnect();
      dprQuery?.removeEventListener?.("change", syncCanvasSize);
      ctxRef.current = null;
    };
  }, [drawFrame]);

  useEffect(() => {
    if (!subscribeCamera) return;
    return subscribeCamera((nextCam) => {
      drawFrame(nextCam);
      if (loopRunningRef.current && loopTickRef.current) {
        if (loopFrameIdRef.current !== 0)
          cancelAnimationFrame(loopFrameIdRef.current);
        loopFrameIdRef.current = requestAnimationFrame(loopTickRef.current);
      }
    });
  }, [subscribeCamera, drawFrame]);

  const needsLoop = hasActiveAmbientLoop(scene);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = isReducedMotion();

    const stopLoop = () => {
      loopRunningRef.current = false;
      if (loopFrameIdRef.current !== 0) {
        cancelAnimationFrame(loopFrameIdRef.current);
        loopFrameIdRef.current = 0;
      }
    };

    const tick = (now: number) => {
      loopFrameIdRef.current = 0;
      if (typeof document !== "undefined" && document.hidden) {
        loopRunningRef.current = false;
        return;
      }
      drawFrame(undefined, now);
      if (needsLoop && !reducedMotionRef.current) {
        loopRunningRef.current = true;
        loopFrameIdRef.current = requestAnimationFrame(tick);
      } else {
        loopRunningRef.current = false;
      }
    };
    loopTickRef.current = tick;

    const syncLoop = (redraw: boolean) => {
      stopLoop();
      if (redraw) drawFrame();
      if (
        needsLoop &&
        !reducedMotionRef.current &&
        (typeof document === "undefined" || !document.hidden)
      ) {
        loopRunningRef.current = true;
        loopFrameIdRef.current = requestAnimationFrame(tick);
      }
    };

    const onReducedMotionChange = () => {
      reducedMotionRef.current = Boolean(mq?.matches);
      syncLoop(true);
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else syncLoop(true);
    };

    syncLoop(false);
    mq?.addEventListener?.("change", onReducedMotionChange);
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onVisibilityChange);
    }

    return () => {
      stopLoop();
      loopTickRef.current = null;
      mq?.removeEventListener?.("change", onReducedMotionChange);
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onVisibilityChange);
      }
    };
  }, [needsLoop, drawFrame]);

  useEffect(() => {
    if (!mountedSceneEffectRef.current) {
      mountedSceneEffectRef.current = true;
      return;
    }
    if (!needsLoop || reducedMotionRef.current) {
      drawFrame();
    }
  }, [scene, camera, needsLoop, drawFrame]);

  return (
    <canvas ref={canvasRef} className="map-ambient-canvas" aria-hidden="true" />
  );
}
