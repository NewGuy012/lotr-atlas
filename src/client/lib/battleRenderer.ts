import { BATTLE_WORLD_HEIGHT, BATTLE_WORLD_WIDTH } from "../data/battleScenarios.ts";
import type {
  BattleArchetype,
  BattleCompany,
  BattleFactionTag,
  BattlePowerId,
  BattleScenario,
  BattleState,
  BattleTerrainTheme,
  BattleUnitVisualKind,
  Point,
} from "../data/types.ts";
import type { BattleRect } from "./battleSim.ts";

export interface BattleRenderInteraction {
  hoveredCompanyId: string | null;
  marqueeRect: BattleRect | null;
  aimingPower?: BattlePowerId | null;
  hoverWorldPoint?: Point | null;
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

const THEME_PALETTES: Record<
  BattleTerrainTheme,
  {
    bg: [string, string, string];
    wash: string;
    phase2: string;
    waterFill: string;
    waterStroke: string;
    wallFill: string;
    wallStroke: string;
    ink: string;
    foliage: string;
    rock: string;
  }
> = {
  meadow: {
    bg: ["#f5e9ce", "#ebd5ad", "#cfb07e"],
    wash: "rgba(118, 146, 74, 0.16)",
    phase2: "rgba(255, 224, 130, 0.28)",
    waterFill: "rgba(116, 148, 146, 0.68)",
    waterStroke: "#384e52",
    wallFill: "#dfd2b4",
    wallStroke: "#4d3521",
    ink: "rgba(72, 48, 28, 0.72)",
    foliage: "rgba(76, 108, 52, 0.42)",
    rock: "rgba(104, 86, 62, 0.36)",
  },
  night: {
    bg: ["#d9d2c2", "#c1b6a0", "#9c8f79"],
    wash: "rgba(48, 64, 96, 0.18)",
    phase2: "rgba(255, 218, 124, 0.3)",
    waterFill: "rgba(76, 104, 122, 0.66)",
    waterStroke: "#243945",
    wallFill: "#bdb29d",
    wallStroke: "#33271e",
    ink: "rgba(40, 34, 28, 0.76)",
    foliage: "rgba(48, 72, 54, 0.4)",
    rock: "rgba(76, 68, 58, 0.4)",
  },
  mountain: {
    bg: ["#efe6d2", "#dccca9", "#baa27d"],
    wash: "rgba(106, 118, 96, 0.17)",
    phase2: "rgba(242, 206, 122, 0.26)",
    waterFill: "rgba(112, 144, 150, 0.68)",
    waterStroke: "#344e54",
    wallFill: "#c9baa0",
    wallStroke: "#42301f",
    ink: "rgba(64, 46, 28, 0.74)",
    foliage: "rgba(64, 92, 54, 0.38)",
    rock: "rgba(102, 88, 74, 0.44)",
  },
  ash: {
    bg: ["#e2d0b4", "#c7ae8b", "#997d5d"],
    wash: "rgba(82, 54, 40, 0.21)",
    phase2: "rgba(255, 208, 112, 0.28)",
    waterFill: "rgba(98, 106, 98, 0.64)",
    waterStroke: "#393833",
    wallFill: "#947d67",
    wallStroke: "#2f1e15",
    ink: "rgba(56, 34, 20, 0.75)",
    foliage: "rgba(74, 62, 48, 0.32)",
    rock: "rgba(66, 48, 38, 0.45)",
  },
  flood: {
    bg: ["#ede2c8", "#d7c39d", "#b39a6d"],
    wash: "rgba(86, 134, 136, 0.17)",
    phase2: "rgba(116, 190, 212, 0.28)",
    waterFill: "rgba(102, 150, 166, 0.7)",
    waterStroke: "#2e5462",
    wallFill: "#c4b89e",
    wallStroke: "#403224",
    ink: "rgba(62, 44, 26, 0.74)",
    foliage: "rgba(66, 98, 52, 0.4)",
    rock: "rgba(88, 76, 62, 0.38)",
  },
};

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function tracePolyline(ctx: CanvasRenderingContext2D, points: Point[], close = false): void {
  if (points.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(points[0]!.x, points[0]!.y);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i]!.x, points[i]!.y);
  if (close) ctx.closePath();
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
    ctx.quadraticCurveTo(0, 4.5, 0, 4.5);
    ctx.quadraticCurveTo(0, 4.5, -3.5, 0.5);
    ctx.closePath();
    ctx.stroke();
  } else if (archetype === "archers") {
    ctx.beginPath();
    ctx.arc(-1, 0, 4.2, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3.2, 0);
    ctx.lineTo(4.2, 0);
    ctx.stroke();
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
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = "rgba(38, 26, 16, 0.16)";
  ctx.beginPath();
  ctx.ellipse(2, 3, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#5c4028";
  ctx.fillRect(-1.4, -4, 2.8, 6);

  ctx.fillStyle = foliage;
  ctx.strokeStyle = "rgba(44, 34, 20, 0.42)";
  ctx.lineWidth = 0.8;
  if (isPine) {
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(6.5, -3);
    ctx.lineTo(-6.5, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, -8, 6.5, 0, Math.PI * 2);
    ctx.arc(-4.5, -6, 4.2, 0, Math.PI * 2);
    ctx.arc(4.5, -6, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawScenicTerrainProps(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
): void {
  const { terrain } = scenario;
  const pal = THEME_PALETTES[terrain.theme];
  const seedBase = scenario.id.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  // Subtle parchment grain flecks & craters/grass tufts
  for (let i = 0; i < 24; i++) {
    const px = 48 + ((seedBase * 73 + i * 193) % (BATTLE_WORLD_WIDTH - 96));
    const py = 34 + ((seedBase * 41 + i * 137) % (BATTLE_WORLD_HEIGHT - 68));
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
      ctx.strokeStyle = "rgba(86, 102, 52, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px - 2, py);
      ctx.lineTo(px - 4, py - 4);
      ctx.moveTo(px + 1, py);
      ctx.lineTo(px + 3, py - 4);
      ctx.stroke();
    }
  }

  // Border tree copses & contour woodland clusters (outside core combat lanes)
  const treeCoords: Array<[number, number, number]> =
    terrain.theme === "ash"
      ? []
      : terrain.theme === "mountain"
        ? [
            [155, 52, 0.9], [182, 46, 0.78], [210, 56, 0.85],
            [740, 50, 0.92], [770, 44, 0.8], [798, 56, 0.88],
            [168, 508, 0.88], [195, 514, 0.76], [712, 508, 0.86],
          ]
        : [
            [150, 54, 0.95], [176, 46, 0.85], [202, 58, 0.8],
            [760, 48, 0.9], [790, 58, 0.82], [818, 44, 0.92],
            [154, 506, 0.92], [184, 516, 0.8], [748, 506, 0.9], [776, 516, 0.82],
          ];
  for (const [tx, ty, sc] of treeCoords) {
    drawScenicTree(ctx, tx, ty, sc, pal.foliage, terrain.theme === "mountain");
  }

  // Night maps get warm torchlight halos around objective & walls
  if (terrain.theme === "night") {
    const pulse = 0.88 + Math.sin(state.elapsedSec * 7.5) * 0.12;
    const objGlow = ctx.createRadialGradient(
      scenario.objective.x,
      scenario.objective.y,
      6,
      scenario.objective.x,
      scenario.objective.y,
      118 * pulse,
    );
    objGlow.addColorStop(0, "rgba(255, 178, 72, 0.24)");
    objGlow.addColorStop(1, "rgba(255, 160, 64, 0)");
    ctx.fillStyle = objGlow;
    ctx.beginPath();
    ctx.arc(scenario.objective.x, scenario.objective.y, 120, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTerrain(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
): void {
  const { terrain } = scenario;
  const pal = THEME_PALETTES[terrain.theme];

  const grad = ctx.createRadialGradient(
    BATTLE_WORLD_WIDTH * 0.46,
    BATTLE_WORLD_HEIGHT * 0.5,
    40,
    BATTLE_WORLD_WIDTH * 0.5,
    BATTLE_WORLD_HEIGHT * 0.5,
    BATTLE_WORLD_WIDTH * 0.72,
  );
  grad.addColorStop(0, pal.bg[0]);
  grad.addColorStop(0.62, pal.bg[1]);
  grad.addColorStop(1, pal.bg[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, BATTLE_WORLD_WIDTH, BATTLE_WORLD_HEIGHT);

  if (state.phase2Triggered) {
    const glow = ctx.createRadialGradient(
      BATTLE_WORLD_WIDTH * 0.44,
      30,
      20,
      BATTLE_WORLD_WIDTH * 0.46,
      160,
      460,
    );
    glow.addColorStop(0, pal.phase2);
    glow.addColorStop(1, "rgba(255, 224, 130, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, BATTLE_WORLD_WIDTH, BATTLE_WORLD_HEIGHT);
  }

  ctx.save();
  ctx.strokeStyle = "rgba(92, 63, 37, 0.1)";
  ctx.lineWidth = 0.85;
  for (let gx = 160; gx < BATTLE_WORLD_WIDTH; gx += 160) {
    ctx.beginPath();
    ctx.moveTo(gx, 14);
    ctx.lineTo(gx, BATTLE_WORLD_HEIGHT - 14);
    ctx.stroke();
  }
  for (let gy = 140; gy < BATTLE_WORLD_HEIGHT; gy += 140) {
    ctx.beginPath();
    ctx.moveTo(14, gy);
    ctx.lineTo(BATTLE_WORLD_WIDTH - 14, gy);
    ctx.stroke();
  }

  ctx.fillStyle = pal.wash;
  ctx.beginPath();
  ctx.ellipse(480, 280, 325, 210, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(95, 65, 38, 0.28)";
  ctx.lineWidth = 1.15;
  for (const contour of terrain.contours ?? []) {
    tracePolyline(ctx, contour);
    ctx.stroke();
  }

  for (const poly of terrain.waterPolys ?? []) {
    tracePolyline(ctx, poly, true);
    ctx.fillStyle = pal.waterFill;
    ctx.fill();
    ctx.strokeStyle = pal.waterStroke;
    ctx.lineWidth = 1.9;
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 250, 238, 0.25)";
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }

  for (const road of terrain.roads ?? []) {
    ctx.save();
    tracePolyline(ctx, road);
    ctx.strokeStyle = "rgba(246, 232, 198, 0.58)";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.setLineDash([7, 5]);
    ctx.strokeStyle = "rgba(104, 70, 38, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }

  for (const wall of terrain.wallArcs ?? []) {
    const pts = wall.points;
    if (pts.length < 2) continue;
    ctx.save();
    if (wall.fill) {
      ctx.beginPath();
      if (wall.fill === "closed") {
        tracePolyline(ctx, pts, true);
      } else {
        const edgeX = wall.fill === "west" ? 0 : BATTLE_WORLD_WIDTH;
        ctx.moveTo(edgeX, 0);
        ctx.lineTo(pts[0]!.x, 0);
        for (const p of pts) ctx.lineTo(p.x, p.y);
        ctx.lineTo(edgeX, BATTLE_WORLD_HEIGHT);
        ctx.closePath();
      }
      ctx.fillStyle = pal.wallFill;
      ctx.fill();
    }
    if (wall.dashed) ctx.setLineDash([10, 8]);
    tracePolyline(ctx, pts, wall.fill === "closed");
    ctx.strokeStyle = wall.dashed ? "rgba(84, 59, 36, 0.45)" : pal.wallStroke;
    ctx.lineWidth = wall.dashed ? 2.1 : 3.0;
    ctx.stroke();
    ctx.restore();
  }

  drawScenicTerrainProps(ctx, state, scenario);

  ctx.font = '600 10px "Cinzel", Georgia, serif';
  ctx.textAlign = "center";
  for (const lbl of terrain.labels ?? []) {
    ctx.save();
    ctx.translate(lbl.x, lbl.y);
    if (lbl.rotate) ctx.rotate(lbl.rotate);
    ctx.fillStyle = lbl.tone === "water" ? pal.waterStroke : pal.ink;
    ctx.fillText(lbl.text, 0, 0);
    ctx.restore();
  }

  // Compass N indicator
  ctx.save();
  ctx.translate(132, 34);
  ctx.strokeStyle = "rgba(74, 50, 32, 0.5)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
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
  ctx.fillStyle = "#4a3220";
  ctx.fillText("N", 0, -14);
  ctx.restore();

  ctx.strokeStyle = "rgba(74, 49, 28, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(6, 6, BATTLE_WORLD_WIDTH - 12, BATTLE_WORLD_HEIGHT - 12);
  ctx.restore();
}

function drawObjectiveStructure(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
  ratio: number,
): void {
  const { objective } = scenario;
  const isAssault = objective.mode === "assault";

  if (objective.mode === "survive") {
    if (scenario.id === "skirmish-weathertop") {
      // Broken pillars + crackling watch-campfire
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const px = Math.cos(a) * (objective.radius - 6);
        const py = Math.sin(a) * (objective.radius - 6);
        ctx.fillStyle = "#7c7262";
        ctx.strokeStyle = "#33291f";
        ctx.lineWidth = 1;
        ctx.fillRect(px - 3, py - 9, 6, 11);
        ctx.strokeRect(px - 3, py - 9, 6, 11);
      }
      const flicker = 1 + Math.sin(state.elapsedSec * 14) * 0.2;
      ctx.fillStyle = "#e87822";
      ctx.beginPath();
      ctx.moveTo(-6, 3);
      ctx.quadraticCurveTo(0, -12 * flicker, 6, 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffd966";
      ctx.beginPath();
      ctx.arc(0, 0, 3.2 * flicker, 0, Math.PI * 2);
      ctx.fill();
    } else if (scenario.id === "fall-osgiliath") {
      // Shattered Osgiliath arches & masonry bridgehead
      ctx.fillStyle = "#918673";
      ctx.strokeStyle = "#332920";
      ctx.lineWidth = 1.3;
      ctx.fillRect(-16, -14, 9, 28);
      ctx.strokeRect(-16, -14, 9, 28);
      ctx.fillRect(7, -14, 9, 28);
      ctx.strokeRect(7, -14, 9, 28);
      ctx.fillStyle = "#c7ba9e";
      ctx.fillRect(-18, -17, 13, 5);
      ctx.fillRect(5, -17, 13, 5);
    } else {
      // Morannon Slag-hills standard & earthen breastwork
      ctx.fillStyle = "#6c533c";
      ctx.beginPath();
      ctx.ellipse(0, 3, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#291a10";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(0, -20);
      ctx.stroke();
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
    // 2.5D Obsidian Tower of Orthanc inside the Ring
    ctx.fillStyle = "rgba(18, 12, 10, 0.35)";
    ctx.beginPath();
    ctx.ellipse(3, 6, 17, 8, 0, 0, Math.PI * 2);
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
    return;
  }

  if (scenario.id === "breaking-fellowship") {
    // 2.5D Moored Elven Swan-Boats on the Anduin shingle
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

  // 2.5D Twin-Towered Stone Gatehouse (Minas Tirith, Hornburg, Moria East Gate, Ravenhill)
  const stoneMain = ratio > 0 ? (isAssault ? "#3b2321" : "#c7baa0") : "#281816";
  const stoneShadow = isAssault ? "#261412" : "#87775f";
  const trim = isAssault ? "#d95b43" : "#e4ba59";

  ctx.fillStyle = "rgba(25, 16, 10, 0.3)";
  ctx.beginPath();
  ctx.ellipse(2, 12, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gate arch
  ctx.fillStyle = stoneShadow;
  ctx.strokeStyle = "#2b1d12";
  ctx.lineWidth = 1.2;
  ctx.fillRect(-13, -10, 26, 22);
  ctx.strokeRect(-13, -10, 26, 22);

  // Twin flanking turrets
  ctx.fillStyle = stoneMain;
  ctx.fillRect(-16, -18, 9, 30);
  ctx.strokeRect(-16, -18, 9, 30);
  ctx.fillRect(7, -18, 9, 30);
  ctx.strokeRect(7, -18, 9, 30);

  // Crenellations & arch portal
  ctx.fillStyle = trim;
  ctx.fillRect(-17, -21, 11, 3);
  ctx.fillRect(6, -21, 11, 3);
  ctx.fillStyle = ratio > 0 ? "#24160f" : "#5e1c14";
  ctx.beginPath();
  ctx.arc(0, 12, 6, Math.PI, 0);
  ctx.fill();
}

function drawObjective(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
): void {
  const { objective } = scenario;
  const ratio = Math.max(0, state.objectiveHp / Math.max(1, state.objectiveMaxHp));

  ctx.save();
  ctx.translate(objective.x, objective.y);

  if (objective.mode === "survive") {
    ctx.beginPath();
    ctx.arc(0, 0, objective.radius, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(182, 134, 39, 0.14)";
    ctx.fill();
    ctx.strokeStyle = "#b68627";
    ctx.lineWidth = 1.8;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    drawObjectiveStructure(ctx, state, scenario, ratio);

    ctx.font = '700 9px "Cinzel", Georgia, serif';
    ctx.fillStyle = "#251910";
    ctx.textAlign = "center";
    ctx.fillText(objective.label.toUpperCase(), 0, objective.radius + 13);
    ctx.restore();
    return;
  }

  const isAssault = objective.mode === "assault";
  ctx.beginPath();
  ctx.arc(0, 0, objective.radius, 0, Math.PI * 2);
  ctx.fillStyle = isAssault
    ? "rgba(143, 36, 29, 0.16)"
    : ratio < 0.45
      ? "rgba(164, 42, 30, 0.16)"
      : "rgba(182, 134, 39, 0.12)";
  ctx.fill();
  ctx.strokeStyle = isAssault || ratio < 0.45 ? "#9c2820" : "#6c5238";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  drawObjectiveStructure(ctx, state, scenario, ratio);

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
  ctx.fillRect(-barW / 2 + 1, -objective.radius - 12, Math.max(0, (barW - 2) * ratio), barH - 2);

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
): void {
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.7;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.beginPath();
  if (ringRadius) {
    ctx.arc(x2, y2, ringRadius, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.arc(x2, y2, 4.8, 0, Math.PI * 2);
    ctx.fillStyle = "#e4ba59";
    ctx.fill();
    ctx.strokeStyle = "#251910";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

function drawOrders(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
): void {
  const companyById = new Map(state.companies.map((c) => [c.id, c]));
  for (const company of state.companies) {
    if (company.side !== "free" || company.hp <= 0 || !company.selected) continue;
    if (company.order.kind === "move") {
      drawOrderLine(
        ctx,
        company.x,
        company.y,
        company.order.target.x,
        company.order.target.y,
        "rgba(228, 186, 89, 0.9)",
      );
    } else if (company.order.kind === "attack") {
      const enemy = companyById.get(company.order.targetId);
      if (enemy && enemy.hp > 0) {
        drawOrderLine(
          ctx,
          company.x,
          company.y,
          enemy.x,
          enemy.y,
          "rgba(186, 46, 36, 0.9)",
          enemy.radius + 5,
        );
      }
    } else if (company.order.kind === "attack-objective") {
      drawOrderLine(
        ctx,
        company.x,
        company.y,
        scenario.objective.x,
        scenario.objective.y,
        "rgba(186, 46, 36, 0.9)",
        scenario.objective.radius + 5,
      );
    }
  }
}

function drawContouredSelectionRing(
  ctx: CanvasRenderingContext2D,
  company: BattleCompany,
  hovered: boolean,
): void {
  const padX = company.archetype === "cavalry" ? 13 : 10;
  const padY = company.archetype === "heavy" ? 15 : 11;
  const halfW = (company.radius + padX) * 0.88;
  const halfH = (company.radius + padY) * 0.72;

  ctx.save();
  ctx.rotate(company.facing);
  ctx.beginPath();
  roundRectPath(ctx, -halfW, -halfH, halfW * 2, halfH * 2, Math.min(halfW, halfH) * 0.72);

  if (company.selected) {
    const glowStroke =
      company.stance === "aggressive"
        ? "#e87846"
        : company.stance === "defensive"
          ? "#69b0f2"
          : "#f0c85c";
    const glowFill =
      company.stance === "aggressive"
        ? "rgba(232, 120, 70, 0.16)"
        : company.stance === "defensive"
          ? "rgba(96, 166, 232, 0.16)"
          : "rgba(228, 186, 89, 0.17)";
    ctx.fillStyle = glowFill;
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 245, 204, 0.55)";
    ctx.lineWidth = 4.2;
    ctx.stroke();
    ctx.strokeStyle = glowStroke;
    ctx.lineWidth = 2.0;
    ctx.stroke();

    // Front-rank stance signifier arc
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
      company.side === "free" ? "rgba(228, 186, 89, 0.72)" : "rgba(186, 46, 36, 0.78)";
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
  ctx.beginPath();
  ctx.moveTo(-dir * 3, 1);
  ctx.lineTo(-dir * 3, -22);
  ctx.stroke();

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
): void {
  const visual: BattleUnitVisualKind = company.visual;
  const isMoving = company.order.kind !== "hold" || company.chargeDistance > 2;
  const bob = Math.sin(elapsedSec * (isMoving ? 10.5 : 3.2) + index * 1.65) * (isMoving ? 1.2 : 0.35);
  const scale = company.isHero ? 1.24 : 1.0;

  ctx.save();
  ctx.translate(wx, wy);

  // Crisp ground shadow
  ctx.fillStyle = "rgba(25, 16, 10, 0.24)";
  const shadowRx =
    visual === "troll" || visual === "ent" || visual === "ent-hurler"
      ? 9
      : company.archetype === "cavalry"
        ? 7.5
        : 4.5;
  ctx.beginPath();
  ctx.ellipse(0, 2.5, shadowRx, shadowRx * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();

  if (company.isHero) {
    ctx.strokeStyle = company.side === "free" ? "rgba(242, 193, 78, 0.6)" : "rgba(180, 62, 52, 0.65)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 2.2, shadowRx + 2.5, (shadowRx + 2.5) * 0.48, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.translate(0, -bob);
  ctx.scale(scale, scale);

  if (isBannerBearer) {
    drawFactionStandard(ctx, dir, elapsedSec, palette);
  }

  if (visual === "eagle") {
    const flap = Math.sin(elapsedSec * 9.5 + index * 1.1) * 5.2;
    ctx.translate(0, -9);
    // Outstretched sweeping wings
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
    // Golden head & beak
    ctx.fillStyle = "#d9b468";
    ctx.beginPath();
    ctx.arc(dir * 2.5, -2.5, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (visual === "ent" || visual === "ent-hurler" || visual === "huorn") {
    const h = visual === "huorn" ? 16 : 21;
    // Gnarled wooden trunk & root legs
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
    // Leafy mossy canopy
    ctx.fillStyle = visual === "huorn" ? "#264724" : "#446e36";
    ctx.beginPath();
    ctx.arc(0, -h + 3, 6.8, 0, Math.PI * 2);
    ctx.arc(-4.5, -h + 5, 4.2, 0, Math.PI * 2);
    ctx.arc(4.5, -h + 5, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Glowing amber eyes for Ents
    if (visual !== "huorn") {
      ctx.fillStyle = "#f2b844";
      ctx.fillRect(dir * 0.5 - 1.5, -h + 6, 1.4, 1.4);
      ctx.fillRect(dir * 0.5 + 1, -h + 6, 1.4, 1.4);
    }
    if (visual === "ent-hurler") {
      ctx.fillStyle = "#8c877c";
      ctx.strokeStyle = "#33302b";
      ctx.beginPath();
      ctx.arc(dir * 4.5, -h + 1, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (visual === "troll") {
    // Towering Olog-hai armored Siege Troll
    ctx.fillStyle = "#5c5752";
    ctx.strokeStyle = "#1c1715";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, -7, 6.8, 8.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Iron breastplate & spiked pauldrons
    ctx.fillStyle = "#2d2626";
    ctx.fillRect(-5.5, -11, 11, 6.5);
    ctx.strokeRect(-5.5, -11, 11, 6.5);
    // Troll head
    ctx.fillStyle = "#6d665f";
    ctx.beginPath();
    ctx.arc(dir * 1, -15, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Massive war-hammer
    ctx.strokeStyle = "#241913";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(dir * 4, -5);
    ctx.lineTo(dir * 8, -17);
    ctx.stroke();
    ctx.fillStyle = "#363336";
    ctx.fillRect(dir * 8 - 3.2, -20, 6.4, 4);
  } else if (
    visual === "rohan-cavalry" ||
    visual === "gandalf-mounted" ||
    visual === "dwarf-cavalry" ||
    visual === "nazgul-mounted" ||
    visual === "warg-rider"
  ) {
    // 2.5D Mount (Horse, White Shadowfax, Mountain Ram, Black Steed, or Shaggy Warg)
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

    // Legs
    ctx.strokeStyle = "#26180f";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-4, -1);
    ctx.lineTo(-5.5 - gallop, 2.2);
    ctx.moveTo(4, -1);
    ctx.lineTo(5.5 + gallop, 2.2);
    ctx.stroke();

    // Mount body & neck/head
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

    // Rider torso & cloak
    ctx.fillStyle = visual === "gandalf-mounted" ? "#faf7ee" : palette.fill;
    ctx.strokeStyle = palette.stroke;
    ctx.beginPath();
    ctx.roundRect(-2.6, -11.5, 5.2, 6.8, 1.8);
    ctx.fill();
    ctx.stroke();

    // Rider head / helm / hood
    ctx.fillStyle =
      visual === "gandalf-mounted"
        ? "#d9d4c8"
        : visual === "nazgul-mounted"
          ? "#18161a"
          : palette.trim;
    ctx.beginPath();
    ctx.arc(0, -13.2, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rider weapon (Glowing Staff, Lance, Orcrist, or Morgul Blade)
    if (visual === "gandalf-mounted") {
      ctx.strokeStyle = "#e8d6b3";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(dir * 3, -6);
      ctx.lineTo(dir * 5, -20);
      ctx.stroke();
      ctx.fillStyle = "#fff6cc";
      ctx.beginPath();
      ctx.arc(dir * 5, -20.5, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (visual !== "warg-rider") {
      ctx.strokeStyle = visual === "nazgul-mounted" ? "#9cb0bd" : "#d9cbb3";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-dir * 2, -8);
      ctx.lineTo(dir * 9, -14.5);
      ctx.stroke();
    }
  } else {
    // 2.5D Upright Foot Soldier / Ranger / Hobbit / Uruk / Nazgûl / Witch-king
    const isShort = visual === "hobbit-watch" || visual === "goblin-infantry";
    const isTall =
      visual === "uruk-pike" ||
      visual === "uruk-berserker" ||
      visual === "witch-king" ||
      visual === "hero-champion";
    const bodyH = isShort ? 6.5 : isTall ? 10 : 8.2;
    const bodyW = visual === "dwarf-infantry" || visual === "dwarf-heavy" ? 6.4 : 4.8;

    // Tunic / Cloak / Armor
    ctx.fillStyle = visual === "witch-king" ? "#1d1b22" : palette.fill;
    ctx.strokeStyle = visual === "witch-king" ? "#7a8c9e" : palette.stroke;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.roundRect(-bodyW / 2, -bodyH, bodyW, bodyH + 1, 1.6);
    ctx.fill();
    ctx.stroke();

    // Head / Helm / Crown
    const headY = -bodyH - 2.1;
    if (visual === "witch-king") {
      ctx.fillStyle = "#141218";
      ctx.beginPath();
      ctx.arc(0, headY, 2.6, 0, Math.PI * 2);
      ctx.fill();
      // Jagged Iron Crown spikes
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
    } else {
      ctx.fillStyle =
        visual === "nazgul-foot"
          ? "#18161a"
          : visual === "hobbit-watch"
            ? "#8c613e"
            : palette.trim;
      ctx.beginPath();
      ctx.arc(0, headY, isShort ? 2.0 : 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Gondor winged crest
      if (visual === "gondor-infantry" || visual === "gondor-archer") {
        ctx.strokeStyle = "#e6eef6";
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(-1.2, headY - 1.5);
        ctx.lineTo(-2.2, headY - 4.2);
        ctx.moveTo(1.2, headY - 1.5);
        ctx.lineTo(2.2, headY - 4.2);
        ctx.stroke();
      }
    }

    // Shield (infantry / heavy / hero)
    if (
      visual === "gondor-infantry" ||
      visual === "rohan-infantry" ||
      visual === "dwarf-infantry" ||
      visual === "dale-infantry" ||
      visual === "orc-infantry" ||
      visual === "uruk-pike" ||
      visual === "dunland-infantry" ||
      visual === "hero-champion"
    ) {
      ctx.fillStyle =
        visual === "gondor-infantry"
          ? "#1c2836"
          : visual === "orc-infantry" || visual === "uruk-pike"
            ? "#2d1d1c"
            : palette.trim;
      ctx.strokeStyle = palette.stroke;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.ellipse(dir * 3.1, -bodyH * 0.52, 1.9, 3.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Weapon silhouette
    if (
      visual === "gondor-archer" ||
      visual === "ranger-archer" ||
      visual === "elf-archer" ||
      visual === "orc-archer" ||
      visual === "haradrim-archer" ||
      visual === "easterling-archer"
    ) {
      ctx.strokeStyle = visual === "elf-archer" ? "#e5c368" : "#6c4824";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(dir * 2.5, -bodyH * 0.65, 4.6, dir > 0 ? -1.1 : Math.PI - 1.1, dir > 0 ? 1.1 : Math.PI + 1.1);
      ctx.stroke();
    } else if (visual === "uruk-crossbow") {
      ctx.strokeStyle = "#3b3c42";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(dir * 1, -bodyH * 0.65);
      ctx.lineTo(dir * 6, -bodyH * 0.65);
      ctx.moveTo(dir * 5.2, -bodyH * 0.65 - 3);
      ctx.lineTo(dir * 5.2, -bodyH * 0.65 + 3);
      ctx.stroke();
    } else if (visual === "firebrand") {
      ctx.strokeStyle = "#4d3119";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(dir * 2, -bodyH * 0.45);
      ctx.lineTo(dir * 4.5, -bodyH - 4.5);
      ctx.stroke();
      const flame = 2.2 + Math.sin(elapsedSec * 16 + index) * 0.7;
      ctx.fillStyle = "#ff8528";
      ctx.beginPath();
      ctx.arc(dir * 4.5, -bodyH - 5.5, flame, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffe57f";
      ctx.beginPath();
      ctx.arc(dir * 4.5, -bodyH - 5.5, flame * 0.52, 0, Math.PI * 2);
      ctx.fill();
    } else if (visual === "uruk-pike" || visual === "gondor-infantry" || visual === "rohan-infantry" || visual === "dale-infantry") {
      const pikeLen = visual === "uruk-pike" ? 19 : 14;
      ctx.strokeStyle = "#4d3822";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-dir * 1.5, -2);
      ctx.lineTo(dir * 4.5, -pikeLen);
      ctx.stroke();
      ctx.fillStyle = "#d5dfe6";
      ctx.beginPath();
      ctx.arc(dir * 4.5, -pikeLen, 1.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Sword / Axe / Morningstar
      ctx.strokeStyle = visual === "witch-king" ? "#7a8c9e" : "#cad4dc";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(dir * 2.2, -bodyH * 0.55);
      ctx.lineTo(dir * 6.2, -bodyH - 3.5);
      ctx.stroke();
    }
  }

  // Crisp combat hit-spark rim instead of turning the unit into a flat white blob
  if (company.hitFlashTimer > 0) {
    ctx.strokeStyle = "rgba(255, 224, 130, 0.92)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -6, 7.2, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawCompany(
  ctx: CanvasRenderingContext2D,
  company: BattleCompany,
  state: BattleState,
  hovered: boolean,
): void {
  const palette = FACTION_PALETTE[company.faction];
  const hpRatio = Math.max(0, company.hp / company.maxHp);
  const hornActive = company.side === "free" && state.abilities.horn.activeRemainingSec > 0;
  const shieldActive =
    company.side === "free" && state.abilities["shield-wall"].activeRemainingSec > 0;

  ctx.save();
  ctx.translate(company.x, company.y);

  // Subtle formation ground disc
  ctx.beginPath();
  ctx.ellipse(0, 3, company.radius + 2, company.radius * 0.72, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(37, 25, 16, 0.11)";
  ctx.fill();

  if (hornActive) {
    ctx.beginPath();
    ctx.arc(0, 0, company.radius + 8, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(228, 186, 89, 0.78)";
    ctx.lineWidth = 1.9;
    ctx.stroke();
  }
  if (shieldActive) {
    ctx.beginPath();
    ctx.arc(0, 0, company.radius + 5, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(74, 134, 184, 0.88)";
    ctx.lineWidth = 2.1;
    ctx.stroke();
  }

  if (company.selected || hovered) {
    drawContouredSelectionRing(ctx, company, hovered);
  }

  // Project rotated soldier offsets into world-relative upright 2.5D coordinates and Y-sort
  const cos = Math.cos(company.facing);
  const sin = Math.sin(company.facing);
  const dir = cos >= -0.05 ? 1 : -1;
  const visibleCount = Math.min(company.soldiers, company.soldierOffsets.length);
  const projected = Array.from({ length: visibleCount }, (_, i) => {
    const pt = company.soldierOffsets[i]!;
    return {
      i,
      wx: pt.x * cos - pt.y * sin,
      wy: pt.x * sin + pt.y * cos,
    };
  }).sort((a, b) => a.wy - b.wy);

  const hasStandard =
    visibleCount >= 2 &&
    company.visual !== "eagle" &&
    company.visual !== "ent" &&
    company.visual !== "ent-hurler" &&
    company.visual !== "huorn" &&
    company.visual !== "troll";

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
    );
  }

  // Clean dynamically measured nameplate & HP bar
  ctx.font = '700 8.5px "Cinzel", Georgia, serif';
  const measuredW =
    typeof ctx.measureText === "function" ? ctx.measureText(company.shortName).width : company.shortName.length * 5.2;
  const stanceTagWidth = company.side === "free" && company.stance !== "battle" ? 9 : 0;
  const badgeW = Math.max(58, Math.ceil(measuredW + 24 + stanceTagWidth));
  const badgeH = 15;
  const badgeY = -company.radius - 18;

  ctx.fillStyle = palette.bannerBg;
  ctx.strokeStyle = company.selected ? "#e4ba59" : palette.bannerBorder;
  ctx.lineWidth = company.selected ? 1.6 : 1.1;
  ctx.beginPath();
  roundRectPath(ctx, -badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH, 3);
  ctx.fill();
  ctx.stroke();

  drawArchetypeGlyph(ctx, company.archetype, -badgeW / 2 + 8, badgeY, palette.bannerText);

  ctx.fillStyle = palette.bannerText;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(company.shortName, -badgeW / 2 + 16, badgeY + 0.5);

  if (company.side === "free" && company.stance !== "battle") {
    ctx.fillStyle = company.stance === "aggressive" ? "#b83b22" : "#285d8f";
    ctx.beginPath();
    ctx.arc(badgeW / 2 - 6, badgeY, 2.7, 0, Math.PI * 2);
    ctx.fill();
  }

  const hpY = badgeY + badgeH / 2 + 2;
  ctx.fillStyle = "rgba(29, 20, 14, 0.85)";
  ctx.fillRect(-badgeW / 2, hpY, badgeW, 3.5);
  ctx.fillStyle =
    company.side === "free" ? (hpRatio > 0.4 ? "#5d9244" : "#d6942a") : "#c6392d";
  ctx.fillRect(-badgeW / 2 + 0.5, hpY + 0.5, Math.max(0, (badgeW - 1) * hpRatio), 2.5);
  ctx.restore();
}

function drawProjectiles(ctx: CanvasRenderingContext2D, state: BattleState): void {
  for (const proj of state.projectiles) {
    const t = Math.max(0, Math.min(1, proj.progress));
    const prevT = Math.max(0, t - 0.08);
    const arc = proj.targetId === "__fx__" ? 44 : 26;
    const x = proj.startX + (proj.targetX - proj.startX) * t;
    const y = proj.startY + (proj.targetY - proj.startY) * t - Math.sin(t * Math.PI) * arc;
    const px = proj.startX + (proj.targetX - proj.startX) * prevT;
    const py =
      proj.startY + (proj.targetY - proj.startY) * prevT - Math.sin(prevT * Math.PI) * arc;

    ctx.save();
    ctx.strokeStyle = proj.side === "free" ? "#2e1f12" : "#5e1510";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(x, y);
    ctx.stroke();

    ctx.fillStyle = proj.side === "free" ? "#e4ba59" : "#cf4032";
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawEffects(ctx: CanvasRenderingContext2D, state: BattleState): void {
  for (const fx of state.effects) {
    const p = Math.max(0, Math.min(1, fx.ageSec / fx.durationSec));
    ctx.save();
    ctx.globalAlpha = 1 - p;
    if (fx.kind === "heal-ring") {
      const targetR = fx.radius ?? 95;
      const r = targetR * (0.35 + p * 0.65);
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(126, 217, 87, 0.16)";
      ctx.fill();
      ctx.strokeStyle = "#92ea6b";
      ctx.lineWidth = 2.6 * (1 - p * 0.45);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, r * 0.62, 0, Math.PI * 2);
      ctx.strokeStyle = "#f2d675";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else if (fx.kind === "volley-rain") {
      const targetR = fx.radius ?? 88;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, targetR * (0.85 + p * 0.15), 0, Math.PI * 2);
      ctx.strokeStyle = "#d95b43";
      ctx.lineWidth = 2.2 * (1 - p * 0.5);
      ctx.stroke();
      for (let k = 0; k < 5; k++) {
        const ang = (k / 5) * Math.PI * 2 + p * 0.8;
        const dx = Math.cos(ang) * targetR * 0.48;
        const dy = Math.sin(ang) * targetR * 0.42;
        ctx.strokeStyle = "#f4ca62";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(fx.x + dx - 8, fx.y + dy - 18 * (1 - p));
        ctx.lineTo(fx.x + dx, fx.y + dy);
        ctx.stroke();
      }
    } else if (fx.kind === "charge-dust") {
      ctx.fillStyle = "rgba(214, 191, 148, 0.55)";
      ctx.beginPath();
      ctx.arc(fx.x - 4 * p, fx.y + 1, 3 + p * 6, 0, Math.PI * 2);
      ctx.arc(fx.x + 5 * p, fx.y - 1, 2.2 + p * 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === "ripple" || fx.kind === "spawn" || fx.kind === "horn-wave") {
      const r = fx.kind === "horn-wave" ? 18 + p * 240 : (fx.radius ?? 6 + p * 22);
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, r, 0, Math.PI * 2);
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
  interaction: BattleRenderInteraction,
): void {
  const powerId = interaction.aimingPower;
  const pt = interaction.hoverWorldPoint;
  if (!powerId || !pt) return;
  const power = state.powers[powerId];
  const r = power?.radius ?? 90;
  const isHeal = powerId === "heal-ring";

  ctx.save();
  ctx.translate(pt.x, pt.y);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = isHeal ? "rgba(126, 217, 87, 0.16)" : "rgba(217, 74, 52, 0.16)";
  ctx.fill();
  ctx.strokeStyle = isHeal ? "#7ee259" : "#e36044";
  ctx.lineWidth = 2.2;
  ctx.setLineDash([7, 4]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = isHeal ? "#e4ba59" : "#ffd27a";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.lineTo(10, 0);
  ctx.moveTo(0, -10);
  ctx.lineTo(0, 10);
  ctx.stroke();
  ctx.restore();
}

function drawMarquee(ctx: CanvasRenderingContext2D, rect: BattleRect | null): void {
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

export function renderBattleCanvas(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
  interaction: BattleRenderInteraction,
): void {
  drawTerrain(ctx, state, scenario);
  drawObjective(ctx, state, scenario);
  drawOrders(ctx, state, scenario);

  const sorted = state.companies.filter((c) => c.hp > 0).sort((a, b) => a.y - b.y);
  for (const company of sorted) {
    drawCompany(ctx, company, state, interaction.hoveredCompanyId === company.id);
  }

  drawProjectiles(ctx, state);
  drawEffects(ctx, state);
  drawAimReticle(ctx, state, interaction);
  drawMarquee(ctx, interaction.marqueeRect);
}

/** Lightweight tactical Palantír circular minimap renderer. */
export function renderBattleMinimap(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
  size: number,
): void {
  const half = size / 2;
  const sx = size / BATTLE_WORLD_WIDTH;
  const sy = size / BATTLE_WORLD_HEIGHT;

  ctx.save();
  ctx.clearRect(0, 0, size, size);
  ctx.beginPath();
  ctx.arc(half, half, half - 1, 0, Math.PI * 2);
  ctx.clip();

  const bg = ctx.createRadialGradient(half, half * 0.85, 6, half, half, half);
  bg.addColorStop(0, "#2c2218");
  bg.addColorStop(0.7, "#1a130d");
  bg.addColorStop(1, "#0f0a06");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Faint water & wall landmarks
  for (const poly of scenario.terrain.waterPolys ?? []) {
    if (poly.length === 0) continue;
    ctx.beginPath();
    ctx.moveTo(poly[0]!.x * sx, poly[0]!.y * sy);
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i]!.x * sx, poly[i]!.y * sy);
    ctx.closePath();
    ctx.fillStyle = "rgba(74, 118, 134, 0.45)";
    ctx.fill();
  }
  for (const road of scenario.terrain.roads ?? []) {
    if (road.length < 2) continue;
    ctx.beginPath();
    ctx.moveTo(road[0]!.x * sx, road[0]!.y * sy);
    for (let i = 1; i < road.length; i++) ctx.lineTo(road[i]!.x * sx, road[i]!.y * sy);
    ctx.strokeStyle = "rgba(218, 186, 120, 0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Objective diamond
  const ox = scenario.objective.x * sx;
  const oy = scenario.objective.y * sy;
  ctx.fillStyle = scenario.objective.mode === "assault" ? "#d94f3d" : "#f0c44d";
  ctx.beginPath();
  ctx.moveTo(ox, oy - 4.5);
  ctx.lineTo(ox + 4.5, oy);
  ctx.lineTo(ox, oy + 4.5);
  ctx.lineTo(ox - 4.5, oy);
  ctx.closePath();
  ctx.fill();

  // Active spell/horn pulses
  for (const fx of state.effects) {
    if (fx.kind !== "heal-ring" && fx.kind !== "volley-rain" && fx.kind !== "horn-wave") continue;
    const p = Math.max(0, Math.min(1, fx.ageSec / fx.durationSec));
    ctx.strokeStyle =
      fx.kind === "heal-ring"
        ? "rgba(130, 224, 92, 0.75)"
        : fx.kind === "volley-rain"
          ? "rgba(227, 96, 68, 0.75)"
          : "rgba(240, 196, 77, 0.75)";
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = 1 - p;
    ctx.beginPath();
    ctx.arc(fx.x * sx, fx.y * sy, (fx.radius ?? 60) * sx * (0.4 + 0.6 * p), 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Company blips
  for (const c of state.companies) {
    if (c.hp <= 0) continue;
    const cx = c.x * sx;
    const cy = c.y * sy;
    const r = c.isHero ? 3.8 : 2.9;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = c.side === "free" ? "#6ec0f5" : "#db4b3e";
    ctx.fill();
    if (c.selected) {
      ctx.strokeStyle = "#ffe28a";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  // Subtle bronze vignette
  ctx.strokeStyle = "rgba(228, 186, 89, 0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(half, half, half - 1, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
