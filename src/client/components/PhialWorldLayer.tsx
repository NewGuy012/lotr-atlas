import { useEffect, useRef, useState } from "react";
import { MAP_HEIGHT, MAP_WIDTH } from "../data/geography.ts";
import { PHIAL_SHRINES } from "../data/mapWonders.ts";
import type { Point } from "../data/types.ts";
import { type LabelBox, resolveDynamicUnitLabels } from "../lib/mapLabels.ts";
import {
  PHIAL_LANTERN_RADIUS,
  type PhialCreatureUnit,
  createInitialPhialCreatures,
  getIlluminatedShrines,
  stepPhialCreatures,
} from "../lib/phialLantern.ts";

interface PhialWorldLayerProps {
  lanternTarget: Point;
  pinScale: number;
  occupiedLabelBoxes?: readonly LabelBox[];
  onIlluminateCirithUngol?: () => void;
}

function renderCreatureGlyph(kind: PhialCreatureUnit["kind"]) {
  switch (kind) {
    case "spider":
      return (
        <g>
          <circle cx="0" cy="0" r="3.4" fill="#171019" stroke="#d88cff" strokeWidth="0.9" />
          <path
            d="M-6 -4 L-2 -1 L-6 2 M-6 4 L-2 1 L-5 6 M6 -4 L2 -1 L6 2 M6 4 L2 1 L5 6"
            fill="none"
            stroke="#c678f5"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </g>
      );
    case "balrog":
      return (
        <g>
          <path d="M-4.5 -5 L0 -1 L4.5 -5 L3.2 4 L0 2.5 L-3.2 4 Z" fill="#ff5a28" stroke="#240804" strokeWidth="0.9" />
          <circle cx="0" cy="1" r="2.2" fill="#ffd15c" />
        </g>
      );
    case "watcher":
      return (
        <path
          d="M-6 2 Q-3 -5 0 1 Q3 -5 6 2 M-4 4 Q0 -1 4 4"
          fill="none"
          stroke="#7bc2a8"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      );
    default:
      return (
        <g>
          <path d="M0 -6 L4.6 4.5 L0 2.2 L-4.6 4.5 Z" fill="#231c2e" stroke="#99b6d4" strokeWidth="0.95" />
          <circle cx="-1.3" cy="-1.2" r="0.8" fill="#ffe180" />
          <circle cx="1.3" cy="-1.2" r="0.8" fill="#ffe180" />
        </g>
      );
  }
}

