import {
  type ReactNode,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ARGONATH_COORDS,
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
  SUNKEN_NUMENOR_OUTLINE,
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
import {
  BATTLE_BY_ID,
  BATTLES,
  FACTION_META,
  LOCATION_BY_ID,
  LOCATIONS,
} from "../data/lore.ts";
import { NUMENOR_LANDMARKS, isNumenorLocationId } from "../data/numenor.ts";
import {
  DELVING_BY_ID,
  GREAT_HORNS,
  HORN_ACCENT,
  OATHBREAKERS_STATIONS,
  RINGS_OF_POWER,
  RING_STYLE_BY_KIND,
} from "../data/mapWonders.ts";
import { PALANTIRI, PALANTIR_BY_ID } from "../data/palantiri.ts";
import { isChoiceAvailable } from "../lib/quest.ts";
import type {
  BattleTactic,
  DwarvenDelving,
  EasterEggId,
  GreatHornSpec,
  Location,
  MapAtmosphere,
  MapLens,
  PalantirId,
  Point,
  QuestChoice,
  QuestFlag,
  QuestNode,
  RiddlePuzzleId,
  RingOfPowerNode,
  Selection,
  TimelinePartyId,
  TimelinePartyState,
  TimelineSnapshot,
} from "../data/types.ts";
import {
  type CameraState,
  buildUndirectedArcEdges,
  clamp,
} from "../lib/camera.ts";
import {
  type DividerMeasurement,
  type DividerWaypoint,
  measureDividerPath,
} from "../lib/dividers.ts";
import type { EagleFlightArcSpec } from "../lib/eagleRelay.ts";
import {
  type LabelSide,
  getBattlePinOffset,
  resolveMapLabelLayout,
} from "../lib/mapLabels.ts";
import {
  PHIAL_DEFAULT_TARGET,
  PHIAL_LANTERN_RADIUS,
  getIlluminatedShrines,
} from "../lib/phialLantern.ts";
import type {
  MapAmbientScene,
  MapPulseRing,
} from "../lib/mapAmbientRenderer.ts";
import {
  DEFAULT_SEAT_TARGET,
  type SeatTrayState,
  evaluateSeatOfSeeing,
} from "../lib/seatOfSeeing.ts";
import { createSvgTriggerProps } from "../lib/svgTrigger.ts";
import { DEFAULT_RING_TARGET } from "../lib/wraithPursuit.ts";
import {
  ArgonathMapGlyph,
  BattleSwordsIcon,
  CompassRose,
  LocationGlyph,
  TimelineMarkerBadge,
} from "./Heraldry.tsx";
import { MapAmbientCanvas } from "./MapAmbientCanvas.tsx";
import { MapEasterEggsLayer } from "./MapEasterEggsLayer.tsx";
import { MapWondersLayer } from "./MapWondersLayer.tsx";
import { PhialWorldLayer } from "./PhialWorldLayer.tsx";
import { RingsOfPowerLayer } from "./RingsOfPowerLayer.tsx";
import {
  type WraithKnockbackSignal,
  WraithWorldLayer,
} from "./WraithWorldLayer.tsx";

const BARAD_DUR_COORDS = LOCATION_BY_ID.get("barad-dur")!.coords;
const MOUNT_DOOM_COORDS = LOCATION_BY_ID.get("mount-doom")!.coords;
const EYE_ORIGIN: Point = { x: BARAD_DUR_COORDS.x, y: BARAD_DUR_COORDS.y - 20 };

const EGG_PULSE_SPECS: ReadonlyArray<{
  key: EasterEggId;
  coord: Point;
  r: number;
  strokeWidth: number;
  color: string;
  moonColor?: string;
  ringColor?: string;
}> = [
  {
    key: "woses",
    coord: EASTER_EGG_COORDS.wosesDrums,
    r: 16,
    strokeWidth: 1.8,
    color: "#ff9b54",
  },
  {
    key: "mirrormere",
    coord: EASTER_EGG_COORDS.mirrormereStars,
    r: 14,
    strokeWidth: 1.5,
    color: "#cde8ff",
  },
  {
    key: "gladden",
    coord: EASTER_EGG_COORDS.gladdenGlint,
    r: 14,
    strokeWidth: 1.5,
    color: "#ffd86e",
  },
  {
    key: "numenor",
    coord: EASTER_EGG_COORDS.sunkenNumenor,
    r: 18,
    strokeWidth: 1.5,
    color: "#bdeaff",
  },
  {
    key: "stoneTrolls",
    coord: EASTER_EGG_COORDS.stoneTrolls,
    r: 15,
    strokeWidth: 1.5,
    color: "#ffe28a",
    moonColor: "#ffa84c",
  },
  {
    key: "fangornEnts",
    coord: EASTER_EGG_COORDS.fangornEnts,
    r: 16,
    strokeWidth: 1.6,
    color: "#8cd668",
  },
  {
    key: "rauros",
    coord: EASTER_EGG_COORDS.raurosBoat,
    r: 15,
    strokeWidth: 1.5,
    color: "#9ee2ff",
  },
  {
    key: "watcher",
    coord: EASTER_EGG_COORDS.moriaWatcher,
    r: 16,
    strokeWidth: 1.5,
    color: "#6ec4a4",
  },
  {
    key: "blueWizards",
    coord: EASTER_EGG_COORDS.blueWizards,
    r: 16,
    strokeWidth: 1.5,
    color: "#7cc8ff",
  },
  {
    key: "dorwinionBarge",
    coord: EASTER_EGG_COORDS.dorwinionBarge,
    r: 14,
    strokeWidth: 1.4,
    color: "#f2ca68",
  },
  {
    key: "haradOliphaunts",
    coord: EASTER_EGG_COORDS.haradOliphaunts,
    r: 16,
    strokeWidth: 1.6,
    color: "#ff8c52",
  },
  {
    key: "corsairsUmbar",
    coord: EASTER_EGG_COORDS.corsairsUmbar,
    r: 15,
    strokeWidth: 1.5,
    color: "#e05a47",
  },
  {
    key: "dolAmrothSwan",
    coord: EASTER_EGG_COORDS.dolAmrothSwan,
    r: 15,
    strokeWidth: 1.5,
    color: "#b8e3ff",
  },
  {
    key: "nurnenFields",
    coord: EASTER_EGG_COORDS.nurnenFields,
    r: 16,
    strokeWidth: 1.5,
    color: "#9de066",
  },
  {
    key: "carnDumCrown",
    coord: EASTER_EGG_COORDS.carnDumCrown,
    r: 16,
    strokeWidth: 1.6,
    color: "#9cd6ff",
    ringColor: "#ff6640",
  },
  {
    key: "witheredHeathDrake",
    coord: EASTER_EGG_COORDS.witheredHeathDrake,
    r: 15,
    strokeWidth: 1.5,
    color: "#a8d8f5",
  },
  {
    key: "annuminasStar",
    coord: EASTER_EGG_COORDS.annuminasStar,
    r: 15,
    strokeWidth: 1.5,
    color: "#dceeff",
  },
  {
    key: "tharbadBridge",
    coord: EASTER_EGG_COORDS.tharbadBridge,
    r: 14,
    strokeWidth: 1.4,
    color: "#8ad0e8",
  },
  {
    key: "tolMorwen",
    coord: EASTER_EGG_COORDS.tolMorwen,
    r: 16,
    strokeWidth: 1.5,
    color: "#c4e8ff",
  },
  {
    key: "entwivesGardens",
    coord: EASTER_EGG_COORDS.entwivesGardens,
    r: 16,
    strokeWidth: 1.5,
    color: "#ffd278",
  },
  {
    key: "shadowfaxRohan",
    coord: EASTER_EGG_COORDS.shadowfaxRohan,
    r: 15,
    strokeWidth: 1.5,
    color: "#eef6ff",
  },
  {
    key: "caradhrasStorm",
    coord: EASTER_EGG_COORDS.caradhrasStorm,
    r: 15,
    strokeWidth: 1.5,
    color: "#d6ecff",
  },
  {
    key: "barrowDowns",
    coord: EASTER_EGG_COORDS.barrowDowns,
    r: 15,
    strokeWidth: 1.5,
    color: "#d9eeff",
  },
];

interface PartyTokenPlacement {
  x: number;
  y: number;
  preferredSide: LabelSide;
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
        if (
          Math.hypot(a.point.x - b.point.x, a.point.y - b.point.y) <
          20 * Math.max(0.85, pinScale)
        ) {
          visited[j] = true;
          component.push(j);
        }
      }
    }

    if (component.length === 1) {
      const p = parties[component[0]!]!.point;
      result[component[0]!] = { x: p.x, y: p.y, preferredSide: "top" };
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
        preferredSide: "top",
      };
      result[component[1]!] = {
        x: cx + offsetX,
        y: cy + offsetY,
        preferredSide: "bottom",
      };
      continue;
    }

    const radius = (component.length <= 4 ? 18 : 24) * pinScale;
    component.forEach((partyIdx, slot) => {
      const angle = -Math.PI / 2 + (2 * Math.PI * slot) / component.length;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const preferredSide: LabelSide =
        sin > 0.28
          ? "bottom"
          : Math.abs(sin) <= 0.28
            ? cos >= 0
              ? "right"
              : "left"
            : "top";
      result[partyIdx] = {
        x: cx + cos * radius,
        y: cy + sin * radius,
        preferredSide,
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
  {
    key: "dune",
    paths: TERRAIN_TEXTURES.desertDunes,
    stroke: "#855f36",
    width: 0.95,
    opacity: 0.34,
    cap: "round",
  },
  {
    key: "frost",
    paths: TERRAIN_TEXTURES.frostDrift,
    stroke: "#6e7c7b",
    width: 0.85,
    opacity: 0.32,
    dash: "5 3",
  },
  {
    key: "fissure",
    paths: TERRAIN_TEXTURES.volcanicFissures,
    stroke: "#4f2918",
    width: 0.9,
    opacity: 0.42,
    cap: "round",
  },
  {
    key: "hachure",
    paths: ESCARPMENT_HACHURES,
    stroke: "#4a311c",
    width: 0.85,
    opacity: 0.48,
    cap: "round",
  },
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
  isRing,
  showTopography,
  showNumenorLandmarks,
}: {
  isMoon: boolean;
  isRing: boolean;
  showTopography: boolean;
  showNumenorLandmarks: boolean;
}) {
  const baseFill = isMoon
    ? "url(#parchment-moon)"
    : isRing
      ? "url(#parchment-wraith)"
      : "url(#parchment-base)";
  const seaFill = isMoon
    ? "url(#sea-moon)"
    : isRing
      ? "url(#sea-wraith)"
      : "url(#sea-wash)";

  return (
    <>
      <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill={baseFill} />
      <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill={seaFill} />

      <g
        stroke="#6b4e35"
        strokeOpacity="0.11"
        strokeWidth="0.8"
        pointerEvents="none"
      >
        <line x1="28" y1="275" x2="1572" y2="275" />
        <line x1="28" y1="550" x2="1572" y2="550" />
        <line x1="28" y1="825" x2="1572" y2="825" />
        <line x1="400" y1="28" x2="400" y2="1072" />
        <line x1="800" y1="28" x2="800" y2="1072" />
        <line x1="1200" y1="28" x2="1200" y2="1072" />
        <line
          x1="152"
          y1="910"
          x2="620"
          y2="28"
          strokeDasharray="3 7"
          strokeOpacity="0.08"
        />
        <line
          x1="152"
          y1="910"
          x2="1180"
          y2="28"
          strokeDasharray="3 7"
          strokeOpacity="0.08"
        />
        <line
          x1="152"
          y1="910"
          x2="1572"
          y2="410"
          strokeDasharray="3 7"
          strokeOpacity="0.08"
        />
      </g>

      <g fill="none" pointerEvents="none">
        {COAST_RIPPLE_PATHS.map((d, idx) => (
          <path
            key={idx}
            d={d}
            stroke="#4d6266"
            strokeOpacity={idx === 0 ? 0.2 : idx === 1 ? 0.14 : 0.08}
            strokeWidth={idx === 0 ? 1.05 : 0.85}
            strokeDasharray={idx >= 2 ? "6 4" : undefined}
            className="coast-ripple"
          />
        ))}
      </g>

      <g className="sunken-numenor-outline" fill="none" pointerEvents="none">
        {(() => {
          const numenorLit = isMoon || showNumenorLandmarks;
          const numenorStroke = numenorLit
            ? "#98d1f5"
            : isRing
              ? "#5e5b69"
              : "#41626a";
          return (
            <>
              <path
                d={SUNKEN_NUMENOR_OUTLINE.ripplePath}
                stroke={numenorLit ? "#7db7e0" : isRing ? "#666373" : "#4d6266"}
                strokeOpacity={numenorLit ? 0.34 : 0.13}
                strokeWidth="0.65"
                strokeDasharray="5 4"
              />
              <path
                d={SUNKEN_NUMENOR_OUTLINE.coastPath}
                fill={numenorLit ? "#6ba8cc" : isRing ? "#6d6a78" : "#5e8792"}
                fillOpacity={numenorLit ? 0.18 : 0.065}
                stroke={numenorStroke}
                strokeOpacity={numenorLit ? 0.62 : 0.28}
                strokeWidth="0.9"
                strokeDasharray="2.8 2.1"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path
                d={SUNKEN_NUMENOR_OUTLINE.meneltarmaPath}
                stroke={numenorStroke}
                strokeOpacity={numenorLit ? 0.45 : 0.16}
                strokeWidth="0.65"
                strokeDasharray="1.8 1.8"
              />
              {SUNKEN_NUMENOR_OUTLINE.islets.map((islet) => (
                <circle
                  key={`${islet.x}-${islet.y}`}
                  cx={islet.x}
                  cy={islet.y}
                  r={islet.r}
                  stroke={numenorStroke}
                  strokeOpacity={numenorLit ? 0.45 : 0.22}
                  strokeWidth="0.65"
                />
              ))}
            </>
          );
        })()}
      </g>

      <path d={MAIN_LANDMASS_PATH} fill={baseFill} />

      <g clipPath="url(#landmass-clip)" pointerEvents="none">
        <path
          d={MAIN_LANDMASS_PATH}
          fill="none"
          stroke={isRing ? "#736d7c" : "#9c7b52"}
          strokeOpacity="0.2"
          strokeWidth="12"
        />
        <path
          d={MORDOR_PLATEAU_PATH}
          fill={isRing ? "#6c6675" : "url(#mordor-ash)"}
          fillOpacity={isRing ? 0.34 : undefined}
        />
        {showTopography && (
          <>
            <g>
              {BIOME_WASHES.map((wash) => {
                const washCol = isRing ? "#857e8f" : wash.fill;
                return (
                  <g
                    key={wash.id}
                    stroke={washCol}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  >
                    <path
                      d={wash.path}
                      fill="none"
                      strokeWidth="40"
                      strokeOpacity={wash.opacity * 0.16}
                    />
                    <path
                      d={wash.path}
                      fill="none"
                      strokeWidth="20"
                      strokeOpacity={wash.opacity * 0.28}
                    />
                    <path
                      d={wash.path}
                      fill={washCol}
                      fillOpacity={wash.opacity * 0.78}
                      strokeWidth="8"
                      strokeOpacity={wash.opacity * 0.34}
                    />
                  </g>
                );
              })}
            </g>
            {ELEVATION_CONTOURS.map((contour, idx) => (
              <path
                key={idx}
                d={contour.path}
                fill={isRing ? "#7c7785" : contour.fill}
                fillOpacity={contour.fillOpacity}
                stroke={isRing ? "#4e4957" : "#5c3f25"}
                strokeOpacity={contour.strokeOpacity}
                strokeWidth={contour.tier >= 3 ? 0.8 : 0.65}
              />
            ))}
            {TERRAIN_TEXTURE_LAYERS.map((layer) => (
              <g
                key={layer.key}
                fill="none"
                stroke={isRing ? "#544f5d" : layer.stroke}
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
            fill={isRing ? "#6d6a78" : zone.tint}
            fillOpacity="0.2"
          />
        ))}
      </g>

      <path
        d={MAIN_LANDMASS_PATH}
        fill="none"
        stroke={isRing ? "#3d3845" : "#422c1b"}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />

      {INLAND_LAKES.map((lake) => (
        <g key={lake.name}>
          <path
            d={lake.path}
            fill={isRing ? "#999ca8" : "url(#lake-water)"}
            fillOpacity="0.82"
            stroke={isRing ? "#3d3845" : "#422c1b"}
            strokeWidth="1.35"
          />
          {lake.ripplePath && (
            <path
              d={lake.ripplePath}
              fill="none"
              stroke={isRing ? "#595c68" : "#496063"}
              strokeOpacity="0.18"
              strokeWidth="0.75"
            />
          )}
        </g>
      ))}

      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {RIVER_PATHS.map((river) => (
          <path
            key={`${river.name}-bank`}
            d={river.path}
            stroke={isRing ? "#9c9aa8" : "#a4b6af"}
            strokeWidth={river.width + 1.4}
            strokeOpacity={river.tributary ? 0.36 : 0.55}
          />
        ))}
        {RIVER_PATHS.map((river) => (
          <path
            key={`${river.name}-water`}
            d={river.path}
            stroke={isRing ? "#4f4c59" : "#425356"}
            strokeWidth={river.width}
            strokeOpacity={river.tributary ? 0.72 : 0.88}
          />
        ))}
      </g>

      {ISLAND_PATHS.map((d, idx) => (
        <path
          key={idx}
          d={d}
          fill={baseFill}
          stroke={isRing ? "#3d3845" : "#422c1b"}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      ))}

      <g
        stroke={isRing ? "#54505c" : "#565436"}
        strokeWidth="0.9"
        fill="none"
        strokeOpacity="0.65"
      >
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
              <path
                d={road.path}
                stroke={isRing ? "#dad2de" : "#f3e4c3"}
                strokeOpacity="0.45"
                strokeWidth="2.4"
              />
              <path
                d={road.path}
                stroke={isRing ? "#564f5e" : "#6b4528"}
                strokeOpacity="0.54"
                strokeWidth="1.05"
                strokeDasharray="4.5 3.5"
              />
            </g>
          ))}
        </g>
      )}

      <g className="cartography-glyphs" pointerEvents="none">
        {FOREST_TREES.map((tree, idx) => (
          <use
            key={idx}
            href={`#tree-${tree.variant}`}
            transform={`translate(${tree.x} ${tree.y}) scale(${tree.scale})`}
          />
        ))}
        {MOUNTAIN_GLYPHS.map((peak, idx) => (
          <use
            key={idx}
            href={`#peak-${peak.variant}`}
            transform={`translate(${peak.x} ${peak.y}) scale(${peak.scale})`}
          />
        ))}
      </g>

      {showTopography && (
        <ArgonathMapGlyph x={ARGONATH_COORDS.x} y={ARGONATH_COORDS.y} />
      )}

      <g pointerEvents="none">
        {REGION_LABELS.map((label) => (
          <text
            key={label.text}
            x={label.x}
            y={label.y}
            fontSize={label.size}
            textAnchor="middle"
            transform={
              label.rotate
                ? `rotate(${label.rotate} ${label.x} ${label.y})`
                : undefined
            }
            className={label.sea ? "map-sea-label" : "map-region-label"}
          >
            {label.text}
          </text>
        ))}
      </g>
    </>
  );
});

