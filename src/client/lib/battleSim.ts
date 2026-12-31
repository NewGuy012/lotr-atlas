import {
  findWarCouncilPerk,
  getBattleEnhancement,
} from "../data/battleEnhancements.ts";
import {
  ARCHETYPE_STATS,
  BATTLE_WORLD_HEIGHT,
  BATTLE_WORLD_WIDTH,
  createInitialAbilities,
  createInitialPowers,
  getArchetypeMultiplier,
} from "../data/battleScenarios.ts";
import {
  MOUNTED_VISUALS,
  getBattleUnitProfile,
  getHeroSkillSpec,
} from "../data/battleUnits.ts";
import type {
  BattleAbilityEffectKind,
  BattleAbilityId,
  BattleAbilityState,
  BattleArchetype,
  BattleCameraState,
  BattleCompany,
  BattleCompanySpawn,
  BattleCutInEvent,
  BattleDecalKind,
  BattleDifficulty,
  BattleFactionTag,
  BattleHeroSkillId,
  BattleLandmarkEffectKind,
  BattleLandmarkState,
  BattleObjectiveMode,
  BattlePerkModifier,
  BattlePowerEffectKind,
  BattlePowerId,
  BattlePowerState,
  BattleProjectileStyle,
  BattleScenario,
  BattleSide,
  BattleSoundCue,
  BattleSpeed,
  BattleStance,
  BattleState,
  BattleStructureState,
  BattleUnitTrait,
  Point,
} from "../data/types.ts";
import {
  computeFlankBonus,
  getTerrainModifiersAt,
  isRampartMeleeProtected,
  isZoneActive,
  pointInZone,
  pushOutOfBarriers,
  resolveWaypointAroundBarriers,
} from "./battleTerrain.ts";
import { clamp } from "./camera.ts";

/** Real-time playback scale for 1× battle speed so unit clashes and abilities are easy to follow. */
export const BATTLE_PLAYBACK_PACE = 0.45;

export interface BattleRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export const STANCE_ORDER: readonly BattleStance[] = [
  "aggressive",
  "battle",
  "defensive",
];

export const STANCE_MODIFIERS: Record<
  BattleStance,
  {
    label: string;
    hotkey: "Z" | "X" | "C";
    effectSummary: string;
    pursuitSummary: string;
    attackMult: number;
    speedMult: number;
    damageTakenMult: number;
    meleeAutoRange: number;
    rangedExtraRange: number;
  }
> = {
  aggressive: {
    label: "Aggressive",
    hotkey: "Z",
    effectSummary: "+20% Attack · +10% Speed · +15% Dmg Taken",
    pursuitSummary: "Wide auto-pursuit (chases nearby foes)",
    attackMult: 1.2,
    speedMult: 1.1,
    damageTakenMult: 1.15,
    meleeAutoRange: 155,
    rangedExtraRange: 35,
  },
  battle: {
    label: "Battle",
    hotkey: "X",
    effectSummary: "Balanced Attack, Speed & Defense",
    pursuitSummary: "Standard engage range",
    attackMult: 1.0,
    speedMult: 1.0,
    damageTakenMult: 1.0,
    meleeAutoRange: 105,
    rangedExtraRange: 15,
  },
  defensive: {
    label: "Hold Ground",
    hotkey: "C",
    effectSummary: "-28% Dmg Taken · -18% Speed · Hold Line",
    pursuitSummary: "Tight defensive leash (won't chase far)",
    attackMult: 1.0,
    speedMult: 0.82,
    damageTakenMult: 0.72,
    meleeAutoRange: 68,
    rangedExtraRange: 0,
  },
};

type BattleHudAbilitySnapshot = BattleAbilityState & { ready: boolean };
type BattleHudPowerSnapshot = BattlePowerState & { ready: boolean };

export interface BattleHudCompanySnapshot {
  id: string;
  name: string;
  shortName: string;
  side: BattleSide;
  faction: BattleCompany["faction"];
  archetype: BattleArchetype;
  unitProfileId: string;
  isHero: boolean;
  traits: BattleUnitTrait[];
  stance: BattleStance;
  hp: number;
  maxHp: number;
  soldiers: number;
  maxSoldiers: number;
  selected: boolean;
  alive: boolean;
  attackDamage: number;
  speed: number;
  attackRange: number;
  inspired: boolean;
  dreaded: boolean;
  blinded: boolean;
  underAttack: boolean;
  damageDealt: number;
  kills: number;
}

export interface BattleHudMvpSnapshot {
  id: string;
  name: string;
  shortName: string;
  unitProfileId: string;
  archetype: BattleArchetype;
  kills: number;
  damageDealt: number;
  isHero: boolean;
}

export interface BattleHudLandmarkSnapshot {
  id: string;
  label: string;
  shortLabel: string;
  actionLabel: string;
  summary: string;
  x: number;
  y: number;
  radius: number;
  targetX: number;
  targetY: number;
  targetRadius: number;
  chargeProgress: number;
  ready: boolean;
  guardActive: boolean;
  uses: number;
}

export interface BattleViewport {
  viewW: number;
  viewH: number;
  scale: number;
  cx: number;
  cy: number;
  visMinX: number;
  visMaxX: number;
  visMinY: number;
  visMaxY: number;
}

export const DEFAULT_BATTLE_CAMERA: BattleCameraState = {
  cx: BATTLE_WORLD_WIDTH / 2,
  cy: BATTLE_WORLD_HEIGHT / 2,
  zoom: 1,
};

export function clampBattleCamera(
  cam: BattleCameraState,
  viewW: number,
  viewH: number,
): BattleCameraState {
  const zoom = clamp(Number.isFinite(cam.zoom) ? cam.zoom : 1, 1, 2.0);
  const safeW = Math.max(1, viewW);
  const safeH = Math.max(1, viewH);
  const baseScale = Math.min(
    safeW / BATTLE_WORLD_WIDTH,
    safeH / BATTLE_WORLD_HEIGHT,
  );
  const scale = baseScale * zoom;
  const halfVisW = safeW / (2 * scale);
  const halfVisH = safeH / (2 * scale);
  const bleedX = 180;
  const bleedY = 120;
  const minCx = Math.min(BATTLE_WORLD_WIDTH / 2, -bleedX + halfVisW);
  const maxCx = Math.max(
    BATTLE_WORLD_WIDTH / 2,
    BATTLE_WORLD_WIDTH + bleedX - halfVisW,
  );
  const minCy = Math.min(BATTLE_WORLD_HEIGHT / 2, -bleedY + halfVisH);
  const maxCy = Math.max(
    BATTLE_WORLD_HEIGHT / 2,
    BATTLE_WORLD_HEIGHT + bleedY - halfVisH,
  );
  return {
    cx: clamp(
      Number.isFinite(cam.cx) ? cam.cx : BATTLE_WORLD_WIDTH / 2,
      minCx,
      maxCx,
    ),
    cy: clamp(
      Number.isFinite(cam.cy) ? cam.cy : BATTLE_WORLD_HEIGHT / 2,
      minCy,
      maxCy,
    ),
    zoom,
  };
}

export function computeBattleViewport(
  viewW: number,
  viewH: number,
  camera?: BattleCameraState,
): BattleViewport {
  const safeW = Math.max(1, viewW);
  const safeH = Math.max(1, viewH);
  const cam = camera
    ? clampBattleCamera(camera, safeW, safeH)
    : DEFAULT_BATTLE_CAMERA;
  const baseScale = Math.min(
    safeW / BATTLE_WORLD_WIDTH,
    safeH / BATTLE_WORLD_HEIGHT,
  );
  const scale = baseScale * cam.zoom;
  const halfVisW = safeW / (2 * scale);
  const halfVisH = safeH / (2 * scale);
  return {
    viewW: safeW,
    viewH: safeH,
    scale,
    cx: cam.cx,
    cy: cam.cy,
    visMinX: cam.cx - halfVisW,
    visMaxX: cam.cx + halfVisW,
    visMinY: cam.cy - halfVisH,
    visMaxY: cam.cy + halfVisH,
  };
}

interface BattleHudHeroSkillSnapshot {
  heroName: string;
  id: BattleHeroSkillId;
  label: string;
  effectSummary: string;
  description: string;
  cooldownSec: number;
  cooldownRemainingSec: number;
  ready: boolean;
  contextualReady: boolean;
}

export interface BattleHudSnapshot {
  playerSide: BattleSide;
  difficulty: BattleDifficulty;
  selectedPerkId: string | null;
  phase: BattleState["phase"];
  paused: boolean;
  speed: BattleSpeed;
  elapsedSec: number;
  objectiveMode: BattleObjectiveMode;
  objectiveLabel: string;
  objectiveHp: number;
  objectiveMaxHp: number;
  phase2Triggered: boolean;
  phase3Triggered: boolean;
  bannerText: string | null;
  twistStatus: string | null;
  commendation: string | null;
  freeAliveCount: number;
  shadowAliveCount: number;
  playerAliveCount: number;
  selectedCount: number;
  selectedStance: BattleStance | "mixed" | null;
  primarySelectedCompany: BattleHudCompanySnapshot | null;
  activeHeroSkill: BattleHudHeroSkillSnapshot | null;
  landmark: BattleHudLandmarkSnapshot | null;
  cutIn: BattleCutInEvent | null;
  mvpCompany: BattleHudMvpSnapshot | null;
  playerCompanies: BattleHudCompanySnapshot[];
  abilities: BattleHudAbilitySnapshot[];
  powers: BattleHudPowerSnapshot[];
  stats: BattleState["stats"];
}

export function getEnemySide(side: BattleSide): BattleSide {
  return side === "free" ? "shadow" : "free";
}

export function clientToBattleWorldPoint(
  canvas: HTMLCanvasElement | null,
  clientX: number,
  clientY: number,
  clampNormalized = false,
  camera?: BattleCameraState,
): Point | null {
  if (!canvas) return null;
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  const vp = computeBattleViewport(rect.width, rect.height, camera);
  const wx = vp.cx + (clientX - rect.left - rect.width * 0.5) / vp.scale;
  const wy = vp.cy + (clientY - rect.top - rect.height * 0.5) / vp.scale;
  return {
    x: clampNormalized ? clamp(wx, 0, BATTLE_WORLD_WIDTH) : wx,
    y: clampNormalized ? clamp(wy, 0, BATTLE_WORLD_HEIGHT) : wy,
  };
}

export function canSideAttackObjective(
  scenario: BattleScenario,
  side: BattleSide,
): boolean {
  return (
    (side === "free" && scenario.objective.mode === "assault") ||
    (side === "shadow" && scenario.objective.mode === "defend")
  );
}

function clampToBounds(
  pt: Point,
  bounds: BattleScenario["bounds"],
  margin = 0,
): Point {
  return {
    x: clamp(pt.x, bounds.minX + margin, bounds.maxX - margin),
    y: clamp(pt.y, bounds.minY + margin, bounds.maxY - margin),
  };
}

function getSelectedPlayerCompanies(state: BattleState): BattleCompany[] {
  return state.companies.filter(
    (c) => c.side === state.playerSide && c.hp > 0 && c.selected,
  );
}

export function hasSelectedPlayerCompanies(state: BattleState): boolean {
  return state.companies.some(
    (c) => c.side === state.playerSide && c.hp > 0 && c.selected,
  );
}

function syncSoldiersFromHp(company: BattleCompany): number {
  const next =
    company.hp <= 0
      ? 0
      : Math.max(
          1,
          Math.ceil((company.hp / company.maxHp) * company.maxSoldiers),
        );
  company.soldiers = next;
  return next;
}

function maybeEmitGallopDust(
  state: BattleState,
  company: BattleCompany,
  emitGallopDust: boolean,
): void {
  if (
    emitGallopDust &&
    MOUNTED_VISUALS.has(company.visual) &&
    company.chargeDistance > 24
  ) {
    pushFx(
      state,
      "charge-dust",
      company.x - Math.cos(company.facing) * 12,
      company.y - Math.sin(company.facing) * 12,
      0.36,
      "#d8c39a",
    );
  }
}

function buildSoldierOffsets(
  archetype: BattleArchetype,
  count: number,
): Point[] {
  const offsets: Point[] = [];
  if (archetype === "heavy") {
    for (let i = 0; i < count; i++) {
      const y = count === 1 ? 0 : (i - (count - 1) / 2) * 16;
      offsets.push({ x: (i % 2 === 0 ? -1 : 1) * 2, y });
    }
    return offsets;
  }

  const cols = count >= 6 ? 2 : 1;
  const rows = Math.ceil(count / cols);
  const colSpacing = archetype === "cavalry" ? 13 : 10.5;
  const rowSpacing = archetype === "cavalry" ? 10.5 : 8.5;

  for (let i = 0; i < count; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const itemsInRow = row === rows - 1 ? count - row * cols : cols;
    offsets.push({
      x: ((cols - 1) / 2 - col) * colSpacing + (row % 2 === 0 ? 1.2 : -1.2),
      y:
        (row - (rows - 1) / 2) * rowSpacing +
        (itemsInRow < cols ? rowSpacing * 0.25 : 0),
    });
  }
  return offsets;
}

export function resolveSpawnStats(spawn: BattleCompanySpawn) {
  const stats = ARCHETYPE_STATS[spawn.archetype];
  const profile = getBattleUnitProfile(spawn.unitProfileId);
  const traits = [...(profile.traits ?? [])];
  const attackScale = profile.attackScale ?? 1;
  const speedScale = profile.speedScale ?? 1;
  const rangeScale = profile.rangeScale ?? 1;
  const cooldownScale = profile.cooldownScale ?? 1;
  return {
    stats,
    profile,
    traits,
    attackScale,
    speedScale,
    rangeScale,
    cooldownScale,
    maxHp: Math.round(stats.maxHp * (spawn.hpScale ?? 1)),
    maxSoldiers: spawn.soldiers ?? stats.defaultSoldiers,
    isHero: Boolean(spawn.isHero ?? profile.isHero),
    heroSkillId: profile.heroSkillId,
  };
}

function spawnCompany(
  spawn: BattleCompanySpawn,
  playerSide: BattleSide,
): BattleCompany {
  const {
    stats,
    profile,
    traits,
    attackScale,
    speedScale,
    rangeScale,
    cooldownScale,
    maxHp,
    maxSoldiers,
    isHero,
    heroSkillId,
  } = resolveSpawnStats(spawn);

  return {
    id: spawn.id,
    name: spawn.name,
    shortName: spawn.shortName,
    side: spawn.side,
    faction: spawn.faction,
    archetype: spawn.archetype,
    unitProfileId: spawn.unitProfileId,
    visual: profile.visual,
    isHero,
    isBoss: spawn.isBoss,
    heroSkillId,
    heroSkillCooldownSec: 0,
    tauntTimerSec: 0,
    trampleCooldownSec: 0,
    traits,
    attackScale,
    speedScale,
    rangeScale,
    cooldownScale,
    stance: "battle",
    x: spawn.x,
    y: spawn.y,
    facing: spawn.facing,
    hp: maxHp,
    maxHp,
    soldiers: maxSoldiers,
    maxSoldiers,
    radius: stats.radius,
    selected: false,
    order:
      spawn.side === playerSide && spawn.initialTarget
        ? { kind: "move", target: spawn.initialTarget }
        : { kind: "hold" },
    cooldownTimer: 0.2,
    hitFlashTimer: 0,
    attackLungeTimer: 0,
    underAttackTimer: 0,
    chargeDistance: 0,
    dreadTimerSec: 0,
    inspiredTimerSec: 0,
    blindedTimerSec: 0,
    slowTimerSec: 0,
    ambushReady: false,
    damageDealt: 0,
    kills: 0,
    soldierOffsets: buildSoldierOffsets(spawn.archetype, maxSoldiers),
  };
}

function attachReinforcementEntrance(
  company: BattleCompany,
  scenario: BattleScenario,
): void {
  const dLeft = company.x - scenario.bounds.minX;
  const dRight = scenario.bounds.maxX - company.x;
  const dTop = company.y - scenario.bounds.minY;
  const dBottom = scenario.bounds.maxY - company.y;
  const minEdge = Math.min(dLeft, dRight, dTop, dBottom);
  const offset = 96;
  let ox = company.x;
  let oy = company.y;
  if (minEdge === dTop) oy = -offset;
  else if (minEdge === dBottom) oy = BATTLE_WORLD_HEIGHT + offset;
  else if (minEdge === dLeft) ox = -offset;
  else ox = BATTLE_WORLD_WIDTH + offset;
  company.spawnOriginX = ox;
  company.spawnOriginY = oy;
  company.spawnAnimSec = 1.45;
}

function applyPerkModsToCompany(
  company: BattleCompany,
  mods: BattlePerkModifier | null,
): void {
  if (!mods) return;
  if (mods.infantryHpMult && company.archetype === "infantry") {
    company.maxHp = Math.round(company.maxHp * mods.infantryHpMult);
    company.hp = company.maxHp;
  }
  if (mods.archerRangeBonus && company.archetype === "archers") {
    const baseRange = ARCHETYPE_STATS.archers.attackRange;
    company.rangeScale += mods.archerRangeBonus / baseRange;
  }
  if (mods.armorPierceArchers && company.archetype === "archers") {
    if (!company.traits.includes("armor-pierce")) {
      company.traits.push("armor-pierce");
    }
  }
  if (mods.cavalryAttackMult && company.archetype === "cavalry") {
    company.attackScale *= mods.cavalryAttackMult;
  }
  if (mods.heavyAttackMult && company.archetype === "heavy") {
    company.attackScale *= mods.heavyAttackMult;
  }
  if (mods.allSpeedMult) {
    company.speedScale *= mods.allSpeedMult;
  }
  if (mods.startingSoldiersBonus && company.archetype !== "heavy") {
    company.maxSoldiers += mods.startingSoldiersBonus;
    company.soldiers = company.maxSoldiers;
    company.soldierOffsets = buildSoldierOffsets(
      company.archetype,
      company.maxSoldiers,
    );
  }
  if (mods.fireBaneAll && !company.traits.includes("fire-bane")) {
    company.traits.push("fire-bane");
  }
}

function applyHeroicScalingToCompany(company: BattleCompany): void {
  company.maxHp = Math.round(company.maxHp * 1.18);
  company.hp = company.maxHp;
  company.attackScale *= 1.12;
}

function getActivePerkMods(
  state: BattleState,
  scenario: BattleScenario,
): BattlePerkModifier | null {
  return (
    findWarCouncilPerk(scenario.id, state.playerSide, state.selectedPerkId)
      ?.mods ?? null
  );
}

const MAX_BATTLE_FX = 128;
const MAX_CLASH_SPARKS = 84;
export const MAX_BATTLE_DECALS = 50;
const MAX_FALLEN_ANIMS = 16;
const MAX_CALLOUTS = 24;
const MAX_SOUND_QUEUE = 16;

function triggerCutIn(
  state: BattleState,
  payload: Omit<BattleCutInEvent, "id" | "ageSec" | "durationSec">,
  durationSec = 3.1,
): void {
  state.cutIn = {
    ...payload,
    id: `${Math.round(state.elapsedSec * 100)}:${payload.speaker}:${payload.title}`,
    ageSec: 0,
    durationSec,
  };
}

function triggerDramaticFlash(
  state: BattleState,
  color: string,
  durationSec = 0.55,
  hitstopSec = 0,
): void {
  state.dramaticFlash = { color, ageSec: 0, durationSec };
  if (hitstopSec > 0) {
    state.hitstopTimerSec = Math.max(
      state.hitstopTimerSec,
      clamp(hitstopSec, 0, 0.38),
    );
  }
}

function pushClashBurst(
  state: BattleState,
  x: number,
  y: number,
  color: string,
  count = 5,
): void {
  for (let i = 0; i < count; i++) {
    const ang = (i * 2.39996 + state.elapsedSec * 17 + x * 0.1) % (Math.PI * 2);
    const speed = 28 + (i % 3) * 18;
    const isDust = i >= Math.ceil(count * 0.55);
    pushBounded(
      state.clashSparks,
      {
        x,
        y,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed * 0.72 - (isDust ? 6 : 14),
        ageSec: 0,
        durationSec: isDust ? 0.42 : 0.28,
        color: isDust ? "rgba(218, 200, 168, 0.78)" : color,
        kind: isDust ? "dust" : "spark",
      },
      MAX_CLASH_SPARKS,
    );
  }
}

function pushBounded<T>(arr: T[], item: T, max: number): void {
  if (arr.length >= max) {
    arr.splice(0, arr.length - max + 1);
  }
  arr.push(item);
}

function tickAged(
  list: Array<{ ageSec: number; durationSec: number }>,
  dt: number,
): void {
  for (let i = list.length - 1; i >= 0; i--) {
    const item = list[i]!;
    item.ageSec += dt;
    if (item.ageSec >= item.durationSec) list.splice(i, 1);
  }
}

function rekindleBrazier(
  state: BattleState,
  side: BattleSide,
  hpRatio: number,
  labelOffsetY: number,
): void {
  const brazier = state.structures.find(
    (s) => s.kind === "brazier" && s.side === side,
  );
  if (!brazier || !brazier.destroyed) return;
  brazier.destroyed = false;
  brazier.hp = Math.round(brazier.maxHp * hpRatio);
  state.setPieceFlags.brazierSnuffed = false;
  state.setPieceFlags.brazierRekindled = true;
  pushCallout(
    state,
    "FIRE REKINDLED!",
    brazier.x,
    brazier.y - labelOffsetY,
    "#ffb84d",
    1.5,
  );
}