export function PhialWorldLayer({
  lanternTarget,
  pinScale,
  occupiedLabelBoxes,
  onIlluminateCirithUngol,
}: PhialWorldLayerProps) {
  const [creatures, setCreatures] = useState<PhialCreatureUnit[]>(createInitialPhialCreatures);
  const targetRef = useRef(lanternTarget);
  targetRef.current = lanternTarget;
  const unitsRef = useRef(creatures);
  unitsRef.current = creatures;
  const onCirithRef = useRef(onIlluminateCirithUngol);
  onCirithRef.current = onIlluminateCirithUngol;
  const cirithLitRef = useRef(false);

  useEffect(() => {
    let lastTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      if (typeof document !== "undefined" && document.hidden) {
        frameId = 0;
        return;
      }
      const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const prev = unitsRef.current;
      const next = stepPhialCreatures(prev, targetRef.current, dt, PHIAL_LANTERN_RADIUS);
      if (next.some((unit, idx) => unit !== prev[idx])) {
        unitsRef.current = next;
        setCreatures(next);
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
    };
  }, []);

  const illuminated = getIlluminatedShrines(lanternTarget, PHIAL_LANTERN_RADIUS);
  const illuminatedIds = new Set(illuminated.map((s) => s.id));
  const cirithNow = illuminatedIds.has("shrine-cirith-ungol");

  const dynamicLabels = resolveDynamicUnitLabels(
    [
      ...illuminated.map((shrine) => ({
        id: shrine.id,
        text: `✦ ${shrine.name}`,
        x: shrine.coords.x,
        y: shrine.coords.y,
        scale: pinScale,
        fontSize: 8.4,
        baseRadius: 14,
      })),
      ...creatures.map((unit) => ({
        id: unit.id,
        text: unit.name,
        x: unit.x,
        y: unit.y,
        scale: pinScale,
        fontSize: 8.4,
        baseRadius: 11,
      })),
    ],
    occupiedLabelBoxes,
  );

  useEffect(() => {
    if (cirithNow && !cirithLitRef.current) {
      onCirithRef.current?.();
    }
    cirithLitRef.current = cirithNow;
  }, [cirithNow]);

  return (
    <g className="phial-world-layer" pointerEvents="none">
      <defs>
        <radialGradient id="phial-mask-fade" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="1" />
          <stop offset="68%" stopColor="#141414" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>

        <mask
          id="phial-lantern-mask"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width={MAP_WIDTH}
          height={MAP_HEIGHT}
        >
          <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="#ffffff" />
          <circle
            cx={lanternTarget.x}
            cy={lanternTarget.y}
            r={PHIAL_LANTERN_RADIUS * 1.18}
            fill="url(#phial-mask-fade)"
          />
        </mask>

        <radialGradient id="phial-beam-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f5fbff" stopOpacity="0.34" />
          <stop offset="50%" stopColor="#9cd0ff" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#4f83c9" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect
        x="0"
        y="0"
        width={MAP_WIDTH}
        height={MAP_HEIGHT}
        fill="#070a14"
        fillOpacity="0.72"
        mask="url(#phial-lantern-mask)"
      />

      <circle
        cx={lanternTarget.x}
        cy={lanternTarget.y}
        r={PHIAL_LANTERN_RADIUS}
        fill="url(#phial-beam-glow)"
      />
      <circle
        cx={lanternTarget.x}
        cy={lanternTarget.y}
        r={PHIAL_LANTERN_RADIUS * 0.94}
        fill="none"
        stroke="#bfe3ff"
        strokeOpacity="0.52"
        strokeWidth={1.3 * pinScale}
        strokeDasharray={`${5 * pinScale} ${4 * pinScale}`}
      />
      <g transform={`translate(${lanternTarget.x.toFixed(1)} ${lanternTarget.y.toFixed(1)}) scale(${pinScale})`}>
        <path
          d="M 0 -9 L 2.2 -2.2 L 9 0 L 2.2 2.2 L 0 9 L -2.2 2.2 L -9 0 L -2.2 -2.2 Z"
          fill="#eef8ff"
          fillOpacity="0.92"
        />
      </g>

      {PHIAL_SHRINES.map((shrine) => {
        const lit = illuminatedIds.has(shrine.id);
        const lbl = lit ? dynamicLabels.get(shrine.id) : undefined;
        return (
          <g
            key={shrine.id}
            transform={`translate(${shrine.coords.x} ${shrine.coords.y}) scale(${pinScale})`}
            className={`phial-shrine ${lit ? "is-lit" : ""}`}
          >
            <circle
              r={lit ? 13 : 6}
              fill="#a8d8ff"
              fillOpacity={lit ? 0.28 : 0.08}
              stroke="#cde9ff"
              strokeOpacity={lit ? 0.92 : 0.28}
              strokeWidth="1.2"
              className={lit ? "pin-pulse-ring" : undefined}
            />
            <path
              d="M 0 -5 L 1.4 -1.4 L 5 0 L 1.4 1.4 L 0 5 L -1.4 1.4 L -5 0 L -1.4 -1.4 Z"
              fill={lit ? "#ffffff" : "#8fbce6"}
            />
            {lbl && (
              <text
                x={lbl.x}
                y={lbl.y}
                textAnchor={lbl.anchor}
                className="phial-shrine-label"
              >
                ✦ {shrine.name}
              </text>
            )}
          </g>
        );
      })}

      {creatures.map((unit) => {
        const lbl = dynamicLabels.get(unit.id);
        return (
          <g
            key={unit.id}
            transform={`translate(${unit.x.toFixed(2)} ${unit.y.toFixed(2)}) scale(${pinScale})`}
            className={`phial-creature ${unit.fleeIntensity > 0.15 ? "is-fleeing" : ""}`}
          >
            <circle
              r="9.5"
              fill="#140b18"
              fillOpacity="0.64"
              stroke={unit.fleeIntensity > 0.15 ? "#ff9b70" : "#805a94"}
              strokeOpacity="0.72"
              strokeWidth="1"
            />
            <g transform={`rotate(${unit.headingDeg.toFixed(1)})`}>
              {renderCreatureGlyph(unit.kind)}
            </g>
            {lbl && (
              <text
                x={lbl.x}
                y={lbl.y}
                textAnchor={lbl.anchor}
                className="phial-creature-label"
              >
                {unit.name}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}
