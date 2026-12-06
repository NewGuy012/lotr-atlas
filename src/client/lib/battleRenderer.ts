import {
  BATTLE_WORLD_HEIGHT,
  BATTLE_WORLD_WIDTH,
} from "../data/battleScenarios.ts";
import type {
  BattleArchetype,
  BattleCompany,
  BattleScenario,
  BattleState,
  Point,
} from "../data/types.ts";
import type { BattleRect } from "./battleSim.ts";

export interface BattleRenderInteraction {
  hoveredCompanyId: string | null;
  marqueeRect: BattleRect | null;
}

const FACTION_PALETTE = {
  gondor: {
    fill: "#264d6e",
    stroke: "#172d42",
    bannerBg: "#eef4f8",
    bannerBorder: "#264d6e",
    bannerText: "#172d42",
  },
  rohan: {
    fill: "#416c34",
    stroke: "#233c1b",
    bannerBg: "#f5f1e0",
    bannerBorder: "#416c34",
    bannerText: "#243b1b",
  },
  shadow: {
    fill: "#8f241d",
    stroke: "#36120f",
    bannerBg: "#2e1a18",
    bannerBorder: "#9c2820",
    bannerText: "#f6ead0",
  },
} as const;

function tracePolyline(ctx: CanvasRenderingContext2D, points: Point[]): void {
  if (points.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(points[0]!.x, points[0]!.y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i]!.x, points[i]!.y);
  }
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
    // Shield emblem
    ctx.beginPath();
    ctx.moveTo(-3.5, -4);
    ctx.lineTo(3.5, -4);
    ctx.lineTo(3.5, 0.5);
    ctx.quadraticCurveTo(0, 4.5, 0, 4.5);
    ctx.quadraticCurveTo(0, 4.5, -3.5, 0.5);
    ctx.closePath();
    ctx.stroke();
  } else if (archetype === "archers") {
    // Bow & arrow
    ctx.beginPath();
    ctx.arc(-1, 0, 4.2, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3.2, 0);
    ctx.lineTo(4.2, 0);
    ctx.stroke();
  } else if (archetype === "cavalry") {
    // Forward lance chevron
    ctx.beginPath();
    ctx.moveTo(-3.5, -3.5);
    ctx.lineTo(2, 0);
    ctx.lineTo(-3.5, 3.5);
    ctx.moveTo(0.5, -3.5);
    ctx.lineTo(4.2, 0);
    ctx.lineTo(0.5, 3.5);
    ctx.stroke();
  } else {
    // Heavy Troll skull/mace diamond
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
  // Base aged parchment gradient
  const grad = ctx.createRadialGradient(
    BATTLE_WORLD_WIDTH * 0.46,
    BATTLE_WORLD_HEIGHT * 0.5,
    40,
    BATTLE_WORLD_WIDTH * 0.5,
    BATTLE_WORLD_HEIGHT * 0.5,
    BATTLE_WORLD_WIDTH * 0.72,
  );
  grad.addColorStop(0, "#f5e9ce");
  grad.addColorStop(0.62, "#ebd5ad");
  grad.addColorStop(1, "#cfb07e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, BATTLE_WORLD_WIDTH, BATTLE_WORLD_HEIGHT);

  // Dawn light wash from the north once Rohirrim arrive in Phase 2
  if (state.phase2Triggered) {
    const dawn = ctx.createRadialGradient(
      BATTLE_WORLD_WIDTH * 0.42,
      20,
      20,
      BATTLE_WORLD_WIDTH * 0.45,
      140,
      460,
    );
    dawn.addColorStop(0, "rgba(255, 224, 130, 0.28)");
    dawn.addColorStop(1, "rgba(255, 224, 130, 0)");
    ctx.fillStyle = dawn;
    ctx.fillRect(0, 0, BATTLE_WORLD_WIDTH, BATTLE_WORLD_HEIGHT);
  }

  // Faint cartographic rhumb/grid lines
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

  // Pelennor meadow wash
  ctx.fillStyle = "rgba(130, 148, 86, 0.14)";
  ctx.beginPath();
  ctx.ellipse(470, 280, 320, 210, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gentle hill contour ink lines
  ctx.strokeStyle = "rgba(95, 65, 38, 0.28)";
  ctx.lineWidth = 1.1;
  for (const contour of scenario.landmarks.hillContoures) {
    tracePolyline(ctx, contour);
    ctx.stroke();
  }

  // River Anduin on the east edge
  const shore = scenario.landmarks.anduinShore;
  ctx.beginPath();
  ctx.moveTo(BATTLE_WORLD_WIDTH, 0);
  ctx.lineTo(shore[0]!.x, 0);
  for (const p of shore) ctx.lineTo(p.x, p.y);
  ctx.lineTo(BATTLE_WORLD_WIDTH, BATTLE_WORLD_HEIGHT);
  ctx.closePath();
  ctx.fillStyle = "rgba(128, 152, 148, 0.64)";
  ctx.fill();

  tracePolyline(ctx, shore);
  ctx.strokeStyle = "#3f5356";
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Great Road causeway from Great Gate to Osgiliath Ford
  ctx.save();
  tracePolyline(ctx, scenario.landmarks.causeway);
  ctx.strokeStyle = "rgba(246, 232, 198, 0.58)";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.stroke();

  ctx.setLineDash([7, 5]);
  ctx.strokeStyle = "rgba(104, 70, 38, 0.45)";
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();

  // Shattered Rammas Echor outer wall arc
  ctx.save();
  ctx.setLineDash([10, 8]);
  tracePolyline(ctx, scenario.landmarks.rammasArc);
  ctx.strokeStyle = "rgba(84, 59, 36, 0.35)";
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();

  // Minas Tirith outer curtain wall on the west
  const wall = scenario.landmarks.wallArc;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(wall[0]!.x, 0);
  for (const p of wall) ctx.lineTo(p.x, p.y);
  ctx.lineTo(0, BATTLE_WORLD_HEIGHT);
  ctx.closePath();
  ctx.fillStyle = "#dfd2b4";
  ctx.fill();
  ctx.strokeStyle = "#4d3521";
  ctx.lineWidth = 2.4;
  tracePolyline(ctx, wall);
  ctx.stroke();

  // Wall crenelation ticks
  ctx.fillStyle = "#6c5238";
  for (let i = 0; i < wall.length - 1; i++) {
    const a = wall[i]!;
    const b = wall[i + 1]!;
    if (i === 2) continue; // Great Gate opening
    for (let t = 0.2; t <= 0.8; t += 0.3) {
      const mx = a.x + (b.x - a.x) * t;
      const my = a.y + (b.y - a.y) * t;
      ctx.fillRect(mx - 3, my - 3, 6, 6);
    }
  }

  // Cartographic labels
  ctx.font = '600 10px "Cinzel", Georgia, serif';
  ctx.fillStyle = "rgba(72, 48, 28, 0.65)";
  ctx.textAlign = "center";
  ctx.fillText("MINAS TIRITH", 42, 68);
  ctx.fillText("PELENNOR FIELDS", 460, 44);
  ctx.fillText("RAMMAS ECHOR", 588, 520);
  ctx.fillText("OSGILIATH FORD", 834, 256);

  ctx.save();
  ctx.translate(932, 165);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = "rgba(46, 68, 72, 0.72)";
  ctx.fillText("RIVER ANDUIN", 0, 0);
  ctx.restore();

  // Small compass N indicator in top-left open margin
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

  // Inner parchment border frame
  ctx.strokeStyle = "rgba(74, 49, 28, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(6, 6, BATTLE_WORLD_WIDTH - 12, BATTLE_WORLD_HEIGHT - 12);
  ctx.restore();
}

function drawGreatGate(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
): void {
  const { gate } = scenario;
  const ratio = Math.max(0, state.gateHp / state.gateMaxHp);

  ctx.save();
  ctx.translate(gate.x, gate.y);

  // Subtle defensive bastion halo
  ctx.beginPath();
  ctx.arc(0, 0, gate.radius, -Math.PI * 0.52, Math.PI * 0.52);
  ctx.fillStyle = ratio < 0.45 ? "rgba(164, 42, 30, 0.16)" : "rgba(182, 134, 39, 0.12)";
  ctx.fill();
  ctx.strokeStyle = ratio < 0.45 ? "#9c2820" : "#6c5238";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Gate iron doors
  ctx.fillStyle = ratio > 0 ? "#433122" : "#22100e";
  ctx.strokeStyle = "#e4ba59";
  ctx.lineWidth = 1.4;
  ctx.fillRect(-7, -26, 14, 52);
  ctx.strokeRect(-7, -26, 14, 52);

  // Diegetic Gate HP bar above bastion
  const barW = 54;
  const barH = 5;
  ctx.fillStyle = "rgba(29, 20, 14, 0.8)";
  ctx.fillRect(-barW / 2, -40, barW, barH);
  ctx.fillStyle = ratio > 0.5 ? "#5a8c45" : ratio > 0.25 ? "#d49b35" : "#b83024";
  ctx.fillRect(-barW / 2 + 1, -39, Math.max(0, (barW - 2) * ratio), barH - 2);

  ctx.font = '700 9px "Cinzel", Georgia, serif';
  ctx.fillStyle = "#251910";
  ctx.textAlign = "center";
  ctx.fillText("GREAT GATE", 0, -45);

  ctx.restore();
}

function drawOrders(ctx: CanvasRenderingContext2D, state: BattleState): void {
  const companyById = new Map(state.companies.map((c) => [c.id, c]));

  for (const company of state.companies) {
    if (company.side !== "free" || company.hp <= 0 || !company.selected) continue;

    if (company.order.kind === "move") {
      const { target } = company.order;
      ctx.save();
      ctx.strokeStyle = "rgba(182, 134, 39, 0.85)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(company.x, company.y);
      ctx.lineTo(target.x, target.y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(target.x, target.y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#e4ba59";
      ctx.fill();
      ctx.strokeStyle = "#251910";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    } else if (company.order.kind === "attack") {
      const enemy = companyById.get(company.order.targetId);
      if (!enemy || enemy.hp <= 0) continue;
      ctx.save();
      ctx.strokeStyle = "rgba(156, 40, 32, 0.88)";
      ctx.lineWidth = 1.7;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(company.x, company.y);
      ctx.lineTo(enemy.x, enemy.y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.radius + 5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(156, 40, 32, 0.72)";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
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
  const hornActive =
    company.side === "free" && state.abilities.horn.activeRemainingSec > 0;
  const shieldActive =
    company.side === "free" && state.abilities["shield-wall"].activeRemainingSec > 0;

  ctx.save();
  ctx.translate(company.x, company.y);

  // Soft ground shadow
  ctx.beginPath();
  ctx.ellipse(0, 3, company.radius + 2, company.radius * 0.72, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(37, 25, 16, 0.12)";
  ctx.fill();

  // Active ability buff rings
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

  // Selection or hover halo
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

  // Soldier dot cluster rotated along facing angle
  ctx.save();
  ctx.rotate(company.facing);
  const dotRadius =
    company.archetype === "troll"
      ? 6.4
      : company.archetype === "cavalry"
        ? 4.0
        : 3.3;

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

  // Heraldic banner badge + HP bar above the company
  const badgeY = -company.radius - 13;
  const badgeW = 64;
  const badgeH = 15;

  ctx.fillStyle = palette.bannerBg;
  ctx.strokeStyle = company.selected ? "#e4ba59" : palette.bannerBorder;
  ctx.lineWidth = company.selected ? 1.6 : 1.1;
  ctx.beginPath();
  ctx.roundRect(-badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH, 3);
  ctx.fill();
  ctx.stroke();

  drawArchetypeGlyph(
    ctx,
    company.archetype,
    -badgeW / 2 + 8,
    badgeY,
    palette.bannerText,
  );

  ctx.font = '700 8.5px "Cinzel", Georgia, serif';
  ctx.fillStyle = palette.bannerText;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(company.shortName, -badgeW / 2 + 16, badgeY + 0.5);

  // Crisp HP bar tucked below badge
  const hpY = badgeY + badgeH / 2 + 2;
  ctx.fillStyle = "rgba(29, 20, 14, 0.85)";
  ctx.fillRect(-badgeW / 2, hpY, badgeW, 3.5);
  ctx.fillStyle =
    company.side === "free"
      ? hpRatio > 0.4
        ? "#5d9244"
        : "#d6942a"
      : "#c6392d";
  ctx.fillRect(-badgeW / 2 + 0.5, hpY + 0.5, Math.max(0, (badgeW - 1) * hpRatio), 2.5);

  ctx.restore();
}

function drawProjectiles(ctx: CanvasRenderingContext2D, state: BattleState): void {
  for (const proj of state.projectiles) {
    const t = Math.max(0, Math.min(1, proj.progress));
    const arcLift = Math.sin(t * Math.PI) * 26;
    const x = proj.startX + (proj.targetX - proj.startX) * t;
    const y = proj.startY + (proj.targetY - proj.startY) * t - arcLift;

    const prevT = Math.max(0, t - 0.08);
    const prevArc = Math.sin(prevT * Math.PI) * 26;
    const px = proj.startX + (proj.targetX - proj.startX) * prevT;
    const py = proj.startY + (proj.targetY - proj.startY) * prevT - prevArc;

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
    const alpha = 1 - p;

    ctx.save();
    ctx.globalAlpha = alpha;
    if (fx.kind === "ripple" || fx.kind === "spawn") {
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, 6 + p * 22, 0, Math.PI * 2);
      ctx.strokeStyle = fx.color ?? "#e4ba59";
      ctx.lineWidth = 2 * (1 - p * 0.5);
      ctx.stroke();
    } else if (fx.kind === "horn-wave") {
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, 18 + p * 240, 0, Math.PI * 2);
      ctx.strokeStyle = fx.color ?? "#e4ba59";
      ctx.lineWidth = 3 * (1 - p * 0.6);
      ctx.stroke();
    } else if (fx.kind === "clash" || fx.kind === "gate-hit") {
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
  const x = Math.min(rect.x1, rect.x2);
  const y = Math.min(rect.y1, rect.y2);
  const w = Math.abs(rect.x2 - rect.x1);
  const h = Math.abs(rect.y2 - rect.y1);
  if (w < 4 && h < 4) return;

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
  drawGreatGate(ctx, state, scenario);
  drawOrders(ctx, state);

  const sortedCompanies = state.companies
    .filter((c) => c.hp > 0)
    .sort((a, b) => a.y - b.y);

  for (const company of sortedCompanies) {
    drawCompany(
      ctx,
      company,
      state,
      interaction.hoveredCompanyId === company.id,
    );
  }

  drawProjectiles(ctx, state);
  drawEffects(ctx, state);
  drawMarquee(ctx, interaction.marqueeRect);
}
