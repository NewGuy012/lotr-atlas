import { useMemo, useState } from "react";
import {
  BEACON_STATIONS,
  COAST_RIPPLE_PATHS,
  DEAD_MARSHES_POINTS,
  EASTER_EGG_COORDS,
  FOREST_TREES,
  FOREST_ZONES,
  INLAND_LAKES,
  ISLAND_PATHS,
  MAIN_LANDMASS_PATH,
  MAP_HEIGHT,
  MAP_WIDTH,
  MOON_INSCRIPTIONS,
  MOON_SECRET_PATHS,
  MORDOR_PLATEAU_PATH,
  MOUNTAIN_GLYPHS,
  NAZGUL_POINTS,
  REGION_LABELS,
  RIVER_PATHS,
  SECRET_PUZZLE_COORDS,
  STARFIELD_POINTS,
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
import { getManeuverAnchor } from "../data/battleTactics.ts";
import { BATTLES, FACTION_META, LOCATIONS } from "../data/lore.ts";
import { PALANTIRI, PALANTIR_BY_ID } from "../data/palantiri.ts";
import { isChoiceAvailable } from "../data/quest.ts";
import type {
  BattleTactic,
  JourneyRoute,
  Location,
  MapLens,
  PalantirId,
  Point,
  QuestChoice,
  QuestFlag,
  QuestNode,
  RiddlePuzzleId,
  Selection,
  TimelinePartyId,
  TimelineSnapshot,
} from "../data/types.ts";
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

const PARTY_CLUSTER_OFFSETS: Record<TimelinePartyId, Point> = {
  "frodo-sam": { x: -1, y: -1 },
  "three-hunters": { x: 1, y: -1 },
  gandalf: { x: -1, y: 1 },
  "merry-pippin": { x: 1, y: 1 },
};

const PALANTIR_LEY_EDGES: Array<{ key: string; path: string; perilous: boolean }> = (() => {
  const seen = new Set<string>();
  const edges: Array<{ key: string; path: string; perilous: boolean }> = [];
  for (const a of PALANTIRI) {
    for (const targetId of a.linkedIds) {
      const b = PALANTIR_BY_ID.get(targetId);
      if (!b) continue;
      const key = a.id < b.id ? `${a.id}--${b.id}` : `${b.id}--${a.id}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const dx = b.coords.x - a.coords.x;
      const dy = b.coords.y - a.coords.y;
      const dist = Math.hypot(dx, dy) || 1;
      const bend = Math.min(26, dist * 0.14);
      const cx = (a.coords.x + b.coords.x) / 2 - (dy / dist) * bend;
      const cy = (a.coords.y + b.coords.y) / 2 + (dx / dist) * bend;
      edges.push({
        key,
        path: `M ${a.coords.x} ${a.coords.y} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.coords.x} ${b.coords.y}`,
        perilous: Boolean(a.perilous || b.perilous),
      });
    }
  }
  return edges;
})();

export interface QuestMapOverlay {
  currentNode: QuestNode;
  trailPoints: Point[];
  flags: ReadonlySet<QuestFlag>;
  hoveredChoiceId: string | null;
  onChoose: (choice: QuestChoice) => void;
}

export interface BattleTacticOverlay {
  tactic: BattleTactic;
  phaseIndex: number;
}

export interface EasterEggFlags {
  shipSailing: boolean;
  volcanoErupting: boolean;
  compassSpinning: boolean;
  smokePuffing: boolean;
  eaglesSoaring: boolean;
  morgulBeaming?: boolean;
  leavesDrifting?: boolean;
  isenFlooding?: boolean;
  dragonSmoking?: boolean;
  durinSolved: boolean;
  gollumSolved: boolean;
}

interface MiddleEarthMapProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
  camera: CameraState;
  selection: Selection;
  lens: MapLens;
  showBattles: boolean;
  showTopography: boolean;
  ambientFx: boolean;
  activeRoute: JourneyRoute | null;
  routeProgress: number;
  timelineSnapshot: TimelineSnapshot | null;
  focusParty: TimelinePartyId | "all";
  questOverlay: QuestMapOverlay | null;
  battleTacticOverlay?: BattleTacticOverlay | null;
  showPalantiri?: boolean;
  activePalantirId?: PalantirId | null;
  beaconLitCount: number;
  easterEggs: EasterEggFlags;
  shouldIgnoreClick: () => boolean;
  onSelect: (selection: Selection) => void;
  onSelectPalantir?: (id: PalantirId) => void;
  onSelectRouteStop: (index: number) => void;
  onSelectTimelineParty: (party: TimelinePartyId) => void;
  onTriggerBeacons: () => void;
  onTriggerShip: () => void;
  onTriggerVolcano: () => void;
  onTriggerCompass: () => void;
  onTriggerSmoke: () => void;
  onTriggerEagles: () => void;
  onTriggerMorgul?: () => void;
  onTriggerLeaves?: () => void;
  onTriggerFlood?: () => void;
  onTriggerDragonSmoke?: () => void;
  onOpenRiddle: (id: RiddlePuzzleId) => void;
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
  lens,
  showBattles,
  showTopography,
  ambientFx,
  activeRoute,
  routeProgress,
  timelineSnapshot,
  focusParty,
  questOverlay,
  battleTacticOverlay = null,
  showPalantiri = false,
  activePalantirId = null,
  beaconLitCount,
  easterEggs,
  shouldIgnoreClick,
  onSelect,
  onSelectPalantir,
  onSelectRouteStop,
  onSelectTimelineParty,
  onTriggerBeacons,
  onTriggerShip,
  onTriggerVolcano,
  onTriggerCompass,
  onTriggerSmoke,
  onTriggerEagles,
  onTriggerMorgul,
  onTriggerLeaves,
  onTriggerFlood,
  onTriggerDragonSmoke,
  onOpenRiddle,
  onZoomIn,
  onZoomOut,
  onResetView,
  handlers,
}: MiddleEarthMapProps) {
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null);
  const [cursorMapPt, setCursorMapPt] = useState<Point | null>(null);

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
    activeRouteLocationId === loc.id ||
    questOverlay?.currentNode.locationId === loc.id;

  const visibleDetailLabels = useMemo(() => {
    if (!showTopography) return [];
    return DETAIL_LABELS.filter((lbl) => {
      if (lbl.tier === "overview") return true;
      if (lbl.tier === "medium") return camera.scale >= 1.02;
      return camera.scale >= 1.48;
    });
  }, [showTopography, camera.scale]);

  const effectiveLitBeacons = Math.max(
    beaconLitCount,
    timelineSnapshot ? Math.round(timelineSnapshot.beaconWaveProgress * BEACON_STATIONS.length) : 0,
  );

  const questTrailD = useMemo(() => {
    if (!questOverlay || questOverlay.trailPoints.length < 2) return "";
    return questOverlay.trailPoints
      .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");
  }, [questOverlay]);

  const availableQuestChoices = useMemo(() => {
    if (!questOverlay) return [];
    const list = questOverlay.currentNode.choices.filter((c) =>
      isChoiceAvailable(c, questOverlay.flags),
    );
    const seen = new Map<string, number>();
    return list.map((choice) => {
      const key = `${Math.round(choice.targetCoords.x)}:${Math.round(choice.targetCoords.y)}`;
      const count = seen.get(key) ?? 0;
      seen.set(key, count + 1);
      const angle = (count * Math.PI) / 2.2 - 0.6;
      const offsetR = count === 0 ? 0 : 18 * pinScale;
      return {
        choice,
        x: choice.targetCoords.x + (count === 0 ? 0 : Math.cos(angle) * offsetR),
        y: choice.targetCoords.y + (count === 0 ? 0 : Math.sin(angle) * offsetR),
      };
    });
  }, [questOverlay, pinScale]);

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    handlers.onPointerMove(e);
    if (lens === "ring" && svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setCursorMapPt({
          x: (e.clientX - rect.left - camera.x) / camera.scale,
          y: (e.clientY - rect.top - camera.y) / camera.scale,
        });
      }
    }
  };

  // Compute Eye of Sauron gaze geometry for One Ring mode
  const eyeOrigin = { x: 1236, y: 702 };
  const eyeTarget = cursorMapPt ?? { x: 432, y: 344 };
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

  const isMoon = lens === "moon";
  const isRing = lens === "ring";
  const baseFill = isMoon ? "url(#parchment-moon)" : "url(#parchment-base)";
  const seaFill = isMoon ? "url(#sea-moon)" : "url(#sea-wash)";

  return (
    <div
      className={[
        "map-stage",
        isMoon ? "is-moon-lens" : "",
        isRing ? "is-ring-lens" : "",
        easterEggs.volcanoErupting ? "is-tremor" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <svg
        ref={svgRef}
        className="map-svg"
        role="img"
        aria-label="Interactive Third Age Map of Middle-earth"
        onPointerDown={handlers.onPointerDown}
        onPointerMove={handleSvgPointerMove}
        onPointerUp={handlers.onPointerUp}
        onPointerCancel={handlers.onPointerCancel}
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

          {/* ── Moon-Letters Night & One Ring Wraith Lenses ── */}
          <radialGradient id="parchment-moon" cx="52%" cy="48%" r="76%">
            <stop offset="0%" stopColor="#1b263b" />
            <stop offset="60%" stopColor="#141d2f" />
            <stop offset="100%" stopColor="#0b111d" />
          </radialGradient>

          <radialGradient id="sea-moon" cx="14%" cy="54%" r="64%">
            <stop offset="0%" stopColor="#263e54" stopOpacity="0.72" />
            <stop offset="58%" stopColor="#172438" stopOpacity="0.44" />
            <stop offset="100%" stopColor="#0c121e" stopOpacity="0.1" />
          </radialGradient>

          <radialGradient id="eye-corona" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe28a" stopOpacity="0.96" />
            <stop offset="42%" stopColor="#f55b1f" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#9e140b" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="shadow-storm" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#160f0d" stopOpacity="0.78" />
            <stop offset="56%" stopColor="#2c1d18" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#2c1d18" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="golden-dawn" cx="46%" cy="52%" r="68%">
            <stop offset="0%" stopColor="#ffe598" stopOpacity="0.46" />
            <stop offset="55%" stopColor="#f3bd51" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#f3bd51" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="gaze-beam" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ff5f1f" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#ff5f1f" stopOpacity="0.02" />
          </linearGradient>

          <filter id="wraith-filter" x="0%" y="0%" width="100%" height="100%">
            <feColorMatrix
              type="matrix"
              values="0.34 0.34 0.34 0 0  0.3 0.3 0.3 0 0  0.34 0.34 0.38 0 0  0 0 0 1 0"
            />
          </filter>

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

          {/* ── Battle Tactics Arrowheads ── */}
          <marker
            id="tactic-arrow-free"
            markerWidth="5"
            markerHeight="5"
            refX="4.2"
            refY="2.5"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <path
              d="M 0.3 0.6 L 4.6 2.5 L 0.3 4.4 L 1.2 2.5 Z"
              fill="#f3bd49"
              stroke="#3b2109"
              strokeWidth="0.4"
            />
          </marker>
          <marker
            id="tactic-arrow-shadow"
            markerWidth="5"
            markerHeight="5"
            refX="4.2"
            refY="2.5"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <path
              d="M 0.3 0.6 L 4.6 2.5 L 0.3 4.4 L 1.2 2.5 Z"
              fill="#c72a20"
              stroke="#220504"
              strokeWidth="0.4"
            />
          </marker>
          <marker
            id="tactic-arrow-ally"
            markerWidth="5"
            markerHeight="5"
            refX="4.2"
            refY="2.5"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <path
              d="M 0.3 0.6 L 4.6 2.5 L 0.3 4.4 L 1.2 2.5 Z"
              fill="#2e9979"
              stroke="#0d2a20"
              strokeWidth="0.4"
            />
          </marker>

          <radialGradient id="palantir-node-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#99bdff" stopOpacity="0.88" />
            <stop offset="55%" stopColor="#3555a8" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#1b2a61" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="palantir-peril-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff9a52" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#a62417" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#420805" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="morgul-beam-grad" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#8effb4" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#3dd482" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#1fa85c" stopOpacity="0" />
          </linearGradient>

          <radialGradient id="dragon-flame-grad" cx="50%" cy="60%" r="55%">
            <stop offset="0%" stopColor="#ffe580" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#ff7324" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#8f200c" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g transform={`translate(${camera.x} ${camera.y}) scale(${camera.scale})`}>
          <g filter={isRing ? "url(#wraith-filter)" : undefined}>
          {/* Base aged parchment & oceanic slate wash */}
          <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill={baseFill} />
          <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill={seaFill} />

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
          <path d={MAIN_LANDMASS_PATH} fill={baseFill} />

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
              fill={baseFill}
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
          </g>

          {/* Moon-Letters Night Lens: Starfield, Hidden Passes & Silver Inscriptions */}
          {isMoon && (
            <g className="moon-letters-layer" pointerEvents="none">
              {STARFIELD_POINTS.map((star, idx) => (
                <circle
                  key={`star-${idx}`}
                  cx={star.x}
                  cy={star.y}
                  r={star.r}
                  fill="#dcebff"
                  className={`moon-star star-delay-${star.delay}`}
                />
              ))}

              {MOON_SECRET_PATHS.map((pass) => (
                <g key={pass.id}>
                  <path
                    d={pass.path}
                    fill="none"
                    stroke="#a8d5ff"
                    strokeWidth="2.2"
                    strokeDasharray="5 4"
                    className="moon-secret-path"
                  />
                  <text
                    x={pass.labelX}
                    y={pass.labelY}
                    textAnchor="middle"
                    className="moon-secret-label"
                  >
                    {pass.name}
                  </text>
                </g>
              ))}

              {MOON_INSCRIPTIONS.map((insc) => (
                <text
                  key={insc.id}
                  x={insc.x}
                  y={insc.y}
                  textAnchor="middle"
                  transform={insc.rotate ? `rotate(${insc.rotate} ${insc.x} ${insc.y})` : undefined}
                  className="moon-inscription-text"
                >
                  ✦ {insc.text}
                </text>
              ))}
            </g>
          )}

          {/* Synchronized Timeline World Mood: Dawnless Day Shadow & Golden Dawn */}
          {timelineSnapshot && timelineSnapshot.shadowSpread > 0 && (
            <circle
              cx="1236"
              cy="722"
              r={130 + timelineSnapshot.shadowSpread * 640}
              fill="url(#shadow-storm)"
              fillOpacity={0.22 + timelineSnapshot.shadowSpread * 0.44}
              pointerEvents="none"
            />
          )}
          {timelineSnapshot && timelineSnapshot.dawnRadiance > 0 && (
            <rect
              x="0"
              y="0"
              width={MAP_WIDTH}
              height={MAP_HEIGHT}
              fill="url(#golden-dawn)"
              fillOpacity={timelineSnapshot.dawnRadiance * 0.65}
              pointerEvents="none"
            />
          )}

          {/* Light Ambient Cartographic Animations & Interactive Beacons of Gondor */}
          {(ambientFx || effectiveLitBeacons > 0) && (
            <g>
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
                    r={easterEggs.volcanoErupting ? 42 : 26}
                    fill="url(#ember-glow)"
                    className="mount-doom-ember"
                  />
                </g>
              )}

              <polyline
                points={BEACON_STATIONS.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="none"
                stroke={effectiveLitBeacons > 0 ? "#f7b334" : "#c78a22"}
                strokeOpacity={effectiveLitBeacons > 0 ? 0.72 : 0.32}
                strokeWidth={effectiveLitBeacons > 0 ? 2 : 1.2}
                strokeDasharray="3 4"
                pointerEvents="none"
              />

              {effectiveLitBeacons > 1 && (
                <polyline
                  points={BEACON_STATIONS.slice(0, effectiveLitBeacons)
                    .map((p) => `${p.x},${p.y}`)
                    .join(" ")}
                  fill="none"
                  stroke="#ffdd78"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  pointerEvents="none"
                />
              )}

              {BEACON_STATIONS.map((pt, idx) => {
                const isLit = idx < effectiveLitBeacons;
                return (
                  <g
                    key={pt.name}
                    transform={`translate(${pt.x} ${pt.y})`}
                    className="beacon-hit"
                    role="button"
                    tabIndex={0}
                    aria-label={`Light the Beacons of Gondor (${pt.name})`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (shouldIgnoreClick()) return;
                      onTriggerBeacons();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onTriggerBeacons();
                      }
                    }}
                  >
                    <circle r="8" fill="transparent" />
                    {isLit && (
                      <>
                        <circle
                          r="13"
                          fill="none"
                          stroke="#ffcf54"
                          strokeWidth="1.6"
                          className="pin-pulse-ring"
                        />
                        <circle r="6" fill="#ff9e2c" fillOpacity="0.45" />
                        <text y="-10" textAnchor="middle" className="beacon-peak-label">
                          {pt.name}
                        </text>
                      </>
                    )}
                    <circle
                      r={isLit ? 4.2 : 3.2}
                      fill={isLit ? "#ffe37a" : "#f4b942"}
                      className={`beacon-flame beacon-delay-${idx % 4} ${isLit ? "is-blazing" : ""}`}
                    />
                  </g>
                );
              })}
            </g>
          )}

          {/* Living Map Easter Eggs & Secret Puzzle Runes */}
          <g className="easter-eggs-layer">
            {/* Grey Havens White Ship */}
            <g
              transform={`translate(${EASTER_EGG_COORDS.whiteShip.x} ${EASTER_EGG_COORDS.whiteShip.y}) scale(${pinScale})`}
              className={`easter-egg-btn white-ship ${easterEggs.shipSailing ? "is-sailing" : ""}`}
              role="button"
              tabIndex={0}
              aria-label="Set sail from Grey Havens on a White Elven Ship"
              onClick={(e) => {
                e.stopPropagation();
                if (shouldIgnoreClick()) return;
                onTriggerShip();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onTriggerShip();
                }
              }}
            >
              <circle r="11" fill="transparent" />
              <g className="white-ship-hull">
                <path
                  d="M-7 2 C-4 5, 4 5, 7 2 L5 -1 L-5 -1 Z"
                  fill="#fbf5e8"
                  stroke="#364a5e"
                  strokeWidth="1"
                />
                <path
                  d="M-1 -1 L-1 -9 L5 -3 Z"
                  fill="#ffffff"
                  stroke="#496883"
                  strokeWidth="0.9"
                />
                <path d="M-8 5 Q0 7 8 5" fill="none" stroke="#9ec3d4" strokeWidth="0.9" />
              </g>
            </g>

            {/* Bag End Pipe-Weed Chimney Smoke Rings */}
            <g
              transform={`translate(${EASTER_EGG_COORDS.bagEndSmoke.x} ${EASTER_EGG_COORDS.bagEndSmoke.y}) scale(${pinScale})`}
              className={`easter-egg-btn bag-end-smoke ${easterEggs.smokePuffing ? "is-puffing" : ""}`}
              role="button"
              tabIndex={0}
              aria-label="Blow Old Toby smoke rings above Bag End"
              onClick={(e) => {
                e.stopPropagation();
                if (shouldIgnoreClick()) return;
                onTriggerSmoke();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onTriggerSmoke();
                }
              }}
            >
              <circle r="8" fill="transparent" />
              <circle cx="0" cy="-2" r="2.2" fill="none" stroke="#9eb3be" strokeWidth="1.1" className="smoke-ring ring-1" />
              <circle cx="3" cy="-8" r="3" fill="none" stroke="#b3c7d1" strokeWidth="1" className="smoke-ring ring-2" />
              <circle cx="-1" cy="-14" r="3.6" fill="none" stroke="#c7d8e0" strokeWidth="0.9" className="smoke-ring ring-3" />
            </g>

            {/* Mount Doom Interactive Caldera Trigger & Eruption Particles */}
            <g
              transform={`translate(1185 736) scale(${pinScale})`}
              className={`easter-egg-btn volcano-caldera ${easterEggs.volcanoErupting ? "is-erupting" : ""}`}
              role="button"
              tabIndex={0}
              aria-label="Stir the fires of Mount Doom"
              onClick={(e) => {
                e.stopPropagation();
                if (shouldIgnoreClick()) return;
                onTriggerVolcano();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onTriggerVolcano();
                }
              }}
            >
              <circle r="22" fill="transparent" />
              {easterEggs.volcanoErupting && (
                <g pointerEvents="none" className="volcano-sparks">
                  <circle cx="-12" cy="-14" r="2.5" fill="#ff7326" />
                  <circle cx="10" cy="-18" r="2" fill="#ffd15c" />
                  <circle cx="-4" cy="-24" r="2.8" fill="#ff541f" />
                  <circle cx="16" cy="-8" r="2.2" fill="#ff8f32" />
                  <circle cx="-16" cy="4" r="1.8" fill="#ff541f" />
                </g>
              )}
            </g>

            {/* Misty Mountains Great Eagles Eyrie */}
            <g
              transform={`translate(${EASTER_EGG_COORDS.eaglesEyrie.x} ${EASTER_EGG_COORDS.eaglesEyrie.y}) scale(${pinScale})`}
              className={`easter-egg-btn eagles-eyrie ${easterEggs.eaglesSoaring ? "is-soaring" : ""}`}
              role="button"
              tabIndex={0}
              aria-label="Summon the Great Eagles of the Misty Mountains"
              onClick={(e) => {
                e.stopPropagation();
                if (shouldIgnoreClick()) return;
                onTriggerEagles();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onTriggerEagles();
                }
              }}
            >
              <circle r="12" fill="transparent" />
              <g className="eagle-pair">
                <path
                  d="M-8 2 Q-4 -4 0 0 Q4 -4 8 2"
                  fill="none"
                  stroke="#422c1b"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M4 -5 Q7 -9 10 -6 Q13 -9 16 -5"
                  fill="none"
                  stroke="#5b3f28"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </g>
            </g>

            {/* Doors of Durin Secret Sigil beside West-gate of Moria */}
            <g
              transform={`translate(${SECRET_PUZZLE_COORDS.doorsOfDurin.x} ${SECRET_PUZZLE_COORDS.doorsOfDurin.y}) scale(${pinScale})`}
              className={`secret-rune-pin ${easterEggs.durinSolved ? "is-solved" : ""} ${isMoon ? "is-moon-bright" : ""}`}
              role="button"
              tabIndex={0}
              aria-label="Approach the Doors of Durin puzzle"
              onClick={(e) => {
                e.stopPropagation();
                if (shouldIgnoreClick()) return;
                onOpenRiddle("doors-of-durin");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onOpenRiddle("doors-of-durin");
                }
              }}
            >
              <circle r="9" fill="#172336" fillOpacity={isMoon ? 0.92 : 0.72} stroke="#8fc4ff" strokeWidth="1.3" />
              <path
                d="M0 -4.5 L1.3 -1.3 L4.5 0 L1.3 1.3 L0 4.5 L-1.3 1.3 L-4.5 0 L-1.3 -1.3 Z"
                fill={easterEggs.durinSolved ? "#ffe382" : "#cde8ff"}
              />
            </g>

            {/* High Pass Riddles in the Dark Shimmer */}
            <g
              transform={`translate(${SECRET_PUZZLE_COORDS.highPassRiddles.x} ${SECRET_PUZZLE_COORDS.highPassRiddles.y}) scale(${pinScale})`}
              className={`secret-rune-pin ${easterEggs.gollumSolved ? "is-solved" : ""}`}
              role="button"
              tabIndex={0}
              aria-label="Play Riddles in the Dark beneath the High Pass"
              onClick={(e) => {
                e.stopPropagation();
                if (shouldIgnoreClick()) return;
                onOpenRiddle("riddles-in-the-dark");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onOpenRiddle("riddles-in-the-dark");
                }
              }}
            >
              <circle r="8.5" fill="#211c17" fillOpacity="0.82" stroke="#f0c75a" strokeWidth="1.3" />
              <circle r="3.8" fill="none" stroke={easterEggs.gollumSolved ? "#ffe587" : "#d6b052"} strokeWidth="1.6" />
            </g>

            {/* Minas Morgul Corpselight Crystal & Ghostly Signal Beam */}
            <g
              transform={`translate(${EASTER_EGG_COORDS.morgulBeam.x} ${EASTER_EGG_COORDS.morgulBeam.y}) scale(${pinScale})`}
              className={`easter-egg-btn morgul-crystal ${easterEggs.morgulBeaming ? "is-beaming" : ""}`}
              role="button"
              tabIndex={0}
              aria-label="Unleash the corpselight beam of Minas Morgul"
              onClick={(e) => {
                e.stopPropagation();
                if (shouldIgnoreClick()) return;
                onTriggerMorgul?.();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onTriggerMorgul?.();
                }
              }}
            >
              <circle r="10" fill="transparent" />
              <polygon
                points="0,-6 3.8,0 0,5 -3.8,0"
                fill="#77e8a1"
                fillOpacity={easterEggs.morgulBeaming ? 0.96 : 0.68}
                stroke="#1d4d31"
                strokeWidth="0.9"
              />
              {easterEggs.morgulBeaming && (
                <g pointerEvents="none">
                  <polygon
                    points="-3.5,0 3.5,0 11,-78 -11,-78"
                    fill="url(#morgul-beam-grad)"
                    className="morgul-beam-ray"
                  />
                  <circle
                    r="13"
                    fill="none"
                    stroke="#7affb0"
                    strokeWidth="1.4"
                    className="pin-pulse-ring"
                  />
                </g>
              )}
            </g>

            {/* Lothlórien Golden Mallorn Bough */}
            <g
              transform={`translate(${EASTER_EGG_COORDS.lothlorienLeaves.x} ${EASTER_EGG_COORDS.lothlorienLeaves.y}) scale(${pinScale})`}
              className={`easter-egg-btn lothlorien-bough ${easterEggs.leavesDrifting ? "is-drifting" : ""}`}
              role="button"
              tabIndex={0}
              aria-label="Scatter golden mallorn leaves across Lothlórien"
              onClick={(e) => {
                e.stopPropagation();
                if (shouldIgnoreClick()) return;
                onTriggerLeaves?.();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onTriggerLeaves?.();
                }
              }}
            >
              <circle r="10" fill="transparent" />
              <path
                d="M -3 1 Q 0 -6 4 -1 Q 0 5 -3 1 Z"
                fill="#e2bc54"
                stroke="#6b4b12"
                strokeWidth="0.8"
              />
              <path
                d="M 2 3 Q 7 -2 8 3 Q 4 6 2 3 Z"
                fill="#f4d572"
                stroke="#6b4b12"
                strokeWidth="0.7"
              />
              {easterEggs.leavesDrifting && (
                <g pointerEvents="none">
                  <ellipse cx="-2" cy="-4" rx="2.6" ry="1.4" fill="#ffe178" className="mallorn-leaf leaf-1" />
                  <ellipse cx="4" cy="-8" rx="2.2" ry="1.2" fill="#f5c64b" className="mallorn-leaf leaf-2" />
                  <ellipse cx="9" cy="-2" rx="2.5" ry="1.3" fill="#ffe794" className="mallorn-leaf leaf-3" />
                  <ellipse cx="1" cy="-11" rx="2.1" ry="1.1" fill="#e8b841" className="mallorn-leaf leaf-4" />
                </g>
              )}
            </g>

            {/* Isengard Sluice / River Isen Ent Flood */}
            <g
              transform={`translate(${EASTER_EGG_COORDS.isengardFlood.x} ${EASTER_EGG_COORDS.isengardFlood.y}) scale(${pinScale})`}
              className={`easter-egg-btn isengard-sluice ${easterEggs.isenFlooding ? "is-flooding" : ""}`}
              role="button"
              tabIndex={0}
              aria-label="Break the dams of the Isen to flood Isengard"
              onClick={(e) => {
                e.stopPropagation();
                if (shouldIgnoreClick()) return;
                onTriggerFlood?.();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onTriggerFlood?.();
                }
              }}
            >
              <circle r="10" fill="transparent" />
              <path
                d="M -6 -1 Q -3 -4 0 -1 T 6 -1 M -5 3 Q -2 0 1 3 T 6 3"
                fill="none"
                stroke="#5ea3bd"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              {easterEggs.isenFlooding && (
                <g pointerEvents="none" transform="translate(-8 -10)">
                  <circle
                    r="16"
                    fill="#78c6e0"
                    fillOpacity="0.28"
                    stroke="#d8f4ff"
                    strokeWidth="1.8"
                    className="isen-flood-wave wave-1"
                  />
                  <circle
                    r="23"
                    fill="none"
                    stroke="#8ed4eb"
                    strokeWidth="1.5"
                    className="isen-flood-wave wave-2"
                  />
                </g>
              )}
            </g>

            {/* Erebor Mountain Gate Dragon Smoke & Ember */}
            <g
              transform={`translate(${EASTER_EGG_COORDS.ereborSmoke.x} ${EASTER_EGG_COORDS.ereborSmoke.y}) scale(${pinScale})`}
              className={`easter-egg-btn erebor-dragon-gate ${easterEggs.dragonSmoking ? "is-smoking" : ""}`}
              role="button"
              tabIndex={0}
              aria-label="Stir dragon smoke from the Lonely Mountain"
              onClick={(e) => {
                e.stopPropagation();
                if (shouldIgnoreClick()) return;
                onTriggerDragonSmoke?.();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onTriggerDragonSmoke?.();
                }
              }}
            >
              <circle r="10" fill="transparent" />
              <path
                d="M -4 3 L 0 -4 L 4 3 Z"
                fill="#995125"
                stroke="#3d1e0c"
                strokeWidth="0.9"
              />
              {easterEggs.dragonSmoking && (
                <g pointerEvents="none">
                  <circle cx="0" cy="-2" r="9" fill="url(#dragon-flame-grad)" />
                  <circle cx="-2" cy="-7" r="3" fill="#635349" fillOpacity="0.72" className="dragon-smoke-curl curl-1" />
                  <circle cx="3" cy="-13" r="4.2" fill="#7a685c" fillOpacity="0.6" className="dragon-smoke-curl curl-2" />
                  <circle cx="-1" cy="-19" r="5" fill="#99877a" fillOpacity="0.46" className="dragon-smoke-curl curl-3" />
                </g>
              )}
            </g>
          </g>

          {/* One Ring Wraith-World Layer: Eye of Sauron & Nazgûl Sightings */}
          {isRing && (
            <g className="wraith-world-layer" pointerEvents="none">
              <polygon points={gazeConePoints} fill="url(#gaze-beam)" />

              {NAZGUL_POINTS.map((wraith) => (
                <g
                  key={wraith.id}
                  transform={`translate(${wraith.x} ${wraith.y}) scale(${pinScale})`}
                  className="nazgul-wraith"
                >
                  <circle r="11" fill="#1a0909" fillOpacity="0.65" stroke="#df3f28" strokeWidth="1.2" className="pin-pulse-ring" />
                  <path d="M0 -6 L4.5 4 L0 2 L-4.5 4 Z" fill="#f7ebe4" stroke="#8a1a11" strokeWidth="0.9" />
                  <text y="-10" textAnchor="middle" className="nazgul-label">
                    {wraith.label}
                  </text>
                </g>
              ))}

              {/* The Lidless Eye of Sauron atop Barad-dûr tracking the cursor */}
              <g transform={`translate(${eyeOrigin.x} ${eyeOrigin.y}) scale(${pinScale * 1.15})`}>
                <circle r="24" fill="url(#eye-corona)" className="eye-corona-pulse" />
                <path
                  d="M -14 0 C -7 -9, 7 -9, 14 0 C 7 9, -7 9, -14 0 Z"
                  fill="#ff922b"
                  stroke="#3b0904"
                  strokeWidth="1.4"
                />
                <ellipse
                  cx={eyePupilDx}
                  cy={eyePupilDy}
                  rx="2.3"
                  ry="6.6"
                  fill="#170403"
                />
              </g>
            </g>
          )}

          {/* Synchronized War of the Ring Timeline Overlay */}
          {timelineSnapshot && (
            <g className="timeline-overlay-layer">
              {/* Progressive trails for all 4 parties */}
              {timelineSnapshot.parties.map((party) => (
                <path
                  key={`trail-${party.id}`}
                  d={party.trailPath}
                  fill="none"
                  stroke={party.color}
                  strokeWidth={focusParty === party.id ? 3.5 * pinScale : 2.4 * pinScale}
                  strokeOpacity={focusParty === "all" || focusParty === party.id ? 0.88 : 0.32}
                  strokeLinecap="round"
                  pointerEvents="none"
                />
              ))}

              {/* Active Battle Shockwaves */}
              {timelineSnapshot.battleFlares.map((flare) => (
                <g
                  key={`flare-${flare.battleId}`}
                  transform={`translate(${flare.coords.x} ${flare.coords.y}) scale(${pinScale})`}
                  pointerEvents="none"
                >
                  <circle
                    r={14 + flare.intensity * 18}
                    fill="#d93829"
                    fillOpacity={0.2 * flare.intensity}
                    stroke="#ff6c37"
                    strokeWidth="2"
                    className="pin-pulse-ring"
                  />
                  <text y="-22" textAnchor="middle" className="timeline-battle-callout">
                    ⚔ {flare.name}
                  </text>
                </g>
              ))}

              {/* Great Eagles rescue flight on Mar 25–26 */}
              {timelineSnapshot.eagleFlightProgress > 0 && (
                <g
                  transform={`translate(${(1098 + 87 * timelineSnapshot.eagleFlightProgress).toFixed(1)} ${(664 + 72 * timelineSnapshot.eagleFlightProgress).toFixed(1)}) scale(${pinScale})`}
                  pointerEvents="none"
                >
                  <path d="M-10 0 Q-5 -5 0 -1 Q5 -5 10 0" fill="none" stroke="#fff4d6" strokeWidth="1.9" />
                  <path d="M-16 7 Q-11 2 -6 6 Q-1 2 4 7" fill="none" stroke="#e4ba59" strokeWidth="1.6" />
                </g>
              )}

              {/* Moving Party Medallions (fan out slightly when clustered at same city) */}
              {timelineSnapshot.parties.map((party) => {
                const isClustered = timelineSnapshot.parties.some(
                  (other) =>
                    other.id !== party.id &&
                    Math.hypot(other.point.x - party.point.x, other.point.y - party.point.y) < 16,
                );
                const clusterOffset = PARTY_CLUSTER_OFFSETS[party.id];
                const dx = isClustered ? clusterOffset.x * 11.5 * pinScale : 0;
                const dy = isClustered ? clusterOffset.y * 11.5 * pinScale : 0;
                const isFocused = focusParty === party.id;

                return (
                  <g
                    key={`party-${party.id}`}
                    transform={`translate(${(party.point.x + dx).toFixed(1)} ${(party.point.y + dy).toFixed(1)}) scale(${pinScale})`}
                    className={`timeline-party-token ${isFocused ? "is-focused" : ""}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`Follow ${party.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (shouldIgnoreClick()) return;
                      onSelectTimelineParty(party.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectTimelineParty(party.id);
                      }
                    }}
                  >
                    {(isFocused || party.status === "fallen") && (
                      <circle
                        r="14"
                        fill="none"
                        stroke={party.status === "fallen" ? "#c2e0ff" : "#f7d46c"}
                        strokeWidth="1.8"
                        className="pin-pulse-ring"
                      />
                    )}
                    <circle
                      r="9.5"
                      fill={party.status === "fallen" ? "#415268" : party.color}
                      stroke="#fbf2dd"
                      strokeWidth="1.8"
                    />
                    <text y="3.2" textAnchor="middle" className="timeline-token-badge">
                      {party.badge}
                    </text>
                    <text y="-13" textAnchor="middle" className="timeline-token-label">
                      {party.shortLabel}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* Choose Your Path Quest Map Overlay */}
          {questOverlay && (
            <g className="quest-map-layer">
              {questTrailD && (
                <path
                  d={questTrailD}
                  fill="none"
                  stroke="#e4ba59"
                  strokeWidth={3.2 * pinScale}
                  strokeDasharray={`${6 * pinScale} ${4 * pinScale}`}
                  strokeLinecap="round"
                  pointerEvents="none"
                />
              )}

              {availableQuestChoices.map(({ choice, x, y }, idx) => {
                const isHovered = questOverlay.hoveredChoiceId === choice.id;
                const previewPath = `M ${questOverlay.currentNode.coords.x.toFixed(1)} ${questOverlay.currentNode.coords.y.toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)}`;
                return (
                  <g key={choice.id}>
                    <path
                      d={previewPath}
                      fill="none"
                      stroke={isHovered ? "#ffe287" : "#b68627"}
                      strokeOpacity={isHovered ? 0.95 : 0.55}
                      strokeWidth={isHovered ? 2.6 * pinScale : 1.6 * pinScale}
                      strokeDasharray={`${4 * pinScale} ${4 * pinScale}`}
                      pointerEvents="none"
                    />
                    <g
                      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${pinScale})`}
                      className={`quest-choice-pin ${isHovered ? "is-hovered" : ""}`}
                      role="button"
                      tabIndex={0}
                      aria-label={`Choice ${idx + 1}: ${choice.label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (shouldIgnoreClick()) return;
                        questOverlay.onChoose(choice);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          questOverlay.onChoose(choice);
                        }
                      }}
                    >
                      <circle
                        r={isHovered ? 15 : 12}
                        fill="none"
                        stroke="#f8d26a"
                        strokeWidth="1.6"
                        className="pin-pulse-ring"
                      />
                      <circle
                        r={isHovered ? 10 : 8.5}
                        fill="#8f241d"
                        stroke="#ffe69f"
                        strokeWidth="1.8"
                      />
                      <text y="3.5" textAnchor="middle" className="quest-pin-num">
                        {idx + 1}
                      </text>
                      <text y="-13" textAnchor="middle" className="quest-pin-label">
                        {choice.targetLabel}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* Current Quest Traveler Pin */}
              <g
                transform={`translate(${questOverlay.currentNode.coords.x} ${questOverlay.currentNode.coords.y}) scale(${pinScale})`}
                pointerEvents="none"
              >
                <circle r="15" fill="none" stroke="#ffd86e" strokeWidth="2" className="pin-pulse-ring" />
                <circle r="6" fill="#ffd86e" stroke="#2a1a0e" strokeWidth="1.8" />
              </g>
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

          {/* Animated Battle Tactics Phase Diagram Overlay */}
          {battleTacticOverlay && (() => {
            const { tactic, phaseIndex } = battleTacticOverlay;
            const phase =
              tactic.phases[Math.max(0, Math.min(tactic.phases.length - 1, phaseIndex))];
            if (!phase) return null;
            return (
              <g
                key={`${tactic.battleId}-phase-${phase.step}`}
                className="battle-tactics-layer"
                pointerEvents="none"
              >
                <circle
                  cx={tactic.focusCoords.x}
                  cy={tactic.focusCoords.y}
                  r={46 * pinScale}
                  fill="none"
                  stroke="#f4c24f"
                  strokeOpacity="0.34"
                  strokeWidth={1.3 * pinScale}
                  strokeDasharray={`${4 * pinScale} ${4 * pinScale}`}
                />
                {phase.maneuvers.map((maneuver, idx) => {
                  const anchor = getManeuverAnchor(maneuver.path);
                  const strokeCol =
                    maneuver.side === "shadow"
                      ? "#c72a20"
                      : maneuver.side === "ally"
                        ? "#2e9979"
                        : "#f3bd49";
                  const dash =
                    maneuver.kind === "siege"
                      ? `${6 * pinScale} ${3.5 * pinScale}`
                      : maneuver.kind === "fleet"
                        ? `${8 * pinScale} ${3 * pinScale}`
                        : maneuver.kind === "hold"
                          ? undefined
                          : `${7 * pinScale} ${3.5 * pinScale}`;
                  const labelYOffset = idx % 2 === 0 ? -8 : 11;

                  return (
                    <g key={maneuver.id} className={`tactic-maneuver tactic-side-${maneuver.side}`}>
                      <path
                        d={maneuver.path}
                        fill="none"
                        stroke="#1f140d"
                        strokeOpacity="0.52"
                        strokeWidth={5 * pinScale}
                        strokeLinecap="round"
                      />
                      <path
                        d={maneuver.path}
                        fill="none"
                        stroke={strokeCol}
                        strokeWidth={2.8 * pinScale}
                        strokeDasharray={dash}
                        strokeLinecap="round"
                        markerEnd={
                          maneuver.kind === "hold" ? undefined : `url(#tactic-arrow-${maneuver.side})`
                        }
                        className={maneuver.kind === "hold" ? "tactic-hold-bar" : "tactic-arrow-flow"}
                      />
                      <g transform={`translate(${anchor.x} ${anchor.y}) scale(${pinScale})`}>
                        {maneuver.kind === "hold" && (
                          <circle
                            r="5"
                            fill="#22170f"
                            stroke={strokeCol}
                            strokeWidth="1.6"
                          />
                        )}
                        <text
                          y={labelYOffset}
                          textAnchor="middle"
                          className={`tactic-callout-label tactic-label-${maneuver.side}`}
                        >
                          {maneuver.label}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </g>
            );
          })()}

          {/* Palantíri Seeing-Stones Network Layer */}
          {showPalantiri && (
            <g className="palantir-network-layer">
              {PALANTIR_LEY_EDGES.map((edge) => (
                <g key={edge.key} pointerEvents="none">
                  <path
                    d={edge.path}
                    fill="none"
                    stroke={edge.perilous ? "#7c2d3a" : "#2f4e99"}
                    strokeOpacity="0.28"
                    strokeWidth={4.4 * pinScale}
                    strokeLinecap="round"
                  />
                  <path
                    d={edge.path}
                    fill="none"
                    stroke={edge.perilous ? "#e58966" : "#96bfff"}
                    strokeOpacity="0.82"
                    strokeWidth={1.7 * pinScale}
                    strokeDasharray={`${5.5 * pinScale} ${4 * pinScale}`}
                    className="palantir-ley-line"
                  />
                </g>
              ))}

              {PALANTIRI.map((stone) => {
                const isActive = activePalantirId === stone.id;
                const isLinkedToActive = Boolean(
                  activePalantirId &&
                    PALANTIR_BY_ID.get(activePalantirId)?.linkedIds.includes(stone.id),
                );
                const haloFill = stone.perilous
                  ? "url(#palantir-peril-glow)"
                  : "url(#palantir-node-glow)";
                const orbFill = stone.perilous ? "#3d1216" : "#182856";
                const rimColor = isActive
                  ? "#ffe187"
                  : stone.perilous
                    ? "#ff8454"
                    : "#b6d2ff";

                return (
                  <g
                    key={stone.id}
                    transform={`translate(${stone.coords.x} ${stone.coords.y}) scale(${pinScale})`}
                    className={`palantir-stone-pin ${stone.perilous ? "is-perilous" : ""} ${isActive ? "is-active" : ""} ${isLinkedToActive ? "is-linked" : ""}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`Peer into ${stone.name} (${stone.locationLabel})`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (shouldIgnoreClick()) return;
                      onSelectPalantir?.(stone.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectPalantir?.(stone.id);
                      }
                    }}
                  >
                    <circle r="17" fill={haloFill} />
                    <circle
                      r={isActive ? 15 : 12.5}
                      fill="none"
                      stroke={rimColor}
                      strokeOpacity={isActive ? 0.95 : 0.6}
                      strokeWidth="1.4"
                      className="pin-pulse-ring"
                    />
                    <circle
                      r={isActive ? 10 : 8.5}
                      fill={orbFill}
                      stroke={rimColor}
                      strokeWidth={isActive ? 2.2 : 1.6}
                    />
                    <path
                      d="M -4 -1 C -2 -5, 2 -5, 4 -1"
                      fill="none"
                      stroke="#e8f1ff"
                      strokeOpacity="0.82"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="-2.8"
                      cy="-2.8"
                      r="1.6"
                      fill={stone.perilous && isRing ? "#ff6830" : "#e8f3ff"}
                    />
                    <text y="-13" textAnchor="middle" className="palantir-pin-label">
                      {stone.name}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* Compass Rose, Illuminated Map Cartouche & Miles Scale Bar */}
          <CompassRose
            x={152}
            y={910}
            spinning={easterEggs.compassSpinning}
            onActivate={() => {
              if (shouldIgnoreClick()) return;
              onTriggerCompass();
            }}
          />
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

      {isRing && <div className="ring-vignette" aria-hidden="true" />}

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