function applyDreadHowl(
  state: BattleState,
  enemySide: BattleSide,
  origin: Point,
  radius: number,
  durationSec: number,
  damage: number,
  scenario?: BattleScenario,
): void {
  pushFx(state, "dread-pulse", origin.x, origin.y, 1.0, "#b8382c", radius);
  pushSound(state, "battle-dread");
  for (const enemy of state.companies) {
    if (enemy.side !== enemySide || enemy.hp <= 0) continue;
    if (Math.hypot(enemy.x - origin.x, enemy.y - origin.y) <= radius) {
      if (!enemy.isHero)
        enemy.dreadTimerSec = Math.max(enemy.dreadTimerSec, durationSec);
      enemy.slowTimerSec = Math.max(enemy.slowTimerSec, 3.5);
      if (damage > 0) {
        applyDamageToCompany(
          state,
          enemy,
          damage,
          "heavy",
          { armorPierce: true },
          scenario,
        );
      }
      pushCallout(state, "DREAD!", enemy.x, enemy.y - 22, "#f27466");
    }
  }
  if (scenario) evaluateBattleOutcome(state, scenario);
}

function pushFx(
  state: BattleState,
  kind: BattleState["effects"][number]["kind"],
  x: number,
  y: number,
  durationSec: number,
  color?: string,
  radius?: number,
  extra?: { angle?: number; originX?: number; originY?: number },
): void {
  pushBounded(
    state.effects,
    {
      kind,
      x,
      y,
      ageSec: 0,
      durationSec,
      color,
      radius,
      ...(extra ?? {}),
    },
    MAX_BATTLE_FX,
  );
}

function pushDecal(
  state: BattleState,
  kind: BattleDecalKind,
  x: number,
  y: number,
  radius: number,
  angle = 0,
  color?: string,
  faction?: BattleFactionTag,
): void {
  const seed = Math.abs(
    Math.round(
      x * 13 + y * 31 + state.elapsedSec * 97 + state.decals.length * 7,
    ),
  );
  pushBounded(
    state.decals,
    {
      kind,
      x,
      y,
      radius,
      angle,
      createdAtSec: state.elapsedSec,
      color,
      faction,
      seed,
    },
    MAX_BATTLE_DECALS,
  );
}

function resolveProjectileStyle(
  company: Pick<BattleCompany, "visual" | "side" | "traits">,
  fireAuraActive: boolean,
): BattleProjectileStyle {
  if (company.traits.includes("warship")) return "ballista";
  if (company.visual === "ent-hurler") return "boulder";
  if (company.visual === "firebrand" || fireAuraActive) return "firebrand";
  if (company.visual === "uruk-crossbow") return "bolt";
  if (
    company.visual === "elf-archer" ||
    (company.side === "free" && company.traits.includes("armor-pierce"))
  ) {
    return "elven-arrow";
  }
  return "arrow";
}

function pushCallout(
  state: BattleState,
  text: string,
  x: number,
  y: number,
  color = "#ffe49a",
  durationSec = 1.1,
): void {
  const duplicate = state.callouts.some(
    (c) =>
      c.text === text && c.ageSec < 0.35 && Math.hypot(c.x - x, c.y - y) < 42,
  );
  if (duplicate) return;
  pushBounded(
    state.callouts,
    { text, x, y, ageSec: 0, durationSec, color },
    MAX_CALLOUTS,
  );
}

function pushSound(state: BattleState, cue: BattleSoundCue): void {
  if (state.soundQueue.includes(cue)) return;
  if (state.soundQueue.length >= MAX_SOUND_QUEUE) state.soundQueue.shift();
  state.soundQueue.push(cue);
}

export function drainBattleSounds(state: BattleState): BattleSoundCue[] {
  if (state.soundQueue.length === 0) return [];
  return state.soundQueue.splice(0, state.soundQueue.length);
}

export interface CreateBattleOptions {
  perkId?: string | null;
  difficulty?: BattleDifficulty;
}

export function createBattleState(
  scenario: BattleScenario,
  playerSide: BattleSide = "free",
  options: CreateBattleOptions = {},
): BattleState {
  const difficulty: BattleDifficulty = options.difficulty ?? "standard";
  const perk = findWarCouncilPerk(scenario.id, playerSide, options.perkId);
  const perkMods = perk?.mods ?? null;
  const enh = getBattleEnhancement(scenario.id);

  const companies = scenario.startingCompanies.map((spawn) => {
    const company = spawnCompany(spawn, playerSide);
    if (company.side === playerSide) {
      applyPerkModsToCompany(company, perkMods);
      if (perkMods?.openingInspireSec) {
        company.inspiredTimerSec = Math.max(
          company.inspiredTimerSec,
          perkMods.openingInspireSec,
        );
      }
    } else if (difficulty === "heroic") {
      applyHeroicScalingToCompany(company);
    }
    return company;
  });
  const firstPlayer = companies.find((c) => c.side === playerSide);
  if (firstPlayer) firstPlayer.selected = true;
  const baseObjectiveMaxHp =
    scenario.objective.mode === "survive"
      ? (scenario.objective.surviveSec ?? 45)
      : (scenario.objective.maxHp ?? 300);
  const objectiveMaxHp =
    scenario.objective.mode !== "survive" &&
    !canSideAttackObjective(scenario, playerSide) &&
    perkMods?.objectiveHpBonus
      ? baseObjectiveMaxHp + perkMods.objectiveHpBonus
      : baseObjectiveMaxHp;

  const abilities = createInitialAbilities(scenario, playerSide);
  const powers = createInitialPowers(scenario, playerSide);
  if (perkMods?.abilityCooldownMult) {
    for (const ab of Object.values(abilities)) {
      ab.cooldownSec = Math.max(
        6,
        Math.round(ab.cooldownSec * perkMods.abilityCooldownMult),
      );
    }
    for (const pw of Object.values(powers)) {
      pw.cooldownSec = Math.max(
        8,
        Math.round(pw.cooldownSec * perkMods.abilityCooldownMult),
      );
    }
  }

  const landmark: BattleLandmarkState = {
    ...enh.landmark,
    chargeProgress: 0.25,
    uses: 0,
    guardActive: false,
  };

  return {
    playerSide,
    difficulty,
    selectedPerkId: perk?.id ?? null,
    phase: "briefing",
    paused: false,
    speed: 1,
    elapsedSec: 0,
    objectiveHp: objectiveMaxHp,
    objectiveMaxHp,
    phase2Triggered: false,
    phase3Triggered: false,
    bannerText: null,
    bannerTimerSec: 0,
    companies,
    projectiles: [],
    effects: [],
    clashSparks: [],
    decals: [],
    fallenAnims: [],
    structures: (scenario.structures ?? []).map((spec) => ({
      ...spec,
      hp: spec.maxHp,
      destroyed: false,
      hitFlashTimer: 0,
    })),
    controlPoints: (scenario.controlPoints ?? []).map((spec) => ({
      ...spec,
      owner: spec.initialOwner,
      progress:
        spec.initialOwner === "free"
          ? 1
          : spec.initialOwner === "shadow"
            ? -1
            : 0,
    })),
    landmark,
    cutIn: null,
    dramaticFlash: null,
    hitstopTimerSec: 0,
    activeBreaches: [],
    collapsedBridges: [],
    dynamicHazards: [],
    telegraphs: [],
    callouts: [],
    soundQueue: [],
    setPieceFlags: {},
    escortWpIdx: 0,
    enemyAbilityCooldownSec: difficulty === "heroic" ? 9.5 : 12,
    abilities,
    powers,
    stats: {
      freeKilledSoldiers: 0,
      shadowKilledSoldiers: 0,
      freeCompaniesLost: 0,
      shadowCompaniesRouted: 0,
      flankHits: 0,
      chargeHits: 0,
      powersUsed: 0,
      landmarkUses: 0,
    },
  };
}

export function enterDeployPhase(state: BattleState): BattleState {
  if (state.phase !== "briefing") return state;
  state.phase = "deploy";
  state.paused = false;
  return state;
}

export function returnToBriefing(state: BattleState): BattleState {
  if (state.phase !== "deploy") return state;
  state.phase = "briefing";
  state.paused = false;
  return state;
}

export function repositionDeployCompany(
  state: BattleState,
  companyId: string,
  targetPoint: Point,
  scenario: BattleScenario,
): boolean {
  if (state.phase !== "deploy") return false;
  const company = state.companies.find(
    (c) => c.id === companyId && c.side === state.playerSide && c.hp > 0,
  );
  if (!company) return false;
  const zone = getBattleEnhancement(scenario.id).deployZones[state.playerSide];
  const clamped = {
    x: clamp(targetPoint.x, zone.x1, zone.x2),
    y: clamp(targetPoint.y, zone.y1, zone.y2),
  };
  const clear = pushOutOfBarriers(
    clamped,
    company.radius,
    company,
    scenario.terrain.barriers,
    state.activeBreaches,
    state.collapsedBridges,
    scenario.bounds,
  );
  const safe = clampToBounds(clear, scenario.bounds, 8);
  company.x = safe.x;
  company.y = safe.y;
  return true;
}

export function resetDeployPositions(
  state: BattleState,
  scenario: BattleScenario,
): void {
  if (state.phase !== "deploy") return;
  for (const spawn of scenario.startingCompanies) {
    if (spawn.side !== state.playerSide) continue;
    const company = state.companies.find((c) => c.id === spawn.id);
    if (company) {
      company.x = spawn.x;
      company.y = spawn.y;
      company.facing = spawn.facing;
    }
  }
}

export function findLandmarkAtPoint(
  state: BattleState,
  pt: Point,
  pad = 12,
): BattleLandmarkState | null {
  const lm = state.landmark;
  if (!lm) return null;
  return Math.hypot(pt.x - lm.x, pt.y - lm.y) <= lm.radius + pad ? lm : null;
}

export function activateBattleLandmark(
  state: BattleState,
  scenario: BattleScenario,
): boolean {
  const lm = state.landmark;
  if (state.phase !== "playing" || !lm || lm.chargeProgress < 1) return false;

  lm.chargeProgress = 0;
  lm.uses += 1;
  state.stats.landmarkUses += 1;
  const isFree = state.playerSide === "free";
  const effectKind: BattleLandmarkEffectKind = isFree
    ? lm.freeEffect
    : lm.shadowEffect;
  const actionLabel = isFree ? lm.freeLabel : lm.shadowLabel;
  const enemySide = getEnemySide(state.playerSide);
  const pt = { x: lm.targetX, y: lm.targetY };

  state.bannerText = `${actionLabel}!`;
  state.bannerTimerSec = 3.8;
  pushSound(state, "battle-landmark");
  triggerCutIn(state, {
    speaker: isFree ? lm.speakerFree : lm.speakerShadow,
    title: actionLabel,
    quote: isFree ? lm.freeQuote : lm.shadowQuote,
    portraitProfileId: isFree ? lm.portraitFree : lm.portraitShadow,
    tone: isFree
      ? effectKind === "isen-sluice" || effectKind === "span-detonate"
        ? "frost"
        : "gold"
      : "fire",
  });
  triggerDramaticFlash(
    state,
    isFree
      ? effectKind === "isen-sluice"
        ? "rgba(118, 208, 242, 0.42)"
        : "rgba(255, 224, 134, 0.36)"
      : "rgba(220, 62, 38, 0.42)",
    0.58,
    0.26,
  );

  const damageEnemiesInTarget = (
    dmg: number,
    radius: number,
    opts: DamageOptions = {},
    knockbackPx = 0,
    slowSec = 0,
  ) => {
    for (const enemy of state.companies) {
      if (enemy.side !== enemySide || enemy.hp <= 0) continue;
      if (
        Math.hypot(enemy.x - pt.x, enemy.y - pt.y) <=
        radius + enemy.radius * 0.45
      ) {
        applyDamageToCompany(state, enemy, dmg, "heavy", opts, scenario);
        if (knockbackPx > 0) {
          applyKnockback(enemy, pt.x, pt.y, knockbackPx, scenario, state);
        }
        if (slowSec > 0) {
          enemy.slowTimerSec = Math.max(enemy.slowTimerSec, slowSec);
        }
      }
    }
  };

  if (effectKind === "naval-salvo") {
    pushFx(state, "oil-splash", pt.x, pt.y, 1.05, "#9ee6ff", lm.targetRadius);
    pushFx(state, "shockwave", pt.x, pt.y, 0.95, "#e4ba59", lm.targetRadius);
    pushDecal(state, "crater", pt.x, pt.y, 56, 0);
    damageEnemiesInTarget(80, lm.targetRadius, { armorPierce: true }, 48, 2.5);
  } else if (effectKind === "kings-charge") {
    healAndInspireAlliesInRadius(
      state,
      state.playerSide,
      { x: 480, y: 280 },
      420,
      0.18,
      6.0,
      "#ffe488",
      "KINGS' SURGE!",
    );
    pushFx(state, "horn-wave", lm.x, lm.y, 1.15, "#ffe488", 220);
    damageEnemiesInTarget(55, lm.targetRadius, { armorPierce: true }, 38, 2.0);
  } else if (effectKind === "lava-vent") {
    pushFx(state, "fire-zone", pt.x, pt.y, 1.1, "#ff7828", lm.targetRadius);
    pushDecal(state, "scorch", pt.x, pt.y, 62, 0.2);
    damageEnemiesInTarget(
      82,
      lm.targetRadius,
      { armorPierce: true, fireBane: true },
      46,
      2.0,
    );
  } else if (effectKind === "crag-rockslide") {
    pushFx(state, "ground-cracks", pt.x, pt.y, 1.1, "#b8aa92", lm.targetRadius);
    pushFx(
      state,
      "bridge-rubble",
      pt.x,
      pt.y,
      1.05,
      "#857a6c",
      lm.targetRadius,
    );
    pushDecal(state, "crater", pt.x, pt.y, 64, 0.4);
    damageEnemiesInTarget(88, lm.targetRadius, { armorPierce: true }, 54, 4.0);
  } else if (effectKind === "eagle-signal") {
    pushFx(state, "eagle-dive", pt.x, pt.y, 1.15, "#ffe488", lm.targetRadius);
    pushSound(state, "battle-roar");
    damageEnemiesInTarget(82, lm.targetRadius, { armorPierce: true }, 56, 2.5);
  } else if (effectKind === "stoke-watchfire") {
    rekindleBrazier(state, "free", 0.9, 26);
    healAndInspireAlliesInRadius(
      state,
      "free",
      pt,
      lm.targetRadius,
      0.22,
      5.5,
      "#ffcf6a",
      "FLAME BRIGHT!",
    );
    pushFx(state, "fire-zone", pt.x, pt.y, 1.15, "#ff9838", lm.targetRadius);
    damageEnemiesInTarget(
      74,
      lm.targetRadius,
      { fireBane: true, armorPierce: true },
      64,
      2.5,
    );
  } else if (effectKind === "snuff-surge") {
    pushFx(state, "dread-pulse", pt.x, pt.y, 1.15, "#6b389c", lm.targetRadius);
    const brazier = state.structures.find(
      (s) => s.kind === "brazier" && !s.destroyed,
    );
    if (brazier) applyDamageToStructure(state, scenario, brazier, 90);
    damageEnemiesInTarget(56, lm.targetRadius, { armorPierce: true }, 36, 3.5);
  } else if (effectKind === "bridge-keystone") {
    if (
      state.setPieceFlags.bridgeShatterReady &&
      !state.setPieceFlags.bridgeShattered
    ) {
      const gandalf = state.companies.find(
        (c) => c.id === "gandalf-bridge" && c.hp > 0,
      );
      if (gandalf) {
        applyHeroSkillToTarget(
          state,
          scenario,
          gandalf,
          "shatter-bridge",
          getHeroSkillSpec("shatter-bridge"),
        );
        return true;
      }
    }
    pushFx(state, "hero-beam", 545, 280, 1.1, "#fff2ad", lm.targetRadius);
    damageEnemiesInTarget(
      78,
      lm.targetRadius,
      { fireBane: true, armorPierce: true },
      68,
      2.5,
    );
  } else if (effectKind === "seat-reveal") {
    healAndInspireAlliesInRadius(
      state,
      "free",
      pt,
      380,
      0.14,
      5.0,
      "#b8e6ff",
      "FORESEEN!",
    );
    pushFx(state, "hero-beam", lm.x, lm.y, 1.0, "#9de6ff", 110);
    damageEnemiesInTarget(50, lm.targetRadius, { armorPierce: true }, 24, 4.5);
  } else if (effectKind === "boiling-oil") {
    pushFx(state, "oil-splash", pt.x, pt.y, 1.1, "#ff7828", lm.targetRadius);
    pushFx(state, "horn-wave", lm.x, lm.y, 1.1, "#ffe488", 220);
    pushSound(state, "battle-horn-helm");
    pushDecal(state, "scorch", pt.x, pt.y, 60, 0);
    damageEnemiesInTarget(
      82,
      lm.targetRadius,
      { fireBane: true, armorPierce: true },
      62,
      3.5,
    );
  } else if (effectKind === "isen-sluice") {
    const dam = state.structures.find((s) => s.kind === "dam" && !s.destroyed);
    if (dam) {
      applyDamageToStructure(state, scenario, dam, dam.maxHp);
    } else {
      pushFx(state, "flood-wave", pt.x, pt.y, 1.25, "#6ebae0", 260);
      damageEnemiesInTarget(
        78,
        lm.targetRadius,
        { armorPierce: true },
        54,
        3.5,
      );
    }
  } else if (effectKind === "span-detonate") {
    if (!state.collapsedBridges.includes("osgiliath-center-span")) {
      state.setPieceFlags.eastSpanCollapsed = true;
      state.collapsedBridges.push("osgiliath-center-span");
      pushSound(state, "battle-bridge");
    }
    pushFx(state, "bridge-rubble", pt.x, pt.y, 1.2, "#9e8e74", lm.targetRadius);
    pushDecal(state, "crater", pt.x, pt.y, 58, 0);
    damageEnemiesInTarget(84, lm.targetRadius, { armorPierce: true }, 56, 3.0);
  } else if (effectKind === "citadel-trebuchet") {
    pushFx(
      state,
      "ground-cracks",
      pt.x,
      pt.y,
      1.05,
      "#e6ddc6",
      lm.targetRadius,
    );
    pushFx(state, "shockwave", pt.x, pt.y, 1.0, "#ffe488", lm.targetRadius);
    pushDecal(state, "crater", pt.x, pt.y, 62, 0.3);
    damageEnemiesInTarget(94, lm.targetRadius, { armorPierce: true }, 52, 2.5);
  } else if (effectKind === "west-standard") {
    healAndInspireAlliesInRadius(
      state,
      "free",
      { x: 265, y: 280 },
      360,
      0.2,
      6.0,
      "#ffe488",
      "STAND FAST!",
    );
    pushFx(state, "hero-beam", lm.x, lm.y, 1.1, "#ffe896", 155);
    if (scenario.objective.mode === "survive") {
      state.objectiveHp = Math.max(0.5, state.objectiveHp - 4.0);
    }
    damageEnemiesInTarget(46, lm.targetRadius, { fireBane: true }, 34, 2.0);
  } else if (effectKind === "eye-redirect") {
    pushFx(state, "gaze-beam", pt.x, pt.y, 1.15, "#ff6830", lm.targetRadius, {
      originX: 890,
      originY: 280,
    });
    pushDecal(state, "scorch", pt.x, pt.y, 58, 0);
    damageEnemiesInTarget(88, lm.targetRadius, { armorPierce: true }, 48, 3.5);
  } else {
    pushFx(state, "volley-rain", pt.x, pt.y, 1.05, "#d95b43", lm.targetRadius);
    pushDecal(state, "crater", pt.x, pt.y, 52, 0);
    damageEnemiesInTarget(76, lm.targetRadius, { armorPierce: true }, 34, 2.0);
  }

  evaluateBattleOutcome(state, scenario);
  return true;
}

export function startBattle(
  state: BattleState,
  scenario?: BattleScenario,
): BattleState {
  if (state.phase !== "briefing" && state.phase !== "deploy") return state;
  state.phase = "playing";
  state.paused = false;
  if (scenario) {
    const enh = getBattleEnhancement(scenario.id);
    pushSound(
      state,
      state.playerSide === "shadow" ? enh.hornCueShadow : enh.hornCueFree,
    );
  }
  return state;
}

export function togglePause(state: BattleState): BattleState {
  if (state.phase !== "playing") return state;
  state.paused = !state.paused;
  return state;
}

export function setBattleSpeed(
  state: BattleState,
  speed: BattleSpeed,
): BattleState {
  state.speed = speed;
  return state;
}

export function findCompanyAtPoint(
  state: BattleState,
  pt: Point,
  side?: BattleSide,
  pad = 10,
): BattleCompany | null {
  let best: BattleCompany | null = null;
  let bestDist = Infinity;

  for (const company of state.companies) {
    if (company.hp <= 0 || (side && company.side !== side)) continue;
    const d = Math.hypot(company.x - pt.x, company.y - pt.y);
    if (d <= company.radius + pad && d < bestDist) {
      best = company;
      bestDist = d;
    }
  }
  return best;
}

