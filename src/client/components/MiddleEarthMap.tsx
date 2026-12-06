import { useMemo, useState } from "react";
import {
  BEACON_POINTS,
  COAST_RIPPLE_PATHS,
  DEAD_MARSHES_POINTS,
  FOREST_TREES,
  FOREST_ZONES,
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
import {
  BIOME_WASHES,
  DETAIL_LABELS,
  ELEVATION_CONTOURS,
  ESCARPMENT_HACHURES,
  ROAD_PATHS,
  TERRAIN_TEXTURES,
  WETLAND_CLUSTERS,
} from "../data/topography.ts";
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
  weathertop: "bottom",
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
  osgiliath: "bottom",
  "minas-morgul": "top",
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
  showTopography: boolean;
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
  showTopography,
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

  const visibleDetailLabels = useMemo(() => {
    if (!showTopography) return [];
    return DETAIL_LABELS.filter((lbl) => {
      if (lbl.tier === "overview") return true;
      if (lbl.tier === "medium") return camera.scale >= 1.02;
      return camera.scale >= 1.48;
    });
  }, [showTopography, camera.scale]);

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
          <radialGradient id="parchment-base" cx="52%" cy="48%" r="74%">
            <stop offset="0%" stopColor="#f6ebd0" />
            <stop offset="56%" stopColor="#ecd8b1" />
            <stop offset="100%" stopColor="#d1b281" />
          </radialGradient>

          <radialGradient id="sea-wash" cx="14%" cy="54%" r="64%">
            <stop offset="0%" stopColor="#a6b7b2" stopOpacity="0.72" />
            <stop offset="55%" stopColor="#c4cbb9" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#ebd8b2" stopOpacity="0.12" />
          </radialGradient>

          <radialGradient id="lake-water" cx="42%" cy="40%" r="65%">
            <stop offset="0%" stopColor="#b9cac3" />
            <stop offset="100%" stopColor="#8fa59f" />
          </radialGradient>

          <radialGradient id="mordor-ash" cx="50%" cy="50%" r="58%">
            <stop offset="0%" stopColor="#5e4738" stopOpacity="0.46" />
            <stop offset="68%" stopColor="#876b50" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#ebd8b2" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="ember-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff5d2a" stopOpacity="0.88" />
            <stop offset="45%" stopColor="#c42b16" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#c42b16" stopOpacity="0" />
          </radialGradient>

          <clipPath id="landmass-clip">
            <path d={MAIN_LANDMASS_PATH} />
          </clipPath>

          <filter id="paper-grain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" result="noise" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.45  0 0 0 0 0.32  0 0 0 0 0.18  0 0 0 0.065 0"
            />
          </filter>

          <filter id="watercolor-wash" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="14" />
          </filter>

          {/* ── Hand-inked Mountain & Hill Variants (sunlit west, shaded east) ── */}
          <g id="peak-alpine">
            <path d="M-11 7 L-1.5 -10 L3 -4 L11 7 Z" fill="#dfc496" fillOpacity="0.85" />
            <path d="M-1.5 -10 L3 -4 L11 7 L-2 7 L1 1 Z" fill="#826341" fillOpacity="0.42" />
            <path
              d="M-11 7 L-1.5 -10 L11 7"
              fill="none"
              stroke="#432b18"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M-1.5 -10 L1 1 L-4 7 M1 -4 L5 7 M3.5 1 L7 7"
              fill="none"
              stroke="#432b18"
              strokeWidth="0.8"
              strokeOpacity="0.62"
            />
          </g>

          <g id="peak-broad">
            <path d="M-13 7 L-4 -7 L0 -3 L5 -8.5 L13 7 Z" fill="#dbc091" fillOpacity="0.82" />
            <path d="M5 -8.5 L13 7 L2 7 L5 -1 Z" fill="#7d5e3c" fillOpacity="0.38" />
            <path
              d="M-13 7 L-4 -7 L0 -3 L5 -8.5 L13 7"
              fill="none"
              stroke="#462e1b"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <path
              d="M-4 -7 L-2 2 L-6 7 M5 -8.5 L4 1 L1 7 M7 -2 L9.5 7"
              fill="none"
              stroke="#462e1b"
              strokeWidth="0.75"
              strokeOpacity="0.58"
            />
          </g>

          <g id="peak-spire">
            <path d="M-9 7 L0 -12 L9 7 Z" fill="#d4b582" fillOpacity="0.86" />
            <path d="M0 -12 L9 7 L-1 7 L1 -1 Z" fill="#6f5133" fillOpacity="0.48" />
            <path
              d="M-9 7 L0 -12 L9 7"
              fill="none"
              stroke="#3b2413"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M0 -12 L1 -1 L-3 7 M2 -5 L5 7"
              fill="none"
              stroke="#3b2413"
              strokeWidth="0.8"
              strokeOpacity="0.65"
            />
          </g>

          <g id="peak-hill">
            <path d="M-10 5 C-5 -3.5, 4 -3.5, 10 5 Z" fill="#cfb27f" fillOpacity="0.58" />
            <path
              d="M-10 5 C-5 -3.5, 4 -3.5, 10 5"
              fill="none"
              stroke="#5c4028"
              strokeWidth="1"
              strokeLinecap="round"
            />
            <path
              d="M1 -1.5 L3.5 4.5 M4 0.5 L6.5 4.5"
              stroke="#5c4028"
              strokeWidth="0.65"
              strokeOpacity="0.52"
            />
          </g>

          <g id="peak-volcano">
            <path d="M-13 8 L-4 -9 L4 -9 L13 8 Z" fill="#70523c" fillOpacity="0.88" />
            <path d="M1 -9 L13 8 L-1 8 L2 -2 Z" fill="#3a2417" fillOpacity="0.52" />
            <path d="M-4 -9 Q0 -7 4 -9" fill="#d94e1f" stroke="#2d190e" strokeWidth="1" />
            <path
              d="M-13 8 L-4 -9 M4 -9 L13 8 M-3 -4 L-6 8 M3 -3 L7 8"
              fill="none"
              stroke="#2b180d"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
          </g>

          {/* ── Hand-inked Varied Woodland Tree Glyphs ── */}
          <g id="tree-oak">
            <path
              d="M0 -6.5 C3.6 -6.2, 5.4 -3, 4 0 C5.2 2, 2.8 4.4, 0 4.4 C-2.8 4.4, -5.2 2, -4 0 C-5.4 -3, -3.6 -6.2, 0 -6.5 Z"
              fill="#84985a"
              fillOpacity="0.76"
              stroke="#3f341f"
              strokeWidth="0.8"
            />
            <path d="M1 -4 C3 -2.5, 3 1.5, 1 3.5" fill="none" stroke="#3f341f" strokeWidth="0.6" strokeOpacity="0.5" />
            <path d="M0 4.4 V7.4" stroke="#3f341f" strokeWidth="0.95" />
          </g>

          <g id="tree-pine">
            <path
              d="M0 -8.5 L3.6 -2.5 L1.8 -2.5 L4.6 3.5 L-4.6 3.5 L-1.8 -2.5 L-3.6 -2.5 Z"
              fill="#62784b"
              fillOpacity="0.82"
              stroke="#342d1c"
              strokeWidth="0.75"
              strokeLinejoin="round"
            />
            <path d="M0 3.5 V7.2" stroke="#342d1c" strokeWidth="0.9" />
          </g>

          <g id="tree-mirk">
            <path
              d="M-1 -7 C2.2 -7.2, 5 -4.4, 4.4 -1.2 C5.6 1.2, 3.6 4.4, 0.2 4.4 C-3.2 4.4, -5.4 1.8, -4.4 -1 C-5.2 -4.2, -3.2 -6.8, -1 -7 Z"
              fill="#4b5e40"
              fillOpacity="0.86"
              stroke="#2a2417"
              strokeWidth="0.8"
            />
            <path d="M0.5 -4.5 C2.8 -3, 3.2 1, 1.2 3.4" fill="none" stroke="#241e12" strokeWidth="0.65" strokeOpacity="0.58" />
            <path d="M0 4.4 V7" stroke="#2a2417" strokeWidth="0.95" />
          </g>

          <g id="tree-mallorn">
            <path
              d="M0 -8 C4.2 -7.2, 5.8 -3.6, 4.2 -0.6 C5.2 1.6, 2.8 4, 0 4 C-2.8 4, -5.2 1.6, -4.2 -0.6 C-5.8 -3.6, -4.2 -7.2, 0 -8 Z"
              fill="#caa74e"
              fillOpacity="0.84"
              stroke="#5c4318"
              strokeWidth="0.75"
            />
            <path d="M0 4 V7.6" stroke="#856835" strokeWidth="0.95" />
          </g>
        </defs>

        <g transform={`translate(${camera.x} ${camera.y}) scale(${camera.scale})`}>
          {/* Base aged parchment & oceanic slate wash */}
          <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#parchment-base)" />
          <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#sea-wash)" />

          {/* Faint cartographic graticule & rhumb hairlines */}
          <g stroke="#6b4e35" strokeOpacity="0.11" strokeWidth="0.8" pointerEvents="none">
            <line x1="28" y1="275" x2="1572" y2="275" />
            <line x1="28" y1="550" x2="1572" y2="550" />
            <line x1="28" y1="825" x2="1572" y2="825" />
            <line x1="400" y1="28" x2="400" y2="1072" />
            <line x1="800" y1="28" x2="800" y2="1072" />
            <line x1="1200" y1="28" x2="1200" y2="1072" />
            <line x1="152" y1="910" x2="620" y2="28" strokeDasharray="3 7" strokeOpacity="0.08" />
            <line x1="152" y1="910" x2="1180" y2="28" strokeDasharray="3 7" strokeOpacity="0.08" />
            <line x1="152" y1="910" x2="1572" y2="410" strokeDasharray="3 7" strokeOpacity="0.08" />
          </g>

          {/* Concentric coastline wave ripples & sea bathymetry */}
          <g fill="none" pointerEvents="none">
            {COAST_RIPPLE_PATHS.map((d, idx) => (
              <path
                key={idx}
                d={d}
                stroke="#4d6266"
                strokeOpacity={idx === 0 ? 0.38 : idx === 1 ? 0.24 : 0.14}
                strokeWidth={idx === 0 ? 1.05 : 0.85}
                strokeDasharray={idx >= 2 ? "6 4" : undefined}
              />
            ))}
          </g>

          {/* Continental Landmass Base */}
          <path d={MAIN_LANDMASS_PATH} fill="url(#parchment-base)" />

          {/* Clipped Terrain Topography, Biomes, Elevation Contours & Surface Relief */}
          <g clipPath="url(#landmass-clip)" pointerEvents="none">
            {/* Soft inner coastal shelf shading */}
            <path
              d={MAIN_LANDMASS_PATH}
              fill="none"
              stroke="#9c7b52"
              strokeOpacity="0.2"
              strokeWidth="12"
            />

            {/* Mordor volcanic ash base */}
            <path d={MORDOR_PLATEAU_PATH} fill="url(#mordor-ash)" />

            {showTopography && (
              <>
                {/* Regional Biome & Elevation Washes */}
                <g filter="url(#watercolor-wash)">
                  {BIOME_WASHES.map((wash) => (
                    <path
                      key={wash.id}
                      d={wash.path}
                      fill={wash.fill}
                      fillOpacity={wash.opacity}
                    />
                  ))}
                </g>

                {/* Stepped Hypsometric Elevation Contours */}
                {ELEVATION_CONTOURS.map((contour, idx) => (
                  <path
                    key={idx}
                    d={contour.path}
                    fill={contour.fill}
                    fillOpacity={contour.fillOpacity}
                    stroke="#5c3f25"
                    strokeOpacity={contour.strokeOpacity}
                    strokeWidth={contour.tier >= 3 ? 0.8 : 0.65}
                  />
                ))}

                {/* Surface Textures: Harad Dunes, Forodwaith Frost, Volcanic Fissures */}
                <g fill="none" stroke="#855f36" strokeWidth="0.95" strokeOpacity="0.34" strokeLinecap="round">
                  {TERRAIN_TEXTURES.desertDunes.map((d, idx) => (
                    <path key={`dune-${idx}`} d={d} />
                  ))}
                </g>
                <g fill="none" stroke="#6e7c7b" strokeWidth="0.85" strokeOpacity="0.32" strokeDasharray="5 3">
                  {TERRAIN_TEXTURES.frostDrift.map((d, idx) => (
                    <path key={`frost-${idx}`} d={d} />
                  ))}
                </g>
                <g fill="none" stroke="#4f2918" strokeWidth="0.9" strokeOpacity="0.42" strokeLinecap="round">
                  {TERRAIN_TEXTURES.volcanicFissures.map((d, idx) => (
                    <path key={`fissure-${idx}`} d={d} />
                  ))}
                </g>

                {/* Escarpment & Gorge Slope Hachures */}
                <g fill="none" stroke="#4a311c" strokeWidth="0.85" strokeOpacity="0.48" strokeLinecap="round">
                  {ESCARPMENT_HACHURES.map((d, idx) => (
                    <path key={`hachure-${idx}`} d={d} />
                  ))}
                </g>
              </>
            )}

            {/* Woodland Ground Tints */}
            {FOREST_ZONES.map((zone) => (
              <ellipse
                key={zone.name}
                cx={zone.cx}
                cy={zone.cy}
                rx={zone.rx + 8}
                ry={zone.ry + 6}
                fill={zone.tint}
                fillOpacity="0.2"
              />
            ))}
          </g>

          {/* Crisp Coastline Ink Border */}
          <path
            d={MAIN_LANDMASS_PATH}
            fill="none"
            stroke="#422c1b"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />

          {/* Islands */}
          {ISLAND_PATHS.map((d, idx) => (
            <path
              key={idx}
              d={d}
              fill="url(#parchment-base)"
              stroke="#422c1b"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          ))}

          {/* Inland Seas & Lakes with Bathymetric Ripples */}
          {INLAND_LAKES.map((lake) => (
            <g key={lake.name}>
              <path
                d={lake.path}
                fill="url(#lake-water)"
                fillOpacity="0.82"
                stroke="#422c1b"
                strokeWidth="1.35"
              />
              {lake.ripplePath && (
                <path
                  d={lake.ripplePath}
                  fill="none"
                  stroke="#496063"
                  strokeOpacity="0.32"
                  strokeWidth="0.75"
                />
              )}
            </g>
          ))}

          {/* Rivers & Tributaries */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {RIVER_PATHS.map((river) => (
              <g key={river.name}>
                <path
                  d={river.path}
                  stroke="#a4b6af"
                  strokeWidth={river.width + 1.4}
                  strokeOpacity={river.tributary ? 0.36 : 0.55}
                />
                <path
                  d={river.path}
                  stroke="#425356"
                  strokeWidth={river.width}
                  strokeOpacity={river.tributary ? 0.72 : 0.88}
                />
              </g>
            ))}
          </g>

          {/* Wetlands, Fens & Dead Marshes */}
          <g stroke="#565436" strokeWidth="0.9" fill="none" strokeOpacity="0.65">
            {DEAD_MARSHES_POINTS.map((p, idx) => (
              <path
                key={`dead-${idx}`}
                d={`M ${p.x - 5} ${p.y} h 10 M ${p.x - 2} ${p.y} l -2 -4 M ${p.x + 2} ${p.y} l 2 -4`}
              />
            ))}
            {WETLAND_CLUSTERS.flatMap((cluster) =>
              cluster.points.map((p, idx) => (
                <path
                  key={`${cluster.name}-${idx}`}
                  d={`M ${p.x - 4.5} ${p.y} h 9 M ${p.x - 1.5} ${p.y} l -1.5 -3.5 M ${p.x + 1.5} ${p.y} l 1.5 -3.5`}
                />
              )),
            )}
          </g>

          {/* Ancient Highways & Passes */}
          {showTopography && (
            <g fill="none" pointerEvents="none" strokeLinecap="round">
              {ROAD_PATHS.map((road) => (
                <g key={road.name}>
                  <path
                    d={road.path}
                    stroke="#f3e4c3"
                    strokeOpacity="0.45"
                    strokeWidth="2.4"
                  />
                  <path
                    d={road.path}
                    stroke="#6b4528"
                    strokeOpacity="0.54"
                    strokeWidth="1.05"
                    strokeDasharray="4.5 3.5"
                  />
                </g>
              ))}
            </g>
          )}

          {/* Forests */}
          <g pointerEvents="none">
            {FOREST_TREES.map((tree, idx) => (
              <use
                key={idx}
                href={`#tree-${tree.variant}`}
                transform={`translate(${tree.x} ${tree.y}) scale(${tree.scale})`}
              />
            ))}
          </g>

          {/* Mountain Ranges & Hills */}
          <g pointerEvents="none">
            {MOUNTAIN_GLYPHS.map((peak, idx) => (
              <use
                key={idx}
                href={`#peak-${peak.variant}`}
                transform={`translate(${peak.x} ${peak.y}) scale(${peak.scale})`}
              />
            ))}
          </g>

          {/* Primary Calligraphic Region Labels */}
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

          {/* Progressive Topographic, Range, River & Landmark Labels */}
          {visibleDetailLabels.length > 0 && (
            <g pointerEvents="none">
              {visibleDetailLabels.map((lbl) => (
                <text
                  key={lbl.text}
                  x={lbl.x}
                  y={lbl.y}
                  textAnchor="middle"
                  transform={lbl.rotate ? `rotate(${lbl.rotate} ${lbl.x} ${lbl.y})` : undefined}
                  className={`map-detail-label map-detail-${lbl.kind} map-tier-${lbl.tier}`}
                >
                  {lbl.text}
                </text>
              ))}
            </g>
          )}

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

          {/* Compass Rose, Illuminated Map Cartouche & Miles Scale Bar */}
          <CompassRose x={152} y={910} />
          <g transform="translate(275 918)" pointerEvents="none">
            <rect
              x="0"
              y="0"
              width="256"
              height="74"
              rx="3"
              fill="#f1dfc0"
              fillOpacity="0.92"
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

          {/* Classic League / Miles Scale Bar (100 miles ≈ 68 map units) */}
          <g transform="translate(267 1012)" pointerEvents="none">
            <text x="136" y="-5" textAnchor="middle" className="scale-bar-heading">
              MILES
            </text>
            <rect x="0" y="0" width="34" height="5" fill="#4a3220" />
            <rect x="34" y="0" width="34" height="5" fill="#f3e4c3" stroke="#4a3220" strokeWidth="0.9" />
            <rect x="68" y="0" width="68" height="5" fill="#4a3220" />
            <rect x="136" y="0" width="68" height="5" fill="#f3e4c3" stroke="#4a3220" strokeWidth="0.9" />
            <rect x="204" y="0" width="68" height="5" fill="#4a3220" />
            <rect x="0" y="0" width="272" height="5" fill="none" stroke="#4a3220" strokeWidth="0.9" />
            <text x="0" y="16" textAnchor="middle" className="scale-bar-label">
              0
            </text>
            <text x="34" y="16" textAnchor="middle" className="scale-bar-label">
              50
            </text>
            <text x="68" y="16" textAnchor="middle" className="scale-bar-label">
              100
            </text>
            <text x="136" y="16" textAnchor="middle" className="scale-bar-label">
              200
            </text>
            <text x="204" y="16" textAnchor="middle" className="scale-bar-label">
              300
            </text>
            <text x="272" y="16" textAnchor="middle" className="scale-bar-label">
              400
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

      {/* Bottom-left map navigation controls */}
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
