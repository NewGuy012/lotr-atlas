import {
  AMBIENT_DRIFT_LAYERS,
  AMBIENT_REGIONAL_MOTES,
  AMBIENT_SEABIRDS,
  AMBIENT_SEA_GLINTS,
  AMBIENT_WIND_STREAKS,
} from "../data/atmosphere.ts";
import {
  ARGONATH_COORDS,
  BEACON_STATIONS,
  COAST_RIPPLE_PATHS,
  EASTER_EGG_COORDS,
  INLAND_LAKES,
  ISLAND_PATHS,
  MAP_HEIGHT,
  MAP_WIDTH,
  RIVER_PATHS,
  SECRET_PUZZLE_COORDS,
  STARFIELD_POINTS,
} from "../data/geography.ts";
import { LOCATION_BY_ID } from "../data/lore.ts";
import type { EasterEggId, MapLens, RiddlePuzzleId } from "../data/types.ts";
import type { CameraState } from "./camera.ts";

const MOUNT_DOOM_COORDS = LOCATION_BY_ID.get("mount-doom")!.coords;
const COMPASS_RUBY_GLINT_COORD = { x: 150.9, y: 908.8 };

const COAST_RIPPLE_DURATIONS = [8.4, 10.2, 11.8] as const;
const COAST_RIPPLE_DELAYS = [0, -3.1, -6.2] as const;
const COAST_RIPPLE_BASE_ALPHA = [0.22, 0.16, 0.12] as const;
const LAKE_RIPPLE_DURATIONS = [7.6, 9.2, 10.6] as const;
const LAKE_RIPPLE_DELAYS = [0, -2.8, -5.4] as const;
const RIVER_DURATIONS = [7.4, 8.6, 6.9, 9.2] as const;
const RIVER_DELAYS = [0, -1.9, -3.7, -5.6] as const;

const DOOM_EMBER_DURS = [4.8, 5.4, 5.9, 5.1] as const;
const DOOM_EMBER_DELS = [0, -1.3, -2.7, -3.9] as const;
const ORTHANC_DELS = [0, -2.1, -4.2, -1.0] as const;
const LORIEN_DURS = [5.8, 6.6, 7.4, 6.2] as const;
const LORIEN_DELS = [0, -1.5, -3.2, -4.6] as const;
const RIVENDELL_DURS = [6.7, 7.3, 6.7, 6.1] as const;
const RIVENDELL_DELS = [0, -2.1, 0, -4.4] as const;
const FROST_DURS = [10.6, 10.6, 12.2, 9.8] as const;
const FROST_DELS = [0, 0, -4.1, -7.2] as const;
const GLINT_DURS = [11.4, 12.8, 10.3, 13.7] as const;
const GLINT_DELS = [0, -3.2, -6.4, -9.1] as const;

const SMOKE_RINGS = [
  { cx: 0, cy: -2, r: 2.2, color: "#9eb3be", delay: 0 },
  { cx: 3, cy: -8, r: 3, color: "#b3c7d1", delay: -1.8 },
  { cx: -1, cy: -14, r: 3.6, color: "#c7d8e0", delay: -3.6 },
] as const;

const STEW_WISPS = [
  { cx: -1, cy: -3.5, r: 1.2, delay: 0 },
  { cx: 1.5, cy: -5.2, r: 1.4, delay: -2.3 },
] as const;

const MARSH_CANDLES = [
  { cx: -4, cy: -2, r: 1.8, color: "#8fffcb", dur: 3.7, delay: 0 },
  { cx: 4, cy: 2, r: 1.7, color: "#7ce2ff", dur: 4.3, delay: -1.4 },
  { cx: 1, cy: -5, r: 1.5, color: "#b4ffdb", dur: 3.3, delay: -2.6 },
] as const;

const FEAST_LANTERNS = [
  { cx: -4, cy: 1, r: 1.9, dur: 3.1, delay: 0 },
  { cx: 0.5, cy: -2.5, r: 2.1, dur: 3.7, delay: -1.1 },
  { cx: 4.5, cy: 1.5, r: 1.8, dur: 2.9, delay: -2.0 },
] as const;

const EGG_SPARK_SPECS: ReadonlyArray<{
  eggKey?: EasterEggId;
  x: number;
  y: number;
  yOffsetPs: number;
  r: number;
  scaleWithPin: boolean;
  color: string;
  dur: number;
  delay: number;
  star: boolean;
}> = [
  {
    eggKey: "gladden",
    x: EASTER_EGG_COORDS.gladdenGlint.x,
    y: EASTER_EGG_COORDS.gladdenGlint.y,
    yOffsetPs: 0,
    r: 5.2,
    scaleWithPin: true,
    color: "#fff2b2",
    dur: 11.5,
    delay: 0,
    star: true,
  },
  {
    eggKey: "mirrormere",
    x: EASTER_EGG_COORDS.mirrormereStars.x,
    y: EASTER_EGG_COORDS.mirrormereStars.y,
    yOffsetPs: -0.4,
    r: 3.5,
    scaleWithPin: true,
    color: "#e8f5ff",
    dur: 10.8,
    delay: -5.1,
    star: true,
  },
  {
    eggKey: "whiteTree",
    x: EASTER_EGG_COORDS.whiteTree.x,
    y: EASTER_EGG_COORDS.whiteTree.y,
    yOffsetPs: -2.2,
    r: 3.2,
    scaleWithPin: true,
    color: "#fff9d6",
    dur: 11.2,
    delay: -2.7,
    star: false,
  },
  {
    eggKey: "dragon",
    x: EASTER_EGG_COORDS.ereborSmoke.x,
    y: EASTER_EGG_COORDS.ereborSmoke.y,
    yOffsetPs: -0.5,
    r: 2.6,
    scaleWithPin: true,
    color: "#ff9f45",
    dur: 13.7,
    delay: -4.2,
    star: false,
  },
  {
    eggKey: "compass",
    x: COMPASS_RUBY_GLINT_COORD.x,
    y: COMPASS_RUBY_GLINT_COORD.y,
    yOffsetPs: 0,
    r: 1.5,
    scaleWithPin: false,
    color: "#fff0ba",
    dur: 14.8,
    delay: -3.5,
    star: false,
  },
  {
    eggKey: "annuminasStar",
    x: EASTER_EGG_COORDS.annuminasStar.x,
    y: EASTER_EGG_COORDS.annuminasStar.y,
    yOffsetPs: 0,
    r: 4.5,
    scaleWithPin: true,
    color: "#e8f5ff",
    dur: 11.8,
    delay: -2.1,
    star: true,
  },
  {
    eggKey: "barrowDowns",
    x: EASTER_EGG_COORDS.barrowDowns.x,
    y: EASTER_EGG_COORDS.barrowDowns.y,
    yOffsetPs: -1.5,
    r: 3.4,
    scaleWithPin: true,
    color: "#dceeff",
    dur: 12.6,
    delay: -6.2,
    star: true,
  },
  {
    eggKey: "shadowfaxRohan",
    x: EASTER_EGG_COORDS.shadowfaxRohan.x,
    y: EASTER_EGG_COORDS.shadowfaxRohan.y,
    yOffsetPs: -1,
    r: 3.0,
    scaleWithPin: true,
    color: "#ffffff",
    dur: 10.9,
    delay: -4.4,
    star: false,
  },
  {
    x: 856,
    y: 672,
    yOffsetPs: 0,
    r: 3.4,
    scaleWithPin: false,
    color: "#ffe78a",
    dur: 13.4,
    delay: -1.8,
    star: true,
  },
  {
    x: ARGONATH_COORDS.x,
    y: ARGONATH_COORDS.y - 4,
    yOffsetPs: 0,
    r: 3.2,
    scaleWithPin: false,
    color: "#eef6ff",
    dur: 14.2,
    delay: -7.1,
    star: true,
  },
];

