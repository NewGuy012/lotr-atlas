export interface OathbreakersCallbacks {
  setStage: (stage: number) => void;
  onStart?: () => void;
  onStep?: (stage: number, total: number) => void;
  onComplete?: () => void;
  onStop?: () => void;
}

interface OathbreakersTimerAdapter {
  setIntervalFn: (fn: () => void, ms: number) => number;
  clearIntervalFn: (id: number) => void;
  setTimeoutFn: (fn: () => void, ms: number) => number;
  clearTimeoutFn: (id: number) => void;
}

interface OathbreakersOptions {
  total?: number;
  stepMs?: number;
  holdMs?: number;
  timers?: OathbreakersTimerAdapter;
}

export interface OathbreakersController {
  isActive: () => boolean;
  toggle: () => boolean;
  trigger: () => boolean;
  stop: (notify?: boolean) => boolean;
  dispose: () => void;
}

const DEFAULT_TIMERS: OathbreakersTimerAdapter = {
  setIntervalFn: (fn, ms) => window.setInterval(fn, ms),
  clearIntervalFn: (id) => window.clearInterval(id),
  setTimeoutFn: (fn, ms) => window.setTimeout(fn, ms),
  clearTimeoutFn: (id) => window.clearTimeout(id),
};

/** Orchestrates the 6-stage spectral march from Dunharrow through Pelargir to the Harlond. */
export function createOathbreakersController(
  getCallbacks: () => OathbreakersCallbacks,
  options: OathbreakersOptions = {},
): OathbreakersController {
  const total = options.total ?? 6;
  const stepMs = options.stepMs ?? 580;
  const holdMs = options.holdMs ?? 5800;
  const timers = options.timers ?? DEFAULT_TIMERS;

  let stage = 0;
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

  const isActive = () => stage > 0 || intervalId !== null;

  const stop = (notify = true): boolean => {
    const wasActive = isActive() || resetTimeoutId !== null;
    const hadStage = stage !== 0;
    clearTimers();
    stage = 0;
    if (hadStage) getCallbacks().setStage(0);
    if (wasActive && notify) getCallbacks().onStop?.();
    return wasActive;
  };

  const finishSequence = (cb: OathbreakersCallbacks) => {
    if (intervalId !== null) {
      timers.clearIntervalFn(intervalId);
      intervalId = null;
    }
    cb.onComplete?.();
    resetTimeoutId = timers.setTimeoutFn(() => {
      resetTimeoutId = null;
      stage = 0;
      getCallbacks().setStage(0);
    }, holdMs);
  };

  const trigger = (): boolean => {
    if (total < 1) return false;
    clearTimers();
    stage = 1;
    const cb = getCallbacks();
    cb.setStage(1);
    cb.onStart?.();

    if (total === 1) {
      cb.onStep?.(1, 1);
      finishSequence(cb);
      return true;
    }

    intervalId = timers.setIntervalFn(() => {
      stage += 1;
      const stepCb = getCallbacks();
      stepCb.setStage(stage);
      stepCb.onStep?.(stage, total);
      if (stage >= total) finishSequence(stepCb);
    }, stepMs);

    return true;
  };

  const toggle = (): boolean => {
    if (isActive()) {
      stop(true);
      return false;
    }
    return trigger();
  };

  const dispose = () => {
    clearTimers();
    stage = 0;
  };

  return { isActive, toggle, trigger, stop, dispose };
}
