import { BATTLE_WORLD_HEIGHT, BATTLE_WORLD_WIDTH } from "../data/battleScenarios.ts";
import type {
  BattleBarrier,
  BattleLightingMode,
  BattleScenario,
  BattleState,
  BattleTerrainZone,
} from "../data/types.ts";

export interface BiomePalette {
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
  stroke: string;
}

const BIOME_PALETTES: Record<string, BiomePalette> = {
  "battle-gwathlo": {
    bg: ["#677c58", "#4d6142", "#32402b"],
    wash: "rgba(92, 134, 96, 0.14)",
    phase2: "rgba(182, 226, 206, 0.22)",
    waterFill: "#2f6b74",
    waterStroke: "#1c454d",
    wallFill: "#9e967d",
    wallStroke: "#4d4638",
    ink: "#1c2a1a",
    stroke: "#263822",
    foliage: "#2d5930",
    rock: "#6c7264",
  },
  "battle-last-alliance": {
    bg: ["#5e4a40", "#413029", "#271b16"],
    wash: "rgba(196, 74, 34, 0.12)",
    phase2: "rgba(255, 166, 92, 0.18)",
    waterFill: "#2e4852",
    waterStroke: "#1a2930",
    wallFill: "#463430",
    wallStroke: "#1f1412",
    ink: "#f2dec0",
    stroke: "#241713",
    foliage: "#3c362c",
    rock: "#4e3c36",
  },
  "battle-azanulbizar": {
    bg: ["#aab4bc", "#859099", "#545f69"],
    wash: "rgba(218, 232, 242, 0.18)",
    phase2: "rgba(235, 212, 152, 0.2)",
    waterFill: "#3d6b80",
    waterStroke: "#234354",
    wallFill: "#7f868c",
    wallStroke: "#383e45",
    ink: "#1c242e",
    stroke: "#2b333d",
    foliage: "#2e4638",
    rock: "#616b74",
  },
  "battle-five-armies": {
    bg: ["#cdd8e0", "#a6b4c0", "#727e8a"],
    wash: "rgba(255, 255, 255, 0.2)",
    phase2: "rgba(255, 234, 168, 0.22)",
    waterFill: "#46768c",
    waterStroke: "#244757",
    wallFill: "#89949c",
    wallStroke: "#3d464f",
    ink: "#18222c",
    stroke: "#2d3740",
    foliage: "#274736",
    rock: "#6f7a82",
  },
  "skirmish-weathertop": {
    bg: ["#4f5866", "#353d4a", "#202630"],
    wash: "rgba(148, 174, 212, 0.12)",
    phase2: "rgba(220, 120, 96, 0.16)",
    waterFill: "#33546b",
    waterStroke: "#1b2e3d",
    wallFill: "#8d9299",
    wallStroke: "#3e424a",
    ink: "#edf1f8",
    stroke: "#272d38",
    foliage: "#293b2d",
    rock: "#68707c",
  },
  "battle-khazad-dum": {
    bg: ["#322c35", "#211c24", "#110d13"],
    wash: "rgba(255, 118, 42, 0.12)",
    phase2: "rgba(255, 132, 54, 0.2)",
    waterFill: "#42241e",
    waterStroke: "#26120e",
    wallFill: "#5c5864",
    wallStroke: "#28242e",
    ink: "#f2e4cc",
    stroke: "#221d26",
    foliage: "#3a3842",
    rock: "#4c4654",
  },
  "breaking-fellowship": {
    bg: ["#91804f", "#716239", "#473c22"],
    wash: "rgba(218, 162, 62, 0.15)",
    phase2: "rgba(182, 92, 68, 0.18)",
    waterFill: "#3d7a88",
    waterStroke: "#1f4b56",
    wallFill: "#9e9682",
    wallStroke: "#4d4638",
    ink: "#261c0e",
    stroke: "#362814",
    foliage: "#995c24",
    rock: "#736c5e",
  },
  "battle-helms-deep": {
    bg: ["#586069", "#3f4650", "#272d35"],
    wash: "rgba(142, 168, 198, 0.12)",
    phase2: "rgba(255, 224, 134, 0.26)",
    waterFill: "#355f73",
    waterStroke: "#1c3847",
    wallFill: "#b5b2a6",
    wallStroke: "#48453e",
    ink: "#f3ead8",
    stroke: "#262c34",
    foliage: "#264028",
    rock: "#646c75",
  },
  "destruction-isengard": {
    bg: ["#766349", "#524436", "#312820"],
    wash: "rgba(130, 178, 132, 0.12)",
    phase2: "rgba(116, 198, 232, 0.22)",
    waterFill: "#3b748a",
    waterStroke: "#1d4554",
    wallFill: "#555052",
    wallStroke: "#231f21",
    ink: "#f2e6cf",
    stroke: "#2a221c",
    foliage: "#30582c",
    rock: "#56504d",
  },
  "fall-osgiliath": {
    bg: ["#626c78", "#48525e", "#2d343e"],
    wash: "rgba(156, 182, 206, 0.12)",
    phase2: "rgba(186, 86, 72, 0.18)",
    waterFill: "#305d72",
    waterStroke: "#183645",
    wallFill: "#b7b2a4",
    wallStroke: "#4a463d",
    ink: "#eef2f6",
    stroke: "#2a313a",
    foliage: "#304a32",
    rock: "#6e7680",
  },
  "battle-pelennor": {
    bg: ["#9e8a5c", "#7c6940", "#4d3f24"],
    wash: "rgba(222, 194, 122, 0.16)",
    phase2: "rgba(255, 220, 130, 0.28)",
    waterFill: "#367385",
    waterStroke: "#1b4452",
    wallFill: "#dcd7ca",
    wallStroke: "#635d50",
    ink: "#261b0e",
    stroke: "#3b2c18",
    foliage: "#3b5e2e",
    rock: "#7a705f",
  },
  "battle-morannon": {
    bg: ["#4e3f3b", "#332826", "#1d1514"],
    wash: "rgba(214, 72, 34, 0.14)",
    phase2: "rgba(255, 205, 118, 0.18)",
    waterFill: "#332a28",
    waterStroke: "#1c1412",
    wallFill: "#39302e",
    wallStroke: "#1a1210",
    ink: "#f4dfca",
    stroke: "#221917",
    foliage: "#3b2e26",
    rock: "#453835",
  },
};

