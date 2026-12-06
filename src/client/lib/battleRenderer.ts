import { BATTLE_WORLD_HEIGHT, BATTLE_WORLD_WIDTH } from "../data/battleScenarios.ts";
import type {
  BattleArchetype,
  BattleCompany,
  BattleFactionTag,
  BattleScenario,
  BattleState,
  BattleTerrainTheme,
  Point,
} from "../data/types.ts";
import type { BattleRect } from "./battleSim.ts";

export interface BattleRenderInteraction {
  hoveredCompanyId: string | null;
  marqueeRect: BattleRect | null;
}

const FACTION_PALETTE: Record<
  BattleFactionTag,
  { fill: string; stroke: string; bannerBg: string; bannerBorder: string; bannerText: string }
> = {
  gondor: { fill: "#264d6e", stroke: "#172d42", bannerBg: "#eef4f8", bannerBorder: "#264d6e", bannerText: "#172d42" },
  rohan: { fill: "#416c34", stroke: "#233c1b", bannerBg: "#f5f1e0", bannerBorder: "#416c34", bannerText: "#243b1b" },
  elves: { fill: "#2d6a6b", stroke: "#163b3c", bannerBg: "#eaf5f4", bannerBorder: "#2d6a6b", bannerText: "#163b3c" },
  dwarves: { fill: "#8a5a2b", stroke: "#472b11", bannerBg: "#f7efe2", bannerBorder: "#8a5a2b", bannerText: "#472b11" },
  "free-peoples": { fill: "#8b6914", stroke: "#473408", bannerBg: "#faf3de", bannerBorder: "#8b6914", bannerText: "#473408" },
  shadow: { fill: "#8f241d", stroke: "#36120f", bannerBg: "#2e1a18", bannerBorder: "#9c2820", bannerText: "#f6ead0" },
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
  }
