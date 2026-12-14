import {
  ARCHETYPE_STATS,
  BATTLE_WORLD_HEIGHT,
  BATTLE_WORLD_WIDTH,
  createInitialAbilities,
  createInitialPowers,
  getArchetypeMultiplier,
} from "../data/battleScenarios.ts";
import { MOUNTED_VISUALS, getBattleUnitProfile } from "../data/battleUnits.ts";
import type {
  BattleAbilityId,
  BattleAbilityState,
  BattleArchetype,
  BattleCompany,
  BattleCompanySpawn,
  BattleObjectiveMode,
  BattlePowerId,
  BattlePowerState,
  BattleScenario,
  BattleSide,
  BattleSpeed,
  BattleStance,
  BattleState,
  BattleUnitVisualKind,
  Point,
} from "../data/types.ts";
import { clamp } from "./camera.ts";

/** Real-time playback scale for 1× battle speed so unit clashes and abilities are easy to follow. */
export const BATTLE_PLAYBACK_PACE = 0.45;

export interface BattleRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export const STANCE_ORDER: readonly BattleStance[] = ["aggressive", "battle", "defensive"];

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
  visual: BattleUnitVisualKind;
  isHero: boolean;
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
}

export interface BattleHudSnapshot {
  playerSide: BattleSide;
  phase: BattleState["phase"];
  paused: boolean;
  speed: BattleSpeed;
  elapsedSec: number;
  objectiveMode: BattleObjectiveMode;
  objectiveLabel: string;
  objectiveHp: number;
  objectiveMaxHp: number;
  phase2Triggered: boolean;
  bannerText: string | null;
  freeAliveCount: number;
  shadowAliveCount: number;
  playerAliveCount: number;
  selectedCount: number;
  selectedStance: BattleStance | "mixed" | null;
  primarySelectedCompany: BattleHudCompanySnapshot | null;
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
): Point | null {
  if (!canvas) return null;
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  const nx = (clientX - rect.left) / rect.width;
  const ny = (clientY - rect.top) / rect.height;
  return {
    x: (clampNormalized ? clamp(nx, 0, 1) : nx) * BATTLE_WORLD_WIDTH,
    y: (clampNormalized ? clamp(ny, 0, 1) : ny) * BATTLE_WORLD_HEIGHT,
  };
}

export function canSideAttackObjective(scenario: BattleScenario, side: BattleSide): boolean {
  return (
    (side === "free" && scenario.objective.mode === "assault") ||
    (side === "shadow" && scenario.objective.mode === "defend")
  );
}

function clampToBounds(pt: Point, bounds: BattleScenario["bounds"], margin = 0): Point {
  return {
    x: clamp(pt.x, bounds.minX + margin, bounds.maxX - margin),
    y: clamp(pt.y, bounds.minY + margin, bounds.maxY - margin),
  };
}

function getSelectedPlayerCompanies(state: BattleState): BattleCompany[] {
  return state.companies.filter((c) => c.side === state.playerSide && c.hp > 0 && c.selected);
}

export function hasSelectedPlayerCompanies(state: BattleState): boolean {
  return state.companies.some((c) => c.side === state.playerSide && c.hp > 0 && c.selected);
}

function syncSoldiersFromHp(company: BattleCompany): number {
  const next =
    company.hp <= 0 ? 0 : Math.max(1, Math.ceil((company.hp / company.maxHp) * company.maxSoldiers));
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

function buildSoldierOffsets(archetype: BattleArchetype, count: number): Point[] {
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
      y: (row - (rows - 1) / 2) * rowSpacing + (itemsInRow < cols ? rowSpacing * 0.25 : 0),
    });
  }
  return offsets;
}

export function resolveSpawnStats(spawn: BattleCompanySpawn) {
  const stats = ARCHETYPE_STATS[spawn.archetype];
  const profile = getBattleUnitProfile(spawn.unitProfileId);
  return {
    stats,
    profile,
    maxHp: Math.round(stats.maxHp * (spawn.hpScale ?? 1)),
    maxSoldiers: spawn.soldiers ?? stats.defaultSoldiers,
    isHero: Boolean(spawn.isHero ?? profile.isHero),
  };
}

