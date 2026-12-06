import { useEffect, useRef, useState } from "react";
import type { Point } from "../data/types.ts";
import { clamp } from "../lib/camera.ts";
import {
  type NazgulPursuitUnit,
  createInitialNazgulPursuit,
  getWraithThreatSummary,
  stepNazgulPursuit,
} from "../lib/wraithPursuit.ts";

interface WraithWorldLayerProps {
  eyeOrigin: Point;
  eyeTarget: Point;
  pinScale: number;
  onThreatChange?: (isClose: boolean) => void;
}

export function WraithWorldLayer({
  eyeOrigin,
  eyeTarget,
  pinScale,
  onThreatChange,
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
  const unitsRef = useRef(nazgulUnits);
  unitsRef.current = nazgulUnits;
  const lastIsCloseRef = useRef(false);

  useEffect(() => {
    const startTime = performance.now();
    let lastTime = startTime;
    let frameId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      const elapsedSec = Math.max(0, (now - startTime) / 1000);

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

    frameId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frameId);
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

  return (
    <g className="wraith-world-layer" pointerEvents="none">
      <polygon points={gazeConePoints} fill="url(#gaze-beam)" />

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
            <text y="-11" textAnchor="middle" className={`nazgul-label ${isNear ? "is-near" : ""}`}>
              {wraith.label}
            </text>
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