> = {
  meadow: {
    bg: ["#f5e9ce", "#ebd5ad", "#cfb07e"],
    wash: "rgba(130, 148, 86, 0.14)",
    phase2: "rgba(255, 224, 130, 0.28)",
    waterFill: "rgba(128, 152, 148, 0.64)",
    waterStroke: "#3f5356",
    wallFill: "#dfd2b4",
    wallStroke: "#4d3521",
    ink: "rgba(72, 48, 28, 0.68)",
  },
  night: {
    bg: ["#dfd8c8", "#c8bea8", "#a49882"],
    wash: "rgba(56, 72, 102, 0.14)",
    phase2: "rgba(255, 222, 128, 0.28)",
    waterFill: "rgba(86, 114, 130, 0.62)",
    waterStroke: "#2b414d",
    wallFill: "#c4baa6",
    wallStroke: "#362a20",
    ink: "rgba(44, 38, 32, 0.72)",
  },
  mountain: {
    bg: ["#f0e7d4", "#dfd0b2", "#bfa782"],
    wash: "rgba(110, 118, 96, 0.16)",
    phase2: "rgba(242, 206, 122, 0.24)",
    waterFill: "rgba(116, 146, 150, 0.64)",
    waterStroke: "#385258",
    wallFill: "#cfc1a8",
    wallStroke: "#453322",
    ink: "rgba(68, 48, 30, 0.7)",
  },
  ash: {
    bg: ["#e4d4ba", "#ccb593", "#9f8464"],
    wash: "rgba(88, 62, 46, 0.19)",
    phase2: "rgba(255, 212, 118, 0.25)",
    waterFill: "rgba(104, 112, 104, 0.6)",
    waterStroke: "#3c3b36",
    wallFill: "#9e8872",
    wallStroke: "#332218",
    ink: "rgba(58, 36, 22, 0.72)",
  },
  flood: {
    bg: ["#eee4cb", "#dbc8a3", "#b8a074"],
    wash: "rgba(92, 136, 138, 0.16)",
    phase2: "rgba(116, 186, 208, 0.26)",
    waterFill: "rgba(110, 154, 168, 0.66)",
    waterStroke: "#335866",
    wallFill: "#c8bca4",
    wallStroke: "#443628",
    ink: "rgba(64, 46, 28, 0.7)",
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
  ctx.strokeStyle = "rgba(92, 63, 37, 0.11)";
  ctx.lineWidth = 0.9;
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
  ctx.ellipse(480, 280, 320, 210, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(95, 65, 38, 0.28)";
  ctx.lineWidth = 1.1;
  for (const contour of terrain.contours ?? []) {
    tracePolyline(ctx, contour);
    ctx.stroke();
  }

  for (const poly of terrain.waterPolys ?? []) {
    tracePolyline(ctx, poly, true);
    ctx.fillStyle = pal.waterFill;
    ctx.fill();
    ctx.strokeStyle = pal.waterStroke;
    ctx.lineWidth = 1.7;
    ctx.stroke();
  }

  for (const road of terrain.roads ?? []) {
    ctx.save();
    tracePolyline(ctx, road);
    ctx.strokeStyle = "rgba(246, 232, 198, 0.56)";
    ctx.lineWidth = 9;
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
    ctx.strokeStyle = wall.dashed ? "rgba(84, 59, 36, 0.42)" : pal.wallStroke;
    ctx.lineWidth = wall.dashed ? 2.1 : 2.4;
    ctx.stroke();
    ctx.restore();
  }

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

    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#f2c14e";
    ctx.fill();
    ctx.strokeStyle = "#3a2515";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.font = '700 9px "Cinzel", Georgia, serif';
    ctx.fillStyle = "#251910";
    ctx.textAlign = "center";
    ctx.fillText(objective.label.toUpperCase(), 0, -objective.radius - 8);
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

  ctx.fillStyle = ratio > 0 ? (isAssault ? "#361916" : "#433122") : "#22100e";
  ctx.strokeStyle = isAssault ? "#d95b43" : "#e4ba59";
  ctx.lineWidth = 1.4;
  ctx.fillRect(-9, -18, 18, 36);
  ctx.strokeRect(-9, -18, 18, 36);

  const barW = 56;
  const barH = 5;
  ctx.fillStyle = "rgba(29, 20, 14, 0.82)";
  ctx.fillRect(-barW / 2, -objective.radius - 12, barW, barH);
  ctx.fillStyle = isAssault
    ? "#c6392d"
    : ratio > 0.5
      ? "#5a8c45"
      : ratio > 0.25
        ? "#d49b35"
        : "#b83024";
  ctx.fillRect(-barW / 2 + 1, -objective.radius - 11, Math.max(0, (barW - 2) * ratio), barH - 2);

  ctx.font = '700 9px "Cinzel", Georgia, serif';
  ctx.fillStyle = "#251910";
  ctx.textAlign = "center";
  ctx.fillText(objective.label.toUpperCase(), 0, -objective.radius - 18);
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
  ctx.lineWidth = 1.6;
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
    ctx.arc(x2, y2, 4.5, 0, Math.PI * 2);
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
        "rgba(182, 134, 39, 0.85)",
      );
    } else if (company.order.kind === "attack") {
      const enemy = companyById.get(company.order.targetId);
      if (enemy && enemy.hp > 0) {
        drawOrderLine(ctx, company.x, company.y, enemy.x, enemy.y, "rgba(156, 40, 32, 0.88)", enemy.radius + 5);
      }
    } else if (company.order.kind === "attack-objective") {
      drawOrderLine(
        ctx,
        company.x,
        company.y,
        scenario.objective.x,
        scenario.objective.y,
        "rgba(156, 40, 32, 0.88)",
        scenario.objective.radius + 5,
      );
    }
  }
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

  ctx.beginPath();
  ctx.ellipse(0, 3, company.radius + 2, company.radius * 0.72, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(37, 25, 16, 0.12)";
  ctx.fill();

  if (hornActive) {
    ctx.beginPath();
    ctx.arc(0, 0, company.radius + 7, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(228, 186, 89, 0.72)";
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
  if (shieldActive) {
    ctx.beginPath();
    ctx.arc(0, 0, company.radius + 4, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(58, 101, 133, 0.85)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  if (company.selected) {
    ctx.beginPath();
    ctx.arc(0, 0, company.radius + 3, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(228, 186, 89, 0.18)";
    ctx.fill();
    ctx.strokeStyle = "#e4ba59";
    ctx.lineWidth = 2.2;
    ctx.stroke();
  } else if (hovered) {
    ctx.beginPath();
    ctx.arc(0, 0, company.radius + 3, 0, Math.PI * 2);
    ctx.strokeStyle =
      company.side === "free" ? "rgba(228, 186, 89, 0.65)" : "rgba(156, 40, 32, 0.72)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.save();
  ctx.rotate(company.facing);
  const dotRadius =
    company.archetype === "heavy" ? 6.4 : company.archetype === "cavalry" ? 4.0 : 3.3;

  const visibleCount = Math.min(company.soldiers, company.soldierOffsets.length);
  for (let i = 0; i < visibleCount; i++) {
    const pt = company.soldierOffsets[i]!;
    ctx.beginPath();
    if (company.archetype === "cavalry") {
      ctx.ellipse(pt.x, pt.y, dotRadius + 1.4, dotRadius - 0.8, 0, 0, Math.PI * 2);
    } else {
      ctx.arc(pt.x, pt.y, dotRadius, 0, Math.PI * 2);
    }
    ctx.fillStyle = company.hitFlashTimer > 0 ? "#fff3cf" : palette.fill;
    ctx.fill();
    ctx.strokeStyle = palette.stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();

  const badgeY = -company.radius - 13;
  const badgeW = 64;
  const badgeH = 15;

  ctx.fillStyle = palette.bannerBg;
  ctx.strokeStyle = company.selected ? "#e4ba59" : palette.bannerBorder;
  ctx.lineWidth = company.selected ? 1.6 : 1.1;
  ctx.beginPath();
  roundRectPath(ctx, -badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH, 3);
  ctx.fill();
  ctx.stroke();

  drawArchetypeGlyph(ctx, company.archetype, -badgeW / 2 + 8, badgeY, palette.bannerText);

  ctx.font = '700 8.5px "Cinzel", Georgia, serif';
  ctx.fillStyle = palette.bannerText;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(company.shortName, -badgeW / 2 + 16, badgeY + 0.5);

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
    const x = proj.startX + (proj.targetX - proj.startX) * t;
    const y = proj.startY + (proj.targetY - proj.startY) * t - Math.sin(t * Math.PI) * 26;
    const px = proj.startX + (proj.targetX - proj.startX) * prevT;
    const py =
      proj.startY + (proj.targetY - proj.startY) * prevT - Math.sin(prevT * Math.PI) * 26;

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
    if (fx.kind === "ripple" || fx.kind === "spawn" || fx.kind === "horn-wave") {
      const r = fx.kind === "horn-wave" ? 18 + p * 240 : 6 + p * 22;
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
  drawMarquee(ctx, interaction.marqueeRect);
}
