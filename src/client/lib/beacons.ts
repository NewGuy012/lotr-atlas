import { BEACON_STATIONS } from "../data/geography.ts";

export interface BeaconSequenceCallbacks {
  setLitCount: (count: number) => void;
  onStart?: () => void;
  onStep?: (step: number, total: number) => void;
  onComplete?: () => void;
  onStop?: () => void;
}

interface BeaconTimerAdapter {
  setIntervalFn: (fn: () => void, ms: number) => number;
  clearIntervalFn: (id: number) => void;
  setTimeoutFn: (fn: () => void, ms: number) => number;
  clearTimeoutFn: (id: number) => void;
}

interface BeaconSequenceOptions {
  total?: number;
  stepMs?: number;
  holdMs?: number;
  timers?: BeaconTimerAdapter;
}

export interface BeaconSequenceController {
  isActive: () => boolean;
  toggle: () => boolean;
  stop: (notify?: boolean) => boolean;
  dispose: () => void;
}

const DEFAULT_TIMERS: BeaconTimerAdapter = {
  setIntervalFn: (fn, ms) => window.setInterval(fn, ms),
  clearIntervalFn: (id) => window.clearInterval(id),
  setTimeoutFn: (fn, ms) => window.setTimeout(fn, ms),
  clearTimeoutFn: (id) => window.clearTimeout(id),
};

export function createBeaconSequenceController(
  getCallbacks: () => BeaconSequenceCallbacks,
  options: BeaconSequenceOptions = {},
): BeaconSequenceController {
  const total = options.total ?? BEACON_STATIONS.length;
  const stepMs = options.stepMs ?? 360;
  const holdMs = options.holdMs ?? 5200;
  const timers = options.timers ?? DEFAULT_TIMERS;

  let litCount = 0;
  let intervalId: number | null = null;
  let resetTimeoutId: number | null = null;

  const clearTimers = () => {
    if (intervalId !== null) {
      timers.clearIntervalFn(intervalId);
      intervalId = null;
    }
    if (resetTimeoutId !== null) {
      timers.clearTimeoutFn(resetTimeoutId);
      resetTimeoutId = null;
    }
  };

  const isActive = () => litCount > 0 || intervalId !== null;

  const stop = (notify = true): boolean => {
    const wasActive = isActive() || resetTimeoutId !== null;
    const hadLit = litCount !== 0;
    clearTimers();
    litCount = 0;
    if (hadLit) getCallbacks().setLitCount(0);
    if (wasActive && notify) getCallbacks().onStop?.();
    return wasActive;
  };

  const finishSequence = (cb: BeaconSequenceCallbacks) => {
    if (intervalId !== null) {
      timers.clearIntervalFn(intervalId);
      intervalId = null;
    }
    cb.onComplete?.();
    resetTimeoutId = timers.setTimeoutFn(() => {
      resetTimeoutId = null;
      litCount = 0;
      getCallbacks().setLitCount(0);
    }, holdMs);
  };

  const toggle = (): boolean => {
    if (isActive()) {
      stop(true);
      return false;
    }
    if (total < 1) return false;

    clearTimers();
    litCount = 1;
    const cb = getCallbacks();
    cb.setLitCount(1);
    cb.onStart?.();

    if (total === 1) {
      cb.onStep?.(1, 1);
      finishSequence(cb);
      return true;
    }

    intervalId = timers.setIntervalFn(() => {
      litCount += 1;
      const stepCb = getCallbacks();
      stepCb.setLitCount(litCount);
      stepCb.onStep?.(litCount, total);
      if (litCount >= total) finishSequence(stepCb);
    }, stepMs);

    return true;
  };

  const dispose = () => {
    clearTimers();
    litCount = 0;
  };

  return { isActive, toggle, stop, dispose };
}
