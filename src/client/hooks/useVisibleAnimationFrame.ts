import { useEffect, useRef } from "react";
import { clamp } from "../lib/camera.ts";

interface VisibleAnimationFrameOptions {
  enabled?: boolean;
  resetKey?: string | number;
  onReducedMotion?: () => void;
}

export function useVisibleAnimationFrame(
  onFrame: (dt: number, elapsedSec: number) => boolean | void,
  options: VisibleAnimationFrameOptions = {},
): void {
  const { enabled = true, resetKey = 0 } = options;
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;
  const onReducedMotionRef = useRef(options.onReducedMotion);
  onReducedMotionRef.current = options.onReducedMotion;

  useEffect(() => {
    if (!enabled) return;
    const mq =
      typeof window !== "undefined"
        ? window.matchMedia?.("(prefers-reduced-motion: reduce)")
        : undefined;
    let reducedMotion = Boolean(mq?.matches);
    let elapsedSec = 0;
    let lastTime = performance.now();
    let frameId = 0;
    let completed = false;

    const shouldRun = () =>
      !completed &&
      !reducedMotion &&
      (typeof document === "undefined" || !document.hidden);

    const stopLoop = () => {
      if (frameId !== 0) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };

    const tick = (now: number) => {
      if (!shouldRun()) {
        frameId = 0;
        return;
      }
      const dt = clamp((now - lastTime) / 1000, 0, 0.1);
      lastTime = now;
      elapsedSec += dt;
      const keepRunning = onFrameRef.current(dt, elapsedSec);
      if (keepRunning === false) {
        completed = true;
        frameId = 0;
        return;
      }
      frameId = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (reducedMotion) {
        stopLoop();
        onReducedMotionRef.current?.();
        return;
      }
      if (!shouldRun()) {
        stopLoop();
        return;
      }
      if (frameId === 0) {
        lastTime = performance.now();
        frameId = requestAnimationFrame(tick);
      }
    };

    const onReducedMotionChange = () => {
      reducedMotion = Boolean(mq?.matches);
      syncLoop();
    };

    syncLoop();
    mq?.addEventListener?.("change", onReducedMotionChange);
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", syncLoop);
    }
    return () => {
      stopLoop();
      mq?.removeEventListener?.("change", onReducedMotionChange);
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", syncLoop);
      }
    };
  }, [enabled, resetKey]);
}
