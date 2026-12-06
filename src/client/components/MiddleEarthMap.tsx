import { useMemo, useState } from "react";
import {
  BEACON_POINTS,
  COAST_RIPPLE_PATHS,
  DEAD_MARSHES_POINTS,
  FOREST_TREES,
  INLAND_LAKES,
  ISLAND_PATHS,
  MAIN_LANDMASS_PATH,
  MAP_HEIGHT,
  MAP_WIDTH,
  MORDOR_PLATEAU_PATH,
  MOUNTAIN_GLYPHS,
  REGION_LABELS,
  RIVER_PATHS,
} from "../data/geography.ts";
import { BATTLES, FACTION_META, LOCATIONS } from "../data/lore.ts";
import type { JourneyRoute, Location, Selection } from "../data/types.ts";
import { type CameraState, clamp } from "../lib/camera.ts";
import { buildSmoothRoutePath, interpolateStops } from "../lib/route.ts";
import { BattleSwordsIcon, CompassRose, LocationGlyph } from "./Heraldry.tsx";

type LabelSide = "top" | "bottom" | "left" | "right";

const LABEL_SIDE: Record<string, LabelSide> = {
  "grey-havens": "left",
  hobbiton: "bottom",
  bree: "top",
  weathertop: "top",
  rivendell: "top",
  moria: "left",
  lothlorien: "right",
  erebor: "top",
  laketown: "bottom",
  "dol-guldur": "bottom",
  fangorn: "right",
  isengard: "left",
  "amon-hen": "right",
  "helms-deep": "left",
  edoras: "bottom",
  "minas-tirith": "left",
  osgiliath: "top",
  "minas-morgul": "right",
  "black-gate": "top",
  "mount-doom": "bottom",
  "barad-dur": "right",
};

const ALWAYS_LABELED_IDS = new Set([
  "grey-havens",
  "hobbiton",
  "rivendell",
  "moria",
  "lothlorien",
  "erebor",
  "isengard",
  "helms-deep",
  "edoras",
  "minas-tirith",
  "black-gate",
  "mount-doom",
  "barad-dur",
]);

function labelPosition(side: LabelSide, offset: number) {
  switch (side) {
    case "top":
      return { x: 0, y: -offset, anchor: "middle" as const };
    case "bottom":
      return { x: 0, y: offset + 5, anchor: "middle" as const };
    case "left":
      return { x: -offset - 2, y: 3.5, anchor: "end" as const };
    case "right":
      return { x: offset + 2, y: 3.5, anchor: "start" as const };
  }
}

interface MiddleEarthMapProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
  camera: CameraState;
  selection: Selection;
  showBattles: boolean;
  ambientFx: boolean;
  activeRoute: JourneyRoute | null;
  routeProgress: number;
  shouldIgnoreClick: () => boolean;
  onSelect: (selection: Selection) => void;
  onSelectRouteStop: (index: number) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  handlers: {
    onPointerDown: (e: React.PointerEvent<SVGSVGElement>) => void;
    onPointerMove: (e: React.PointerEvent<SVGSVGElement>) => void;
    onPointerUp: (e: React.PointerEvent<SVGSVGElement>) => void;
    onPointerCancel: (e: React.PointerEvent<SVGSVGElement>) => void;
  };
}

