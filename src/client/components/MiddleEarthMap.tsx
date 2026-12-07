import { type ReactNode, memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { ATMOSPHERE_MOTES } from "../data/atmosphere.ts";
import { getManeuverAnchor } from "../data/battleTactics.ts";
import { BATTLES, FACTION_META, LOCATION_BY_ID, LOCATIONS } from "../data/lore.ts";
import { PALANTIRI, PALANTIR_BY_ID } from "../data/palantiri.ts";
import { isChoiceAvailable } from "../data/quest.ts";
import type {
  BattleTactic,
  EasterEggId,
  JourneyRoute,
  Location,
  MapAtmosphere,
  MapLens,
  PalantirId,
  Point,
  QuestChoice,
  QuestFlag,
  QuestNode,
  RiddlePuzzleId,
  Selection,
  TimelinePartyId,
  TimelinePartyState,
  TimelineSnapshot,
} from "../data/types.ts";
import { type CameraState, clamp } from "../lib/camera.ts";
import { buildSmoothRoutePath, interpolateStops } from "../lib/route.ts";
import { DEFAULT_RING_TARGET } from "../lib/wraithPursuit.ts";
import {
  BattleSwordsIcon,
  CompassRose,
  LocationGlyph,
  TimelineMarkerBadge,
} from "./Heraldry.tsx";
import { WraithWorldLayer } from "./WraithWorldLayer.tsx";

type LabelSide = "top" | "bottom" | "left" | "right";

const BARAD_DUR_COORDS = LOCATION_BY_ID.get("barad-dur")!.coords;
const MOUNT_DOOM_COORDS = LOCATION_BY_ID.get("mount-doom")!.coords;
const EYE_ORIGIN: Point = { x: BARAD_DUR_COORDS.x, y: BARAD_DUR_COORDS.y - 20 };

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

interface PartyTokenPlacement {
  x: number;
  y: number;
  labelX: number;
  labelY: number;
  labelAnchor: "start" | "middle" | "end";
}

function computePartyClusterPlacements(
  parties: readonly TimelinePartyState[],
  pinScale: number,
): PartyTokenPlacement[] {
  const visited = new Array<boolean>(parties.length).fill(false);
  const result = new Array<PartyTokenPlacement>(parties.length);

  for (let i = 0; i < parties.length; i++) {
    if (visited[i]) continue;
    const component: number[] = [i];
    visited[i] = true;
    for (let cursor = 0; cursor < component.length; cursor++) {
      const a = parties[component[cursor]!]!;
      for (let j = 0; j < parties.length; j++) {
        if (visited[j]) continue;
        const b = parties[j]!;
        if (Math.hypot(a.point.x - b.point.x, a.point.y - b.point.y) < 20) {
          visited[j] = true;
          component.push(j);
        }
      }
    }

    if (component.length === 1) {
      const p = parties[component[0]!]!.point;
      result[component[0]!] = {
        x: p.x,
        y: p.y,
        labelX: 0,
        labelY: -15,
        labelAnchor: "middle",
      };
      continue;
    }

    let sumX = 0;
    let sumY = 0;
    for (const idx of component) {
      sumX += parties[idx]!.point.x;
      sumY += parties[idx]!.point.y;
    }
    const cx = sumX / component.length;
    const cy = sumY / component.length;

    if (component.length === 2) {
      const offsetX = 14 * pinScale;
      const offsetY = 7 * pinScale;
      result[component[0]!] = {
        x: cx - offsetX,
        y: cy - offsetY,
        labelX: 0,
        labelY: -15,
        labelAnchor: "middle",
      };
      result[component[1]!] = {
        x: cx + offsetX,
        y: cy + offsetY,
        labelX: 0,
        labelY: 20,
        labelAnchor: "middle",
      };
      continue;
    }

    const radius = (component.length <= 4 ? 18 : 24) * pinScale;
    component.forEach((partyIdx, slot) => {
      const angle = -Math.PI / 2 + (2 * Math.PI * slot) / component.length;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      let labelX = 0;
      let labelY = -15;
      let labelAnchor: "start" | "middle" | "end" = "middle";
      if (sin > 0.28) {
        labelY = 20;
      } else if (Math.abs(sin) <= 0.28) {
        labelX = cos >= 0 ? 13 : -13;
        labelY = 3;
        labelAnchor = cos >= 0 ? "start" : "end";
      }
      result[partyIdx] = {
        x: cx + cos * radius,
        y: cy + sin * radius,
        labelX,
        labelY,
        labelAnchor,
      };
    });
  }

  return result;
}

const TACTIC_ARROW_MARKERS = [
  { id: "tactic-arrow-free", fill: "#f3bd49", stroke: "#3b2109" },
  { id: "tactic-arrow-shadow", fill: "#c72a20", stroke: "#220504" },
  { id: "tactic-arrow-ally", fill: "#2e9979", stroke: "#0d2a20" },
] as const;

const TERRAIN_TEXTURE_LAYERS: Array<{
  key: string;
  paths: readonly string[];
  stroke: string;
  width: number;
  opacity: number;
  cap?: "round";
  dash?: string;
}> = [
  { key: "dune", paths: TERRAIN_TEXTURES.desertDunes, stroke: "#855f36", width: 0.95, opacity: 0.34, cap: "round" },
  { key: "frost", paths: TERRAIN_TEXTURES.frostDrift, stroke: "#6e7c7b", width: 0.85, opacity: 0.32, dash: "5 3" },
  { key: "fissure", paths: TERRAIN_TEXTURES.volcanicFissures, stroke: "#4f2918", width: 0.9, opacity: 0.42, cap: "round" },
  { key: "hachure", paths: ESCARPMENT_HACHURES, stroke: "#4a311c", width: 0.85, opacity: 0.48, cap: "round" },
];

const SCALE_SEGMENTS = [
  { x: 0, w: 34, dark: true },
  { x: 34, w: 34, dark: false },
  { x: 68, w: 68, dark: true },
  { x: 136, w: 68, dark: false },
  { x: 204, w: 68, dark: true },
] as const;

const SCALE_TICKS = [
  { x: 0, label: 0 },
  { x: 34, label: 50 },
  { x: 68, label: 100 },
  { x: 136, label: 200 },
  { x: 204, label: 300 },
  { x: 272, label: 400 },
] as const;

const StaticCartographyLayer = memo(function StaticCartographyLayer({
  isMoon,
  showTopography,
}: {
  isMoon: boolean;
  showTopography: boolean;
}) {
  const baseFill = isMoon ? "url(#parchment-moon)" : "url(#parchment-base)";
  const seaFill = isMoon ? "url(#sea-moon)" : "url(#sea-wash)";

  return (
    <>
      <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill={baseFill} />
      <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill={seaFill} />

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

      <path d={MAIN_LANDMASS_PATH} fill={baseFill} />

      <g clipPath="url(#landmass-clip)" pointerEvents="none">
        <path
          d={MAIN_LANDMASS_PATH}
          fill="none"
          stroke="#9c7b52"
          strokeOpacity="0.2"
          strokeWidth="12"
        />
        <path d={MORDOR_PLATEAU_PATH} fill="url(#mordor-ash)" />
        {showTopography && (
          <>
            <g filter="url(#watercolor-wash)">
              {BIOME_WASHES.map((wash) => (
                <path key={wash.id} d={wash.path} fill={wash.fill} fillOpacity={wash.opacity} />
              ))}
            </g>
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
            {TERRAIN_TEXTURE_LAYERS.map((layer) => (
              <g
                key={layer.key}
                fill="none"
                stroke={layer.stroke}
                strokeWidth={layer.width}
                strokeOpacity={layer.opacity}
                strokeLinecap={layer.cap}
                strokeDasharray={layer.dash}
              >
                {layer.paths.map((d, idx) => (
                  <path key={`${layer.key}-${idx}`} d={d} />
                ))}
              </g>
            ))}
          </>
        )}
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

      <path
        d={MAIN_LANDMASS_PATH}
        fill="none"
        stroke="#422c1b"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />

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

      {showTopography && (
        <g fill="none" pointerEvents="none" strokeLinecap="round">
          {ROAD_PATHS.map((road) => (
            <g key={road.name}>
              <path d={road.path} stroke="#f3e4c3" strokeOpacity="0.45" strokeWidth="2.4" />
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

      <g pointerEvents="none">
        {FOREST_TREES.map((tree, idx) => (
          <use
            key={idx}
            href={`#tree-${tree.variant}`}
            transform={`translate(${tree.x} ${tree.y}) scale(${tree.scale})`}
          />
        ))}
      </g>

      <g pointerEvents="none">
        {MOUNTAIN_GLYPHS.map((peak, idx) => (
          <use
            key={idx}
            href={`#peak-${peak.variant}`}
            transform={`translate(${peak.x} ${peak.y}) scale(${peak.scale})`}
          />
        ))}
      </g>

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
    </>
  );
});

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

interface QuestMapOverlay {
  currentNode: QuestNode;
  trailPoints: Point[];
  flags: ReadonlySet<QuestFlag>;
  hoveredChoiceId: string | null;
  onChoose: (choice: QuestChoice) => void;
}

interface BattleTacticOverlay {
  tactic: BattleTactic;
  phaseIndex: number;
}

interface MiddleEarthMapProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
  camera: CameraState;
  selection: Selection;
  lens: MapLens;
  atmosphere?: MapAtmosphere;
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
  activeEggs: Partial<Record<EasterEggId, boolean>>;
  durinSolved: boolean;
  gollumSolved: boolean;
  shouldIgnoreClick: () => boolean;
  onSelect: (selection: Selection) => void;
  onSelectPalantir?: (id: PalantirId) => void;
  onSelectRouteStop: (index: number) => void;
  onSelectTimelineParty: (party: TimelinePartyId) => void;
  onTriggerBeacons: () => void;
  onTriggerEgg: (id: EasterEggId) => void;
  onOpenRiddle: (id: RiddlePuzzleId) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  bottomTools?: ReactNode;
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
  atmosphere = "clear",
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
  activeEggs,
  durinSolved,
  gollumSolved,
  shouldIgnoreClick,
  onSelect,
  onSelectPalantir,
  onSelectRouteStop,
  onSelectTimelineParty,
  onTriggerBeacons,
  onTriggerEgg,
  onOpenRiddle,
  onZoomIn,
  onZoomOut,
  onResetView,
  bottomTools,
  handlers,
}: MiddleEarthMapProps) {
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null);
  const [cursorMapPt, setCursorMapPt] = useState<Point | null>(null);
  const [isWraithClose, setIsWraithClose] = useState(false);
  const lastPointerClientRef = useRef<Point | null>(null);

  const svgTriggerProps = (label: string, action: () => void) => ({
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

  const timelinePlacements = useMemo(
    () =>
      timelineSnapshot
        ? computePartyClusterPlacements(timelineSnapshot.parties, pinScale)
        : [],
    [timelineSnapshot, pinScale],
  );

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

  const isMoon = lens === "moon";
  const isRing = lens === "ring";

  const clientToMapPoint = useCallback(
    (clientX: number, clientY: number, cam: CameraState): Point | null => {
      const svg = svgRef.current;
      if (!svg) return null;
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      return {
        x: (clientX - rect.left - cam.x) / cam.scale,
        y: (clientY - rect.top - cam.y) / cam.scale,
      };
    },
    [svgRef],
  );

  useEffect(() => {
    if (!isRing) {
      setCursorMapPt(null);
      setIsWraithClose(false);
    }
  }, [isRing]);

  useEffect(() => {
    if (!isRing) return;
    const lastClient = lastPointerClientRef.current;
    if (lastClient) {
      const mapped = clientToMapPoint(lastClient.x, lastClient.y, camera);
      if (mapped) setCursorMapPt(mapped);
    }
  }, [isRing, camera, clientToMapPoint]);

  const recordPointer = (clientX: number, clientY: number) => {
    lastPointerClientRef.current = { x: clientX, y: clientY };
    if (isRing) {
      const mapped = clientToMapPoint(clientX, clientY, camera);
      if (mapped) setCursorMapPt(mapped);
    }
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    handlers.onPointerDown(e);
    recordPointer(e.clientX, e.clientY);
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    handlers.onPointerMove(e);
    recordPointer(e.clientX, e.clientY);
  };

  const handleSvgPointerLeave = () => {
    lastPointerClientRef.current = null;
  };

  const eyeTarget = cursorMapPt ?? DEFAULT_RING_TARGET;

  return (
    <div
      className={[
        "map-stage",
        isMoon ? "is-moon-lens" : "",
        isRing ? "is-ring-lens" : "",
        atmosphere !== "clear" ? `atmosphere-${atmosphere}` : "",
        activeEggs.volcano ? "is-tremor" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <svg
        ref={svgRef}
        className="map-svg"
        role="img"
        aria-label="Interactive Third Age Map of Middle-earth"
        onPointerDown={handleSvgPointerDown}
        onPointerMove={handleSvgPointerMove}
        onPointerUp={handlers.onPointerUp}
        onPointerCancel={handlers.onPointerCancel}
        onPointerLeave={handleSvgPointerLeave}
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
          {TACTIC_ARROW_MARKERS.map((m) => (
            <marker
              key={m.id}
              id={m.id}
              markerWidth="5"
              markerHeight="5"
              refX="4.2"
              refY="2.5"
              orient="auto"
              markerUnits="strokeWidth"
            >
              <path
                d="M 0.3 0.6 L 4.6 2.5 L 0.3 4.4 L 1.2 2.5 Z"
                fill={m.fill}
                stroke={m.stroke}
                strokeWidth="0.4"
              />
            </marker>
          ))}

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
          <StaticCartographyLayer isMoon={isMoon} showTopography={showTopography} />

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
              cx={BARAD_DUR_COORDS.x}
              cy={BARAD_DUR_COORDS.y}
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
                    cx={MOUNT_DOOM_COORDS.x}
                    cy={MOUNT_DOOM_COORDS.y}
                    r={activeEggs.volcano ? 42 : 26}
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
                    {...svgTriggerProps(
                      effectiveLitBeacons > 0
                        ? `Extinguish the Beacons of Gondor (${pt.name})`
                        : `Light the Beacons of Gondor (${pt.name})`,
                      onTriggerBeacons,
                    )}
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
              className={`easter-egg-btn white-ship ${activeEggs.ship ? "is-sailing" : ""}`}
              {...svgTriggerProps("Set sail from Grey Havens on a White Elven Ship", () =>
                onTriggerEgg("ship"),
              )}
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
              className={`easter-egg-btn bag-end-smoke ${activeEggs.smoke ? "is-puffing" : ""}`}
              {...svgTriggerProps("Blow Old Toby smoke rings above Bag End", () =>
                onTriggerEgg("smoke"),
              )}
            >
              <circle r="8" fill="transparent" />
              <circle cx="0" cy="-2" r="2.2" fill="none" stroke="#9eb3be" strokeWidth="1.1" className="smoke-ring ring-1" />
              <circle cx="3" cy="-8" r="3" fill="none" stroke="#b3c7d1" strokeWidth="1" className="smoke-ring ring-2" />
              <circle cx="-1" cy="-14" r="3.6" fill="none" stroke="#c7d8e0" strokeWidth="0.9" className="smoke-ring ring-3" />
            </g>

            {/* Mount Doom Interactive Caldera Trigger & Eruption Particles */}
            <g
              transform={`translate(${MOUNT_DOOM_COORDS.x} ${MOUNT_DOOM_COORDS.y}) scale(${pinScale})`}
              className={`easter-egg-btn volcano-caldera ${activeEggs.volcano ? "is-erupting" : ""}`}
              {...svgTriggerProps("Stir the fires of Mount Doom", () => onTriggerEgg("volcano"))}
            >
              <circle r="22" fill="transparent" />
              {activeEggs.volcano && (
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
              className={`easter-egg-btn eagles-eyrie ${activeEggs.eagles ? "is-soaring" : ""}`}
              {...svgTriggerProps("Summon the Great Eagles of the Misty Mountains", () =>
                onTriggerEgg("eagles"),
              )}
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
              className={`secret-rune-pin ${durinSolved ? "is-solved" : ""} ${isMoon ? "is-moon-bright" : ""}`}
              {...svgTriggerProps("Approach the Doors of Durin puzzle", () =>
                onOpenRiddle("doors-of-durin"),
              )}
            >
              <circle r="9" fill="#172336" fillOpacity={isMoon ? 0.92 : 0.72} stroke="#8fc4ff" strokeWidth="1.3" />
              <path
                d="M0 -4.5 L1.3 -1.3 L4.5 0 L1.3 1.3 L0 4.5 L-1.3 1.3 L-4.5 0 L-1.3 -1.3 Z"
                fill={durinSolved ? "#ffe382" : "#cde8ff"}
              />
            </g>

            {/* High Pass Riddles in the Dark Shimmer */}
            <g
              transform={`translate(${SECRET_PUZZLE_COORDS.highPassRiddles.x} ${SECRET_PUZZLE_COORDS.highPassRiddles.y}) scale(${pinScale})`}
              className={`secret-rune-pin ${gollumSolved ? "is-solved" : ""}`}
              {...svgTriggerProps("Play Riddles in the Dark beneath the High Pass", () =>
                onOpenRiddle("riddles-in-the-dark"),
              )}
            >
              <circle r="8.5" fill="#211c17" fillOpacity="0.82" stroke="#f0c75a" strokeWidth="1.3" />
              <circle r="3.8" fill="none" stroke={gollumSolved ? "#ffe587" : "#d6b052"} strokeWidth="1.6" />
            </g>

            {/* Minas Morgul Corpselight Crystal & Ghostly Signal Beam */}
            <g
              transform={`translate(${EASTER_EGG_COORDS.morgulBeam.x} ${EASTER_EGG_COORDS.morgulBeam.y}) scale(${pinScale})`}
              className={`easter-egg-btn morgul-crystal ${activeEggs.morgul ? "is-beaming" : ""}`}
              {...svgTriggerProps("Unleash the corpselight beam of Minas Morgul", () =>
                onTriggerEgg("morgul"),
              )}
            >
              <circle r="10" fill="transparent" />
              <polygon
                points="0,-6 3.8,0 0,5 -3.8,0"
                fill="#77e8a1"
                fillOpacity={activeEggs.morgul ? 0.96 : 0.68}
                stroke="#1d4d31"
                strokeWidth="0.9"
              />
              {activeEggs.morgul && (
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
              className={`easter-egg-btn lothlorien-bough ${activeEggs.leaves ? "is-drifting" : ""}`}
              {...svgTriggerProps("Scatter golden mallorn leaves across Lothlórien", () =>
                onTriggerEgg("leaves"),
              )}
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
              {activeEggs.leaves && (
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
              className={`easter-egg-btn isengard-sluice ${activeEggs.flood ? "is-flooding" : ""}`}
              {...svgTriggerProps("Break the dams of the Isen to flood Isengard", () =>
                onTriggerEgg("flood"),
              )}
            >
              <circle r="10" fill="transparent" />
              <path
                d="M -6 -1 Q -3 -4 0 -1 T 6 -1 M -5 3 Q -2 0 1 3 T 6 3"
                fill="none"
                stroke="#5ea3bd"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              {activeEggs.flood && (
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
              className={`easter-egg-btn erebor-dragon-gate ${activeEggs.dragon ? "is-smoking" : ""}`}
              {...svgTriggerProps("Stir dragon smoke from the Lonely Mountain", () =>
                onTriggerEgg("dragon"),
              )}
            >
              <circle r="10" fill="transparent" />
              <path
                d="M -4 3 L 0 -4 L 4 3 Z"
                fill="#995125"
                stroke="#3d1e0c"
                strokeWidth="0.9"
              />
              {activeEggs.dragon && (
                <g pointerEvents="none">
                  <circle cx="0" cy="-2" r="9" fill="url(#dragon-flame-grad)" />
                  <circle cx="-2" cy="-7" r="3" fill="#635349" fillOpacity="0.72" className="dragon-smoke-curl curl-1" />
                  <circle cx="3" cy="-13" r="4.2" fill="#7a685c" fillOpacity="0.6" className="dragon-smoke-curl curl-2" />
                  <circle cx="-1" cy="-19" r="5" fill="#99877a" fillOpacity="0.46" className="dragon-smoke-curl curl-3" />
                </g>
              )}
            </g>
          </g>

          {/* One Ring Wraith-World Layer: Eye of Sauron & Closing Nazgûl Pursuit */}
          {isRing && (
            <WraithWorldLayer
              eyeOrigin={EYE_ORIGIN}
              eyeTarget={eyeTarget}
              pinScale={pinScale}
              onThreatChange={setIsWraithClose}
            />
          )}

          {/* Synchronized Era Timeline Overlay */}
          {timelineSnapshot && (
            <g className="timeline-overlay-layer">
              {/* Progressive trails for all parties */}
              {timelineSnapshot.parties.map((party) => (
                <path
                  key={`trail-${party.id}`}
                  d={party.trailPath}
                  fill="none"
                  stroke={party.color}
                  strokeWidth={focusParty === party.id ? 3.5 * pinScale : 2.4 * pinScale}
                  strokeDasharray={
                    party.kind === "men"
                      ? `${5.2 * pinScale} ${3.2 * pinScale}`
                      : party.kind === "dwarves"
                        ? `${2.4 * pinScale} ${2.4 * pinScale}`
                        : party.kind === "shadow"
                          ? `${4 * pinScale} ${2.6 * pinScale}`
                          : undefined
                  }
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

              {/* Moving Party Markers (distinct shapes & crests by kindred, fanned cleanly when clustered) */}
              {timelineSnapshot.parties.map((party, idx) => {
                const placement = timelinePlacements[idx] ?? {
                  x: party.point.x,
                  y: party.point.y,
                  labelX: 0,
                  labelY: -15,
                  labelAnchor: "middle" as const,
                };
                const isFocused = focusParty === party.id;
                const fillColor =
                  party.id === "gandalf" && party.status === "fallen" ? "#415268" : party.color;

                return (
                  <g
                    key={`party-${party.id}`}
                    data-marker-kind={party.kind}
                    transform={`translate(${placement.x.toFixed(1)} ${placement.y.toFixed(1)}) scale(${pinScale})`}
                    className={`timeline-party-token ${isFocused ? "is-focused" : ""}`}
                    {...svgTriggerProps(
                      `Follow ${party.name} (${party.kindLabel})`,
                      () => onSelectTimelineParty(party.id),
                    )}
                  >
                    {(isFocused || party.status === "fallen") && (
                      <circle
                        r="14.5"
                        fill="none"
                        stroke={party.status === "fallen" ? "#c2e0ff" : "#f7d46c"}
                        strokeWidth="1.8"
                        className="pin-pulse-ring"
                      />
                    )}
                    <TimelineMarkerBadge kind={party.kind} fill={fillColor} badge={party.badge} />
                    <text
                      x={placement.labelX}
                      y={placement.labelY}
                      textAnchor={placement.labelAnchor}
                      className="timeline-token-label"
                    >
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
                      {...svgTriggerProps(`Choice ${idx + 1}: ${choice.label}`, () =>
                        questOverlay.onChoose(choice),
                      )}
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
                    {...svgTriggerProps(`Route stop ${idx + 1}: ${stop.title}`, () =>
                      onSelectRouteStop(idx),
                    )}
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
              const side = Object.hasOwn(LABEL_SIDE, loc.id) ? LABEL_SIDE[loc.id]! : "bottom";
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
                  onMouseEnter={() => setHoveredPinId(loc.id)}
                  onMouseLeave={() => setHoveredPinId((prev) => (prev === loc.id ? null : prev))}
                  {...svgTriggerProps(`${loc.name}, ${loc.region}`, () =>
                    onSelect({ kind: "location", id: loc.id }),
                  )}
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
                    onMouseEnter={() => setHoveredPinId(battle.id)}
                    onMouseLeave={() =>
                      setHoveredPinId((prev) => (prev === battle.id ? null : prev))
                    }
                    {...svgTriggerProps(`${battle.name} (${battle.date})`, () =>
                      onSelect({ kind: "battle", id: battle.id }),
                    )}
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
            const phase = tactic.phases[clamp(phaseIndex, 0, tactic.phases.length - 1)];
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
                    {...svgTriggerProps(`Peer into ${stone.name} (${stone.locationLabel})`, () =>
                      onSelectPalantir?.(stone.id),
                    )}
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
            spinning={Boolean(activeEggs.compass)}
            onActivate={() => {
              if (shouldIgnoreClick()) return;
              onTriggerEgg("compass");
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
              {timelineSnapshot ? timelineSnapshot.cartoucheLabel : "THE THIRD AGE · TA 2799–3021"}
            </text>
            <text x="128" y="61" textAnchor="middle" className="cartouche-meta">
              Westmarch Atlas &amp; Chronicles
            </text>
          </g>

          {/* 100 miles ≈ 68 map units */}
          <g transform="translate(267 1012)" pointerEvents="none">
            <text x="136" y="-5" textAnchor="middle" className="scale-bar-heading">
              MILES
            </text>
            {SCALE_SEGMENTS.map((seg) => (
              <rect
                key={seg.x}
                x={seg.x}
                y="0"
                width={seg.w}
                height="5"
                fill={seg.dark ? "#4a3220" : "#f3e4c3"}
                stroke={seg.dark ? undefined : "#4a3220"}
                strokeWidth={seg.dark ? undefined : "0.9"}
              />
            ))}
            <rect x="0" y="0" width="272" height="5" fill="none" stroke="#4a3220" strokeWidth="0.9" />
            {SCALE_TICKS.map((tick) => (
              <text key={tick.x} x={tick.x} y="16" textAnchor="middle" className="scale-bar-label">
                {tick.label}
              </text>
            ))}
          </g>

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

      {atmosphere !== "clear" && (
        <div className={`map-atmosphere-layer is-${atmosphere}`} aria-hidden="true">
          {atmosphere === "helms-deep-storm" ? (
            <>
              <div className="atmo-storm-rain" />
              <div className="atmo-storm-flash" />
            </>
          ) : (
            <svg
              className="map-atmosphere-svg"
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              preserveAspectRatio="xMidYMid slice"
            >
              {ATMOSPHERE_MOTES.map((mote, idx) => (
                <circle
                  key={idx}
                  cx={mote.x}
                  cy={mote.y}
                  r={atmosphere === "dawnless-day" ? mote.r * 1.15 : mote.r}
                  className={`atmo-mote is-${atmosphere} delay-${mote.delay} path-${mote.variant}`}
                />
              ))}
            </svg>
          )}
        </div>
      )}

      {isRing && (
        <div
          className={`ring-vignette ${isWraithClose ? "is-close" : ""}`}
          aria-hidden="true"
        />
      )}

      <div className="map-bottom-dock">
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
        {bottomTools}
      </div>
    </div>
  );
}