const EGG_GLOW_SPECS: ReadonlyArray<{
  eggKey?: EasterEggId;
  onlyLens?: MapLens;
  boostLens?: MapLens;
  boostFactor?: number;
  x: number;
  y: number;
  dxPs?: number;
  dyPs?: number;
  dur: number;
  rBase: number;
  rMin: number;
  rAmp: number;
  aBase: number;
  aAmp: number;
  colors: readonly [string, string, string];
  ringColors?: readonly [string, string, string];
}> = [
  {
    x: EASTER_EGG_COORDS.weathertopCampfire.x,
    y: EASTER_EGG_COORDS.weathertopCampfire.y,
    dur: 2.3,
    rBase: 6.5,
    rMin: 0.9,
    rAmp: 0.22,
    aBase: 0.18,
    aAmp: 0.22,
    colors: [
      "rgba(255, 196, 92, 0.9)",
      "rgba(255, 140, 48, 0.5)",
      "rgba(255, 120, 32, 0)",
    ],
  },
  {
    eggKey: "morgul",
    x: EASTER_EGG_COORDS.morgulBeam.x,
    y: EASTER_EGG_COORDS.morgulBeam.y,
    dur: 4.5,
    rBase: 8,
    rMin: 0.94,
    rAmp: 0.13,
    aBase: 0.35,
    aAmp: 0.35,
    colors: [
      "rgba(122, 255, 176, 0.65)",
      "rgba(61, 212, 130, 0.25)",
      "rgba(31, 168, 92, 0)",
    ],
  },
  {
    eggKey: "numenor",
    boostLens: "moon",
    boostFactor: 1.85,
    x: EASTER_EGG_COORDS.sunkenNumenor.x,
    y: EASTER_EGG_COORDS.sunkenNumenor.y,
    dur: 7.2,
    rBase: 9,
    rMin: 0.9,
    rAmp: 0.16,
    aBase: 0.14,
    aAmp: 0.18,
    colors: [
      "rgba(224, 246, 255, 0.85)",
      "rgba(130, 206, 238, 0.32)",
      "rgba(96, 172, 214, 0)",
    ],
  },
  {
    boostLens: "moon",
    boostFactor: 1.65,
    x: EASTER_EGG_COORDS.romennaBay.x,
    y: EASTER_EGG_COORDS.romennaBay.y,
    dyPs: -2.4,
    dur: 4.9,
    rBase: 6.5,
    rMin: 0.9,
    rAmp: 0.15,
    aBase: 0.16,
    aAmp: 0.18,
    colors: [
      "rgba(255, 230, 153, 0.85)",
      "rgba(226, 178, 84, 0.3)",
      "rgba(180, 134, 48, 0)",
    ],
  },
  {
    eggKey: "prancingPony",
    x: EASTER_EGG_COORDS.prancingPony.x,
    y: EASTER_EGG_COORDS.prancingPony.y,
    dur: 3.6,
    rBase: 6,
    rMin: 0.92,
    rAmp: 0.14,
    aBase: 0.16,
    aAmp: 0.16,
    colors: [
      "rgba(255, 214, 128, 0.8)",
      "rgba(236, 152, 56, 0.3)",
      "rgba(200, 112, 32, 0)",
    ],
  },
  {
    eggKey: "stoneTrolls",
    onlyLens: "moon",
    x: EASTER_EGG_COORDS.stoneTrolls.x,
    y: EASTER_EGG_COORDS.stoneTrolls.y,
    dxPs: 0.6,
    dyPs: 4.2,
    dur: 2.1,
    rBase: 6.5,
    rMin: 0.9,
    rAmp: 0.18,
    aBase: 0.28,
    aAmp: 0.24,
    colors: [
      "rgba(255, 198, 96, 0.9)",
      "rgba(255, 134, 42, 0.4)",
      "rgba(220, 88, 22, 0)",
    ],
  },
  {
    eggKey: "blueWizards",
    boostLens: "moon",
    boostFactor: 1.55,
    x: EASTER_EGG_COORDS.blueWizards.x,
    y: EASTER_EGG_COORDS.blueWizards.y,
    dyPs: -4,
    dur: 5.4,
    rBase: 7,
    rMin: 0.9,
    rAmp: 0.14,
    aBase: 0.15,
    aAmp: 0.18,
    colors: [
      "rgba(153, 216, 255, 0.85)",
      "rgba(93, 168, 235, 0.34)",
      "rgba(54, 108, 178, 0)",
    ],
  },
  {
    eggKey: "carnDumCrown",
    boostLens: "ring",
    boostFactor: 1.5,
    x: EASTER_EGG_COORDS.carnDumCrown.x,
    y: EASTER_EGG_COORDS.carnDumCrown.y,
    dur: 4.8,
    rBase: 7,
    rMin: 0.9,
    rAmp: 0.15,
    aBase: 0.14,
    aAmp: 0.18,
    colors: [
      "rgba(182, 224, 255, 0.8)",
      "rgba(116, 170, 220, 0.3)",
      "rgba(70, 115, 165, 0)",
    ],
    ringColors: [
      "rgba(255, 114, 72, 0.85)",
      "rgba(198, 46, 30, 0.35)",
      "rgba(140, 20, 12, 0)",
    ],
  },
  {
    eggKey: "tolMorwen",
    boostLens: "moon",
    boostFactor: 1.65,
    x: EASTER_EGG_COORDS.tolMorwen.x,
    y: EASTER_EGG_COORDS.tolMorwen.y,
    dur: 6.2,
    rBase: 7.5,
    rMin: 0.92,
    rAmp: 0.14,
    aBase: 0.12,
    aAmp: 0.15,
    colors: [
      "rgba(220, 242, 255, 0.8)",
      "rgba(130, 186, 218, 0.28)",
      "rgba(90, 146, 184, 0)",
    ],
  },
  {
    eggKey: "nurnenFields",
    x: EASTER_EGG_COORDS.nurnenFields.x,
    y: EASTER_EGG_COORDS.nurnenFields.y,
    dur: 5.8,
    rBase: 6.5,
    rMin: 0.9,
    rAmp: 0.12,
    aBase: 0.12,
    aAmp: 0.14,
    colors: [
      "rgba(218, 240, 138, 0.78)",
      "rgba(134, 178, 86, 0.26)",
      "rgba(96, 136, 56, 0)",
    ],
  },
];