export function getBiomePalette(scenario: BattleScenario): BiomePalette {
  if (Object.hasOwn(BIOME_PALETTES, scenario.id)) {
    return BIOME_PALETTES[scenario.id]!;
  }
  return BIOME_PALETTES["battle-pelennor"]!;
}

function drawSafeLine(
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

function drawRadialOrFill(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  r0: number,
  x1: number,
  y1: number,
  r1: number,
  stops: ReadonlyArray<[number, string]>,
): CanvasGradient | string {
  if (typeof ctx.createRadialGradient === "function") {
    const grad = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
    for (const [offset, color] of stops) {
      grad.addColorStop(offset, color);
    }
    return grad;
  }
  return stops[0]?.[1] ?? "#000000";
}

function drawLinearOrFill(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: ReadonlyArray<[number, string]>,
): CanvasGradient | string {
  if (typeof ctx.createLinearGradient === "function") {
    const grad = ctx.createLinearGradient(x0, y0, x1, y1);
    for (const [offset, color] of stops) {
      grad.addColorStop(offset, color);
    }
    return grad;
  }
  return stops[0]?.[1] ?? "#000000";
}

/** Paints bespoke ground gradients, brushwork, stonework, and cavern abysses per battle. */
export function drawBiomeBackdropAndBrushwork(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
): void {
  const pal = getBiomePalette(scenario);

  // Base multi-stop canvas gradient with directional diorama lighting
  ctx.fillStyle = drawRadialOrFill(
    ctx,
    BATTLE_WORLD_WIDTH * 0.44,
    BATTLE_WORLD_HEIGHT * 0.44,
    45,
    BATTLE_WORLD_WIDTH * 0.5,
    BATTLE_WORLD_HEIGHT * 0.5,
    BATTLE_WORLD_WIDTH * 0.78,
    [
      [0, pal.bg[0]],
      [0.62, pal.bg[1]],
      [1, pal.bg[2]],
    ],
  );
  ctx.fillRect(0, 0, BATTLE_WORLD_WIDTH, BATTLE_WORLD_HEIGHT);

  // Subtle parchment cartographic grid lines blended at low opacity
  ctx.save();
  ctx.strokeStyle =
    scenario.lighting === "cavern-magma" || scenario.lighting === "volcanic"
      ? "rgba(255, 224, 178, 0.06)"
      : "rgba(38, 28, 18, 0.08)";
  ctx.lineWidth = 0.85;
  for (let gx = 160; gx < BATTLE_WORLD_WIDTH; gx += 160) {
    drawSafeLine(ctx, gx, 12, gx, BATTLE_WORLD_HEIGHT - 12);
  }
  for (let gy = 140; gy < BATTLE_WORLD_HEIGHT; gy += 140) {
    drawSafeLine(ctx, 12, gy, BATTLE_WORLD_WIDTH - 12, gy);
  }

  // Bespoke biome surface painting
  const id = scenario.id;
  if (id === "battle-khazad-dum") {
    // Carved geometric dwarven floor flagstones in West & East halls
    ctx.strokeStyle = "rgba(182, 168, 198, 0.14)";
    ctx.lineWidth = 1;
    for (let x = 36; x <= 430; x += 48) {
      drawSafeLine(ctx, x, 34, x, BATTLE_WORLD_HEIGHT - 34);
    }
    for (let x = 660; x <= 920; x += 48) {
      drawSafeLine(ctx, x, 34, x, BATTLE_WORLD_HEIGHT - 34);
    }
    for (let y = 50; y <= BATTLE_WORLD_HEIGHT - 50; y += 52) {
      drawSafeLine(ctx, 36, y, 430, y);
      drawSafeLine(ctx, 660, y, 920, y);
    }

    // Glowing molten Chasm of Khazad-dûm (North & South of the narrow bridge)
    const chasmX = 505;
    const chasmW = 80;
    ctx.fillStyle = "#08060a";
    ctx.fillRect(chasmX, 0, chasmW, BATTLE_WORLD_HEIGHT);
    ctx.fillStyle = drawLinearOrFill(ctx, chasmX, 0, chasmX + chasmW, 0, [
      [0, "rgba(18, 8, 8, 0.9)"],
      [0.45, "rgba(255, 92, 26, 0.34)"],
      [0.55, "rgba(255, 162, 56, 0.42)"],
      [1, "rgba(18, 8, 8, 0.9)"],
    ]);
    ctx.fillRect(chasmX + 12, 0, chasmW - 24, BATTLE_WORLD_HEIGHT);

    // Jagged cavern chasm rim stones
    ctx.strokeStyle = "#4d3632";
    ctx.lineWidth = 2.4;
    drawSafeLine(ctx, chasmX, 0, chasmX, BATTLE_WORLD_HEIGHT);
    drawSafeLine(ctx, chasmX + chasmW, 0, chasmX + chasmW, BATTLE_WORLD_HEIGHT);
  } else if (id === "battle-pelennor" || id === "battle-helms-deep" || id === "fall-osgiliath") {
    // Flagstone / paved approaches + grass or ruined ashlar slabs
    const westX = id === "battle-helms-deep" ? 286 : id === "fall-osgiliath" ? 440 : 148;
    ctx.fillStyle =
      id === "battle-pelennor"
        ? "rgba(222, 214, 194, 0.22)"
        : "rgba(182, 190, 198, 0.12)";
    ctx.fillRect(0, 0, westX, BATTLE_WORLD_HEIGHT);
    ctx.strokeStyle = "rgba(42, 38, 34, 0.14)";
    ctx.lineWidth = 0.9;
    for (let x = 28; x < westX; x += 36) {
      drawSafeLine(ctx, x, 16, x, BATTLE_WORLD_HEIGHT - 16);
    }
    for (let y = 32; y < BATTLE_WORLD_HEIGHT - 16; y += 36) {
      drawSafeLine(ctx, 16, y, westX - 8, y);
    }

    if (id === "fall-osgiliath") {
      // Shattered white stone tiles on the ruined East bank too
      ctx.fillStyle = "rgba(198, 206, 214, 0.08)";
      for (let k = 0; k < 18; k++) {
        const tx = 625 + ((k * 73) % 280);
        const ty = 46 + ((k * 109) % 465);
        ctx.fillRect(tx, ty, 22, 16);
      }
    }
  } else if (id === "battle-last-alliance" || id === "battle-morannon") {
    // Glowing obsidian & magma fissure veins near Mordor / Orodruin East side
    const startX = id === "battle-last-alliance" ? 680 : 720;
    ctx.strokeStyle = "rgba(255, 108, 38, 0.35)";
    ctx.lineWidth = 1.8;
    for (let k = 0; k < 7; k++) {
      const yBase = 64 + k * 70;
      ctx.beginPath();
      ctx.moveTo(startX + (k % 2) * 35, yBase);
      ctx.lineTo(startX + 75, yBase + (k % 2 === 0 ? 18 : -16));
      ctx.lineTo(startX + 148, yBase + 6);
      ctx.stroke();
    }
  } else if (id === "breaking-fellowship") {
    // Western autumn thicket glade + eastern pale pebble beach along Nen Hithoel
    ctx.fillStyle = "rgba(176, 114, 42, 0.16)";
    ctx.beginPath();
    ctx.ellipse(220, 280, 195, 240, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(222, 212, 182, 0.24)";
    ctx.fillRect(765, 0, 95, BATTLE_WORLD_HEIGHT);
  } else if (id === "battle-five-armies" || id === "battle-azanulbizar") {
    // Wind-carved snowdrifts & slate scree striations
    ctx.fillStyle = "rgba(244, 248, 252, 0.18)";
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.ellipse(
        110 + ((i * 147) % 740),
        68 + ((i * 89) % 420),
        52 + (i % 3) * 18,
        14 + (i % 2) * 6,
        -0.18,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }

  // Central painterly wash + Phase 2 warm surge halo
  ctx.fillStyle = pal.wash;
  ctx.beginPath();
  ctx.ellipse(480, 280, 330, 215, 0, 0, Math.PI * 2);
  ctx.fill();

  if (state.phase2Triggered) {
    ctx.fillStyle = drawRadialOrFill(
      ctx,
      BATTLE_WORLD_WIDTH * 0.44,
      36,
      20,
      BATTLE_WORLD_WIDTH * 0.46,
      160,
      460,
      [
        [0, pal.phase2],
        [1, "rgba(255, 224, 130, 0)"],
      ],
    );
    ctx.fillRect(0, 0, BATTLE_WORLD_WIDTH, BATTLE_WORLD_HEIGHT);
  }
  ctx.restore();
}

/** Renders elevated crenellated Rampart zones (e.g. Hornburg Deeping Wall). */
export function drawBiomeRampartZone(
  ctx: CanvasRenderingContext2D,
  zone: BattleTerrainZone,
  breached: boolean,
): void {
  ctx.fillStyle = "rgba(24, 18, 14, 0.3)";
  ctx.beginPath();
  ctx.ellipse(3, 5, zone.rx + 2, zone.ry + 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = breached ? "rgba(132, 114, 96, 0.36)" : "rgba(184, 176, 158, 0.44)";
  ctx.beginPath();
  ctx.ellipse(0, 0, zone.rx, zone.ry, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.setLineDash([7, 4]);
  ctx.strokeStyle = breached ? "rgba(208, 86, 48, 0.65)" : "rgba(232, 206, 128, 0.72)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.setLineDash([]);

  // Battlement crenelations along eastern wall lip
  ctx.fillStyle = breached ? "#6e5d52" : "#cfc7b4";
  ctx.strokeStyle = "#3a322a";
  ctx.lineWidth = 1;
  for (let my = -zone.ry * 0.72; my <= zone.ry * 0.72; my += 22) {
    ctx.fillRect(zone.rx * 0.72, my - 4, 6, 8);
    ctx.strokeRect(zone.rx * 0.72, my - 4, 6, 8);
  }
}

/** Renders collapsible or intact stone bridges over rivers & abysses. */
export function drawBridgeBarrier25D(
  ctx: CanvasRenderingContext2D,
  b: BattleBarrier,
  collapsed: boolean,
  isDarkShadow: boolean,
): void {
  const cx = b.x + b.w * 0.5;
  const cy = b.y + b.h * 0.5;
  if (collapsed) {
    // Torn stone piers on West & East ends + falling masonry blocks in gap
    ctx.fillStyle = isDarkShadow ? "#3d3436" : "#786d5f";
    ctx.strokeStyle = "#241d18";
    ctx.lineWidth = 1.3;
    ctx.fillRect(b.x, b.y + 4, 10, b.h - 8);
    ctx.strokeRect(b.x, b.y + 4, 10, b.h - 8);
    ctx.fillRect(b.x + b.w - 10, b.y + 4, 10, b.h - 8);
    ctx.strokeRect(b.x + b.w - 10, b.y + 4, 10, b.h - 8);

    for (let i = 0; i < 4; i++) {
      const rx = b.x + 14 + ((i * 23) % Math.max(12, b.w - 28));
      const ry = b.y + 8 + ((i * 17) % Math.max(12, b.h - 18));
      ctx.fillStyle = i % 2 === 0 ? "#5a5046" : "#827768";
      ctx.fillRect(rx, ry, 7, 5);
      ctx.strokeRect(rx, ry, 7, 5);
    }

    ctx.font = '700 8px "Cinzel", Georgia, serif';
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255, 198, 128, 0.9)";
    ctx.fillText("COLLAPSED", cx, cy + 3);
    return;
  }

  // Intact vaulted stone bridge walkway with carved parapets
  ctx.fillStyle = "rgba(18, 12, 8, 0.36)";
  ctx.fillRect(b.x + 2, b.y + 5, b.w, b.h);

  ctx.fillStyle = isDarkShadow ? "#4e4954" : "#9c9484";
  ctx.strokeStyle = "#29231d";
  ctx.lineWidth = 1.4;
  ctx.fillRect(b.x, b.y + 2, b.w, b.h - 4);
  ctx.strokeRect(b.x, b.y + 2, b.w, b.h - 4);

  ctx.fillStyle = isDarkShadow ? "#6b6572" : "#cbc2ae";
  ctx.fillRect(b.x + 2, b.y + 6, b.w - 4, Math.max(8, b.h - 12));

  // Parapet posts along top & bottom edges
  ctx.fillStyle = isDarkShadow ? "#3a3540" : "#e3dac5";
  for (let mx = b.x + 8; mx < b.x + b.w - 10; mx += 16) {
    ctx.fillRect(mx, b.y + 2, 7, 4);
    ctx.fillRect(mx, b.y + b.h - 6, 7, 4);
  }
}

/** Draws the Black Gate twin towers and Lidless Eye sigil at the eastern Morannon wall. */
export function drawBlackGateLandmark(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  ambientEnabled: boolean,
): void {
  ctx.fillStyle = "rgba(14, 10, 10, 0.46)";
  ctx.fillRect(-20, -14, 42, 30);
  ctx.fillStyle = "#221a1a";
  ctx.strokeStyle = "#963022";
  ctx.lineWidth = 1.4;
  ctx.fillRect(-17, -20, 10, 34);
  ctx.strokeRect(-17, -20, 10, 34);
  ctx.fillRect(7, -20, 10, 34);
  ctx.strokeRect(7, -20, 10, 34);
  ctx.fillStyle = "#362422";
  ctx.fillRect(-7, -11, 14, 23);
  ctx.strokeRect(-7, -11, 14, 23);
  if (ambientEnabled) {
    const pulse = 1 + Math.sin(state.elapsedSec * 4.5) * 0.14;
    ctx.fillStyle = "rgba(255, 88, 28, 0.28)";
    ctx.beginPath();
    ctx.ellipse(0, -24, 12 * pulse, 5.5 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#ff7828";
  ctx.beginPath();
  ctx.ellipse(0, -24, 8, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#160a08";
  ctx.fillRect(-1.1, -27, 2.2, 6);
}

/**
 * Draws the scenario's distinctive architectural centerpiece at `objective` coordinates.
 * Returns `true` when a bespoke monument was drawn; `false` falls back to generic keep/gate.
 */
export function drawScenarioLandmarkObjective(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
  ratio: number,
  _ambientEnabled: boolean,
): boolean {
  const id = scenario.id;
  if (id === "battle-gwathlo") {
    // Timber Quay Bastions & War-Pier
    ctx.fillStyle = "rgba(18, 14, 10, 0.32)";
    ctx.fillRect(-16, -12, 34, 28);
    ctx.fillStyle = "#6e4e31";
    ctx.strokeStyle = "#2a1b0d";
    ctx.lineWidth = 1.3;
    ctx.fillRect(-15, -14, 30, 26);
    ctx.strokeRect(-15, -14, 30, 26);
    ctx.fillStyle = ratio > 0 ? "#b8aa8e" : "#403126";
    ctx.fillRect(-13, -18, 10, 32);
    ctx.strokeRect(-13, -18, 10, 32);
    ctx.fillRect(3, -18, 10, 32);
    ctx.strokeRect(3, -18, 10, 32);
    return true;
  }

  if (id === "battle-last-alliance") {
    // Volcanic Orodruin / Sammath Naur Iron Arch
    ctx.fillStyle = "rgba(16, 10, 8, 0.42)";
    ctx.beginPath();
    ctx.ellipse(2, 12, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#281e1c";
    ctx.strokeStyle = "#a83820";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-20, 14);
    ctx.lineTo(-10, -22);
    ctx.lineTo(-3, -14);
    ctx.lineTo(0, -24);
    ctx.lineTo(3, -14);
    ctx.lineTo(10, -22);
    ctx.lineTo(20, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ratio > 0 ? "#ff6828" : "#612116";
    ctx.beginPath();
    ctx.arc(0, 12, 7, Math.PI, 0);
    ctx.fill();
    return true;
  }

  if (id === "battle-azanulbizar" || id === "battle-five-armies") {
    // Trapezoidal Carved Dwarven Mountain Gate (Dimrill / Erebor)
    ctx.fillStyle = "rgba(18, 22, 28, 0.36)";
    ctx.fillRect(-18, -14, 38, 30);
    ctx.fillStyle = ratio > 0 ? "#7a828a" : "#383c42";
    ctx.strokeStyle = "#262a30";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-18, 14);
    ctx.lineTo(-12, -20);
    ctx.lineTo(12, -20);
    ctx.lineTo(18, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#e0b85c";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-8, 14);
    ctx.lineTo(-6, -12);
    ctx.lineTo(6, -12);
    ctx.lineTo(8, 14);
    ctx.stroke();
    ctx.fillStyle = "#16181c";
    ctx.fillRect(-6, -4, 12, 18);
    return true;
  }

  if (id === "battle-khazad-dum") {
    // Glowing Dwarven Bridge Keystone Beacon
    const ready = Boolean(state.setPieceFlags.bridgeShatterReady);
    const shattered = Boolean(state.setPieceFlags.bridgeShattered);
    ctx.fillStyle = shattered ? "rgba(42, 34, 28, 0.45)" : ready ? "rgba(255, 226, 128, 0.42)" : "rgba(130, 122, 108, 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ready ? "#ffe488" : "#9c9484";
    ctx.lineWidth = ready ? 2.2 : 1.4;
    ctx.stroke();
    if (!shattered) {
      ctx.fillStyle = ready ? "#fff2b2" : "#d8ccb0";
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(5, 0);
      ctx.lineTo(0, 10);
      ctx.lineTo(-5, 0);
      ctx.closePath();
      ctx.fill();
    }
    return true;
  }

  return false;
}

/** Draws post-entity atmospheric lighting cutouts & dramatic battle illumination. */
export function drawDynamicBattleLighting(
  ctx: CanvasRenderingContext2D,
  state: BattleState,
  scenario: BattleScenario,
  ambientEnabled: boolean,
): void {
  if (state.phase === "briefing") return;
  const lighting: BattleLightingMode = scenario.lighting ?? "day";
  if (lighting === "day") return;

  ctx.save();
  if (lighting === "night-firelight") {
    const lit = !state.setPieceFlags.brazierSnuffed;
    const fx = scenario.objective.x;
    const fy = scenario.objective.y;
    ctx.fillStyle = lit ? "rgba(14, 18, 30, 0.18)" : "rgba(10, 12, 22, 0.34)";
    ctx.fillRect(0, 0, BATTLE_WORLD_WIDTH, BATTLE_WORLD_HEIGHT);
    if (lit) {
      const flicker = ambientEnabled ? Math.sin(state.elapsedSec * 9.5) * 8 : 0;
      ctx.fillStyle = drawRadialOrFill(ctx, fx, fy, 12, fx, fy, 175 + flicker, [
        [0, "rgba(255, 198, 92, 0.24)"],
        [0.55, "rgba(255, 128, 42, 0.11)"],
        [1, "rgba(255, 110, 32, 0)"],
      ]);
      ctx.fillRect(0, 0, BATTLE_WORLD_WIDTH, BATTLE_WORLD_HEIGHT);
    }
  } else if (lighting === "cavern-magma") {
    // Subterranean dusk border + fiery chasm glow + Gandalf's Narya aura
    ctx.fillStyle = drawRadialOrFill(
      ctx,
      545,
      280,
      28,
      545,
      280,
      260,
      [
        [0, "rgba(255, 112, 34, 0.16)"],
        [0.6, "rgba(204, 62, 22, 0.08)"],
        [1, "rgba(10, 8, 16, 0.26)"],
      ],
    );
    ctx.fillRect(0, 0, BATTLE_WORLD_WIDTH, BATTLE_WORLD_HEIGHT);

    const gandalf = state.companies.find((c) => c.id === "gandalf-bridge" && c.hp > 0);
    if (gandalf) {
      const pulse = ambientEnabled ? Math.sin(state.elapsedSec * 5) * 6 : 0;
      ctx.fillStyle = drawRadialOrFill(
        ctx,
        gandalf.x,
        gandalf.y,
        8,
        gandalf.x,
        gandalf.y,
        92 + pulse,
        [
          [0, "rgba(255, 246, 206, 0.22)"],
          [1, "rgba(255, 232, 162, 0)"],
        ],
      );
      ctx.fillRect(gandalf.x - 105, gandalf.y - 105, 210, 210);
    }
  } else if (lighting === "dawnless") {
    ctx.fillStyle = "rgba(26, 22, 28, 0.16)";
    ctx.fillRect(0, 0, BATTLE_WORLD_WIDTH, BATTLE_WORLD_HEIGHT);
  } else if (lighting === "storm-dawn") {
    const dawnActive =
      scenario.setPiece === "helms-deep-breach"
        ? Boolean(state.setPieceFlags.dawnBroken)
        : Boolean(state.phase2Triggered || state.setPieceFlags.dawnBroken);
    if (dawnActive) {
      ctx.fillStyle = drawLinearOrFill(ctx, BATTLE_WORLD_WIDTH, 0, 240, 420, [
        [0, "rgba(255, 230, 146, 0.28)"],
        [0.5, "rgba(255, 210, 118, 0.11)"],
        [1, "rgba(255, 200, 102, 0)"],
      ]);
      ctx.fillRect(0, 0, BATTLE_WORLD_WIDTH, BATTLE_WORLD_HEIGHT);
    } else {
      ctx.fillStyle = "rgba(18, 26, 42, 0.14)";
      ctx.fillRect(0, 0, BATTLE_WORLD_WIDTH, BATTLE_WORLD_HEIGHT);
    }
  } else if (lighting === "dusk") {
    ctx.fillStyle = drawLinearOrFill(ctx, 0, 0, BATTLE_WORLD_WIDTH, BATTLE_WORLD_HEIGHT, [
      [0, "rgba(196, 112, 46, 0.12)"],
      [0.65, "rgba(62, 42, 26, 0.04)"],
      [1, "rgba(28, 36, 48, 0.16)"],
    ]);
    ctx.fillRect(0, 0, BATTLE_WORLD_WIDTH, BATTLE_WORLD_HEIGHT);
  } else if (lighting === "volcanic") {
    const quenched = scenario.id === "destruction-isengard" && Boolean(state.setPieceFlags.damBroken);
    ctx.fillStyle = quenched
      ? drawRadialOrFill(ctx, 484, 92, 24, 580, 280, 420, [
          [0, "rgba(116, 198, 232, 0.18)"],
          [1, "rgba(38, 62, 78, 0)"],
        ])
      : drawRadialOrFill(ctx, 890, 280, 32, 760, 280, 480, [
          [0, "rgba(255, 92, 32, 0.22)"],
          [0.55, "rgba(202, 54, 24, 0.09)"],
          [1, "rgba(24, 14, 12, 0)"],
        ]);
    ctx.fillRect(0, 0, BATTLE_WORLD_WIDTH, BATTLE_WORLD_HEIGHT);
  }
  ctx.restore();
}