function spawnCompany(spawn: BattleCompanySpawn, playerSide: BattleSide): BattleCompany {
  const { stats, profile, maxHp, maxSoldiers, isHero } = resolveSpawnStats(spawn);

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
    chargeDistance: 0,
    soldierOffsets: buildSoldierOffsets(spawn.archetype, maxSoldiers),
  };
}

const MAX_BATTLE_FX = 128;

function pushFx(
  state: BattleState,
  kind: BattleState["effects"][number]["kind"],
  x: number,
  y: number,
  durationSec: number,
  color?: string,
  radius?: number,
): void {
  if (state.effects.length >= MAX_BATTLE_FX) {
    state.effects.splice(0, state.effects.length - MAX_BATTLE_FX + 1);
  }
  state.effects.push({
    kind,
    x,
    y,
    ageSec: 0,
    durationSec,
    color,
    radius,
  });
}

export function createBattleState(
  scenario: BattleScenario,
  playerSide: BattleSide = "free",
): BattleState {
  const companies = scenario.startingCompanies.map((spawn) => spawnCompany(spawn, playerSide));
  const firstPlayer = companies.find((c) => c.side === playerSide);
  if (firstPlayer) firstPlayer.selected = true;
  const objectiveMaxHp =
    scenario.objective.mode === "survive"
      ? (scenario.objective.surviveSec ?? 45)
      : (scenario.objective.maxHp ?? 300);

  return {
    playerSide,
    phase: "briefing",
    paused: false,
    speed: 1,
    elapsedSec: 0,
    objectiveHp: objectiveMaxHp,
    objectiveMaxHp,
    phase2Triggered: false,
    bannerText: null,
    bannerTimerSec: 0,
    companies,
    projectiles: [],
    effects: [],
    abilities: createInitialAbilities(scenario, playerSide),
    powers: createInitialPowers(scenario, playerSide),
    stats: {
      freeKilledSoldiers: 0,
      shadowKilledSoldiers: 0,
      freeCompaniesLost: 0,
      shadowCompaniesRouted: 0,
    },
  };
}

export function startBattle(state: BattleState): BattleState {
  if (state.phase !== "briefing") return state;
  state.phase = "playing";
  state.paused = false;
  return state;
}

export function togglePause(state: BattleState): BattleState {
  if (state.phase !== "playing") return state;
  state.paused = !state.paused;
  return state;
}

