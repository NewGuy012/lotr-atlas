import { getBattleEnhancement } from "../data/battleEnhancements.ts";
import {
  ARCHETYPE_STATS,
  BATTLE_WORLD_HEIGHT,
  BATTLE_WORLD_WIDTH,
  getArchetypeMultiplier,
} from "../data/battleScenarios.ts";
import type {
  BattleArchetype,
  BattleBarrier,
  BattleCameraState,
  BattleCompany,
  BattleFactionTag,
  BattlePowerId,
  BattleScenario,
  BattleSetPieceKind,
  BattleStance,
  BattleState,
  BattleTerrainZone,
  BattleUnitVisualKind,
  Point,
} from "../data/types.ts";
import {
  DIORAMA_MIN_X,
  DIORAMA_MIN_Y,
  DIORAMA_TOTAL_H,
  DIORAMA_TOTAL_W,
  drawDeployZoneOverlay,
  drawInteractiveLandmark,
  drawOrganicTerrainZoneBase,
} from "./battleDioramaRenderer.ts";
import {
  type BiomePalette,
  drawBiomeBackdropAndBrushwork,
  drawBiomeRampartZone,
  drawBlackGateLandmark,
  drawBridgeBarrier25D,
  drawDynamicBattleLighting,
  drawLine,
  drawScenarioLandmarkObjective,
  fillStrokeRect,
  getBiomePalette,
  makeRadialGradient,
} from "./battleBiomeRenderer.ts";
import {
  type BattleRect,
  type BattleViewport,
  canSideAttackObjective,
  computeBattleViewport,
  getSideAbilityActive,
  isFriendlyPowerEffect,
} from "./battleSim.ts";
import {
  getTerrainModifiersAt,
  isBarrierOpen,
  isZoneActive,
  resolveWaypointAroundBarriers,
} from "./battleTerrain.ts";
import { MOUNTED_VISUALS } from "../data/battleUnits.ts";
import { clamp } from "./camera.ts";

const GIANT_VISUALS = new Set<BattleUnitVisualKind>([
  "troll",
  "balrog",
  "ent",
  "ent-hurler",
  "grond",
  "mumakil",
  "beorn",
  "warship",
  "fell-beast",
]);
const SHORT_VISUALS = new Set<BattleUnitVisualKind>([
  "hobbit-watch",
  "goblin-infantry",
]);
const TALL_VISUALS = new Set<BattleUnitVisualKind>([
  "gandalf-foot",
  "elf-infantry",
  "hero-ranger",
  "uruk-pike",
  "uruk-berserker",
  "witch-king",
  "hero-champion",
]);
const SHIELD_VISUALS = new Set<BattleUnitVisualKind>([
  "gondor-infantry",
  "elf-infantry",
  "rohan-infantry",
  "dwarf-infantry",
  "dale-infantry",
  "orc-infantry",
  "uruk-pike",
  "dunland-infantry",
  "hero-champion",
]);
const BOW_VISUALS = new Set<BattleUnitVisualKind>([
  "gondor-archer",
  "rohan-archer",
  "ranger-archer",
  "elf-archer",
  "orc-archer",
  "haradrim-archer",
  "easterling-archer",
]);
const PIKE_VISUALS = new Set<BattleUnitVisualKind>([
  "uruk-pike",
  "gondor-infantry",
  "elf-infantry",
  "rohan-infantry",
  "dale-infantry",
]);
const NO_STANDARD_VISUALS = new Set<BattleUnitVisualKind>([
  "eagle",
  "ent",
  "ent-hurler",
  "huorn",
  "troll",
  "balrog",
  "grond",
  "raft",
  "mumakil",
  "fell-beast",
  "siege-ladder",
  "beorn",
  "warship",
  "oathbreakers",
  "escort-hobbits",
]);

export interface BattleRenderInteraction {
  hoveredCompanyId: string | null;
  hoveredLandmark?: boolean;
  marqueeRect: BattleRect | null;
  aimingPower?: BattlePowerId | null;
  hoverWorldPoint?: Point | null;
  ambientFx?: boolean;
  dpr?: number;
  viewWidth?: number;
  viewHeight?: number;
  camera?: BattleCameraState;
}

type BattleWeatherKind = "rain" | "snow" | "ash" | "embers" | "leaves" | "mist";

interface BattleWeatherSpec {
  kind: BattleWeatherKind;
  count: number;
  windX?: number;
  embers?: boolean;
  lightning?: boolean;
  chasmGlow?: boolean;
  clearEmbersOnDamBreak?: boolean;
  doomOnFreeVictory?: boolean;
}

const BATTLE_WEATHER_PROFILES: Record<BattleSetPieceKind, BattleWeatherSpec> = {
  "gwathlo-pincer": { kind: "mist", count: 16 },
  "last-alliance-dread": { kind: "ash", count: 26, embers: true },
  "azanulbizar-duel": { kind: "snow", count: 28 },
  "five-armies-spurs": { kind: "snow", count: 32, windX: 0.45 },
  "weathertop-firelight": { kind: "mist", count: 14 },
  "khazad-dum-bridge": { kind: "embers", count: 24, chasmGlow: true },
  "amon-hen-ambush": { kind: "leaves", count: 22 },
  "helms-deep-breach": { kind: "rain", count: 40, lightning: true },
  "isengard-dam": { kind: "embers", count: 22, clearEmbersOnDamBreak: true },
  "osgiliath-rafts": { kind: "mist", count: 18 },
  "pelennor-grond": { kind: "ash", count: 20 },
  "morannon-gaze": {
    kind: "ash",
    count: 30,
    embers: true,
    doomOnFreeVictory: true,
  },
};

interface StaticTerrainCache {
  key: string;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
}

let staticTerrainCache: StaticTerrainCache | null = null;
let minimapStaticCache: StaticTerrainCache | null = null;
const labelWidthCache = new Map<string, number>();
let fontsReadySubscribed = false;

/** Releases offscreen battle canvas and text measurement caches when War Table unmounts. */
export function disposeBattleRenderCaches(): void {
  if (staticTerrainCache) {
    staticTerrainCache.canvas.width = 0;
    staticTerrainCache.canvas.height = 0;
    staticTerrainCache = null;
  }
  if (minimapStaticCache) {
    minimapStaticCache.canvas.width = 0;
    minimapStaticCache.canvas.height = 0;
    minimapStaticCache = null;
  }
  labelWidthCache.clear();
}

function ensureFontsReadyInvalidation(): void {
  if (fontsReadySubscribed || typeof document === "undefined") return;
  const fonts = document.fonts;
  if (!fonts) return;
  fontsReadySubscribed = true;
  void fonts.ready.then(() => {
    if (staticTerrainCache) staticTerrainCache.key = "";
    labelWidthCache.clear();
  });
}

const FACTION_PALETTE: Record<
  BattleFactionTag,
  {
    fill: string;
    trim: string;
    stroke: string;
    bannerBg: string;
    bannerBorder: string;
    bannerText: string;
  }
> = {
  gondor: {
    fill: "#25496a",
    trim: "#dce6f2",
    stroke: "#122336",
    bannerBg: "#eef4f8",
    bannerBorder: "#264d6e",
    bannerText: "#172d42",
  },
  rohan: {
    fill: "#3a692f",
    trim: "#e5c158",
    stroke: "#1c3315",
    bannerBg: "#f5f1e0",
    bannerBorder: "#416c34",
    bannerText: "#243b1b",
  },
  elves: {
    fill: "#266865",
    trim: "#e3c56d",
    stroke: "#113635",
    bannerBg: "#eaf5f4",
    bannerBorder: "#2d6a6b",
    bannerText: "#163b3c",
  },
  dwarves: {
    fill: "#825227",
    trim: "#d9a959",
    stroke: "#3f250e",
    bannerBg: "#f7efe2",
    bannerBorder: "#8a5a2b",
    bannerText: "#472b11",
  },
  "free-peoples": {
    fill: "#805e1a",
    trim: "#efd175",
    stroke: "#3e2c08",
    bannerBg: "#faf3de",
    bannerBorder: "#8b6914",
    bannerText: "#473408",
  },
  shadow: {
    fill: "#7c211b",
    trim: "#c95b42",
    stroke: "#290d0b",
    bannerBg: "#2e1a18",
    bannerBorder: "#9c2820",
    bannerText: "#f6ead0",
  },
};

function measureCachedLabelWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
): number {
  const cached = labelWidthCache.get(text);
  if (cached !== undefined) return cached;
  const width = ctx.measureText(text).width;
  if (labelWidthCache.size >= 256) labelWidthCache.clear();
  labelWidthCache.set(text, width);
  return width;
}

