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

/** Viewport-sized 2D canvas synced to the camera transform for ambient FX and pin pulses. */
export function MapAmbientCanvas({
  camera,
  liveCameraRef,
  subscribeCamera,
  scene,
}: MapAmbientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  const cameraPropRef = useRef(camera);
  cameraPropRef.current = camera;

  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const reducedMotionRef = useRef(false);

  const drawFrame = useCallback(
    (camOverride?: CameraState, nowMs = performance.now()) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const { width, height, dpr } = sizeRef.current;
      if (width <= 0 || height <= 0) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const cam = camOverride ?? liveCameraRef?.current ?? cameraPropRef.current;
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
    return () => observer.disconnect();
  }, [drawFrame]);

  useEffect(() => {
    if (!subscribeCamera) return;
    return subscribeCamera((nextCam) => {
      drawFrame(nextCam);
    });
  }, [subscribeCamera, drawFrame]);

  const needsLoop = hasActiveAmbientLoop(scene);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = Boolean(mq?.matches);

    let frameId = 0;

    const stopLoop = () => {
      if (frameId !== 0) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };

    const tick = (now: number) => {
      frameId = 0;
      if (typeof document !== "undefined" && document.hidden) return;
      drawFrame(undefined, now);
      if (needsLoop && !reducedMotionRef.current) {
        frameId = requestAnimationFrame(tick);
      }
    };

    const startOrRender = () => {
      stopLoop();
      drawFrame();
      if (needsLoop && !reducedMotionRef.current && (typeof document === "undefined" || !document.hidden)) {
        frameId = requestAnimationFrame(tick);
      }
    };

    const onReducedMotionChange = () => {
      reducedMotionRef.current = Boolean(mq?.matches);
      startOrRender();
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startOrRender();
    };

    startOrRender();
    mq?.addEventListener?.("change", onReducedMotionChange);
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onVisibilityChange);
    }

    return () => {
      stopLoop();
      mq?.removeEventListener?.("change", onReducedMotionChange);
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onVisibilityChange);
      }
    };
  }, [needsLoop, drawFrame]);

  useEffect(() => {
    drawFrame();
  }, [scene, camera, drawFrame]);

  return <canvas ref={canvasRef} className="map-ambient-canvas" aria-hidden="true" />;
}
