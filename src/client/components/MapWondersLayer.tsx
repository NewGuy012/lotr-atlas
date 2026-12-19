import { useEffect, useState } from "react";
import {
  AMON_HEN_COORDS,
  CORSAIR_FLEET_COORDS,
  DELVING_BY_ID,
  DWARVEN_DELVINGS,
  GREAT_HORNS,
  HISTORIC_EAGLE_ARCS,
  OATHBREAKERS_STATIONS,
  OATHBREAKERS_TRAIL_PATH,
} from "../data/mapWonders.ts";
import type { DwarvenDelving, GreatHornSpec, Point } from "../data/types.ts";
import { buildUndirectedArcEdges } from "../lib/camera.ts";
import type { DividerMeasurement, DividerWaypoint } from "../lib/dividers.ts";
import {
  type EagleFlightArcSpec,
  sampleEagleFlight,
} from "../lib/eagleRelay.ts";
import type { LabelOffset } from "../lib/mapLabels.ts";
import type { SeatOfSeeingResult } from "../lib/seatOfSeeing.ts";
import { createSvgTriggerProps } from "../lib/svgTrigger.ts";

export const HORN_ACCENT: Record<
  GreatHornSpec["tone"],
  { rim: string; gleam: string }
> = {
  gold: { rim: "#f2c45e", gleam: "#ffe39a" },
  silver: { rim: "#cde8ff", gleam: "#eef7ff" },
  shire: { rim: "#9de07c", gleam: "#d4f7b8" },
};

interface MapWondersLayerProps {
  pinScale: number;
  cursorMapPt: Point | null;
  showSeatOfSeeing: boolean;
  seatState?: SeatOfSeeingResult | null;
  oathbreakersStage: number;
  showHorns: boolean;
  activeHornBurst: { id: string; nonce: number } | null;
  showDelvings: boolean;
  selectedDelvingId: string | null;
  showEagles: boolean;
  activeEagleFlight: {
    arc: EagleFlightArcSpec;
    nonce: number;
    blocked: boolean;
  } | null;
  customEagleOrigin: Point | null;
  dividersActive: boolean;
  dividerWaypoints: readonly DividerWaypoint[];
  dividerMeasurement?: DividerMeasurement | null;
  suppressTriggers?: boolean;
  oathLabels?: ReadonlyMap<string, LabelOffset>;
  bannerLabel?: LabelOffset | null;
  hornLabels?: ReadonlyMap<string, LabelOffset>;
  delvingLabels?: ReadonlyMap<string, LabelOffset>;
  shouldIgnoreClick: () => boolean;
  onSoundHorn?: (horn: GreatHornSpec) => void;
  onSelectDelving?: (delving: DwarvenDelving) => void;
  onLaunchEagleArc?: (arc: EagleFlightArcSpec) => void;
  onTriggerOathbreakers?: () => void;
}

const DELVING_EDGES = buildUndirectedArcEdges(
  DWARVEN_DELVINGS,
  DELVING_BY_ID,
  (d) => d.linkedIds,
  0.14,
  24,
);