const RUNE_RING_SPECS: ReadonlyArray<{
  id: RiddlePuzzleId;
  x: number;
  y: number;
  color: string;
  phialColor?: string;
  delay: number;
}> = [
  {
    id: "doors-of-durin",
    x: SECRET_PUZZLE_COORDS.doorsOfDurin.x,
    y: SECRET_PUZZLE_COORDS.doorsOfDurin.y,
    color: "#cde8ff",
    delay: 0,
  },
  {
    id: "riddles-in-the-dark",
    x: SECRET_PUZZLE_COORDS.highPassRiddles.x,
    y: SECRET_PUZZLE_COORDS.highPassRiddles.y,
    color: "#d6b052",
    delay: -1.6,
  },
  {
    id: "erebor-keyhole",
    x: SECRET_PUZZLE_COORDS.ereborKeyhole.x,
    y: SECRET_PUZZLE_COORDS.ereborKeyhole.y,
    color: "#cfe8ff",
    delay: -3.2,
  },
  {
    id: "dimholt-door",
    x: SECRET_PUZZLE_COORDS.dimholtDoor.x,
    y: SECRET_PUZZLE_COORDS.dimholtDoor.y,
    color: "#9effe6",
    delay: -4.8,
  },
  {
    id: "cirith-ungol-watchers",
    x: SECRET_PUZZLE_COORDS.cirithUngolWatchers.x,
    y: SECRET_PUZZLE_COORDS.cirithUngolWatchers.y,
    color: "#e3725b",
    phialColor: "#bfe4ff",
    delay: -2.4,
  },
];

export interface MapPulseRing {
  x: number;
  y: number;
  r: number;
  color: string;
  strokeWidth?: number;
  fill?: string;
  fillOpacity?: number;
  dash?: readonly number[];
  scale?: number;
}

export interface MapAmbientScene {
  ambientFx: boolean;
  lens: MapLens;
  showTopography: boolean;
  pinScale: number;
  volcanoActive: boolean;
  activeEggs: Partial<Record<EasterEggId, boolean>>;
  solvedRiddles: ReadonlySet<RiddlePuzzleId>;
  effectiveLitBeacons: number;
  pulses: readonly MapPulseRing[];
  eyeCorona?: { x: number; y: number; scale: number } | null;
  phialBeam?: { x: number; y: number; radius: number } | null;
}

interface CachedPaths {
  coast: Path2D[];
  lakes: Path2D[];
  rivers: Array<{
    path: Path2D;
    riverIdx: number;
    width: number;
    ambientCurrent?: "silver" | "morgul";
  }>;
  argonathFoam: [Path2D, Path2D];
  islandCutout: Path2D;
}

let cachedPaths: CachedPaths | null = null;

function getCachedPaths(): CachedPaths | null {
  if (typeof Path2D === "undefined") return null;
  if (cachedPaths) return cachedPaths;

  const coast = COAST_RIPPLE_PATHS.map((d) => new Path2D(d));
  const lakes: Path2D[] = [];
  for (const lake of INLAND_LAKES) {
    if (lake.ripplePath) lakes.push(new Path2D(lake.ripplePath));
  }
  const rivers: CachedPaths["rivers"] = [];
  RIVER_PATHS.forEach((river, riverIdx) => {
    if (!river.tributary || river.ambientCurrent) {
      rivers.push({
        path: new Path2D(river.path),
        riverIdx,
        width: river.width,
        ambientCurrent: river.ambientCurrent,
      });
    }
  });
  const ax = ARGONATH_COORDS.x;
  const ay = ARGONATH_COORDS.y;
  const argonathFoam: [Path2D, Path2D] = [
    new Path2D(
      `M ${ax - 6.2} ${ay + 4.8} Q ${ax - 3.2} ${ay + 5.9} ${ax - 0.6} ${ay + 4.7}`,
    ),
    new Path2D(
      `M ${ax + 0.6} ${ay + 4.7} Q ${ax + 3.2} ${ay + 5.9} ${ax + 6.2} ${ay + 4.8}`,
    ),
  ];

  const islandCutout = new Path2D(
    `M 0 0 H ${MAP_WIDTH} V ${MAP_HEIGHT} H 0 Z ${ISLAND_PATHS.join(" ")}`,
  );

  cachedPaths = { coast, lakes, rivers, argonathFoam, islandCutout };
  return cachedPaths;
}

type InViewFn = (x: number, y: number) => boolean;

function cycle01(nowSec: number, duration: number, delay = 0): number {
  const raw = (nowSec - delay) % duration;
  return (raw < 0 ? raw + duration : raw) / duration;
}

