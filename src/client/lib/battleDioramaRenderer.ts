import {
  BATTLE_WORLD_HEIGHT,
  BATTLE_WORLD_WIDTH,
} from "../data/battleScenarios.ts";
import type {
  BattleLandmarkState,
  BattleScenario,
  BattleState,
  BattleTerrainZone,
  Point,
} from "../data/types.ts";
import type { BattleDeployZone } from "../data/battleEnhancements.ts";
import type { BiomePalette } from "./battleBiomeRenderer.ts";

export const DIORAMA_BLEED_X = 240;
export const DIORAMA_BLEED_Y = 160;
export const DIORAMA_MIN_X = -DIORAMA_BLEED_X;
export const DIORAMA_MIN_Y = -DIORAMA_BLEED_Y;
export const DIORAMA_TOTAL_W = BATTLE_WORLD_WIDTH + DIORAMA_BLEED_X * 2;
export const DIORAMA_TOTAL_H = BATTLE_WORLD_HEIGHT + DIORAMA_BLEED_Y * 2;

function segLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function rectFillStroke(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
}

/** Deterministic organic contour polygon replacing flat geometric ovals for terrain zones. */
export function buildOrganicZonePoints(
  rx: number,
  ry: number,
  seed: number,
  segments = 22,
  wobble = 0.13,
): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    const wave =
      1 +
      Math.sin(a * 3 + seed * 1.7) * wobble +
      Math.cos(a * 5 - seed * 0.9) * (wobble * 0.55) +
      Math.sin(a * 7 + seed * 2.3) * (wobble * 0.25);
    pts.push({ x: Math.cos(a) * rx * wave, y: Math.sin(a) * ry * wave });
  }
  return pts;
}

export function traceClosedSmooth(
  ctx: CanvasRenderingContext2D,
  pts: readonly Point[],
  offsetX = 0,
  offsetY = 0,
): void {
  const n = pts.length;
  if (n < 3) return;
  const last = pts[n - 1]!;
  const first = pts[0]!;
  ctx.beginPath();
  ctx.moveTo(
    (last.x + first.x) * 0.5 + offsetX,
    (last.y + first.y) * 0.5 + offsetY,
  );
  for (let i = 0; i < n; i++) {
    const cur = pts[i]!;
    const nxt = pts[(i + 1) % n]!;
    ctx.quadraticCurveTo(
      cur.x + offsetX,
      cur.y + offsetY,
      (cur.x + nxt.x) * 0.5 + offsetX,
      (cur.y + nxt.y) * 0.5 + offsetY,
    );
  }
  ctx.closePath();
}

export function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h % 9973);
}