export function findStructureAtPoint(
  state: BattleState,
  pt: Point,
  side?: BattleSide,
  pad = 12,
): BattleStructureState | null {
  let best: BattleStructureState | null = null;
  let bestDist = Infinity;

  for (const struct of state.structures) {
    if (struct.destroyed || (side && struct.side !== side)) continue;
    const d = Math.hypot(struct.x - pt.x, struct.y - pt.y);
    if (d <= struct.radius + pad && d < bestDist) {
      best = struct;
      bestDist = d;
    }
  }
  return best;
}

function applyCompanySelection(
  state: BattleState,
  target: BattleCompany,
  additive: boolean,
): void {
  if (additive) {
    target.selected = !target.selected;
    return;
  }
  for (const c of state.companies) {
    if (c.side === state.playerSide) c.selected = c.id === target.id;
  }
}

export function selectCompaniesInRect(
  state: BattleState,
  rect: BattleRect,
  additive = false,
): number {
  const minX = Math.min(rect.x1, rect.x2);
  const maxX = Math.max(rect.x1, rect.x2);
  const minY = Math.min(rect.y1, rect.y2);
  const maxY = Math.max(rect.y1, rect.y2);

  let count = 0;
  for (const c of state.companies) {
    if (c.side !== state.playerSide || c.hp <= 0) {
      if (!additive) c.selected = false;
      continue;
    }
    const inside =
      c.x + c.radius * 0.5 >= minX &&
      c.x - c.radius * 0.5 <= maxX &&
      c.y + c.radius * 0.5 >= minY &&
      c.y - c.radius * 0.5 <= maxY;
    if (inside) {
      c.selected = true;
      count += 1;
    } else if (!additive) {
      c.selected = false;
    }
  }
  return count;
}

export function selectCompanyById(
  state: BattleState,
  companyId: string,
  additive = false,
): void {
  const target = state.companies.find(
    (c) => c.id === companyId && c.side === state.playerSide && c.hp > 0,
  );
  if (target) applyCompanySelection(state, target, additive);
}

export function selectAllPlayerCompanies(state: BattleState): void {
  for (const c of state.companies) {
    if (c.side === state.playerSide && c.hp > 0) c.selected = true;
  }
}

export function clearSelection(state: BattleState, side?: BattleSide): void {
  for (const c of state.companies) {
    if (!side || c.side === side) c.selected = false;
  }
}

export function issueMoveOrder(
  state: BattleState,
  targetPoint: Point,
  scenario: BattleScenario,
): boolean {
  const selected = getSelectedPlayerCompanies(state);
  if (selected.length === 0) return false;

  const clampedTarget = clampToBounds(targetPoint, scenario.bounds, 12);

  if (selected.length === 1) {
    const only = selected[0]!;
    const safeTarget = pushOutOfBarriers(
      clampedTarget,
      only.radius,
      only,
      scenario.terrain.barriers,
      state.activeBreaches,
      state.collapsedBridges,
      scenario.bounds,
    );
    only.order = {
      kind: "move",
      target: clampToBounds(safeTarget, scenario.bounds, 12),
    };
  } else {
    const cx = selected.reduce((s, c) => s + c.x, 0) / selected.length;
    const cy = selected.reduce((s, c) => s + c.y, 0) / selected.length;
    const angle = Math.atan2(clampedTarget.y - cy, clampedTarget.x - cx);
    const perpX = -Math.sin(angle);
    const perpY = Math.cos(angle);
    const slots = selected.map((_, idx) => {
      const offset = (idx - (selected.length - 1) / 2) * 54;
      return clampToBounds(
        {
          x: clampedTarget.x + perpX * offset,
          y: clampedTarget.y + perpY * offset,
        },
        scenario.bounds,
        16,
      );
    });

    // Separate slots clipped onto the same wall or corner so companies do not deadlock on boids.
    const minSlotDist = 44;
    for (let iter = 0; iter < 6; iter++) {
      let adjusted = false;
      for (let i = 0; i < slots.length; i++) {
        for (let j = i + 1; j < slots.length; j++) {
          const a = slots[i]!;
          const b = slots[j]!;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist < minSlotDist) {
            const fallbackAng = (i + j + 1) * 2.39996;
            const nx = dist > 0.01 ? dx / dist : Math.cos(fallbackAng);
            const ny = dist > 0.01 ? dy / dist : Math.sin(fallbackAng);
            const push = (minSlotDist - dist) * 0.52;
            slots[i] = clampToBounds(
              { x: a.x - nx * push, y: a.y - ny * push },
              scenario.bounds,
              16,
            );
            slots[j] = clampToBounds(
              { x: b.x + nx * push, y: b.y + ny * push },
              scenario.bounds,
              16,
            );
            adjusted = true;
          }
        }
      }
      if (!adjusted) break;
    }

    selected.forEach((company, idx) => {
      const safe = pushOutOfBarriers(
        slots[idx]!,
        company.radius,
        company,
        scenario.terrain.barriers,
        state.activeBreaches,
        state.collapsedBridges,
        scenario.bounds,
      );
      company.order = {
        kind: "move",
        target: clampToBounds(safe, scenario.bounds, 14),
      };
    });
  }

  pushFx(
    state,
    "ripple",
    clampedTarget.x,
    clampedTarget.y,
    0.55,
    state.playerSide === "shadow" ? "#c95b42" : "#b68627",
  );
  return true;
}

export function issueAttackOrder(
  state: BattleState,
  enemyCompanyId: string,
): boolean {
  const enemySide = getEnemySide(state.playerSide);
  const enemy = state.companies.find(
    (c) => c.id === enemyCompanyId && c.side === enemySide && c.hp > 0,
  );
  if (!enemy) return false;

  const selected = getSelectedPlayerCompanies(state);
  if (selected.length === 0) return false;

  for (const company of selected) {
    company.order = { kind: "attack", targetId: enemy.id };
  }
  pushFx(state, "ripple", enemy.x, enemy.y, 0.55, "#9c2820");
  return true;
}

export function issueAttackObjectiveOrder(
  state: BattleState,
  scenario: BattleScenario,
): boolean {
  if (
    !canSideAttackObjective(scenario, state.playerSide) ||
    state.objectiveHp <= 0
  )
    return false;
  const selected = getSelectedPlayerCompanies(state);
  if (selected.length === 0) return false;

  for (const company of selected) {
    company.order = { kind: "attack-objective" };
  }
  pushFx(
    state,
    "ripple",
    scenario.objective.x,
    scenario.objective.y,
    0.55,
    "#9c2820",
  );
  return true;
}

export function issueAttackStructureOrder(
  state: BattleState,
  structureId: string,
): boolean {
  const enemySide = getEnemySide(state.playerSide);
  const struct = state.structures.find(
    (s) => s.id === structureId && s.side === enemySide && !s.destroyed,
  );
  if (!struct) return false;
  const selected = getSelectedPlayerCompanies(state);
  if (selected.length === 0) return false;

  for (const company of selected) {
    company.order = { kind: "attack-structure", structureId: struct.id };
  }
  pushFx(state, "ripple", struct.x, struct.y, 0.55, "#c45b28");
  return true;
}

export function setSelectedStance(
  state: BattleState,
  stance: BattleStance,
): boolean {
  if (state.phase !== "playing") return false;
  const selected = getSelectedPlayerCompanies(state);
  if (selected.length === 0) return false;

  const rippleColor =
    stance === "aggressive"
      ? "#d95b43"
      : stance === "defensive"
        ? "#5a93c4"
        : "#e4ba59";
  for (const company of selected) {
    company.stance = stance;
    pushFx(
      state,
      "ripple",
      company.x,
      company.y,
      0.45,
      rippleColor,
      company.radius + 6,
    );
  }
  return true;
}

function findDensestCompanyCluster(
  companies: readonly BattleCompany[],
  side: BattleSide,
  radius: number,
): Point | null {
  const targets = companies.filter((c) => c.side === side && c.hp > 0);
  if (targets.length === 0) return null;
  let best = targets[0]!;
  let bestScore = -1;
  for (const candidate of targets) {
    let score = 0;
    for (const other of targets) {
      if (Math.hypot(other.x - candidate.x, other.y - candidate.y) <= radius) {
        score += other.hp;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = candidate;
    }
  }
  return { x: best.x, y: best.y };
}

export function isFriendlyPowerEffect(
  effectKind: BattlePowerEffectKind | undefined,
): boolean {
  return (
    effectKind === "heal-ring" ||
    effectKind === "dark-rally" ||
    effectKind === "cloak-sprint"
  );
}

export function findBestPowerTarget(
  state: BattleState,
  powerId: BattlePowerId,
  scenario: BattleScenario,
): Point {
  const power = Object.hasOwn(state.powers, powerId)
    ? state.powers[powerId]
    : undefined;
  const radius = power?.radius ?? 90;
  const enemySide = getEnemySide(state.playerSide);

  if (isFriendlyPowerEffect(power?.effectKind)) {
    const allies = state.companies.filter(
      (c) => c.side === state.playerSide && c.hp > 0,
    );
    if (allies.length === 0)
      return { x: scenario.objective.x, y: scenario.objective.y };
    const escort = allies.find((c) => c.traits.includes("escort"));
    if (power?.effectKind === "cloak-sprint" && escort) {
      return { x: escort.x, y: escort.y };
    }
    const wounded = allies
      .slice()
      .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
    if (wounded[0] && wounded[0].hp < wounded[0].maxHp) {
      return { x: wounded[0].x, y: wounded[0].y };
    }
    return {
      x: allies.reduce((sum, c) => sum + c.x, 0) / allies.length,
      y: allies.reduce((sum, c) => sum + c.y, 0) / allies.length,
    };
  }
  if (
    power?.effectKind === "bridge-collapse" &&
    !state.collapsedBridges.includes("osgiliath-center-span")
  ) {
    return { x: 568, y: 280 };
  }

  const cluster = findDensestCompanyCluster(state.companies, enemySide, radius);
  if (cluster) return cluster;

  const enemyStruct = state.structures.find(
    (s) => s.side === enemySide && !s.destroyed,
  );
  if (enemyStruct) return { x: enemyStruct.x, y: enemyStruct.y };

  return canSideAttackObjective(scenario, state.playerSide)
    ? { x: scenario.objective.x, y: scenario.objective.y }
    : { x: 480, y: 280 };
}

function applyKnockback(
  company: BattleCompany,
  originX: number,
  originY: number,
  distance: number,
  scenario: BattleScenario,
  state: BattleState,
): void {
  if (company.hp <= 0 || company.traits.includes("siege-engine")) return;
  const dx = company.x - originX;
  const dy = company.y - originY;
  const len = Math.hypot(dx, dy);
  const nx = len > 0.01 ? dx / len : Math.cos(company.facing + Math.PI);
  const ny = len > 0.01 ? dy / len : Math.sin(company.facing + Math.PI);
  const moved = clampToBounds(
    { x: company.x + nx * distance, y: company.y + ny * distance },
    scenario.bounds,
    6,
  );
  const safe = pushOutOfBarriers(
    moved,
    company.radius,
    company,
    scenario.terrain.barriers,
    state.activeBreaches,
    state.collapsedBridges,
    scenario.bounds,
  );
  company.x = safe.x;
  company.y = safe.y;
  company.chargeDistance = 0;
}

function healAndInspireAlliesInRadius(
  state: BattleState,
  side: BattleSide,
  pt: Point,
  radius: number,
  healRatio: number,
  inspireSec: number,
  fxColor: string,
  calloutLabel?: string,
): void {
  for (const company of state.companies) {
    if (company.side !== side || company.hp <= 0) continue;
    if (
      Math.hypot(company.x - pt.x, company.y - pt.y) <=
      radius + company.radius * 0.45
    ) {
      if (healRatio > 0) {
        company.hp = Math.min(
          company.maxHp,
          company.hp + company.maxHp * healRatio,
        );
        syncSoldiersFromHp(company);
      }
      if (inspireSec > 0) {
        company.inspiredTimerSec = Math.max(
          company.inspiredTimerSec,
          inspireSec,
        );
      }
      company.dreadTimerSec = 0;
      company.blindedTimerSec = 0;
      company.slowTimerSec = 0;
      if (calloutLabel)
        pushCallout(state, calloutLabel, company.x, company.y - 24, fxColor);
      pushFx(state, "spawn", company.x, company.y, 0.7, fxColor);
    }
  }
}

function executeAreaPowerEffect(
  state: BattleState,
  castingSide: BattleSide,
  effectKind: BattlePowerEffectKind | "dread-howl" | "sauron-gaze",
  pt: Point,
  radius: number,
  damage: number,
  scenario: BattleScenario,
  summonSpawn?: Omit<BattleCompanySpawn, "x" | "y" | "facing">,
): void {
  const enemySide = getEnemySide(castingSide);

  if (
    effectKind === "heal-ring" ||
    effectKind === "dark-rally" ||
    effectKind === "cloak-sprint"
  ) {
    const isDark = effectKind === "dark-rally";
    const isCloak = effectKind === "cloak-sprint";
    const healRatio = isDark ? 0.34 : isCloak ? 0.26 : 0.42;
    const fxColor = isDark ? "#e56e52" : isCloak ? "#8be6ba" : "#78d958";
    pushFx(state, "heal-ring", pt.x, pt.y, 1.15, fxColor, radius);
    pushSound(state, isDark ? "battle-dread" : "battle-heal");
    healAndInspireAlliesInRadius(
      state,
      castingSide,
      pt,
      radius,
      healRatio,
      isDark ? 4.0 : isCloak ? 6.0 : 0,
      fxColor,
      isDark ? "SURGE!" : isCloak ? "CLOAK SLIP!" : undefined,
    );
    return;
  }

  if (effectKind === "dread-howl") {
    applyDreadHowl(state, enemySide, pt, radius + 8, 5.5, damage, scenario);
    return;
  }

  if (effectKind === "summon-reinforcement" && summonSpawn) {
    const uid = `${summonSpawn.id}-${state.stats.powersUsed}-${state.companies.length}`;
    const safePt = clampToBounds(pt, scenario.bounds, 18);
    const spawned = spawnCompany(
      {
        ...summonSpawn,
        id: uid,
        x: safePt.x,
        y: safePt.y,
        facing: castingSide === "free" ? 0 : Math.PI,
      },
      state.playerSide,
    );
    const cleared = pushOutOfBarriers(
      { x: spawned.x, y: spawned.y },
      spawned.radius,
      spawned,
      scenario.terrain.barriers,
      state.activeBreaches,
      state.collapsedBridges,
      scenario.bounds,
    );
    spawned.x = cleared.x;
    spawned.y = cleared.y;
    if (spawned.archetype === "cavalry" || spawned.traits.includes("flying")) {
      spawned.ambushReady = true;
    }
    state.companies.push(spawned);
    pushFx(
      state,
      "spawn",
      spawned.x,
      spawned.y,
      1.0,
      castingSide === "free" ? "#e4ba59" : "#d94f3d",
      radius * 0.7,
    );
    pushSound(state, castingSide === "free" ? "battle-horn" : "battle-dread");
    pushCallout(
      state,
      `${spawned.shortName.toUpperCase()}!`,
      spawned.x,
      spawned.y - 24,
      "#ffe49a",
      1.4,
    );
    if (damage > 0) {
      for (const enemy of state.companies) {
        if (enemy.side !== enemySide || enemy.hp <= 0) continue;
        if (Math.hypot(enemy.x - spawned.x, enemy.y - spawned.y) <= radius) {
          applyDamageToCompany(
            state,
            enemy,
            damage,
            spawned.archetype,
            { armorPierce: true },
            scenario,
          );
          applyKnockback(enemy, spawned.x, spawned.y, 26, scenario, state);
        }
      }
    }
    evaluateBattleOutcome(state, scenario);
    return;
  }

  // Offensive targeted powers
  const isFire =
    effectKind === "fire-zone" ||
    effectKind === "sauron-gaze" ||
    effectKind === "boiling-oil" ||
    effectKind === "stoke-fire";
  const isMiasma = effectKind === "dread-miasma" || effectKind === "fell-swoop";
  const isBoulders =
    effectKind === "siege-boulders" || effectKind === "naval-broadside";
  const isEagle = effectKind === "eagle-swoop";
  const isPierce = effectKind === "pierce-barrage";
  const isOath = effectKind === "oathbreaker-sweep";
  const isBridgeDrop = effectKind === "bridge-collapse";
  const isBatBlind = effectKind === "bat-blind";
  const isShieldCharge = effectKind === "shield-charge";

  let effectPt = pt;
  if (
    isBridgeDrop &&
    !state.collapsedBridges.includes("osgiliath-center-span")
  ) {
    state.collapsedBridges.push("osgiliath-center-span");
    state.setPieceFlags.eastSpanCollapsed = true;
    effectPt = { x: 568, y: 280 };
    pushFx(state, "bridge-rubble", effectPt.x, effectPt.y, 1.25, "#9e8e74", 98);
    pushDecal(state, "crater", effectPt.x, effectPt.y, 58, 0);
    pushCallout(
      state,
      "EAST SPAN COLLAPSED!",
      effectPt.x,
      effectPt.y - 26,
      "#ffe49a",
      1.7,
    );
    pushSound(state, "battle-bridge");
    triggerDramaticFlash(state, "rgba(182, 224, 248, 0.36)", 0.55, 0.25);
  } else if (isBridgeDrop) {
    pushFx(
      state,
      "bridge-rubble",
      effectPt.x,
      effectPt.y,
      1.0,
      "#9e8e74",
      radius,
    );
    pushDecal(state, "crater", effectPt.x, effectPt.y, radius * 0.7, 0);
    pushSound(state, "battle-breach");
  } else if (isOath) {
    pushFx(
      state,
      "ghost-tide",
      effectPt.x,
      effectPt.y,
      1.15,
      "#6ef0b4",
      radius,
    );
    pushSound(state, "battle-ghost");
    pushCallout(
      state,
      "OATHBREAKERS!",
      effectPt.x,
      effectPt.y - 24,
      "#9efad0",
      1.5,
    );
  } else if (isBatBlind) {
    pushFx(state, "bat-swirl", effectPt.x, effectPt.y, 1.05, "#422c4a", radius);
    pushSound(state, "battle-dread");
    pushCallout(
      state,
      "BAT CLOUD!",
      effectPt.x,
      effectPt.y - 24,
      "#dcb2f2",
      1.3,
    );
  } else if (isShieldCharge) {
    pushFx(state, "shockwave", effectPt.x, effectPt.y, 0.95, "#e4ba59", radius);
    pushFx(
      state,
      "ground-cracks",
      effectPt.x,
      effectPt.y,
      0.95,
      "#9e7328",
      radius * 0.75,
    );
    pushSound(state, "battle-breach");
    healAndInspireAlliesInRadius(
      state,
      castingSide,
      effectPt,
      radius,
      0.24,
      5.0,
      "#ffe49a",
      "KHAZÂD!",
    );
  } else if (isEagle) {
    pushFx(
      state,
      "eagle-dive",
      effectPt.x,
      effectPt.y,
      0.95,
      "#f0c85c",
      radius,
    );
    pushSound(state, "battle-horn");
  } else if (isMiasma) {
    pushFx(
      state,
      "dread-pulse",
      effectPt.x,
      effectPt.y,
      1.05,
      "#8f2c2c",
      radius,
    );
    pushSound(
      state,
      effectKind === "fell-swoop" ? "battle-roar" : "battle-dread",
    );
  } else if (isFire) {
    if (effectKind === "sauron-gaze") {
      pushFx(
        state,
        "gaze-beam",
        effectPt.x,
        effectPt.y,
        0.9,
        "#ff4d2e",
        radius,
        { originX: 890, originY: 280 },
      );
      pushDecal(
        state,
        "scorch",
        effectPt.x,
        effectPt.y,
        radius * 0.85,
        0,
        "#3b1c14",
      );
    } else if (effectKind === "boiling-oil") {
      pushFx(
        state,
        "oil-splash",
        effectPt.x,
        effectPt.y,
        1.0,
        "#ff8b28",
        radius,
      );
      pushDecal(
        state,
        "scorch",
        effectPt.x,
        effectPt.y,
        radius * 0.8,
        0,
        "#241812",
      );
    } else {
      pushDecal(state, "scorch", effectPt.x, effectPt.y, radius * 0.8, 0);
    }
    if (effectKind === "stoke-fire") {
      healAndInspireAlliesInRadius(
        state,
        castingSide,
        effectPt,
        radius,
        0,
        5.0,
        "#ff9f72",
        "STOKED!",
      );
    }
    pushFx(state, "fire-zone", effectPt.x, effectPt.y, 1.05, "#ff7828", radius);
    pushSound(state, "battle-breach");
  } else if (effectKind === "naval-broadside") {
    pushFx(state, "oil-splash", effectPt.x, effectPt.y, 1.0, "#9ee6ff", radius);
    pushFx(state, "shockwave", effectPt.x, effectPt.y, 0.95, "#e4ba59", radius);
    pushDecal(state, "crater", effectPt.x, effectPt.y, radius * 0.74, 0);
    pushSound(state, "battle-breach");
    triggerDramaticFlash(state, "rgba(255, 168, 72, 0.28)", 0.42);
  } else {
    pushFx(
      state,
      isBoulders ? "shockwave" : "volley-rain",
      effectPt.x,
      effectPt.y,
      0.95,
      castingSide === "shadow" ? "#cf4032" : "#e4ba59",
      radius,
    );
    pushDecal(
      state,
      isBoulders ? "crater" : "arrows",
      effectPt.x,
      effectPt.y,
      radius * 0.72,
      0,
    );
    pushSound(state, isBoulders ? "battle-breach" : "battle-volley");
  }

  // Spawn visual projectile arcs for volleys, pierce barrages, boulders, firebrands & ship broadsides
  if (
    effectKind === "arrow-volley" ||
    effectKind === "pierce-barrage" ||
    effectKind === "siege-boulders" ||
    effectKind === "fire-zone" ||
    effectKind === "naval-broadside"
  ) {
    const objOnLeft = scenario.objective.x <= 480;
    const originOnLeft = canSideAttackObjective(scenario, castingSide)
      ? !objOnLeft
      : objOnLeft;
    const originX =
      effectKind === "naval-broadside"
        ? 96
        : originOnLeft
          ? Math.max(20, effectPt.x - 220)
          : Math.min(940, effectPt.x + 220);
    const originYBase =
      effectKind === "naval-broadside" ? 388 : Math.max(24, effectPt.y - 110);
    const projStyle: BattleProjectileStyle =
      effectKind === "naval-broadside"
        ? "ballista"
        : isBoulders
          ? "boulder"
          : effectKind === "fire-zone"
            ? "firebrand"
            : isPierce
              ? castingSide === "free"
                ? "elven-arrow"
                : "bolt"
              : "arrow";
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const spread = (i % 2 === 0 ? 0.35 : 0.62) * radius;
      state.projectiles.push({
        side: castingSide,
        startX: originX,
        startY: originYBase + (i - 2.5) * 14,
        targetX: effectPt.x + Math.cos(ang) * spread,
        targetY: effectPt.y + Math.sin(ang) * spread,
        targetId: "__fx__",
        progress: 0,
        durationSec: 0.38 + (i % 3) * 0.08,
        damage: 0,
        attackerArchetype: isBoulders ? "heavy" : "archers",
        style: projStyle,
      });
    }
  }

  // Spawn lingering ground hazard for fire-zone, sauron-gaze, boiling-oil, stoke-fire & dread-miasma
  if (isFire || effectKind === "dread-miasma") {
    state.dynamicHazards.push({
      kind: effectKind === "dread-miasma" ? "miasma" : "fire",
      affectsSide: enemySide,
      x: effectPt.x,
      y: effectPt.y,
      radius: radius * 0.85,
      dps:
        effectKind === "dread-miasma"
          ? 11
          : effectKind === "boiling-oil"
            ? 16
            : 14,
      remainingSec: 6.5,
    });
  }

  for (const enemy of state.companies) {
    if (enemy.side !== enemySide || enemy.hp <= 0) continue;
    const dist = Math.hypot(enemy.x - effectPt.x, enemy.y - effectPt.y);
    if (dist <= radius + enemy.radius * 0.45) {
      const atkArch: BattleArchetype =
        isBoulders || isEagle || isOath || isBridgeDrop || isShieldCharge
          ? "heavy"
          : "archers";
      let dmg = damage;
      if (
        isBoulders &&
        (enemy.archetype === "heavy" || enemy.traits.includes("siege-engine"))
      ) {
        dmg *= 1.3;
      }
      if (effectKind === "boiling-oil" && enemy.traits.includes("ladder")) {
        dmg *= 1.6;
      }
      applyDamageToCompany(
        state,
        enemy,
        dmg,
        atkArch,
        {
          armorPierce:
            isPierce ||
            isBoulders ||
            isOath ||
            isBridgeDrop ||
            isShieldCharge ||
            effectKind === "sauron-gaze",
          fireBane: isFire || isOath,
        },
        scenario,
      );
      if (
        isEagle ||
        effectKind === "naval-broadside" ||
        isBridgeDrop ||
        isShieldCharge
      ) {
        applyKnockback(
          enemy,
          effectPt.x,
          effectPt.y,
          isEagle ? 52 : 38,
          scenario,
          state,
        );
        enemy.slowTimerSec = Math.max(enemy.slowTimerSec, 2.5);
      } else if (isBoulders || effectKind === "fell-swoop") {
        applyKnockback(enemy, effectPt.x, effectPt.y, 28, scenario, state);
      }
      if (isMiasma || isOath) {
        if (!enemy.isHero)
          enemy.dreadTimerSec = Math.max(enemy.dreadTimerSec, 4.8);
        enemy.slowTimerSec = Math.max(enemy.slowTimerSec, 3.2);
      }
      if (isBatBlind) {
        enemy.blindedTimerSec = Math.max(enemy.blindedTimerSec, 6.0);
      }
      pushFx(
        state,
        "clash",
        enemy.x,
        enemy.y,
        0.3,
        isOath ? "#72f5be" : castingSide === "shadow" ? "#cf4032" : "#e4ba59",
      );
    }
  }

  // Damage enemy structures (e.g. Northern Isen Dam or Watch-Fire Brazier)
  for (const struct of state.structures) {
    if (struct.destroyed || struct.side !== enemySide) continue;
    if (
      Math.hypot(struct.x - effectPt.x, struct.y - effectPt.y) <=
      radius + struct.radius
    ) {
      const structDmg =
        isMiasma && struct.kind === "brazier"
          ? 90
          : isBoulders
            ? 78
            : isFire || isPierce
              ? 44
              : 32;
      applyDamageToStructure(state, scenario, struct, structDmg);
    }
  }

  if (
    canSideAttackObjective(scenario, castingSide) &&
    state.objectiveHp > 0 &&
    Math.hypot(
      scenario.objective.x - effectPt.x,
      scenario.objective.y - effectPt.y,
    ) <=
      radius + scenario.objective.radius
  ) {
    applyDamageToObjective(state, scenario, isBoulders ? 74 : 40);
  }
  evaluateBattleOutcome(state, scenario);
}