function wave01(nowSec: number, duration: number, delay = 0): number {
  return 0.5 - 0.5 * Math.cos(cycle01(nowSec, duration, delay) * Math.PI * 2);
}

function emberRiseAlpha(
  t: number,
  peak: number,
  sustain: number,
  peakAt: number,
  fadeAt: number,
): number {
  if (t < peakAt) return (t / peakAt) * peak;
  if (t < fadeAt)
    return peak - ((t - peakAt) / (fadeAt - peakAt)) * (peak - sustain);
  return sustain * (1 - (t - fadeAt) / (1 - fadeAt));
}

function rareSparkEnvelope(t: number): { alpha: number; scale: number } {
  if (t < 0.74) return { alpha: 0, scale: 0.75 };
  if (t < 0.84) {
    const k = (t - 0.74) / 0.1;
    return { alpha: 0.92 * k, scale: 0.75 + 0.4 * k };
  }
  if (t < 0.92) {
    const k = (t - 0.84) / 0.08;
    return { alpha: 0.92 - 0.47 * k, scale: 1.15 - 0.2 * k };
  }
  const k = (t - 0.92) / 0.08;
  return { alpha: 0.45 * (1 - k), scale: 0.95 - 0.2 * k };
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  innerR: number,
  rotRad = 0,
): void {
  ctx.save();
  ctx.translate(x, y);
  if (rotRad !== 0) ctx.rotate(rotRad);
  ctx.beginPath();
  ctx.moveTo(0, -outerR);
  ctx.lineTo(innerR, -innerR);
  ctx.lineTo(outerR, 0);
  ctx.lineTo(innerR, innerR);
  ctx.lineTo(0, outerR);
  ctx.lineTo(-innerR, innerR);
  ctx.lineTo(-outerR, 0);
  ctx.lineTo(-innerR, -innerR);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawEmberGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  alpha: number,
  innerRgba: string,
  midRgba: string,
  outerRgba: string,
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.45, midRgba);
  grad.addColorStop(1, outerRgba);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWaterAndRivers(
  ctx: CanvasRenderingContext2D,
  paths: CachedPaths,
  scene: MapAmbientScene,
  nowSec: number,
  reducedMotion: boolean,
  inView: InViewFn,
): void {
  const isMoon = scene.lens === "moon";
  const isRing = scene.lens === "ring";

  ctx.save();
  ctx.strokeStyle = isRing ? "#666373" : isMoon ? "#638aa6" : "#4d6266";
  for (let idx = 0; idx < paths.coast.length; idx++) {
    const bucket = idx < 2 ? idx : 2;
    const dur = COAST_RIPPLE_DURATIONS[bucket] ?? 11.8;
    const del = COAST_RIPPLE_DELAYS[bucket] ?? 0;
    const baseAlpha = COAST_RIPPLE_BASE_ALPHA[bucket] ?? 0.12;
    const breath = reducedMotion
      ? 0.72
      : 0.46 + 0.54 * wave01(nowSec, dur, del);
    ctx.globalAlpha = baseAlpha * breath;
    ctx.lineWidth = idx === 0 ? 1.05 : 0.85;
    if (idx >= 2) {
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = reducedMotion ? 0 : -cycle01(nowSec, 16) * 20;
    } else {
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
    }
    ctx.stroke(paths.coast[idx]!);
  }
  ctx.restore();

  ctx.save();
  ctx.clip(paths.islandCutout, "evenodd");
  ctx.strokeStyle = isRing ? "#595c68" : "#496063";
  ctx.lineWidth = 0.75;
  for (let idx = 0; idx < paths.lakes.length; idx++) {
    const bucket = idx % 3;
    const dur = LAKE_RIPPLE_DURATIONS[bucket] ?? 9.2;
    const del = LAKE_RIPPLE_DELAYS[bucket] ?? 0;
    const breath = reducedMotion
      ? 0.72
      : 0.46 + 0.54 * wave01(nowSec, dur, del);
    ctx.globalAlpha = 0.34 * breath;
    ctx.stroke(paths.lakes[idx]!);
  }

  if (!reducedMotion) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.setLineDash([5, 27]);
    for (const r of paths.rivers) {
      const phase = r.riverIdx % 4;
      const dur = r.ambientCurrent ? 11.4 : (RIVER_DURATIONS[phase] ?? 7.4);
      const delay = RIVER_DELAYS[phase] ?? 0;
      ctx.strokeStyle = isRing
        ? "#dcd7e4"
        : isMoon
          ? "#a8d8ff"
          : r.ambientCurrent === "morgul"
            ? "#a8f0c3"
            : "#eef6f2";
      ctx.globalAlpha = r.ambientCurrent ? 0.28 : isMoon ? 0.52 : 0.44;
      ctx.lineWidth = Math.max(0.75, r.width * 0.42);
      ctx.lineDashOffset = -cycle01(nowSec, dur, delay) * 32;
      ctx.stroke(r.path);
    }
  }
  ctx.restore();

  if (
    !reducedMotion &&
    scene.showTopography &&
    inView(ARGONATH_COORDS.x, ARGONATH_COORDS.y)
  ) {
    ctx.save();
    ctx.strokeStyle = "#eef6f2";
    ctx.lineWidth = 0.85;
    ctx.lineCap = "round";
    for (let i = 0; i < 2; i++) {
      ctx.globalAlpha = 0.46 + 0.54 * wave01(nowSec, 3.4, i === 1 ? -1.7 : 0);
      ctx.stroke(paths.argonathFoam[i]!);
    }
    ctx.restore();
  }
}