function drawExpandingCircleFx(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  fill: string,
  stroke: string,
  lineWidth: number,
): void {
  circlePath(ctx, x, y, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

function tracePolyline(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  close = false,
  sx = 1,
  sy = 1,
): void {
  if (points.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(points[0]!.x * sx, points[0]!.y * sy);
  for (let i = 1; i < points.length; i++)
    ctx.lineTo(points[i]!.x * sx, points[i]!.y * sy);
  if (close) ctx.closePath();
}

function circlePath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

function drawArchetypeGlyph(
  ctx: CanvasRenderingContext2D,
  archetype: BattleArchetype,
  x: number,
  y: number,
  color: string,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.25;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (archetype === "infantry") {
    ctx.beginPath();
    ctx.moveTo(-3.5, -4);
    ctx.lineTo(3.5, -4);
    ctx.lineTo(3.5, 0.5);
    ctx.quadraticCurveTo(3.2, 3.0, 0, 4.5);
    ctx.quadraticCurveTo(-3.2, 3.0, -3.5, 0.5);
    ctx.closePath();
    ctx.stroke();
  } else if (archetype === "archers") {
    ctx.beginPath();
    ctx.arc(-1, 0, 4.2, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
    drawLine(ctx, -3.2, 0, 4.2, 0);
  } else if (archetype === "cavalry") {
    ctx.beginPath();
    ctx.moveTo(-3.5, -3.5);
    ctx.lineTo(2, 0);
    ctx.lineTo(-3.5, 3.5);
    ctx.moveTo(0.5, -3.5);
    ctx.lineTo(4.2, 0);
    ctx.lineTo(0.5, 3.5);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -4.5);
    ctx.lineTo(4, 0);
    ctx.lineTo(0, 4.5);
    ctx.lineTo(-4, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawScenicTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  foliage: string,
  isPine: boolean,
  highlight = "rgba(255, 240, 185, 0.28)",
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // SE cast ground shadow under NW key light
  ctx.fillStyle = "rgba(32, 22, 12, 0.22)";
  ctx.beginPath();
  ctx.ellipse(3.2, 3.6, 7.6, 3.2, 0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#543822";
  ctx.fillRect(-1.4, -4.5, 2.8, 6.5);

  ctx.fillStyle = foliage;
  ctx.strokeStyle = "rgba(40, 28, 16, 0.5)";
  ctx.lineWidth = 0.85;
  if (isPine) {
    ctx.beginPath();
    ctx.moveTo(0, -17);
    ctx.lineTo(6.8, -3);
    ctx.lineTo(-6.8, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Sunlit NW slope facet
    ctx.fillStyle = highlight;
    ctx.beginPath();
    ctx.moveTo(0, -16.5);
    ctx.lineTo(-0.5, -3.5);
    ctx.lineTo(-6, -3.5);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, -8.5, 6.8, 0, Math.PI * 2);
    ctx.arc(-4.6, -6.2, 4.3, 0, Math.PI * 2);
    ctx.arc(4.6, -6.2, 4.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Sunlit NW crown highlight
    ctx.fillStyle = highlight;
    ctx.beginPath();
    ctx.arc(-2.0, -10.2, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDwarvenPillar25D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  // SE cast shadow
  ctx.fillStyle = "rgba(18, 12, 10, 0.34)";
  ctx.beginPath();
  ctx.ellipse(5, 3.5, 8.5, 3.8, 0.25, 0, Math.PI * 2);
  ctx.fill();
  // Stepped stone plinth
  ctx.fillStyle = "#5a5047";
  ctx.strokeStyle = "#221a15";
  ctx.lineWidth = 1;
  fillStrokeRect(ctx, -6, -2, 12, 5);
  // Vertical column shaft (shaded right, lit NW left)
  ctx.fillStyle = "#6c6156";
  fillStrokeRect(ctx, -4, -18, 8, 16);
  ctx.fillStyle = "#918373";
  ctx.fillRect(-3.2, -17.2, 2.8, 14.4);
  // Carved capital
  ctx.fillStyle = "#7b6e61";
  fillStrokeRect(ctx, -5.5, -21, 11, 3.5);
  ctx.restore();
}

function drawRuinArchStub25D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Cast SE shadow
  ctx.fillStyle = "rgba(28, 20, 14, 0.28)";
  ctx.fillRect(-8, 1, 18, 6);
  // Shaded masonry face
  ctx.fillStyle = "#7a6f5e";
  ctx.strokeStyle = "#2b2118";
  ctx.lineWidth = 1;
  fillStrokeRect(ctx, -9, -7, 15, 8);
  // Top stone bevel
  ctx.fillStyle = "#b8ab92";
  ctx.beginPath();
  ctx.moveTo(-9, -7);
  ctx.lineTo(6, -7);
  ctx.lineTo(4, -11);
  ctx.lineTo(-7, -11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Fallen rubble stone beside stub
  ctx.fillStyle = "#8c806d";
  circlePath(ctx, 10, 1.5, 2.4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawCoverProps25D(
  ctx: CanvasRenderingContext2D,
  zone: BattleTerrainZone,
  scenario: BattleScenario,
  pal: Pick<BiomePalette, "foliage">,
): void {
  const count = 6;
  const isPillar = zone.id.includes("pillar");
  const isRuin = zone.id.includes("ruin");
  const isAutumn = scenario.id === "breaking-fellowship";
  const isPine =
    scenario.terrain.theme === "mountain" ||
    scenario.id === "destruction-isengard";
  const autumnColors = ["#b86e28", "#9c4d24", "#7b8036"] as const;

  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + 0.35;
    const ring = i % 2 === 0 ? 0.72 : 0.62;
    const px = Math.cos(a) * zone.rx * ring;
    const py = Math.sin(a) * zone.ry * ring;
    if (isPillar) {
      drawDwarvenPillar25D(ctx, px, py);
    } else if (isRuin) {
      drawRuinArchStub25D(ctx, px, py, a * 0.45);
    } else {
      const color = isAutumn
        ? autumnColors[i % autumnColors.length]!
        : pal.foliage;
      const highlight = isAutumn
        ? "rgba(255, 224, 140, 0.36)"
        : "rgba(255, 240, 185, 0.28)";
      drawScenicTree(
        ctx,
        px,
        py,
        0.88 + (i % 3) * 0.1,
        color,
        isPine,
        highlight,
      );
    }
  }
}

function drawContours25D(
  ctx: CanvasRenderingContext2D,
  contours: Point[][] | undefined,
): void {
  for (const contour of contours ?? []) {
    if (contour.length < 2) continue;
    ctx.save();
    // Sunlit NW rim highlight
    ctx.translate(-1.2, -1.2);
    tracePolyline(ctx, contour);
    ctx.strokeStyle = "rgba(255, 246, 224, 0.34)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    tracePolyline(ctx, contour);
    ctx.strokeStyle = "rgba(88, 60, 34, 0.34)";
    ctx.lineWidth = 1.15;
    ctx.stroke();

    // Slope hachure ticks along SE down-slope
    ctx.strokeStyle = "rgba(88, 60, 34, 0.24)";
    ctx.lineWidth = 0.85;
    for (let i = 0; i < contour.length - 1; i++) {
      const a = contour[i]!;
      const b = contour[i + 1]!;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy);
      if (len < 12) continue;
      let nx = -dy / len;
      let ny = dx / len;
      if (nx + ny < 0) {
        nx = -nx;
        ny = -ny;
      }
      const steps = Math.max(2, Math.floor(len / 22));
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        const hx = a.x + dx * t;
        const hy = a.y + dy * t;
        drawLine(ctx, hx, hy, hx + nx * 4.5, hy + ny * 4.5);
      }
    }
    ctx.restore();
  }
}

function drawRecessedWater(
  ctx: CanvasRenderingContext2D,
  waterPolys: Point[][] | undefined,
  pal: Pick<BiomePalette, "waterFill" | "waterStroke">,
): void {
  for (const poly of waterPolys ?? []) {
    if (poly.length < 3) continue;
    ctx.save();
    // Subtle outer shoreline verge
    tracePolyline(ctx, poly, true);
    ctx.strokeStyle = "rgba(116, 94, 62, 0.24)";
    ctx.lineWidth = 5.5;
    ctx.stroke();

    ctx.fillStyle = pal.waterFill;
    ctx.fill();

    // Recessed undercut bank shadows inside clipped water polygon
    ctx.save();
    tracePolyline(ctx, poly, true);
    ctx.clip();

    ctx.save();
    ctx.translate(4, 5);
    tracePolyline(ctx, poly, true);
    ctx.strokeStyle = "rgba(18, 28, 34, 0.42)";
    ctx.lineWidth = 7.5;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(-2.5, -2.5);
    tracePolyline(ctx, poly, true);
    ctx.strokeStyle = "rgba(232, 244, 242, 0.22)";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    tracePolyline(ctx, poly, true);
    ctx.strokeStyle = pal.waterStroke;
    ctx.lineWidth = 1.9;
    ctx.stroke();
    ctx.restore();
  }
}

function drawBattlementPath(
  ctx: CanvasRenderingContext2D,
  pts: Point[],
  closed: boolean,
  isDarkShadow: boolean,
): void {
  const shadowColor = "rgba(24, 16, 10, 0.28)";
  const faceColor = isDarkShadow ? "#352622" : "#6b5b49";
  const topColor = isDarkShadow ? "#5c4943" : "#d8ccb2";
  const edgeColor = isDarkShadow ? "#1e1210" : "#3a291a";

  ctx.save();
  // Cast SE ground shadow
  ctx.save();
  ctx.translate(4, 5);
  tracePolyline(ctx, pts, closed);
  ctx.strokeStyle = shadowColor;
  ctx.lineWidth = 8.5;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.restore();

  // Extruded masonry face
  ctx.save();
  ctx.translate(1.5, 4);
  tracePolyline(ctx, pts, closed);
  ctx.strokeStyle = faceColor;
  ctx.lineWidth = 7.5;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.restore();

  // Parapet coping
  tracePolyline(ctx, pts, closed);
  ctx.strokeStyle = edgeColor;
  ctx.lineWidth = 6.2;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();

  tracePolyline(ctx, pts, closed);
  ctx.strokeStyle = topColor;
  ctx.lineWidth = 4.0;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();

  // Rhythmic merlons/crenellations along parapet
  ctx.fillStyle = isDarkShadow ? "#291816" : "#efe5cd";
  ctx.strokeStyle = edgeColor;
  ctx.lineWidth = 0.85;
  const total = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < total; i++) {
    const a = pts[i]!;
    const b = pts[(i + 1) % pts.length]!;
    const segLen = Math.hypot(b.x - a.x, b.y - a.y);
    const steps = Math.floor(segLen / 18);
    for (let s = 0; s < steps; s++) {
      const t = (s + 0.5) / Math.max(1, steps);
      const mx = a.x + (b.x - a.x) * t;
      const my = a.y + (b.y - a.y) * t;
      if (isDarkShadow) {
        ctx.beginPath();
        ctx.moveTo(mx - 2.4, my + 1.5);
        ctx.lineTo(mx, my - 4.2);
        ctx.lineTo(mx + 2.4, my + 1.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        fillStrokeRect(ctx, mx - 2.2, my - 2.6, 4.4, 3.6);
      }
    }
  }
  ctx.restore();
}

function drawCraggyCliff25D(
  ctx: CanvasRenderingContext2D,
  b: BattleBarrier,
): void {
  const cx = b.x + b.w * 0.5;
  const cy = b.y + b.h * 0.5;
  const hw = b.w * 0.52;
  const hh = b.h * 0.52;

  const ridgePoly: Point[] = [
    { x: cx - hw * 0.88, y: cy + hh * 0.3 },
    { x: cx - hw * 0.62, y: cy - hh * 0.72 },
    { x: cx - hw * 0.05, y: cy - hh * 0.96 },
    { x: cx + hw * 0.65, y: cy - hh * 0.64 },
    { x: cx + hw * 0.94, y: cy + hh * 0.12 },
    { x: cx + hw * 0.64, y: cy + hh * 0.84 },
    { x: cx - hw * 0.18, y: cy + hh * 0.92 },
    { x: cx - hw * 0.76, y: cy + hh * 0.66 },
  ];

  // SE cast ground shadow
  ctx.save();
  ctx.translate(6, 7);
  tracePolyline(ctx, ridgePoly, true);
  ctx.fillStyle = "rgba(26, 18, 12, 0.34)";
  ctx.fill();
  ctx.restore();

  // Base rock body
  tracePolyline(ctx, ridgePoly, true);
  ctx.fillStyle = "#7b6c5a";
  ctx.fill();

  // Sunlit NW upper-left facet
  ctx.beginPath();
  ctx.moveTo(ridgePoly[0]!.x, ridgePoly[0]!.y);
  ctx.lineTo(ridgePoly[1]!.x, ridgePoly[1]!.y);
  ctx.lineTo(ridgePoly[2]!.x, ridgePoly[2]!.y);
  ctx.lineTo(cx + 6, cy - 10);
  ctx.lineTo(cx - 10, cy + 8);
  ctx.closePath();
  ctx.fillStyle = "#a59680";
  ctx.fill();

  // Dark shaded SE lower-right facet
  ctx.beginPath();
  ctx.moveTo(cx + 6, cy - 10);
  ctx.lineTo(ridgePoly[4]!.x, ridgePoly[4]!.y);
  ctx.lineTo(ridgePoly[5]!.x, ridgePoly[5]!.y);
  ctx.lineTo(ridgePoly[6]!.x, ridgePoly[6]!.y);
  ctx.lineTo(cx - 10, cy + 8);
  ctx.closePath();
  ctx.fillStyle = "#524539";
  ctx.fill();

  // Outer silhouette & ridgeline spine
  tracePolyline(ctx, ridgePoly, true);
  ctx.strokeStyle = "#2b2016";
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.strokeStyle = "rgba(246, 232, 200, 0.52)";
  ctx.lineWidth = 1.3;
  drawLine(ctx, cx - hw * 0.52, cy - hh * 0.45, cx + 6, cy - 10);
  ctx.strokeStyle = "#2b2016";
  ctx.lineWidth = 1.3;
  drawLine(ctx, cx - hw * 0.6, cy + hh * 0.35, cx - 10, cy + 8);
  drawLine(ctx, cx - 10, cy + 8, cx + 6, cy - 10);
  drawLine(ctx, cx + 6, cy - 10, cx + hw * 0.56, cy + hh * 0.25);

  ctx.font = '700 8px "Cinzel", Georgia, serif';
  ctx.fillStyle = "rgba(252, 240, 212, 0.9)";
  ctx.textAlign = "center";
  ctx.fillText("RIDGE", cx, cy + 3);
}

function drawWallBarrier25D(
  ctx: CanvasRenderingContext2D,
  b: BattleBarrier,
  open: boolean,
  isDarkShadow: boolean,
): void {
  if (open) {
    // Open churned dirt corridor + tumbled 2.5D masonry rubble heaps at both ends
    ctx.fillStyle = "rgba(116, 74, 42, 0.28)";
    ctx.fillRect(b.x + 2, b.y + 4, b.w - 4, b.h - 8);
    ctx.strokeStyle = "#3a2518";
    ctx.lineWidth = 1;
    for (const edgeY of [b.y + 6, b.y + b.h - 8]) {
      for (let k = 0; k < 4; k++) {
        const rx = b.x + 4 + ((k * 7) % Math.max(8, b.w - 10));
        const ry = edgeY + (k % 2 === 0 ? -3 : 3);
        ctx.fillStyle = k % 2 === 0 ? "#857664" : "#5a4d40";
        fillStrokeRect(ctx, rx, ry, 6.5, 4.5);
      }
    }
    ctx.font = '700 8px "Cinzel", Georgia, serif';
    ctx.fillStyle = "rgba(138, 42, 22, 0.88)";
    ctx.textAlign = "center";
    ctx.fillText("BREACH", b.x + b.w * 0.5, b.y + b.h * 0.5 + 3);
    return;
  }

  const isCulvert = b.breachId === "deeping-culvert";
  // SE ground cast shadow
  ctx.fillStyle = "rgba(22, 14, 9, 0.3)";
  ctx.fillRect(b.x + 4, b.y + 5, b.w, b.h);

  // Shaded lower stone masonry face
  ctx.fillStyle = isDarkShadow ? "#3a2824" : "#6c5d4c";
  ctx.strokeStyle = isCulvert ? "#8f2c1b" : "#2d1f14";
  ctx.lineWidth = isCulvert ? 1.6 : 1.2;
  fillStrokeRect(ctx, b.x, b.y, b.w, b.h);

  // Elevated top stone walkway offset toward NW
  ctx.fillStyle = isDarkShadow ? "#5c4740" : "#b8ab92";
  ctx.fillRect(b.x + 2, b.y + 2, Math.max(4, b.w - 6), Math.max(4, b.h - 7));

  // Parapet battlements along wall
  ctx.fillStyle = isDarkShadow ? "#2e1a18" : "#d9ceb6";
  if (b.h > b.w) {
    for (let my = b.y + 6; my < b.y + b.h - 8; my += 14) {
      fillStrokeRect(ctx, b.x + b.w - 7, my, 5, 7);
    }
  } else {
    for (let mx = b.x + 6; mx < b.x + b.w - 8; mx += 14) {
      fillStrokeRect(ctx, mx, b.y + 2, 7, 5);
    }
  }

  if (isCulvert) {
    const cy = b.y + b.h * 0.5;
    ctx.fillStyle = "#1c1310";
    ctx.beginPath();
    ctx.arc(b.x + b.w * 0.5, cy + 4, 8, Math.PI, 0);
    ctx.lineTo(b.x + b.w * 0.5 + 8, cy + 12);
    ctx.lineTo(b.x + b.w * 0.5 - 8, cy + 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#c4502c";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.font = '700 7.5px "Cinzel", Georgia, serif';
    ctx.fillStyle = "#f2cab2";
    ctx.textAlign = "center";
    ctx.fillText("CULVERT", b.x + b.w * 0.5, cy - 6);
  }
}

function drawScenicTerrainProps(
  ctx: CanvasRenderingContext2D,
  scenario: BattleScenario,
  pal: BiomePalette,
): void {
  const { terrain } = scenario;
  const seedBase = scenario.id
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  for (let i = 0; i < 32; i++) {
    const px =
      DIORAMA_MIN_X +
      60 +
      ((seedBase * 73 + i * 193) % (DIORAMA_TOTAL_W - 120));
    const py =
      DIORAMA_MIN_Y + 40 + ((seedBase * 41 + i * 137) % (DIORAMA_TOTAL_H - 80));
    if (terrain.theme === "ash") {
      ctx.fillStyle = "rgba(52, 34, 24, 0.14)";
      ctx.beginPath();
      ctx.ellipse(px, py, 9, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (terrain.theme === "mountain") {
      ctx.fillStyle = pal.rock;
      ctx.beginPath();
      ctx.moveTo(px - 6, py + 2);
      ctx.lineTo(px, py - 5);
      ctx.lineTo(px + 6, py + 2);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.strokeStyle = "rgba(86, 102, 52, 0.24)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px - 2, py);
      ctx.lineTo(px - 4, py - 4);
      ctx.moveTo(px + 1, py);
      ctx.lineTo(px + 3, py - 4);
      ctx.stroke();
    }
  }

  // Per-scenario curated perimeter groves (replaces identical corner trees across battles)
  const grovesById: Record<string, ReadonlyArray<[number, number, number]>> = {
    "battle-gwathlo": [
      [250, 48, 0.9],
      [285, 38, 0.8],
      [320, 56, 0.85],
      [315, 502, 0.95],
      [355, 514, 0.82],
    ],
    "battle-five-armies": [
      [210, 52, 0.9],
      [242, 42, 0.8],
      [720, 46, 0.92],
      [755, 58, 0.82],
      [690, 508, 0.88],
    ],
    "battle-azanulbizar": [
      [420, 52, 0.86],
      [452, 42, 0.78],
      [660, 506, 0.88],
      [700, 518, 0.8],
    ],
    "breaking-fellowship": [
      [88, 72, 1.05],
      [128, 52, 0.92],
      [72, 456, 1.02],
      [116, 488, 0.9],
      [310, 512, 0.96],
      [352, 496, 0.82],
    ],
    "destruction-isengard": [
      [42, 92, 1.05],
      [76, 128, 0.96],
      [52, 398, 1.02],
      [86, 442, 0.92],
      [148, 492, 0.9],
    ],
    "skirmish-weathertop": [
      [112, 76, 0.8],
      [848, 468, 0.82],
      [826, 86, 0.76],
    ],
  };
  const treeCoords = Object.hasOwn(grovesById, scenario.id)
    ? grovesById[scenario.id]!
    : [];
  const isAutumn = scenario.id === "breaking-fellowship";
  for (let i = 0; i < treeCoords.length; i++) {
    const [tx, ty, sc] = treeCoords[i]!;
    const color = isAutumn
      ? (["#b86e28", "#9c4d24", "#7b8036"] as const)[i % 3]!
      : pal.foliage;
    drawScenicTree(ctx, tx, ty, sc, color, terrain.theme === "mountain");
  }
}

function drawStaticTerrain(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
): void {
  const { terrain } = scenario;
  const pal = getBiomePalette(scenario);
  const isKhazadDum = scenario.id === "battle-khazad-dum";
  const isDarkEast =
    terrain.theme === "ash" || scenario.lighting === "volcanic";

  drawBiomeBackdropAndBrushwork(ctx, state, scenario);

  ctx.save();
  drawContours25D(ctx, terrain.contours);
  drawRecessedWater(ctx, terrain.waterPolys, pal);

  // Beveled 2.5D earthen roads
  for (const road of terrain.roads ?? []) {
    ctx.save();
    ctx.save();
    ctx.translate(1.5, 2.0);
    tracePolyline(ctx, road);
    ctx.strokeStyle = "rgba(58, 39, 22, 0.2)";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();

    tracePolyline(ctx, road);
    ctx.strokeStyle = "rgba(238, 220, 182, 0.64)";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.save();
    ctx.translate(-1, -1);
    tracePolyline(ctx, road);
    ctx.strokeStyle = "rgba(255, 248, 226, 0.28)";
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    ctx.setLineDash([7, 5]);
    ctx.strokeStyle = "rgba(104, 70, 38, 0.42)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }

  // Sculpted 2.5D Tactical Terrain Zones
  for (const zone of terrain.zones ?? []) {
    if (!isZoneActive(zone, state)) continue;
    ctx.save();
    ctx.translate(zone.x, zone.y);

    if (zone.kind === "rampart") {
      const breached = Boolean(
        zone.breachUnlockIds?.some((id) => state.activeBreaches.includes(id)),
      );
      drawBiomeRampartZone(ctx, zone, breached);
    } else {
      drawOrganicTerrainZoneBase(ctx, zone, isDarkEast);
      if (zone.kind === "cover") {
        drawCoverProps25D(ctx, zone, scenario, pal);
      } else if (zone.kind === "mire") {
        ctx.strokeStyle = "rgba(52, 74, 44, 0.56)";
        ctx.lineWidth = 1.1;
        for (const [rx, ry] of [
          [-zone.rx * 0.48, -zone.ry * 0.22],
          [zone.rx * 0.44, zone.ry * 0.18],
          [-zone.rx * 0.2, zone.ry * 0.4],
        ] as const) {
          drawLine(ctx, rx, ry, rx - 2, ry - 6);
          drawLine(ctx, rx + 2, ry, rx + 4, ry - 5);
        }
      }
    }

    ctx.font = '700 7.5px "Cinzel", Georgia, serif';
    ctx.textAlign = "center";
    const tag =
      zone.kind === "high-ground"
        ? `${zone.label.toUpperCase()} (+RNG)`
        : zone.kind === "rampart"
          ? `${zone.label.toUpperCase()} (+60 RNG)`
          : zone.kind === "cover"
            ? `${zone.label.toUpperCase()} (COVER)`
            : zone.kind === "mire"
              ? `${zone.label.toUpperCase()} (SLOW)`
              : zone.label.toUpperCase();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = "rgba(244, 230, 198, 0.65)";
    ctx.strokeText(tag, 0, zone.ry - 6);
    ctx.fillStyle =
      zone.kind === "hazard"
        ? "rgba(155, 32, 20, 0.92)"
        : zone.kind === "firelight"
          ? "rgba(155, 76, 12, 0.88)"
          : zone.kind === "rampart"
            ? "rgba(62, 44, 18, 0.9)"
            : "rgba(48, 34, 18, 0.78)";
    ctx.fillText(tag, 0, zone.ry - 6);
    ctx.restore();
  }

  // Extruded 2.5D Wall Arcs & Citadel Ramparts
  for (const wall of terrain.wallArcs ?? []) {
    const pts = wall.points;
    if (pts.length < 2) continue;
    ctx.save();
    if (wall.fill) {
      if (wall.fill === "closed") {
        tracePolyline(ctx, pts, true);
      } else {
        ctx.beginPath();
        const edgeX = wall.fill === "west" ? 0 : BATTLE_WORLD_WIDTH;
        ctx.moveTo(edgeX, 0);
        ctx.lineTo(pts[0]!.x, 0);
        for (const p of pts) ctx.lineTo(p.x, p.y);
        ctx.lineTo(edgeX, BATTLE_WORLD_HEIGHT);
        ctx.closePath();
      }
      if (isKhazadDum && wall.fill === "closed") {
        ctx.fillStyle = "#1c1412";
        ctx.fill();
        ctx.strokeStyle = "#452e24";
        ctx.lineWidth = 2.6;
        ctx.stroke();
      } else {
        ctx.fillStyle = pal.wallFill;
        ctx.fill();
      }
    }

    if (isKhazadDum && wall.fill === "closed") {
      ctx.restore();
      continue;
    }

    if (wall.dashed) {
      ctx.save();
      ctx.translate(2, 2.5);
      tracePolyline(ctx, pts, wall.fill === "closed");
      ctx.setLineDash([12, 9]);
      ctx.strokeStyle = "rgba(28, 18, 12, 0.25)";
      ctx.lineWidth = 3.2;
      ctx.stroke();
      ctx.restore();

      tracePolyline(ctx, pts, wall.fill === "closed");
      ctx.setLineDash([12, 9]);
      ctx.strokeStyle = "rgba(92, 68, 44, 0.62)";
      ctx.lineWidth = 2.6;
      ctx.stroke();
    } else {
      drawBattlementPath(
        ctx,
        pts,
        wall.fill === "closed",
        isDarkEast ||
          wall.fill === "east" ||
          scenario.id === "destruction-isengard",
      );
    }
    ctx.restore();
  }

  // Physical 2.5D Barriers (craggy ridges, curtain walls & rubble breaches, bridges, chasms, rivers)
  for (const b of terrain.barriers ?? []) {
    const open = isBarrierOpen(b, state.activeBreaches, state.collapsedBridges);
    ctx.save();
    if (b.collapseId) {
      drawBridgeBarrier25D(
        ctx,
        b,
        state.collapsedBridges.includes(b.collapseId),
        isDarkEast || scenario.id === "destruction-isengard" || isKhazadDum,
      );
    } else if (b.kind === "cliff") {
      drawCraggyCliff25D(ctx, b);
    } else if (b.kind === "wall") {
      drawWallBarrier25D(
        ctx,
        b,
        open,
        isDarkEast || scenario.id === "destruction-isengard",
      );
    } else if (b.kind === "river") {
      ctx.fillStyle = "rgba(22, 46, 56, 0.16)";
      ctx.fillRect(
        b.x + 4,
        b.y + 4,
        Math.max(0, b.w - 8),
        Math.max(0, b.h - 8),
      );
    } else if (b.kind === "chasm") {
      // Jagged overhanging chasm brink along Khazad-dûm Bridge
      ctx.fillStyle = "rgba(18, 11, 9, 0.42)";
      ctx.fillRect(b.x + 6, b.y + 2, b.w - 12, b.h - 4);
      ctx.strokeStyle = "#4d3126";
      ctx.lineWidth = 1.8;
      drawLine(ctx, b.x + 6, b.y + 2, b.x + 6, b.y + b.h - 2);
      drawLine(ctx, b.x + b.w - 6, b.y + 2, b.x + b.w - 6, b.y + b.h - 2);
    }
    ctx.restore();
  }

  // Flooded valley wash across Nan Curunír once Isen Dam breaks
  if (state.setPieceFlags.damBroken) {
    ctx.save();
    ctx.fillStyle = "rgba(88, 162, 196, 0.18)";
    ctx.beginPath();
    ctx.ellipse(600, 280, 155, 190, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawScenicTerrainProps(ctx, scenario, pal);

  // Crisp labels with contrast-aware halo so 2.5D relief stays legible on dark or bright biomes
  const lightInk = pal.ink.startsWith("#e") || pal.ink.startsWith("#f");
  ctx.font = '600 10px "Cinzel", Georgia, serif';
  ctx.textAlign = "center";
  for (const lbl of terrain.labels ?? []) {
    ctx.save();
    ctx.translate(lbl.x, lbl.y);
    if (lbl.rotate) ctx.rotate(lbl.rotate);
    ctx.lineWidth = 3.0;
    ctx.strokeStyle = lightInk
      ? "rgba(14, 10, 8, 0.72)"
      : "rgba(244, 232, 204, 0.7)";
    ctx.strokeText(lbl.text, 0, 0);
    ctx.fillStyle = lbl.tone === "water" ? pal.waterStroke : pal.ink;
    ctx.fillText(lbl.text, 0, 0);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(132, 34);
  ctx.strokeStyle = "rgba(74, 50, 32, 0.42)";
  ctx.lineWidth = 1;
  circlePath(ctx, 0, 0, 12);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(3, 3);
  ctx.lineTo(0, 0);
  ctx.lineTo(-3, 3);
  ctx.closePath();
  ctx.fillStyle = "#8f241d";
  ctx.fill();
  ctx.font = '700 8px "Cinzel", Georgia, serif';
  ctx.fillStyle = lightInk ? "rgba(244, 230, 202, 0.78)" : "#4a3220";
  ctx.fillText("N", 0, -14);
  ctx.restore();
  ctx.restore();
}

function drawTerrainWithCache(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
  dpr: number,
): void {
  const zoneMask = (scenario.terrain.zones ?? [])
    .map((z) => (isZoneActive(z, state) ? "1" : "0"))
    .join("");
  const clampedDpr = clamp(dpr, 1, 2);
  ensureFontsReadyInvalidation();
  const cacheKey = `${scenario.id}|${clampedDpr}|${state.activeBreaches.join(",")}|${state.collapsedBridges.join(",")}|${Boolean(state.setPieceFlags.damBroken)}|${state.phase2Triggered}|${zoneMask}`;

  if (typeof document !== "undefined") {
    if (!staticTerrainCache) {
      const canvas = document.createElement("canvas");
      const cacheCtx = canvas.getContext("2d");
      if (cacheCtx) {
        staticTerrainCache = { key: "", canvas, ctx: cacheCtx };
      }
    }
    if (staticTerrainCache) {
      if (staticTerrainCache.key !== cacheKey) {
        const targetW = Math.round(DIORAMA_TOTAL_W * clampedDpr);
        const targetH = Math.round(DIORAMA_TOTAL_H * clampedDpr);
        if (
          staticTerrainCache.canvas.width !== targetW ||
          staticTerrainCache.canvas.height !== targetH
        ) {
          staticTerrainCache.canvas.width = targetW;
          staticTerrainCache.canvas.height = targetH;
        }
        staticTerrainCache.ctx.setTransform(
          clampedDpr,
          0,
          0,
          clampedDpr,
          -DIORAMA_MIN_X * clampedDpr,
          -DIORAMA_MIN_Y * clampedDpr,
        );
        drawStaticTerrain(staticTerrainCache.ctx, state, scenario);
        staticTerrainCache.key = cacheKey;
      }
      ctx.drawImage(
        staticTerrainCache.canvas,
        DIORAMA_MIN_X,
        DIORAMA_MIN_Y,
        DIORAMA_TOTAL_W,
        DIORAMA_TOTAL_H,
      );
      return;
    }
  }

  drawStaticTerrain(ctx, state, scenario);
}

function drawDynamicTerrainOverlays(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
  ambientEnabled: boolean,
): void {
  const weather = BATTLE_WEATHER_PROFILES[scenario.setPiece];
  const polys = scenario.terrain.waterPolys ?? [];

  // Animated flowing water currents & glints clipped cleanly inside water polygons
  if (ambientEnabled && polys.length > 0) {
    ctx.save();
    for (const poly of polys) {
      if (poly.length < 3) continue;
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const p of poly) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
      const w = Math.max(24, maxX - minX);
      const h = Math.max(24, maxY - minY);
      const verticalFlow = h >= w;

      ctx.save();
      tracePolyline(ctx, poly, true);
      ctx.clip();
      ctx.strokeStyle = "rgba(238, 248, 246, 0.28)";
      ctx.lineWidth = 1.25;
      ctx.lineCap = "round";

      for (let i = 0; i < 6; i++) {
        const phase = (((state.elapsedSec * 0.22 + i * 0.19) % 1) + 1) % 1;
        if (verticalFlow) {
          const rx = minX + ((i + 0.5) / 6) * w;
          const ry = minY + phase * h;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.quadraticCurveTo(
            rx + Math.sin(i + phase * 6) * 4,
            ry + 11,
            rx,
            ry + 22,
          );
          ctx.stroke();
        } else {
          const rx = minX + phase * w;
          const ry = minY + ((i + 0.5) / 6) * h;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.quadraticCurveTo(
            rx + 12,
            ry + Math.cos(i + phase * 6) * 3,
            rx + 24,
            ry,
          );
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // Pulsing firelight halo & active volcanic hazard seams
  for (const zone of scenario.terrain.zones ?? []) {
    if (!isZoneActive(zone, state)) continue;
    const pulse = ambientEnabled
      ? 0.88 + Math.sin(state.elapsedSec * 9.5 + zone.x) * 0.12
      : 1;
    if (zone.kind === "firelight") {
      ctx.fillStyle = makeRadialGradient(
        ctx,
        zone.x,
        zone.y,
        8,
        zone.x,
        zone.y,
        zone.rx * pulse,
        [
          [0, "rgba(255, 190, 82, 0.26)"],
          [1, "rgba(255, 160, 56, 0)"],
        ],
      );
      ctx.beginPath();
      ctx.ellipse(zone.x, zone.y, zone.rx, zone.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (zone.kind === "hazard") {
      ctx.save();
      ctx.translate(zone.x, zone.y);
      ctx.strokeStyle = `rgba(255, 118, 38, ${(0.72 * pulse).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      drawLine(ctx, -zone.rx * 0.55, -4, zone.rx * 0.15, 6);
      drawLine(ctx, -zone.rx * 0.2, 8, zone.rx * 0.52, -5);
      ctx.restore();
    }
  }

  // Subterranean firelight rising out of Khazad-dûm's Abyss
  if (weather.chasmGlow) {
    const pulse = ambientEnabled
      ? 0.88 + Math.sin(state.elapsedSec * 5.2) * 0.12
      : 0.94;
    for (const cy of [125, 435]) {
      ctx.fillStyle = makeRadialGradient(
        ctx,
        545,
        cy,
        8,
        545,
        cy,
        130 * pulse,
        [
          [0, "rgba(255, 108, 36, 0.22)"],
          [1, "rgba(180, 40, 18, 0)"],
        ],
      );
      circlePath(ctx, 545, cy, 135);
      ctx.fill();
    }
  }

  // Night watch-fire glow strictly on Weathertop while brazier still burns
  if (
    scenario.setPiece === "weathertop-firelight" &&
    !state.setPieceFlags.brazierSnuffed
  ) {
    const pulse = ambientEnabled
      ? 0.88 + Math.sin(state.elapsedSec * 7.5) * 0.12
      : 0.96;
    ctx.fillStyle = makeRadialGradient(
      ctx,
      scenario.objective.x,
      scenario.objective.y,
      6,
      scenario.objective.x,
      scenario.objective.y,
      118 * pulse,
      [
        [0, "rgba(255, 178, 72, 0.22)"],
        [1, "rgba(255, 160, 64, 0)"],
      ],
    );
    circlePath(ctx, scenario.objective.x, scenario.objective.y, 120);
    ctx.fill();
  }
}

function drawDecals(ctx: CanvasRenderingContext2D, state: BattleState): void {
  for (const decal of state.decals) {
    const age = Math.max(0, state.elapsedSec - decal.createdAtSec);
    const settle = clamp(age / 1.5, 0, 1);
    const alpha = 0.56 - settle * 0.24;

    ctx.save();
    ctx.translate(decal.x, decal.y);
    ctx.globalAlpha = alpha;

    if (decal.kind === "scorch") {
      circlePath(ctx, 0, 0, decal.radius * 0.72);
      ctx.fillStyle = decal.color ?? "rgba(42, 24, 18, 0.65)";
      ctx.fill();
      circlePath(ctx, 0, 0, decal.radius * 0.38);
      ctx.fillStyle = "rgba(20, 12, 10, 0.55)";
      ctx.fill();
      ctx.strokeStyle = "rgba(214, 96, 36, 0.45)";
      ctx.lineWidth = 1.1;
      for (let i = 0; i < 4; i++) {
        const a =
          decal.angle + (i * Math.PI) / 2 + ((decal.seed % 7) - 3) * 0.1;
        drawLine(
          ctx,
          Math.cos(a) * 6,
          Math.sin(a) * 6,
          Math.cos(a) * decal.radius * 0.65,
          Math.sin(a) * decal.radius * 0.65,
        );
      }
    } else if (decal.kind === "crater") {
      ctx.fillStyle = "rgba(74, 52, 34, 0.5)";
      circlePath(ctx, 0, 0, decal.radius * 0.58);
      ctx.fill();
      ctx.strokeStyle = "rgba(46, 30, 18, 0.65)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = "#5c4a38";
      for (let i = 0; i < 5; i++) {
        const a = ((decal.seed + i * 53) % 628) / 100;
        const d = decal.radius * (0.45 + (i % 3) * 0.14);
        circlePath(ctx, Math.cos(a) * d, Math.sin(a) * d, 2.2);
        ctx.fill();
      }
    } else if (decal.kind === "arrows") {
      ctx.strokeStyle = "#3a2414";
      ctx.lineWidth = 1.15;
      for (let i = 0; i < 6; i++) {
        const a = ((decal.seed + i * 97) % 628) / 100;
        const d = (0.18 + (i % 4) * 0.18) * decal.radius;
        const ax = Math.cos(a) * d;
        const ay = Math.sin(a) * d;
        const tilt = -0.9 + ((i % 3) - 1) * 0.28;
        drawLine(ctx, ax, ay, ax + Math.cos(tilt) * 8, ay + Math.sin(tilt) * 8);
      }
    } else if (decal.kind === "fallen-banner") {
      ctx.rotate(decal.angle + 0.55);
      ctx.strokeStyle = "#362214";
      ctx.lineWidth = 1.3;
      drawLine(ctx, -7, 2, 8, -4);
      ctx.fillStyle = decal.faction
        ? FACTION_PALETTE[decal.faction].fill
        : (decal.color ?? "#7a5228");
      ctx.beginPath();
      ctx.moveTo(8, -4);
      ctx.lineTo(1, -11);
      ctx.lineTo(-4, -5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(86, 72, 54, 0.65)";
      ctx.beginPath();
      ctx.ellipse(-6, 4, 3.6, 2.1, 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (decal.kind === "flood-wash") {
      ctx.rotate(decal.angle);
      ctx.fillStyle = "rgba(92, 158, 186, 0.34)";
      ctx.beginPath();
      ctx.ellipse(0, 0, decal.radius, decal.radius * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(230, 248, 255, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, decal.radius * 0.72, -0.8, 0.9);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawDamageCracksAndSmoke(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  ratio: number,
  radius: number,
  ambientEnabled: boolean,
): void {
  if (ratio <= 0 || ratio >= 0.5) return;
  ctx.save();
  ctx.strokeStyle = "#1c120d";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-6, -12);
  ctx.lineTo(-2, -3);
  ctx.lineTo(-7, 5);
  ctx.moveTo(5, -14);
  ctx.lineTo(2, -5);
  ctx.lineTo(7, 4);
  ctx.stroke();

  if (ambientEnabled) {
    for (let i = 0; i < 3; i++) {
      const p = (((state.elapsedSec * 0.45 + i * 0.33) % 1) + 1) % 1;
      const sx = Math.sin(p * 4 + i * 2) * 5 + (i - 1) * 6;
      const sy = -radius * 0.4 - p * 22;
      ctx.globalAlpha = (1 - p) * 0.38;
      ctx.fillStyle = "#3a322e";
      circlePath(ctx, sx, sy, 2.5 + p * 4.5);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawObjectiveStructure(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
  ratio: number,
  ambientEnabled: boolean,
): void {
  const { objective } = scenario;
  const isAssault = objective.mode === "assault";

  if (drawScenarioLandmarkObjective(ctx, state, scenario, ratio)) {
    if (objective.mode !== "survive") {
      drawDamageCracksAndSmoke(
        ctx,
        state,
        ratio,
        objective.radius,
        ambientEnabled,
      );
    }
    return;
  }

  if (objective.mode === "survive") {
    if (scenario.id === "skirmish-weathertop") {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const px = Math.cos(a) * (objective.radius - 6);
        const py = Math.sin(a) * (objective.radius - 6);
        ctx.fillStyle = "rgba(24, 16, 12, 0.28)";
        ctx.fillRect(px - 1, py - 7, 6, 11);
        ctx.fillStyle = "#7c7262";
        ctx.strokeStyle = "#33291f";
        ctx.lineWidth = 1;
        fillStrokeRect(ctx, px - 3, py - 9, 6, 11);
      }
      if (!state.setPieceFlags.brazierSnuffed) {
        const flicker = ambientEnabled
          ? 1 + Math.sin(state.elapsedSec * 14) * 0.2
          : 1;
        ctx.fillStyle = "#e87822";
        ctx.beginPath();
        ctx.moveTo(-6, 3);
        ctx.quadraticCurveTo(0, -12 * flicker, 6, 3);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ffd966";
        circlePath(ctx, 0, 0, 3.2 * flicker);
        ctx.fill();
      }
    } else if (scenario.id === "fall-osgiliath") {
      ctx.fillStyle = "rgba(20, 14, 10, 0.28)";
      ctx.fillRect(-13, -11, 9, 28);
      ctx.fillRect(10, -11, 9, 28);
      ctx.fillStyle = "#918673";
      ctx.strokeStyle = "#332920";
      ctx.lineWidth = 1.3;
      fillStrokeRect(ctx, -16, -14, 9, 28);
      fillStrokeRect(ctx, 7, -14, 9, 28);
      ctx.fillStyle = "#c7ba9e";
      ctx.fillRect(-18, -17, 13, 5);
      ctx.fillRect(5, -17, 13, 5);
    } else {
      ctx.fillStyle = "rgba(22, 16, 10, 0.28)";
      ctx.beginPath();
      ctx.ellipse(2, 5, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#6c533c";
      ctx.beginPath();
      ctx.ellipse(0, 3, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#291a10";
      ctx.lineWidth = 1.4;
      drawLine(ctx, 0, 4, 0, -20);
      ctx.fillStyle = "#1f3e5a";
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(14, -15);
      ctx.lineTo(0, -10);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }

  if (scenario.id === "destruction-isengard") {
    ctx.fillStyle = "rgba(18, 12, 10, 0.38)";
    ctx.beginPath();
    ctx.ellipse(4, 7, 18, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ratio > 0 ? "#1f1c1e" : "#2f2220";
    ctx.strokeStyle = "#9c3e2e";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-11, 14);
    ctx.lineTo(-6, -24);
    ctx.lineTo(-2, -16);
    ctx.lineTo(0, -27);
    ctx.lineTo(2, -16);
    ctx.lineTo(6, -24);
    ctx.lineTo(11, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawDamageCracksAndSmoke(
      ctx,
      state,
      ratio,
      objective.radius,
      ambientEnabled,
    );
    return;
  }

  if (scenario.id === "breaking-fellowship") {
    for (const dy of [-10, 8]) {
      ctx.fillStyle = "#d9cfa8";
      ctx.strokeStyle = "#5b4125";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-14, dy);
      ctx.quadraticCurveTo(0, dy - 7, 15, dy);
      ctx.quadraticCurveTo(0, dy + 6, -14, dy);
      ctx.fill();
      ctx.stroke();
    }
    return;
  }

  const stoneMain = ratio > 0 ? (isAssault ? "#3b2321" : "#c7baa0") : "#281816";
  const stoneShadow = isAssault ? "#261412" : "#87775f";
  const trim = isAssault ? "#d95b43" : "#e4ba59";

  ctx.fillStyle = "rgba(25, 16, 10, 0.34)";
  ctx.beginPath();
  ctx.ellipse(3, 13, 19, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = stoneShadow;
  ctx.strokeStyle = "#2b1d12";
  ctx.lineWidth = 1.2;
  fillStrokeRect(ctx, -13, -10, 26, 22);

  ctx.fillStyle = stoneMain;
  fillStrokeRect(ctx, -16, -18, 9, 30);
  fillStrokeRect(ctx, 7, -18, 9, 30);

  ctx.fillStyle = trim;
  ctx.fillRect(-17, -21, 11, 3);
  ctx.fillRect(6, -21, 11, 3);
  ctx.fillStyle = ratio > 0 ? "#24160f" : "#5e1c14";
  ctx.beginPath();
  ctx.arc(0, 12, 6, Math.PI, 0);
  ctx.fill();

  drawDamageCracksAndSmoke(ctx, state, ratio, objective.radius, ambientEnabled);
}

function drawObjective(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
  ambientEnabled: boolean,
): void {
  const { objective } = scenario;
  const ratio = Math.max(
    0,
    state.objectiveHp / Math.max(1, state.objectiveMaxHp),
  );

  if (scenario.id === "battle-morannon") {
    ctx.save();
    ctx.translate(865, 280);
    drawBlackGateLandmark(ctx, state, ambientEnabled);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(objective.x, objective.y);

  if (objective.mode === "survive") {
    circlePath(ctx, 0, 0, objective.radius);
    ctx.fillStyle = "rgba(182, 134, 39, 0.14)";
    ctx.fill();
    ctx.strokeStyle = "#b68627";
    ctx.lineWidth = 1.8;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    drawObjectiveStructure(ctx, state, scenario, ratio, ambientEnabled);

    ctx.font = '700 9px "Cinzel", Georgia, serif';
    ctx.fillStyle = "#251910";
    ctx.textAlign = "center";
    ctx.fillText(objective.label.toUpperCase(), 0, objective.radius + 13);
    ctx.restore();
    return;
  }

  const isAssault = objective.mode === "assault";
  circlePath(ctx, 0, 0, objective.radius);
  ctx.fillStyle = isAssault
    ? "rgba(143, 36, 29, 0.16)"
    : ratio < 0.45
      ? "rgba(164, 42, 30, 0.16)"
      : "rgba(182, 134, 39, 0.12)";
  ctx.fill();
  ctx.strokeStyle = isAssault || ratio < 0.45 ? "#9c2820" : "#6c5238";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  drawObjectiveStructure(ctx, state, scenario, ratio, ambientEnabled);

  const barW = 58;
  const barH = 5;
  ctx.fillStyle = "rgba(29, 20, 14, 0.85)";
  ctx.fillRect(-barW / 2, -objective.radius - 13, barW, barH);
  ctx.fillStyle = isAssault
    ? "#c6392d"
    : ratio > 0.5
      ? "#5a8c45"
      : ratio > 0.25
        ? "#d49b35"
        : "#b83024";
  ctx.fillRect(
    -barW / 2 + 1,
    -objective.radius - 12,
    Math.max(0, (barW - 2) * ratio),
    barH - 2,
  );

  ctx.font = '700 9px "Cinzel", Georgia, serif';
  ctx.fillStyle = "#251910";
  ctx.textAlign = "center";
  ctx.fillText(objective.label.toUpperCase(), 0, -objective.radius - 19);
  ctx.restore();
}

function drawOrderLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  stroke: string,
  ringRadius?: number,
  waypoint?: Point | null,
): void {
  const hasHop = waypoint && Math.hypot(waypoint.x - x2, waypoint.y - y2) > 4;

  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.7;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  if (hasHop) ctx.lineTo(waypoint.x, waypoint.y);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);

  if (hasHop) {
    ctx.fillStyle = "#f2cf74";
    ctx.strokeStyle = "#251910";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(waypoint.x, waypoint.y - 4);
    ctx.lineTo(waypoint.x + 4, waypoint.y);
    ctx.lineTo(waypoint.x, waypoint.y + 4);
    ctx.lineTo(waypoint.x - 4, waypoint.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  if (ringRadius) {
    ctx.beginPath();
    ctx.arc(x2, y2, ringRadius, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    const prevX = hasHop ? waypoint.x : x1;
    const prevY = hasHop ? waypoint.y : y1;
    const ang = Math.atan2(y2 - prevY, x2 - prevX);
    ctx.beginPath();
    ctx.arc(x2, y2, 4.8, 0, Math.PI * 2);
    ctx.fillStyle = "#e4ba59";
    ctx.fill();
    ctx.strokeStyle = "#251910";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2 + Math.cos(ang) * 7, y2 + Math.sin(ang) * 7);
    ctx.lineTo(x2 + Math.cos(ang + 2.4) * 5, y2 + Math.sin(ang + 2.4) * 5);
    ctx.lineTo(x2 + Math.cos(ang - 2.4) * 5, y2 + Math.sin(ang - 2.4) * 5);
    ctx.closePath();
    ctx.fillStyle = "#f5d782";
    ctx.fill();
  }
  ctx.restore();
}

function drawOrders(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
): void {
  let companyById: Map<string, BattleCompany> | null = null;
  for (const company of state.companies) {
    if (
      company.side !== state.playerSide ||
      company.hp <= 0 ||
      !company.selected
    )
      continue;
    let dest: Point | null = null;
    let stroke = "rgba(228, 186, 89, 0.9)";
    let ringRadius: number | undefined;

    if (company.order.kind === "move") {
      dest = company.order.target;
    } else if (company.order.kind === "attack") {
      companyById ??= new Map(state.companies.map((c) => [c.id, c]));
      const enemy = companyById.get(company.order.targetId);
      if (enemy && enemy.hp > 0) {
        dest = enemy;
        stroke = "rgba(186, 46, 36, 0.9)";
        ringRadius = enemy.radius + 5;
      }
    } else if (company.order.kind === "attack-objective") {
      dest = scenario.objective;
      stroke = "rgba(186, 46, 36, 0.9)";
      ringRadius = scenario.objective.radius + 5;
    } else if (company.order.kind === "attack-structure") {
      const targetStructId = company.order.structureId;
      const struct = state.structures.find((s) => s.id === targetStructId);
      if (struct && !struct.destroyed) {
        dest = struct;
        stroke = "rgba(208, 92, 34, 0.92)";
        ringRadius = struct.radius + 5;
      }
    }

    if (!dest) continue;
    const wp = resolveWaypointAroundBarriers(
      { x: company.x, y: company.y },
      { x: dest.x, y: dest.y },
      company,
      scenario.terrain.barriers,
      state.activeBreaches,
      state.collapsedBridges,
    );
    drawOrderLine(
      ctx,
      company.x,
      company.y,
      dest.x,
      dest.y,
      stroke,
      ringRadius,
      wp,
    );
  }
}

function drawTacticalGuides(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
  interaction: BattleRenderInteraction,
): void {
  if (state.phase !== "playing" || interaction.aimingPower) return;

  for (const company of state.companies) {
    if (company.hp <= 0) continue;
    const stats = ARCHETYPE_STATS[company.archetype];
    const isHovered = interaction.hoveredCompanyId === company.id;
    const showRange =
      stats.isRanged &&
      ((company.side === state.playerSide && company.selected) || isHovered);

    if (showRange) {
      const tMods = getTerrainModifiersAt(company, state, scenario);
      const effectiveRange =
        stats.attackRange * company.rangeScale + tMods.rangeBonus;
      const boosted = tMods.rangeBonus > 0;
      ctx.save();
      circlePath(ctx, company.x, company.y, effectiveRange);
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle =
        company.side !== state.playerSide
          ? "rgba(186, 46, 36, 0.36)"
          : boosted
            ? "rgba(242, 200, 92, 0.62)"
            : "rgba(228, 186, 89, 0.34)";
      ctx.lineWidth = boosted ? 1.5 : 1.15;
      ctx.stroke();
      ctx.setLineDash([]);
      if (boosted && company.side === state.playerSide) {
        ctx.font = '700 7.5px "Cinzel", Georgia, serif';
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(130, 82, 16, 0.88)";
        ctx.fillText(
          `+${tMods.rangeBonus} HIGH GROUND`,
          company.x,
          company.y - effectiveRange - 5,
        );
      }
      ctx.restore();
    }

    if (
      isHovered &&
      company.side !== state.playerSide &&
      !company.traits.includes("siege-engine")
    ) {
      const r = company.radius + 9;
      const back = company.facing + Math.PI;
      ctx.save();
      ctx.translate(company.x, company.y);
      // Side flank vulnerability arcs
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = "rgba(232, 162, 54, 0.65)";
      ctx.beginPath();
      ctx.arc(0, 0, r, back - 1.82, back - 0.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r, back + 0.9, back + 1.82);
      ctx.stroke();
      // Rear flank vulnerability arc
      ctx.strokeStyle = "rgba(218, 56, 40, 0.85)";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, r, back - 0.86, back + 0.86);
      ctx.stroke();

      ctx.font = '700 7px "Cinzel", Georgia, serif';
      ctx.textAlign = "center";
      ctx.fillStyle = "#8a1a12";
      ctx.fillText(
        "REAR 1.4×",
        Math.cos(back) * (r + 14),
        Math.sin(back) * (r + 14) + 3,
      );
      ctx.restore();
    }
  }
}

function resolveEnemyMatchupHint(
  selected: readonly BattleCompany[],
  enemy: BattleCompany,
): { label: string; bg: string; border: string; text: string } | null {
  if (selected.length === 0) return null;
  let bestMult = 1;
  let countered = false;
  let hasBracedCav = false;
  let hasArrowResist = false;
  let hasFireBane = false;
  let hasPierce = false;

  for (const unit of selected) {
    const mult = getArchetypeMultiplier(unit.archetype, enemy.archetype);
    if (mult > bestMult) bestMult = mult;
    if (getArchetypeMultiplier(enemy.archetype, unit.archetype) > 1.15)
      countered = true;
    if (unit.archetype === "cavalry" && enemy.traits.includes("anti-cavalry"))
      hasBracedCav = true;
    if (unit.archetype === "archers" && enemy.traits.includes("siege-engine")) {
      hasArrowResist = true;
    }
    if (
      unit.traits.includes("fire-bane") &&
      enemy.traits.includes("dread-aura")
    ) {
      hasFireBane = true;
    }
    if (unit.traits.includes("armor-pierce") && enemy.archetype === "heavy")
      hasPierce = true;
  }

  if (hasFireBane) {
    return {
      label: "FIRE-BANE 1.35×",
      bg: "#362012",
      border: "#f0a03a",
      text: "#ffe49e",
    };
  }
  if (bestMult > 1.05) {
    return {
      label: `${bestMult.toFixed(2).replace(/0$/, "")}× STRONG`,
      bg: "#1f3a24",
      border: "#7ad668",
      text: "#e4ffdc",
    };
  }
  if (hasPierce) {
    return {
      label: "PIERCE",
      bg: "#263448",
      border: "#8cc2f2",
      text: "#e8f4ff",
    };
  }
  if (hasBracedCav) {
    return {
      label: "BRACED vs CAV",
      bg: "#4a1f1b",
      border: "#eb7058",
      text: "#ffe4dc",
    };
  }
  if (hasArrowResist) {
    return {
      label: "ARROW-RESIST",
      bg: "#4a1f1b",
      border: "#eb7058",
      text: "#ffe4dc",
    };
  }
  if (countered) {
    return {
      label: "COUNTERED",
      bg: "#4a1f1b",
      border: "#eb7058",
      text: "#ffe4dc",
    };
  }
  return null;
}

function drawMatchupBadge(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  interaction: BattleRenderInteraction,
): void {
  if (
    state.phase !== "playing" ||
    interaction.aimingPower ||
    !interaction.hoveredCompanyId
  )
    return;
  const enemy = state.companies.find(
    (c) =>
      c.id === interaction.hoveredCompanyId &&
      c.hp > 0 &&
      c.side !== state.playerSide,
  );
  if (!enemy) return;
  const selected = state.companies.filter(
    (c) => c.side === state.playerSide && c.hp > 0 && c.selected,
  );
  const badge = resolveEnemyMatchupHint(selected, enemy);
  if (!badge) return;

  ctx.save();
  ctx.font = '700 7.5px "Cinzel", Georgia, serif';
  const w = Math.ceil(ctx.measureText(badge.label).width + 12);
  const h = 14;
  const bx = clamp(enemy.x, w * 0.5 + 8, BATTLE_WORLD_WIDTH - w * 0.5 - 8);
  const by = Math.min(BATTLE_WORLD_HEIGHT - 16, enemy.y + enemy.radius + 17);

  ctx.fillStyle = badge.bg;
  ctx.strokeStyle = badge.border;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(bx - w / 2, by - h / 2, w, h, 3);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = badge.text;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(badge.label, bx, by + 0.5);
  ctx.restore();
}

const STANCE_RING_STYLE: Record<
  BattleStance,
  { stroke: string; fill: string }
> = {
  aggressive: { stroke: "#e87846", fill: "rgba(232, 120, 70, 0.16)" },
  defensive: { stroke: "#69b0f2", fill: "rgba(96, 166, 232, 0.16)" },
  battle: { stroke: "#f0c85c", fill: "rgba(228, 186, 89, 0.17)" },
};

function drawContouredSelectionRing(
  ctx: CanvasRenderingContext2D,
  company: BattleCompany,
  playerSide: BattleState["playerSide"],
  hovered: boolean,
): void {
  const padX = company.archetype === "cavalry" ? 13 : 10;
  const padY = company.archetype === "heavy" ? 15 : 11;
  const halfW = (company.radius + padX) * 0.88;
  const halfH = (company.radius + padY) * 0.72;

  ctx.save();
  ctx.rotate(company.facing);
  ctx.beginPath();
  ctx.roundRect(
    -halfW,
    -halfH,
    halfW * 2,
    halfH * 2,
    Math.min(halfW, halfH) * 0.72,
  );

  if (company.selected) {
    const ringStyle = STANCE_RING_STYLE[company.stance];
    ctx.fillStyle = ringStyle.fill;
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 245, 204, 0.55)";
    ctx.lineWidth = 4.2;
    ctx.stroke();
    ctx.strokeStyle = ringStyle.stroke;
    ctx.lineWidth = 2.0;
    ctx.stroke();

    if (company.stance === "defensive") {
      ctx.beginPath();
      ctx.arc(4, 0, halfH * 0.9, -Math.PI * 0.34, Math.PI * 0.34);
      ctx.strokeStyle = "#8cc6ff";
      ctx.lineWidth = 2.6;
      ctx.stroke();
    } else if (company.stance === "aggressive") {
      ctx.beginPath();
      ctx.moveTo(halfW - 2, -5);
      ctx.lineTo(halfW + 5, 0);
      ctx.lineTo(halfW - 2, 5);
      ctx.strokeStyle = "#f4884c";
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
  } else if (hovered) {
    ctx.strokeStyle =
      company.side === playerSide
        ? "rgba(228, 186, 89, 0.72)"
        : company.side === "shadow"
          ? "rgba(186, 46, 36, 0.78)"
          : "rgba(92, 152, 206, 0.82)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawFactionStandard(
  ctx: CanvasRenderingContext2D,
  dir: number,
  elapsedSec: number,
  palette: (typeof FACTION_PALETTE)[BattleFactionTag],
): void {
  const wave = Math.sin(elapsedSec * 7.2) * 2.1;
  ctx.save();
  ctx.strokeStyle = "#3a2515";
  ctx.lineWidth = 1.3;
  drawLine(ctx, -dir * 3, 1, -dir * 3, -22);

  ctx.fillStyle = palette.fill;
  ctx.strokeStyle = palette.trim;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-dir * 3, -21);
  ctx.quadraticCurveTo(-dir * 9, -20 + wave, -dir * 14, -18 + wave);
  ctx.lineTo(-dir * 11, -14 + wave * 0.7);
  ctx.lineTo(-dir * 14, -11 + wave * 0.5);
  ctx.quadraticCurveTo(-dir * 8, -11, -dir * 3, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

interface MiniaturePose {
  strikeP: number;
  recoilP: number;
  isCharging: boolean;
  isBraced: boolean;
}

function drawSoldierMiniature(
  ctx: CanvasRenderingContext2D,
  company: BattleCompany,
  wx: number,
  wy: number,
  dir: number,
  index: number,
  elapsedSec: number,
  isBannerBearer: boolean,
  palette: (typeof FACTION_PALETTE)[BattleFactionTag],
  pose: MiniaturePose,
): void {
  const visual: BattleUnitVisualKind = company.visual;
  const isMoving = company.order.kind !== "hold" || company.chargeDistance > 2;
  const bob =
    Math.sin(elapsedSec * (isMoving ? 10.5 : 3.2) + index * 1.65) *
    (isMoving ? 1.2 : 0.35);
  const scale = company.isHero ? 1.38 : 1.18;
  const motionX = dir * (pose.strikeP * 3.2 - pose.recoilP * 2.0);

  ctx.save();
  ctx.translate(wx + motionX, wy);

  ctx.fillStyle = "rgba(25, 16, 10, 0.24)";
  const shadowRx = GIANT_VISUALS.has(visual)
    ? 9
    : MOUNTED_VISUALS.has(visual)
      ? 7.5
      : 4.5;
  ctx.beginPath();
  ctx.ellipse(0, 2.5, shadowRx, shadowRx * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();

  if (company.isHero) {
    ctx.strokeStyle =
      company.side === "free"
        ? "rgba(242, 193, 78, 0.6)"
        : "rgba(180, 62, 52, 0.65)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(
      0,
      2.2,
      shadowRx + 2.5,
      (shadowRx + 2.5) * 0.48,
      0,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  }

  ctx.translate(0, -bob);
  ctx.scale(scale, scale);

  if (isBannerBearer) {
    drawFactionStandard(ctx, dir, elapsedSec, palette);
  }

  if (visual === "grond") {
    const ramLunge = pose.strikeP * 3.0;
    ctx.translate(dir * ramLunge, 0);
    ctx.fillStyle = "#1d1a1c";
    ctx.strokeStyle = "#7a2c24";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-15, -13, 28, 13, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2b2528";
    ctx.beginPath();
    ctx.moveTo(dir * 11, -13);
    ctx.lineTo(dir * 20, -9);
    ctx.lineTo(dir * 18, -2);
    ctx.lineTo(dir * 10, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ff6828";
    circlePath(ctx, dir * 15, -9, 1.8);
    ctx.fill();
    ctx.fillStyle = "#3a2d24";
    circlePath(ctx, -9, 1, 4);
    ctx.fill();
    circlePath(ctx, 8, 1, 4);
    ctx.fill();
  } else if (visual === "sapper") {
    ctx.fillStyle = palette.fill;
    ctx.strokeStyle = "#2a120e";
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.roundRect(-2.5, -9, 5, 9.5, 1.5);
    ctx.fill();
    ctx.stroke();
    circlePath(ctx, 0, -11, 2.3);
    ctx.fillStyle = "#352624";
    ctx.fill();
    const flare = 3.2 + Math.sin(elapsedSec * 20 + index) * 0.9;
    ctx.fillStyle = "#ff6a22";
    circlePath(ctx, dir * 3, -14, flare);
    ctx.fill();
    ctx.fillStyle = "#ffe57f";
    circlePath(ctx, dir * 3, -14, flare * 0.52);
    ctx.fill();
  } else if (visual === "raft") {
    const stroke = Math.sin(elapsedSec * 6 + index) * 2.2;
    ctx.fillStyle = "#4b3322";
    ctx.strokeStyle = "#1d120a";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(-10, -4, 20, 6, 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#7a5838";
    ctx.lineWidth = 1.0;
    drawLine(ctx, -3, -2, -5 + stroke, 5);
    drawLine(ctx, 3, -2, 1 + stroke, 5);
    ctx.fillStyle = "#1f1514";
    circlePath(ctx, 0, -7, 2.2);
    ctx.fill();
  } else if (visual === "eagle") {
    const flap = Math.sin(elapsedSec * 9.5 + index * 1.1) * 5.2;
    ctx.translate(0, -9 + pose.strikeP * 2.4);
    ctx.rotate(dir * pose.strikeP * 0.22);
    ctx.fillStyle = "#6c4b2c";
    ctx.strokeStyle = "#2b1c10";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.quadraticCurveTo(-8, -7 - flap, -13, -3 - flap * 0.7);
    ctx.quadraticCurveTo(-7, 2, 0, 2);
    ctx.quadraticCurveTo(7, 2, 13, -3 - flap * 0.7);
    ctx.quadraticCurveTo(8, -7 - flap, 0, -1);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#d9b468";
    circlePath(ctx, dir * 2.5, -2.5, 2.4);
    ctx.fill();
  } else if (visual === "mumakil") {
    const stride = Math.sin(elapsedSec * 5.2 + index) * 1.6;
    ctx.translate(dir * pose.strikeP * 3.0, 0);
    // Four pillar elephant legs + dark hide belly
    ctx.fillStyle = "#484546";
    ctx.strokeStyle = "#1c191a";
    ctx.lineWidth = 1.15;
    for (const lx of [-8.5, -4, 4, 8.5]) {
      ctx.fillRect(lx - 1.7, -5, 3.4, 7 + (lx > 0 ? stride : -stride));
      ctx.strokeRect(lx - 1.7, -5, 3.4, 7 + (lx > 0 ? stride : -stride));
    }
    ctx.fillStyle = "#5c575a";
    ctx.beginPath();
    ctx.ellipse(0, -10.5, 13.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Scarlet war-howdah platform on Mûmak back
    ctx.fillStyle = "#7a231c";
    ctx.strokeStyle = "#d99b48";
    fillStrokeRect(ctx, -9.5, -24, 19, 8.5);
    ctx.strokeStyle = "#2b1610";
    drawLine(ctx, -7, -24, -7, -28);
    ctx.fillStyle = "#d44a32";
    ctx.beginPath();
    ctx.moveTo(-7, -28);
    ctx.lineTo(-7 + dir * 7, -26);
    ctx.lineTo(-7, -24);
    ctx.closePath();
    ctx.fill();
    // Raised war-trunk & crimson-banded ivory tusks
    ctx.strokeStyle = "#4e494c";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(dir * 11, -11);
    ctx.quadraticCurveTo(dir * 16.5, -8, dir * 15, -16 - pose.strikeP * 3);
    ctx.stroke();
    ctx.strokeStyle = "#f2ebda";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(dir * 11, -8);
    ctx.quadraticCurveTo(dir * 18, -7, dir * 19, -12.5);
    ctx.stroke();
  } else if (visual === "fell-beast") {
    const wingBeat = Math.sin(elapsedSec * 7.8 + index * 1.3) * 5.8;
    ctx.translate(0, -11 + pose.strikeP * 3.0);
    ctx.rotate(dir * pose.strikeP * 0.2);
    // Sweeping dark leathery wings
    ctx.fillStyle = "#221c22";
    ctx.strokeStyle = "#785a6a";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.quadraticCurveTo(-11, -11 - wingBeat, -18, -4 - wingBeat * 0.8);
    ctx.quadraticCurveTo(-9, 3, 0, 2);
    ctx.quadraticCurveTo(9, 3, 18, -4 - wingBeat * 0.8);
    ctx.quadraticCurveTo(11, -11 - wingBeat, 0, -1);
    ctx.fill();
    ctx.stroke();
    // Serpentine neck & horned beak + iron-crowned rider
    ctx.strokeStyle = "#19151c";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-dir * 3, 0);
    ctx.quadraticCurveTo(dir * 6, -4, dir * 11, -8.5);
    ctx.stroke();
    ctx.fillStyle = "#96362c";
    circlePath(ctx, dir * 11, -8.5, 2.2);
    ctx.fill();
    ctx.fillStyle = "#141118";
    fillStrokeRect(ctx, -2.5, -8.5, 5, 6);
    ctx.fillStyle = "#9aa7b8";
    ctx.fillRect(-1.5, -11.5, 3, 3);
  } else if (visual === "warship") {
    const oarSweep = Math.sin(elapsedSec * 6.5 + index) * 2.5;
    // Twin oars flanking hull
    ctx.strokeStyle = "#8a6842";
    ctx.lineWidth = 1.1;
    for (const ox of [-6, 0, 6]) {
      drawLine(ctx, ox, -2, ox - dir * 3 + oarSweep, 5);
      drawLine(ctx, ox, -2, ox - dir * 3 - oarSweep, -8);
    }
    // Timber hull with bronze swan prow ram
    ctx.fillStyle = "#5c3f26";
    ctx.strokeStyle = "#1e130a";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-dir * 13, -3);
    ctx.quadraticCurveTo(0, -9, dir * 16, -2);
    ctx.quadraticCurveTo(0, 5, -dir * 13, -3);
    ctx.fill();
    ctx.stroke();
    // Billowing Golden-White Númenórean Sail
    ctx.strokeStyle = "#3a2614";
    drawLine(ctx, 0, -2, 0, -21);
    ctx.fillStyle = "#f4ebd6";
    ctx.strokeStyle = "#caa24e";
    ctx.beginPath();
    ctx.moveTo(-6, -19);
    ctx.quadraticCurveTo(dir * 5, -14, -5, -7);
    ctx.lineTo(6, -8);
    ctx.quadraticCurveTo(dir * 9, -14, 6, -19);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Swan crest at stem
    ctx.fillStyle = "#ebe6d8";
    circlePath(ctx, dir * 15, -5, 2.2);
    ctx.fill();
  } else if (visual === "beorn") {
    ctx.rotate(dir * pose.strikeP * 0.2);
    ctx.fillStyle = "#342216";
    ctx.strokeStyle = "#180f09";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, -8.5, 11.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#452e1e";
    circlePath(ctx, dir * 8.5, -12, 4.4);
    ctx.fill();
    ctx.stroke();
    // Slashing clawed forepaw
    ctx.fillStyle = "#2b1c12";
    circlePath(ctx, dir * (11 + pose.strikeP * 4), -6, 3.2);
    ctx.fill();
    ctx.fillStyle = "#f2ead8";
    circlePath(ctx, dir * 11, -11, 1.3);
    ctx.fill();
  } else if (visual === "siege-ladder") {
    ctx.fillStyle = "#2b201e";
    ctx.strokeStyle = "#160f0d";
    ctx.lineWidth = 1.0;
    fillStrokeRect(ctx, -3, -9.5, 6, 10);
    circlePath(ctx, 0, -11.5, 2.2);
    ctx.fill();
    // Carried oak siege ladder tilting upright on assault
    const tipX = dir * (4 + pose.strikeP * 3);
    const tipY = -22 - pose.strikeP * 4;
    ctx.strokeStyle = "#5c3d22";
    ctx.lineWidth = 1.5;
    drawLine(ctx, -2, -3, tipX - 2, tipY);
    drawLine(ctx, 2, -3, tipX + 2, tipY);
    ctx.lineWidth = 1.0;
    for (let k = 1; k <= 4; k++) {
      const f = k / 5;
      drawLine(
        ctx,
        -2 + tipX * f,
        -3 + (tipY + 3) * f,
        2 + tipX * f,
        -3 + (tipY + 3) * f,
      );
    }
  } else if (visual === "oathbreakers") {
    const shimmer = 0.68 + Math.sin(elapsedSec * 5 + index) * 0.14;
    ctx.save();
    ctx.globalAlpha *= shimmer;
    ctx.fillStyle = "#2d755e";
    ctx.strokeStyle = "#8af5cb";
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.lineTo(-3, -12);
    ctx.lineTo(3, -12);
    ctx.lineTo(4, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#a8ffe0";
    circlePath(ctx, 0, -14.2, 2.4);
    ctx.fill();
    ctx.strokeStyle = "#8ff5cf";
    drawLine(ctx, dir * 2, -4, dir * (5 + pose.strikeP * 3), -16);
    ctx.restore();
  } else if (visual === "escort-hobbits") {
    ctx.fillStyle = "#2f5732";
    ctx.strokeStyle = "#172d18";
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.roundRect(-3, -8.5, 6, 8.8, 1.8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#8c613e";
    circlePath(ctx, 0, -10.5, 2.2);
    ctx.fill();
    ctx.stroke();
    if (index === 0) {
      // Frodo's Sting glinting pale Elven blue
      ctx.strokeStyle = "#8ce4ff";
      ctx.lineWidth = 1.3;
      drawLine(ctx, dir * 2, -5.5, dir * 7.5, -10.5);
    }
  } else if (
    visual === "ent" ||
    visual === "ent-hurler" ||
    visual === "huorn"
  ) {
    const h = visual === "huorn" ? 16 : 21;
    ctx.rotate(dir * pose.strikeP * 0.14);
    ctx.fillStyle = visual === "huorn" ? "#3b2c1e" : "#5a422b";
    ctx.strokeStyle = "#22170e";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.lineTo(-2.8, -h + 4);
    ctx.lineTo(2.8, -h + 4);
    ctx.lineTo(4, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = visual === "huorn" ? "#264724" : "#446e36";
    ctx.beginPath();
    ctx.arc(0, -h + 3, 6.8, 0, Math.PI * 2);
    ctx.arc(-4.5, -h + 5, 4.2, 0, Math.PI * 2);
    ctx.arc(4.5, -h + 5, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (visual !== "huorn") {
      ctx.fillStyle = "#f2b844";
      ctx.fillRect(dir * 0.5 - 1.5, -h + 6, 1.4, 1.4);
      ctx.fillRect(dir * 0.5 + 1, -h + 6, 1.4, 1.4);
    }
    if (visual === "ent-hurler" && pose.strikeP < 0.45) {
      ctx.fillStyle = "#8c877c";
      ctx.strokeStyle = "#33302b";
      circlePath(ctx, dir * 4.5, -h + 1 - pose.strikeP * 5, 3.6);
      ctx.fill();
      ctx.stroke();
    }
  } else if (visual === "troll") {
    ctx.fillStyle = "#5c5752";
    ctx.strokeStyle = "#1c1715";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, -7, 6.8, 8.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2d2626";
    fillStrokeRect(ctx, -5.5, -11, 11, 6.5);
    ctx.fillStyle = "#6d665f";
    circlePath(ctx, dir * 1, -15, 3.4);
    ctx.fill();
    ctx.stroke();
    // Animated war-hammer heave
    ctx.save();
    ctx.translate(dir * 4, -5);
    ctx.rotate(dir * pose.strikeP * 0.72);
    ctx.strokeStyle = "#241913";
    ctx.lineWidth = 1.6;
    drawLine(ctx, 0, 0, dir * 4, -12);
    ctx.fillStyle = "#363336";
    ctx.fillRect(dir * 4 - 3.2, -15, 6.4, 4);
    ctx.restore();
  } else if (visual === "balrog") {
    const wingBeat = Math.sin(elapsedSec * 6.5 + index) * 2.2;
    ctx.fillStyle = "rgba(32, 16, 16, 0.9)";
    ctx.strokeStyle = "#e85d22";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(-9, -21 - wingBeat, -15, -14 - wingBeat);
    ctx.quadraticCurveTo(-9, -6, 0, -6);
    ctx.quadraticCurveTo(9, -6, 15, -14 - wingBeat);
    ctx.quadraticCurveTo(9, -21 - wingBeat, 0, -10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1b1414";
    ctx.strokeStyle = "#d95b26";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(0, -8, 6.2, 8.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ff7828";
    ctx.beginPath();
    ctx.moveTo(-4, -15);
    ctx.quadraticCurveTo(0, -24 - wingBeat * 0.5, 4, -15);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#221614";
    circlePath(ctx, dir * 0.8, -16.5, 3.1);
    ctx.fill();
    ctx.strokeStyle = "#3c2824";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-2.5, -18.5);
    ctx.quadraticCurveTo(-5.5, -22, -3.5, -24.5);
    ctx.moveTo(2.5, -18.5);
    ctx.quadraticCurveTo(5.5, -22, 3.5, -24.5);
    ctx.stroke();

    ctx.fillStyle = "#ffd65a";
    ctx.fillRect(dir * 0.8 - 1.5, -17.3, 1.3, 1.3);
    ctx.fillRect(dir * 0.8 + 0.8, -17.3, 1.3, 1.3);

    // Animated white-fire sword swing
    ctx.save();
    ctx.translate(dir * 4, -8);
    ctx.rotate(dir * pose.strikeP * 0.85);
    ctx.strokeStyle = "#ff9a38";
    ctx.lineWidth = 2.0;
    drawLine(ctx, 0, 0, dir * 7, -10);
    ctx.strokeStyle = "#fff1a8";
    ctx.lineWidth = 0.9;
    drawLine(ctx, dir * 0.5, -0.5, dir * 6.6, -9.5);
    ctx.restore();

    // Lash fire-whip forward on strike
    ctx.strokeStyle = "#ff6a22";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-dir * 4.5, -7);
    if (pose.strikeP > 0.25) {
      ctx.quadraticCurveTo(0, -14, dir * (9 + pose.strikeP * 7), -9);
    } else {
      ctx.quadraticCurveTo(-dir * 10, -2 + wingBeat, -dir * 12.5, -11);
    }
    ctx.stroke();
  } else if (MOUNTED_VISUALS.has(visual)) {
    const mountColor =
      visual === "gandalf-mounted"
        ? "#f0eee8"
        : visual === "nazgul-mounted"
          ? "#201e22"
          : visual === "warg-rider"
            ? "#6e655c"
            : visual === "dwarf-cavalry"
              ? "#7a6957"
              : "#7a4d2c";
    const gallop = isMoving ? Math.sin(elapsedSec * 12 + index) * 1.8 : 0;

    if (pose.isCharging) {
      ctx.rotate(dir * 0.08);
    }

    ctx.strokeStyle = "#26180f";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-4, -1);
    ctx.lineTo(-5.5 - gallop, 2.2);
    ctx.moveTo(4, -1);
    ctx.lineTo(5.5 + gallop, 2.2);
    ctx.stroke();

    ctx.fillStyle = mountColor;
    ctx.strokeStyle = visual === "nazgul-mounted" ? "#6c6474" : "#24170e";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, -3.5, 6.6, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(dir * 3.5, -5);
    ctx.lineTo(dir * 7.2, -9.2);
    ctx.lineTo(dir * 9.5, -7.2);
    ctx.lineTo(dir * 5.2, -2.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = visual === "gandalf-mounted" ? "#faf7ee" : palette.fill;
    ctx.strokeStyle = palette.stroke;
    ctx.beginPath();
    ctx.roundRect(-2.6, -11.5, 5.2, 6.8, 1.8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle =
      visual === "gandalf-mounted"
        ? "#d9d4c8"
        : visual === "nazgul-mounted"
          ? "#18161a"
          : palette.trim;
    circlePath(ctx, 0, -13.2, 2.3);
    ctx.fill();
    ctx.stroke();

    if (visual === "gandalf-mounted") {
      ctx.save();
      ctx.translate(dir * 3, -6);
      ctx.rotate(dir * pose.strikeP * 0.45);
      ctx.strokeStyle = "#e8d6b3";
      ctx.lineWidth = 1.4;
      drawLine(ctx, 0, 0, dir * 2, -14);
      ctx.fillStyle = "#fff6cc";
      circlePath(ctx, dir * 2, -14.5, 2.6);
      ctx.fill();
      ctx.restore();
    } else if (visual !== "warg-rider") {
      ctx.strokeStyle = visual === "nazgul-mounted" ? "#9cb0bd" : "#d9cbb3";
      ctx.lineWidth = 1.2;
      if (pose.isCharging) {
        // Couched horizontal charge lance
        drawLine(ctx, -dir * 2, -6.5, dir * 13, -7.5);
      } else {
        ctx.save();
        ctx.translate(-dir * 2, -8);
        ctx.rotate(dir * pose.strikeP * 0.55);
        drawLine(ctx, 0, 0, dir * 11, -6.5);
        ctx.restore();
      }
    }
  } else {
    const isShort = SHORT_VISUALS.has(visual);
    const bodyH = isShort ? 6.5 : TALL_VISUALS.has(visual) ? 10 : 8.2;
    const bodyW =
      visual === "dwarf-infantry" || visual === "dwarf-heavy" ? 6.4 : 4.8;

    if (visual === "hero-ranger") {
      ctx.fillStyle = "#2b4230";
      ctx.strokeStyle = "#16241a";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-dir * 3.8, -bodyH + 1);
      ctx.lineTo(-dir * 5.2, 0.5);
      ctx.lineTo(dir * 2.2, 0.5);
      ctx.lineTo(dir * 2.8, -bodyH + 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle =
      visual === "witch-king"
        ? "#1d1b22"
        : visual === "gandalf-foot"
          ? "#636a73"
          : palette.fill;
    ctx.strokeStyle =
      visual === "witch-king"
        ? "#7a8c9e"
        : visual === "gandalf-foot"
          ? "#2d333b"
          : palette.stroke;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.roundRect(-bodyW / 2, -bodyH, bodyW, bodyH + 1, 1.6);
    ctx.fill();
    ctx.stroke();

    const headY = -bodyH - 2.1;
    if (visual === "witch-king") {
      ctx.fillStyle = "#141218";
      circlePath(ctx, 0, headY, 2.6);
      ctx.fill();
      ctx.strokeStyle = "#8a9baa";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-2.5, headY - 1.5);
      ctx.lineTo(-2.8, headY - 5.2);
      ctx.lineTo(0, headY - 3);
      ctx.lineTo(0, headY - 6);
      ctx.lineTo(2.8, headY - 5.2);
      ctx.lineTo(2.5, headY - 1.5);
      ctx.stroke();
    } else if (visual === "gandalf-foot") {
      ctx.fillStyle = "#e6e1d6";
      circlePath(ctx, 0, headY, 2.4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#535a64";
      ctx.strokeStyle = "#262b32";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-4.4, headY - 0.8);
      ctx.lineTo(4.4, headY - 0.8);
      ctx.lineTo(1.6, headY - 2.1);
      ctx.lineTo(-0.4, headY - 6.8);
      ctx.lineTo(-1.8, headY - 2.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle =
        visual === "nazgul-foot"
          ? "#18161a"
          : visual === "hobbit-watch"
            ? "#8c613e"
            : visual === "hero-ranger"
              ? "#344e3a"
              : palette.trim;
      circlePath(ctx, 0, headY, isShort ? 2.0 : 2.3);
      ctx.fill();
      ctx.stroke();
      if (visual === "gondor-infantry" || visual === "gondor-archer") {
        ctx.strokeStyle = "#e6eef6";
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(-1.2, headY - 1.5);
        ctx.lineTo(-2.2, headY - 4.2);
        ctx.moveTo(1.2, headY - 1.5);
        ctx.lineTo(2.2, headY - 4.2);
        ctx.stroke();
      } else if (visual === "elf-infantry") {
        ctx.strokeStyle = "#e8c870";
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(0, headY - 1.6);
        ctx.lineTo(-dir * 0.6, headY - 5.2);
        ctx.stroke();
      }
    }

    if (SHIELD_VISUALS.has(visual)) {
      ctx.fillStyle =
        visual === "gondor-infantry"
          ? "#1c2836"
          : visual === "elf-infantry"
            ? "#1e4d66"
            : visual === "orc-infantry" || visual === "uruk-pike"
              ? "#2d1d1c"
              : palette.trim;
      ctx.strokeStyle = palette.stroke;
      ctx.lineWidth = 0.85;
      const sx = pose.isBraced ? dir * 4.1 : dir * 3.1;
      const sh = pose.isBraced ? 3.8 : 3.3;
      ctx.beginPath();
      ctx.ellipse(sx, -bodyH * 0.52, 1.9, sh, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (BOW_VISUALS.has(visual)) {
      ctx.strokeStyle = visual === "elf-archer" ? "#e5c368" : "#6c4824";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(
        dir * 2.5,
        -bodyH * 0.65,
        4.6,
        dir > 0 ? -1.1 : Math.PI - 1.1,
        dir > 0 ? 1.1 : Math.PI + 1.1,
      );
      ctx.stroke();
      if (pose.strikeP > 0.25) {
        const pull = (1 - pose.strikeP) * 2.5;
        ctx.strokeStyle = "rgba(245, 232, 198, 0.85)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(dir * 4.5, -bodyH * 0.65 - 3.8);
        ctx.lineTo(dir * (2.5 - pull), -bodyH * 0.65);
        ctx.lineTo(dir * 4.5, -bodyH * 0.65 + 3.8);
        ctx.stroke();
      }
    } else if (visual === "uruk-crossbow") {
      ctx.strokeStyle = "#3b3c42";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(dir * 1, -bodyH * 0.65);
      ctx.lineTo(dir * (6 + pose.strikeP * 1.4), -bodyH * 0.65);
      ctx.moveTo(dir * 5.2, -bodyH * 0.65 - 3);
      ctx.lineTo(dir * 5.2, -bodyH * 0.65 + 3);
      ctx.stroke();
    } else if (visual === "firebrand") {
      ctx.save();
      ctx.translate(dir * 2, -bodyH * 0.45);
      ctx.rotate(dir * pose.strikeP * 0.72);
      ctx.strokeStyle = "#4d3119";
      ctx.lineWidth = 1.2;
      drawLine(ctx, 0, 0, dir * 2.5, -bodyH * 0.55 - 4.5);
      const flame = 2.2 + Math.sin(elapsedSec * 16 + index) * 0.7;
      ctx.fillStyle = "#ff8528";
      circlePath(ctx, dir * 2.5, -bodyH * 0.55 - 5.5, flame);
      ctx.fill();
      ctx.fillStyle = "#ffe57f";
      circlePath(ctx, dir * 2.5, -bodyH * 0.55 - 5.5, flame * 0.52);
      ctx.fill();
      ctx.restore();
    } else if (PIKE_VISUALS.has(visual)) {
      const pikeLen = visual === "uruk-pike" ? 19 : 14;
      const thrust = pose.strikeP * 5.5;
      ctx.strokeStyle = "#4d3822";
      ctx.lineWidth = 1.1;
      drawLine(
        ctx,
        -dir * 1.5,
        -2,
        dir * (4.5 + thrust),
        -pikeLen + pose.strikeP * 4.5,
      );
      ctx.fillStyle = "#d5dfe6";
      circlePath(ctx, dir * (4.5 + thrust), -pikeLen + pose.strikeP * 4.5, 1.2);
      ctx.fill();
    } else if (visual === "gandalf-foot") {
      ctx.strokeStyle = "#cbb896";
      ctx.lineWidth = 1.3;
      drawLine(ctx, -dir * 2.4, -2, -dir * 3.8, -bodyH - 6.5);
      ctx.fillStyle = "#fff6cc";
      circlePath(ctx, -dir * 3.8, -bodyH - 7, 2.2);
      ctx.fill();
      ctx.save();
      ctx.translate(dir * 2.2, -bodyH * 0.55);
      ctx.rotate(dir * pose.strikeP * 0.85);
      ctx.strokeStyle = "#e6f0f8";
      ctx.lineWidth = 1.4;
      drawLine(ctx, 0, 0, dir * 4.6, -bodyH * 0.45 - 4);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(dir * 2.2, -bodyH * 0.55);
      ctx.rotate(dir * pose.strikeP * 0.85);
      ctx.strokeStyle = visual === "witch-king" ? "#7a8c9e" : "#cad4dc";
      ctx.lineWidth = 1.3;
      drawLine(ctx, 0, 0, dir * 4, -bodyH * 0.45 - 3.5);
      ctx.restore();
    }
  }

  if (pose.recoilP > 0.1) {
    ctx.strokeStyle = "rgba(255, 224, 130, 0.92)";
    ctx.lineWidth = 1.35;
    drawLine(ctx, -dir * 4, -9, -dir * 8, -12);
    drawLine(ctx, -dir * 4, -5, -dir * 8.5, -5);
  }

  ctx.restore();
}

function drawCompanyPresenceTrail(
  ctx: CanvasRenderingContext2D,
  company: BattleCompany,
  elapsedSec: number,
): void {
  const cos = Math.cos(company.facing);
  const sin = Math.sin(company.facing);
  if (company.visual === "balrog" || company.visual === "firebrand") {
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const p = (((elapsedSec * 1.4 + i * 0.33) % 1) + 1) % 1;
      const ex = (i - 1) * 7 + Math.sin(elapsedSec * 5 + i) * 3;
      const ey = -4 - p * 22;
      ctx.globalAlpha = 1 - p;
      ctx.fillStyle = i % 2 === 0 ? "#ff9234" : "#ffd666";
      circlePath(ctx, ex, ey, 1.7);
      ctx.fill();
    }
    ctx.restore();
  } else if (
    company.visual === "nazgul-foot" ||
    company.visual === "nazgul-mounted" ||
    company.visual === "witch-king" ||
    company.unitProfileId === "sauron-mordor"
  ) {
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const p = (((elapsedSec * 0.9 + i * 0.33) % 1) + 1) % 1;
      const d = 10 + p * 18;
      ctx.globalAlpha = (1 - p) * 0.38;
      ctx.fillStyle = "#1f1218";
      circlePath(ctx, -cos * d + (i - 1) * 4, -sin * d - 4, 3.2 - p * 1.4);
      ctx.fill();
    }
    ctx.restore();
  } else if (company.visual === "raft") {
    ctx.save();
    ctx.strokeStyle = "rgba(222, 244, 248, 0.55)";
    ctx.lineWidth = 1.3;
    const wave = (elapsedSec * 14) % 8;
    drawLine(
      ctx,
      -cos * 10,
      -sin * 10,
      -cos * (22 + wave) - sin * 7,
      -sin * (22 + wave) + cos * 7,
    );
    drawLine(
      ctx,
      -cos * 10,
      -sin * 10,
      -cos * (22 + wave) + sin * 7,
      -sin * (22 + wave) - cos * 7,
    );
    ctx.restore();
  }
}

function drawCompany(
  ctx: CanvasRenderingContext2D,
  company: BattleCompany,
  state: BattleState,
  scenario: BattleScenario,
  hovered: boolean,
  ambientEnabled: boolean,
): void {
  const palette = FACTION_PALETTE[company.faction];
  const hpRatio = Math.max(0, company.hp / company.maxHp);
  const isPlayerUnit = company.side === state.playerSide;
  const hornActive =
    getSideAbilityActive(state, company.side, "surge") ||
    getSideAbilityActive(state, company.side, "frenzy") ||
    getSideAbilityActive(state, company.side, "fire-aura");
  const shieldActive = getSideAbilityActive(state, company.side, "fortify");
  const isBraced =
    (isPlayerUnit && company.stance === "defensive") || shieldActive;
  const isCharging =
    company.archetype === "cavalry" && company.chargeDistance >= 80;
  const strikeP =
    company.attackLungeTimer > 0
      ? Math.sin(clamp(company.attackLungeTimer / 0.22, 0, 1) * Math.PI)
      : 0;
  const recoilP =
    company.hitFlashTimer > 0 ? clamp(company.hitFlashTimer / 0.16, 0, 1) : 0;
  const tMods = getTerrainModifiersAt(company, state, scenario);
  // Smooth visual march-in from outside the arena bleed when reinforcements arrive
  let drawX = company.x;
  let drawY = company.y;
  if (
    company.spawnAnimSec &&
    company.spawnAnimSec > 0 &&
    company.spawnOriginX !== undefined &&
    company.spawnOriginY !== undefined
  ) {
    const p = clamp(company.spawnAnimSec / 1.45, 0, 1);
    const ease = p * p;
    drawX = company.x + (company.spawnOriginX - company.x) * ease;
    drawY = company.y + (company.spawnOriginY - company.y) * ease;
  }

  ctx.save();
  ctx.translate(drawX, drawY);

  ctx.beginPath();
  ctx.ellipse(
    0,
    3,
    company.radius + 2,
    company.radius * 0.72,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fillStyle = "rgba(37, 25, 16, 0.12)";
  ctx.fill();

  if (company.isHero) {
    ctx.save();
    ctx.setLineDash([4, 4]);
    circlePath(
      ctx,
      0,
      0,
      company.selected || hovered ? 128 : company.radius + 14,
    );
    ctx.strokeStyle =
      company.side === "free"
        ? "rgba(228, 186, 89, 0.28)"
        : "rgba(196, 52, 41, 0.28)";
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();
  }

  // Status effects under & around formation
  if (company.dreadTimerSec > 0) {
    circlePath(ctx, 0, 0, company.radius + 6);
    ctx.fillStyle = "rgba(104, 38, 128, 0.16)";
    ctx.fill();
    ctx.strokeStyle = "rgba(148, 56, 178, 0.65)";
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }
  if (company.slowTimerSec > 0 || tMods.inMire) {
    ctx.strokeStyle = "rgba(86, 108, 98, 0.68)";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, 3, company.radius + 1, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  if (hornActive) {
    circlePath(ctx, 0, 0, company.radius + 8);
    ctx.strokeStyle =
      state.playerSide === "shadow"
        ? "rgba(235, 110, 56, 0.82)"
        : "rgba(228, 186, 89, 0.78)";
    ctx.lineWidth = 1.9;
    ctx.stroke();
  }
  if (shieldActive) {
    circlePath(ctx, 0, 0, company.radius + 5);
    ctx.strokeStyle =
      state.playerSide === "shadow"
        ? "rgba(162, 174, 190, 0.85)"
        : "rgba(74, 134, 184, 0.88)";
    ctx.lineWidth = 2.1;
    ctx.stroke();
  }
  if (company.blindedTimerSec > 0) {
    circlePath(ctx, 0, 0, company.radius + 4);
    ctx.strokeStyle = "rgba(255, 240, 164, 0.85)";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    for (let k = 0; k < 3; k++) {
      const a = state.elapsedSec * 3.5 + (k * Math.PI * 2) / 3;
      const sx = Math.cos(a) * (company.radius + 5);
      const sy = Math.sin(a) * (company.radius * 0.75) - 6;
      ctx.fillStyle = "#fff3a6";
      circlePath(ctx, sx, sy, 1.9);
      ctx.fill();
    }
  }

  // Cavalry charge momentum wind-streaks
  if (isCharging) {
    const cos = Math.cos(company.facing);
    const sin = Math.sin(company.facing);
    ctx.save();
    ctx.strokeStyle = "rgba(240, 212, 146, 0.62)";
    ctx.lineWidth = 1.5;
    for (const off of [-8, 0, 8]) {
      const ox = -sin * off;
      const oy = cos * off;
      drawLine(ctx, ox - cos * 14, oy - sin * 14, ox - cos * 28, oy - sin * 28);
    }
    ctx.restore();
  }

  // Front shield-wall steel brace arc
  if (isBraced) {
    ctx.save();
    ctx.strokeStyle = "rgba(180, 216, 248, 0.75)";
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(
      0,
      0,
      company.radius + 3,
      company.facing - 0.75,
      company.facing + 0.75,
    );
    ctx.stroke();
    ctx.restore();
  }

  if (ambientEnabled && state.phase !== "briefing") {
    drawCompanyPresenceTrail(ctx, company, state.elapsedSec);
  }

  if (company.selected || hovered) {
    drawContouredSelectionRing(ctx, company, state.playerSide, hovered);
  }

  if (
    company.isHero &&
    company.heroSkillId &&
    company.side === state.playerSide &&
    company.heroSkillCooldownSec <= 0 &&
    ambientEnabled
  ) {
    const pulse = 0.52 + 0.3 * Math.sin(state.elapsedSec * 4.5);
    ctx.save();
    ctx.strokeStyle =
      company.side === "free"
        ? `rgba(255, 224, 128, ${pulse.toFixed(2)})`
        : `rgba(255, 118, 86, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.ellipse(
      0,
      4,
      company.radius * 0.96,
      company.radius * 0.48,
      0,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
    ctx.restore();
  }

  const cos = Math.cos(company.facing);
  const sin = Math.sin(company.facing);
  const dir = cos >= -0.05 ? 1 : -1;
  const visibleCount = Math.min(
    company.soldiers,
    company.soldierOffsets.length,
  );
  // Dynamic stance & charge formation morphing (shield-wall line, cavalry wedge, loose archer arc)
  const projected = Array.from({ length: visibleCount }, (_, i) => {
    const base = company.soldierOffsets[i]!;
    let fx = base.x;
    let fy = base.y;
    if (isCharging && company.archetype === "cavalry") {
      // Sharp lance wedge spearhead pointing forward
      const row = Math.floor(i / 2);
      const side = i === 0 ? 0 : i % 2 === 1 ? -1 : 1;
      fx = 12 - row * 10;
      fy = side * (row * 7 + (i === 0 ? 0 : 4));
    } else if (isBraced && company.archetype === "infantry") {
      // Interlocked tight front shield-wall line
      const half = (visibleCount - 1) * 0.5;
      fx = i % 2 === 0 ? 6.5 : -2.5;
      fy = (i - half) * 4.4;
    } else if (company.archetype === "archers" && visibleCount >= 4) {
      // Crescent skirmish line for clear arrow arcs
      const half = (visibleCount - 1) * 0.5;
      const spread = (i - half) / Math.max(1, half);
      fx = base.x - Math.abs(spread) * 4.5;
      fy = spread * Math.min(20, visibleCount * 2.5);
    }
    return {
      i,
      wx: fx * cos - fy * sin,
      wy: fx * sin + fy * cos,
    };
  }).sort((a, b) => a.wy - b.wy);

  const hasStandard =
    visibleCount >= 2 && !NO_STANDARD_VISUALS.has(company.visual);
  const pose: MiniaturePose = { strikeP, recoilP, isCharging, isBraced };

  for (const s of projected) {
    drawSoldierMiniature(
      ctx,
      company,
      s.wx,
      s.wy,
      dir,
      s.i,
      state.elapsedSec,
      hasStandard && s.i === 0,
      palette,
      pose,
    );
  }

  // Subtle draggable ring under friendly units during Deploy phase
  if (state.phase === "deploy" && isPlayerUnit) {
    ctx.save();
    ctx.strokeStyle =
      state.playerSide === "free"
        ? "rgba(255, 224, 128, 0.85)"
        : "rgba(242, 118, 96, 0.85)";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    circlePath(ctx, 0, 0, company.radius + 7);
    ctx.stroke();
    ctx.restore();
  }

  // Sleek heraldic crest & segmented HP bar by default; full nameplate expands on select/hover
  const showExpandedLabel =
    company.selected ||
    hovered ||
    company.isHero ||
    company.isBoss ||
    state.phase === "deploy";
  const badgeY = -company.radius - 18;

  if (!showExpandedLabel) {
    const miniW = 36;
    const miniH = 4.5;
    // Compact heraldic shield pip beside mini HP bar
    ctx.fillStyle = palette.fill;
    ctx.strokeStyle = palette.trim;
    ctx.lineWidth = 1;
    circlePath(ctx, -miniW * 0.5 - 6, badgeY + 1.5, 5.5);
    ctx.fill();
    ctx.stroke();
    drawArchetypeGlyph(
      ctx,
      company.archetype,
      -miniW * 0.5 - 6,
      badgeY + 1.5,
      palette.trim,
    );

    ctx.fillStyle = "rgba(24, 15, 9, 0.86)";
    ctx.fillRect(-miniW * 0.5, badgeY - 0.5, miniW, miniH);
    ctx.fillStyle =
      company.side === "free"
        ? hpRatio > 0.4
          ? "#5d9244"
          : "#d6942a"
        : "#c6392d";
    ctx.fillRect(
      -miniW * 0.5 + 0.5,
      badgeY + 0.25,
      Math.max(0, (miniW - 1) * hpRatio),
      miniH - 1.5,
    );
    // Subtle status dot
    if (company.inspiredTimerSec > 0 || company.dreadTimerSec > 0) {
      ctx.fillStyle = company.inspiredTimerSec > 0 ? "#f2c84b" : "#b8322a";
      circlePath(ctx, miniW * 0.5 + 5, badgeY + 1.5, 2.5);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  ctx.font = '700 8.5px "Cinzel", Georgia, serif';
  const measuredW = measureCachedLabelWidth(ctx, company.shortName);
  const stanceTagWidth = isPlayerUnit && company.stance !== "battle" ? 9 : 0;
  const badgeW = Math.max(58, Math.ceil(measuredW + 24 + stanceTagWidth));
  const badgeH = 15;

  ctx.fillStyle = palette.bannerBg;
  ctx.strokeStyle = company.selected
    ? "#e4ba59"
    : company.isHero || company.isBoss
      ? "#d4a644"
      : palette.bannerBorder;
  ctx.lineWidth = company.selected ? 1.7 : company.isHero ? 1.4 : 1.1;
  ctx.beginPath();
  ctx.roundRect(-badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH, 3);
  ctx.fill();
  ctx.stroke();

  if (company.isHero || company.isBoss) {
    // Small heraldic crown chevron above heroes/bosses
    ctx.fillStyle = company.side === "free" ? "#f0c85c" : "#e05b42";
    ctx.beginPath();
    ctx.moveTo(-5, badgeY - badgeH / 2 - 1);
    ctx.lineTo(-3, badgeY - badgeH / 2 - 5);
    ctx.lineTo(0, badgeY - badgeH / 2 - 2.5);
    ctx.lineTo(3, badgeY - badgeH / 2 - 5);
    ctx.lineTo(5, badgeY - badgeH / 2 - 1);
    ctx.closePath();
    ctx.fill();
  }

  drawArchetypeGlyph(
    ctx,
    company.archetype,
    -badgeW / 2 + 8,
    badgeY,
    palette.bannerText,
  );

  ctx.fillStyle = palette.bannerText;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(company.shortName, -badgeW / 2 + 16, badgeY + 0.5);

  if (isPlayerUnit && company.stance !== "battle") {
    ctx.fillStyle = company.stance === "aggressive" ? "#b83b22" : "#285d8f";
    circlePath(ctx, badgeW / 2 - 6, badgeY, 2.7);
    ctx.fill();
  }

  if (company.inspiredTimerSec > 0) {
    ctx.fillStyle = "#f2c84b";
    circlePath(ctx, -badgeW / 2 - 5, badgeY, 2.6);
    ctx.fill();
  } else if (company.dreadTimerSec > 0) {
    ctx.fillStyle = "#b8322a";
    circlePath(ctx, -badgeW / 2 - 5, badgeY, 2.6);
    ctx.fill();
  }

  const hpY = badgeY + badgeH / 2 + 2;
  ctx.fillStyle = "rgba(29, 20, 14, 0.85)";
  ctx.fillRect(-badgeW / 2, hpY, badgeW, 3.5);
  ctx.fillStyle =
    company.side === "free"
      ? hpRatio > 0.4
        ? "#5d9244"
        : "#d6942a"
      : "#c6392d";
  ctx.fillRect(
    -badgeW / 2 + 0.5,
    hpY + 0.5,
    Math.max(0, (badgeW - 1) * hpRatio),
    2.5,
  );

  const terrainTag = tMods.inHighGround
    ? "▲ HIGH"
    : tMods.inCover
      ? "♣ COVER"
      : tMods.inMire
        ? "▼ MIRE"
        : tMods.inFirelight
          ? "✦ FIRE"
          : null;
  if (terrainTag && (company.selected || hovered)) {
    ctx.font = '700 6.8px "Cinzel", Georgia, serif';
    ctx.textAlign = "center";
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = "rgba(246, 236, 210, 0.78)";
    ctx.strokeText(terrainTag, 0, hpY + 10);
    ctx.fillStyle = tMods.inMire
      ? "#2c4648"
      : tMods.inCover
        ? "#224620"
        : "#6e460c";
    ctx.fillText(terrainTag, 0, hpY + 10);
  }
  ctx.restore();
}

function drawProjectiles(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
): void {
  for (const proj of state.projectiles) {
    const t = clamp(proj.progress, 0, 1);
    const prevT = Math.max(0, t - 0.08);
    const style = proj.style ?? "arrow";
    const arc =
      style === "boulder"
        ? 48
        : style === "bolt"
          ? 16
          : proj.targetId === "__fx__"
            ? 44
            : 26;
    const x = proj.startX + (proj.targetX - proj.startX) * t;
    const y =
      proj.startY +
      (proj.targetY - proj.startY) * t -
      Math.sin(t * Math.PI) * arc;
    const px = proj.startX + (proj.targetX - proj.startX) * prevT;
    const py =
      proj.startY +
      (proj.targetY - proj.startY) * prevT -
      Math.sin(prevT * Math.PI) * arc;

    ctx.save();
    if (style === "boulder") {
      // Ground shadow under lobbed stone
      const gx = proj.startX + (proj.targetX - proj.startX) * t;
      const gy = proj.startY + (proj.targetY - proj.startY) * t;
      ctx.fillStyle = "rgba(24, 16, 10, 0.22)";
      ctx.beginPath();
      ctx.ellipse(gx, gy, 4.5, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(x, y);
      ctx.rotate(t * 9 + proj.startX);
      ctx.fillStyle = "#7b7166";
      ctx.strokeStyle = "#2b241e";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-4, -2);
      ctx.lineTo(1, -4.5);
      ctx.lineTo(4.5, -1);
      ctx.lineTo(2.5, 4);
      ctx.lineTo(-3.5, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (style === "ballista") {
      ctx.strokeStyle = "#f2e8ce";
      ctx.lineWidth = 2.6;
      drawLine(ctx, px, py, x, y);
      ctx.fillStyle = "#ffd678";
      circlePath(ctx, x, y, 2.6);
      ctx.fill();
    } else if (style === "firebrand") {
      ctx.strokeStyle = "#4d2c18";
      ctx.lineWidth = 1.8;
      drawLine(ctx, px, py, x, y);
      ctx.fillStyle = "#ff7822";
      circlePath(ctx, x, y, 3.0);
      ctx.fill();
      ctx.fillStyle = "#ffe678";
      circlePath(ctx, x, y, 1.5);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 146, 56, 0.65)";
      circlePath(ctx, px, py, 1.3);
      ctx.fill();
    } else if (style === "elven-arrow") {
      ctx.strokeStyle = "rgba(255, 248, 210, 0.55)";
      ctx.lineWidth = 2.4;
      drawLine(ctx, px, py, x, y);
      ctx.strokeStyle = "#e8d288";
      ctx.lineWidth = 1.4;
      drawLine(ctx, px, py, x, y);
      ctx.fillStyle = "#fff8dc";
      circlePath(ctx, x, y, 1.7);
      ctx.fill();
    } else if (style === "bolt") {
      ctx.strokeStyle = "#242228";
      ctx.lineWidth = 2.1;
      drawLine(ctx, px, py, x, y);
      ctx.fillStyle = "#c94b38";
      circlePath(ctx, x, y, 2.0);
      ctx.fill();
    } else {
      ctx.strokeStyle = proj.side === "free" ? "#2e1f12" : "#5e1510";
      ctx.lineWidth = 1.6;
      drawLine(ctx, px, py, x, y);
      ctx.fillStyle = proj.side === "free" ? "#e4ba59" : "#cf4032";
      circlePath(ctx, x, y, 1.8);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawControlPoints(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
): void {
  for (const cp of state.controlPoints) {
    const color =
      cp.owner === "free"
        ? "#3b74b0"
        : cp.owner === "shadow"
          ? "#b5332a"
          : "#9c752b";
    ctx.save();
    ctx.translate(cp.x, cp.y);
    circlePath(ctx, 0, 0, cp.radius);
    ctx.fillStyle =
      cp.owner === "free"
        ? "rgba(59, 116, 176, 0.14)"
        : cp.owner === "shadow"
          ? "rgba(181, 51, 42, 0.15)"
          : "rgba(156, 117, 43, 0.12)";
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small flag pole in center
    ctx.strokeStyle = "#291b0e";
    ctx.lineWidth = 1.3;
    drawLine(ctx, 0, 4, 0, -16);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(12, -12);
    ctx.lineTo(0, -8);
    ctx.closePath();
    ctx.fill();

    ctx.font = '700 8px "Cinzel", Georgia, serif';
    ctx.fillStyle = "#24170d";
    ctx.textAlign = "center";
    ctx.fillText(cp.label.toUpperCase(), 0, cp.radius + 11);
    ctx.restore();
  }
}

function drawStructures(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  ambientEnabled: boolean,
): void {
  for (const struct of state.structures) {
    ctx.save();
    ctx.translate(struct.x, struct.y);
    const ratio = Math.max(0, struct.hp / Math.max(1, struct.maxHp));

    if (struct.kind === "dam") {
      if (struct.destroyed) {
        ctx.strokeStyle = "rgba(88, 166, 208, 0.72)";
        ctx.lineWidth = 2;
        drawLine(ctx, -20, -6, -8, 6);
        drawLine(ctx, 8, -6, 20, 6);
      } else {
        ctx.fillStyle = "rgba(22, 14, 9, 0.3)";
        ctx.fillRect(-19, -5, 44, 18);
        ctx.fillStyle = struct.hitFlashTimer > 0 ? "#8a5a3c" : "#5c432d";
        ctx.strokeStyle = "#24160b";
        ctx.lineWidth = 1.4;
        fillStrokeRect(ctx, -22, -9, 44, 18);
        ctx.strokeStyle = "#8a6d4b";
        ctx.lineWidth = 1;
        drawLine(ctx, -18, -3, 18, -3);
        drawLine(ctx, -18, 3, 18, 3);
        drawDamageCracksAndSmoke(
          ctx,
          state,
          ratio,
          struct.radius,
          ambientEnabled,
        );
      }
    } else if (struct.kind === "brazier") {
      ctx.fillStyle = "rgba(18, 12, 8, 0.32)";
      circlePath(ctx, 2, 4, 11);
      ctx.fill();
      ctx.fillStyle = "#4d4338";
      ctx.strokeStyle = "#1f1812";
      ctx.lineWidth = 1.2;
      circlePath(ctx, 0, 2, 11);
      ctx.fill();
      ctx.stroke();
      if (!struct.destroyed) {
        const flicker = ambientEnabled
          ? 1 + Math.sin(state.elapsedSec * 15) * 0.18
          : 1;
        ctx.fillStyle = "#ff7822";
        circlePath(ctx, 0, -1, 6.2 * flicker);
        ctx.fill();
        ctx.fillStyle = "#ffe078";
        circlePath(ctx, 0, -2, 3.2 * flicker);
        ctx.fill();
      }
    }

    if (!struct.destroyed) {
      const barW = 44;
      ctx.fillStyle = "rgba(25, 16, 10, 0.85)";
      ctx.fillRect(-barW / 2, -struct.radius - 11, barW, 4);
      ctx.fillStyle = struct.side === "free" ? "#5a8c45" : "#c6392d";
      ctx.fillRect(
        -barW / 2 + 0.5,
        -struct.radius - 10.5,
        Math.max(0, (barW - 1) * ratio),
        3,
      );
      ctx.font = '700 7.5px "Cinzel", Georgia, serif';
      ctx.fillStyle = "#24170d";
      ctx.textAlign = "center";
      ctx.fillText(struct.label.toUpperCase(), 0, -struct.radius - 15);
    }
    ctx.restore();
  }
}

function drawDynamicHazards(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  ambientEnabled: boolean,
): void {
  for (const haz of state.dynamicHazards) {
    const fade = clamp(haz.remainingSec / 1.5, 0.25, 1);
    const pulse = ambientEnabled
      ? 0.9 + Math.sin(state.elapsedSec * 11) * 0.1
      : 0.95;
    ctx.save();
    ctx.globalAlpha = fade;
    circlePath(ctx, haz.x, haz.y, haz.radius * pulse);
    ctx.fillStyle =
      haz.kind === "fire" ? "rgba(235, 98, 28, 0.2)" : "rgba(138, 32, 48, 0.2)";
    ctx.fill();
    ctx.strokeStyle = haz.kind === "fire" ? "#f28530" : "#9c3048";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    if (ambientEnabled) {
      if (haz.kind === "fire") {
        for (let k = 0; k < 5; k++) {
          const p = (((state.elapsedSec * 0.85 + k * 0.21) % 1) + 1) % 1;
          const ang = k * 1.3 + haz.x;
          const ex = haz.x + Math.cos(ang) * haz.radius * 0.52;
          const ey = haz.y + Math.sin(ang) * haz.radius * 0.42 - p * 16;
          ctx.globalAlpha = fade * (1 - p);
          ctx.fillStyle = k % 2 === 0 ? "#ffb347" : "#ffe07d";
          circlePath(ctx, ex, ey, 2.0);
          ctx.fill();
        }
      } else {
        for (let k = 0; k < 3; k++) {
          const ang = state.elapsedSec * 1.4 + (k * Math.PI * 2) / 3;
          ctx.strokeStyle = "rgba(176, 56, 82, 0.55)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(haz.x, haz.y, haz.radius * (0.35 + k * 0.16), ang, ang + 1.5);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }
}

function drawTelegraphs(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
): void {
  for (const tel of state.telegraphs) {
    const p = clamp(tel.elapsedSec / Math.max(0.1, tel.durationSec), 0, 1);

    if (tel.effectKind === "sauron-gaze") {
      // Sweeping Lidless Gaze beam from the Black Gate
      const gx = 890;
      const gy = 280;
      ctx.save();
      ctx.strokeStyle = `rgba(224, 52, 32, ${(0.24 + p * 0.45).toFixed(2)})`;
      ctx.lineWidth = 18 * (1 - p * 0.55);
      drawLine(ctx, gx, gy, tel.x, tel.y);
      ctx.strokeStyle = `rgba(255, 168, 72, ${(0.35 + p * 0.55).toFixed(2)})`;
      ctx.lineWidth = 4 * (1 - p * 0.4);
      drawLine(ctx, gx, gy, tel.x, tel.y);

      // Slit-pupil Eye glint above the Black Gate
      ctx.fillStyle = "#ff4e2a";
      ctx.beginPath();
      ctx.ellipse(gx, gy, 10, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1a0806";
      ctx.fillRect(gx - 1.2, gy - 4.5, 2.4, 9);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(tel.x, tel.y);
    circlePath(ctx, 0, 0, tel.radius);
    ctx.fillStyle = "rgba(196, 42, 32, 0.12)";
    ctx.fill();
    ctx.strokeStyle = "rgba(218, 48, 36, 0.92)";
    ctx.lineWidth = 2.0;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    circlePath(ctx, 0, 0, tel.radius * p);
    ctx.fillStyle = "rgba(220, 56, 36, 0.22)";
    ctx.fill();

    ctx.font = '700 8.5px "Cinzel", Georgia, serif';
    ctx.textAlign = "center";
    ctx.fillStyle = "#7a140e";
    ctx.fillText(`! ${tel.label.toUpperCase()}`, 0, -tel.radius - 6);
    ctx.restore();
  }
}

function drawCallouts(ctx: CanvasRenderingContext2D, state: BattleState): void {
  ctx.save();
  ctx.font = '700 9.5px "Cinzel", Georgia, serif';
  ctx.textAlign = "center";
  for (const c of state.callouts) {
    const p = clamp(c.ageSec / Math.max(0.1, c.durationSec), 0, 1);
    ctx.globalAlpha = 1 - p * p;
    const y = c.y - p * 18;
    ctx.fillStyle = "rgba(24, 15, 9, 0.85)";
    ctx.fillText(c.text, c.x + 1, y + 1);
    ctx.fillStyle = c.color;
    ctx.fillText(c.text, c.x, y);
  }
  ctx.restore();
}

function drawEffects(ctx: CanvasRenderingContext2D, state: BattleState): void {
  for (const fx of state.effects) {
    const p = clamp(fx.ageSec / fx.durationSec, 0, 1);
    ctx.save();
    ctx.globalAlpha = 1 - p;

    if (fx.kind === "slash") {
      const ang = fx.angle ?? 0;
      const r = fx.radius ?? 18;
      ctx.translate(fx.x, fx.y);
      ctx.rotate(ang);
      ctx.strokeStyle = fx.color ?? "#f2d06b";
      ctx.lineWidth = 3.2 * (1 - p * 0.55);
      ctx.beginPath();
      ctx.arc(0, 0, r * (0.75 + p * 0.35), -0.95 + p * 0.5, 0.95 + p * 0.4);
      ctx.stroke();
      ctx.strokeStyle = "#fff8dc";
      ctx.lineWidth = 1.4;
      drawLine(ctx, r * 0.6, -5, r * 1.1, -9);
      drawLine(ctx, r * 0.6, 5, r * 1.05, 8);
    } else if (fx.kind === "cleave-arc") {
      const ang = fx.angle ?? 0;
      const r = fx.radius ?? 44;
      ctx.translate(fx.x, fx.y);
      ctx.rotate(ang);
      ctx.strokeStyle = fx.color ?? "#f2d06b";
      ctx.lineWidth = 4.2 * (1 - p * 0.5);
      ctx.beginPath();
      ctx.arc(0, 0, r * (0.7 + p * 0.32), -1.15, 1.15);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 244, 198, 0.85)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, r * (0.55 + p * 0.3), -0.85, 0.85);
      ctx.stroke();
    } else if (fx.kind === "gaze-beam") {
      const ox = fx.originX ?? 890;
      const oy = fx.originY ?? 280;
      ctx.strokeStyle = "rgba(255, 64, 32, 0.72)";
      ctx.lineWidth = 22 * (1 - p * 0.7);
      drawLine(ctx, ox, oy, fx.x, fx.y);
      ctx.strokeStyle = "#ffd68a";
      ctx.lineWidth = 5.5 * (1 - p * 0.6);
      drawLine(ctx, ox, oy, fx.x, fx.y);
      circlePath(ctx, fx.x, fx.y, (fx.radius ?? 88) * (0.4 + p * 0.6));
      ctx.strokeStyle = "#ff6830";
      ctx.lineWidth = 3.0;
      ctx.stroke();
    } else if (fx.kind === "eagle-dive") {
      const targetR = fx.radius ?? 90;
      circlePath(ctx, fx.x, fx.y, 16 + p * targetR);
      ctx.strokeStyle = fx.color ?? "#f0c85c";
      ctx.lineWidth = 2.6 * (1 - p * 0.5);
      ctx.stroke();

      // 3 diving Great Eagles sweeping diagonally across target circle
      for (let i = 0; i < 3; i++) {
        const off = (i - 1) * 26;
        const t = clamp(p * 1.15 - i * 0.08, 0, 1);
        const ex = fx.x - 56 + t * 112 + off * 0.5;
        const ey = fx.y - 46 + t * 84 - Math.sin(t * Math.PI) * 18 + off * 0.35;

        ctx.fillStyle = "rgba(28, 18, 10, 0.25)";
        ctx.beginPath();
        ctx.ellipse(ex + 6, ey + 18, 9, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(0.55);
        ctx.fillStyle = "#5c3f24";
        ctx.strokeStyle = "#26180c";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.quadraticCurveTo(-10, -8, -17, -2);
        ctx.quadraticCurveTo(-8, 3, 0, 2);
        ctx.quadraticCurveTo(8, 3, 17, -2);
        ctx.quadraticCurveTo(10, -8, 0, -2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#f2ce72";
        circlePath(ctx, 2, -2, 2.2);
        ctx.fill();
        ctx.restore();
      }
    } else if (fx.kind === "flood-wave") {
      const targetR = fx.radius ?? 280;
      circlePath(ctx, fx.x, fx.y, targetR * p);
      ctx.fillStyle = "rgba(104, 186, 224, 0.22)";
      ctx.fill();
      ctx.strokeStyle = "#5aaed6";
      ctx.lineWidth = 4.5 * (1 - p * 0.5);
      ctx.stroke();

      // Rushing white-turquoise foam crests from Isen Dam
      for (let k = 0; k < 5; k++) {
        const arcR = (0.28 + k * 0.16) * targetR * p;
        ctx.strokeStyle =
          k % 2 === 0
            ? "rgba(232, 248, 255, 0.82)"
            : "rgba(116, 198, 232, 0.72)";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(495, 110, arcR, 0.2, Math.PI * 0.85);
        ctx.stroke();
      }
    } else if (fx.kind === "impact-dust") {
      const r = fx.radius ?? 16;
      ctx.fillStyle = fx.color ?? "rgba(181, 163, 137, 0.72)";
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + 0.4;
        circlePath(
          ctx,
          fx.x + Math.cos(a) * r * p,
          fx.y + Math.sin(a) * r * p,
          3.2 + p * 3,
        );
        ctx.fill();
      }
    } else if (fx.kind === "impact-ember") {
      const r = fx.radius ?? 15;
      for (let k = 0; k < 5; k++) {
        const a = (k * Math.PI * 2) / 5;
        ctx.fillStyle = k % 2 === 0 ? "#ff8828" : "#ffe272";
        circlePath(
          ctx,
          fx.x + Math.cos(a) * r * p,
          fx.y + Math.sin(a) * r * p - p * 6,
          2.0,
        );
        ctx.fill();
      }
    } else if (fx.kind === "impact-spark") {
      const r = 6 + p * 6;
      ctx.strokeStyle = fx.color ?? "#fff4c2";
      ctx.lineWidth = 1.5;
      drawLine(ctx, fx.x - r, fx.y, fx.x + r, fx.y);
      drawLine(ctx, fx.x, fx.y - r, fx.x, fx.y + r);
    } else if (fx.kind === "heal-ring") {
      const targetR = fx.radius ?? 95;
      const r = targetR * (0.35 + p * 0.65);
      const isShadow = state.playerSide === "shadow";
      circlePath(ctx, fx.x, fx.y, r);
      ctx.fillStyle = isShadow
        ? "rgba(229, 110, 82, 0.16)"
        : "rgba(126, 217, 87, 0.16)";
      ctx.fill();
      ctx.strokeStyle = fx.color ?? (isShadow ? "#e56e52" : "#92ea6b");
      ctx.lineWidth = 2.6 * (1 - p * 0.45);
      ctx.stroke();
      circlePath(ctx, fx.x, fx.y, r * 0.62);
      ctx.strokeStyle = isShadow ? "#ff9f43" : "#f2d675";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else if (fx.kind === "volley-rain") {
      const targetR = fx.radius ?? 88;
      const isShadow = fx.color
        ? fx.color === "#cf4032"
        : state.playerSide === "shadow";
      circlePath(ctx, fx.x, fx.y, targetR * (0.85 + p * 0.15));
      ctx.strokeStyle = fx.color ?? (isShadow ? "#cf4032" : "#d95b43");
      ctx.lineWidth = 2.2 * (1 - p * 0.5);
      ctx.stroke();
      for (let k = 0; k < 5; k++) {
        const ang = (k / 5) * Math.PI * 2 + p * 0.8;
        const dx = Math.cos(ang) * targetR * 0.48;
        const dy = Math.sin(ang) * targetR * 0.42;
        ctx.strokeStyle = isShadow ? "#ff8866" : "#f4ca62";
        ctx.lineWidth = 1.8;
        drawLine(
          ctx,
          fx.x + dx - 8,
          fx.y + dy - 18 * (1 - p),
          fx.x + dx,
          fx.y + dy,
        );
      }
    } else if (fx.kind === "fire-zone" || fx.kind === "breach-blast") {
      drawExpandingCircleFx(
        ctx,
        fx.x,
        fx.y,
        (fx.radius ?? 86) * (0.3 + p * 0.7),
        "rgba(255, 112, 34, 0.24)",
        fx.color ?? "#ff7828",
        3 * (1 - p * 0.4),
      );
    } else if (fx.kind === "shockwave" || fx.kind === "dread-pulse") {
      const targetR = fx.radius ?? 140;
      circlePath(ctx, fx.x, fx.y, 16 + p * targetR);
      ctx.strokeStyle = fx.color ?? "#ffe39c";
      ctx.lineWidth = 3.0 * (1 - p * 0.5);
      ctx.stroke();
    } else if (fx.kind === "charge-dust") {
      ctx.fillStyle = "rgba(214, 191, 148, 0.55)";
      ctx.beginPath();
      ctx.arc(fx.x - 4 * p, fx.y + 1, 3 + p * 6, 0, Math.PI * 2);
      ctx.arc(fx.x + 5 * p, fx.y - 1, 2.2 + p * 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === "hero-beam") {
      const targetR = fx.radius ?? 100;
      circlePath(ctx, fx.x, fx.y, targetR * (0.28 + p * 0.72));
      ctx.strokeStyle = fx.color ?? "#ffe388";
      ctx.lineWidth = 3.2 * (1 - p * 0.45);
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 240, 178, 0.22)";
      ctx.fillRect(
        fx.x - 16 * (1 - p * 0.5),
        fx.y - 120,
        32 * (1 - p * 0.5),
        120,
      );
    } else if (fx.kind === "line-bolt") {
      const ox = fx.originX ?? fx.x - 140;
      const oy = fx.originY ?? fx.y;
      ctx.strokeStyle = fx.color ?? "#fff4c2";
      ctx.lineWidth = 6 * (1 - p * 0.6);
      drawLine(ctx, ox, oy, fx.x, fx.y);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2 * (1 - p * 0.5);
      drawLine(ctx, ox, oy, fx.x, fx.y);
    } else if (fx.kind === "ground-cracks") {
      const r = fx.radius ?? 85;
      ctx.strokeStyle = fx.color ?? "#6b4f3a";
      ctx.lineWidth = 2.2 * (1 - p * 0.4);
      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * Math.PI * 2 + 0.3;
        const tip = r * (0.35 + p * 0.65);
        drawLine(
          ctx,
          fx.x,
          fx.y,
          fx.x + Math.cos(ang) * tip,
          fx.y + Math.sin(ang) * tip * 0.85,
        );
      }
    } else if (fx.kind === "ghost-tide") {
      drawExpandingCircleFx(
        ctx,
        fx.x,
        fx.y,
        (fx.radius ?? 120) * (0.35 + p * 0.65),
        "rgba(116, 240, 186, 0.22)",
        fx.color ?? "#78f0bc",
        3.0 * (1 - p * 0.5),
      );
    } else if (fx.kind === "oil-splash") {
      drawExpandingCircleFx(
        ctx,
        fx.x,
        fx.y,
        (fx.radius ?? 86) * (0.25 + p * 0.75),
        fx.color === "#9ee6ff"
          ? "rgba(158, 230, 255, 0.28)"
          : "rgba(44, 24, 14, 0.38)",
        fx.color ?? "#ff7828",
        3.2 * (1 - p * 0.45),
      );
    } else if (fx.kind === "bridge-rubble") {
      const targetR = fx.radius ?? 95;
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 2 + p;
        const bx = fx.x + Math.cos(a) * targetR * p * 0.6;
        const by = fx.y + Math.sin(a) * targetR * p * 0.5 + p * p * 18;
        ctx.fillStyle = k % 2 === 0 ? "#8a7a64" : "#5e5042";
        ctx.fillRect(bx - 4, by - 4, 8, 6);
      }
    } else if (fx.kind === "bat-swirl") {
      const targetR = fx.radius ?? 95;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + p * 6.2;
        const bx = fx.x + Math.cos(a) * targetR * 0.65;
        const by = fx.y + Math.sin(a) * targetR * 0.5;
        ctx.strokeStyle = "#221b22";
        ctx.lineWidth = 2;
        drawLine(ctx, bx - 4, by - 2, bx, by);
        drawLine(ctx, bx, by, bx + 4, by - 2);
      }
    } else if (
      fx.kind === "ripple" ||
      fx.kind === "spawn" ||
      fx.kind === "horn-wave"
    ) {
      const r =
        fx.kind === "horn-wave" ? 18 + p * 240 : (fx.radius ?? 6 + p * 22);
      circlePath(ctx, fx.x, fx.y, r);
      ctx.strokeStyle = fx.color ?? "#e4ba59";
      ctx.lineWidth = (fx.kind === "horn-wave" ? 3 : 2) * (1 - p * 0.55);
      ctx.stroke();
    } else {
      const r = fx.kind === "gate-hit" ? 13 : 8;
      ctx.strokeStyle = fx.color ?? "#e4ba59";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fx.x - r, fx.y - r);
      ctx.lineTo(fx.x + r, fx.y + r);
      ctx.moveTo(fx.x + r, fx.y - r);
      ctx.lineTo(fx.x - r, fx.y + r);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawAimReticle(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
  interaction: BattleRenderInteraction,
): void {
  const powerId = interaction.aimingPower;
  const pt = interaction.hoverWorldPoint;
  if (!powerId || !pt) return;
  const power = Object.hasOwn(state.powers, powerId)
    ? state.powers[powerId]
    : undefined;
  const r = power?.radius ?? 90;
  const isFriendly = isFriendlyPowerEffect(power?.effectKind);
  const isSummon = power?.effectKind === "summon-reinforcement";
  const snapPt =
    power?.effectKind === "bridge-collapse" &&
    !state.collapsedBridges.includes("osgiliath-center-span")
      ? { x: 568, y: 280 }
      : pt;

  let hitUnits = 0;
  let hitStruct = false;

  ctx.save();
  // Highlight eligible targets inside radius before casting
  for (const c of state.companies) {
    if (c.hp <= 0) continue;
    const matchSide = isFriendly
      ? c.side === state.playerSide
      : c.side !== state.playerSide;
    if (!matchSide) continue;
    const pad = c.radius * 0.45;
    if (Math.hypot(c.x - snapPt.x, c.y - snapPt.y) <= r + pad) {
      hitUnits += 1;
      circlePath(ctx, c.x, c.y, c.radius + 7);
      ctx.strokeStyle = isFriendly ? "#92f26b" : "#ff6b4a";
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
  }

  if (!isFriendly && !isSummon) {
    for (const s of state.structures) {
      if (s.destroyed || s.side === state.playerSide) continue;
      if (Math.hypot(s.x - snapPt.x, s.y - snapPt.y) <= r + s.radius) {
        hitStruct = true;
        circlePath(ctx, s.x, s.y, s.radius + 7);
        ctx.strokeStyle = "#ff9c3b";
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
    }
    const canHitObj =
      canSideAttackObjective(scenario, state.playerSide) &&
      state.objectiveHp > 0 &&
      Math.hypot(
        scenario.objective.x - snapPt.x,
        scenario.objective.y - snapPt.y,
      ) <=
        r + scenario.objective.radius;
    if (canHitObj) {
      hitStruct = true;
      circlePath(
        ctx,
        scenario.objective.x,
        scenario.objective.y,
        scenario.objective.radius + 7,
      );
      ctx.strokeStyle = "#ff6b4a";
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
  }

  ctx.translate(snapPt.x, snapPt.y);
  circlePath(ctx, 0, 0, r);
  ctx.fillStyle = isFriendly
    ? "rgba(126, 217, 87, 0.16)"
    : "rgba(217, 74, 52, 0.16)";
  ctx.fill();
  ctx.strokeStyle = isFriendly ? "#7ee259" : "#e36044";
  ctx.lineWidth = 2.2;
  ctx.setLineDash([7, 4]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = isFriendly ? "#e4ba59" : "#ffd27a";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.lineTo(10, 0);
  ctx.moveTo(0, -10);
  ctx.lineTo(0, 10);
  ctx.stroke();

  const noun = isFriendly
    ? hitUnits === 1
      ? "ALLY"
      : "ALLIES"
    : hitUnits === 1
      ? "FOE"
      : "FOES";
  const countLabel =
    hitUnits > 0
      ? `${hitUnits} ${noun}${hitStruct ? " + OBJ" : ""}`
      : hitStruct
        ? "STRUCTURE"
        : "NO TARGET";
  ctx.font = '700 7.5px "Cinzel", Georgia, serif';
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(22, 14, 9, 0.88)";
  ctx.beginPath();
  ctx.roundRect(-38, -r - 18, 76, 14, 3);
  ctx.fill();
  ctx.fillStyle =
    hitUnits > 0 || hitStruct
      ? isFriendly
        ? "#b6f598"
        : "#ffd08a"
      : "#c8b89a";
  ctx.fillText(countLabel, 0, -r - 8);
  ctx.restore();
}

function drawPhase2ArrivalCues(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
): void {
  if (
    state.phase !== "playing" ||
    state.phase2Triggered ||
    scenario.phase2Companies.length === 0
  ) {
    return;
  }
  const remaining = scenario.phase2TriggerSec - state.elapsedSec;
  if (remaining <= 0 || remaining > 4.0) return;

  type EdgeKey = "N" | "S" | "W" | "E";
  const edges = new Map<
    EdgeKey,
    { x: number; y: number; side: BattleState["playerSide"] }
  >();
  for (const sp of scenario.phase2Companies) {
    let key: EdgeKey = "E";
    let ex = BATTLE_WORLD_WIDTH - 22;
    let ey = sp.y;
    if (sp.y <= 110) {
      key = "N";
      ex = sp.x;
      ey = 22;
    } else if (sp.y >= BATTLE_WORLD_HEIGHT - 110) {
      key = "S";
      ex = sp.x;
      ey = BATTLE_WORLD_HEIGHT - 22;
    } else if (sp.x <= 155) {
      key = "W";
      ex = 22;
      ey = sp.y;
    }
    if (!edges.has(key)) edges.set(key, { x: ex, y: ey, side: sp.side });
  }

  const pulse = 0.55 + Math.sin(state.elapsedSec * 7.5) * 0.35;
  ctx.save();
  for (const [key, info] of edges.entries()) {
    const ang =
      key === "N"
        ? Math.PI / 2
        : key === "S"
          ? -Math.PI / 2
          : key === "W"
            ? 0
            : Math.PI;
    ctx.save();
    ctx.translate(info.x, info.y);
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = info.side === "free" ? "#f2cc66" : "#d94b3b";
    ctx.lineWidth = 2.4;
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(-6, -7);
    ctx.lineTo(3, 0);
    ctx.lineTo(-6, 7);
    ctx.moveTo(1, -7);
    ctx.lineTo(10, 0);
    ctx.lineTo(1, 7);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawBattleWeather(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
  ambientEnabled: boolean,
): void {
  if (state.phase === "briefing") return;
  const spec = BATTLE_WEATHER_PROFILES[scenario.setPiece];
  const t = state.elapsedSec;
  const isDawn = Boolean(state.setPieceFlags.dawnBroken);

  ctx.save();

  if (
    spec.doomOnFreeVictory &&
    state.phase === "victory" &&
    state.playerSide === "free"
  ) {
    ctx.fillStyle = makeRadialGradient(ctx, 1020, 210, 20, 880, 280, 560, [
      [0, "rgba(255, 118, 42, 0.36)"],
      [1, "rgba(255, 92, 32, 0)"],
    ]);
    ctx.fillRect(
      DIORAMA_MIN_X,
      DIORAMA_MIN_Y,
      DIORAMA_TOTAL_W,
      DIORAMA_TOTAL_H,
    );
  }

  if (!ambientEnabled) {
    ctx.restore();
    return;
  }

  // Subtle sheet-lightning flash on Helm's Deep during Phase I storm
  if (spec.lightning && !isDawn) {
    const flash = Math.pow(
      Math.max(0, Math.sin(t * 1.15) * Math.sin(t * 7.3)),
      10,
    );
    if (flash > 0.18) {
      ctx.fillStyle = `rgba(220, 234, 255, ${(flash * 0.14).toFixed(3)})`;
      ctx.fillRect(
        DIORAMA_MIN_X,
        DIORAMA_MIN_Y,
        DIORAMA_TOTAL_W,
        DIORAMA_TOTAL_H,
      );
    }
  }

  const particleCount =
    spec.kind === "rain" && isDawn
      ? Math.round(spec.count * 0.32)
      : spec.clearEmbersOnDamBreak && state.setPieceFlags.damBroken
        ? 0
        : spec.count;

  // Deterministic zero-allocation particle rendering across the full expanded diorama
  for (let i = 0; i < particleCount; i++) {
    const seed = i * 97 + scenario.id.length * 31;
    if (spec.kind === "rain") {
      const px =
        DIORAMA_MIN_X + ((seed * 47 + t * 185) % (DIORAMA_TOTAL_W + 60)) - 30;
      const py =
        DIORAMA_MIN_Y + ((seed * 29 + t * 520) % (DIORAMA_TOTAL_H + 40)) - 20;
      ctx.strokeStyle = isDawn
        ? "rgba(235, 224, 185, 0.25)"
        : "rgba(198, 222, 242, 0.36)";
      ctx.lineWidth = 1.05;
      drawLine(ctx, px, py, px - 5, py + 14);
    } else if (spec.kind === "snow") {
      const wind = (spec.windX ?? 0.2) * 55;
      const px =
        DIORAMA_MIN_X +
        ((((seed * 61 + t * wind + Math.sin(t * 2 + i) * 14) %
          DIORAMA_TOTAL_W) +
          DIORAMA_TOTAL_W) %
          DIORAMA_TOTAL_W);
      const py =
        DIORAMA_MIN_Y +
        ((seed * 37 + t * (48 + (i % 4) * 8)) % DIORAMA_TOTAL_H);
      ctx.fillStyle = "rgba(255, 252, 244, 0.62)";
      circlePath(ctx, px, py, 1.3 + (i % 3) * 0.45);
      ctx.fill();
    } else if (spec.kind === "leaves") {
      const px = DIORAMA_MIN_X + ((seed * 53 + t * 44) % DIORAMA_TOTAL_W);
      const py =
        DIORAMA_MIN_Y +
        ((seed * 41 + t * 32 + Math.sin(t * 2.5 + i) * 16) % DIORAMA_TOTAL_H);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(t * 2.2 + i);
      ctx.fillStyle =
        i % 3 === 0 ? "rgba(202, 138, 46, 0.65)" : "rgba(164, 78, 34, 0.6)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.2, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (spec.kind === "mist") {
      const px =
        DIORAMA_MIN_X +
        ((seed * 71 + t * (16 + (i % 3) * 6)) % (DIORAMA_TOTAL_W + 140)) -
        70;
      const py = 54 + ((seed * 43) % (BATTLE_WORLD_HEIGHT - 108));
      ctx.fillStyle =
        scenario.lighting === "night-firelight"
          ? "rgba(168, 186, 206, 0.1)"
          : "rgba(244, 242, 232, 0.14)";
      ctx.beginPath();
      ctx.ellipse(
        px,
        py,
        46 + (i % 4) * 14,
        12 + (i % 3) * 4,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    } else {
      // Ash & rising embers
      const isEmber = spec.kind === "embers" || (spec.embers && i % 3 === 0);
      const px =
        DIORAMA_MIN_X +
        ((((seed * 59 + Math.sin(t * 1.8 + i) * 22 + t * 14) %
          DIORAMA_TOTAL_W) +
          DIORAMA_TOTAL_W) %
          DIORAMA_TOTAL_W);
      const py =
        DIORAMA_MIN_Y +
        ((DIORAMA_TOTAL_H -
          ((seed * 31 + t * (isEmber ? 42 : 24)) % DIORAMA_TOTAL_H)) %
          DIORAMA_TOTAL_H);
      ctx.fillStyle = isEmber
        ? i % 2 === 0
          ? "rgba(255, 132, 42, 0.68)"
          : "rgba(255, 214, 96, 0.65)"
        : "rgba(56, 42, 34, 0.45)";
      circlePath(ctx, px, py, isEmber ? 1.8 : 1.5);
      ctx.fill();
    }
  }

  // Warm floating embers above Weathertop Watch-Fire when still lit
  if (
    scenario.setPiece === "weathertop-firelight" &&
    !state.setPieceFlags.brazierSnuffed
  ) {
    for (let i = 0; i < 6; i++) {
      const p = (((t * 0.7 + i * 0.17) % 1) + 1) % 1;
      const ex = scenario.objective.x + Math.sin(t * 3 + i * 1.4) * 22;
      const ey = scenario.objective.y - p * 46;
      ctx.globalAlpha = 1 - p;
      ctx.fillStyle = i % 2 === 0 ? "#ff9838" : "#ffe078";
      circlePath(ctx, ex, ey, 1.7);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawMarquee(
  ctx: CanvasRenderingContext2D,
  rect: BattleRect | null,
): void {
  if (!rect) return;
  const w = Math.abs(rect.x2 - rect.x1);
  const h = Math.abs(rect.y2 - rect.y1);
  if (w < 4 && h < 4) return;
  const x = Math.min(rect.x1, rect.x2);
  const y = Math.min(rect.y1, rect.y2);

  ctx.save();
  ctx.fillStyle = "rgba(228, 186, 89, 0.18)";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "#b68627";
  ctx.lineWidth = 1.4;
  ctx.setLineDash([5, 3]);
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

function drawFallenAnims(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
): void {
  for (const fallen of state.fallenAnims) {
    const p = clamp(fallen.ageSec / fallen.durationSec, 0, 1);
    const dir = Math.cos(fallen.facing) >= -0.05 ? 1 : -1;
    const pal = FACTION_PALETTE[fallen.faction];
    ctx.save();
    ctx.globalAlpha = 1 - p;
    ctx.translate(fallen.x, fallen.y);
    ctx.rotate(dir * p * (Math.PI * 0.48));
    ctx.fillStyle = pal.fill;
    ctx.strokeStyle = pal.stroke;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(-4, -12, 8, 12, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pal.trim;
    circlePath(ctx, 0, -14.5, 3);
    ctx.fill();
    ctx.restore();
  }
}

function drawClashSparks(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
): void {
  if (state.clashSparks.length === 0) return;
  ctx.save();
  for (const sp of state.clashSparks) {
    const p = clamp(sp.ageSec / Math.max(0.05, sp.durationSec), 0, 1);
    ctx.globalAlpha = 1 - p;
    ctx.fillStyle = sp.color;
    if (sp.kind === "spark") {
      circlePath(ctx, sp.x, sp.y, 1.8 * (1 - p * 0.4));
      ctx.fill();
    } else {
      circlePath(ctx, sp.x, sp.y, 2.5 + p * 4.5);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawDramaticEdgeFlash(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  vp: BattleViewport,
  ambientEnabled: boolean,
): void {
  if (!ambientEnabled || !state.dramaticFlash) return;
  const f = state.dramaticFlash;
  const p = clamp(f.ageSec / Math.max(0.05, f.durationSec), 0, 1);
  const alpha = (1 - p) * (1 - p);
  if (alpha < 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = makeRadialGradient(
    ctx,
    vp.cx,
    vp.cy,
    (Math.min(vp.viewW, vp.viewH) * 0.28) / vp.scale,
    vp.cx,
    vp.cy,
    (Math.max(vp.viewW, vp.viewH) * 0.65) / vp.scale,
    [
      [0, "rgba(0,0,0,0)"],
      [1, f.color],
    ],
  );
  ctx.fillRect(
    vp.visMinX,
    vp.visMinY,
    vp.visMaxX - vp.visMinX,
    vp.visMaxY - vp.visMinY,
  );
  ctx.restore();
}

export function renderBattleCanvas(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
  interaction: BattleRenderInteraction,
): void {
  const ambientEnabled = interaction.ambientFx !== false;
  const dpr = interaction.dpr ?? 1;
  const viewW = interaction.viewWidth ?? BATTLE_WORLD_WIDTH;
  const viewH = interaction.viewHeight ?? BATTLE_WORLD_HEIGHT;
  const vp = computeBattleViewport(viewW, viewH, interaction.camera);

  ctx.save();
  ctx.translate(viewW * 0.5, viewH * 0.5);
  ctx.scale(vp.scale, vp.scale);
  ctx.translate(-vp.cx, -vp.cy);

  drawTerrainWithCache(ctx, state, scenario, dpr);
  drawDynamicTerrainOverlays(ctx, state, scenario, ambientEnabled);
  drawDecals(ctx, state);
  if (state.phase === "deploy") {
    drawDeployZoneOverlay(
      ctx,
      getBattleEnhancement(scenario.id).deployZones[state.playerSide],
      state.playerSide,
    );
  }
  drawControlPoints(ctx, state);
  drawDynamicHazards(ctx, state, ambientEnabled);
  drawStructures(ctx, state, ambientEnabled);
  drawObjective(ctx, state, scenario, ambientEnabled);
  if (state.landmark) {
    drawInteractiveLandmark(
      ctx,
      state.landmark,
      state,
      Boolean(interaction.hoveredLandmark),
      ambientEnabled,
    );
  }
  drawTelegraphs(ctx, state);
  drawTacticalGuides(ctx, state, scenario, interaction);
  drawOrders(ctx, state, scenario);
  drawFallenAnims(ctx, state);

  const sorted = state.companies
    .filter((c) => c.hp > 0)
    .sort((a, b) => a.y - b.y);
  for (const company of sorted) {
    drawCompany(
      ctx,
      company,
      state,
      scenario,
      interaction.hoveredCompanyId === company.id,
      ambientEnabled,
    );
  }

  drawProjectiles(ctx, state);
  drawClashSparks(ctx, state);
  drawEffects(ctx, state);
  drawDynamicBattleLighting(ctx, state, scenario, ambientEnabled);
  drawBattleWeather(ctx, state, scenario, ambientEnabled);
  drawPhase2ArrivalCues(ctx, state, scenario);
  drawMatchupBadge(ctx, state, interaction);
  drawCallouts(ctx, state);
  drawAimReticle(ctx, state, scenario, interaction);
  drawMarquee(ctx, interaction.marqueeRect);
  drawDramaticEdgeFlash(ctx, state, vp, ambientEnabled);

  ctx.restore();
}

/** Lightweight tactical Palantír circular minimap renderer with cached static terrain. */
export function renderBattleMinimap(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
  size: number,
  camera?: BattleCameraState,
): void {
  const half = size / 2;
  const scale = size / BATTLE_WORLD_WIDTH;
  const offsetY = (size - BATTLE_WORLD_HEIGHT * scale) / 2;
  const sx = scale;
  const sy = scale;
  const mapY = (wy: number) => offsetY + wy * sy;

  ctx.save();
  ctx.clearRect(0, 0, size, size);
  circlePath(ctx, half, half, half - 1);
  ctx.clip();

  const minimapKey = `${scenario.id}|${size}`;
  let drewCachedBase = false;
  if (typeof document !== "undefined") {
    if (!minimapStaticCache) {
      const canvas = document.createElement("canvas");
      const mctx = canvas.getContext("2d");
      if (mctx) minimapStaticCache = { key: "", canvas, ctx: mctx };
    }
    if (minimapStaticCache) {
      if (minimapStaticCache.key !== minimapKey) {
        minimapStaticCache.canvas.width = size;
        minimapStaticCache.canvas.height = size;
        const bctx = minimapStaticCache.ctx;
        bctx.clearRect(0, 0, size, size);
        bctx.fillStyle = makeRadialGradient(
          bctx,
          half,
          half * 0.85,
          Math.max(2, size * 0.06),
          half,
          half,
          half,
          [
            [0, "#2c2218"],
            [0.7, "#1a130d"],
            [1, "#0f0a06"],
          ],
        );
        bctx.fillRect(0, 0, size, size);
        bctx.save();
        bctx.translate(0, offsetY);
        for (const poly of scenario.terrain.waterPolys ?? []) {
          if (poly.length === 0) continue;
          tracePolyline(bctx, poly, true, sx, sy);
          bctx.fillStyle = "rgba(74, 118, 134, 0.45)";
          bctx.fill();
        }
        for (const road of scenario.terrain.roads ?? []) {
          if (road.length < 2) continue;
          tracePolyline(bctx, road, false, sx, sy);
          bctx.strokeStyle = "rgba(218, 186, 120, 0.25)";
          bctx.lineWidth = 1.6;
          bctx.stroke();
        }
        bctx.restore();
        minimapStaticCache.key = minimapKey;
      }
      ctx.drawImage(minimapStaticCache.canvas, 0, 0, size, size);
      drewCachedBase = true;
    }
  }
  if (!drewCachedBase) {
    ctx.fillStyle = makeRadialGradient(
      ctx,
      half,
      half * 0.85,
      Math.max(2, size * 0.06),
      half,
      half,
      half,
      [
        [0, "#2c2218"],
        [0.7, "#1a130d"],
        [1, "#0f0a06"],
      ],
    );
    ctx.fillRect(0, 0, size, size);
  }

  const ox = scenario.objective.x * sx;
  const oy = mapY(scenario.objective.y);
  ctx.fillStyle = scenario.objective.mode === "assault" ? "#d94f3d" : "#f0c44d";
  ctx.beginPath();
  ctx.moveTo(ox, oy - 4);
  ctx.lineTo(ox + 4, oy);
  ctx.lineTo(ox, oy + 4);
  ctx.lineTo(ox - 4, oy);
  ctx.closePath();
  ctx.fill();

  for (const fx of state.effects) {
    if (
      fx.kind !== "heal-ring" &&
      fx.kind !== "volley-rain" &&
      fx.kind !== "horn-wave"
    )
      continue;
    const p = clamp(fx.ageSec / fx.durationSec, 0, 1);
    ctx.strokeStyle =
      fx.color ??
      (fx.kind === "heal-ring"
        ? "rgba(130, 224, 92, 0.75)"
        : fx.kind === "volley-rain"
          ? "rgba(227, 96, 68, 0.75)"
          : "rgba(240, 196, 77, 0.75)");
    ctx.lineWidth = 1.1;
    ctx.globalAlpha = 1 - p;
    circlePath(
      ctx,
      fx.x * sx,
      mapY(fx.y),
      (fx.radius ?? 60) * sx * (0.4 + 0.6 * p),
    );
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  for (const cp of state.controlPoints) {
    circlePath(ctx, cp.x * sx, mapY(cp.y), 3.0);
    ctx.strokeStyle =
      cp.owner === "free"
        ? "#6ec0f5"
        : cp.owner === "shadow"
          ? "#db4b3e"
          : "#d8b45c";
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  for (const struct of state.structures) {
    if (struct.destroyed) continue;
    ctx.fillStyle = struct.side === "free" ? "#ffbe55" : "#e56b38";
    ctx.fillRect(struct.x * sx - 1.5, mapY(struct.y) - 1.5, 3, 3);
  }

  for (const tel of state.telegraphs) {
    circlePath(ctx, tel.x * sx, mapY(tel.y), tel.radius * sx);
    ctx.strokeStyle = "rgba(235, 62, 44, 0.85)";
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  for (const c of state.companies) {
    if (c.hp <= 0) continue;
    const cx = c.x * sx;
    const cy = mapY(c.y);
    const r = c.isHero || c.isBoss ? 3.0 : 2.2;
    circlePath(ctx, cx, cy, r);
    ctx.fillStyle = c.side === "free" ? "#6ec0f5" : "#db4b3e";
    ctx.fill();
    if (c.selected) {
      ctx.strokeStyle = "#ffe28a";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  if (state.landmark) {
    const lx = state.landmark.x * sx;
    const ly = mapY(state.landmark.y);
    ctx.fillStyle = state.landmark.chargeProgress >= 1 ? "#fff2a0" : "#b8903c";
    ctx.beginPath();
    ctx.arc(
      lx,
      ly,
      state.landmark.chargeProgress >= 1 ? 3.2 : 2.3,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  if (camera && camera.zoom > 1.03) {
    const vw = BATTLE_WORLD_WIDTH / camera.zoom;
    const vh = BATTLE_WORLD_HEIGHT / camera.zoom;
    ctx.strokeStyle = "rgba(255, 240, 185, 0.85)";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(
      (camera.cx - vw * 0.5) * sx,
      mapY(camera.cy - vh * 0.5),
      vw * sx,
      vh * sy,
    );
  }

  ctx.strokeStyle = "rgba(228, 186, 89, 0.35)";
  ctx.lineWidth = 2;
  circlePath(ctx, half, half, half - 1);
  ctx.stroke();
  ctx.restore();
}