const PaperGrainOverlay = memo(function PaperGrainOverlay() {
  return (
    <svg className="map-paper-grain" aria-hidden="true">
      <defs>
        <filter id="paper-grain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.65"
            numOctaves="3"
            result="noise"
          />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.45  0 0 0 0 0.32  0 0 0 0 0.18  0 0 0 0.065 0"
          />
        </filter>
      </defs>
      <rect x="0" y="0" width="100%" height="100%" filter="url(#paper-grain)" />
    </svg>
  );
});

const BASE_MAP_LOCATIONS = LOCATIONS.filter((loc) => !loc.parentLocationId);

const PALANTIR_LEY_EDGES = buildUndirectedArcEdges(
  PALANTIRI,
  PALANTIR_BY_ID,
  (a) => a.linkedIds,
  0.14,
  26,
).map((e) => ({
  key: e.key,
  path: e.path,
  perilous: Boolean(e.a.perilous || e.b.perilous),
}));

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
  cameraGroupRef?: React.RefObject<SVGGElement | null>;
  liveCameraRef?: React.RefObject<CameraState>;
  subscribeCamera?: (listener: (cam: CameraState) => void) => () => void;
  camera: CameraState;
  selection: Selection;
  lens: MapLens;
  atmosphere?: MapAtmosphere;
  showBattles: boolean;
  showTopography: boolean;
  ambientFx?: boolean;
  timelineSnapshot: TimelineSnapshot | null;
  focusParty: TimelinePartyId | "all";
  questOverlay: QuestMapOverlay | null;
  battleTacticOverlay?: BattleTacticOverlay | null;
  showPalantiri?: boolean;
  activePalantirId?: PalantirId | null;
  beaconLitCount: number;
  activeEggs: Partial<Record<EasterEggId, boolean>>;
  solvedRiddles?: ReadonlySet<RiddlePuzzleId>;
  dividersActive?: boolean;
  dividerWaypoints?: readonly DividerWaypoint[];
  dividerMeasurement?: DividerMeasurement | null;
  showSeatOfSeeing?: boolean;
  oathbreakersStage?: number;
  showHorns?: boolean;
  activeHornBurst?: { id: string; nonce: number } | null;
  showDelvings?: boolean;
  selectedDelvingId?: string | null;
  showEagles?: boolean;
  eagleCustomMode?: boolean;
  customEagleOrigin?: Point | null;
  activeEagleFlight?: {
    arc: EagleFlightArcSpec;
    nonce: number;
    blocked: boolean;
  } | null;
  selectedRingId?: string | null;
  wraithKnockbackSignal?: WraithKnockbackSignal | null;
  mapTremor?: boolean;
  searchReactionPulse?: { x: number; y: number; color: string } | null;
  shouldIgnoreClick: () => boolean;
  onSelect: (selection: Selection) => void;
  onSelectPalantir?: (id: PalantirId) => void;
  onSelectTimelineParty: (party: TimelinePartyId) => void;
  onTriggerBeacons: () => void;
  onTriggerEgg: (id: EasterEggId) => void;
  onOpenRiddle: (id: RiddlePuzzleId) => void;
  onMapCanvasClick?: (pt: Point, label?: string) => void;
  onSeatStateChange?: (seat: SeatTrayState | null) => void;
  onSeatOfSeeingBaradDur?: () => void;
  onSanctuaryEnter?: (
    sanctuaryId: "old-forest" | "rivendell" | "lothlorien",
  ) => void;
  onIlluminateCirithUngol?: () => void;
  onSoundHorn?: (horn: GreatHornSpec) => void;
  onSelectDelving?: (delving: DwarvenDelving) => void;
  onLaunchEagleArc?: (arc: EagleFlightArcSpec) => void;
  onTriggerOathbreakers?: () => void;
  onSelectRing?: (ring: RingOfPowerNode) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  toolTray?: ReactNode;
  handlers: {
    onPointerDown: (e: React.PointerEvent<SVGSVGElement>) => void;
    onPointerMove: (e: React.PointerEvent<SVGSVGElement>) => void;
    onPointerUp: (e: React.PointerEvent<SVGSVGElement>) => void;
    onPointerCancel: (e: React.PointerEvent<SVGSVGElement>) => void;
  };
}