export function MiddleEarthMap({
  svgRef,
  camera,
  selection,
  showBattles,
  ambientFx,
  activeRoute,
  routeProgress,
  shouldIgnoreClick,
  onSelect,
  onSelectRouteStop,
  onZoomIn,
  onZoomOut,
  onResetView,
  handlers,
}: MiddleEarthMapProps) {
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null);

  const pinScale = clamp(1 / Math.pow(camera.scale, 0.52), 0.56, 1.35);

  const fullRoutePath = useMemo(
    () => (activeRoute ? buildSmoothRoutePath(activeRoute.stops) : ""),
    [activeRoute],
  );

  const traveler = useMemo(
    () => (activeRoute ? interpolateStops(activeRoute.stops, routeProgress) : null),
    [activeRoute, routeProgress],
  );

  const activeRouteLocationId =
    activeRoute && traveler ? activeRoute.stops[traveler.stopIndex]?.locationId : undefined;

  const isSelectedLocation = (loc: Location) =>
    (selection?.kind === "location" && selection.id === loc.id) ||
    activeRouteLocationId === loc.id;

  return (
    <div className="map-stage">
      <svg
        ref={svgRef}
        className="map-svg"
        role="img"
        aria-label="Interactive Third Age Map of Middle-earth"
        {...handlers}
      >
        <defs>
          <radialGradient id="parchment-base" cx="50%" cy="48%" r="72%">
            <stop offset="0%" stopColor="#f5e9ce" />
            <stop offset="58%" stopColor="#ebd8b2" />
            <stop offset="100%" stopColor="#d2b483" />
          </radialGradient>

          <radialGradient id="sea-wash" cx="15%" cy="52%" r="55%">
            <stop offset="0%" stopColor="#b8c4bc" stopOpacity="0.55" />
            <stop offset="65%" stopColor="#d5cfb4" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#ebd8b2" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="mordor-ash" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#725a48" stopOpacity="0.45" />
            <stop offset="65%" stopColor="#94785b" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#ebd8b2" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="ember-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff5d2a" stopOpacity="0.88" />
            <stop offset="45%" stopColor="#c42b16" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#c42b16" stopOpacity="0" />
          </radialGradient>

          <filter id="paper-grain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" result="noise" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.45  0 0 0 0 0.32  0 0 0 0 0.18  0 0 0 0.065 0"
            />
          </filter>

          <g id="mountain-peak">
            <path d="M-11 7 L-1 -9 L11 7" fill="#c7ab7c" fillOpacity="0.7" stroke="#4a3220" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M-1 -9 L2 1 L-4 7" fill="none" stroke="#4a3220" strokeWidth="0.9" strokeOpacity="0.7" />
            <path d="M1 -5 L5 7" stroke="#4a3220" strokeWidth="0.7" strokeOpacity="0.45" />
          </g>

          <g id="tree-canopy">
            <path
              d="M0 -7 C3.5 -6.5, 5.5 -3, 4 0 C5.5 2, 3 4.5, 0 4.5 C-3 4.5, -5.5 2, -4 0 C-5.5 -3, -3.5 -6.5, 0 -7 Z"
              fill="#97a46e"
              fillOpacity="0.65"
              stroke="#463a24"
              strokeWidth="0.8"
            />
            <path d="M0 4.5 V7.5" stroke="#463a24" strokeWidth="0.9" />
          </g>
        </defs>

        <g transform={`translate(${camera.x} ${camera.y}) scale(${camera.scale})`}>
          {/* Base aged parchment folio */}
          <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#parchment-base)" />
          <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#sea-wash)" />

          {/* Faint rhumb / latitude cartographic hairlines */}
          <g stroke="#6b4e35" strokeOpacity="0.1" strokeWidth="0.8" pointerEvents="none">
            <line x1="28" y1="275" x2="1572" y2="275" />
            <line x1="28" y1="550" x2="1572" y2="550" />
            <line x1="28" y1="825" x2="1572" y2="825" />
            <line x1="400" y1="28" x2="400" y2="1072" />
            <line x1="800" y1="28" x2="800" y2="1072" />
            <line x1="1200" y1="28" x2="1200" y2="1072" />
          </g>

          {/* Coastline wave ripples */}
          <g fill="none" stroke="#5f7477" strokeOpacity="0.34" strokeWidth="1.2" strokeDasharray="7 4">
            {COAST_RIPPLE_PATHS.map((d, idx) => (
              <path key={idx} d={d} />
            ))}
          </g>

          {/* Continents & Isles */}
          <path
            d={MAIN_LANDMASS_PATH}
            fill="url(#parchment-base)"
            stroke="#422c1b"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {ISLAND_PATHS.map((d, idx) => (
            <path
              key={idx}
              d={d}
              fill="url(#parchment-base)"
              stroke="#422c1b"
              strokeWidth="1.6"
            />
          ))}

          {/* Mordor volcanic ash wash */}
          <path d={MORDOR_PLATEAU_PATH} fill="url(#mordor-ash)" />

          {/* Inland Seas & Lakes */}
          {INLAND_LAKES.map((lake) => (
            <path
              key={lake.name}
              d={lake.path}
              fill="#a3b5af"
              fillOpacity="0.68"
              stroke="#422c1b"
              strokeWidth="1.4"
            />
          ))}

          {/* Rivers */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {RIVER_PATHS.map((river) => (
              <g key={river.name}>
                <path d={river.path} stroke="#9fb1ab" strokeWidth={river.width + 1.6} strokeOpacity="0.55" />
                <path d={river.path} stroke="#445456" strokeWidth={river.width} strokeOpacity="0.85" />
              </g>
            ))}
          </g>

          {/* Dead Marshes tufts */}
          <g stroke="#5b573b" strokeWidth="1" fill="none" strokeOpacity="0.65">
            {DEAD_MARSHES_POINTS.map((p, idx) => (
              <path
                key={idx}
                d={`M ${p.x - 5} ${p.y} h 10 M ${p.x - 2} ${p.y} l -2 -4 M ${p.x + 2} ${p.y} l 2 -4`}
              />
            ))}
          </g>

          {/* Forests */}
          <g pointerEvents="none">
            {FOREST_TREES.map((tree, idx) => (
              <use
                key={idx}
                href="#tree-canopy"
                transform={`translate(${tree.x} ${tree.y}) scale(${tree.scale})`}
              />
            ))}
          </g>

          {/* Mountain Ranges */}
          <g pointerEvents="none">
            {MOUNTAIN_GLYPHS.map((peak, idx) => (
              <use
                key={idx}
                href="#mountain-peak"
                transform={`translate(${peak.x} ${peak.y}) scale(${peak.scale})`}
              />
            ))}
          </g>

          {/* Calligraphic Region Labels */}
          <g pointerEvents="none">
            {REGION_LABELS.map((label) => (
              <text
                key={label.text}
                x={label.x}
                y={label.y}
                fontSize={label.size}
                textAnchor="middle"
                transform={label.rotate ? `rotate(${label.rotate} ${label.x} ${label.y})` : undefined}
                className={label.sea ? "map-sea-label" : "map-region-label"}
              >
                {label.text}
              </text>
            ))}
          </g>

          {/* Light Ambient Cartographic Animations */}
          {ambientFx && (
            <g pointerEvents="none">
              <ellipse
                cx="1240"
                cy="770"
                rx="118"
                ry="48"
                fill="#3d2c24"
                fillOpacity="0.16"
                className="ambient-mist"
              />
              <circle
                cx="1185"
                cy="736"
                r="26"
                fill="url(#ember-glow)"
                className="mount-doom-ember"
              />
              <polyline
                points={BEACON_POINTS.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="none"
                stroke="#c78a22"
                strokeOpacity="0.32"
                strokeWidth="1.2"
                strokeDasharray="3 4"
              />
              {BEACON_POINTS.map((pt, idx) => (
                <circle
                  key={idx}
                  cx={pt.x}
                  cy={pt.y}
                  r="3.2"
                  fill="#f4b942"
                  className={`beacon-flame beacon-delay-${idx % 4}`}
                />
              ))}
            </g>
          )}

          {/* Active Character / Party Journey Route */}
          {activeRoute && (
            <g className="route-layer">
              <path
                d={fullRoutePath}
                fill="none"
                stroke="#3a2314"
                strokeOpacity="0.28"
                strokeWidth={5 * pinScale}
                strokeLinecap="round"
              />
              <path
                d={fullRoutePath}
                fill="none"
                stroke={activeRoute.color}
                strokeWidth={2.8 * pinScale}
                strokeDasharray={`${7 * pinScale} ${4.5 * pinScale}`}
                strokeLinecap="round"
                className="route-trail-active"
              />

              {activeRoute.stops.map((stop, idx) => {
                const isReached = idx <= Math.floor(routeProgress + 0.05);
                const isCurrent = traveler?.stopIndex === idx;
                return (
                  <g
                    key={`${stop.title}-${idx}`}
                    transform={`translate(${stop.coords.x} ${stop.coords.y}) scale(${pinScale})`}
                    className="route-waypoint"
                    role="button"
                    tabIndex={0}
                    aria-label={`Route stop ${idx + 1}: ${stop.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (shouldIgnoreClick()) return;
                      onSelectRouteStop(idx);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectRouteStop(idx);
                      }
                    }}
                  >
                    <circle
                      r={isCurrent ? 11 : 8}
                      fill={isReached ? activeRoute.color : "#ebd8b2"}
                      stroke="#2a1a0e"
                      strokeWidth="1.4"
                    />
                    <text
                      y="3.5"
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill={isReached ? "#fbf3e2" : "#2a1a0e"}
                    >
                      {idx + 1}
                    </text>
                  </g>
                );
              })}

              {traveler && (
                <g
                  transform={`translate(${traveler.point.x} ${traveler.point.y}) scale(${pinScale})`}
                  pointerEvents="none"
                >
                  <circle
                    r="16"
                    fill="none"
                    stroke={activeRoute.color}
                    strokeWidth="1.8"
                    className="pin-pulse-ring"
                  />
                  <circle
                    r="6.5"
                    fill="#f8d26a"
                    stroke="#2a1a0e"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M-2.5 -2 L4 0 L-2.5 2 Z"
                    fill="#2a1a0e"
                    transform={`rotate(${traveler.headingDeg})`}
                  />
                </g>
              )}
            </g>
          )}

          {/* City, Stronghold & Landmark Pins */}
          <g>
            {LOCATIONS.map((loc) => {
              const selected = isSelectedLocation(loc);
              const hovered = hoveredPinId === loc.id;
              const factionColor = FACTION_META[loc.faction].color;
              const side = LABEL_SIDE[loc.id] ?? "bottom";
              const pos = labelPosition(side, loc.kind === "capital" ? 15 : 13);
              const showLabel =
                selected ||
                hovered ||
                ALWAYS_LABELED_IDS.has(loc.id) ||
                camera.scale >= 1.15;

              return (
                <g
                  key={loc.id}
                  data-map-pin="location"
                  transform={`translate(${loc.coords.x} ${loc.coords.y}) scale(${pinScale})`}
                  className={`map-pin ${selected ? "is-selected" : ""}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${loc.name}, ${loc.region}`}
                  onMouseEnter={() => setHoveredPinId(loc.id)}
                  onMouseLeave={() => setHoveredPinId((prev) => (prev === loc.id ? null : prev))}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (shouldIgnoreClick()) return;
                    onSelect({ kind: "location", id: loc.id });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelect({ kind: "location", id: loc.id });
                    }
                  }}
                >
                  {selected && (
                    <circle
                      r="17"
                      fill="none"
                      stroke="#b5831d"
                      strokeWidth="2"
                      className="pin-pulse-ring"
                    />
                  )}
                  <circle
                    r={loc.kind === "capital" ? 10.5 : 8.5}
                    fill="#f8edd4"
                    stroke={selected ? "#9e2a22" : "#3a2515"}
                    strokeWidth={selected ? 2.2 : 1.5}
                  />
                  <g color={factionColor}>
                    <LocationGlyph kind={loc.kind} />
                  </g>
                  {showLabel && (
                    <text
                      x={pos.x}
                      y={pos.y}
                      textAnchor={pos.anchor}
                      className={`map-pin-label ${selected ? "is-selected" : ""}`}
                    >
                      {loc.name}
                    </text>
                  )}
                </g>
              );
            })}
          </g>

          {/* Toggleable Third Age Battle Markers */}
          {showBattles && (
            <g>
              {BATTLES.map((battle) => {
                const selected = selection?.kind === "battle" && selection.id === battle.id;
                const hovered = hoveredPinId === battle.id;
                const bx = battle.coords.x + 13 * pinScale;
                const by = battle.coords.y - 12 * pinScale;

                return (
                  <g
                    key={battle.id}
                    data-map-pin="battle"
                    transform={`translate(${bx} ${by}) scale(${pinScale * 0.9})`}
                    className={`map-pin battle-pin ${selected ? "is-selected" : ""}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${battle.name} (${battle.date})`}
                    onMouseEnter={() => setHoveredPinId(battle.id)}
                    onMouseLeave={() =>
                      setHoveredPinId((prev) => (prev === battle.id ? null : prev))
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      if (shouldIgnoreClick()) return;
                      onSelect({ kind: "battle", id: battle.id });
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelect({ kind: "battle", id: battle.id });
                      }
                    }}
                  >
                    {selected && (
                      <circle
                        r="14"
                        fill="none"
                        stroke="#9e2a22"
                        strokeWidth="2"
                        className="pin-pulse-ring"
                      />
                    )}
                    <path
                      d="M0 -10 L9 0 L0 10 L-9 0 Z"
                      fill="#8a231c"
                      stroke="#f6ebd2"
                      strokeWidth="1.4"
                    />
                    <g transform="translate(-7 -7)" color="#fbf3e2">
                      <BattleSwordsIcon size={14} />
                    </g>
                    {(selected || hovered) && (
                      <text y="-14" textAnchor="middle" className="map-pin-label battle-label">
                        {battle.name}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {/* Compass Rose & Illuminated Map Cartouche */}
          <CompassRose x={152} y={910} />
          <g transform="translate(275 930)" pointerEvents="none">
            <rect
              x="0"
              y="0"
              width="256"
              height="74"
              rx="3"
              fill="#f1dfc0"
              fillOpacity="0.9"
              stroke="#4a3220"
              strokeWidth="1.5"
            />
            <rect
              x="5"
              y="5"
              width="246"
              height="64"
              fill="none"
              stroke="#8b6914"
              strokeWidth="0.9"
            />
            <text x="128" y="29" textAnchor="middle" className="cartouche-title">
              MIDDLE-EARTH
            </text>
            <text x="128" y="48" textAnchor="middle" className="cartouche-sub">
              THE THIRD AGE · TA 2799–3021
            </text>
            <text x="128" y="61" textAnchor="middle" className="cartouche-meta">
              Westmarch Atlas &amp; Chronicles
            </text>
          </g>

          {/* Subtle paper fiber overlay & decorative double frame */}
          <rect
            x="0"
            y="0"
            width={MAP_WIDTH}
            height={MAP_HEIGHT}
            filter="url(#paper-grain)"
            pointerEvents="none"
          />
          <rect
            x="16"
            y="16"
            width={MAP_WIDTH - 32}
            height={MAP_HEIGHT - 32}
            fill="none"
            stroke="#422c1b"
            strokeWidth="3"
            pointerEvents="none"
          />
          <rect
            x="24"
            y="24"
            width={MAP_WIDTH - 48}
            height={MAP_HEIGHT - 48}
            fill="none"
            stroke="#8b6914"
            strokeWidth="1.1"
            pointerEvents="none"
          />
        </g>
      </svg>

      {/* Bottom-right map navigation controls */}
      <div className="map-controls" role="group" aria-label="Map zoom controls">
        <button type="button" className="map-ctrl-btn" onClick={onZoomIn} title="Zoom in (+)">
          +
        </button>
        <button type="button" className="map-ctrl-btn" onClick={onZoomOut} title="Zoom out (−)">
          −
        </button>
        <button
          type="button"
          className="map-ctrl-btn"
          onClick={onResetView}
          title="Reset Atlas View (0)"
        >
          ⌖
        </button>
      </div>
    </div>
  );
}