export function MapWondersLayer({
  pinScale,
  cursorMapPt,
  showSeatOfSeeing,
  seatState: providedSeatState = null,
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
  dividerMeasurement = null,
  suppressTriggers = false,
  oathLabels,
  bannerLabel,
  hornLabels,
  delvingLabels,
  shouldIgnoreClick,
  onSoundHorn,
  onSelectDelving,
  onLaunchEagleArc,
  onTriggerOathbreakers,
}: MapWondersLayerProps) {
  const [eagleAnim, setEagleAnim] = useState<{
    nonce: number;
    progress: number;
  }>({
    nonce: -1,
    progress: 0,
  });

  useEffect(() => {
    if (!showEagles || !activeEagleFlight) return;
    const { nonce, blocked } = activeEagleFlight;
    const maxProgress = blocked ? 0.56 : 1;
    const mq =
      typeof window !== "undefined"
        ? window.matchMedia?.("(prefers-reduced-motion: reduce)")
        : undefined;
    if (mq?.matches) {
      setEagleAnim({ nonce, progress: maxProgress });
      return;
    }

    const durationMs = blocked ? 1850 : 2800;
    let activeElapsedMs = 0;
    let lastNow = performance.now();
    let frameId = 0;

    const stopLoop = () => {
      if (frameId !== 0) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };

    const tick = (now: number) => {
      frameId = 0;
      if (typeof document !== "undefined" && document.hidden) return;
      activeElapsedMs += Math.max(0, Math.min(100, now - lastNow));
      lastNow = now;
      const ratio = Math.min(1, activeElapsedMs / durationMs);
      setEagleAnim({ nonce, progress: ratio * maxProgress });
      if (ratio < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    const syncLoop = () => {
      if (mq?.matches) {
        stopLoop();
        setEagleAnim({ nonce, progress: maxProgress });
        return;
      }
      if (typeof document !== "undefined" && document.hidden) {
        stopLoop();
        return;
      }
      if (frameId === 0 && activeElapsedMs < durationMs) {
        lastNow = performance.now();
        frameId = requestAnimationFrame(tick);
      }
    };

    syncLoop();
    mq?.addEventListener?.("change", syncLoop);
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", syncLoop);
    }
    return () => {
      stopLoop();
      mq?.removeEventListener?.("change", syncLoop);
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", syncLoop);
      }
    };
  }, [showEagles, activeEagleFlight]);

  const eagleProgress =
    activeEagleFlight && eagleAnim.nonce === activeEagleFlight.nonce
      ? eagleAnim.progress
      : 0;

  const seatState = showSeatOfSeeing ? providedSeatState : null;
  const dividerPolyline =
    dividerWaypoints.length >= 2
      ? dividerWaypoints
          .map((w) => `${w.x.toFixed(1)},${w.y.toFixed(1)}`)
          .join(" ")
      : "";

  const activeBirdFormation = activeEagleFlight
    ? sampleEagleFlight(activeEagleFlight.arc, eagleProgress)
    : null;
  const birdWingPath = activeBirdFormation
    ? `M -7 ${2 + activeBirdFormation.flapPhase * 1.4} Q -3.5 -3.5 0 -1 Q 3.5 -3.5 7 ${2 + activeBirdFormation.flapPhase * 1.4}`
    : "";

  const triggerProps = createSvgTriggerProps(
    shouldIgnoreClick,
    suppressTriggers,
  );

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
            fill={
              seatState.isLookingAtBaradDur
                ? "url(#seat-eye-grad)"
                : "url(#seat-of-seeing-grad)"
            }
          />
          <g
            transform={`translate(${AMON_HEN_COORDS.x} ${AMON_HEN_COORDS.y}) scale(${pinScale})`}
          >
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
        <g
          className="oathbreakers-layer"
          pointerEvents={suppressTriggers ? "none" : undefined}
        >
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

          {OATHBREAKERS_STATIONS.slice(0, oathbreakersStage).map((station) => {
            const lbl = oathLabels?.get(station.id);
            return (
              <g
                key={station.id}
                transform={`translate(${station.coords.x} ${station.coords.y}) scale(${pinScale})`}
                className="oathbreakers-station"
                {...triggerProps(`Oathbreakers station: ${station.name}`, () =>
                  onTriggerOathbreakers?.(),
                )}
              >
                <circle r="10" fill="transparent" />
                <circle
                  r="6.5"
                  fill="#173b36"
                  stroke="#85ffe3"
                  strokeWidth="1.4"
                />
                {lbl && (
                  <text
                    x={lbl.x}
                    y={lbl.y}
                    textAnchor={lbl.anchor}
                    className="oath-station-label"
                  >
                    {station.name}
                  </text>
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
              <path
                d="M-8 3 C-4 6, 4 6, 8 3 L6 -1 L-6 -1 Z"
                fill="#242b33"
                stroke="#9beee0"
                strokeWidth="1"
              />
              <path
                d="M 0 -1 L 0 -12 L 8 -7 L 0 -3 Z"
                fill={oathbreakersStage >= 6 ? "#141d2e" : "#1c1212"}
                stroke={oathbreakersStage >= 6 ? "#f7e3a6" : "#a8362a"}
                strokeWidth="1"
              />
              {oathbreakersStage >= 6 && bannerLabel && (
                <text
                  x={bannerLabel.x}
                  y={bannerLabel.y}
                  textAnchor={bannerLabel.anchor}
                  className="oath-station-label"
                >
                  Banner of Elendil
                </text>
              )}
            </g>
          )}
        </g>
      )}

      {showHorns && (
        <g
          className="great-horns-layer"
          pointerEvents={suppressTriggers ? "none" : undefined}
        >
          {GREAT_HORNS.map((horn) => {
            const bursting = activeHornBurst?.id === horn.id;
            const lbl = hornLabels?.get(horn.id);
            const accent = HORN_ACCENT[horn.tone];
            return (
              <g
                key={horn.id}
                transform={`translate(${horn.coords.x} ${horn.coords.y}) scale(${pinScale})`}
                className={`great-horn-pin tone-${horn.tone}`}
                {...triggerProps(`Sound ${horn.name} (${horn.holder})`, () =>
                  onSoundHorn?.(horn),
                )}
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
                <circle
                  r="8.5"
                  fill="#2b1e10"
                  stroke={accent.rim}
                  strokeWidth="1.6"
                />
                <path
                  d="M-5.2 2.9 C-1.8 2.9, 0.8 1.2, 2.7 -4.4 L5.4 -1.0 C2.6 3.1, -1.0 4.3, -4.8 4.1 Z"
                  fill={accent.gleam}
                />
                {lbl && (
                  <text
                    x={lbl.x}
                    y={lbl.y}
                    textAnchor={lbl.anchor}
                    className="horn-pin-label"
                  >
                    {horn.name}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      )}

      {showDelvings && (
        <g
          className="dwarven-delvings-layer"
          pointerEvents={suppressTriggers ? "none" : undefined}
        >
          {DELVING_EDGES.map((edge) => (
            <g key={edge.key} pointerEvents="none">
              <path
                d={edge.path}
                fill="none"
                stroke="#3d2410"
                strokeOpacity="0.45"
                strokeWidth={4 * pinScale}
                strokeLinecap="round"
              />
              <path
                d={edge.path}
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
            const lbl = delvingLabels?.get(delving.id);
            return (
              <g
                key={delving.id}
                transform={`translate(${delving.coords.x} ${delving.coords.y}) scale(${pinScale})`}
                className={`delving-node-pin ${selected ? "is-selected" : ""}`}
                {...triggerProps(
                  `Inspect Dwarven delving ${delving.name}`,
                  () => onSelectDelving?.(delving),
                )}
              >
                <polygon
                  points="0,-9 8,-3 8,5 0,9 -8,5 -8,-3"
                  fill="#3b2615"
                  stroke={selected ? "#ffe296" : "#d99d55"}
                  strokeWidth={selected ? 2 : 1.4}
                />
                <path
                  d="M-3.5 3.5 V-1 L0 -3.5 L3.5 -1 V3.5"
                  fill="none"
                  stroke="#e9f2ff"
                  strokeWidth="1.2"
                />
                {lbl && (
                  <text
                    x={lbl.x}
                    y={lbl.y}
                    textAnchor={lbl.anchor}
                    className="delving-pin-label"
                  >
                    {delving.name}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      )}

      {showEagles && (
        <g
          className="eagle-relay-layer"
          pointerEvents={suppressTriggers ? "none" : undefined}
        >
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
                    onLaunchEagleArc?.(arc),
                  )}
                >
                  <circle
                    r="8"
                    fill="#2e2418"
                    stroke="#f0d38c"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M-4 1 Q-2 -3 0 -0.5 Q2 -3 4 1"
                    fill="none"
                    stroke="#fff3d6"
                    strokeWidth="1.3"
                  />
                </g>
              </g>
            );
          })}

          {customEagleOrigin && (
            <g
              transform={`translate(${customEagleOrigin.x} ${customEagleOrigin.y}) scale(${pinScale})`}
              pointerEvents="none"
            >
              <circle
                r="5.5"
                fill="#fff0c4"
                stroke="#3d270e"
                strokeWidth="1.3"
              />
            </g>
          )}

          {activeEagleFlight &&
            (activeEagleFlight.blocked ||
              !HISTORIC_EAGLE_ARCS.some(
                (arc) => arc.id === activeEagleFlight.arc.id,
              )) && (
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
                    d={birdWingPath}
                    fill="none"
                    stroke="#fff6dd"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d={birdWingPath}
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
                  <circle
                    r="18"
                    fill="#5e0d08"
                    fillOpacity="0.35"
                    stroke="#ff6338"
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                  />
                  <text
                    y="-18"
                    textAnchor="middle"
                    className="eagle-blocked-label"
                  >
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
          {dividerPolyline && (
            <>
              <polyline
                points={dividerPolyline}
                fill="none"
                stroke="#3b220b"
                strokeOpacity="0.45"
                strokeWidth={4.4 * pinScale}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points={dividerPolyline}
                fill="none"
                stroke="#ffd466"
                strokeWidth={2.3 * pinScale}
                strokeDasharray={`${6 * pinScale} ${3.5 * pinScale}`}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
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
              <circle
                r="7.5"
                fill="#3a240f"
                stroke="#ffd86b"
                strokeWidth="1.8"
              />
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