function drawRidgeSilhouette(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
  rockColor: string,
  litColor: string,
  shadeColor: string,
  vertical = false,
): void {
  const peakCount = 5;
  ctx.save();
  ctx.fillStyle = rockColor;
  ctx.beginPath();
  if (!vertical) {
    ctx.moveTo(x, y + h);
    for (let i = 0; i <= peakCount; i++) {
      const t = i / peakCount;
      const px = x + t * w;
      const peak =
        i % 2 === 1
          ? h * (0.28 + ((seed + i * 37) % 24) / 100)
          : h * (0.68 + ((seed + i * 19) % 16) / 100);
      ctx.lineTo(px, y + peak);
    }
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = litColor;
    for (let i = 1; i < peakCount; i += 2) {
      const px = x + (i / peakCount) * w;
      const py = y + h * (0.28 + ((seed + i * 37) % 24) / 100);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - w / (peakCount * 1.4), y + h * 0.85);
      ctx.lineTo(px - 2, y + h * 0.9);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = shadeColor;
    for (let i = 1; i < peakCount; i += 2) {
      const px = x + (i / peakCount) * w;
      const py = y + h * (0.28 + ((seed + i * 37) % 24) / 100);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + w / (peakCount * 1.35), y + h * 0.85);
      ctx.lineTo(px - 2, y + h * 0.9);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.moveTo(x, y);
    for (let i = 0; i <= peakCount; i++) {
      const t = i / peakCount;
      const py = y + t * h;
      const ridge =
        i % 2 === 1
          ? w * (0.22 + ((seed + i * 29) % 28) / 100)
          : w * (0.72 + ((seed + i * 17) % 18) / 100);
      ctx.lineTo(x + ridge, py);
    }
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = shadeColor;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

/** Paints organic mottled surface grain and biome-specific brushstrokes across the entire bleed. */
export function drawDioramaSurfaceAndSetPiece(
  ctx: CanvasRenderingContext2D,
  scenario: BattleScenario,
  state: BattleState,
  pal: BiomePalette,
): void {
  const seed = hashSeed(scenario.id);
  const id = scenario.id;

  // 1. Painterly watercolor mottling washes across the full expanded diorama
  ctx.save();
  for (let i = 0; i < 34; i++) {
    const mx = DIORAMA_MIN_X + ((seed * 31 + i * 197) % DIORAMA_TOTAL_W);
    const my = DIORAMA_MIN_Y + ((seed * 53 + i * 151) % DIORAMA_TOTAL_H);
    const rx = 54 + ((seed + i * 29) % 72);
    const ry = 28 + ((seed + i * 19) % 44);
    ctx.fillStyle =
      i % 2 === 0 ? "rgba(255, 248, 224, 0.045)" : "rgba(18, 12, 8, 0.055)";
    ctx.beginPath();
    ctx.ellipse(mx, my, rx, ry, ((i * 0.7) % Math.PI) - 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine terrain texture strokes (grass blades, snow ridges, ash ripples, flagstone grit)
  const isSnow = id === "battle-five-armies" || id === "battle-azanulbizar";
  const isAsh =
    id === "battle-last-alliance" ||
    id === "battle-morannon" ||
    id === "destruction-isengard";
  const isCavern = id === "battle-khazad-dum";
  ctx.lineWidth = 1.05;
  for (let i = 0; i < 110; i++) {
    const sx = DIORAMA_MIN_X + ((seed * 41 + i * 139) % DIORAMA_TOTAL_W);
    const sy = DIORAMA_MIN_Y + ((seed * 67 + i * 107) % DIORAMA_TOTAL_H);
    if (isSnow) {
      ctx.strokeStyle = "rgba(244, 250, 255, 0.2)";
      segLine(ctx, sx, sy, sx + 18, sy - 4);
    } else if (isAsh) {
      ctx.strokeStyle = "rgba(32, 20, 16, 0.18)";
      segLine(ctx, sx, sy, sx + 14, sy + 2);
      if (i % 9 === 0) {
        ctx.fillStyle = "rgba(255, 118, 42, 0.16)";
        ctx.beginPath();
        ctx.arc(sx + 6, sy - 1, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (isCavern) {
      ctx.fillStyle = "rgba(182, 168, 198, 0.05)";
      ctx.fillRect(sx, sy, 18, 12);
    } else if (id === "battle-pelennor" || id === "battle-gwathlo") {
      ctx.strokeStyle =
        i % 3 === 0 ? "rgba(242, 224, 152, 0.18)" : "rgba(56, 78, 36, 0.18)";
      segLine(ctx, sx, sy, sx + 9, sy - 5);
      segLine(ctx, sx + 3, sy + 1, sx + 11, sy - 3);
    } else {
      ctx.fillStyle = "rgba(32, 24, 16, 0.11)";
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // 2. Bespoke Grand Architectural & Geographic Set-Pieces extending into the bleed
  ctx.save();
  if (id === "battle-pelennor") {
    // Towering tiered white bastions of Minas Tirith along the western edge
    const tiers = [
      { x: -240, w: 300, fill: "#e6e0d2", stroke: "#8f8572" },
      { x: -240, w: 236, fill: "#f0ebde", stroke: "#9e9482" },
      { x: -240, w: 170, fill: "#f6f2e8", stroke: "#b0a694" },
    ];
    for (const tier of tiers) {
      ctx.fillStyle = "rgba(32, 22, 12, 0.18)";
      ctx.fillRect(tier.x + tier.w, -160, 12, DIORAMA_TOTAL_H);
      ctx.fillStyle = tier.fill;
      ctx.strokeStyle = tier.stroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tier.x, -160);
      ctx.lineTo(tier.x + tier.w, -160);
      ctx.quadraticCurveTo(tier.x + tier.w + 46, 280, tier.x + tier.w, 720);
      ctx.lineTo(tier.x, 720);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Sweeping golden Pelennor wind streaks & ruined Rammas Echor field wall
    ctx.strokeStyle = "rgba(255, 232, 156, 0.22)";
    ctx.lineWidth = 2.2;
    for (let y = 20; y < 560; y += 54) {
      segLine(ctx, 210, y, 520, y - 18);
    }
    // Harlond stone docks SE
    ctx.fillStyle = "#8c8272";
    ctx.strokeStyle = "#3a3026";
    ctx.lineWidth = 1.4;
    rectFillStroke(ctx, 790, 476, 86, 16);
    rectFillStroke(ctx, 818, 492, 68, 14);
  } else if (id === "battle-helms-deep") {
    // Towering dark limestone canyon walls pinching Deeping Coomb north & south
    drawRidgeSilhouette(
      ctx,
      DIORAMA_MIN_X,
      -170,
      DIORAMA_TOTAL_W,
      208,
      seed,
      "#2d333b",
      "#4d5662",
      "#1b1f26",
    );
    ctx.save();
    ctx.translate(0, BATTLE_WORLD_HEIGHT);
    ctx.scale(1, -1);
    drawRidgeSilhouette(
      ctx,
      DIORAMA_MIN_X,
      -170,
      DIORAMA_TOTAL_W,
      208,
      seed + 11,
      "#272d34",
      "#434b56",
      "#171a20",
    );
    ctx.restore();
    // Hornburg inner citadel keep behind western wall bleed
    ctx.fillStyle = "#484f58";
    ctx.strokeStyle = "#1f242a";
    ctx.lineWidth = 2;
    rectFillStroke(ctx, -220, 60, 290, 440);
    ctx.fillStyle = "#6c737d";
    rectFillStroke(ctx, -120, 120, 175, 110);
    rectFillStroke(ctx, -110, 325, 165, 115);
    // Horn-Tower circular bastion silhouette
    ctx.fillStyle = "#8e8c82";
    ctx.beginPath();
    ctx.arc(46, 204, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cobbled causeway running east to the Deeping Wall gate
    ctx.fillStyle = "rgba(182, 188, 196, 0.22)";
    ctx.fillRect(280, 248, 680, 64);
  } else if (id === "battle-khazad-dum") {
    // Vaulted Great Hall colonnade receding into the north & south gloom
    for (let cx = -180; cx <= 1140; cx += 92) {
      if (cx > 475 && cx < 615) continue;
      for (const cy of [-24, 584]) {
        ctx.fillStyle = "#1d1820";
        ctx.strokeStyle = "#4c4354";
        ctx.lineWidth = 1.6;
        rectFillStroke(ctx, cx - 18, cy - 26, 36, 52);
        ctx.fillStyle = "#3c3442";
        ctx.fillRect(cx - 14, cy - 22, 12, 44);
      }
    }
    // Extended molten abyss cutting through the entire bleed height
    ctx.fillStyle = "#08060a";
    ctx.fillRect(505, DIORAMA_MIN_Y, 80, DIORAMA_TOTAL_H);
    const abyssGrad = ctx.createLinearGradient(505, 0, 585, 0);
    abyssGrad.addColorStop(0, "rgba(12, 6, 8, 0.96)");
    abyssGrad.addColorStop(0.45, "rgba(255, 86, 24, 0.42)");
    abyssGrad.addColorStop(0.55, "rgba(255, 168, 62, 0.5)");
    abyssGrad.addColorStop(1, "rgba(12, 6, 8, 0.96)");
    ctx.fillStyle = abyssGrad;
    ctx.fillRect(516, DIORAMA_MIN_Y, 58, DIORAMA_TOTAL_H);
    // Faint glowing magma veins drifting deep in the chasm
    ctx.strokeStyle = "rgba(255, 198, 92, 0.35)";
    ctx.lineWidth = 2;
    for (let y = -120; y < 680; y += 64) {
      segLine(ctx, 536 + ((y * 7) % 14), y, 552 - ((y * 3) % 14), y + 40);
    }
  } else if (id === "battle-morannon") {
    // Jagged Ephel Dúath fangs north & south
    drawRidgeSilhouette(
      ctx,
      DIORAMA_MIN_X,
      -165,
      DIORAMA_TOTAL_W,
      195,
      seed + 3,
      "#231c1b",
      "#473936",
      "#120d0c",
    );
    ctx.save();
    ctx.translate(0, BATTLE_WORLD_HEIGHT);
    ctx.scale(1, -1);
    drawRidgeSilhouette(
      ctx,
      DIORAMA_MIN_X,
      -165,
      DIORAMA_TOTAL_W,
      195,
      seed + 9,
      "#1f1817",
      "#3f3230",
      "#100b0a",
    );
    ctx.restore();
    // Distant Mount Doom volcanic cone rising east of the Black Gate
    ctx.fillStyle = "#2b1c19";
    ctx.strokeStyle = "#963420";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(910, 420);
    ctx.lineTo(1045, 76);
    ctx.lineTo(1095, 76);
    ctx.lineTo(1200, 420);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Black iron fortress shelf beyond the Gate
    ctx.fillStyle = "#191313";
    ctx.fillRect(880, DIORAMA_MIN_Y, 310, DIORAMA_TOTAL_H);
  } else if (id === "skirmish-weathertop") {
    // Concentric moonlit ruined stone ring crown of Amon Sûl
    for (const r of [185, 132, 78]) {
      ctx.strokeStyle = "rgba(182, 198, 224, 0.2)";
      ctx.lineWidth = r === 132 ? 3.5 : 1.6;
      ctx.beginPath();
      ctx.ellipse(480, 280, r, r * 0.78, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Broken radial marble wall segments around the perimeter
    ctx.fillStyle = "#6e7580";
    ctx.strokeStyle = "#262b34";
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.25;
      const rx = 480 + Math.cos(a) * 155;
      const ry = 280 + Math.sin(a) * 122;
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(a + Math.PI / 2);
      rectFillStroke(ctx, -18, -6, 36, 12);
      ctx.restore();
    }
  } else if (id === "destruction-isengard") {
    // Outer Fangorn forest shadow along western bleed
    ctx.fillStyle = "rgba(32, 62, 34, 0.36)";
    ctx.fillRect(DIORAMA_MIN_X, DIORAMA_MIN_Y, 420, DIORAMA_TOTAL_H);
    // Monumental circular obsidian Ring of Isengard shadow & paved court
    ctx.save();
    ctx.strokeStyle = "#221e20";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(740, 280, 255, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#4d4648";
    ctx.lineWidth = 11;
    ctx.stroke();
    ctx.restore();
    // Furnace trench fissures (quenched to pale steam channels once dam breaks!)
    ctx.strokeStyle = state.setPieceFlags.damBroken
      ? "rgba(116, 198, 232, 0.5)"
      : "rgba(255, 108, 36, 0.44)";
    ctx.lineWidth = 3.2;
    for (const fy of [165, 225, 335, 395]) {
      segLine(ctx, 560, fy, 745, 280);
    }
    // Channel leading south from the Northern Isen Dam
    ctx.fillStyle = state.setPieceFlags.damBroken
      ? "rgba(74, 158, 198, 0.55)"
      : "rgba(48, 86, 108, 0.38)";
    ctx.fillRect(466, DIORAMA_MIN_Y, 36, 255);
  } else if (id === "battle-five-armies" || id === "battle-azanulbizar") {
    // Grand misty mountain shoulders west & north/south
    drawRidgeSilhouette(
      ctx,
      DIORAMA_MIN_X,
      -170,
      DIORAMA_TOTAL_W,
      198,
      seed + 5,
      "#6e7b88",
      "#dce6f0",
      "#434d58",
    );
    ctx.save();
    ctx.translate(0, BATTLE_WORLD_HEIGHT);
    ctx.scale(1, -1);
    drawRidgeSilhouette(
      ctx,
      DIORAMA_MIN_X,
      -170,
      DIORAMA_TOTAL_W,
      188,
      seed + 13,
      "#657280",
      "#d0dce8",
      "#3c4650",
    );
    ctx.restore();
    // Carved Dwarven mountain flank with gold geometric trim on West bleed
    ctx.fillStyle = "#4d555e";
    ctx.strokeStyle = "#caa24c";
    ctx.lineWidth = 2.4;
    ctx.fillRect(DIORAMA_MIN_X, DIORAMA_MIN_Y, 326, DIORAMA_TOTAL_H);
    ctx.strokeRect(66, 148, 18, 264);
    ctx.beginPath();
    ctx.moveTo(40, 210);
    ctx.lineTo(66, 232);
    ctx.lineTo(66, 328);
    ctx.lineTo(40, 350);
    ctx.stroke();
  } else if (id === "battle-gwathlo") {
    // Extended Lond Daer estuary & Tharbad eastern river bleed
    ctx.fillStyle = pal.waterFill;
    ctx.fillRect(DIORAMA_MIN_X, DIORAMA_MIN_Y, 340, DIORAMA_TOTAL_H);
    ctx.fillRect(884, DIORAMA_MIN_Y, 310, DIORAMA_TOTAL_H);
    // Timber landing piers jutting off western quay wall
    ctx.fillStyle = "#6e4e31";
    ctx.strokeStyle = "#2b1b0e";
    ctx.lineWidth = 1.4;
    for (const py of [150, 268, 392]) {
      rectFillStroke(ctx, 48, py, 74, 24);
    }
  } else if (id === "battle-last-alliance") {
    // Ash plains + obsidian Mordor cliff shelf on eastern bleed
    ctx.fillStyle = "#241917";
    ctx.fillRect(880, DIORAMA_MIN_Y, 310, DIORAMA_TOTAL_H);
    ctx.strokeStyle = "rgba(255, 112, 36, 0.4)";
    ctx.lineWidth = 2.4;
    for (let k = 0; k < 8; k++) {
      const y = -80 + k * 92;
      ctx.beginPath();
      ctx.moveTo(680, y);
      ctx.lineTo(790, y + (k % 2 === 0 ? 22 : -18));
      ctx.lineTo(940, y + 6);
      ctx.stroke();
    }
    // Ancient weathered standing stones marking Dagorlad
    ctx.fillStyle = "#4d4039";
    ctx.strokeStyle = "#1f1714";
    ctx.lineWidth = 1.2;
    for (const [mx, my] of [
      [340, 62],
      [510, 48],
      [485, 510],
      [605, 498],
    ] as const) {
      rectFillStroke(ctx, mx - 6, my - 16, 12, 22);
    }
  } else if (id === "breaking-fellowship") {
    // Extended autumn western woods & glittering Nen Hithoel lake on eastern bleed
    ctx.fillStyle = "rgba(148, 86, 32, 0.2)";
    ctx.fillRect(DIORAMA_MIN_X, DIORAMA_MIN_Y, 440, DIORAMA_TOTAL_H);
    ctx.fillStyle = pal.waterFill;
    ctx.fillRect(855, DIORAMA_MIN_Y, 340, DIORAMA_TOTAL_H);
    ctx.fillStyle = "rgba(226, 214, 182, 0.28)";
    ctx.fillRect(775, DIORAMA_MIN_Y, 82, DIORAMA_TOTAL_H);
  } else if (id === "fall-osgiliath") {
    // Extended Anduin channel north & south through the bleed
    ctx.fillStyle = pal.waterFill;
    ctx.fillRect(462, DIORAMA_MIN_Y, 165, DIORAMA_TOTAL_H);
    // Ruined pale-stone dome foundations flanking both riverbanks
    ctx.strokeStyle = "rgba(218, 224, 232, 0.28)";
    ctx.lineWidth = 3;
    for (const [dx, dy, r] of [
      [180, 120, 42],
      [195, 445, 38],
      [780, 130, 40],
      [765, 435, 36],
    ] as const) {
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Paints organic terrain zone fills/rims using smooth perturbed contours. */
export function drawOrganicTerrainZoneBase(
  ctx: CanvasRenderingContext2D,
  zone: BattleTerrainZone,
  isDarkEast: boolean,
): void {
  const seed = hashSeed(zone.id);
  const pts = buildOrganicZonePoints(zone.rx, zone.ry, seed, 22, 0.12);

  if (zone.kind === "high-ground") {
    ctx.fillStyle = "rgba(26, 18, 12, 0.24)";
    traceClosedSmooth(ctx, pts, 5, 7);
    ctx.fill();

    ctx.fillStyle = isDarkEast ? "#6c5746" : "#9c835c";
    traceClosedSmooth(ctx, pts, 2, 4);
    ctx.fill();

    traceClosedSmooth(ctx, pts, 0, -1.5);
    ctx.fillStyle = isDarkEast
      ? "rgba(182, 148, 118, 0.28)"
      : "rgba(238, 218, 168, 0.36)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 246, 214, 0.56)";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    return;
  }

  if (zone.kind === "cover") {
    traceClosedSmooth(ctx, pts, 3, 4);
    ctx.fillStyle = "rgba(20, 32, 18, 0.18)";
    ctx.fill();
    traceClosedSmooth(ctx, pts, 0, 0);
    ctx.fillStyle = "rgba(48, 86, 40, 0.22)";
    ctx.fill();
    ctx.strokeStyle = "rgba(42, 76, 36, 0.45)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    return;
  }

  if (zone.kind === "mire") {
    traceClosedSmooth(ctx, pts, 0, 0);
    ctx.fillStyle = "rgba(54, 78, 70, 0.32)";
    ctx.fill();
    ctx.strokeStyle = "rgba(32, 52, 46, 0.58)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    const inner = buildOrganicZonePoints(
      zone.rx * 0.62,
      zone.ry * 0.56,
      seed + 5,
      16,
      0.15,
    );
    traceClosedSmooth(ctx, inner, zone.rx * 0.1, zone.ry * 0.08);
    ctx.fillStyle = "rgba(176, 214, 206, 0.2)";
    ctx.fill();
    return;
  }

  if (zone.kind === "hazard") {
    traceClosedSmooth(ctx, pts, 0, 0);
    ctx.fillStyle = "rgba(36, 18, 14, 0.58)";
    ctx.fill();
    ctx.strokeStyle = "#8c2c16";
    ctx.lineWidth = 2.0;
    ctx.stroke();
    return;
  }

  traceClosedSmooth(ctx, pts, 0, 0);
  ctx.fillStyle = "rgba(255, 178, 72, 0.12)";
  ctx.fill();
  ctx.strokeStyle = "rgba(236, 140, 42, 0.45)";
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

/** Draws the glowing clickable on-map Set-Piece Landmark with radial charge ring and hover preview. */
export function drawInteractiveLandmark(
  ctx: CanvasRenderingContext2D,
  lm: BattleLandmarkState,
  state: BattleState,
  hovered: boolean,
  ambientEnabled: boolean,
): void {
  if (state.phase === "briefing") return;
  const ready = lm.chargeProgress >= 1;
  const isFree = state.playerSide === "free";
  const accent = isFree ? "#f2c85c" : "#e55b43";
  const glow = isFree ? "rgba(242, 200, 92," : "rgba(229, 91, 67,";

  // Target-area blast preview when hovering the landmark
  if (hovered && state.phase === "playing") {
    ctx.save();
    ctx.strokeStyle = `${glow} 0.72)`;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(lm.x, lm.y);
    ctx.quadraticCurveTo(
      (lm.x + lm.targetX) * 0.5,
      Math.min(lm.y, lm.targetY) - 46,
      lm.targetX,
      lm.targetY,
    );
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(lm.targetX, lm.targetY, lm.targetRadius, 0, Math.PI * 2);
    ctx.fillStyle = `${glow} 0.16)`;
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '700 8px "Cinzel", Georgia, serif';
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff5dc";
    ctx.fillText(
      (isFree ? lm.freeLabel : lm.shadowLabel).toUpperCase(),
      lm.targetX,
      lm.targetY - lm.targetRadius - 8,
    );
    ctx.restore();
  }

  ctx.save();
  ctx.translate(lm.x, lm.y);
  const pulse =
    ready && ambientEnabled ? 1 + Math.sin(state.elapsedSec * 5.2) * 0.12 : 1;

  if (ready) {
    ctx.fillStyle = `${glow} ${hovered ? "0.34" : "0.22"})`;
    ctx.beginPath();
    ctx.arc(0, 0, (lm.radius + 9) * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dark carved medallion base
  ctx.fillStyle = "rgba(24, 16, 10, 0.88)";
  ctx.strokeStyle = ready
    ? "#fff2b2"
    : hovered
      ? accent
      : "rgba(228, 186, 89, 0.45)";
  ctx.lineWidth = ready || hovered ? 2.2 : 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, lm.radius * 0.84, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Outer radial charge progress ring
  ctx.strokeStyle = "rgba(255, 248, 224, 0.2)";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, lm.radius + 2, 0, Math.PI * 2);
  ctx.stroke();

  if (lm.chargeProgress > 0) {
    ctx.strokeStyle = ready ? "#fff09c" : accent;
    ctx.lineWidth = 3.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(
      0,
      0,
      lm.radius + 2,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * Math.min(1, lm.chargeProgress),
    );
    ctx.stroke();
  }

  // Crisp inner beacon diamond/star glyph
  ctx.fillStyle = ready ? "#fff3b8" : accent;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(4, -3);
  ctx.lineTo(10, 0);
  ctx.lineTo(4, 3);
  ctx.lineTo(0, 10);
  ctx.lineTo(-4, 3);
  ctx.lineTo(-10, 0);
  ctx.lineTo(-4, -3);
  ctx.closePath();
  ctx.fill();

  // Label chip & [E] keycap badge
  ctx.font = '700 7.5px "Cinzel", Georgia, serif';
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(20, 12, 8, 0.9)";
  ctx.beginPath();
  ctx.roundRect(-36, lm.radius + 5, 72, 13, 3);
  ctx.fill();
  ctx.fillStyle = ready ? "#ffe896" : "#e8d6b2";
  ctx.fillText(
    ready
      ? `[E] ${lm.shortLabel.toUpperCase()}`
      : `${Math.round(lm.chargeProgress * 100)}% ${lm.shortLabel.toUpperCase()}`,
    0,
    lm.radius + 14,
  );
  ctx.restore();
}

/** Draws the glowing drag-to-deploy zone rectangle during the pre-battle Deploy phase. */
export function drawDeployZoneOverlay(
  ctx: CanvasRenderingContext2D,
  zone: BattleDeployZone,
  side: BattleState["playerSide"],
): void {
  const w = zone.x2 - zone.x1;
  const h = zone.y2 - zone.y1;
  const isFree = side === "free";
  ctx.save();
  ctx.fillStyle = isFree ? "rgba(228, 186, 89, 0.1)" : "rgba(212, 72, 58, 0.1)";
  ctx.fillRect(zone.x1, zone.y1, w, h);
  ctx.strokeStyle = isFree
    ? "rgba(242, 200, 92, 0.78)"
    : "rgba(229, 91, 67, 0.82)";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(zone.x1, zone.y1, w, h);
  ctx.setLineDash([]);

  // Crisp tactical corner brackets
  ctx.lineWidth = 3.2;
  const corner = 18;
  for (const [cx, cy, dx, dy] of [
    [zone.x1, zone.y1, 1, 1],
    [zone.x2, zone.y1, -1, 1],
    [zone.x1, zone.y2, 1, -1],
    [zone.x2, zone.y2, -1, -1],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * corner);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * corner, cy);
    ctx.stroke();
  }

  ctx.font = '700 10px "Cinzel", Georgia, serif';
  ctx.textAlign = "center";
  ctx.fillStyle = isFree ? "#ffe896" : "#ffc2b5";
  ctx.fillText(
    "DEPLOYMENT ZONE — DRAG COMPANIES TO POSITION",
    zone.x1 + w * 0.5,
    zone.y1 + 18,
  );
  ctx.restore();
}
