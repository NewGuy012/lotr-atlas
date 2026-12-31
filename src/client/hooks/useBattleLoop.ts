import { useEffect } from "react";
import type { BattleScenario, BattleState } from "../data/types.ts";
import { BATTLE_PLAYBACK_PACE, stepBattleState } from "../lib/battleSim.ts";

export const BATTLE_FIXED_DT = 1 / 60;
const BATTLE_MAX_FRAME_DT = 0.1;
const BATTLE_MAX_SUBSTEPS = 6;

/** Advances a mutable battle simulation deterministically using a fixed-timestep accumulator. */
export function advanceBattleAccumulator(
  accumulator: number,
  rawFrameSec: number,
  step: (fixedDt: number) => void,
): number {
  const clampedFrame = Math.min(
    BATTLE_MAX_FRAME_DT,
    Math.max(0, Number.isFinite(rawFrameSec) ? rawFrameSec : 0),
  );
  let acc = accumulator + clampedFrame * BATTLE_PLAYBACK_PACE;
  let steps = 0;
  while (acc >= BATTLE_FIXED_DT && steps < BATTLE_MAX_SUBSTEPS) {
    step(BATTLE_FIXED_DT);
    acc -= BATTLE_FIXED_DT;
    steps += 1;
  }
  if (steps === BATTLE_MAX_SUBSTEPS && acc > BATTLE_FIXED_DT) {
    acc = 0;
  }
  return acc;
}

interface UseBattleLoopOptions {
  open: boolean;
  playing: boolean;
  paused: boolean;
  ambientFx?: boolean;
  simRef: React.MutableRefObject<BattleState | null>;
  scenario: BattleScenario;
  flushBattleSounds: (state: BattleState) => void;
  clearTransientUi: () => void;
  drawFrame: () => void;
  onHudSync: (state: BattleState) => void;
  reportIfComplete: (state: BattleState) => void;
}

export function useBattleLoop({
  open,
  playing,
  paused,
  ambientFx = true,
  simRef,
  scenario,
  flushBattleSounds,
  clearTransientUi,
  drawFrame,
  onHudSync,
  reportIfComplete,
}: UseBattleLoopOptions): void {
  useEffect(() => {
    if (!open || !playing || paused || typeof window === "undefined") return;
    let lastTime = performance.now();
    let lastHudSync = lastTime;
    let accumulator = 0;
    let frameId = 0;

    const tick = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;

      const state = simRef.current;
      if (!state) return;
      const prevPhase = state.phase;
      const prevPhase2 = state.phase2Triggered;
      const prevPhase3 = state.phase3Triggered;
      const prevCutInId = state.cutIn?.id ?? null;

      let scaledDt = rawDt;
      if (ambientFx && state.hitstopTimerSec > 0) {
        state.hitstopTimerSec = Math.max(0, state.hitstopTimerSec - rawDt);
        scaledDt = rawDt * 0.35;
      } else if (!ambientFx && state.hitstopTimerSec > 0) {
        state.hitstopTimerSec = 0;
      }

      accumulator = advanceBattleAccumulator(
        accumulator,
        scaledDt,
        (fixedDt) => {
          if (state.phase === "playing" && !state.paused) {
            stepBattleState(state, fixedDt, scenario);
          }
        },
      );
      flushBattleSounds(state);
      if (state.phase !== "playing" && prevPhase === "playing") {
        clearTransientUi();
      }
      drawFrame();

      const phaseChanged =
        state.phase !== prevPhase ||
        state.phase2Triggered !== prevPhase2 ||
        state.phase3Triggered !== prevPhase3 ||
        (state.cutIn?.id ?? null) !== prevCutInId;
      if (phaseChanged || now - lastHudSync >= 100) {
        lastHudSync = now;
        onHudSync(state);
      }

      reportIfComplete(state);

      if (state.phase === "playing") {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [
    open,
    playing,
    paused,
    ambientFx,
    simRef,
    scenario,
    flushBattleSounds,
    clearTransientUi,
    drawFrame,
    onHudSync,
    reportIfComplete,
  ]);
}