export function castBattlePower(
  state: BattleState,
  powerId: BattlePowerId,
  targetPoint: Point,
  scenario: BattleScenario,
): boolean {
  if (state.phase !== "playing") return false;
  const power = Object.hasOwn(state.powers, powerId)
    ? state.powers[powerId]
    : undefined;
  if (!power || power.cooldownRemainingSec > 0) return false;

  const pt = clampToBounds(targetPoint, scenario.bounds, 0);
  power.cooldownRemainingSec = power.cooldownSec;
  state.stats.powersUsed += 1;
  state.bannerText = power.banner;
  state.bannerTimerSec = 3.4;

  executeAreaPowerEffect(
    state,
    state.playerSide,
    power.effectKind,
    pt,
    power.radius,
    power.damage,
    scenario,
    power.summonSpawn,
  );
  return true;
}

function resolveActiveHeroForSkill(
  state: BattleState,
  scenario: BattleScenario,
): {
  company: BattleCompany;
  skillId: BattleHeroSkillId;
  cooldownRemainingSec: number;
  contextualReady: boolean;
} | null {
  const playerHeroes = state.companies.filter(
    (c) => c.side === state.playerSide && c.hp > 0 && c.heroSkillId,
  );
  if (playerHeroes.length === 0) return null;

  const shatterReady =
    scenario.setPiece === "khazad-dum-bridge" &&
    state.playerSide === "free" &&
    Boolean(state.setPieceFlags.bridgeShatterReady) &&
    !state.setPieceFlags.bridgeShattered;
  const gandalfBridge = shatterReady
    ? playerHeroes.find((c) => c.id === "gandalf-bridge")
    : undefined;
  const selectedHero = playerHeroes.find((c) => c.selected);
  const company = gandalfBridge ?? selectedHero ?? playerHeroes[0]!;
  let skillId = company.heroSkillId!;
  let cooldownRemainingSec = company.heroSkillCooldownSec;
  let contextualReady = false;

  if (gandalfBridge) {
    skillId = "shatter-bridge";
    cooldownRemainingSec = 0;
    contextualReady = true;
  }

  return { company, skillId, cooldownRemainingSec, contextualReady };
}

function pointToSegmentDist(p: Point, a: Point, b: Point): number {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const lenSq = abx * abx + aby * aby;
  if (lenSq < 1e-6) return Math.hypot(p.x - a.x, p.y - a.y);
  const t = clamp(((p.x - a.x) * abx + (p.y - a.y) * aby) / lenSq, 0, 1);
  return Math.hypot(p.x - (a.x + abx * t), p.y - (a.y + aby * t));
}

function applyHeroSkillToTarget(
  state: BattleState,
  scenario: BattleScenario,
  hero: BattleCompany,
  skillId: BattleHeroSkillId,
  spec: ReturnType<typeof getHeroSkillSpec>,
): void {
  const enemySide = getEnemySide(hero.side);
  const fxColor = hero.side === "free" ? "#ffe388" : "#ff684a";

  const perkCdMult =
    hero.side === state.playerSide
      ? (getActivePerkMods(state, scenario)?.heroCooldownMult ?? 1)
      : 1;
  hero.heroSkillCooldownSec = spec.cooldownSec * perkCdMult;
  hero.attackLungeTimer = 0.28;
  if (hero.side === state.playerSide) state.stats.powersUsed += 1;
  state.bannerText = spec.banner;
  state.bannerTimerSec = 3.6;
  pushSound(state, spec.soundCue);
  if (hero.side === state.playerSide || spec.effectKind === "shatter-bridge") {
    triggerCutIn(state, {
      speaker: hero.shortName,
      title: spec.label,
      quote: spec.banner,
      portraitProfileId: hero.unitProfileId,
      tone: hero.side === "free" ? "gold" : "fire",
    });
  }

  if (spec.effectKind === "shatter-bridge") {
    state.setPieceFlags.bridgeShattered = true;
    state.collapsedBridges.push("khazad-bridge");
    pushFx(state, "hero-beam", 545, 280, 1.35, "#fff4c2", 145);
    pushFx(state, "bridge-rubble", 545, 280, 1.4, "#8a7a64", 110);
    pushCallout(state, "YOU CANNOT PASS!", 545, 240, "#fff2ad", 1.8);
    triggerDramaticFlash(state, "rgba(255, 244, 194, 0.52)", 0.72, 0.32);
    const balrog = state.companies.find((c) => c.id === "durins-bane-boss");
    if (balrog && balrog.hp > 0) {
      const slainSoldiers = balrog.soldiers;
      balrog.hp = 0;
      balrog.selected = false;
      syncSoldiersFromHp(balrog);
      state.stats.shadowCompaniesRouted += 1;
      state.stats.shadowKilledSoldiers += slainSoldiers;
    }
    evaluateBattleOutcome(state, scenario);
    return;
  }

  const nearestEnemy = findNearestEnemy(state, hero, 360);
  if (nearestEnemy) {
    hero.facing = Math.atan2(nearestEnemy.y - hero.y, nearestEnemy.x - hero.x);
  }

  if (spec.rekindlesBrazier) {
    rekindleBrazier(state, hero.side, 0.65, 24);
  }

  const appliesDread =
    skillId === "sauron-ring-pulse" ||
    skillId === "morgul-lunge" ||
    skillId === "angmar-swoop" ||
    skillId === "lidless-terror";

  const hitEnemyInArea = (
    enemy: BattleCompany,
    dmg: number,
    arch: BattleArchetype,
    knockbackPx: number,
    slowSec = 0,
  ) => {
    applyDamageToCompany(
      state,
      enemy,
      dmg,
      arch,
      {
        armorPierce: spec.armorPierce,
        fireBane: spec.fireBane,
        attacker: hero,
      },
      scenario,
    );
    if (knockbackPx > 0) {
      applyKnockback(enemy, hero.x, hero.y, knockbackPx, scenario, state);
    }
    if (slowSec > 0) {
      enemy.slowTimerSec = Math.max(enemy.slowTimerSec, slowSec);
    }
    if (appliesDread && !enemy.isHero) {
      enemy.dreadTimerSec = Math.max(enemy.dreadTimerSec, 4.5);
    }
  };

  if (spec.effectKind === "radial-slam") {
    pushFx(
      state,
      skillId === "root-quake" || skillId === "mattock-slam"
        ? "ground-cracks"
        : "hero-beam",
      hero.x,
      hero.y,
      0.95,
      fxColor,
      spec.radius,
    );
    if (skillId === "root-quake") {
      triggerDramaticFlash(state, "rgba(182, 224, 134, 0.32)", 0.45, 0.16);
    }
    for (const enemy of state.companies) {
      if (enemy.side !== enemySide || enemy.hp <= 0) continue;
      if (
        Math.hypot(enemy.x - hero.x, enemy.y - hero.y) <=
        spec.radius + enemy.radius * 0.4
      ) {
        hitEnemyInArea(
          enemy,
          spec.damage,
          "heavy",
          48,
          skillId === "mattock-slam" ? 4.5 : 3.0,
        );
        if (skillId === "dawn-flash") {
          enemy.blindedTimerSec = Math.max(enemy.blindedTimerSec, 6.5);
        }
      }
    }
    for (const struct of state.structures) {
      if (struct.destroyed || struct.side !== enemySide) continue;
      if (
        Math.hypot(struct.x - hero.x, struct.y - hero.y) <=
        spec.radius + struct.radius
      ) {
        applyDamageToStructure(state, scenario, struct, spec.damage);
      }
    }
    if (
      canSideAttackObjective(scenario, hero.side) &&
      state.objectiveHp > 0 &&
      Math.hypot(
        scenario.objective.x - hero.x,
        scenario.objective.y - hero.y,
      ) <=
        spec.radius + scenario.objective.radius
    ) {
      applyDamageToObjective(state, scenario, spec.damage);
    }
  } else if (spec.effectKind === "arc-cleave") {
    pushFx(
      state,
      "cleave-arc",
      hero.x,
      hero.y,
      0.42,
      fxColor,
      spec.radius * 0.85,
      {
        angle: hero.facing,
      },
    );
    for (const enemy of state.companies) {
      if (enemy.side !== enemySide || enemy.hp <= 0) continue;
      if (
        Math.hypot(enemy.x - hero.x, enemy.y - hero.y) <=
        spec.radius + enemy.radius * 0.4
      ) {
        hitEnemyInArea(enemy, spec.damage, "heavy", 34);
        if (
          spec.shattersSauronShield &&
          enemy.id === "sauron-black-guard" &&
          !state.setPieceFlags.sauronChallenged
        ) {
          state.setPieceFlags.sauronChallenged = true;
          pushCallout(
            state,
            "DREAD SHIELD BROKEN!",
            enemy.x,
            enemy.y - 30,
            "#ffe49a",
            1.8,
          );
        }
      }
    }
  } else if (spec.effectKind === "line-pierce") {
    const endPt = {
      x: hero.x + Math.cos(hero.facing) * spec.radius,
      y: hero.y + Math.sin(hero.facing) * spec.radius,
    };
    pushFx(state, "line-bolt", endPt.x, endPt.y, 0.45, fxColor, 24, {
      originX: hero.x,
      originY: hero.y,
    });
    for (const enemy of state.companies) {
      if (enemy.side !== enemySide || enemy.hp <= 0) continue;
      if (pointToSegmentDist(enemy, hero, endPt) <= enemy.radius + 26) {
        const dmg = enemy.traits.includes("raft")
          ? spec.damage * 1.9
          : spec.damage;
        hitEnemyInArea(enemy, dmg, "archers", 0);
        pushFx(state, "impact-spark", enemy.x, enemy.y, 0.28, fxColor, 14);
      }
    }
  } else if (spec.effectKind === "dash-charge") {
    const dashStep = 58;
    const rawDash = clampToBounds(
      {
        x: hero.x + Math.cos(hero.facing) * dashStep,
        y: hero.y + Math.sin(hero.facing) * dashStep,
      },
      scenario.bounds,
      10,
    );
    const safeDash = clampToBounds(
      pushOutOfBarriers(
        rawDash,
        hero.radius,
        hero,
        scenario.terrain.barriers,
        state.activeBreaches,
        state.collapsedBridges,
        scenario.bounds,
      ),
      scenario.bounds,
      10,
    );
    pushFx(state, "charge-dust", hero.x, hero.y, 0.45, fxColor);
    hero.x = safeDash.x;
    hero.y = safeDash.y;
    hero.inspiredTimerSec = Math.max(hero.inspiredTimerSec, 4.5);
    if (skillId === "for-frodo") {
      for (const ally of state.companies) {
        if (
          ally.side === hero.side &&
          ally.hp > 0 &&
          Math.hypot(ally.x - hero.x, ally.y - hero.y) <= spec.radius + 60
        ) {
          ally.inspiredTimerSec = Math.max(ally.inspiredTimerSec, 4.5);
        }
      }
    }
    pushFx(state, "shockwave", hero.x, hero.y, 0.55, fxColor, spec.radius);
    for (const enemy of state.companies) {
      if (enemy.side !== enemySide || enemy.hp <= 0) continue;
      if (
        Math.hypot(enemy.x - hero.x, enemy.y - hero.y) <=
        spec.radius + enemy.radius * 0.4
      ) {
        const dmg =
          skillId === "hornburg-sally" && enemy.traits.includes("ladder")
            ? spec.damage * 1.65
            : spec.damage;
        hitEnemyInArea(enemy, dmg, hero.archetype, 44);
      }
    }
    if (skillId === "morgul-lunge") {
      for (const struct of state.structures) {
        if (struct.destroyed || struct.side !== enemySide) continue;
        if (
          Math.hypot(struct.x - hero.x, struct.y - hero.y) <=
          spec.radius + struct.radius
        ) {
          applyDamageToStructure(state, scenario, struct, spec.damage * 0.65);
        }
      }
    }
  } else if (spec.effectKind === "taunt-bulwark") {
    hero.tauntTimerSec = 5.5;
    hero.inspiredTimerSec = Math.max(hero.inspiredTimerSec, 5.5);
    hero.hp = Math.min(hero.maxHp, hero.hp + hero.maxHp * 0.2);
    syncSoldiersFromHp(hero);
    pushFx(state, "horn-wave", hero.x, hero.y, 0.85, "#e4ba59", spec.radius);
    pushCallout(state, "TAUNTING!", hero.x, hero.y - 26, "#ffe49a", 1.4);
    for (const enemy of state.companies) {
      if (enemy.side !== enemySide || enemy.hp <= 0) continue;
      if (Math.hypot(enemy.x - hero.x, enemy.y - hero.y) <= spec.radius) {
        hitEnemyInArea(enemy, spec.damage, hero.archetype, 0);
      }
    }
  } else if (spec.effectKind === "rally-aura") {
    pushFx(state, "hero-beam", hero.x, hero.y, 1.0, fxColor, spec.radius);
    pushFx(state, "heal-ring", hero.x, hero.y, 1.0, "#8be66b", spec.radius);
    healAndInspireAlliesInRadius(
      state,
      hero.side,
      hero,
      spec.radius,
      0.24,
      5.5,
      "#ffe49a",
      "RALLIED!",
    );
    for (const enemy of state.companies) {
      if (enemy.side !== enemySide || enemy.hp <= 0) continue;
      if (Math.hypot(enemy.x - hero.x, enemy.y - hero.y) <= spec.radius) {
        hitEnemyInArea(enemy, spec.damage, "heavy", 0);
      }
    }
  }

  evaluateBattleOutcome(state, scenario);
}

export function activateHeroSkill(
  state: BattleState,
  scenario: BattleScenario,
): boolean {
  if (state.phase !== "playing") return false;
  const resolved = resolveActiveHeroForSkill(state, scenario);
  if (!resolved || resolved.cooldownRemainingSec > 0) return false;

  applyHeroSkillToTarget(
    state,
    scenario,
    resolved.company,
    resolved.skillId,
    getHeroSkillSpec(resolved.skillId),
  );
  return true;
}

function stepAiHeroSkills(state: BattleState, scenario: BattleScenario): void {
  const aiSide = getEnemySide(state.playerSide);
  const shatterReady =
    scenario.setPiece === "khazad-dum-bridge" &&
    Boolean(state.setPieceFlags.bridgeShatterReady) &&
    !state.setPieceFlags.bridgeShattered;
  for (const hero of state.companies) {
    if (hero.side !== aiSide || !hero.isHero || hero.hp <= 0) continue;
    if (shatterReady && hero.id === "gandalf-bridge") {
      applyHeroSkillToTarget(
        state,
        scenario,
        hero,
        "shatter-bridge",
        getHeroSkillSpec("shatter-bridge"),
      );
      return;
    }
    if (!hero.heroSkillId || hero.heroSkillCooldownSec > 0) continue;
    // Wait until a foe is close enough and the opening skirmish has unfolded.
    const nearest = findNearestEnemy(state, hero, 145);
    if (!nearest || state.elapsedSec < 12) continue;
    const spec = getHeroSkillSpec(hero.heroSkillId);
    applyHeroSkillToTarget(state, scenario, hero, hero.heroSkillId, spec);
    hero.heroSkillCooldownSec = spec.cooldownSec * 1.35;
    return;
  }
}

export function getSideAbilityActive(
  state: BattleState,
  side: BattleSide,
  effectKind: BattleAbilityEffectKind,
): boolean {
  if (side !== state.playerSide) return false;
  return (
    (state.abilities.horn.activeRemainingSec > 0 &&
      state.abilities.horn.effectKind === effectKind) ||
    (state.abilities["shield-wall"].activeRemainingSec > 0 &&
      state.abilities["shield-wall"].effectKind === effectKind)
  );
}