function drawDriftsAndEmber(
  ctx: CanvasRenderingContext2D,
  scene: MapAmbientScene,
  nowSec: number,
  reducedMotion: boolean,
  inView: InViewFn,
): void {
  const isMoon = scene.lens === "moon";

  if (inView(1240, 770)) {
    const mistDx = reducedMotion ? 0 : -8 + 18 * wave01(nowSec, 11);
    ctx.save();
    ctx.fillStyle = "#3d2c24";
    ctx.globalAlpha = 0.16;
    ctx.beginPath();
    ctx.ellipse(1240 + mistDx, 770, 118, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const drift of AMBIENT_DRIFT_LAYERS) {
    if (!inView(drift.x, drift.y)) continue;
    let fill: string;
    let dx = 0;
    let dy = 0;
    let scale = 1;
    let alpha: number;

    switch (drift.kind) {
      case "ash-plume": {
        fill = "#3b2a22";
        const w = reducedMotion ? 0.5 : wave01(nowSec, 14);
        dx = -6 + 18 * w;
        scale = 0.96 + 0.1 * w;
        alpha = 0.11 + 0.11 * w;
        break;
      }
      case "rauros-spray": {
        fill = "#e6f3f2";
        const w = reducedMotion ? 0.5 : wave01(nowSec, 3.8);
        scale = 0.88 + 0.28 * w;
        alpha = 0.24 + 0.28 * w;
        break;
      }
      case "mountain-wisp":
      case "barrow-fog":
      case "frost-drift": {
        let dur: number;
        let del: number;
        if (drift.kind === "mountain-wisp") {
          fill = isMoon ? "#a4c8ec" : "#f6efe0";
          dur = drift.phase === 1 ? 23 : 19;
          del = drift.phase === 1 ? -7.5 : 0;
        } else if (drift.kind === "barrow-fog") {
          fill = "#cdd6cc";
          dur = 18;
          del = -5.4 - drift.phase * 4.5;
        } else {
          fill = "#e8f1f8";
          dur = 21;
          del = -2.8 - drift.phase * 4.5;
        }
        const w = reducedMotion ? 0.5 : wave01(nowSec, dur, del);
        dx = -12 + 26 * w;
        alpha = 0.08 + 0.11 * w;
        break;
      }
      case "mirkwood-haze":
      case "shadow-wisp":
      case "desert-haze": {
        let dur: number;
        let del: number;
        if (drift.kind === "mirkwood-haze") {
          fill = isMoon ? "#1b2f3d" : "#2d3c29";
          dur = 21;
          del = -4.2;
        } else if (drift.kind === "shadow-wisp") {
          fill = "#322436";
          dur = 17;
          del = -3.1;
        } else {
          fill = "#f0cf84";
          dur = 22;
          del = -6.2 - drift.phase * 4.5;
        }
        const w = reducedMotion ? 0.5 : wave01(nowSec, dur, del);
        dx = -8 + 18 * w;
        dy = 3 - 6 * w;
        alpha = 0.1 + 0.09 * w;
        break;
      }
    }

    ctx.save();
    ctx.translate(drift.x + dx, drift.y + dy);
    if (drift.rotate) ctx.rotate((drift.rotate * Math.PI) / 180);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(0, 0, drift.rx * scale, drift.ry * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (inView(MOUNT_DOOM_COORDS.x, MOUNT_DOOM_COORDS.y)) {
    const emberWave = reducedMotion ? 0.5 : wave01(nowSec, 3.6);
    const baseR = scene.volcanoActive ? 42 : 26;
    drawEmberGlow(
      ctx,
      MOUNT_DOOM_COORDS.x,
      MOUNT_DOOM_COORDS.y,
      baseR * (0.95 + 0.17 * emberWave),
      0.55 + 0.45 * emberWave,
      "rgba(255, 93, 42, 0.88)",
      "rgba(196, 43, 22, 0.42)",
      "rgba(196, 43, 22, 0)",
    );
  }
}

function drawRegionalMotesAndGlints(
  ctx: CanvasRenderingContext2D,
  scene: MapAmbientScene,
  nowSec: number,
  inView: InViewFn,
): void {
  const isMoon = scene.lens === "moon";

  ctx.save();
  for (const mote of AMBIENT_REGIONAL_MOTES) {
    if (!inView(mote.x, mote.y)) continue;
    let fill: string;
    let dx = 0;
    let dy = 0;
    let scale = 1;
    let alpha: number;

    switch (mote.kind) {
      case "doom-ember":
      case "barad-ember": {
        let dur: number;
        let del: number;
        if (mote.kind === "doom-ember") {
          fill = mote.phase === 1 || mote.phase === 3 ? "#ffd166" : "#ff7c36";
          dur = DOOM_EMBER_DURS[mote.phase] ?? 4.8;
          del = DOOM_EMBER_DELS[mote.phase] ?? 0;
        } else {
          fill = "#ff5124";
          dur = mote.phase === 2 ? 6.1 : 5.3;
          del = mote.phase === 2 ? -2.4 : 0;
        }
        const t = cycle01(nowSec, dur, del);
        const rise = 1 - (1 - t) * (1 - t);
        dx = 3 * rise;
        dy = 2 - 17 * rise;
        scale = 0.75 + 0.3 * rise;
        alpha = emberRiseAlpha(t, 0.85, 0.55, 0.25, 0.8);
        break;
      }
      case "orthanc-smoke": {
        fill = isMoon ? "#6a7d96" : "#4f443d";
        const t = cycle01(nowSec, 6.4, ORTHANC_DELS[mote.phase] ?? 0);
        const rise = 1 - (1 - t) * (1 - t);
        dx = 6 * rise;
        dy = 2 - 20 * rise;
        scale = 0.72 + 1.03 * rise;
        alpha = emberRiseAlpha(t, 0.42, 0.28, 0.24, 0.75);
        break;
      }
      case "lorien-mote":
      case "rivendell-mist": {
        const isLorien = mote.kind === "lorien-mote";
        fill = isLorien ? "#f5d367" : "#d6ecff";
        const w = wave01(
          nowSec,
          (isLorien ? LORIEN_DURS : RIVENDELL_DURS)[mote.phase] ??
            (isLorien ? 5.8 : 6.7),
          (isLorien ? LORIEN_DELS : RIVENDELL_DELS)[mote.phase] ?? 0,
        );
        dx = 2.5 * w;
        dy = 2 - 7 * w;
        scale = 0.82 + 0.36 * w;
        alpha = 0.14 + 0.58 * w;
        break;
      }
      case "frost-glint": {
        fill = "#f2f9ff";
        const env = rareSparkEnvelope(
          cycle01(
            nowSec,
            FROST_DURS[mote.phase] ?? 10.6,
            FROST_DELS[mote.phase] ?? 0,
          ),
        );
        scale = env.scale;
        alpha = env.alpha;
        break;
      }
      case "laketown-lantern": {
        fill = "#ffd87a";
        const dur = mote.phase === 2 ? 4.1 : 3.3;
        const del = mote.phase === 2 ? -1.6 : 0;
        alpha = 0.42 + 0.56 * wave01(nowSec, dur, del);
        break;
      }
      case "forge-spark": {
        fill = mote.phase % 2 === 0 ? "#ffb44d" : "#ffd878";
        const t = cycle01(nowSec, 4.4, -mote.phase * 1.1);
        const rise = 1 - (1 - t) * (1 - t);
        dx = 2 * rise;
        dy = 1 - 11 * rise;
        scale = 0.72 + 0.35 * rise;
        alpha = emberRiseAlpha(t, 0.78, 0.42, 0.22, 0.78);
        break;
      }
      case "firefly": {
        fill = "#e5ff8a";
        const w = wave01(nowSec, 3.8 + mote.phase * 0.45, -mote.phase * 1.2);
        const angle = cycle01(nowSec, 9.2, -mote.phase * 2.1) * Math.PI * 2;
        dx = Math.sin(angle) * 3.5;
        dy = Math.cos(angle) * 2.4;
        scale = 0.8 + 0.32 * w;
        alpha = 0.1 + 0.65 * w;
        break;
      }
      case "spider-eye": {
        const env = rareSparkEnvelope(cycle01(nowSec, 11.4, -mote.phase * 2.7));
        if (env.alpha <= 0.005) continue;
        ctx.globalAlpha = env.alpha * (isMoon ? 0.95 : 0.72);
        ctx.fillStyle = isMoon ? "#ff9275" : "#d64e36";
        for (const offset of [-1.6, 1.6]) {
          ctx.beginPath();
          ctx.arc(mote.x + offset, mote.y, mote.r * env.scale, 0, Math.PI * 2);
          ctx.fill();
        }
        continue;
      }
    }

    if (alpha <= 0.005) continue;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(mote.x + dx, mote.y + dy, mote.r * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "#eef6f2";
  ctx.lineWidth = 1;
  ctx.lineCap = "round";
  for (const glint of AMBIENT_SEA_GLINTS) {
    if (!inView(glint.x, glint.y)) continue;
    const t = cycle01(
      nowSec,
      GLINT_DURS[glint.phase] ?? 11.4,
      GLINT_DELS[glint.phase] ?? 0,
    );
    if (t < 0.66) continue;
    let alpha: number;
    let dx: number;
    if (t < 0.8) {
      const k = (t - 0.66) / 0.14;
      alpha = 0.48 * k;
      dx = -2 + 3 * k;
    } else if (t < 0.9) {
      const k = (t - 0.8) / 0.1;
      alpha = 0.48 - 0.3 * k;
      dx = 1 + 2 * k;
    } else {
      const k = (t - 0.9) / 0.1;
      alpha = 0.18 * (1 - k);
      dx = 3;
    }
    if (alpha <= 0.005) continue;
    const gx = glint.x + dx;
    const gy = glint.y;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(gx - 9, gy);
    ctx.quadraticCurveTo(gx - 3, gy - 2.4, gx + 2, gy);
    ctx.quadraticCurveTo(gx + 7, gy + 2.4, gx + 11, gy);
    ctx.stroke();
  }
  ctx.restore();
}

function drawEasterEggAmbient(
  ctx: CanvasRenderingContext2D,
  scene: MapAmbientScene,
  nowSec: number,
  inView: InViewFn,
): void {
  const ps = scene.pinScale;

  if (
    !scene.activeEggs.smoke &&
    inView(EASTER_EGG_COORDS.bagEndSmoke.x, EASTER_EGG_COORDS.bagEndSmoke.y)
  ) {
    const bx = EASTER_EGG_COORDS.bagEndSmoke.x;
    const by = EASTER_EGG_COORDS.bagEndSmoke.y;
    ctx.save();
    ctx.lineWidth = 1 * ps;
    for (const ring of SMOKE_RINGS) {
      const t = cycle01(nowSec, 5.4, ring.delay);
      const dy =
        t < 0.45 ? 1.5 - (t / 0.45) * 5.5 : -4 - ((t - 0.45) / 0.55) * 5;
      const sc =
        t < 0.45 ? 0.84 + (t / 0.45) * 0.22 : 1.06 + ((t - 0.45) / 0.55) * 0.19;
      ctx.globalAlpha =
        t < 0.45 ? 0.14 + (t / 0.45) * 0.32 : 0.46 - ((t - 0.45) / 0.55) * 0.38;
      ctx.strokeStyle = ring.color;
      ctx.beginPath();
      ctx.arc(
        bx + ring.cx * ps,
        by + (ring.cy + dy) * ps,
        ring.r * sc * ps,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  if (
    !scene.activeEggs.potatoes &&
    inView(EASTER_EGG_COORDS.ithilienStew.x, EASTER_EGG_COORDS.ithilienStew.y)
  ) {
    const sx = EASTER_EGG_COORDS.ithilienStew.x;
    const sy = EASTER_EGG_COORDS.ithilienStew.y;
    ctx.save();
    ctx.fillStyle = "#efe6d6";
    for (const wisp of STEW_WISPS) {
      const t = cycle01(nowSec, 4.6, wisp.delay);
      const dy = 1 - 6.5 * t;
      const sc = 0.75 + 0.5 * t;
      ctx.globalAlpha =
        t < 0.3 ? (t / 0.3) * 0.56 : 0.56 * (1 - (t - 0.3) / 0.7);
      ctx.beginPath();
      ctx.arc(
        sx + wisp.cx * ps,
        sy + (wisp.cy + dy) * ps,
        wisp.r * sc * ps,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.restore();
  }

  if (
    !scene.activeEggs.marshes &&
    inView(
      EASTER_EGG_COORDS.deadMarshesLights.x,
      EASTER_EGG_COORDS.deadMarshesLights.y,
    )
  ) {
    const mx = EASTER_EGG_COORDS.deadMarshesLights.x;
    const my = EASTER_EGG_COORDS.deadMarshesLights.y;
    ctx.save();
    for (const c of MARSH_CANDLES) {
      const w = wave01(nowSec, c.dur, c.delay);
      ctx.globalAlpha = 0.25 + 0.55 * w;
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.arc(
        mx + c.cx * ps,
        my + c.cy * ps,
        c.r * (0.88 + 0.26 * w) * ps,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.save();
  for (const g of EGG_SPARK_SPECS) {
    const gy = g.y + g.yOffsetPs * ps;
    if ((g.eggKey && scene.activeEggs[g.eggKey]) || !inView(g.x, gy)) continue;
    const env = rareSparkEnvelope(cycle01(nowSec, g.dur, g.delay));
    if (env.alpha <= 0.005) continue;
    const radius = g.r * (g.scaleWithPin ? ps : 1) * env.scale;
    ctx.globalAlpha = env.alpha;
    ctx.fillStyle = g.color;
    if (g.star) {
      drawFourPointStar(
        ctx,
        g.x,
        gy,
        radius,
        radius * 0.22,
        0.35 * (1 - env.alpha),
      );
    } else {
      ctx.beginPath();
      ctx.arc(g.x, gy, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  if (
    !scene.activeEggs.aurora &&
    inView(
      EASTER_EGG_COORDS.forochelAurora.x,
      EASTER_EGG_COORDS.forochelAurora.y,
    )
  ) {
    const ax = EASTER_EGG_COORDS.forochelAurora.x;
    const ay = EASTER_EGG_COORDS.forochelAurora.y;
    const w = wave01(nowSec, 6.8);
    ctx.save();
    ctx.strokeStyle = "#85e0c8";
    ctx.lineWidth = 1.6 * ps;
    ctx.lineCap = "round";
    ctx.globalAlpha = 0.25 + 0.45 * w;
    ctx.beginPath();
    ctx.moveTo(ax - 12 * ps, ay);
    ctx.quadraticCurveTo(ax - 4 * ps, ay - 6 * ps, ax + 4 * ps, ay);
    ctx.quadraticCurveTo(ax + 10 * ps, ay + 3 * ps, ax + 16 * ps, ay - 2 * ps);
    ctx.stroke();
    ctx.restore();
  }

  if (
    !scene.activeEggs.mirkwoodFeast &&
    inView(EASTER_EGG_COORDS.mirkwoodFeast.x, EASTER_EGG_COORDS.mirkwoodFeast.y)
  ) {
    const fx = EASTER_EGG_COORDS.mirkwoodFeast.x;
    const fy = EASTER_EGG_COORDS.mirkwoodFeast.y;
    ctx.save();
    for (const lantern of FEAST_LANTERNS) {
      const w = wave01(nowSec, lantern.dur, lantern.delay);
      ctx.globalAlpha = 0.4 + 0.52 * w;
      ctx.fillStyle = "#ffe27d";
      ctx.beginPath();
      ctx.arc(
        fx + lantern.cx * ps,
        fy + lantern.cy * ps,
        lantern.r * (0.9 + 0.2 * w) * ps,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.restore();
  }

  for (const g of EGG_GLOW_SPECS) {
    if (g.onlyLens && scene.lens !== g.onlyLens) continue;
    if (g.eggKey && scene.activeEggs[g.eggKey]) continue;
    const gx = g.x + (g.dxPs ?? 0) * ps;
    const gy = g.y + (g.dyPs ?? 0) * ps;
    if (!inView(gx, gy)) continue;
    const w = wave01(nowSec, g.dur);
    const boost =
      g.boostLens && scene.lens === g.boostLens ? (g.boostFactor ?? 1) : 1;
    const colors =
      scene.lens === "ring" && g.ringColors ? g.ringColors : g.colors;
    drawEmberGlow(
      ctx,
      gx,
      gy,
      g.rBase * ps * (g.rMin + g.rAmp * w),
      (g.aBase + g.aAmp * w) * boost,
      colors[0],
      colors[1],
      colors[2],
    );
  }

  for (const rune of RUNE_RING_SPECS) {
    if (scene.solvedRiddles.has(rune.id) || !inView(rune.x, rune.y)) continue;
    const w = wave01(nowSec, 6.4, rune.delay);
    ctx.save();
    ctx.globalAlpha = 0.18 + 0.28 * w;
    ctx.strokeStyle =
      scene.lens === "phial" && rune.phialColor ? rune.phialColor : rune.color;
    ctx.lineWidth = 1.4 * ps;
    ctx.beginPath();
    ctx.arc(rune.x, rune.y, (8.5 + 1.5 * w) * ps, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawAmbientWildlifeAndWind(
  ctx: CanvasRenderingContext2D,
  scene: MapAmbientScene,
  nowSec: number,
  inView: InViewFn,
): void {
  const isMoon = scene.lens === "moon";
  const isRing = scene.lens === "ring";

  ctx.save();
  ctx.strokeStyle = isRing ? "#d6d0de" : isMoon ? "#d8edff" : "#f5efe2";
  ctx.lineWidth = 0.95;
  ctx.lineCap = "round";
  for (const bird of AMBIENT_SEABIRDS) {
    if (!inView(bird.cx, bird.cy)) continue;
    const theta = cycle01(nowSec, bird.dur, bird.delay) * Math.PI * 2;
    const bx = bird.cx + Math.cos(theta) * bird.rx;
    const by = bird.cy + Math.sin(theta) * bird.ry;
    const heading = Math.atan2(
      -Math.sin(theta) * bird.rx,
      -(Math.cos(theta) * bird.ry),
    );
    const flap = Math.sin(nowSec * 3.4 + bird.delay) * 1.1;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(heading);
    ctx.globalAlpha = 0.36 + 0.2 * wave01(nowSec, bird.dur * 0.5, bird.delay);
    ctx.beginPath();
    ctx.moveTo(-4, 0.8 + flap * 0.6);
    ctx.quadraticCurveTo(-2, -1.8 + flap * 0.2, 0, 0);
    ctx.quadraticCurveTo(2, -1.8 + flap * 0.2, 4, 0.8 + flap * 0.6);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  ctx.save();
  ctx.lineWidth = 0.9;
  ctx.lineCap = "round";
  for (const streak of AMBIENT_WIND_STREAKS) {
    if (!inView(streak.x, streak.y)) continue;
    const t = cycle01(nowSec, streak.dur, streak.delay);
    if (t < 0.42 || t > 0.92) continue;
    const u = (t - 0.42) / 0.5;
    const alpha = (u < 0.3 ? u / 0.3 : (1 - u) / 0.7) * 0.24;
    if (alpha <= 0.005) continue;
    const shift = -8 + 18 * u;
    ctx.save();
    ctx.translate(streak.x, streak.y);
    ctx.rotate((streak.angleDeg * Math.PI) / 180);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = isRing
      ? "#9e98ab"
      : streak.tone === "sand"
        ? "#e5c17c"
        : streak.tone === "steppe"
          ? "#c9b485"
          : "#f2edd8";
    ctx.beginPath();
    ctx.moveTo(shift, 0);
    ctx.quadraticCurveTo(
      shift + streak.len * 0.5,
      -2.2,
      shift + streak.len,
      0.4,
    );
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawPulseRings(
  ctx: CanvasRenderingContext2D,
  pulses: readonly MapPulseRing[],
  nowSec: number,
  reducedMotion: boolean,
  inView: InViewFn,
): void {
  const pulseT = reducedMotion ? 0.22 : cycle01(nowSec, 2);
  const pulseEase = 1 - Math.pow(1 - pulseT, 2);
  const ringScale = 0.85 + 0.7 * pulseEase;
  const fade = reducedMotion ? 0.8 : 1 - pulseEase;
  if (fade <= 0.01) return;

  for (const pulse of pulses) {
    if (!inView(pulse.x, pulse.y)) continue;
    const sc = pulse.scale ?? 1;
    const r = pulse.r * sc * ringScale;
    ctx.save();
    if (pulse.fill) {
      ctx.fillStyle = pulse.fill;
      ctx.globalAlpha = (pulse.fillOpacity ?? 0.2) * fade;
      ctx.beginPath();
      ctx.arc(pulse.x, pulse.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = pulse.color;
    ctx.lineWidth = (pulse.strokeWidth ?? 1.6) * sc;
    ctx.globalAlpha = 0.95 * fade;
    if (pulse.dash) ctx.setLineDash(pulse.dash.map((v) => v * sc));
    ctx.beginPath();
    ctx.arc(pulse.x, pulse.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/** Returns true when the canvas requires a continuous animation loop. */
export function hasActiveAmbientLoop(scene: MapAmbientScene): boolean {
  return (
    scene.ambientFx ||
    scene.lens === "moon" ||
    scene.pulses.length > 0 ||
    Boolean(scene.eyeCorona)
  );
}

/** Renders all map ambient ripples, drifts, motes, stars, and pulse rings onto a viewport canvas. */
export function renderMapAmbientFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  dpr: number,
  cam: CameraState,
  scene: MapAmbientScene,
  nowSec: number,
  reducedMotion = false,
): void {
  if (
    width <= 0 ||
    height <= 0 ||
    !Number.isFinite(cam.scale) ||
    cam.scale <= 0
  )
    return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  if (!hasActiveAmbientLoop(scene)) return;

  const pad = 140;
  const viewMinX = -cam.x / cam.scale - pad;
  const viewMaxX = (width - cam.x) / cam.scale + pad;
  const viewMinY = -cam.y / cam.scale - pad;
  const viewMaxY = (height - cam.y) / cam.scale + pad;
  const inView: InViewFn = (x, y) =>
    x >= viewMinX && x <= viewMaxX && y >= viewMinY && y <= viewMaxY;

  ctx.save();
  ctx.translate(cam.x, cam.y);
  ctx.scale(cam.scale, cam.scale);

  const paths = getCachedPaths();
  if (scene.ambientFx && paths) {
    drawWaterAndRivers(ctx, paths, scene, nowSec, reducedMotion, inView);
  }

  if (scene.lens === "moon") {
    ctx.save();
    ctx.fillStyle = "#dcebff";
    for (const star of STARFIELD_POINTS) {
      if (!inView(star.x, star.y)) continue;
      ctx.globalAlpha = reducedMotion
        ? 0.72
        : 0.35 + 0.63 * wave01(nowSec, 3.4, star.delay * 0.8);
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (scene.ambientFx) {
    drawDriftsAndEmber(ctx, scene, nowSec, reducedMotion, inView);
    if (!reducedMotion) {
      drawRegionalMotesAndGlints(ctx, scene, nowSec, inView);
      ctx.save();
      for (let idx = 0; idx < BEACON_STATIONS.length; idx++) {
        const pt = BEACON_STATIONS[idx]!;
        if (!inView(pt.x, pt.y)) continue;
        const isLit = idx < scene.effectiveLitBeacons;
        ctx.globalAlpha = 0.25 + 0.55 * wave01(nowSec, 2.8, (idx % 4) * 0.45);
        ctx.fillStyle = isLit ? "#ffe37a" : "#f4b942";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, isLit ? 5.8 : 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawEasterEggAmbient(ctx, scene, nowSec, inView);
      drawAmbientWildlifeAndWind(ctx, scene, nowSec, inView);
    }
  }

  if (scene.eyeCorona && inView(scene.eyeCorona.x, scene.eyeCorona.y)) {
    const w = reducedMotion ? 0.5 : wave01(nowSec, 2.4);
    const scale = scene.eyeCorona.scale * (0.95 + 0.15 * w);
    drawEmberGlow(
      ctx,
      scene.eyeCorona.x,
      scene.eyeCorona.y,
      24 * scale,
      0.84 + 0.16 * w,
      "rgba(255, 226, 138, 0.96)",
      "rgba(245, 91, 31, 0.78)",
      "rgba(158, 20, 11, 0)",
    );
  }

  if (scene.lens === "phial" && scene.phialBeam) {
    // Dim ambient canvas effects outside the Phial lantern beam so ripples/mist don't pierce the darkness.
    const { x, y, radius } = scene.phialBeam;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, MAP_WIDTH, MAP_HEIGHT);
    ctx.moveTo(x + radius, y);
    ctx.arc(x, y, radius, 0, Math.PI * 2, true);
    ctx.fillStyle = "rgba(7, 10, 20, 0.7)";
    ctx.fill("evenodd");
    ctx.restore();
  }

  if (scene.pulses.length > 0) {
    drawPulseRings(ctx, scene.pulses, nowSec, reducedMotion, inView);
  }

  ctx.restore();
}
