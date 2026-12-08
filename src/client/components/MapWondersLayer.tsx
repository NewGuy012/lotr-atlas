import { useEffect, useState } from "react";
import {
  AMON_HEN_COORDS,
  CORSAIR_FLEET_COORDS,
  DWARVEN_DELVINGS,
  DELVING_BY_ID,
  GREAT_HORNS,
  HISTORIC_EAGLE_ARCS,
  OATHBREAKERS_STATIONS,
  OATHBREAKERS_TRAIL_PATH,
} from "../data/mapWonders.ts";
import type {
  DwarvenDelving,
  GreatHornSpec,
  Point,
} from "../data/types.ts";
import { type DividerWaypoint, measureDividerPath } from "../lib/dividers.ts";
import { type EagleFlightArcSpec, sampleEagleFlight } from "../lib/eagleRelay.ts";
import { evaluateSeatOfSeeing } from "../lib/seatOfSeeing.ts";

interface MapWondersLayerProps {
  pinScale: number;
  cursorMapPt: Point | null;
  isRingMode: boolean;
  showSeatOfSeeing: boolean;
  oathbreakersStage: number;
  showHorns: boolean;
  activeHornBurst: { id: string; nonce: number } | null;
  showDelvings: boolean;
  selectedDelvingId: string | null;
  showEagles: boolean;
  activeEagleFlight: { arc: EagleFlightArcSpec; nonce: number; blocked: boolean } | null;
  customEagleOrigin: Point | null;
  dividersActive: boolean;
  dividerWaypoints: readonly DividerWaypoint[];
  shouldIgnoreClick: () => boolean;
  onSoundHorn: (horn: GreatHornSpec) => void;
  onSelectDelving: (delving: DwarvenDelving) => void;
  onLaunchEagleArc: (arc: EagleFlightArcSpec) => void;
  onTriggerOathbreakers: () => void;
}