export function activateBattleAbility(
  state: BattleState,
  abilityId: BattleAbilityId,
  scenario?: BattleScenario,
): boolean {
  if (state.phase !== "playing") return false;
  const ability = Object.hasOwn(state.abilities, abilityId)
    ? state.abilities[abilityId]
    : undefined;
  if (!ability || ability.cooldownRemainingSec > 0) return false;

  ability.activeRemainingSec = ability.durationSec;
  ability.cooldownRemainingSec = ability.cooldownSec;
  state.stats.powersUsed += 1;
  state.bannerText = ability.banner;
  state.bannerTimerSec = 3.2;

  const anchor =
    state.companies.find(
      (c) =>
        c.side === state.playerSide &&
        c.hp > 0 &&
        (c.faction === "rohan" || c.isHero),
    ) ?? state.companies.find((c) => c.side === state.playerSide && c.hp > 0);
  const ax = anchor?.x ?? 480;
  const ay = anchor?.y ?? 280;

  if (ability.effectKind === "surge" || ability.effectKind === "frenzy") {
    pushSound(state, "battle-horn");
    for (const c of state.companies) {
      if (
        c.side === state.playerSide &&
        c.hp > 0 &&
        ability.effectKind === "surge"
      ) {
        c.dreadTimerSec = 0;
      }
    }
    if (anchor) {
      pushFx(
        state,
        "horn-wave",
        ax,
        ay,
        1.0,
        state.playerSide === "shadow" ? "#d94f3d" : "#e4ba59",
      );
    }
  } else if (ability.effectKind === "fire-aura") {
    pushSound(state, "battle-horn");
    pushFx(state, "horn-wave", ax, ay, 1.0, "#ff9c3b");
    rekindleBrazier(state, state.playerSide, 0.55, 22);
  } else if (ability.effectKind === "shockwave") {
    pushSound(state, "battle-breach");
    pushFx(state, "shockwave", ax, ay, 0.9, "#ffe39c", 160);
    const enemySide = getEnemySide(state.playerSide);
    for (const enemy of state.companies) {
      if (enemy.side !== enemySide || enemy.hp <= 0) continue;
      if (Math.hypot(enemy.x - ax, enemy.y - ay) <= 165) {
        const dmg =
          enemy.traits.includes("dread-aura") ||
          enemy.visual === "goblin-infantry"
            ? 54
            : 40;
        applyDamageToCompany(
          state,
          enemy,
          dmg,
          "heavy",
          { armorPierce: true, fireBane: true },
          scenario,
        );
        if (scenario) applyKnockback(enemy, ax, ay, 72, scenario, state);
        enemy.slowTimerSec = Math.max(enemy.slowTimerSec, 3.0);
        pushCallout(state, "PUSHED!", enemy.x, enemy.y - 22, "#ffe28a");
      }
    }
    if (scenario) evaluateBattleOutcome(state, scenario);
  } else if (ability.effectKind === "dread-howl") {
    applyDreadHowl(
      state,
      getEnemySide(state.playerSide),
      { x: ax, y: ay },
      190,
      ability.durationSec,
      18,
      scenario,
    );
  } else if (ability.effectKind === "stealth-ambush") {
    pushSound(state, "battle-dread");
    for (const c of state.companies) {
      if (c.side === state.playerSide && c.hp > 0) {
        c.ambushReady = true;
        pushFx(state, "spawn", c.x, c.y, 0.65, "#9c4840");
      }
    }
  } else {
    pushSound(state, "battle-shield");
    for (const c of state.companies) {
      if (c.side === state.playerSide && c.hp > 0) {
        pushFx(
          state,
          "spawn",
          c.x,
          c.y,
          0.6,
          state.playerSide === "shadow" ? "#9c2820" : "#3a6585",
        );
      }
    }
  }
  return true;
}

interface DamageOptions {
  armorPierce?: boolean;
  fireBane?: boolean;
  flankMult?: number;
  flankLabel?: "REAR FLANK!" | "FLANK!" | null;
  isDot?: boolean;
  attacker?: BattleCompany;
}

function applyDamageToCompany(
  state: BattleState,
  target: BattleCompany,
  rawDamage: number,
  attackerArchetype: BattleArchetype,
  opts: DamageOptions = {},
  scenario?: BattleScenario,
): void {
  if (target.hp <= 0) return;

  let multiplier = getArchetypeMultiplier(attackerArchetype, target.archetype);
  if (opts.armorPierce && multiplier < 1) multiplier = 1;

  if (target.side === state.playerSide) {
    multiplier *= STANCE_MODIFIERS[target.stance].damageTakenMult;
    if (
      !opts.armorPierce &&
      getSideAbilityActive(state, target.side, "fortify")
    ) {
      multiplier *= target.archetype === "infantry" ? 0.55 : 0.75;
    }
  }
  if (getSideAbilityActive(state, target.side, "frenzy")) {
    multiplier *= 1.15;
  }

  if (target.inspiredTimerSec > 0) multiplier *= 0.9;

  // Siege engines (Grond) resist 55% of ranged arrow damage
  const isRanged = ARCHETYPE_STATS[attackerArchetype].isRanged;
  if (isRanged && target.traits.includes("siege-engine")) {
    multiplier *= 0.45;
  }

  // Spectral Oathbreakers resist non-fire mundane blows
  if (target.traits.includes("spectral") && !opts.fireBane) {
    multiplier *= 0.55;
  }

  // Last Alliance Sauron dread shield resists damage until challenged by Gil-galad or Elendil
  if (
    scenario?.setPiece === "last-alliance-dread" &&
    target.id === "sauron-black-guard" &&
    !state.setPieceFlags.sauronChallenged
  ) {
    multiplier *= 0.4;
  }

  // Fire-bane bonus vs Shadow dread creatures (Nazgul, Balrog, Sauron)
  if (opts.fireBane && target.traits.includes("dread-aura")) {
    multiplier *= 1.35;
  }

  // Terrain damage modifiers
  if (scenario) {
    const tMods = getTerrainModifiersAt(target, state, scenario);
    multiplier *= isRanged
      ? tMods.rangedDamageTakenMult
      : tMods.meleeDamageTakenMult;
  }

  // Directional flanking bonus
  if (opts.flankMult && opts.flankMult > 1) {
    multiplier *= opts.flankMult;
    if (!isRanged) state.stats.flankHits += 1;
    if (opts.flankLabel) {
      pushCallout(state, opts.flankLabel, target.x, target.y - 26, "#ffd875");
    }
  }

  const finalDmg = opts.isDot
    ? Math.max(0, rawDamage * multiplier)
    : Math.max(1, rawDamage * multiplier);
  if (finalDmg <= 0) return;
  const prevSoldiers = target.soldiers;
  target.hp = Math.max(0, target.hp - finalDmg);
  if (!opts.isDot || target.hitFlashTimer <= 0) {
    target.hitFlashTimer = opts.isDot ? 0.12 : 0.16;
  }
  target.underAttackTimer = 1.1;

  const nextSoldiers = syncSoldiersFromHp(target);

  const killed = Math.max(0, prevSoldiers - nextSoldiers);
  if (opts.attacker && opts.attacker.hp >= 0) {
    opts.attacker.damageDealt += finalDmg;
    if (killed > 0) opts.attacker.kills += killed;
  }
  if (killed > 0) {
    if (target.side === "shadow") state.stats.shadowKilledSoldiers += killed;
    else state.stats.freeKilledSoldiers += killed;
  }
  if (target.hp <= 0) {
    target.selected = false;
    pushDecal(
      state,
      "fallen-banner",
      target.x,
      target.y,
      18,
      target.facing,
      undefined,
      target.faction,
    );
    pushBounded(
      state.fallenAnims,
      {
        x: target.x,
        y: target.y,
        faction: target.faction,
        facing: target.facing,
        ageSec: 0,
        durationSec: 0.65,
      },
      MAX_FALLEN_ANIMS,
    );
    if (target.side === "shadow") state.stats.shadowCompaniesRouted += 1;
    else state.stats.freeCompaniesLost += 1;
  }
}

function applyDamageToObjective(
  state: BattleState,
  scenario: BattleScenario,
  damage: number,
): void {
  if (state.objectiveHp <= 0) return;
  state.objectiveHp = Math.max(0, state.objectiveHp - damage);
  pushFx(
    state,
    "gate-hit",
    scenario.objective.x,
    scenario.objective.y,
    0.35,
    "#c43429",
  );
  if (scenario.setPiece === "pelennor-grond" && damage >= 35) {
    triggerDramaticFlash(state, "rgba(220, 68, 38, 0.34)", 0.45, 0.18);
  }
  if (state.objectiveHp <= 0) evaluateBattleOutcome(state, scenario);
}

function applyDamageToStructure(
  state: BattleState,
  scenario: BattleScenario,
  struct: BattleStructureState,
  damage: number,
): void {
  if (struct.destroyed) return;
  struct.hp = Math.max(0, struct.hp - damage);
  struct.hitFlashTimer = 0.18;
  pushFx(state, "gate-hit", struct.x, struct.y, 0.35, "#d86b2c");
  if (struct.hp <= 0) {
    struct.destroyed = true;
    onStructureDestroyed(state, scenario, struct);
  }
}

function onStructureDestroyed(
  state: BattleState,
  scenario: BattleScenario,
  struct: BattleStructureState,
): void {
  if (struct.kind === "dam" && !state.setPieceFlags.damBroken) {
    state.setPieceFlags.damBroken = true;
    state.activeBreaches.push("isengard-flood-breach");
    state.bannerText =
      "The Isen Dam shatters! Raging floodwaters drown Orthanc's fire-pits and blast the Ring!";
    state.bannerTimerSec = 5.2;
    pushSound(state, "battle-flood");
    triggerDramaticFlash(state, "rgba(110, 198, 236, 0.44)", 0.65, 0.26);
    pushFx(state, "flood-wave", 560, 280, 1.5, "#6ebae0", 360);
    pushDecal(state, "flood-wash", 540, 190, 68, 0.3);
    pushDecal(state, "flood-wash", 610, 280, 76, 0.15);
    pushDecal(state, "flood-wash", 655, 365, 64, -0.2);
    pushCallout(
      state,
      "FLOOD UNLEASHED!",
      struct.x,
      struct.y + 26,
      "#8de0ff",
      1.6,
    );

    for (const enemy of state.companies) {
      if (enemy.side === "shadow" && enemy.hp > 0 && enemy.x >= 440) {
        applyDamageToCompany(
          state,
          enemy,
          62,
          "heavy",
          { armorPierce: true },
          scenario,
        );
        applyKnockback(enemy, 480, 100, 62, scenario, state);
      }
    }
    applyDamageToObjective(state, scenario, 95);
    evaluateBattleOutcome(state, scenario);
  } else if (struct.kind === "brazier") {
    state.setPieceFlags.brazierSnuffed = true;
    state.bannerText =
      "The Watch-Fire is snuffed! Darkness empowers the Ringwraiths — cast Firebrands to rekindle!";
    state.bannerTimerSec = 4.6;
    pushSound(state, "battle-dread");
    pushCallout(
      state,
      "FIRE SNUFFED!",
      struct.x,
      struct.y - 24,
      "#ff7864",
      1.5,
    );
  }
}

function findNearestEnemy(
  state: BattleState,
  from: BattleCompany,
  maxRange = Infinity,
  scenario?: BattleScenario,
): BattleCompany | null {
  const fromIsRanged = ARCHETYPE_STATS[from.archetype].isRanged;
  let nearest: BattleCompany | null = null;
  let nearestDist = Infinity;

  for (const other of state.companies) {
    if (other.side === from.side || other.hp <= 0) continue;
    if (
      !fromIsRanged &&
      scenario &&
      isRampartMeleeProtected(from, other, state, scenario)
    ) {
      continue;
    }
    const d = Math.hypot(other.x - from.x, other.y - from.y);
    if (d <= maxRange && d < nearestDist) {
      nearest = other;
      nearestDist = d;
    }
  }
  return nearest;
}

function triggerPhase2IfReady(
  state: BattleState,
  scenario: BattleScenario,
): void {
  if (state.phase2Triggered) return;
  const triggerSec =
    state.difficulty === "heroic"
      ? scenario.phase2TriggerSec * 0.88
      : scenario.phase2TriggerSec;
  const byTime = state.elapsedSec >= triggerSec;
  const enemyRoutedCount =
    state.playerSide === "free"
      ? state.stats.shadowCompaniesRouted
      : state.stats.freeCompaniesLost;
  const byKill =
    state.elapsedSec >= scenario.phase2EarlyKillSec && enemyRoutedCount >= 1;
  if (!byTime && !byKill) return;

  state.phase2Triggered = true;
  state.bannerText = scenario.phase2Banner;
  state.bannerTimerSec = 5.0;
  state.enemyAbilityCooldownSec = Math.max(state.enemyAbilityCooldownSec, 4.5);
  const enh = getBattleEnhancement(scenario.id);
  pushSound(state, enh.hornCueFree);
  triggerCutIn(state, enh.phase2CutIn, 3.4);
  triggerDramaticFlash(
    state,
    enh.phase2CutIn.tone === "gold"
      ? "rgba(255, 224, 134, 0.3)"
      : "rgba(218, 62, 42, 0.28)",
    0.55,
    0.16,
  );
  const perkMods = getActivePerkMods(state, scenario);

  for (const spawn of scenario.phase2Companies) {
    const company = spawnCompany(spawn, state.playerSide);
    if (company.side === state.playerSide) {
      applyPerkModsToCompany(company, perkMods);
    } else if (state.difficulty === "heroic") {
      applyHeroicScalingToCompany(company);
    }
    attachReinforcementEntrance(company, scenario);
    state.companies.push(company);
    pushFx(
      state,
      "spawn",
      company.x,
      company.y,
      0.85,
      company.side === "free" ? "#e4ba59" : "#8f241d",
    );
  }
}

function triggerPhase3IfReady(
  state: BattleState,
  scenario: BattleScenario,
  force = false,
): void {
  const triggerSec =
    scenario.phase3TriggerSec !== undefined
      ? state.difficulty === "heroic"
        ? scenario.phase3TriggerSec * 0.88
        : scenario.phase3TriggerSec
      : undefined;
  if (
    state.phase3Triggered ||
    !scenario.phase3Companies ||
    (!force && (triggerSec === undefined || state.elapsedSec < triggerSec))
  ) {
    return;
  }

  state.phase3Triggered = true;
  state.bannerText = scenario.phase3Banner ?? scenario.phase2Banner;
  state.bannerTimerSec = 5.0;
  state.enemyAbilityCooldownSec = Math.max(state.enemyAbilityCooldownSec, 4.5);
  pushSound(state, scenario.phase3SoundCue ?? "battle-horn");
  const enh = getBattleEnhancement(scenario.id);
  if (enh.phase3CutIn) {
    triggerCutIn(state, enh.phase3CutIn, 3.6);
    triggerDramaticFlash(
      state,
      enh.phase3CutIn.tone === "gold"
        ? "rgba(255, 232, 146, 0.36)"
        : enh.phase3CutIn.tone === "frost"
          ? "rgba(136, 230, 218, 0.34)"
          : "rgba(220, 62, 38, 0.34)",
      0.62,
      0.2,
    );
  }
  const perkMods = getActivePerkMods(state, scenario);

  for (const spawn of scenario.phase3Companies) {
    const company = spawnCompany(spawn, state.playerSide);
    if (company.side === state.playerSide) {
      applyPerkModsToCompany(company, perkMods);
    } else if (state.difficulty === "heroic") {
      applyHeroicScalingToCompany(company);
    }
    attachReinforcementEntrance(company, scenario);
    state.companies.push(company);
    pushFx(
      state,
      "spawn",
      company.x,
      company.y,
      0.95,
      company.side === "free" ? "#ffe388" : "#8f241d",
    );
  }

  if (
    scenario.setPiece === "helms-deep-breach" &&
    !state.setPieceFlags.dawnBroken
  ) {
    state.setPieceFlags.dawnBroken = true;
    for (const c of state.companies) {
      if (c.side === "shadow" && c.hp > 0) {
        c.blindedTimerSec = 9.0;
      }
    }
    pushCallout(state, "DAWN BREAKS!", 480, 120, "#ffe896", 1.8);
  } else if (scenario.setPiece === "last-alliance-dread") {
    pushCallout(state, "SAURON COMES FORTH!", 830, 280, "#ff7652", 1.8);
  } else if (scenario.setPiece === "pelennor-grond") {
    pushCallout(state, "HARLOND FLEET LANDS!", 785, 476, "#9de6ff", 1.8);
  }
}