export function setBattleSpeed(state: BattleState, speed: BattleSpeed): BattleState {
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

function applyCompanySelection(state: BattleState, target: BattleCompany, additive: boolean): void {
  if (additive) {
    target.selected = !target.selected;
    return;
  }
  for (const c of state.companies) {
    if (c.side === state.playerSide) c.selected = c.id === target.id;
  }
}

export function selectCompaniesAtPoint(state: BattleState, pt: Point, additive = false): boolean {
  const hit = findCompanyAtPoint(state, pt, state.playerSide, 11);
  if (!hit) {
    if (!additive) clearSelection(state, state.playerSide);
    return false;
  }
  applyCompanySelection(state, hit, additive);
  return true;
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

export function selectCompanyById(state: BattleState, companyId: string, additive = false): void {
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
    selected[0]!.order = { kind: "move", target: clampedTarget };
  } else {
    const cx = selected.reduce((s, c) => s + c.x, 0) / selected.length;
    const cy = selected.reduce((s, c) => s + c.y, 0) / selected.length;
    const angle = Math.atan2(clampedTarget.y - cy, clampedTarget.x - cx);
    const perpX = -Math.sin(angle);
    const perpY = Math.cos(angle);
    const slots = selected.map((_, idx) => {
      const offset = (idx - (selected.length - 1) / 2) * 54;
      return clampToBounds(
        { x: clampedTarget.x + perpX * offset, y: clampedTarget.y + perpY * offset },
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
            slots[i] = clampToBounds({ x: a.x - nx * push, y: a.y - ny * push }, scenario.bounds, 16);
            slots[j] = clampToBounds({ x: b.x + nx * push, y: b.y + ny * push }, scenario.bounds, 16);
            adjusted = true;
          }
        }
      }
      if (!adjusted) break;
    }

    selected.forEach((company, idx) => {
      company.order = { kind: "move", target: slots[idx]! };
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

export function issueAttackOrder(state: BattleState, enemyCompanyId: string): boolean {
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

export function issueAttackObjectiveOrder(state: BattleState, scenario: BattleScenario): boolean {
  if (!canSideAttackObjective(scenario, state.playerSide) || state.objectiveHp <= 0) return false;
  const selected = getSelectedPlayerCompanies(state);
  if (selected.length === 0) return false;

  for (const company of selected) {
    company.order = { kind: "attack-objective" };
  }
  pushFx(state, "ripple", scenario.objective.x, scenario.objective.y, 0.55, "#9c2820");
  return true;
}

export function setSelectedStance(state: BattleState, stance: BattleStance): boolean {
  if (state.phase !== "playing") return false;
  const selected = getSelectedPlayerCompanies(state);
  if (selected.length === 0) return false;

  const rippleColor =
    stance === "aggressive" ? "#d95b43" : stance === "defensive" ? "#5a93c4" : "#e4ba59";
  for (const company of selected) {
    company.stance = stance;
    pushFx(state, "ripple", company.x, company.y, 0.45, rippleColor, company.radius + 6);
  }
  return true;
}

export function findBestPowerTarget(
  state: BattleState,
  powerId: BattlePowerId,
  scenario: BattleScenario,
): Point {
  const power = state.powers[powerId];
  const radius = power?.radius ?? 90;
  const enemySide = getEnemySide(state.playerSide);

  if (powerId === "heal-ring") {
    const allies = state.companies.filter((c) => c.side === state.playerSide && c.hp > 0);
    if (allies.length === 0) return { x: scenario.objective.x, y: scenario.objective.y };
    const wounded = allies.slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
    if (wounded[0] && wounded[0].hp < wounded[0].maxHp) {
      return { x: wounded[0].x, y: wounded[0].y };
    }
    return {
      x: allies.reduce((sum, c) => sum + c.x, 0) / allies.length,
      y: allies.reduce((sum, c) => sum + c.y, 0) / allies.length,
    };
  }

  const enemies = state.companies.filter((c) => c.side === enemySide && c.hp > 0);
  if (enemies.length === 0) {
    return canSideAttackObjective(scenario, state.playerSide)
      ? { x: scenario.objective.x, y: scenario.objective.y }
      : { x: 480, y: 280 };
  }

  let bestEnemy = enemies[0]!;
  let bestScore = -1;
  for (const candidate of enemies) {
    let clusterScore = 0;
    for (const other of enemies) {
      if (Math.hypot(other.x - candidate.x, other.y - candidate.y) <= radius) {
        clusterScore += other.hp;
      }
    }
    if (clusterScore > bestScore) {
      bestScore = clusterScore;
      bestEnemy = candidate;
    }
  }
  return { x: bestEnemy.x, y: bestEnemy.y };
}

export function castBattlePower(
  state: BattleState,
  powerId: BattlePowerId,
  targetPoint: Point,
  scenario: BattleScenario,
): boolean {
  if (state.phase !== "playing") return false;
  const power = state.powers[powerId];
  if (!power || power.cooldownRemainingSec > 0) return false;

  const enemySide = getEnemySide(state.playerSide);
  const pt = clampToBounds(targetPoint, scenario.bounds, 0);
  power.cooldownRemainingSec = power.cooldownSec;
  state.bannerText = power.banner;
  state.bannerTimerSec = 3.4;

  if (powerId === "heal-ring") {
    pushFx(
      state,
      "heal-ring",
      pt.x,
      pt.y,
      1.15,
      state.playerSide === "shadow" ? "#e56e52" : "#78d958",
      power.radius,
    );
    for (const company of state.companies) {
      if (company.side !== state.playerSide || company.hp <= 0) continue;
      const dist = Math.hypot(company.x - pt.x, company.y - pt.y);
      if (dist <= power.radius + company.radius * 0.4) {
        company.hp = Math.min(company.maxHp, company.hp + company.maxHp * 0.42);
        syncSoldiersFromHp(company);
        pushFx(
          state,
          "spawn",
          company.x,
          company.y,
          0.7,
          state.playerSide === "shadow" ? "#e56e52" : "#8be66b",
        );
      }
    }
  } else {
    pushFx(
      state,
      "volley-rain",
      pt.x,
      pt.y,
      0.95,
      state.playerSide === "shadow" ? "#cf4032" : "#e4ba59",
      power.radius,
    );

    const objOnLeft = scenario.objective.x <= 480;
    const originOnLeft = canSideAttackObjective(scenario, state.playerSide) ? !objOnLeft : objOnLeft;
    const originX = originOnLeft ? Math.max(20, pt.x - 220) : Math.min(940, pt.x + 220);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const spread = (i % 2 === 0 ? 0.35 : 0.62) * power.radius;
      state.projectiles.push({
        side: state.playerSide,
        startX: originX,
        startY: Math.max(24, pt.y - 110 + (i - 2.5) * 18),
        targetX: pt.x + Math.cos(ang) * spread,
        targetY: pt.y + Math.sin(ang) * spread,
        targetId: "__fx__",
        progress: 0,
        durationSec: 0.38 + (i % 3) * 0.08,
        damage: 0,
        attackerArchetype: "archers",
      });
    }

    for (const enemy of state.companies) {
      if (enemy.side !== enemySide || enemy.hp <= 0) continue;
      const dist = Math.hypot(enemy.x - pt.x, enemy.y - pt.y);
      if (dist <= power.radius + enemy.radius * 0.45) {
        applyDamageToCompany(state, enemy, 72, "archers");
        pushFx(
          state,
          "clash",
          enemy.x,
          enemy.y,
          0.3,
          state.playerSide === "shadow" ? "#cf4032" : "#e4ba59",
        );
      }
    }

    if (
      canSideAttackObjective(scenario, state.playerSide) &&
      state.objectiveHp > 0 &&
      Math.hypot(scenario.objective.x - pt.x, scenario.objective.y - pt.y) <=
        power.radius + scenario.objective.radius
    ) {
      applyDamageToObjective(state, scenario, 40);
    }
    evaluateBattleOutcome(state, scenario);
  }

  return true;
}

export function activateBattleAbility(state: BattleState, abilityId: BattleAbilityId): boolean {
  if (state.phase !== "playing") return false;
  const ability = state.abilities[abilityId];
  if (!ability || ability.cooldownRemainingSec > 0) return false;

  ability.activeRemainingSec = ability.durationSec;
  ability.cooldownRemainingSec = ability.cooldownSec;
  state.bannerText = ability.banner;
  state.bannerTimerSec = 3.2;

  if (abilityId === "horn") {
    const anchor =
      state.companies.find(
        (c) => c.side === state.playerSide && c.hp > 0 && (c.faction === "rohan" || c.isHero),
      ) ?? state.companies.find((c) => c.side === state.playerSide && c.hp > 0);
    if (anchor) {
      pushFx(
        state,
        "horn-wave",
        anchor.x,
        anchor.y,
        1.0,
        state.playerSide === "shadow" ? "#d94f3d" : "#e4ba59",
      );
    }
  } else {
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

function applyDamageToCompany(
  state: BattleState,
  target: BattleCompany,
  rawDamage: number,
  attackerArchetype: BattleArchetype,
): void {
  if (target.hp <= 0) return;

  let multiplier = getArchetypeMultiplier(attackerArchetype, target.archetype);
  if (target.side === state.playerSide) {
    multiplier *= STANCE_MODIFIERS[target.stance].damageTakenMult;
    if (state.abilities["shield-wall"].activeRemainingSec > 0) {
      multiplier *= target.archetype === "infantry" ? 0.55 : 0.75;
    }
  }

  const finalDmg = Math.max(1, rawDamage * multiplier);
  const prevSoldiers = target.soldiers;
  target.hp = Math.max(0, target.hp - finalDmg);
  target.hitFlashTimer = 0.16;

  const nextSoldiers = syncSoldiersFromHp(target);

  const killed = Math.max(0, prevSoldiers - nextSoldiers);
  if (killed > 0) {
    if (target.side === "shadow") state.stats.shadowKilledSoldiers += killed;
    else state.stats.freeKilledSoldiers += killed;
  }
  if (target.hp <= 0) {
    target.selected = false;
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
  pushFx(state, "gate-hit", scenario.objective.x, scenario.objective.y, 0.35, "#c43429");
}

function findNearestEnemy(
  state: BattleState,
  from: BattleCompany,
  maxRange = Infinity,
): BattleCompany | null {
  let nearest: BattleCompany | null = null;
  let nearestDist = Infinity;

  for (const other of state.companies) {
    if (other.side === from.side || other.hp <= 0) continue;
    const d = Math.hypot(other.x - from.x, other.y - from.y);
    if (d <= maxRange && d < nearestDist) {
      nearest = other;
      nearestDist = d;
    }
  }
  return nearest;
}

function triggerPhase2IfReady(state: BattleState, scenario: BattleScenario): void {
  if (state.phase2Triggered) return;
  const byTime = state.elapsedSec >= scenario.phase2TriggerSec;
  const enemyRoutedCount =
    state.playerSide === "free" ? state.stats.shadowCompaniesRouted : state.stats.freeCompaniesLost;
  const byKill = state.elapsedSec >= scenario.phase2EarlyKillSec && enemyRoutedCount >= 1;
  if (!byTime && !byKill) return;

  state.phase2Triggered = true;
  state.bannerText = scenario.phase2Banner;
  state.bannerTimerSec = 5.0;

  for (const spawn of scenario.phase2Companies) {
    const company = spawnCompany(spawn, state.playerSide);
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

function computeAttackDamage(state: BattleState, attacker: BattleCompany): number {
  const stats = ARCHETYPE_STATS[attacker.archetype];
  let damage = stats.attackDamage * (0.55 + 0.45 * (attacker.hp / attacker.maxHp));
  if (attacker.side === state.playerSide) {
    damage *= STANCE_MODIFIERS[attacker.stance].attackMult;
    if (state.abilities.horn.activeRemainingSec > 0) damage *= 1.35;
  }
  // Cavalry opening charge bonus after sustained gallop
  if (attacker.archetype === "cavalry" && attacker.chargeDistance >= 140) {
    damage *= 1.35;
    attacker.chargeDistance = 0;
    pushFx(state, "charge-dust", attacker.x, attacker.y, 0.5, "#d8c39a");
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
  attacker.cooldownTimer = stats.attackCooldownSec;
  attacker.facing = Math.atan2(targetY - attacker.y, targetX - attacker.x);

  if (stats.isRanged) {
    const dist = Math.hypot(targetX - attacker.x, targetY - attacker.y);
    const jitter = targetId === "__objective__" ? 0 : 6;
    state.projectiles.push({
      side: attacker.side,
      startX: attacker.x,
      startY: attacker.y,
      targetX: targetX + Math.sin(attacker.id.length + state.elapsedSec * 7) * jitter,
      targetY: targetY + Math.cos(attacker.id.length + state.elapsedSec * 5) * jitter,
      targetId,
      progress: 0,
      durationSec: clamp(dist / 360, 0.25, 0.65),
      damage,
      attackerArchetype: attacker.archetype,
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
): number {
  const dx = tx - company.x;
  const dy = ty - company.y;
  const dist = Math.hypot(dx, dy);
  company.facing = Math.atan2(dy, dx);

  if (dist > stopDist && dist > 0.001) {
    const step = stopDist > 0 ? Math.min(dist - stopDist * 0.5, speed * dt) : Math.min(dist, speed * dt);
    if (step > 0) {
      company.x += (dx / dist) * step;
      company.y += (dy / dist) * step;
      company.chargeDistance += step;
    }
  } else if (stopDist > 0) {
    company.chargeDistance = 0;
  }
  return dist;
}

function evaluateBattleOutcome(state: BattleState, scenario: BattleScenario): void {
  const playerAlive = state.companies.some((c) => c.side === state.playerSide && c.hp > 0);
  const enemyAlive = state.companies.some((c) => c.side !== state.playerSide && c.hp > 0);
  const playerAttacksObj = canSideAttackObjective(scenario, state.playerSide);
  const enemyAttacksObj = canSideAttackObjective(scenario, getEnemySide(state.playerSide));
  const surviveExpired = scenario.objective.mode === "survive" && state.objectiveHp <= 0;
  const playerLost =
    !playerAlive ||
    (enemyAttacksObj && state.objectiveHp <= 0) ||
    (state.playerSide === "shadow" && surviveExpired);
  const playerWon =
    (playerAttacksObj && state.objectiveHp <= 0) ||
    (state.playerSide === "free" && surviveExpired) ||
    ((state.phase2Triggered || (state.playerSide === "shadow" && scenario.objective.mode === "survive")) &&
      !enemyAlive);

  if (playerLost || playerWon) {
    state.phase = playerLost ? "defeat" : "victory";
    state.paused = false;
    state.bannerText = null;
  }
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
    ability.cooldownRemainingSec = Math.max(0, ability.cooldownRemainingSec - dt);
  }
  for (const power of Object.values(state.powers)) {
    power.cooldownRemainingSec = Math.max(0, power.cooldownRemainingSec - dt);
  }
  if (state.bannerTimerSec > 0) {
    state.bannerTimerSec = Math.max(0, state.bannerTimerSec - dt);
    if (state.bannerTimerSec === 0) state.bannerText = null;
  }

  triggerPhase2IfReady(state, scenario);

  for (let i = state.effects.length - 1; i >= 0; i--) {
    const fx = state.effects[i]!;
    fx.ageSec += dt;
    if (fx.ageSec >= fx.durationSec) state.effects.splice(i, 1);
  }

  const companyById = new Map(state.companies.map((c) => [c.id, c]));

  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const proj = state.projectiles[i]!;
    proj.progress += dt / proj.durationSec;
    if (proj.progress >= 1) {
      if (proj.targetId === "__objective__") {
        if (obj.mode !== "survive") {
          applyDamageToObjective(state, scenario, proj.damage * 0.55);
        }
      } else if (proj.targetId !== "__fx__") {
        const target = companyById.get(proj.targetId);
        if (target && target.hp > 0) {
          applyDamageToCompany(state, target, proj.damage, proj.attackerArchetype);
        }
      }
      state.projectiles.splice(i, 1);
    }
  }

  const living = state.companies.filter((c) => c.hp > 0);

  for (const company of living) {
    if (company.hp <= 0) continue;
    company.cooldownTimer = Math.max(0, company.cooldownTimer - dt);
    company.hitFlashTimer = Math.max(0, company.hitFlashTimer - dt);

    const stats = ARCHETYPE_STATS[company.archetype];
    let speed = stats.speed;
    if (company.side === state.playerSide) {
      speed *= STANCE_MODIFIERS[company.stance].speedMult;
      if (state.abilities.horn.activeRemainingSec > 0) speed *= 1.35;
      if (state.abilities["shield-wall"].activeRemainingSec > 0) speed *= 0.75;
    }

    let moveTarget: Point | null = null;
    let attackTarget: BattleCompany | null = null;
    let attackObjective = false;
    const distToObj = Math.hypot(obj.x - company.x, obj.y - company.y);
    const companyAttacksObjective = canSideAttackObjective(scenario, company.side);

    if (company.side === state.playerSide) {
      if (company.order.kind === "move") {
        const orderTarget = company.order.target;
        const distToMoveTarget = Math.hypot(orderTarget.x - company.x, orderTarget.y - company.y);
        const blockedBySettledAlly =
          distToMoveTarget <= company.radius * 3.0 &&
          living.some(
            (other) =>
              other !== company &&
              other.hp > 0 &&
              other.side === company.side &&
              other.order.kind !== "move" &&
              Math.hypot(other.x - orderTarget.x, other.y - orderTarget.y) + 8 < distToMoveTarget &&
              Math.hypot(other.x - company.x, other.y - company.y) <= (company.radius + other.radius) * 1.05,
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
          const fallback = findNearestEnemy(state, company, 175);
          if (fallback) {
            company.order = { kind: "attack", targetId: fallback.id };
            attackTarget = fallback;
          } else {
            company.order = { kind: "hold" };
          }
        }
      } else if (company.order.kind === "attack-objective") {
        if (companyAttacksObjective && state.objectiveHp > 0) attackObjective = true;
        else company.order = { kind: "hold" };
      }

      if (company.order.kind === "hold") {
        const stanceMod = STANCE_MODIFIERS[company.stance];
        const range = stats.isRanged
          ? stats.attackRange + stanceMod.rangedExtraRange
          : stanceMod.meleeAutoRange;
        attackTarget = findNearestEnemy(state, company, range);
        if (
          !attackTarget &&
          companyAttacksObjective &&
          state.objectiveHp > 0 &&
          distToObj <= stats.attackRange + obj.radius + (stats.isRanged ? 15 : 35)
        ) {
          attackObjective = true;
        }
      }
    } else {
      const searchGlobal =
        (company.side === "shadow" && obj.mode === "survive") ||
        (state.phase2Triggered && !companyAttacksObjective && obj.mode !== "survive");
      const nearestPlayer = findNearestEnemy(
        state,
        company,
        searchGlobal ? Infinity : stats.aggroRange,
      );

      if (companyAttacksObjective) {
        if (stats.isRanged) {
          if (nearestPlayer) attackTarget = nearestPlayer;
          else if (distToObj <= stats.attackRange + obj.radius) attackObjective = true;
          else moveTarget = { x: obj.x, y: obj.y };
        } else if (
          nearestPlayer &&
          (distToObj > obj.radius + company.radius + 32 ||
            Math.hypot(nearestPlayer.x - company.x, nearestPlayer.y - company.y) < 75)
        ) {
          attackTarget = nearestPlayer;
        } else {
          attackObjective = true;
        }
      } else {
        attackTarget = nearestPlayer;
      }
    }

    if (attackTarget || attackObjective) {
      const tx = attackTarget ? attackTarget.x : obj.x;
      const ty = attackTarget ? attackTarget.y : obj.y;
      const targetRadius = attackTarget ? attackTarget.radius : obj.radius * 0.85;
      const stopRange = stats.isRanged
        ? stats.attackRange * 0.92
        : (company.radius + targetRadius) * 0.86;
      const reach = stats.attackRange + targetRadius * 0.55;
      const dist = advanceTowards(company, tx, ty, stopRange, speed, dt);

      maybeEmitGallopDust(state, company, emitGallopDust);

      if (dist <= reach && company.cooldownTimer <= 0) {
        const damage = computeAttackDamage(state, company);
        if (attackTarget) {
          const defender = attackTarget;
          fireOrStrike(state, company, defender.x, defender.y, defender.id, damage, () => {
            applyDamageToCompany(state, defender, damage, company.archetype);
            pushFx(
              state,
              "clash",
              (company.x + defender.x) / 2,
              (company.y + defender.y) / 2,
              0.24,
              company.side === "free" ? "#e4ba59" : "#c43429",
            );
          });
        } else if (state.objectiveHp > 0) {
          const objMult = company.archetype === "heavy" ? 1.4 : 1;
          fireOrStrike(state, company, obj.x, obj.y, "__objective__", damage * objMult, () => {
            applyDamageToObjective(state, scenario, damage * objMult);
          });
        }
      }
    } else if (moveTarget) {
      advanceTowards(company, moveTarget.x, moveTarget.y, 0, speed, dt);
      maybeEmitGallopDust(state, company, emitGallopDust);
    } else {
      company.chargeDistance = 0;
      const nearest = findNearestEnemy(state, company, 400);
      if (nearest) company.facing = Math.atan2(nearest.y - company.y, nearest.x - company.x);
    }
  }

  // Soft boids separation so squads never stack onto the same pixel
  for (let i = 0; i < living.length; i++) {
    const a = living[i]!;
    if (a.hp <= 0) continue;
    for (let j = i + 1; j < living.length; j++) {
      const b = living[j]!;
      if (b.hp <= 0) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const minSep = (a.radius + b.radius) * 0.88;
      if (dist < minSep) {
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
    const clamped = clampToBounds({ x: company.x, y: company.y }, scenario.bounds, 4);
    company.x = clamped.x;
    company.y = clamped.y;
  }

  if (obj.mode === "survive") {
    state.objectiveHp = Math.max(0, (obj.surviveSec ?? state.objectiveMaxHp) - state.elapsedSec);
  }

  evaluateBattleOutcome(state, scenario);

  return state;
}

function toCompanySnapshot(c: BattleCompany, playerSide: BattleSide): BattleHudCompanySnapshot {
  const stats = ARCHETYPE_STATS[c.archetype];
  const stanceMod = c.side === playerSide ? STANCE_MODIFIERS[c.stance] : STANCE_MODIFIERS.battle;
  return {
    id: c.id,
    name: c.name,
    shortName: c.shortName,
    side: c.side,
    faction: c.faction,
    archetype: c.archetype,
    unitProfileId: c.unitProfileId,
    visual: c.visual,
    isHero: c.isHero,
    stance: c.stance,
    hp: Math.round(c.hp),
    maxHp: c.maxHp,
    soldiers: c.soldiers,
    maxSoldiers: c.maxSoldiers,
    selected: c.selected,
    alive: c.hp > 0,
    attackDamage: Math.round(stats.attackDamage * stanceMod.attackMult),
    speed: Math.round(stats.speed * stanceMod.speedMult),
    attackRange: stats.attackRange,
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

export function extractBattleHud(state: BattleState, scenario: BattleScenario): BattleHudSnapshot {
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
      if (!primarySelectedCompany || (!primarySelectedCompany.isHero && snap.isHero)) {
        primarySelectedCompany = snap;
      }
      if (selectedStance === null) selectedStance = snap.stance;
      else if (selectedStance !== snap.stance) selectedStance = "mixed";
    }
  }

  return {
    playerSide: state.playerSide,
    phase: state.phase,
    paused: state.paused,
    speed: state.speed,
    elapsedSec: state.elapsedSec,
    objectiveMode: scenario.objective.mode,
    objectiveLabel: scenario.objective.label,
    objectiveHp: Math.ceil(state.objectiveHp),
    objectiveMaxHp: state.objectiveMaxHp,
    phase2Triggered: state.phase2Triggered,
    bannerText: state.bannerText,
    freeAliveCount,
    shadowAliveCount,
    playerAliveCount: state.playerSide === "free" ? freeAliveCount : shadowAliveCount,
    selectedCount,
    selectedStance,
    primarySelectedCompany,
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
