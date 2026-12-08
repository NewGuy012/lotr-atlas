export interface SteppedSequenceCallbacks {
  setStep: (step: number) => void;
  onStart?: () => void;
  onStep?: (step: number, total: number) => void;
  onComplete?: () => void;
  onStop?: () => void;
}

interface SequenceTimerAdapter {
  setIntervalFn: (fn: () => void, ms: number) => number;
  clearIntervalFn: (id: number) => void;
  setTimeoutFn: (fn: () => void, ms: number) => number;
  clearTimeoutFn: (id: number) => void;
}

interface SteppedSequenceOptions {
  total: number;
  stepMs: number;
  holdMs: number;
  timers?: SequenceTimerAdapter;
}

export interface SteppedSequenceController {
  isActive: () => boolean;
  trigger: () => boolean;
  toggle: () => boolean;
  stop: (notify?: boolean) => boolean;
  dispose: () => void;
}

const DEFAULT_TIMERS: SequenceTimerAdapter = {
  setIntervalFn: (fn, ms) => window.setInterval(fn, ms),
  clearIntervalFn: (id) => window.clearInterval(id),
  setTimeoutFn: (fn, ms) => window.setTimeout(fn, ms),
  clearTimeoutFn: (id) => window.clearTimeout(id),
};

/** Orchestrates a timed multi-step map sequence (Beacons, Oathbreakers) with hold reset. */
export function createSteppedSequenceController(
  getCallbacks: () => SteppedSequenceCallbacks,
  options: SteppedSequenceOptions,
): SteppedSequenceController {
  const { total, stepMs, holdMs } = options;
  const timers = options.timers ?? DEFAULT_TIMERS;

  let step = 0;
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

  const isActive = () => step > 0 || intervalId !== null;

  const stop = (notify = true): boolean => {
    const wasActive = isActive() || resetTimeoutId !== null;
    const hadStep = step !== 0;
    clearTimers();
    step = 0;
    if (hadStep) getCallbacks().setStep(0);
    if (wasActive && notify) getCallbacks().onStop?.();
    return wasActive;
  };

  const finishSequence = (cb: SteppedSequenceCallbacks) => {
    if (intervalId !== null) {
      timers.clearIntervalFn(intervalId);
      intervalId = null;
    }
    cb.onComplete?.();
    resetTimeoutId = timers.setTimeoutFn(() => {
      resetTimeoutId = null;
      step = 0;
      getCallbacks().setStep(0);
    }, holdMs);
  };

  const trigger = (): boolean => {
    if (total < 1) return false;
    clearTimers();
    step = 1;
    const cb = getCallbacks();
    cb.setStep(1);
    cb.onStart?.();

    if (total === 1) {
      cb.onStep?.(1, 1);
      finishSequence(cb);
      return true;
    }

    intervalId = timers.setIntervalFn(() => {
      step += 1;
      const stepCb = getCallbacks();
      stepCb.setStep(step);
      stepCb.onStep?.(step, total);
      if (step >= total) finishSequence(stepCb);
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
    step = 0;
  };

  return { isActive, trigger, toggle, stop, dispose };
}