function stepScenarioSetPiece(
  state: BattleState,
  dt: number,
  scenario: BattleScenario,
): void {
  if (scenario.escort) {
    const escSpec = scenario.escort;
    const escort = state.companies.find((c) => c.id === escSpec.companyId);
    if (!escort || escort.hp <= 0) {
      if (
        !state.setPieceFlags.escortLost &&
        !state.setPieceFlags.escortArrived
      ) {
        state.setPieceFlags.escortLost = true;
        pushCallout(
          state,
          "ESCORT LOST!",
          escort?.x ?? 480,
          escort?.y ?? 260,
          "#ff7864",
          1.7,
        );
      }
    } else if (!state.setPieceFlags.escortArrived) {
      const route = [...escSpec.waypoints, escSpec.destination];
      const wpIdx = Math.min(
        route.length - 1,
        Math.max(0, Math.floor(state.escortWpIdx)),
      );
      const wp = route[wpIdx]!;
      const guardRadius = escSpec.requireGuardianRadius ?? 210;
      const hasGuardian = state.companies.some(
        (c) =>
          c.id !== escort.id &&
          c.side === escort.side &&
          c.hp > 0 &&
          Math.hypot(c.x - escort.x, c.y - escort.y) <= guardRadius,
      );
      const enemyBlocking =
        scenario.id === "breaking-fellowship" &&
        state.companies.some(
          (c) =>
            c.side !== escort.side &&
            c.hp > 0 &&
            Math.hypot(c.x - escort.x, c.y - escort.y) <= 95,
        );
      if (
        hasGuardian &&
        !enemyBlocking &&
        (escort.order.kind === "hold" || escort.side !== state.playerSide)
      ) {
        const escSpeed = Math.min(
          34,
          ARCHETYPE_STATS[escort.archetype].speed * escort.speedScale,
        );
        const dist = advanceTowards(
          escort,
          wp.x,
          wp.y,
          0,
          escSpeed,
          dt,
          scenario,
          state.activeBreaches,
          state.collapsedBridges,
        );
        if (dist <= 22 && wpIdx < route.length - 1) {
          state.escortWpIdx = wpIdx + 1;
        }
      }
      if (
        Math.hypot(
          escort.x - escSpec.destination.x,
          escort.y - escSpec.destination.y,
        ) <= escSpec.destinationRadius
      ) {
        state.setPieceFlags.escortArrived = true;
        escort.order = { kind: "hold" };
        pushCallout(
          state,
          `${escSpec.label.toUpperCase()} SAFE!`,
          escort.x,
          escort.y - 24,
          "#9ef08a",
          1.8,
        );
        pushSound(state, "battle-horn");
      }
    }
  }

  const sp = scenario.setPiece;
  if (!sp) return;

  if (sp === "khazad-dum-bridge") {
    if (
      state.setPieceFlags.escortArrived &&
      !state.setPieceFlags.bridgeShatterReady &&
      !state.setPieceFlags.bridgeShattered
    ) {
      const gandalf = state.companies.find(
        (c) => c.id === "gandalf-bridge" && c.hp > 0,
      );
      const balrog = state.companies.find(
        (c) => c.id === "durins-bane-boss" && c.hp > 0,
      );
      const balrogNearSpan = balrog
        ? Math.abs(balrog.x - 545) <= 145 && Math.abs(balrog.y - 280) <= 100
        : false;
      if (gandalf && (balrogNearSpan || state.elapsedSec >= 24)) {
        state.setPieceFlags.bridgeShatterReady = true;
        if (state.playerSide === "free") {
          pushCallout(state, "SHATTER BRIDGE [Q]!", 545, 224, "#fff2ad", 1.9);
          pushSound(state, "battle-hero");
          state.bannerText =
            "The Hobbits are safe! Durin's Bane steps onto the Bridge — press [Q] to Shatter Bridge!";
          state.bannerTimerSec = 5.2;
        } else {
          pushCallout(
            state,
            "GANDALF STANDS AT THE BRIDGE!",
            545,
            224,
            "#ffd08a",
            1.9,
          );
          state.bannerText =
            "The Hobbits reached the East Gate — slay Gandalf before he breaks the Bridge!";
          state.bannerTimerSec = 4.6;
        }
      }
    }
  } else if (sp === "helms-deep-breach") {
    if (!state.setPieceFlags.sapperSpawned && state.elapsedSec >= 11) {
      state.setPieceFlags.sapperSpawned = true;
      const sapper = spawnCompany(
        {
          id: "helms-deep-sapper",
          name: "Blasting-Fire Sapper",
          shortName: "Sapper",
          side: "shadow",
          faction: "shadow",
          archetype: "infantry",
          unitProfileId: "uruk-sapper",
          x: 785,
          y: 376,
          facing: Math.PI,
          soldiers: 3,
          hpScale: 0.72,
          initialTarget: { x: 326, y: 374 },
        },
        state.playerSide,
      );
      state.companies.push(sapper);
      pushFx(state, "spawn", sapper.x, sapper.y, 0.9, "#ff6830");
      pushCallout(
        state,
        "SAPPER CHARGING!",
        sapper.x,
        sapper.y - 26,
        "#ff7840",
        1.5,
      );
      state.bannerText =
        "A Blasting-Fire Sapper sprints for the southern Deeping Culvert!";
      state.bannerTimerSec = 4.2;
      state.enemyAbilityCooldownSec = Math.max(
        state.enemyAbilityCooldownSec,
        4.5,
      );
      pushSound(state, "battle-breach");
    }

    const sapper = state.companies.find((c) => c.id === "helms-deep-sapper");
    if (
      sapper &&
      sapper.hp <= 0 &&
      !state.setPieceFlags.culvertBreached &&
      !state.setPieceFlags.sapperStopped
    ) {
      state.setPieceFlags.sapperStopped = true;
      pushCallout(
        state,
        "SAPPER SLAIN!",
        sapper.x,
        sapper.y - 22,
        "#9be870",
        1.4,
      );
    }

    if (sapper && sapper.hp > 0 && !state.setPieceFlags.culvertBreached) {
      if (Math.hypot(sapper.x - 310, sapper.y - 374) <= 28) {
        state.setPieceFlags.culvertBreached = true;
        state.activeBreaches.push("deeping-culvert");
        sapper.hp = 0;
        sapper.soldiers = 0;
        sapper.selected = false;
        applyDamageToObjective(state, scenario, 55);
        pushFx(state, "breach-blast", 300, 374, 1.25, "#ff7a2e", 96);
        pushDecal(state, "crater", 300, 374, 54, 0);
        pushDecal(state, "scorch", 300, 374, 48, 0.4);
        pushCallout(state, "CULVERT BREACHED!", 300, 344, "#ff8b4a", 1.7);
        pushSound(state, "battle-breach");
        triggerDramaticFlash(state, "rgba(255, 118, 42, 0.42)", 0.58, 0.24);
        state.bannerText =
          "Blasting-fire shatters the Deeping Culvert — the wall is breached!";
        state.bannerTimerSec = 4.8;
        for (const c of state.companies) {
          if (c.hp > 0 && Math.hypot(c.x - 300, c.y - 374) <= 105) {
            if (c.side === "free")
              applyDamageToCompany(
                state,
                c,
                36,
                "heavy",
                { armorPierce: true },
                scenario,
              );
            applyKnockback(c, 300, 374, 52, scenario, state);
          }
        }
      }
    }

    for (const ladder of state.companies) {
      if (
        ladder.hp > 0 &&
        ladder.traits.includes("ladder") &&
        ladder.x <= 344 &&
        Math.abs(ladder.y - 280) > 38
      ) {
        const isNorth = ladder.y < 280;
        const breachId = isNorth ? "deeping-ladder-n" : "deeping-ladder-s";
        if (!state.activeBreaches.includes(breachId)) {
          state.activeBreaches.push(breachId);
        }
        const idx = ladder.traits.indexOf("ladder");
        if (idx >= 0) ladder.traits.splice(idx, 1);
        ladder.unitProfileId = "uruk-berserkers";
        ladder.visual = "uruk-berserker";
        ladder.name = "Uruk Wall Climbers";
        ladder.shortName = "Climbers";
        ladder.speedScale = 1.05;
        ladder.attackScale = 1.2;
        ladder.x = 258;
        ladder.order = { kind: "hold" };
        pushFx(state, "spawn", ladder.x, ladder.y, 0.85, "#e05832");
        pushCallout(
          state,
          "WALL SCALED!",
          ladder.x,
          ladder.y - 22,
          "#ff8b4a",
          1.6,
        );
        pushSound(state, "battle-breach");
        state.bannerText = isNorth
          ? "Uruk siege ladders hook the northern Deeping Wall!"
          : "Uruk siege ladders hook the southern Deeping Wall!";
        state.bannerTimerSec = 4.2;
      }
    }
  } else if (sp === "pelennor-grond") {
    if (!state.setPieceFlags.grondSpawned && state.elapsedSec >= 9) {
      state.setPieceFlags.grondSpawned = true;
      const grond = spawnCompany(
        {
          id: "pelennor-grond",
          name: "Grond, Hammer of the Underworld",
          shortName: "Grond",
          side: "shadow",
          faction: "shadow",
          archetype: "heavy",
          unitProfileId: "grond-ram",
          isBoss: true,
          x: 822,
          y: 280,
          facing: Math.PI,
          soldiers: 1,
          hpScale: 1.45,
          initialTarget: { x: 112, y: 280 },
        },
        state.playerSide,
      );
      if (state.playerSide === "shadow")
        grond.order = { kind: "attack-objective" };
      state.companies.push(grond);
      pushFx(state, "spawn", grond.x, grond.y, 1.0, "#ff5533");
      pushCallout(
        state,
        "GROND ADVANCES!",
        grond.x,
        grond.y - 28,
        "#ff7855",
        1.6,
      );
      state.bannerText =
        "Grond rolls across the Pelennor toward the Great Gate of Minas Tirith!";
      state.bannerTimerSec = 4.5;
      state.enemyAbilityCooldownSec = Math.max(
        state.enemyAbilityCooldownSec,
        5.0,
      );
      pushSound(state, "battle-dread");
    }
    const grond = state.companies.find((c) => c.id === "pelennor-grond");
    if (grond && grond.hp <= 0 && !state.setPieceFlags.grondDestroyed) {
      state.setPieceFlags.grondDestroyed = true;
      pushCallout(
        state,
        "GROND SHATTERED!",
        grond.x,
        grond.y - 24,
        "#ffe28a",
        1.5,
      );
    }
  } else if (sp === "osgiliath-rafts") {
    const wave1 = !state.setPieceFlags.raftsWave1 && state.elapsedSec >= 9;
    const wave2 = !state.setPieceFlags.raftsWave2 && state.elapsedSec >= 24;
    if (wave1 || wave2) {
      if (wave1) state.setPieceFlags.raftsWave1 = true;
      if (wave2) state.setPieceFlags.raftsWave2 = true;
      const suffix = wave1 ? "w1" : "w2";
      for (const [tag, y] of [
        ["n", 122],
        ["s", 438],
      ] as const) {
        const raft = spawnCompany(
          {
            id: `morgul-raft-${suffix}-${tag}`,
            name: "Morgul River Raft",
            shortName: "Raft",
            side: "shadow",
            faction: "shadow",
            archetype: "infantry",
            unitProfileId: "morgul-raft",
            x: 642,
            y,
            facing: Math.PI,
            soldiers: 5,
            hpScale: 0.65,
            initialTarget: { x: 468, y },
          },
          state.playerSide,
        );
        state.companies.push(raft);
        pushFx(state, "spawn", raft.x, raft.y, 0.75, "#9c2820");
      }
      state.bannerText =
        "Morgul Rafts push across the dark Anduin north & south of the bridge!";
      state.bannerTimerSec = 4.0;
    }

    // Disembark rafts that reach the West Bank
    for (const c of state.companies) {
      if (c.hp > 0 && c.traits.includes("raft") && c.x <= 496) {
        const idx = c.traits.indexOf("raft");
        if (idx >= 0) c.traits.splice(idx, 1);
        c.name = "Morgul River Raiders";
        c.shortName = "Raiders";
        c.unitProfileId = "mordor-orcs";
        c.visual = "orc-infantry";
        c.speedScale = 1.0;
        c.order = { kind: "hold" };
        pushFx(state, "spawn", c.x, c.y, 0.7, "#c43429");
        pushCallout(state, "RAFT LANDED!", c.x, c.y - 22, "#ff8b72");
      }
    }
  } else if (sp === "amon-hen-ambush") {
    if (!state.setPieceFlags.ambushWave && state.elapsedSec >= 10) {
      state.setPieceFlags.ambushWave = true;
      const ambusher = spawnCompany(
        {
          id: "amon-hen-thicket-ambush",
          name: "Thicket Uruk Ambushers",
          shortName: "Ambush",
          side: "shadow",
          faction: "shadow",
          archetype: "infantry",
          unitProfileId: "uruk-berserkers",
          x: 245,
          y: 66,
          facing: 0.35,
          soldiers: 6,
          hpScale: 0.85,
          initialTarget: { x: 640, y: 210 },
        },
        state.playerSide,
      );
      ambusher.ambushReady = true;
      state.companies.push(ambusher);
      pushFx(state, "spawn", ambusher.x, ambusher.y, 0.8, "#c43429");
      pushCallout(
        state,
        "WOODLAND AMBUSH!",
        ambusher.x,
        ambusher.y + 22,
        "#ff8b72",
        1.4,
      );
    }
  } else if (sp === "azanulbizar-duel") {
    const azog = state.companies.find((c) => c.id === "azog-troll-guard");
    if (azog && azog.hp <= 0 && !state.setPieceFlags.azogSlain) {
      state.setPieceFlags.azogSlain = true;
      pushCallout(state, "AZOG SLAIN!", azog.x, azog.y - 26, "#ffe28a", 1.8);
      pushSound(state, "battle-victory");
    }
  } else if (sp === "last-alliance-dread") {
    const sauron = state.companies.find((c) => c.id === "sauron-black-guard");
    if (sauron && sauron.hp > 0 && !state.setPieceFlags.sauronChallenged) {
      const challenger = state.companies.find(
        (c) =>
          (c.id === "gil-galad-lindon" || c.id === "elendil-arnor") &&
          c.hp > 0 &&
          Math.hypot(c.x - sauron.x, c.y - sauron.y) <= 72,
      );
      if (challenger) {
        state.setPieceFlags.sauronChallenged = true;
        pushCallout(
          state,
          "SAURON CHALLENGED!",
          sauron.x,
          sauron.y - 28,
          "#ffe28a",
          1.8,
        );
        state.bannerText = `${challenger.shortName} locks blades with Sauron — his Dread Aura falters!`;
        state.bannerTimerSec = 4.2;
      }
    }
  } else if (sp === "five-armies-spurs") {
    const playerBonus =
      state.controlPoints.length === 2 &&
      state.controlPoints.every((cp) => cp.owner === state.playerSide);
    if (playerBonus) {
      for (const ab of Object.values(state.abilities)) {
        ab.cooldownRemainingSec = Math.max(
          0,
          ab.cooldownRemainingSec - dt * 0.25,
        );
      }
      for (const pw of Object.values(state.powers)) {
        pw.cooldownRemainingSec = Math.max(
          0,
          pw.cooldownRemainingSec - dt * 0.25,
        );
      }
    }
  }
}

function stepTelegraphsAndHazards(
  state: BattleState,
  dt: number,
  scenario: BattleScenario,
): void {
  // Active dynamic hazards (Fire & Miasma clouds)
  for (let i = state.dynamicHazards.length - 1; i >= 0; i--) {
    const haz = state.dynamicHazards[i]!;
    haz.remainingSec -= dt;
    for (const c of state.companies) {
      if (
        c.hp <= 0 ||
        c.side !== haz.affectsSide ||
        c.traits.includes("flying")
      )
        continue;
      if (Math.hypot(c.x - haz.x, c.y - haz.y) <= haz.radius) {
        applyDamageToCompany(
          state,
          c,
          haz.dps * dt,
          "archers",
          { armorPierce: true, fireBane: haz.kind === "fire", isDot: true },
          scenario,
        );
        if (haz.kind === "miasma")
          c.slowTimerSec = Math.max(c.slowTimerSec, 0.3);
      }
    }
    if (haz.remainingSec <= 0) state.dynamicHazards.splice(i, 1);
  }

  // Static terrain hazard zones (e.g. Orthanc Fire-Pits)
  for (const zone of scenario.terrain.zones ?? []) {
    if (zone.kind !== "hazard" || !isZoneActive(zone, state)) continue;
    for (const c of state.companies) {
      if (c.hp <= 0 || c.traits.includes("flying")) continue;
      if (
        zone.affectsSide &&
        zone.affectsSide !== "both" &&
        zone.affectsSide !== c.side
      )
        continue;
      if (pointInZone(c, zone)) {
        applyDamageToCompany(
          state,
          c,
          10 * dt,
          "archers",
          { armorPierce: true, isDot: true },
          scenario,
        );
      }
    }
  }

  // Enemy commander telegraphed abilities
  const enemySide = getEnemySide(state.playerSide);
  const enemyAlive = state.companies.some(
    (c) => c.side === enemySide && c.hp > 0,
  );
  const spec = scenario.enemyAbilitySpecs?.[enemySide];
  if (spec && enemyAlive && state.telegraphs.length === 0) {
    state.enemyAbilityCooldownSec -= dt;
    if (state.enemyAbilityCooldownSec <= 0) {
      const targetPt = findDensestCompanyCluster(
        state.companies,
        state.playerSide,
        spec.radius,
      );
      if (targetPt) {
        state.telegraphs.push({
          label: spec.label,
          side: enemySide,
          effectKind: spec.effectKind,
          x: targetPt.x,
          y: targetPt.y,
          radius: spec.radius,
          damage: spec.damage,
          elapsedSec: 0,
          durationSec: spec.windupSec,
        });
        state.bannerText = spec.banner;
        state.bannerTimerSec = 3.0;
        if (spec.soundCue) pushSound(state, spec.soundCue);
        state.enemyAbilityCooldownSec =
          spec.cooldownSec * (state.difficulty === "heroic" ? 0.82 : 1);
      } else {
        state.enemyAbilityCooldownSec = 4;
      }
    }
  }

  for (let i = state.telegraphs.length - 1; i >= 0; i--) {
    const tel = state.telegraphs[i]!;
    tel.elapsedSec += dt;
    if (tel.elapsedSec >= tel.durationSec) {
      executeAreaPowerEffect(
        state,
        tel.side,
        tel.effectKind,
        { x: tel.x, y: tel.y },
        tel.radius,
        tel.damage,
        scenario,
      );
      state.telegraphs.splice(i, 1);
    }
  }
}

function stepControlPoints(state: BattleState, dt: number): void {
  for (const cp of state.controlPoints) {
    let freeCount = 0;
    let shadowCount = 0;
    for (const c of state.companies) {
      if (c.hp <= 0 || c.traits.includes("raft")) continue;
      if (Math.hypot(c.x - cp.x, c.y - cp.y) <= cp.radius + c.radius * 0.35) {
        if (c.side === "free") freeCount++;
        else shadowCount++;
      }
    }
    const diff = clamp(freeCount - shadowCount, -2, 2);
    if (diff !== 0) {
      const prevOwner = cp.owner;
      cp.progress = clamp(cp.progress + diff * 0.42 * dt, -1, 1);
      if (cp.progress >= 0.45) cp.owner = "free";
      else if (cp.progress <= -0.45) cp.owner = "shadow";
      else if (Math.abs(cp.progress) < 0.15) cp.owner = "neutral";
      if (cp.owner !== prevOwner && cp.owner !== "neutral") {
        pushCallout(
          state,
          `${cp.label.toUpperCase()} CAPTURED!`,
          cp.x,
          cp.y - cp.radius - 6,
          cp.owner === "free" ? "#ffe49a" : "#ff8672",
          1.35,
        );
      }
    }
  }
}

function computeAttackDamage(
  state: BattleState,
  attacker: BattleCompany,
  defender: BattleCompany | null,
  scenario: BattleScenario,
): number {
  const stats = ARCHETYPE_STATS[attacker.archetype];
  let damage =
    stats.attackDamage *
    attacker.attackScale *
    (0.55 + 0.45 * (attacker.hp / attacker.maxHp));

  const tMods = getTerrainModifiersAt(attacker, state, scenario);
  damage *= tMods.attackMult;

  if (attacker.side === state.playerSide) {
    damage *= STANCE_MODIFIERS[attacker.stance].attackMult;
    if (getSideAbilityActive(state, attacker.side, "surge")) damage *= 1.35;
    if (getSideAbilityActive(state, attacker.side, "frenzy")) damage *= 1.45;
    if (getSideAbilityActive(state, attacker.side, "shockwave")) damage *= 1.2;
    if (getSideAbilityActive(state, attacker.side, "fire-aura")) {
      damage *= defender?.side === "shadow" ? 1.4 : 1.25;
    }
  }

  if (attacker.inspiredTimerSec > 0) damage *= 1.15;
  if (attacker.dreadTimerSec > 0) damage *= 0.8;
  if (attacker.blindedTimerSec > 0) damage *= 0.76;

  // Five Armies Twin Spurs ownership bonus
  if (
    scenario.setPiece === "five-armies-spurs" &&
    state.controlPoints.length === 2 &&
    state.controlPoints.every((cp) => cp.owner === attacker.side)
  ) {
    damage *= 1.15;
  }

  // Last Alliance High Kings dealing bonus damage once Sauron is challenged
  if (
    scenario.setPiece === "last-alliance-dread" &&
    state.setPieceFlags.sauronChallenged &&
    defender?.id === "sauron-black-guard" &&
    attacker.isHero
  ) {
    damage *= 1.25;
  }

  // Stealth ambush first-strike burst
  if (attacker.ambushReady) {
    attacker.ambushReady = false;
    damage *= 1.45;
    pushCallout(state, "AMBUSH!", attacker.x, attacker.y - 24, "#ff9975");
  }

  // Cavalry opening charge bonus after sustained gallop (canceled by Spear Brace)
  if (attacker.archetype === "cavalry" && attacker.chargeDistance >= 140) {
    attacker.chargeDistance = 0;
    if (defender?.traits.includes("anti-cavalry")) {
      pushCallout(state, "BRACED!", defender.x, defender.y - 24, "#9cd2ff");
    } else {
      damage *= 1.35;
      state.stats.chargeHits += 1;
      pushFx(state, "charge-dust", attacker.x, attacker.y, 0.5, "#d8c39a");
      pushCallout(state, "CHARGE!", attacker.x, attacker.y - 24, "#ffe28a");
    }
  }

  return damage;
}

function fireOrStrike(
  state: BattleState,
  attacker: BattleCompany,
  targetX: number,
  targetY: number,
  targetId: string,
  damage: number,
  onMeleeHit: () => void,
): void {
  const stats = ARCHETYPE_STATS[attacker.archetype];
  attacker.cooldownTimer = stats.attackCooldownSec * attacker.cooldownScale;
  attacker.facing = Math.atan2(targetY - attacker.y, targetX - attacker.x);
  attacker.attackLungeTimer = 0.22;
  const fireAuraActive = getSideAbilityActive(
    state,
    attacker.side,
    "fire-aura",
  );

  if (stats.isRanged) {
    const dist = Math.hypot(targetX - attacker.x, targetY - attacker.y);
    const jitter = targetId === "__objective__" ? 0 : 6;
    state.projectiles.push({
      side: attacker.side,
      attackerId: attacker.id,
      startX: attacker.x,
      startY: attacker.y,
      targetX:
        targetX + Math.sin(attacker.id.length + state.elapsedSec * 7) * jitter,
      targetY:
        targetY + Math.cos(attacker.id.length + state.elapsedSec * 5) * jitter,
      targetId,
      progress: 0,
      durationSec: clamp(dist / 360, 0.25, 0.65),
      damage,
      attackerArchetype: attacker.archetype,
      style: resolveProjectileStyle(attacker, fireAuraActive),
      armorPierce: attacker.traits.includes("armor-pierce"),
      siegeBreaker: attacker.traits.includes("siege-breaker"),
      fireBane: attacker.traits.includes("fire-bane") || fireAuraActive,
      fromPos: { x: attacker.x, y: attacker.y },
    });
  } else {
    onMeleeHit();
  }
}

function advanceTowards(
  company: BattleCompany,
  tx: number,
  ty: number,
  stopDist: number,
  speed: number,
  dt: number,
  scenario: BattleScenario,
  activeBreaches: readonly string[],
  collapsedBridges: readonly string[] = [],
): number {
  const directDist = Math.hypot(tx - company.x, ty - company.y);
  const waypoint = resolveWaypointAroundBarriers(
    { x: company.x, y: company.y },
    { x: tx, y: ty },
    company,
    scenario.terrain.barriers,
    activeBreaches,
    collapsedBridges,
  );
  const dx = waypoint.x - company.x;
  const dy = waypoint.y - company.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 0.001) company.facing = Math.atan2(dy, dx);

  const rerouted = Math.hypot(waypoint.x - tx, waypoint.y - ty) > 2;
  const effectiveStop = rerouted ? 0 : stopDist;

  if (dist > effectiveStop && dist > 0.001) {
    const step =
      effectiveStop > 0
        ? Math.min(dist - effectiveStop * 0.5, speed * dt)
        : Math.min(dist, speed * dt);
    if (step > 0) {
      company.x += (dx / dist) * step;
      company.y += (dy / dist) * step;
      company.chargeDistance += step;
    }
  } else if (effectiveStop > 0) {
    company.chargeDistance = 0;
  }
  return directDist;
}