const DELVING_EDGES: Array<{ key: string; d: string }> = (() => {
  const seen = new Set<string>();
  const edges: Array<{ key: string; d: string }> = [];
  for (const d of DWARVEN_DELVINGS) {
    for (const targetId of d.linkedIds) {
      const target = DELVING_BY_ID.get(targetId);
      if (!target) continue;
      const key = d.id < target.id ? `${d.id}--${target.id}` : `${target.id}--${d.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const midX = (d.coords.x + target.coords.x) / 2;
      const midY = (d.coords.y + target.coords.y) / 2 - 14;
      edges.push({
        key,
        d: `M ${d.coords.x} ${d.coords.y} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${target.coords.x} ${target.coords.y}`,
      });
    }
  }
  return edges;
})();

export function MapWondersLayer({
  pinScale,
  cursorMapPt,
  isRingMode,
  showSeatOfSeeing,
  oathbreakersStage,
  showHorns,
  activeHornBurst,
  showDelvings,
  selectedDelvingId,
  showEagles,
  activeEagleFlight,
  customEagleOrigin,
  dividersActive,
  dividerWaypoints,
  shouldIgnoreClick,
  onSoundHorn,
  onSelectDelving,
  onLaunchEagleArc,
  onTriggerOathbreakers,
}: MapWondersLayerProps) {
  const [eagleProgress, setEagleProgress] = useState(0);

  useEffect(() => {
    if (!activeEagleFlight) {
      setEagleProgress(0);
      return;
    }
    const maxProgress = activeEagleFlight.blocked ? 0.56 : 1;
    const durationMs = activeEagleFlight.blocked ? 1850 : 2800;
    const start = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / durationMs);
      setEagleProgress(ratio * maxProgress);
      if (ratio < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [activeEagleFlight]);

  const seatState = showSeatOfSeeing
    ? evaluateSeatOfSeeing(cursorMapPt ?? { x: 1018, y: 748 }, isRingMode)
    : null;

  const dividerMeasurement =
    dividersActive && dividerWaypoints.length > 0 ? measureDividerPath(dividerWaypoints) : null;

  const activeBirdFormation = activeEagleFlight
    ? sampleEagleFlight(activeEagleFlight.arc, eagleProgress)
    : null;

  const triggerProps = (label: string, action: () => void) => ({
    role: "button" as const,
    tabIndex: 0,
    "aria-label": label,
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      if (shouldIgnoreClick()) return;
      action();
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        action();
      }
    },
  });

  return (
    <g className="map-wonders-layer">
      <defs>
        <radialGradient id="seat-of-seeing-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe58c" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#e8ae38" stopOpacity="0.04" />
        </radialGradient>
        <radialGradient id="seat-eye-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff6830" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#9e140b" stopOpacity="0.06" />
        </radialGradient>
      </defs>

      {seatState && (
        <g className="seat-of-seeing-layer" pointerEvents="none">
          <circle
            cx={AMON_HEN_COORDS.x}
            cy={AMON_HEN_COORDS.y}
            r={44 * pinScale}
            fill="none"
            stroke={seatState.isLookingAtBaradDur ? "#ff683b" : "#f5cf6e"}
            strokeOpacity="0.55"
            strokeWidth={1.2 * pinScale}
            strokeDasharray={`${4 * pinScale} ${4 * pinScale}`}
          />
          <polygon
            points={seatState.conePoints}
            fill={seatState.isLookingAtBaradDur ? "url(#seat-eye-grad)" : "url(#seat-of-seeing-grad)"}
          />
          <g transform={`translate(${AMON_HEN_COORDS.x} ${AMON_HEN_COORDS.y}) scale(${pinScale})`}>
            <circle
              r="11"
              fill="#2e2112"
              fillOpacity="0.88"
              stroke={seatState.isLookingAtBaradDur ? "#ff6b3d" : "#ffd66b"}
              strokeWidth="1.8"
            />
            <text y="3.5" textAnchor="middle" className="seat-compass-badge">
              {seatState.sector.compass}
            </text>
          </g>
        </g>
      )}

      {oathbreakersStage > 0 && (
        <g className="oathbreakers-layer">
          <path
            d={OATHBREAKERS_TRAIL_PATH}
            fill="none"
            stroke="#5ce8c6"
            strokeOpacity={0.3 + oathbreakersStage * 0.1}
            strokeWidth={3.2 * pinScale}
            strokeDasharray={`${7 * pinScale} ${4 * pinScale}`}
            className="oathbreakers-trail"
            pointerEvents="none"
          />

          {OATHBREAKERS_STATIONS.map((station, idx) => {
            const reached = idx < oathbreakersStage;
            return (
              <g
                key={station.id}
                transform={`translate(${station.coords.x} ${station.coords.y}) scale(${pinScale})`}
                className="oathbreakers-station"
                {...triggerProps(`Oathbreakers station: ${station.name}`, onTriggerOathbreakers)}
              >
                <circle r="10" fill="transparent" />
                {reached && (
                  <>
                    <circle
                      r="13"
                      fill="none"
                      stroke="#78ffdf"
                      strokeWidth="1.5"
                      className="pin-pulse-ring"
                    />
                    <circle r="6.5" fill="#173b36" stroke="#85ffe3" strokeWidth="1.4" />
                    <text y="-12" textAnchor="middle" className="oath-station-label">
                      {station.name}
                    </text>
                  </>
                )}
              </g>
            );
          })}

          {oathbreakersStage >= 5 && (
            <g
              transform={`translate(${CORSAIR_FLEET_COORDS.x} ${CORSAIR_FLEET_COORDS.y}) scale(${pinScale})`}
              pointerEvents="none"
              className="corsair-king-fleet"
            >
              <path d="M-8 3 C-4 6, 4 6, 8 3 L6 -1 L-6 -1 Z" fill="#242b33" stroke="#9beee0" strokeWidth="1" />
              <path
                d="M 0 -1 L 0 -12 L 8 -7 L 0 -3 Z"
                fill={oathbreakersStage >= 6 ? "#141d2e" : "#1c1212"}
                stroke={oathbreakersStage >= 6 ? "#f7e3a6" : "#a8362a"}
                strokeWidth="1"
              />
              {oathbreakersStage >= 6 && (
                <text y="-15" textAnchor="middle" className="oath-station-label">
                  Banner of Elendil
                </text>
              )}
            </g>
          )}
        </g>
      )}

      {showHorns && (
        <g className="great-horns-layer">
          {GREAT_HORNS.map((horn) => {
            const bursting = activeHornBurst?.id === horn.id;
            return (
              <g
                key={horn.id}
                transform={`translate(${horn.coords.x} ${horn.coords.y}) scale(${pinScale})`}
                className={`great-horn-pin tone-${horn.tone}`}
                {...triggerProps(`Sound ${horn.name} (${horn.holder})`, () => onSoundHorn(horn))}
              >
                <circle r="12" fill="transparent" />
                {bursting && (
                  <g key={activeHornBurst.nonce} pointerEvents="none">
                    <circle
                      r={horn.waveRadius / pinScale}
                      fill="none"
                      className={`horn-shockwave wave-1 tone-${horn.tone}`}
                    />
                    <circle
                      r={(horn.waveRadius * 0.72) / pinScale}
                      fill="none"
                      className={`horn-shockwave wave-2 tone-${horn.tone}`}
                    />
                    <circle
                      r={(horn.waveRadius * 0.45) / pinScale}
                      fill="none"
                      className={`horn-shockwave wave-3 tone-${horn.tone}`}
                    />
                  </g>
                )}
                <circle r="8.5" fill="#2b1e10" stroke="#f2c45e" strokeWidth="1.5" />
                <path
                  d="M-4 2.5 C-1 2.5, 2 1, 4.5 -3 L5.5 -1 C2.5 3, -1 4.2, -4 4.2 Z"
                  fill="#ffe39a"
                />
                <text y="-12" textAnchor="middle" className="horn-pin-label">
                  {horn.name}
                </text>
              </g>
            );
          })}
        </g>
      )}

      {showDelvings && (
        <g className="dwarven-delvings-layer">
          {DELVING_EDGES.map((edge) => (
            <g key={edge.key} pointerEvents="none">
              <path
                d={edge.d}
                fill="none"
                stroke="#3d2410"
                strokeOpacity="0.45"
                strokeWidth={4 * pinScale}
                strokeLinecap="round"
              />
              <path
                d={edge.d}
                fill="none"
                stroke="#e09e55"
                strokeOpacity="0.88"
                strokeWidth={1.7 * pinScale}
                strokeDasharray={`${5 * pinScale} ${3.5 * pinScale}`}
                className="delving-mithril-road"
              />
            </g>
          ))}

          {DWARVEN_DELVINGS.map((delving) => {
            const selected = selectedDelvingId === delving.id;
            return (
              <g
                key={delving.id}
                transform={`translate(${delving.coords.x} ${delving.coords.y}) scale(${pinScale})`}
                className={`delving-node-pin ${selected ? "is-selected" : ""}`}
                {...triggerProps(`Inspect Dwarven delving ${delving.name}`, () =>
                  onSelectDelving(delving),
                )}
              >
                {selected && (
                  <circle r="14" fill="none" stroke="#ffd885" strokeWidth="1.8" className="pin-pulse-ring" />
                )}
                <polygon
                  points="0,-9 8,-3 8,5 0,9 -8,5 -8,-3"
                  fill="#3b2615"
                  stroke={selected ? "#ffe296" : "#d99d55"}
                  strokeWidth={selected ? 2 : 1.4}
                />
                <path d="M-3.5 3.5 V-1 L0 -3.5 L3.5 -1 V3.5" fill="none" stroke="#e9f2ff" strokeWidth="1.2" />
                <text y="-12" textAnchor="middle" className="delving-pin-label">
                  {delving.name}
                </text>
              </g>
            );
          })}
        </g>
      )}

      {showEagles && (
        <g className="eagle-relay-layer">
          {HISTORIC_EAGLE_ARCS.map((arc) => {
            const isActive = activeEagleFlight?.arc.id === arc.id;
            return (
              <g key={arc.id}>
                <path
                  d={arc.d}
                  fill="none"
                  stroke={isActive ? "#ffe382" : "#b89b6a"}
                  strokeOpacity={isActive ? 0.92 : 0.56}
                  strokeWidth={(isActive ? 2.6 : 1.7) * pinScale}
                  strokeDasharray={`${6 * pinScale} ${4 * pinScale}`}
                  className="eagle-flight-arc"
                  pointerEvents="none"
                />
                <g
                  transform={`translate(${arc.from.x} ${arc.from.y}) scale(${pinScale})`}
                  className="eagle-arc-trigger"
                  {...triggerProps(`Dispatch Great Eagles: ${arc.label}`, () =>
                    onLaunchEagleArc(arc),
                  )}
                >
                  <circle r="8" fill="#2e2418" stroke="#f0d38c" strokeWidth="1.3" />
                  <path d="M-4 1 Q-2 -3 0 -0.5 Q2 -3 4 1" fill="none" stroke="#fff3d6" strokeWidth="1.3" />
                </g>
              </g>
            );
          })}

          {customEagleOrigin && (
            <g
              transform={`translate(${customEagleOrigin.x} ${customEagleOrigin.y}) scale(${pinScale})`}
              pointerEvents="none"
            >
              <circle r="13" fill="none" stroke="#ffe187" strokeWidth="1.6" className="pin-pulse-ring" />
              <circle r="5.5" fill="#fff0c4" stroke="#3d270e" strokeWidth="1.3" />
            </g>
          )}

          {activeEagleFlight && (
            <path
              d={activeEagleFlight.arc.d}
              fill="none"
              stroke={activeEagleFlight.blocked ? "#ff683b" : "#ffe89e"}
              strokeWidth={2.5 * pinScale}
              strokeDasharray={`${6 * pinScale} ${3.5 * pinScale}`}
              pointerEvents="none"
            />
          )}

          {activeBirdFormation && (
            <g pointerEvents="none">
              {[
                activeBirdFormation.lead,
                activeBirdFormation.leftWing,
                activeBirdFormation.rightWing,
              ].map((bird, idx) => (
                <g
                  key={idx}
                  transform={`translate(${bird.x.toFixed(1)} ${bird.y.toFixed(1)}) rotate(${activeBirdFormation.headingDeg.toFixed(1)}) scale(${(pinScale * (idx === 0 ? 1.15 : 0.85)).toFixed(2)})`}
                >
                  <path
                    d={`M -7 ${2 + activeBirdFormation.flapPhase * 1.4} Q -3.5 -3.5 0 -1 Q 3.5 -3.5 7 ${2 + activeBirdFormation.flapPhase * 1.4}`}
                    fill="none"
                    stroke="#fff6dd"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d={`M -7 ${2 + activeBirdFormation.flapPhase * 1.4} Q -3.5 -3.5 0 -1 Q 3.5 -3.5 7 ${2 + activeBirdFormation.flapPhase * 1.4}`}
                    fill="none"
                    stroke="#4a2e14"
                    strokeWidth="0.9"
                    strokeLinecap="round"
                  />
                </g>
              ))}

              {activeEagleFlight?.blocked && eagleProgress >= 0.45 && (
                <g
                  transform={`translate(${activeBirdFormation.lead.x.toFixed(1)} ${activeBirdFormation.lead.y.toFixed(1)}) scale(${pinScale})`}
                >
                  <circle r="18" fill="#5e0d08" fillOpacity="0.35" stroke="#ff6338" strokeWidth="1.8" className="pin-pulse-ring" />
                  <text y="-18" textAnchor="middle" className="eagle-blocked-label">
                    NO-FLY ZONE · MORDOR
                  </text>
                </g>
              )}
            </g>
          )}
        </g>
      )}

      {dividersActive && (
        <g className="brass-dividers-layer" pointerEvents="none">
          {dividerWaypoints.length >= 2 && (
            <polyline
              points={dividerWaypoints.map((w) => `${w.x.toFixed(1)},${w.y.toFixed(1)}`).join(" ")}
              fill="none"
              stroke="#3b220b"
              strokeOpacity="0.45"
              strokeWidth={4.4 * pinScale}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {dividerWaypoints.length >= 2 && (
            <polyline
              points={dividerWaypoints.map((w) => `${w.x.toFixed(1)},${w.y.toFixed(1)}`).join(" ")}
              fill="none"
              stroke="#ffd466"
              strokeWidth={2.3 * pinScale}
              strokeDasharray={`${6 * pinScale} ${3.5 * pinScale}`}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {dividerWaypoints.length >= 1 && cursorMapPt && (
            <line
              x1={dividerWaypoints[dividerWaypoints.length - 1]!.x}
              y1={dividerWaypoints[dividerWaypoints.length - 1]!.y}
              x2={cursorMapPt.x}
              y2={cursorMapPt.y}
              stroke="#ffe599"
              strokeOpacity="0.62"
              strokeWidth={1.5 * pinScale}
              strokeDasharray={`${4 * pinScale} ${4 * pinScale}`}
            />
          )}

          {dividerMeasurement?.legs.map((leg) => (
            <g
              key={`leg-${leg.index}`}
              transform={`translate(${leg.mid.x.toFixed(1)} ${leg.mid.y.toFixed(1)}) scale(${pinScale})`}
            >
              <text y="-7" textAnchor="middle" className="divider-leg-label">
                {Math.round(leg.miles)} mi
              </text>
            </g>
          ))}

          {dividerWaypoints.map((wp, idx) => (
            <g
              key={`wp-${idx}`}
              transform={`translate(${wp.x.toFixed(1)} ${wp.y.toFixed(1)}) scale(${pinScale})`}
            >
              <circle r="7.5" fill="#3a240f" stroke="#ffd86b" strokeWidth="1.8" />
              <text y="3" textAnchor="middle" className="divider-pin-num">
                {idx + 1}
              </text>
            </g>
          ))}
        </g>
      )}
    </g>
  );
}