export const MiddleEarthMap = memo(function MiddleEarthMap({
  svgRef,
  cameraGroupRef,
  liveCameraRef,
  subscribeCamera,
  camera,
  selection,
  lens,
  atmosphere = "clear",
  showBattles,
  showTopography,
  ambientFx = true,
  timelineSnapshot,
  focusParty,
  questOverlay,
  battleTacticOverlay = null,
  showPalantiri = false,
  activePalantirId = null,
  beaconLitCount,
  activeEggs,
  solvedRiddles,
  dividersActive = false,
  dividerWaypoints = [],
  dividerMeasurement: providedDividerMeasurement,
  showSeatOfSeeing = false,
  oathbreakersStage = 0,
  showHorns = false,
  activeHornBurst = null,
  showDelvings = false,
  selectedDelvingId = null,
  showEagles = false,
  eagleCustomMode = false,
  customEagleOrigin = null,
  activeEagleFlight = null,
  selectedRingId = null,
  wraithKnockbackSignal = null,
  mapTremor = false,
  searchReactionPulse = null,
  shouldIgnoreClick,
  onSelect,
  onSelectPalantir,
  onSelectTimelineParty,
  onTriggerBeacons,
  onTriggerEgg,
  onOpenRiddle,
  onMapCanvasClick,
  onSeatStateChange,
  onSeatOfSeeingBaradDur,
  onSanctuaryEnter,
  onIlluminateCirithUngol,
  onSoundHorn,
  onSelectDelving,
  onLaunchEagleArc,
  onTriggerOathbreakers,
  onSelectRing,
  onZoomIn,
  onZoomOut,
  onResetView,
  toolTray,
  handlers,
}: MiddleEarthMapProps) {
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null);
  const [cursorMapPt, setCursorMapPt] = useState<Point | null>(null);
  const [isWraithClose, setIsWraithClose] = useState(false);
  const lastPointerClientRef = useRef<Point | null>(null);

  const isMeasuring = dividersActive || eagleCustomMode;
  const svgTriggerProps = createSvgTriggerProps(shouldIgnoreClick);
  const layerTriggerProps = createSvgTriggerProps(
    shouldIgnoreClick,
    isMeasuring,
  );

  const pinScale = clamp(1 / Math.pow(camera.scale, 0.52), 0.56, 1.35);

  const isSelectedLocation = (loc: Location) =>
    (selection?.kind === "location" && selection.id === loc.id) ||
    questOverlay?.currentNode.locationId === loc.id;

  const timelinePlacements = useMemo(
    () =>
      timelineSnapshot
        ? computePartyClusterPlacements(timelineSnapshot.parties, pinScale)
        : [],
    [timelineSnapshot, pinScale],
  );

  const effectiveLitBeacons = Math.max(
    beaconLitCount,
    timelineSnapshot
      ? Math.round(timelineSnapshot.beaconWaveProgress * BEACON_STATIONS.length)
      : 0,
  );

  const computedDividerMeasurement = useMemo(
    () =>
      providedDividerMeasurement !== undefined
        ? providedDividerMeasurement
        : dividersActive && dividerWaypoints.length > 0
          ? measureDividerPath(dividerWaypoints)
          : null,
    [providedDividerMeasurement, dividersActive, dividerWaypoints],
  );

  const questTrailD = useMemo(() => {
    if (!questOverlay || questOverlay.trailPoints.length < 2) return "";
    return questOverlay.trailPoints
      .map(
        (p, idx) =>
          `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`,
      )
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
        x:
          choice.targetCoords.x + (count === 0 ? 0 : Math.cos(angle) * offsetR),
        y:
          choice.targetCoords.y + (count === 0 ? 0 : Math.sin(angle) * offsetR),
      };
    });
  }, [questOverlay, pinScale]);

  const isMoon = lens === "moon";
  const isRing = lens === "ring";
  const isPhial = lens === "phial";
  const isWards = lens === "wards";
  const showNumenorLandmarks = Boolean(
    isMoon ||
    (selection?.kind === "location" && isNumenorLocationId(selection.id)) ||
    timelineSnapshot?.eraId === "westernesse" ||
    (questOverlay?.currentNode.locationId &&
      isNumenorLocationId(questOverlay.currentNode.locationId)),
  );
  const trackCursor =
    isRing ||
    isPhial ||
    showSeatOfSeeing ||
    (dividersActive && dividerWaypoints.length > 0);

  const labelLayout = useMemo(() => {
    const timelinePartyInputs = timelineSnapshot
      ? timelineSnapshot.parties.map((party, idx) => {
          const pl = timelinePlacements[idx];
          return {
            id: party.id,
            shortLabel: party.shortLabel,
            x: pl?.x ?? party.point.x,
            y: pl?.y ?? party.point.y,
            preferredSide: pl?.preferredSide ?? "top",
          };
        })
      : [];
    const questChoiceInputs = availableQuestChoices.map(({ choice, x, y }) => ({
      id: choice.id,
      targetLabel: choice.targetLabel,
      x,
      y,
    }));
    return resolveMapLabelLayout({
      scale: camera.scale,
      pinScale,
      showTopography,
      showBattles,
      isMoon,
      isWards,
      showNumenorLandmarks,
      showPalantiri,
      effectiveLitBeacons,
      oathbreakersStage,
      showHorns,
      showDelvings,
      selection,
      hoveredPinId,
      questLocationId: questOverlay?.currentNode.locationId,
      timelineSnapshot,
      timelinePartyInputs,
      questChoiceInputs,
      battleTacticOverlay,
    });
  }, [
    camera.scale,
    pinScale,
    showTopography,
    showBattles,
    isMoon,
    isWards,
    showNumenorLandmarks,
    showPalantiri,
    effectiveLitBeacons,
    oathbreakersStage,
    showHorns,
    showDelvings,
    selection,
    hoveredPinId,
    questOverlay?.currentNode.locationId,
    timelineSnapshot,
    timelinePlacements,
    availableQuestChoices,
    battleTacticOverlay,
  ]);

  const filteredDetailLabels = useMemo(
    () =>
      showTopography
        ? DETAIL_LABELS.filter((lbl) =>
            labelLayout.visibleDetailKeys.has(lbl.text),
          )
        : [],
    [showTopography, labelLayout.visibleDetailKeys],
  );

  const solvedSet = useMemo(
    () => solvedRiddles ?? new Set<RiddlePuzzleId>(),
    [solvedRiddles],
  );

  const clientToMapPoint = useCallback(
    (clientX: number, clientY: number, cam: CameraState): Point | null => {
      const svg = svgRef.current;
      if (!svg) return null;
      const rect = svg.getBoundingClientRect();
      if (
        rect.width <= 0 ||
        rect.height <= 0 ||
        !Number.isFinite(cam.scale) ||
        cam.scale <= 0
      ) {
        return null;
      }
      return {
        x: (clientX - rect.left - cam.x) / cam.scale,
        y: (clientY - rect.top - cam.y) / cam.scale,
      };
    },
    [svgRef],
  );

  useEffect(() => {
    if (!trackCursor) {
      setCursorMapPt(null);
    }
    if (!isRing) {
      setIsWraithClose(false);
    }
  }, [trackCursor, isRing]);

  useEffect(() => {
    if (!trackCursor) return;
    const lastClient = lastPointerClientRef.current;
    if (lastClient) {
      const mapped = clientToMapPoint(
        lastClient.x,
        lastClient.y,
        liveCameraRef?.current ?? camera,
      );
      if (mapped) {
        setCursorMapPt(mapped);
      }
    }
  }, [trackCursor, camera, liveCameraRef, clientToMapPoint]);

  const seatEval = useMemo(
    () =>
      showSeatOfSeeing
        ? evaluateSeatOfSeeing(cursorMapPt ?? DEFAULT_SEAT_TARGET, isRing)
        : null,
    [showSeatOfSeeing, cursorMapPt, isRing],
  );
  const seesBaradDur = Boolean(seatEval?.isLookingAtBaradDur);
  const baradDurSightKeyRef = useRef("");
  const lastSeatNotifyKeyRef = useRef("");

  useEffect(() => {
    if (!onSeatStateChange) return;
    const key = seatEval
      ? `${seatEval.sector.id}:${seatEval.isLookingAtBaradDur}`
      : "";
    if (key === lastSeatNotifyKeyRef.current) return;
    lastSeatNotifyKeyRef.current = key;
    onSeatStateChange(
      seatEval
        ? {
            sector: seatEval.sector,
            isLookingAtBaradDur: seatEval.isLookingAtBaradDur,
          }
        : null,
    );
  }, [seatEval, onSeatStateChange]);

  useEffect(() => {
    const key = seesBaradDur ? (isRing ? "ring" : "normal") : "";
    const prev = baradDurSightKeyRef.current;
    if (key && key !== prev && (prev === "" || key === "ring")) {
      onSeatOfSeeingBaradDur?.();
    }
    baradDurSightKeyRef.current = key;
  }, [seesBaradDur, isRing, onSeatOfSeeingBaradDur]);

  const pendingPointerRef = useRef<{ x: number; y: number } | null>(null);
  const pointerFrameRef = useRef(0);

  useEffect(
    () => () => {
      if (pointerFrameRef.current !== 0) {
        cancelAnimationFrame(pointerFrameRef.current);
      }
    },
    [],
  );

  const flushPendingPointer = useCallback(() => {
    pointerFrameRef.current = 0;
    const pt = pendingPointerRef.current;
    pendingPointerRef.current = null;
    if (!pt || !trackCursor) return;
    if (svgRef.current?.getAttribute("data-interacting") === "true") return;
    const mapped = clientToMapPoint(
      pt.x,
      pt.y,
      liveCameraRef?.current ?? camera,
    );
    if (mapped) {
      setCursorMapPt({
        x: clamp(mapped.x, 0, MAP_WIDTH),
        y: clamp(mapped.y, 0, MAP_HEIGHT),
      });
    }
  }, [camera, clientToMapPoint, liveCameraRef, svgRef, trackCursor]);

  const recordPointer = (clientX: number, clientY: number) => {
    lastPointerClientRef.current = { x: clientX, y: clientY };
    if (!trackCursor) return;
    pendingPointerRef.current = { x: clientX, y: clientY };
    if (pointerFrameRef.current === 0) {
      pointerFrameRef.current = requestAnimationFrame(flushPendingPointer);
    }
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    handlers.onPointerDown(e);
    lastPointerClientRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    handlers.onPointerMove(e);
    recordPointer(e.clientX, e.clientY);
  };

  const handleSvgPointerLeave = () => {
    lastPointerClientRef.current = null;
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!isMeasuring || !onMapCanvasClick) return;
    if (shouldIgnoreClick()) return;
    const pt = clientToMapPoint(
      e.clientX,
      e.clientY,
      liveCameraRef?.current ?? camera,
    );
    if (pt) {
      onMapCanvasClick({
        x: clamp(pt.x, 0, MAP_WIDTH),
        y: clamp(pt.y, 0, MAP_HEIGHT),
      });
    }
  };

  const handleSvgDoubleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isMeasuring || shouldIgnoreClick()) return;
    const target = e.target as Element | null;
    if (target?.closest('[role="button"]')) return;
    onResetView();
  };

  const eyeTarget = cursorMapPt ?? DEFAULT_RING_TARGET;
  const phialTarget = cursorMapPt ?? PHIAL_DEFAULT_TARGET;
  const activePhialTarget = isPhial ? phialTarget : null;
  const activeRingThreatTarget = isRing && isWraithClose ? eyeTarget : null;
  const glyphAlpha = isRing ? 0.48 : 1;
  const renderCam = liveCameraRef?.current ?? camera;

  const ambientScene = useMemo<MapAmbientScene>(() => {
    const pulses: MapPulseRing[] = [];
    for (
      let idx = 0;
      idx < Math.min(effectiveLitBeacons, BEACON_STATIONS.length);
      idx++
    ) {
      const pt = BEACON_STATIONS[idx]!;
      pulses.push({
        x: pt.x,
        y: pt.y,
        r: 13,
        color: "#ffcf54",
        strokeWidth: 1.6,
      });
    }
    if (timelineSnapshot) {
      for (const flare of timelineSnapshot.battleFlares) {
        pulses.push({
          x: flare.coords.x,
          y: flare.coords.y,
          r: 14 + flare.intensity * 18,
          color: "#ff6c37",
          strokeWidth: 2,
          fill: "#d93829",
          fillOpacity: 0.2 * flare.intensity,
          scale: pinScale,
        });
      }
      timelineSnapshot.parties.forEach((party, idx) => {
        if (focusParty !== party.id && party.status !== "fallen") return;
        const placement = timelinePlacements[idx] ?? party.point;
        pulses.push({
          x: placement.x,
          y: placement.y,
          r: 14.5,
          color: party.status === "fallen" ? "#c2e0ff" : "#f7d46c",
          strokeWidth: 1.8,
          scale: pinScale,
        });
      });
    }
    if (questOverlay) {
      for (const { choice, x, y } of availableQuestChoices) {
        pulses.push({
          x,
          y,
          r: questOverlay.hoveredChoiceId === choice.id ? 15 : 12,
          color: "#f8d26a",
          strokeWidth: 1.6,
          scale: pinScale,
        });
      }
      pulses.push({
        x: questOverlay.currentNode.coords.x,
        y: questOverlay.currentNode.coords.y,
        r: 15,
        color: "#ffd86e",
        strokeWidth: 2,
        scale: pinScale,
      });
    }
    const selectedLocIds = new Set<string>();
    if (selection?.kind === "location") selectedLocIds.add(selection.id);
    if (questOverlay?.currentNode.locationId) {
      selectedLocIds.add(questOverlay.currentNode.locationId);
    }
    for (const locId of selectedLocIds) {
      const loc = LOCATION_BY_ID.get(locId);
      if (loc) {
        pulses.push({
          x: loc.coords.x,
          y: loc.coords.y,
          r: 17,
          color: "#b5831d",
          strokeWidth: 2,
          scale: pinScale,
        });
      }
    }
    if (showBattles && selection?.kind === "battle") {
      const battle = BATTLE_BY_ID.get(selection.id);
      if (battle) {
        const pinOff = getBattlePinOffset(battle.id);
        pulses.push({
          x: battle.coords.x + pinOff.x * pinScale,
          y: battle.coords.y + pinOff.y * pinScale,
          r: 14,
          color: "#9e2a22",
          strokeWidth: 2,
          scale: pinScale * 0.9,
        });
      }
    }
    if (showPalantiri) {
      for (const stone of PALANTIRI) {
        const isActive = activePalantirId === stone.id;
        pulses.push({
          x: stone.coords.x,
          y: stone.coords.y,
          r: isActive ? 15 : 12.5,
          color: isActive ? "#ffe187" : stone.perilous ? "#ff8454" : "#b6d2ff",
          strokeWidth: 1.4,
          scale: pinScale,
        });
      }
    }
    if (oathbreakersStage > 0) {
      for (
        let i = 0;
        i < Math.min(oathbreakersStage, OATHBREAKERS_STATIONS.length);
        i++
      ) {
        const station = OATHBREAKERS_STATIONS[i]!;
        pulses.push({
          x: station.coords.x,
          y: station.coords.y,
          r: 11,
          color: "#85ffe3",
          strokeWidth: 1.4,
          scale: pinScale,
        });
      }
    }
    if (showHorns) {
      for (const horn of GREAT_HORNS) {
        pulses.push({
          x: horn.coords.x,
          y: horn.coords.y,
          r: 13.5,
          color: HORN_ACCENT[horn.tone].rim,
          strokeWidth: 1.5,
          scale: pinScale,
        });
      }
    }
    if (showDelvings && selectedDelvingId) {
      const delving = DELVING_BY_ID.get(selectedDelvingId);
      if (delving) {
        pulses.push({
          x: delving.coords.x,
          y: delving.coords.y,
          r: 13,
          color: "#ffe296",
          strokeWidth: 1.6,
          scale: pinScale,
        });
      }
    }
    if (showEagles) {
      if (customEagleOrigin) {
        pulses.push({
          x: customEagleOrigin.x,
          y: customEagleOrigin.y,
          r: 11,
          color: "#ffe382",
          strokeWidth: 1.4,
          scale: pinScale,
        });
      }
      if (activeEagleFlight?.blocked) {
        pulses.push({
          x: activeEagleFlight.arc.to.x,
          y: activeEagleFlight.arc.to.y,
          r: 16,
          color: "#ff683b",
          strokeWidth: 1.6,
          dash: [4, 3],
          scale: pinScale,
        });
      }
    }
    if (isWards && selectedRingId) {
      const ring = RINGS_OF_POWER.find((r) => r.id === selectedRingId);
      if (ring) {
        pulses.push({
          x: ring.coords.x,
          y: ring.coords.y,
          r: 14,
          color: RING_STYLE_BY_KIND[ring.kind].rim,
          strokeWidth: 1.6,
          scale: pinScale,
        });
      }
    }
    if (activePhialTarget) {
      for (const shrine of getIlluminatedShrines(
        activePhialTarget,
        PHIAL_LANTERN_RADIUS,
      )) {
        pulses.push({
          x: shrine.coords.x,
          y: shrine.coords.y,
          r: 14,
          color: "#dff5ff",
          strokeWidth: 1.4,
          scale: pinScale,
        });
      }
    }
    if (activeRingThreatTarget) {
      pulses.push({
        x: activeRingThreatTarget.x,
        y: activeRingThreatTarget.y,
        r: 22,
        color: "#ff5c38",
        strokeWidth: 1.5,
        scale: pinScale,
      });
    }
    for (const spec of EGG_PULSE_SPECS) {
      if (activeEggs[spec.key]) {
        pulses.push({
          x: spec.coord.x,
          y: spec.coord.y,
          r: spec.r,
          color:
            isRing && spec.ringColor
              ? spec.ringColor
              : isMoon && spec.moonColor
                ? spec.moonColor
                : spec.color,
          strokeWidth: spec.strokeWidth,
          scale: pinScale,
        });
      }
    }
    if (searchReactionPulse) {
      pulses.push({
        x: searchReactionPulse.x,
        y: searchReactionPulse.y,
        r: 18,
        color: searchReactionPulse.color,
        strokeWidth: 1.8,
        scale: pinScale,
      });
    }

    return {
      ambientFx,
      lens,
      showTopography,
      pinScale,
      volcanoActive: Boolean(activeEggs.volcano),
      activeEggs,
      solvedRiddles: solvedSet,
      effectiveLitBeacons,
      pulses,
      eyeCorona: isRing
        ? { x: EYE_ORIGIN.x, y: EYE_ORIGIN.y, scale: pinScale }
        : null,
      phialBeam:
        isPhial && activePhialTarget
          ? {
              x: activePhialTarget.x,
              y: activePhialTarget.y,
              radius: PHIAL_LANTERN_RADIUS,
            }
          : null,
    };
  }, [
    ambientFx,
    lens,
    showTopography,
    pinScale,
    activeEggs,
    solvedSet,
    effectiveLitBeacons,
    timelineSnapshot,
    focusParty,
    timelinePlacements,
    questOverlay,
    availableQuestChoices,
    selection,
    showBattles,
    showPalantiri,
    activePalantirId,
    oathbreakersStage,
    showHorns,
    showDelvings,
    selectedDelvingId,
    showEagles,
    customEagleOrigin,
    activeEagleFlight,
    isWards,
    isMoon,
    selectedRingId,
    activePhialTarget,
    isPhial,
    isRing,
    activeRingThreatTarget,
    searchReactionPulse,
  ]);

  return (
    <div
      className={[
        "map-stage",
        ambientFx ? "has-ambient-fx" : "",
        isMoon ? "is-moon-lens" : "",
        isRing ? "is-ring-lens" : "",
        isMeasuring ? "is-measuring" : "",
        activeEggs.volcano || mapTremor ? "is-tremor" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <svg
        ref={svgRef}
        className="map-svg"
        role="group"
        aria-roledescription="interactive map"
        aria-label="Interactive Third Age Map of Middle-earth"
        onPointerDown={handleSvgPointerDown}
        onPointerMove={handleSvgPointerMove}
        onPointerUp={handlers.onPointerUp}
        onPointerCancel={handlers.onPointerCancel}
        onPointerLeave={handleSvgPointerLeave}
        onClick={handleSvgClick}
        onDoubleClick={handleSvgDoubleClick}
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

          <radialGradient id="parchment-wraith" cx="52%" cy="48%" r="74%">
            <stop offset="0%" stopColor="#d9d1dc" />
            <stop offset="58%" stopColor="#c5bccb" />
            <stop offset="100%" stopColor="#a79dae" />
          </radialGradient>

          <radialGradient id="sea-wraith" cx="14%" cy="54%" r="64%">
            <stop offset="0%" stopColor="#9496a6" stopOpacity="0.72" />
            <stop offset="56%" stopColor="#acb0bd" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#c5bccb" stopOpacity="0.12" />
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

          <clipPath id="landmass-clip">
            <path d={MAIN_LANDMASS_PATH} />
          </clipPath>

          <g id="peak-alpine">
            <path
              d="M-11 7 L-1.5 -10 L3 -4 L11 7 Z"
              fill="#dfc496"
              fillOpacity={0.85 * glyphAlpha}
            />
            <path
              d="M-1.5 -10 L3 -4 L11 7 L-2 7 L1 1 Z"
              fill="#826341"
              fillOpacity={0.42 * glyphAlpha}
            />
            <path
              d="M-11 7 L-1.5 -10 L11 7"
              fill="none"
              stroke="#432b18"
              strokeWidth="1.2"
              strokeOpacity={glyphAlpha}
              strokeLinejoin="round"
            />
            <path
              d="M-1.5 -10 L1 1 L-4 7 M1 -4 L5 7 M3.5 1 L7 7"
              fill="none"
              stroke="#432b18"
              strokeWidth="0.8"
              strokeOpacity={0.62 * glyphAlpha}
            />
          </g>

          <g id="peak-broad">
            <path
              d="M-13 7 L-4 -7 L0 -3 L5 -8.5 L13 7 Z"
              fill="#dbc091"
              fillOpacity={0.82 * glyphAlpha}
            />
            <path
              d="M5 -8.5 L13 7 L2 7 L5 -1 Z"
              fill="#7d5e3c"
              fillOpacity={0.38 * glyphAlpha}
            />
            <path
              d="M-13 7 L-4 -7 L0 -3 L5 -8.5 L13 7"
              fill="none"
              stroke="#462e1b"
              strokeWidth="1.15"
              strokeOpacity={glyphAlpha}
              strokeLinejoin="round"
            />
            <path
              d="M-4 -7 L-2 2 L-6 7 M5 -8.5 L4 1 L1 7 M7 -2 L9.5 7"
              fill="none"
              stroke="#462e1b"
              strokeWidth="0.75"
              strokeOpacity={0.58 * glyphAlpha}
            />
          </g>

          <g id="peak-spire">
            <path
              d="M-9 7 L0 -12 L9 7 Z"
              fill="#d4b582"
              fillOpacity={0.86 * glyphAlpha}
            />
            <path
              d="M0 -12 L9 7 L-1 7 L1 -1 Z"
              fill="#6f5133"
              fillOpacity={0.48 * glyphAlpha}
            />
            <path
              d="M-9 7 L0 -12 L9 7"
              fill="none"
              stroke="#3b2413"
              strokeWidth="1.2"
              strokeOpacity={glyphAlpha}
              strokeLinejoin="round"
            />
            <path
              d="M0 -12 L1 -1 L-3 7 M2 -5 L5 7"
              fill="none"
              stroke="#3b2413"
              strokeWidth="0.8"
              strokeOpacity={0.65 * glyphAlpha}
            />
          </g>

          <g id="peak-hill">
            <path
              d="M-10 5 C-5 -3.5, 4 -3.5, 10 5 Z"
              fill="#cfb27f"
              fillOpacity={0.58 * glyphAlpha}
            />
            <path
              d="M-10 5 C-5 -3.5, 4 -3.5, 10 5"
              fill="none"
              stroke="#5c4028"
              strokeWidth="1"
              strokeOpacity={glyphAlpha}
              strokeLinecap="round"
            />
            <path
              d="M1 -1.5 L3.5 4.5 M4 0.5 L6.5 4.5"
              stroke="#5c4028"
              strokeWidth="0.65"
              strokeOpacity={0.52 * glyphAlpha}
            />
          </g>

          <g id="peak-volcano">
            <path
              d="M-13 8 L-4 -9 L4 -9 L13 8 Z"
              fill="#70523c"
              fillOpacity={0.88 * glyphAlpha}
            />
            <path
              d="M1 -9 L13 8 L-1 8 L2 -2 Z"
              fill="#3a2417"
              fillOpacity={0.52 * glyphAlpha}
            />
            <path
              d="M-4 -9 Q0 -7 4 -9"
              fill="#d94e1f"
              fillOpacity={glyphAlpha}
              stroke="#2d190e"
              strokeWidth="1"
              strokeOpacity={glyphAlpha}
            />
            <path
              d="M-13 8 L-4 -9 M4 -9 L13 8 M-3 -4 L-6 8 M3 -3 L7 8"
              fill="none"
              stroke="#2b180d"
              strokeWidth="1.15"
              strokeOpacity={glyphAlpha}
              strokeLinejoin="round"
            />
          </g>

          <g id="tree-oak">
            <path
              d="M0 -6.5 C3.6 -6.2, 5.4 -3, 4 0 C5.2 2, 2.8 4.4, 0 4.4 C-2.8 4.4, -5.2 2, -4 0 C-5.4 -3, -3.6 -6.2, 0 -6.5 Z"
              fill="#84985a"
              fillOpacity={0.76 * glyphAlpha}
              stroke="#3f341f"
              strokeWidth="0.8"
              strokeOpacity={glyphAlpha}
            />
            <path
              d="M1 -4 C3 -2.5, 3 1.5, 1 3.5"
              fill="none"
              stroke="#3f341f"
              strokeWidth="0.6"
              strokeOpacity={0.5 * glyphAlpha}
            />
            <path
              d="M0 4.4 V7.4"
              stroke="#3f341f"
              strokeWidth="0.95"
              strokeOpacity={glyphAlpha}
            />
          </g>

          <g id="tree-pine">
            <path
              d="M0 -8.5 L3.6 -2.5 L1.8 -2.5 L4.6 3.5 L-4.6 3.5 L-1.8 -2.5 L-3.6 -2.5 Z"
              fill="#62784b"
              fillOpacity={0.82 * glyphAlpha}
              stroke="#342d1c"
              strokeWidth="0.75"
              strokeOpacity={glyphAlpha}
              strokeLinejoin="round"
            />
            <path
              d="M0 3.5 V7.2"
              stroke="#342d1c"
              strokeWidth="0.9"
              strokeOpacity={glyphAlpha}
            />
          </g>

          <g id="tree-mirk">
            <path
              d="M-1 -7 C2.2 -7.2, 5 -4.4, 4.4 -1.2 C5.6 1.2, 3.6 4.4, 0.2 4.4 C-3.2 4.4, -5.4 1.8, -4.4 -1 C-5.2 -4.2, -3.2 -6.8, -1 -7 Z"
              fill="#4b5e40"
              fillOpacity={0.86 * glyphAlpha}
              stroke="#2a2417"
              strokeWidth="0.8"
              strokeOpacity={glyphAlpha}
            />
            <path
              d="M0.5 -4.5 C2.8 -3, 3.2 1, 1.2 3.4"
              fill="none"
              stroke="#241e12"
              strokeWidth="0.65"
              strokeOpacity={0.58 * glyphAlpha}
            />
            <path
              d="M0 4.4 V7"
              stroke="#2a2417"
              strokeWidth="0.95"
              strokeOpacity={glyphAlpha}
            />
          </g>

          <g id="tree-mallorn">
            <path
              d="M0 -8 C4.2 -7.2, 5.8 -3.6, 4.2 -0.6 C5.2 1.6, 2.8 4, 0 4 C-2.8 4, -5.2 1.6, -4.2 -0.6 C-5.8 -3.6, -4.2 -7.2, 0 -8 Z"
              fill="#caa74e"
              fillOpacity={0.84 * glyphAlpha}
              stroke="#5c4318"
              strokeWidth="0.75"
              strokeOpacity={glyphAlpha}
            />
            <path
              d="M0 4 V7.6"
              stroke="#856835"
              strokeWidth="0.95"
              strokeOpacity={glyphAlpha}
            />
          </g>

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

          <linearGradient
            id="morgul-beam-grad"
            x1="0%"
            y1="100%"
            x2="0%"
            y2="0%"
          >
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

        <g
          ref={cameraGroupRef}
          className="map-camera-layer"
          transform={`translate(${renderCam.x.toFixed(2)} ${renderCam.y.toFixed(2)}) scale(${renderCam.scale})`}
        >
          <StaticCartographyLayer
            isMoon={isMoon}
            isRing={isRing}
            showTopography={showTopography}
            showNumenorLandmarks={showNumenorLandmarks}
          />

          {filteredDetailLabels.length > 0 && (
            <g pointerEvents="none">
              {filteredDetailLabels.map((lbl) => (
                <text
                  key={lbl.text}
                  x={lbl.x}
                  y={lbl.y}
                  textAnchor="middle"
                  transform={
                    lbl.rotate
                      ? `rotate(${lbl.rotate} ${lbl.x} ${lbl.y})`
                      : undefined
                  }
                  className={`map-detail-label map-detail-${lbl.kind} map-tier-${lbl.tier}`}
                >
                  {lbl.text}
                </text>
              ))}
            </g>
          )}

          {isMoon && (
            <g className="moon-letters-layer" pointerEvents="none">
              {MOON_SECRET_PATHS.map((pass) => (
                <g key={pass.id}>
                  <path
                    d={pass.path}
                    fill="none"
                    stroke="#7ab8ff"
                    strokeOpacity="0.28"
                    strokeWidth="5.4"
                    strokeLinecap="round"
                  />
                  <path
                    d={pass.path}
                    fill="none"
                    stroke="#a8d5ff"
                    strokeWidth="2.2"
                    strokeDasharray="5 4"
                  />
                  {labelLayout.visibleMoonPathIds.has(pass.id) && (
                    <text
                      x={pass.labelX}
                      y={pass.labelY}
                      textAnchor="middle"
                      className="moon-secret-label"
                    >
                      {pass.name}
                    </text>
                  )}
                </g>
              ))}

              {MOON_INSCRIPTIONS.map(
                (insc) =>
                  labelLayout.visibleMoonInscriptionIds.has(insc.id) && (
                    <text
                      key={insc.id}
                      x={insc.x}
                      y={insc.y}
                      textAnchor="middle"
                      transform={
                        insc.rotate
                          ? `rotate(${insc.rotate} ${insc.x} ${insc.y})`
                          : undefined
                      }
                      className="moon-inscription-text"
                    >
                      ✦ {insc.text}
                    </text>
                  ),
              )}
            </g>
          )}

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

          {(ambientFx || effectiveLitBeacons > 0) && (
            <g pointerEvents={isMeasuring ? "none" : undefined}>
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
                const beaconLabel = isLit
                  ? labelLayout.beaconLabels.get(pt.name)
                  : undefined;
                return (
                  <g
                    key={pt.name}
                    transform={`translate(${pt.x} ${pt.y})`}
                    className="beacon-hit"
                    {...layerTriggerProps(
                      effectiveLitBeacons > 0
                        ? `Extinguish the Beacons of Gondor (${pt.name})`
                        : `Light the Beacons of Gondor (${pt.name})`,
                      onTriggerBeacons,
                    )}
                  >
                    <circle r="8" fill="transparent" />
                    {isLit && (
                      <>
                        <circle r="6" fill="#ff9e2c" fillOpacity="0.45" />
                        {beaconLabel && (
                          <text
                            x={beaconLabel.x}
                            y={beaconLabel.y}
                            textAnchor={beaconLabel.anchor}
                            className="beacon-peak-label"
                          >
                            {pt.name}
                          </text>
                        )}
                      </>
                    )}
                    <circle
                      r={isLit ? 4.2 : 3.2}
                      fill={isLit ? "#ffe37a" : "#f4b942"}
                    />
                  </g>
                );
              })}
            </g>
          )}

          <MapEasterEggsLayer
            pinScale={pinScale}
            isMoon={isMoon}
            isPhial={isPhial}
            isRing={isRing}
            mountDoomCoords={MOUNT_DOOM_COORDS}
            activeEggs={activeEggs}
            solvedRiddles={solvedSet}
            suppressTriggers={isMeasuring}
            shouldIgnoreClick={shouldIgnoreClick}
            onTriggerEgg={onTriggerEgg}
            onOpenRiddle={onOpenRiddle}
          />

          {isPhial && (
            <PhialWorldLayer
              lanternTarget={phialTarget}
              pinScale={pinScale}
              occupiedLabelBoxes={labelLayout.occupiedBoxes}
              onIlluminateCirithUngol={onIlluminateCirithUngol}
            />
          )}

          {isRing && (
            <WraithWorldLayer
              eyeOrigin={EYE_ORIGIN}
              eyeTarget={eyeTarget}
              pinScale={pinScale}
              occupiedLabelBoxes={labelLayout.occupiedBoxes}
              knockbackSignal={wraithKnockbackSignal}
              onThreatChange={setIsWraithClose}
              onSanctuaryEnter={onSanctuaryEnter}
            />
          )}

          {timelineSnapshot && (
            <g
              className="timeline-overlay-layer"
              pointerEvents={isMeasuring ? "none" : undefined}
            >
              {timelineSnapshot.parties.map((party) => (
                <path
                  key={`trail-${party.id}`}
                  d={party.trailPath}
                  fill="none"
                  stroke={party.color}
                  strokeWidth={
                    focusParty === party.id ? 3.5 * pinScale : 2.4 * pinScale
                  }
                  strokeDasharray={
                    party.kind === "men"
                      ? `${5.2 * pinScale} ${3.2 * pinScale}`
                      : party.kind === "dwarves"
                        ? `${2.4 * pinScale} ${2.4 * pinScale}`
                        : party.kind === "shadow"
                          ? `${4 * pinScale} ${2.6 * pinScale}`
                          : undefined
                  }
                  strokeOpacity={
                    focusParty === "all" || focusParty === party.id
                      ? 0.88
                      : 0.32
                  }
                  strokeLinecap="round"
                  pointerEvents="none"
                />
              ))}

              {timelineSnapshot.battleFlares.map((flare) => {
                const flareLabel = labelLayout.timelineFlareLabels.get(
                  flare.battleId,
                );
                if (!flareLabel) return null;
                return (
                  <g
                    key={`flare-${flare.battleId}`}
                    transform={`translate(${flare.coords.x} ${flare.coords.y}) scale(${pinScale})`}
                    pointerEvents="none"
                  >
                    <text
                      x={flareLabel.x}
                      y={flareLabel.y}
                      textAnchor={flareLabel.anchor}
                      className="timeline-battle-callout"
                    >
                      ⚔ {flare.name}
                    </text>
                  </g>
                );
              })}

              {timelineSnapshot.eagleFlightProgress > 0 && (
                <g
                  transform={`translate(${(1098 + 87 * timelineSnapshot.eagleFlightProgress).toFixed(1)} ${(664 + 72 * timelineSnapshot.eagleFlightProgress).toFixed(1)}) scale(${pinScale})`}
                  pointerEvents="none"
                >
                  <path
                    d="M-10 0 Q-5 -5 0 -1 Q5 -5 10 0"
                    fill="none"
                    stroke="#fff4d6"
                    strokeWidth="1.9"
                  />
                  <path
                    d="M-16 7 Q-11 2 -6 6 Q-1 2 4 7"
                    fill="none"
                    stroke="#e4ba59"
                    strokeWidth="1.6"
                  />
                </g>
              )}

              {timelineSnapshot.parties.map((party, idx) => {
                const placement = timelinePlacements[idx] ?? {
                  x: party.point.x,
                  y: party.point.y,
                };
                const fillColor =
                  party.id === "gandalf" && party.status === "fallen"
                    ? "#415268"
                    : party.color;

                const partyLabel = labelLayout.timelinePartyLabels.get(
                  party.id,
                );
                return (
                  <g
                    key={`party-${party.id}`}
                    data-marker-kind={party.kind}
                    transform={`translate(${placement.x.toFixed(1)} ${placement.y.toFixed(1)}) scale(${pinScale})`}
                    className="timeline-party-token"
                    {...layerTriggerProps(
                      `Follow ${party.name} (${party.kindLabel})`,
                      () => onSelectTimelineParty(party.id),
                    )}
                  >
                    <TimelineMarkerBadge
                      kind={party.kind}
                      fill={fillColor}
                      badge={party.badge}
                    />
                    {partyLabel && (
                      <text
                        x={partyLabel.x}
                        y={partyLabel.y}
                        textAnchor={partyLabel.anchor}
                        className="timeline-token-label"
                      >
                        {party.shortLabel}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {questOverlay && (
            <g
              className="quest-map-layer"
              pointerEvents={isMeasuring ? "none" : undefined}
            >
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
                const choiceLabel = labelLayout.questChoiceLabels.get(
                  choice.id,
                );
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
                      {...layerTriggerProps(
                        `Choice ${idx + 1}: ${choice.label}`,
                        () => questOverlay.onChoose(choice),
                      )}
                    >
                      <circle
                        r={isHovered ? 10 : 8.5}
                        fill="#8f241d"
                        stroke="#ffe69f"
                        strokeWidth="1.8"
                      />
                      <text
                        y="3.5"
                        textAnchor="middle"
                        className="quest-pin-num"
                      >
                        {idx + 1}
                      </text>
                      {choiceLabel && (
                        <text
                          x={choiceLabel.x}
                          y={choiceLabel.y}
                          textAnchor={choiceLabel.anchor}
                          className="quest-pin-label"
                        >
                          {choice.targetLabel}
                        </text>
                      )}
                    </g>
                  </g>
                );
              })}

              <g
                transform={`translate(${questOverlay.currentNode.coords.x} ${questOverlay.currentNode.coords.y}) scale(${pinScale})`}
                pointerEvents="none"
              >
                <circle
                  r="6"
                  fill="#ffd86e"
                  stroke="#2a1a0e"
                  strokeWidth="1.8"
                />
              </g>
            </g>
          )}

          <g>
            {BASE_MAP_LOCATIONS.map((loc) => {
              const selected = isSelectedLocation(loc);
              const factionColor = FACTION_META[loc.faction].color;
              const pos = labelLayout.locationLabels.get(loc.id);

              const isSunken = loc.id === "sunken-numenor";
              const lit =
                isSunken &&
                (selected ||
                  showNumenorLandmarks ||
                  Boolean(activeEggs.numenor));

              return (
                <g
                  key={loc.id}
                  data-map-pin="location"
                  transform={`translate(${loc.coords.x} ${loc.coords.y}) scale(${pinScale})`}
                  className={`map-pin ${isSunken ? "is-sunken-realm " : ""}${selected ? "is-selected" : ""}`}
                  onMouseEnter={() => setHoveredPinId(loc.id)}
                  onMouseLeave={() =>
                    setHoveredPinId((prev) => (prev === loc.id ? null : prev))
                  }
                  onFocus={() => setHoveredPinId(loc.id)}
                  onBlur={() =>
                    setHoveredPinId((prev) => (prev === loc.id ? null : prev))
                  }
                  {...svgTriggerProps(`${loc.name}, ${loc.region}`, () => {
                    if (isMeasuring && onMapCanvasClick) {
                      onMapCanvasClick(loc.coords, loc.name);
                      return;
                    }
                    onSelect({ kind: "location", id: loc.id });
                  })}
                >
                  {isSunken ? (
                    <>
                      <circle
                        r={10.5}
                        fill={lit ? "#183047" : "#1c3345"}
                        fillOpacity={lit ? 0.58 : 0.26}
                        stroke={
                          selected ? "#ffe28a" : lit ? "#d4f1ff" : "#89bfd6"
                        }
                        strokeOpacity={selected ? 0.96 : lit ? 0.88 : 0.52}
                        strokeWidth={selected ? 1.8 : 1.1}
                      />
                      <polygon
                        points="0,-6.4 1.65,-1.9 6.4,-1.9 2.55,1.1 4,5.9 0,2.9 -4,5.9 -2.55,1.1 -6.4,-1.9 -1.65,-1.9"
                        fill="#7fb6c4"
                        fillOpacity={lit ? 0.78 : 0.36}
                        stroke="#e8f7ff"
                        strokeOpacity={lit ? 0.96 : 0.58}
                        strokeWidth="0.85"
                        strokeLinejoin="round"
                      />
                      {(selected || activeEggs.numenor) && (
                        <circle
                          r="13.5"
                          fill="none"
                          stroke="#c8ecff"
                          strokeWidth="1.2"
                          className="numenor-wave"
                          pointerEvents="none"
                        />
                      )}
                    </>
                  ) : (
                    <>
                      <circle
                        r={loc.kind === "capital" ? 10.5 : 8.5}
                        fill="#f8edd4"
                        stroke={selected ? "#9e2a22" : "#3a2515"}
                        strokeWidth={selected ? 2.2 : 1.5}
                      />
                      <g color={factionColor}>
                        <LocationGlyph kind={loc.kind} />
                      </g>
                    </>
                  )}
                  {pos && (
                    <text
                      x={pos.x}
                      y={pos.y}
                      textAnchor={pos.anchor}
                      className={`map-pin-label ${isSunken ? "is-sunken-label " : ""}${selected ? "is-selected" : ""}`}
                    >
                      {loc.name}
                    </text>
                  )}
                </g>
              );
            })}
          </g>

          {showBattles && (
            <g>
              {BATTLES.map((battle) => {
                const selected =
                  selection?.kind === "battle" && selection.id === battle.id;
                const pinOff = getBattlePinOffset(battle.id);
                const bx = battle.coords.x + pinOff.x * pinScale;
                const by = battle.coords.y + pinOff.y * pinScale;
                const battleLabel = labelLayout.battleLabels.get(battle.id);

                return (
                  <g
                    key={battle.id}
                    data-map-pin="battle"
                    transform={`translate(${bx} ${by}) scale(${pinScale * 0.9})`}
                    className={`map-pin battle-pin ${selected ? "is-selected" : ""}`}
                    onMouseEnter={() => setHoveredPinId(battle.id)}
                    onMouseLeave={() =>
                      setHoveredPinId((prev) =>
                        prev === battle.id ? null : prev,
                      )
                    }
                    onFocus={() => setHoveredPinId(battle.id)}
                    onBlur={() =>
                      setHoveredPinId((prev) =>
                        prev === battle.id ? null : prev,
                      )
                    }
                    {...svgTriggerProps(
                      `${battle.name} (${battle.date})`,
                      () => {
                        if (isMeasuring && onMapCanvasClick) {
                          onMapCanvasClick(battle.coords, battle.name);
                          return;
                        }
                        onSelect({ kind: "battle", id: battle.id });
                      },
                    )}
                  >
                    <path
                      d="M0 -10 L9 0 L0 10 L-9 0 Z"
                      fill="#8a231c"
                      stroke="#f6ebd2"
                      strokeWidth="1.4"
                    />
                    <g transform="translate(-7 -7)" color="#fbf3e2">
                      <BattleSwordsIcon size={14} />
                    </g>
                    {battleLabel && (
                      <text
                        x={battleLabel.x}
                        y={battleLabel.y}
                        textAnchor={battleLabel.anchor}
                        className="map-pin-label battle-label"
                      >
                        {battle.name}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {showNumenorLandmarks && (
            <g className="numenor-landmarks-layer">
              {NUMENOR_LANDMARKS.map((lm) => {
                const lmLabel = labelLayout.numenorLandmarkLabels.get(lm.id);
                const isRomenna = lm.id === "romenna";
                const selected =
                  (selection?.kind === "location" && selection.id === lm.id) ||
                  questOverlay?.currentNode.locationId === lm.id;
                return (
                  <g
                    key={lm.id}
                    data-map-pin="numenor-landmark"
                    transform={`translate(${lm.coords.x} ${lm.coords.y}) scale(${pinScale * 0.86})`}
                    className={`numenor-landmark-pin ${isRomenna ? "is-romenna " : ""}${selected ? "is-selected" : ""}`.trim()}
                    onMouseEnter={() => setHoveredPinId(lm.id)}
                    onMouseLeave={() =>
                      setHoveredPinId((prev) => (prev === lm.id ? null : prev))
                    }
                    onFocus={() => setHoveredPinId(lm.id)}
                    onBlur={() =>
                      setHoveredPinId((prev) => (prev === lm.id ? null : prev))
                    }
                    {...svgTriggerProps(`${lm.name}, Sunken Númenor`, () => {
                      if (isMeasuring && onMapCanvasClick) {
                        onMapCanvasClick(lm.coords, lm.name);
                        return;
                      }
                      onSelect({ kind: "location", id: lm.id });
                    })}
                  >
                    <circle r="10.5" fill="transparent" />
                    <circle
                      r={selected ? "4.6" : "3.8"}
                      fill={
                        selected ? "#2b4d68" : isRomenna ? "#24445e" : "#18283b"
                      }
                      stroke={
                        selected ? "#ffe699" : isRomenna ? "#f2d282" : "#cdeaff"
                      }
                      strokeWidth={selected ? "1.8" : "1.2"}
                    />
                    <circle
                      r="1.5"
                      fill={
                        selected ? "#fff4c2" : isRomenna ? "#ffe699" : "#eaf7ff"
                      }
                      pointerEvents="none"
                    />
                    {selected && (
                      <circle
                        r="8.2"
                        fill="none"
                        stroke="#ffe699"
                        strokeOpacity="0.88"
                        strokeWidth="1.2"
                        className="numenor-wave"
                        pointerEvents="none"
                      />
                    )}
                    {lmLabel && (
                      <text
                        x={lmLabel.x}
                        y={lmLabel.y}
                        textAnchor={lmLabel.anchor}
                        className={`numenor-landmark-label ${selected ? "is-selected" : ""}`.trim()}
                      >
                        {lm.name}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {battleTacticOverlay &&
            (() => {
              const { tactic, phaseIndex } = battleTacticOverlay;
              const phase =
                tactic.phases[clamp(phaseIndex, 0, tactic.phases.length - 1)];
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
                  {phase.maneuvers.map((maneuver) => {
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
                    const tacticLabel = labelLayout.tacticLabels.get(
                      maneuver.id,
                    );

                    return (
                      <g
                        key={maneuver.id}
                        className={`tactic-maneuver tactic-side-${maneuver.side}`}
                      >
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
                            maneuver.kind === "hold"
                              ? undefined
                              : `url(#tactic-arrow-${maneuver.side})`
                          }
                          className={
                            maneuver.kind === "hold"
                              ? undefined
                              : "tactic-arrow-flow"
                          }
                        />
                        <g
                          transform={`translate(${anchor.x} ${anchor.y}) scale(${pinScale})`}
                        >
                          {maneuver.kind === "hold" && (
                            <circle
                              r="5"
                              fill="#22170f"
                              stroke={strokeCol}
                              strokeWidth="1.6"
                            />
                          )}
                          {tacticLabel && (
                            <text
                              x={tacticLabel.x}
                              y={tacticLabel.y}
                              textAnchor={tacticLabel.anchor}
                              className={`tactic-callout-label tactic-label-${maneuver.side}`}
                            >
                              {maneuver.label}
                            </text>
                          )}
                        </g>
                      </g>
                    );
                  })}
                </g>
              );
            })()}

          {isWards && (
            <RingsOfPowerLayer
              pinScale={pinScale}
              selectedRingId={selectedRingId}
              forgeLabel={labelLayout.forgeLabel}
              ringLabels={labelLayout.ringLabels}
              suppressTriggers={isMeasuring}
              shouldIgnoreClick={shouldIgnoreClick}
              onSelectRing={onSelectRing}
            />
          )}

          {showPalantiri && (
            <g
              className="palantir-network-layer"
              pointerEvents={isMeasuring ? "none" : undefined}
            >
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
                const haloFill = stone.perilous
                  ? "url(#palantir-peril-glow)"
                  : "url(#palantir-node-glow)";
                const orbFill = stone.perilous ? "#3d1216" : "#182856";
                const rimColor = isActive
                  ? "#ffe187"
                  : stone.perilous
                    ? "#ff8454"
                    : "#b6d2ff";

                const palantirLabel = labelLayout.palantirLabels.get(stone.id);

                return (
                  <g
                    key={stone.id}
                    transform={`translate(${stone.coords.x} ${stone.coords.y}) scale(${pinScale})`}
                    className={`palantir-stone-pin ${stone.perilous ? "is-perilous" : ""} ${isActive ? "is-active" : ""}`}
                    {...layerTriggerProps(
                      `Peer into ${stone.name} (${stone.locationLabel})`,
                      () => onSelectPalantir?.(stone.id),
                    )}
                  >
                    <circle r="17" fill={haloFill} />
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
                    {palantirLabel && (
                      <text
                        x={palantirLabel.x}
                        y={palantirLabel.y}
                        textAnchor={palantirLabel.anchor}
                        className="palantir-pin-label"
                      >
                        {stone.name}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          <MapWondersLayer
            pinScale={pinScale}
            cursorMapPt={dividersActive ? cursorMapPt : null}
            showSeatOfSeeing={showSeatOfSeeing}
            seatState={seatEval}
            oathbreakersStage={oathbreakersStage}
            showHorns={showHorns}
            activeHornBurst={activeHornBurst}
            showDelvings={showDelvings}
            selectedDelvingId={selectedDelvingId}
            showEagles={showEagles}
            activeEagleFlight={activeEagleFlight}
            customEagleOrigin={customEagleOrigin}
            dividersActive={dividersActive}
            dividerWaypoints={dividerWaypoints}
            dividerMeasurement={computedDividerMeasurement}
            suppressTriggers={isMeasuring}
            oathLabels={labelLayout.oathLabels}
            bannerLabel={labelLayout.bannerLabel}
            hornLabels={labelLayout.hornLabels}
            delvingLabels={labelLayout.delvingLabels}
            shouldIgnoreClick={shouldIgnoreClick}
            onSoundHorn={onSoundHorn}
            onSelectDelving={onSelectDelving}
            onLaunchEagleArc={onLaunchEagleArc}
            onTriggerOathbreakers={onTriggerOathbreakers}
          />

          <CompassRose
            x={152}
            y={910}
            spinning={Boolean(activeEggs.compass)}
            onActivate={
              isMeasuring
                ? undefined
                : () => {
                    if (shouldIgnoreClick()) return;
                    onTriggerEgg("compass");
                  }
            }
          />
          <g
            transform="translate(275 918)"
            className={`title-cartouche-trigger ${activeEggs.titleCartouche ? "is-sealed" : ""}`}
            pointerEvents={isMeasuring ? "none" : undefined}
            {...layerTriggerProps(
              "Inspect the Red Book colophon of Middle-earth",
              () => onTriggerEgg("titleCartouche"),
            )}
          >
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
            <text
              x="128"
              y="29"
              textAnchor="middle"
              className="cartouche-title"
            >
              MIDDLE-EARTH
            </text>
            <text x="128" y="48" textAnchor="middle" className="cartouche-sub">
              {timelineSnapshot
                ? timelineSnapshot.cartoucheLabel
                : "THE THIRD AGE · TA 2799–3021"}
            </text>
            <text x="128" y="61" textAnchor="middle" className="cartouche-meta">
              Westmarch Atlas &amp; Chronicles
            </text>
            {activeEggs.titleCartouche && (
              <g
                transform="translate(232 18)"
                pointerEvents="none"
                className="cartouche-wax-seal"
              >
                <circle
                  r="7.5"
                  fill="#9e2a22"
                  stroke="#f5cf6e"
                  strokeWidth="1.1"
                />
                <path
                  d="M0 -3.4 L1 -1 L3.4 0 L1 1 L0 3.4 L-1 1 L-3.4 0 L-1 -1 Z"
                  fill="#ffe699"
                />
              </g>
            )}
          </g>

          {/* 100 miles ≈ 68 map units */}
          <g
            transform="translate(267 1012)"
            className="scale-bar-trigger"
            pointerEvents={isMeasuring ? "none" : undefined}
            {...layerTriggerProps(
              "Inspect Third Age distance scale (click for Tolkien travel comparisons)",
              () => onTriggerEgg("scaleBar"),
            )}
          >
            <rect x="-6" y="-15" width="284" height="36" fill="transparent" />
            <text
              x="136"
              y="-5"
              textAnchor="middle"
              className="scale-bar-heading"
            >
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
            <rect
              x="0"
              y="0"
              width="272"
              height="5"
              fill="none"
              stroke="#4a3220"
              strokeWidth="0.9"
            />
            {SCALE_TICKS.map((tick) => (
              <text
                key={tick.x}
                x={tick.x}
                y="16"
                textAnchor="middle"
                className="scale-bar-label"
              >
                {tick.label}
              </text>
            ))}
          </g>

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

      <MapAmbientCanvas
        camera={camera}
        liveCameraRef={liveCameraRef}
        subscribeCamera={subscribeCamera}
        scene={ambientScene}
      />

      <PaperGrainOverlay />

      {atmosphere !== "clear" && (
        <div
          className={`map-atmosphere-layer is-${atmosphere}`}
          aria-hidden="true"
        >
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

      {toolTray}

      <div className="map-bottom-dock">
        <div
          className="map-controls"
          role="group"
          aria-label="Map zoom controls"
        >
          <button
            type="button"
            className="map-ctrl-btn"
            onClick={onZoomOut}
            aria-label="Zoom out"
            title="Zoom out (−)"
          >
            −
          </button>
          <button
            type="button"
            className="map-ctrl-btn"
            onClick={onZoomIn}
            aria-label="Zoom in"
            title="Zoom in (+)"
          >
            +
          </button>
          <button
            type="button"
            className="map-ctrl-btn"
            onClick={onResetView}
            aria-label="Reset Atlas View"
            title="Reset Atlas View (0 or double-click map)"
          >
            ⌖
          </button>
        </div>
      </div>
    </div>
  );
});