function evaluateBattleOutcome(
  state: BattleState,
  scenario: BattleScenario,
): void {
  if (state.phase !== "playing") return;
  const playerAlive = state.companies.some(
    (c) => c.side === state.playerSide && c.hp > 0,
  );
  const enemyAlive = state.companies.some(
    (c) => c.side !== state.playerSide && c.hp > 0,
  );
  const playerAttacksObj = canSideAttackObjective(scenario, state.playerSide);
  const enemyAttacksObj = canSideAttackObjective(
    scenario,
    getEnemySide(state.playerSide),
  );
  const surviveExpired =
    scenario.objective.mode === "survive" && state.objectiveHp <= 0;
  const azogSlain = Boolean(
    scenario.setPiece === "azanulbizar-duel" && state.setPieceFlags.azogSlain,
  );
  const bridgeWin = Boolean(
    scenario.setPiece === "khazad-dum-bridge" &&
    state.setPieceFlags.bridgeShattered,
  );
  const escortArrivedWin = Boolean(
    scenario.setPiece === "amon-hen-ambush" &&
    state.setPieceFlags.escortArrived,
  );
  const escortLost = Boolean(scenario.escort && state.setPieceFlags.escortLost);

  const playerLost =
    !playerAlive ||
    (enemyAttacksObj && state.objectiveHp <= 0) ||
    (state.playerSide === "free" && escortLost) ||
    (state.playerSide === "shadow" &&
      (surviveExpired || azogSlain || bridgeWin || escortArrivedWin));
  const allWavesTriggered =
    state.phase2Triggered &&
    (!scenario.phase3Companies || state.phase3Triggered);
  const playerWon =
    (playerAttacksObj && state.objectiveHp <= 0) ||
    (state.playerSide === "free" &&
      (surviveExpired || azogSlain || bridgeWin || escortArrivedWin)) ||
    (state.playerSide === "shadow" && escortLost) ||
    ((allWavesTriggered ||
      (state.playerSide === "shadow" &&
        scenario.objective.mode === "survive")) &&
      !enemyAlive);

  if (playerLost || playerWon) {
    const prev = state.phase;
    state.phase = playerLost ? "defeat" : "victory";
    state.paused = false;
    state.bannerText = null;
    state.cutIn = null;
    if (prev === "playing") {
      if (state.phase === "victory" && scenario.setPiece === "morannon-gaze") {
        pushFx(state, "breach-blast", 865, 280, 1.5, "#ff7828", 140);
        triggerDramaticFlash(state, "rgba(255, 134, 48, 0.5)", 0.72, 0.28);
      }
      pushSound(
        state,
        state.phase === "victory" ? "battle-victory" : "battle-defeat",
      );
    }
  }
}

interface AiDecision {
  moveTarget: Point | null;
  attackTarget: BattleCompany | null;
  attackObjective: boolean;
  attackStructure: BattleStructureState | null;
}

function aiDecision(patch: Partial<AiDecision> = {}): AiDecision {
  return {
    moveTarget: null,
    attackTarget: null,
    attackObjective: false,
    attackStructure: null,
    ...patch,
  };
}

function pickAiDecision(
  state: BattleState,
  company: BattleCompany,
  scenario: BattleScenario,
  living: readonly BattleCompany[],
): AiDecision {
  const stats = ARCHETYPE_STATS[company.archetype];
  const obj = scenario.objective;
  const distToObj = Math.hypot(obj.x - company.x, obj.y - company.y);
  const companyAttacksObjective = canSideAttackObjective(
    scenario,
    company.side,
  );

  // Special set-piece unit behavior
  if (scenario.escort && company.id === scenario.escort.companyId) {
    return aiDecision();
  }
  if (
    company.traits.includes("sapper") &&
    !state.setPieceFlags.culvertBreached
  ) {
    return aiDecision({ moveTarget: { x: 326, y: 374 } });
  }
  if (company.traits.includes("ladder")) {
    return aiDecision({
      moveTarget: { x: 330, y: company.y < 280 ? 155 : 405 },
    });
  }
  if (company.traits.includes("raft")) {
    return aiDecision({ moveTarget: { x: 468, y: company.y } });
  }

  const doctrine = scenario.aiDoctrine?.[company.side] ?? "chokepoint-press";
  const enemies = living.filter((c) => c.side !== company.side && c.hp > 0);
  if (enemies.length === 0) {
    return aiDecision({
      moveTarget: companyAttacksObjective ? { x: obj.x, y: obj.y } : null,
      attackObjective: companyAttacksObjective && state.objectiveHp > 0,
    });
  }

  // Hero Taunt draws nearby enemies to engage the taunting champion
  const taunter = enemies.find(
    (e) =>
      e.tauntTimerSec > 0 &&
      Math.hypot(e.x - company.x, e.y - company.y) <= 215 &&
      (stats.isRanged || !isRampartMeleeProtected(company, e, state, scenario)),
  );
  if (taunter) {
    return aiDecision({ attackTarget: taunter });
  }

  // Skirmish-kite: ranged AI steps back when melee closes inside 90u
  if (doctrine === "skirmish-kite" && stats.isRanged) {
    const closeMelee = enemies.find(
      (e) =>
        !ARCHETYPE_STATS[e.archetype].isRanged &&
        Math.hypot(e.x - company.x, e.y - company.y) < 88,
    );
    if (closeMelee && company.cooldownTimer > 0.25) {
      const awayAng = Math.atan2(
        company.y - closeMelee.y,
        company.x - closeMelee.x,
      );
      return aiDecision({
        moveTarget: clampToBounds(
          {
            x: company.x + Math.cos(awayAng) * 75,
            y: company.y + Math.sin(awayAng) * 75,
          },
          scenario.bounds,
          14,
        ),
      });
    }
  }

  // Encircle doctrine: Shadow targets Watch-Fire Brazier or uncaptured control points
  if (doctrine === "encircle") {
    const enemyBrazier = state.structures.find(
      (s) => !s.destroyed && s.side !== company.side && s.kind === "brazier",
    );
    if (
      enemyBrazier &&
      company.archetype !== "archers" &&
      Math.hypot(enemyBrazier.x - company.x, enemyBrazier.y - company.y) <= 170
    ) {
      return aiDecision({ attackStructure: enemyBrazier });
    }
    const openCp = state.controlPoints.find(
      (cp) =>
        cp.owner !== company.side &&
        Math.hypot(cp.x - company.x, cp.y - company.y) <= 280 &&
        !enemies.some(
          (e) => Math.hypot(e.x - company.x, e.y - company.y) < 110,
        ),
    );
    if (openCp) {
      return aiDecision({ moveTarget: { x: openCp.x, y: openCp.y } });
    }
  }

  // Siege-escort: Grond targets objective; escort screens Grond or Sapper
  if (company.traits.includes("siege-engine")) {
    const blocker = enemies.find(
      (e) => Math.hypot(e.x - company.x, e.y - company.y) < 42,
    );
    return aiDecision({
      attackTarget: blocker ?? null,
      attackObjective:
        !blocker && companyAttacksObjective && state.objectiveHp > 0,
    });
  }
  if (doctrine === "siege-escort") {
    const vip = living.find(
      (c) =>
        c.side === company.side &&
        (c.traits.includes("siege-engine") || c.traits.includes("sapper")),
    );
    if (vip) {
      const threat = enemies.find(
        (e) => Math.hypot(e.x - vip.x, e.y - vip.y) <= 155,
      );
      if (threat) {
        return aiDecision({ attackTarget: threat });
      }
    }
  }

  const searchGlobal =
    (company.side === "shadow" && obj.mode === "survive") ||
    (state.phase2Triggered &&
      !companyAttacksObjective &&
      obj.mode !== "survive") ||
    doctrine === "flank-ambush";

  let chosenEnemy: BattleCompany | null = null;
  if (
    doctrine === "flank-ambush" &&
    (company.archetype === "cavalry" || company.speedScale > 1.05)
  ) {
    // Cavalry/fast flankers prioritize ranged archers
    const archerTarget = enemies
      .filter(
        (e) =>
          ARCHETYPE_STATS[e.archetype].isRanged &&
          (stats.isRanged ||
            !isRampartMeleeProtected(company, e, state, scenario)),
      )
      .sort(
        (a, b) =>
          Math.hypot(a.x - company.x, a.y - company.y) -
          Math.hypot(b.x - company.x, b.y - company.y),
      )[0];
    if (archerTarget) chosenEnemy = archerTarget;
  }

  chosenEnemy ??= findNearestEnemy(
    state,
    company,
    searchGlobal ? Infinity : stats.aggroRange,
    scenario,
  );

  if (
    !chosenEnemy &&
    !stats.isRanged &&
    scenario.setPiece === "helms-deep-breach" &&
    !getTerrainModifiersAt(company, state, scenario).inRampart &&
    enemies.some((e) => isRampartMeleeProtected(company, e, state, scenario))
  ) {
    return aiDecision({ moveTarget: { x: 252, y: 280 } });
  }

  if (companyAttacksObjective) {
    if (stats.isRanged) {
      if (chosenEnemy) return aiDecision({ attackTarget: chosenEnemy });
      if (distToObj <= stats.attackRange + obj.radius) {
        return aiDecision({ attackObjective: true });
      }
      return aiDecision({ moveTarget: { x: obj.x, y: obj.y } });
    }
    if (
      chosenEnemy &&
      (distToObj > obj.radius + company.radius + 32 ||
        Math.hypot(chosenEnemy.x - company.x, chosenEnemy.y - company.y) < 78)
    ) {
      return aiDecision({ attackTarget: chosenEnemy });
    }
    return aiDecision({ attackObjective: true });
  }

  return aiDecision({ attackTarget: chosenEnemy });
}

export function stepBattleState(
  state: BattleState,
  rawDt: number,
  scenario: BattleScenario,
): BattleState {
  if (state.phase !== "playing" || state.paused) return state;

  const dt = clamp(rawDt, 0, 0.05) * state.speed;
  if (!(dt > 0)) return state;

  const prevDustTick = Math.floor(state.elapsedSec * 4);
  state.elapsedSec += dt;
  const emitGallopDust = Math.floor(state.elapsedSec * 4) > prevDustTick;
  const obj = scenario.objective;

  for (const ability of Object.values(state.abilities)) {
    ability.activeRemainingSec = Math.max(0, ability.activeRemainingSec - dt);
    ability.cooldownRemainingSec = Math.max(
      0,
      ability.cooldownRemainingSec - dt,
    );
  }
  for (const power of Object.values(state.powers)) {
    power.cooldownRemainingSec = Math.max(0, power.cooldownRemainingSec - dt);
  }
  if (state.bannerTimerSec > 0) {
    state.bannerTimerSec = Math.max(0, state.bannerTimerSec - dt);
    if (state.bannerTimerSec === 0) state.bannerText = null;
  }
  if (state.cutIn) {
    state.cutIn.ageSec += dt;
    if (state.cutIn.ageSec >= state.cutIn.durationSec) {
      state.cutIn = null;
    }
  }
  if (state.dramaticFlash) {
    state.dramaticFlash.ageSec += dt;
    if (state.dramaticFlash.ageSec >= state.dramaticFlash.durationSec) {
      state.dramaticFlash = null;
    }
  }
  if (state.landmark) {
    const lm = state.landmark;
    const guardActive = state.companies.some(
      (c) =>
        c.side === state.playerSide &&
        c.hp > 0 &&
        Math.hypot(c.x - lm.x, c.y - lm.y) <= lm.radius + 82,
    );
    lm.guardActive = guardActive;
    const perkMult =
      getActivePerkMods(state, scenario)?.landmarkChargeMult ?? 1;
    const rate =
      ((guardActive ? 1.75 : 1.0) * perkMult) / Math.max(1, lm.chargeSec);
    lm.chargeProgress = Math.min(1, lm.chargeProgress + dt * rate);
  }
  for (let i = state.clashSparks.length - 1; i >= 0; i--) {
    const sp = state.clashSparks[i]!;
    sp.ageSec += dt;
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    if (sp.kind === "spark") sp.vy += 42 * dt;
    if (sp.ageSec >= sp.durationSec) state.clashSparks.splice(i, 1);
  }
  for (const c of state.companies) {
    if (c.spawnAnimSec && c.spawnAnimSec > 0) {
      c.spawnAnimSec = Math.max(0, c.spawnAnimSec - dt);
    }
  }

  for (const struct of state.structures) {
    struct.hitFlashTimer = Math.max(0, struct.hitFlashTimer - dt);
  }

  triggerPhase2IfReady(state, scenario);
  const enemyWipedBeforePhase3 =
    state.phase2Triggered &&
    !state.phase3Triggered &&
    Boolean(scenario.phase3Companies) &&
    !state.companies.some((c) => c.side !== state.playerSide && c.hp > 0);
  triggerPhase3IfReady(state, scenario, enemyWipedBeforePhase3);
  stepScenarioSetPiece(state, dt, scenario);
  stepAiHeroSkills(state, scenario);
  stepControlPoints(state, dt);

  tickAged(state.effects, dt);
  tickAged(state.fallenAnims, dt);
  tickAged(state.callouts, dt);

  const companyById = new Map(state.companies.map((c) => [c.id, c]));
  const structById = new Map(state.structures.map((s) => [s.id, s]));

  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const proj = state.projectiles[i]!;
    proj.progress += dt / proj.durationSec;
    if (proj.progress >= 1) {
      if (proj.targetId === "__objective__") {
        if (obj.mode !== "survive") {
          const objMult = proj.siegeBreaker ? 1.45 : 0.55;
          applyDamageToObjective(state, scenario, proj.damage * objMult);
        }
      } else if (proj.targetId.startsWith("__struct__:")) {
        const s = structById.get(proj.targetId.slice("__struct__:".length));
        if (s && !s.destroyed) {
          applyDamageToStructure(
            state,
            scenario,
            s,
            proj.damage * (proj.siegeBreaker ? 1.5 : 0.85),
          );
        }
      } else if (proj.targetId !== "__fx__") {
        const target = companyById.get(proj.targetId);
        if (target && target.hp > 0) {
          const flank = proj.fromPos
            ? computeFlankBonus(proj.fromPos, target, true)
            : { mult: 1, label: null };
          const projAttacker = proj.attackerId
            ? companyById.get(proj.attackerId)
            : undefined;
          applyDamageToCompany(
            state,
            target,
            proj.damage,
            proj.attackerArchetype,
            {
              armorPierce: proj.armorPierce,
              fireBane: proj.fireBane,
              flankMult: flank.mult,
              flankLabel: flank.label,
              attacker: projAttacker,
            },
            scenario,
          );
          if (proj.style === "boulder") {
            pushFx(
              state,
              "impact-dust",
              target.x,
              target.y,
              0.35,
              "#b5a389",
              18,
            );
          } else if (proj.style === "firebrand") {
            pushFx(
              state,
              "impact-ember",
              target.x,
              target.y,
              0.32,
              "#ff8c32",
              15,
            );
          } else if (proj.style === "elven-arrow" || proj.armorPierce) {
            pushFx(
              state,
              "impact-spark",
              target.x,
              target.y,
              0.24,
              "#f4dfa0",
              12,
            );
          }
        }
      }
      state.projectiles.splice(i, 1);
    }
  }
  if (state.phase !== "playing") return state;

  const living = state.companies.filter((c) => c.hp > 0);

  // Hero Inspiration & Dread Auras
  for (const c of living) {
    c.dreadTimerSec = Math.max(0, c.dreadTimerSec - dt);
    c.inspiredTimerSec = Math.max(0, c.inspiredTimerSec - dt);
    c.blindedTimerSec = Math.max(0, c.blindedTimerSec - dt);
    c.slowTimerSec = Math.max(0, c.slowTimerSec - dt);
  }
  for (const emitter of living) {
    if (emitter.isHero) {
      for (const ally of living) {
        if (
          ally.side === emitter.side &&
          Math.hypot(ally.x - emitter.x, ally.y - emitter.y) <= 135
        ) {
          ally.inspiredTimerSec = Math.max(ally.inspiredTimerSec, 0.25);
          ally.dreadTimerSec = 0;
        }
      }
    }
    if (emitter.traits.includes("dread-aura")) {
      const dreadRadius =
        scenario.setPiece === "last-alliance-dread" &&
        emitter.id === "sauron-black-guard" &&
        !state.setPieceFlags.sauronChallenged
          ? 185
          : emitter.id === "sauron-black-guard"
            ? 95
            : 125;
      for (const foe of living) {
        if (
          foe.side !== emitter.side &&
          !foe.isHero &&
          foe.inspiredTimerSec <= 0 &&
          Math.hypot(foe.x - emitter.x, foe.y - emitter.y) <= dreadRadius
        ) {
          foe.dreadTimerSec = Math.max(foe.dreadTimerSec, 0.25);
        }
      }
    }
  }

  stepTelegraphsAndHazards(state, dt, scenario);
  if (state.phase !== "playing") return state;

  for (const company of living) {
    if (company.hp <= 0) continue;
    company.cooldownTimer = Math.max(0, company.cooldownTimer - dt);
    company.hitFlashTimer = Math.max(0, company.hitFlashTimer - dt);
    company.attackLungeTimer = Math.max(0, company.attackLungeTimer - dt);
    company.underAttackTimer = Math.max(0, company.underAttackTimer - dt);
    company.heroSkillCooldownSec = Math.max(
      0,
      company.heroSkillCooldownSec - dt,
    );
    company.tauntTimerSec = Math.max(0, company.tauntTimerSec - dt);
    company.trampleCooldownSec = Math.max(0, company.trampleCooldownSec - dt);

    const stats = ARCHETYPE_STATS[company.archetype];
    const tMods = getTerrainModifiersAt(company, state, scenario);
    let speed = stats.speed * company.speedScale * tMods.speedMult;

    if (company.side === state.playerSide) {
      speed *= STANCE_MODIFIERS[company.stance].speedMult;
      if (getSideAbilityActive(state, company.side, "surge")) speed *= 1.35;
      if (getSideAbilityActive(state, company.side, "frenzy")) speed *= 1.2;
      if (getSideAbilityActive(state, company.side, "stealth-ambush"))
        speed *= 1.35;
      if (getSideAbilityActive(state, company.side, "fortify")) speed *= 0.75;
    }
    if (company.inspiredTimerSec > 0) speed *= 1.12;
    if (company.dreadTimerSec > 0) speed *= 0.85;
    if (company.blindedTimerSec > 0) speed *= 0.85;
    if (company.slowTimerSec > 0) speed *= 0.65;

    let moveTarget: Point | null = null;
    let attackTarget: BattleCompany | null = null;
    let attackObjective = false;
    let attackStructure: BattleStructureState | null = null;
    const distToObj = Math.hypot(obj.x - company.x, obj.y - company.y);
    const companyAttacksObjective = canSideAttackObjective(
      scenario,
      company.side,
    );
    const effectiveRange =
      stats.attackRange * company.rangeScale +
      (stats.isRanged ? tMods.rangeBonus : 0);

    if (company.side === state.playerSide) {
      if (company.order.kind === "move") {
        const orderTarget = company.order.target;
        const distToMoveTarget = Math.hypot(
          orderTarget.x - company.x,
          orderTarget.y - company.y,
        );
        const blockedBySettledAlly =
          distToMoveTarget <= company.radius * 3.0 &&
          living.some(
            (other) =>
              other !== company &&
              other.hp > 0 &&
              other.side === company.side &&
              other.order.kind !== "move" &&
              Math.hypot(other.x - orderTarget.x, other.y - orderTarget.y) + 8 <
                distToMoveTarget &&
              Math.hypot(other.x - company.x, other.y - company.y) <=
                (company.radius + other.radius) * 1.05,
          );
        if (distToMoveTarget <= 7 || blockedBySettledAlly) {
          company.order = { kind: "hold" };
        } else {
          moveTarget = orderTarget;
        }
      } else if (company.order.kind === "attack") {
        const ordered = companyById.get(company.order.targetId);
        if (ordered && ordered.hp > 0) {
          attackTarget = ordered;
        } else {
          const fallback = findNearestEnemy(state, company, 175, scenario);
          if (fallback) {
            company.order = { kind: "attack", targetId: fallback.id };
            attackTarget = fallback;
          } else {
            company.order = { kind: "hold" };
          }
        }
      } else if (company.order.kind === "attack-objective") {
        if (companyAttacksObjective && state.objectiveHp > 0)
          attackObjective = true;
        else company.order = { kind: "hold" };
      } else if (company.order.kind === "attack-structure") {
        const struct = structById.get(company.order.structureId);
        if (struct && !struct.destroyed && struct.side !== company.side) {
          attackStructure = struct;
        } else {
          company.order = { kind: "hold" };
        }
      }

      const isEscort = scenario.escort?.companyId === company.id;
      if (company.order.kind === "hold" && !isEscort) {
        const stanceMod = STANCE_MODIFIERS[company.stance];
        const range = stats.isRanged
          ? effectiveRange + stanceMod.rangedExtraRange
          : stanceMod.meleeAutoRange;
        attackTarget = findNearestEnemy(state, company, range, scenario);
        if (!attackTarget) {
          const nearStruct = state.structures.find(
            (s) =>
              !s.destroyed &&
              s.side !== company.side &&
              Math.hypot(s.x - company.x, s.y - company.y) <=
                effectiveRange + s.radius + 32,
          );
          if (nearStruct) attackStructure = nearStruct;
        }
        if (
          !attackTarget &&
          !attackStructure &&
          companyAttacksObjective &&
          state.objectiveHp > 0 &&
          distToObj <= effectiveRange + obj.radius + (stats.isRanged ? 15 : 35)
        ) {
          attackObjective = true;
        }
      }
    } else {
      const ai = pickAiDecision(state, company, scenario, living);
      moveTarget = ai.moveTarget;
      attackTarget = ai.attackTarget;
      attackObjective = ai.attackObjective;
      attackStructure = ai.attackStructure;
    }

    if (attackTarget || attackObjective || attackStructure) {
      const tx = attackTarget
        ? attackTarget.x
        : attackStructure
          ? attackStructure.x
          : obj.x;
      const ty = attackTarget
        ? attackTarget.y
        : attackStructure
          ? attackStructure.y
          : obj.y;
      const targetRadius = attackTarget
        ? attackTarget.radius
        : attackStructure
          ? attackStructure.radius
          : obj.radius * 0.85;
      const stopRange = stats.isRanged
        ? effectiveRange * 0.92
        : (company.radius + targetRadius) * 0.86;
      const reach = effectiveRange + targetRadius * 0.55;
      const dist = advanceTowards(
        company,
        tx,
        ty,
        stopRange,
        speed,
        dt,
        scenario,
        state.activeBreaches,
        state.collapsedBridges,
      );

      maybeEmitGallopDust(state, company, emitGallopDust);

      const rampartBlocked =
        Boolean(attackTarget) &&
        !stats.isRanged &&
        isRampartMeleeProtected(company, attackTarget!, state, scenario);

      if (dist <= reach && company.cooldownTimer <= 0 && !rampartBlocked) {
        const damage = computeAttackDamage(
          state,
          company,
          attackTarget,
          scenario,
        );
        if (attackTarget) {
          const defender = attackTarget;
          const flank = computeFlankBonus(company, defender, stats.isRanged);
          const armorPierce = company.traits.includes("armor-pierce");
          const fireBane =
            company.traits.includes("fire-bane") ||
            getSideAbilityActive(state, company.side, "fire-aura");

          fireOrStrike(
            state,
            company,
            defender.x,
            defender.y,
            defender.id,
            damage,
            () => {
              applyDamageToCompany(
                state,
                defender,
                damage,
                company.archetype,
                {
                  armorPierce,
                  fireBane,
                  flankMult: flank.mult,
                  flankLabel: flank.label,
                  attacker: company,
                },
                scenario,
              );
              // Melee cleave splashes 42% damage to up to 2 adjacent enemies
              if (company.traits.includes("cleave")) {
                let cleaved = 0;
                for (const extra of living) {
                  if (
                    extra !== defender &&
                    extra.side !== company.side &&
                    extra.hp > 0 &&
                    Math.hypot(extra.x - defender.x, extra.y - defender.y) <= 48
                  ) {
                    applyDamageToCompany(
                      state,
                      extra,
                      damage * 0.42,
                      company.archetype,
                      { armorPierce, fireBane, attacker: company },
                      scenario,
                    );
                    cleaved++;
                    if (cleaved >= 2) break;
                  }
                }
              }
              const cx = (company.x + defender.x) / 2;
              const cy = (company.y + defender.y) / 2;
              const strikeColor =
                company.side === "free" ? "#f2d06b" : "#d94e3f";
              pushClashBurst(
                state,
                cx,
                cy,
                company.side === "free" ? "#fff4c2" : "#ff9b70",
                company.traits.includes("cleave") ? 6 : 4,
              );
              if (company.traits.includes("cleave")) {
                pushFx(
                  state,
                  "cleave-arc",
                  company.x,
                  company.y,
                  0.28,
                  strikeColor,
                  44,
                  {
                    angle: company.facing,
                  },
                );
              } else {
                pushFx(state, "slash", cx, cy, 0.24, strikeColor, 18, {
                  angle: company.facing,
                });
              }
            },
          );
        } else if (attackStructure && !attackStructure.destroyed) {
          const structTarget = attackStructure;
          const structMult = company.traits.includes("siege-breaker") ? 1.5 : 1;
          fireOrStrike(
            state,
            company,
            structTarget.x,
            structTarget.y,
            `__struct__:${structTarget.id}`,
            damage,
            () => {
              applyDamageToStructure(
                state,
                scenario,
                structTarget,
                damage * structMult,
              );
            },
          );
        } else if (state.objectiveHp > 0) {
          const objMult = company.traits.includes("siege-breaker")
            ? 1.55
            : company.archetype === "heavy"
              ? 1.4
              : 1;
          fireOrStrike(
            state,
            company,
            obj.x,
            obj.y,
            "__objective__",
            damage,
            () => {
              applyDamageToObjective(state, scenario, damage * objMult);
            },
          );
        }
      }
    } else if (moveTarget) {
      advanceTowards(
        company,
        moveTarget.x,
        moveTarget.y,
        0,
        speed,
        dt,
        scenario,
        state.activeBreaches,
        state.collapsedBridges,
      );
      maybeEmitGallopDust(state, company, emitGallopDust);
    } else {
      company.chargeDistance = 0;
      const nearest = findNearestEnemy(state, company, 400, scenario);
      if (nearest)
        company.facing = Math.atan2(
          nearest.y - company.y,
          nearest.x - company.x,
        );
    }

    // Mûmakil Trample knockback when moving into lighter infantry/archers
    if (
      (attackTarget || moveTarget) &&
      company.traits.includes("trample") &&
      company.trampleCooldownSec <= 0
    ) {
      const trampleTarget = living.find(
        (other) =>
          other.side !== company.side &&
          other.hp > 0 &&
          other.archetype !== "heavy" &&
          !other.traits.includes("flying") &&
          Math.hypot(other.x - company.x, other.y - company.y) <=
            company.radius + other.radius + 6,
      );
      if (trampleTarget) {
        company.trampleCooldownSec = 2.2;
        applyDamageToCompany(
          state,
          trampleTarget,
          26,
          "heavy",
          { armorPierce: true },
          scenario,
        );
        applyKnockback(
          trampleTarget,
          company.x,
          company.y,
          32,
          scenario,
          state,
        );
        pushCallout(
          state,
          "TRAMPLE!",
          trampleTarget.x,
          trampleTarget.y - 22,
          "#ff8b66",
        );
        pushFx(
          state,
          "ground-cracks",
          trampleTarget.x,
          trampleTarget.y,
          0.45,
          "#a66e46",
          28,
        );
      }
    }
  }

  // Soft boids separation so squads never stack onto the same pixel
  for (let i = 0; i < living.length; i++) {
    const a = living[i]!;
    if (a.hp <= 0) continue;
    for (let j = i + 1; j < living.length; j++) {
      const b = living[j]!;
      if (b.hp <= 0) continue;
      if (a.traits.includes("flying") !== b.traits.includes("flying")) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const minSep = (a.radius + b.radius) * 0.88;
      const distSq = dx * dx + dy * dy;
      if (distSq < minSep * minSep) {
        const dist = Math.sqrt(distSq);
        const nx = dist > 0.001 ? dx / dist : 1;
        const ny = dist > 0.001 ? dy / dist : 0;
        const overlap = (minSep - dist) * 0.5;
        a.x -= nx * overlap;
        a.y -= ny * overlap;
        b.x += nx * overlap;
        b.y += ny * overlap;
      }
    }
  }

  for (const company of living) {
    if (company.hp <= 0) continue;
    const clear = pushOutOfBarriers(
      { x: company.x, y: company.y },
      company.radius,
      company,
      scenario.terrain.barriers,
      state.activeBreaches,
      state.collapsedBridges,
      scenario.bounds,
    );
    const clamped = clampToBounds(clear, scenario.bounds, 4);
    company.x = clamped.x;
    company.y = clamped.y;
  }

  // Zone-aware survival countdown
  if (obj.mode === "survive") {
    let pace = 1.0;
    if (
      scenario.setPiece === "morannon-gaze" &&
      state.controlPoints.length > 0
    ) {
      const freeHills = state.controlPoints.filter(
        (cp) => cp.owner === "free",
      ).length;
      pace = freeHills >= 2 ? 1.25 : freeHills === 1 ? 1.0 : 0.2;
    } else if (obj.holdZone) {
      let freeIn = 0;
      let shadowIn = 0;
      for (const c of state.companies) {
        if (c.hp <= 0) continue;
        if (
          Math.hypot(c.x - obj.x, c.y - obj.y) <=
          obj.radius + c.radius + 26
        ) {
          if (c.side === "free") freeIn++;
          else shadowIn++;
        }
      }
      if (freeIn === 0) pace = 0.15;
      else if (shadowIn > freeIn + 1) pace = 0.5;
    }
    state.objectiveHp = Math.max(0, state.objectiveHp - dt * pace);
  }

  evaluateBattleOutcome(state, scenario);

  return state;
}

