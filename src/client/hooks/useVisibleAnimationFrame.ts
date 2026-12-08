import { useEffect, useRef } from "react";
import { clamp } from "../lib/camera.ts";

export function useVisibleAnimationFrame(onFrame: (dt: number, elapsedSec: number) => void): void {
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;

  useEffect(() => {
    let elapsedSec = 0;
    let lastTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      if (typeof document !== "undefined" && document.hidden) {
        frameId = 0;
        return;
      }
      const dt = clamp((now - lastTime) / 1000, 0, 0.1);
      lastTime = now;
      elapsedSec += dt;
      onFrameRef.current(dt, elapsedSec);
      frameId = requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (frameId === 0 && (typeof document === "undefined" || !document.hidden)) {
        lastTime = performance.now();
        frameId = requestAnimationFrame(tick);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden && frameId !== 0) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      } else if (!document.hidden) {
        schedule();
      }
    };

    schedule();
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onVisibilityChange);
    }
    return () => {
      if (frameId !== 0) cancelAnimationFrame(frameId);
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onVisibilityChange);
      }
    };
  }, []);
}
