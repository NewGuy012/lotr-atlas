import { useEffect, useRef, useState } from "react";
import type { Point } from "../data/types.ts";
import { clamp } from "../lib/camera.ts";
import { type LabelBox, resolveDynamicUnitLabels } from "../lib/mapLabels.ts";
import {
  type NazgulPursuitUnit,
  RING_SANCTUARIES,
  applyWraithKnockback,
  createInitialNazgulPursuit,
  getCursorSanctuary,
  getWraithThreatSummary,
  stepNazgulPursuit,
} from "../lib/wraithPursuit.ts";

export interface WraithKnockbackSignal {
  id: number;
  origin: Point;
  radius: number;
  impulse: number;
}

interface WraithWorldLayerProps {
  eyeOrigin: Point;
  eyeTarget: Point;
  pinScale: number;
  occupiedLabelBoxes?: readonly LabelBox[];
  knockbackSignal?: WraithKnockbackSignal | null;
  onThreatChange?: (isClose: boolean) => void;
  onSanctuaryEnter?: (sanctuaryId: "old-forest" | "rivendell" | "lothlorien") => void;
}

export function WraithWorldLayer({
  eyeOrigin,
  eyeTarget,
  pinScale,
  occupiedLabelBoxes,
  knockbackSignal = null,
  onThreatChange,
  onSanctuaryEnter,
}: WraithWorldLayerProps) {
  const [nazgulUnits, setNazgulUnits] = useState<NazgulPursuitUnit[]>(() =>
    createInitialNazgulPursuit(eyeTarget),
  );

  const eyeTargetRef = useRef(eyeTarget);
  eyeTargetRef.current = eyeTarget;
  const pinScaleRef = useRef(pinScale);
  pinScaleRef.current = pinScale;
  const onThreatChangeRef = useRef(onThreatChange);
  onThreatChangeRef.current = onThreatChange;
  const onSanctuaryEnterRef = useRef(onSanctuaryEnter);
  onSanctuaryEnterRef.current = onSanctuaryEnter;
  const unitsRef = useRef(nazgulUnits);
  unitsRef.current = nazgulUnits;
  const lastIsCloseRef = useRef(false);
  const lastSanctuaryRef = useRef<string | null>(null);
  const lastKnockbackIdRef = useRef<number>(0);

  useEffect(() => {
    if (!knockbackSignal || knockbackSignal.id === lastKnockbackIdRef.current) return;
    lastKnockbackIdRef.current = knockbackSignal.id;
    const pushed = applyWraithKnockback(
      unitsRef.current,
      knockbackSignal.origin,
      knockbackSignal.radius,
      knockbackSignal.impulse,
      eyeTargetRef.current,
    );
    unitsRef.current = pushed.units;
    setNazgulUnits(pushed.units);
  }, [knockbackSignal]);

  const activeSanctuary = getCursorSanctuary(eyeTarget);
  useEffect(() => {
    const nextId = activeSanctuary?.id ?? null;
    if (nextId && nextId !== lastSanctuaryRef.current) {
      onSanctuaryEnterRef.current?.(activeSanctuary!.id);
    }
    lastSanctuaryRef.current = nextId;
  }, [activeSanctuary]);

  useEffect(() => {
    let elapsedSec = 0;
    let lastTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      if (typeof document !== "undefined" && document.hidden) {
        frameId = 0;
        return;
      }
      const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      elapsedSec += dt;

      const nextUnits = stepNazgulPursuit(
        unitsRef.current,
        eyeTargetRef.current,
        dt,
        elapsedSec,
        pinScaleRef.current,
      );
      unitsRef.current = nextUnits;
      setNazgulUnits(nextUnits);

      const { isClose } = getWraithThreatSummary(nextUnits, pinScaleRef.current);
      if (isClose !== lastIsCloseRef.current) {
        lastIsCloseRef.current = isClose;
        onThreatChangeRef.current?.(isClose);
      }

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
      if (lastIsCloseRef.current) {
        lastIsCloseRef.current = false;
        onThreatChangeRef.current?.(false);
      }
    };
  }, []);

  // Compute Eye of Sauron gaze geometry
  const edx = eyeTarget.x - eyeOrigin.x;
  const edy = eyeTarget.y - eyeOrigin.y;
  const edist = Math.hypot(edx, edy) || 1;
  const eux = edx / edist;
  const euy = edy / edist;
  const beamLen = clamp(edist, 90, 960);
  const beamEndX = eyeOrigin.x + eux * beamLen;
  const beamEndY = eyeOrigin.y + euy * beamLen;
  const perpX = -euy * 54;
  const perpY = eux * 54;
  const gazeConePoints = `${eyeOrigin.x},${eyeOrigin.y} ${(beamEndX + perpX).toFixed(1)},${(beamEndY + perpY).toFixed(1)} ${(beamEndX - perpX).toFixed(1)},${(beamEndY - perpY).toFixed(1)}`;
  const eyePupilDx = eux * 4.5;
  const eyePupilDy = euy * 2.1;

  const threat = getWraithThreatSummary(nazgulUnits, pinScale);
  const showConvergenceRing = threat.minDist <= 105 * clamp(pinScale, 0.55, 1.25);

  const isInBombadilGlade = activeSanctuary?.id === "old-forest";
  const wraithLabels = resolveDynamicUnitLabels(
    nazgulUnits.map((wraith) => ({
      id: wraith.id,
      text: wraith.label,
      x: wraith.x,
      y: wraith.y,
      scale: pinScale * (0.92 + wraith.proximity * 0.32),
      fontSize: 8.5,
      baseRadius: 11,
    })),
    occupiedLabelBoxes,
  );

  return (
    <g className="wraith-world-layer" pointerEvents="none">
      {RING_SANCTUARIES.map((s) => (
        <circle
          key={s.id}
          cx={s.coords.x}
          cy={s.coords.y}
          r={s.radius}
          fill={s.id === "old-forest" ? "#ffe37a" : "#9ed2ff"}
          fillOpacity={activeSanctuary?.id === s.id ? 0.16 : 0.05}
          stroke={s.id === "old-forest" ? "#f6d15c" : "#8fc4ff"}
          strokeOpacity={activeSanctuary?.id === s.id ? 0.8 : 0.34}
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
      ))}

      <polygon
        points={gazeConePoints}
        fill="url(#gaze-beam)"
        fillOpacity={isInBombadilGlade ? 0.16 : 1}
      />

      {showConvergenceRing && (
        <g transform={`translate(${eyeTarget.x.toFixed(1)} ${eyeTarget.y.toFixed(1)}) scale(${pinScale})`}>
          <circle
            r={18 + Math.min(6, threat.closeCount) * 1.8}
            fill="#2e0604"
            fillOpacity={0.14 + Math.min(0.22, threat.closeCount * 0.035)}
            stroke="#ff5c38"
            strokeOpacity={0.42 + Math.min(0.42, threat.closeCount * 0.07)}
            strokeWidth="1.35"
            strokeDasharray="4 3"
            className="pin-pulse-ring"
          />
        </g>
      )}

      {nazgulUnits.map((wraith) => {
        const wraithScale = pinScale * (0.92 + wraith.proximity * 0.32);
        const isNear = wraith.proximity >= 0.72;
        const lbl = wraithLabels.get(wraith.id);
        return (
          <g
            key={wraith.id}
            transform={`translate(${wraith.x.toFixed(2)} ${wraith.y.toFixed(2)}) scale(${wraithScale.toFixed(3)})`}
            className={`nazgul-wraith ${isNear ? "is-near" : ""}`}
          >
            <circle
              r="11"
              fill="#1a0909"
              fillOpacity={0.55 + wraith.proximity * 0.25}
              stroke={isNear ? "#ff683b" : "#df3f28"}
              strokeOpacity={0.6 + wraith.proximity * 0.4}
              strokeWidth={1.15 + wraith.proximity * 0.45}
              className="pin-pulse-ring"
            />
            <g transform={`rotate(${wraith.headingDeg.toFixed(1)})`}>
              <path
                d="M -2.8 3 Q 0 10.5 0 15.5 Q 0 10.5 2.8 3 Z"
                fill="#9b1c12"
                fillOpacity={0.32 + wraith.proximity * 0.4}
              />
              <path
                d="M0 -6.5 L4.8 4.2 L0 1.8 L-4.8 4.2 Z"
                fill="#f7ebe4"
                stroke="#8a1a11"
                strokeWidth="0.95"
              />
            </g>
            {lbl && (
              <text
                x={lbl.x}
                y={lbl.y}
                textAnchor={lbl.anchor}
                className={`nazgul-label ${isNear ? "is-near" : ""}`}
              >
                {wraith.label}
              </text>
            )}
          </g>
        );
      })}

      {/* The Lidless Eye of Sauron atop Barad-dûr tracking the cursor */}
      <g transform={`translate(${eyeOrigin.x} ${eyeOrigin.y}) scale(${pinScale * 1.15})`}>
        <circle r="24" fill="url(#eye-corona)" className="eye-corona-pulse" />
        <path
          d="M -14 0 C -7 -9, 7 -9, 14 0 C 7 9, -7 9, -14 0 Z"
          fill="#ff922b"
          stroke="#3b0904"
          strokeWidth="1.4"
        />
        <ellipse cx={eyePupilDx} cy={eyePupilDy} rx="2.3" ry="6.6" fill="#170403" />
      </g>
    </g>
  );
}