function toCompanySnapshot(
  c: BattleCompany,
  playerSide: BattleSide,
): BattleHudCompanySnapshot {
  const stats = ARCHETYPE_STATS[c.archetype];
  const stanceMod =
    c.side === playerSide
      ? STANCE_MODIFIERS[c.stance]
      : STANCE_MODIFIERS.battle;
  return {
    id: c.id,
    name: c.name,
    shortName: c.shortName,
    side: c.side,
    faction: c.faction,
    archetype: c.archetype,
    unitProfileId: c.unitProfileId,
    isHero: c.isHero,
    traits: [...c.traits],
    stance: c.stance,
    hp: Math.round(c.hp),
    maxHp: c.maxHp,
    soldiers: c.soldiers,
    maxSoldiers: c.maxSoldiers,
    selected: c.selected,
    alive: c.hp > 0,
    attackDamage: Math.round(
      stats.attackDamage * c.attackScale * stanceMod.attackMult,
    ),
    speed: Math.round(stats.speed * c.speedScale * stanceMod.speedMult),
    attackRange: Math.round(stats.attackRange * c.rangeScale),
    inspired: c.inspiredTimerSec > 0,
    dreaded: c.dreadTimerSec > 0,
    blinded: c.blindedTimerSec > 0,
    underAttack: c.underAttackTimer > 0,
    damageDealt: Math.round(c.damageDealt),
    kills: c.kills,
  };
}

export function extractCompanySnapshot(
  state: BattleState,
  companyId: string | null,
): BattleHudCompanySnapshot | null {
  if (!companyId) return null;
  const company = state.companies.find((c) => c.id === companyId && c.hp > 0);
  return company ? toCompanySnapshot(company, state.playerSide) : null;
}

function computeTwistStatus(
  state: BattleState,
  scenario: BattleScenario,
): string | null {
  const sp = scenario.setPiece;
  if (!sp) return null;
  if (sp === "helms-deep-breach") {
    if (state.setPieceFlags.culvertBreached) return "Culvert Breached!";
    if (
      state.activeBreaches.includes("deeping-ladder-n") ||
      state.activeBreaches.includes("deeping-ladder-s")
    ) {
      return "Ladders Docked!";
    }
    if (state.setPieceFlags.dawnBroken) return "Dawn Light Active";
    if (state.setPieceFlags.sapperStopped) return "Sapper Halted";
    if (state.setPieceFlags.sapperSpawned) return "Sapper Charging!";
    return "Rampart Intact";
  }
  if (sp === "khazad-dum-bridge") {
    if (state.setPieceFlags.bridgeShattered) return "Bridge Shattered!";
    if (state.setPieceFlags.bridgeShatterReady) {
      return state.playerSide === "free"
        ? "Shatter Bridge [Q] Ready!"
        : "Gandalf at the Bridge!";
    }
    return state.setPieceFlags.escortArrived
      ? "Hobbits Crossed"
      : "Escort Hobbits East";
  }
  if (sp === "amon-hen-ambush") {
    if (state.setPieceFlags.escortArrived) return "Frodo Escaped!";
    return state.phase2Triggered ? "Lurtz Hunting!" : "Guard Frodo to Boats";
  }
  if (sp === "gwathlo-pincer") {
    if (state.phase3Triggered) return "Sauron Rallies!";
    return state.phase2Triggered ? "Elves Flanking" : "Pincer Forming";
  }
  if (sp === "isengard-dam") {
    return state.setPieceFlags.damBroken ? "Valley Flooded" : "Isen Dam Intact";
  }
  if (sp === "pelennor-grond") {
    if (state.setPieceFlags.grondDestroyed) return "Grond Shattered";
    return state.phase3Triggered
      ? "Harlond Landed"
      : state.setPieceFlags.grondSpawned
        ? "Grond Advancing!"
        : "Road Clear";
  }
  if (sp === "weathertop-firelight") {
    return state.setPieceFlags.brazierSnuffed
      ? "Watch-Fire Snuffed"
      : "Watch-Fire Lit";
  }
  if (sp === "five-armies-spurs") {
    const owned = state.controlPoints.filter(
      (cp) => cp.owner === state.playerSide,
    ).length;
    return `Spurs Held: ${owned}/${state.controlPoints.length}`;
  }
  if (sp === "morannon-gaze") {
    const freeHills = state.controlPoints.filter(
      (cp) => cp.owner === "free",
    ).length;
    return `Slag-Hills: ${freeHills}/${state.controlPoints.length} (${freeHills >= 2 ? "1.25×" : freeHills === 1 ? "1.0×" : "Stalled"})`;
  }
  if (sp === "last-alliance-dread") {
    if (!state.phase3Triggered) return "Mount Doom Assailed";
    return state.setPieceFlags.sauronChallenged
      ? "Sauron Challenged"
      : "Sauron's Dread Unbroken";
  }
  if (sp === "azanulbizar-duel") {
    return state.setPieceFlags.azogSlain
      ? "Azog Slain"
      : state.phase2Triggered
        ? "Azog on the Steps"
        : "East Gate Assault";
  }
  if (sp === "osgiliath-rafts") {
    if (state.setPieceFlags.eastSpanCollapsed) return "East Span Collapsed";
    const activeRafts = state.companies.filter(
      (c) => c.hp > 0 && c.traits.includes("raft"),
    ).length;
    return activeRafts > 0
      ? `${activeRafts} Rafts Crossing`
      : "Bridge & Banks Contested";
  }
  return null;
}

function computeCommendation(
  state: BattleState,
  scenario: BattleScenario,
): string | null {
  if (state.phase !== "victory") return null;
  const sp = scenario.setPiece;
  const isFree = state.playerSide === "free";
  if (sp === "helms-deep-breach") {
    return isFree
      ? state.setPieceFlags.culvertBreached
        ? "Held Through the Breach"
        : "Unbroken Deeping Wall"
      : "Breach of the Culvert";
  }
  if (sp === "khazad-dum-bridge") {
    return isFree
      ? state.setPieceFlags.bridgeShattered
        ? "Shatterer of Khazad Bridge"
        : "Guard of the Secret Fire"
      : "Bane of Khazad-dûm";
  }
  if (sp === "amon-hen-ambush") {
    return isFree && state.setPieceFlags.escortArrived
      ? "Guardian of the Ring-Bearer"
      : isFree
        ? "Shield of Parth Galen"
        : "Hunters of Saruman";
  }
  if (sp === "osgiliath-rafts") {
    return isFree && state.setPieceFlags.eastSpanCollapsed
      ? "Breaker of the East Span"
      : isFree
        ? "Warden of the Crossing"
        : "Scourge of Osgiliath";
  }
  if (sp === "isengard-dam") {
    return isFree
      ? state.setPieceFlags.damBroken
        ? "Breaker of the Isen Dam"
        : "Stormed the Ringwall"
      : "Keeper of the Furnaces";
  }
  if (sp === "pelennor-grond") {
    return isFree
      ? state.setPieceFlags.grondDestroyed
        ? "Shatterer of Grond"
        : "Savior of Minas Tirith"
      : "Grond's Triumph";
  }
  if (sp === "weathertop-firelight") {
    return isFree
      ? state.setPieceFlags.brazierRekindled
        ? "Rekindled the Flame"
        : state.setPieceFlags.brazierSnuffed
          ? "Held Through Darkness"
          : "Unquenched Watch-Fire"
      : "Snuffer of the Watch-Fire";
  }
  if (sp === "azanulbizar-duel") {
    return isFree
      ? state.setPieceFlags.azogSlain
        ? "Slayer of Azog"
        : "Breaker of Moria's Gate"
      : "Defender of Khazad-dûm";
  }
  if (sp === "five-armies-spurs") {
    return state.controlPoints.every((cp) => cp.owner === state.playerSide)
      ? "Master of Both Spurs"
      : "Victor of Dale";
  }
  if (sp === "morannon-gaze") {
    return isFree ? "Holder of the Slag-Hills" : "Conqueror of the West";
  }
  if (sp === "last-alliance-dread") {
    return isFree && state.setPieceFlags.sauronChallenged
      ? "Challenger of the Dark Lord"
      : "Victor of Dagorlad";
  }
  if (state.stats.flankHits >= 6) return "Master Tactician (Flanker)";
  return isFree ? "Captain of the West" : "Commander of the Shadow";
}

export function extractBattleHud(
  state: BattleState,
  scenario: BattleScenario,
): BattleHudSnapshot {
  const playerSnapshots: BattleHudCompanySnapshot[] = [];
  let freeAliveCount = 0;
  let shadowAliveCount = 0;
  let selectedCount = 0;
  let primarySelectedCompany: BattleHudCompanySnapshot | null = null;
  let selectedStance: BattleStance | "mixed" | null = null;

  for (const company of state.companies) {
    if (company.hp > 0) {
      if (company.side === "free") freeAliveCount++;
      else shadowAliveCount++;
    }
    if (company.side !== state.playerSide) continue;
    const snap = toCompanySnapshot(company, state.playerSide);
    playerSnapshots.push(snap);
    if (snap.alive && snap.selected) {
      selectedCount++;
      if (
        !primarySelectedCompany ||
        (!primarySelectedCompany.isHero && snap.isHero)
      ) {
        primarySelectedCompany = snap;
      }
      if (selectedStance === null) selectedStance = snap.stance;
      else if (selectedStance !== snap.stance) selectedStance = "mixed";
    }
  }

  const resolvedSkill = resolveActiveHeroForSkill(state, scenario);
  let activeHeroSkill: BattleHudHeroSkillSnapshot | null = null;
  if (resolvedSkill) {
    const skillSpec = getHeroSkillSpec(resolvedSkill.skillId);
    activeHeroSkill = {
      heroName: resolvedSkill.company.shortName,
      id: resolvedSkill.skillId,
      label: skillSpec.label,
      effectSummary: skillSpec.effectSummary,
      description: skillSpec.description,
      cooldownSec: skillSpec.cooldownSec,
      cooldownRemainingSec: resolvedSkill.cooldownRemainingSec,
      ready: resolvedSkill.cooldownRemainingSec <= 0,
      contextualReady: resolvedSkill.contextualReady,
    };
  }

  let mvpCandidate: BattleCompany | null = null;
  let mvpScore = -1;
  for (const company of state.companies) {
    if (company.side !== state.playerSide) continue;
    const score = company.kills * 180 + company.damageDealt;
    if (score > mvpScore) {
      mvpScore = score;
      mvpCandidate = company;
    }
  }
  const mvpCompany: BattleHudMvpSnapshot | null =
    mvpCandidate && mvpScore > 0
      ? {
          id: mvpCandidate.id,
          name: mvpCandidate.name,
          shortName: mvpCandidate.shortName,
          unitProfileId: mvpCandidate.unitProfileId,
          archetype: mvpCandidate.archetype,
          kills: mvpCandidate.kills,
          damageDealt: Math.round(mvpCandidate.damageDealt),
          isHero: mvpCandidate.isHero,
        }
      : null;

  const isFree = state.playerSide === "free";
  const landmark: BattleHudLandmarkSnapshot | null = state.landmark
    ? {
        id: state.landmark.id,
        label: state.landmark.label,
        shortLabel: state.landmark.shortLabel,
        actionLabel: isFree
          ? state.landmark.freeLabel
          : state.landmark.shadowLabel,
        summary: isFree
          ? state.landmark.freeSummary
          : state.landmark.shadowSummary,
        x: state.landmark.x,
        y: state.landmark.y,
        radius: state.landmark.radius,
        targetX: state.landmark.targetX,
        targetY: state.landmark.targetY,
        targetRadius: state.landmark.targetRadius,
        chargeProgress: state.landmark.chargeProgress,
        ready: state.landmark.chargeProgress >= 1,
        guardActive: state.landmark.guardActive,
        uses: state.landmark.uses,
      }
    : null;

  return {
    playerSide: state.playerSide,
    difficulty: state.difficulty,
    selectedPerkId: state.selectedPerkId,
    phase: state.phase,
    paused: state.paused,
    speed: state.speed,
    elapsedSec: state.elapsedSec,
    objectiveMode: scenario.objective.mode,
    objectiveLabel: scenario.objective.label,
    objectiveHp: Math.ceil(state.objectiveHp),
    objectiveMaxHp: state.objectiveMaxHp,
    phase2Triggered: state.phase2Triggered,
    phase3Triggered: state.phase3Triggered,
    bannerText: state.bannerText,
    twistStatus: computeTwistStatus(state, scenario),
    commendation: computeCommendation(state, scenario),
    freeAliveCount,
    shadowAliveCount,
    playerAliveCount:
      state.playerSide === "free" ? freeAliveCount : shadowAliveCount,
    selectedCount,
    selectedStance,
    primarySelectedCompany,
    activeHeroSkill,
    landmark,
    cutIn: state.cutIn ? { ...state.cutIn } : null,
    mvpCompany,
    playerCompanies: playerSnapshots,
    abilities: Object.values(state.abilities).map((a) => ({
      ...a,
      ready: a.cooldownRemainingSec <= 0,
    })),
    powers: Object.values(state.powers).map((p) => ({
      ...p,
      ready: p.cooldownRemainingSec <= 0,
    })),
    stats: { ...state.stats },
  };
}
