import {
  ARCHETYPE_STATS,
  createInitialAbilities,
  getArchetypeMultiplier,
} from "../data/battleScenarios.ts";
import type {
  BattleAbilityId,
  BattleArchetype,
  BattleCompany,
  BattleCompanySpawn,
  BattleScenario,
  BattleSide,
  BattleSpeed,
  BattleState,
  Point,
  SoundEffectKind,
} from "../data/types.ts";

export interface BattleRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface BattleHudAbilitySnapshot {
  id: BattleAbilityId;
  label: string;
  hotkey: "1" | "2";
  description: string;
  activeRemainingSec: number;
  cooldownRemainingSec: number;
  durationSec: number;
  cooldownSec: number;
  ready: boolean;
}

export interface BattleHudCompanySnapshot {
  id: string;
  name: string;
  shortName: string;
  faction: BattleCompany["faction"];
  archetype: BattleArchetype;
  hp: number;
  maxHp: number;
  soldiers: number;
  maxSoldiers: number;
  selected: boolean;
  alive: boolean;
}

export interface BattleHudSnapshot {
  phase: BattleState["phase"];
  paused: boolean;
  speed: BattleSpeed;
  elapsedSec: number;
  gateHp: number;
  gateMaxHp: number;
  phase2Triggered: boolean;
  bannerText: string | null;
  freeAliveCount: number;
  freeTotalCount: number;
  shadowAliveCount: number;
  shadowTotalCount: number;
  selectedCount: number;
  playerCompanies: BattleHudCompanySnapshot[];
  abilities: BattleHudAbilitySnapshot[];
  stats: BattleState["stats"];
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function clampToBounds(pt: Point, bounds: BattleScenario["bounds"], margin = 0): Point {
  return {
    x: clamp(pt.x, bounds.minX + margin, bounds.maxX - margin),
    y: clamp(pt.y, bounds.minY + margin, bounds.maxY - margin),
  };
}

function buildSoldierOffsets(archetype: BattleArchetype, count: number): Point[] {
  const offsets: Point[] = [];
  if (archetype === "troll") {
    for (let i = 0; i < count; i++) {
      const y = count === 1 ? 0 : (i - (count - 1) / 2) * 16;
      offsets.push({ x: (i % 2 === 0 ? -1 : 1) * 2, y });
    }
    return offsets;
  }

  const cols = count >= 8 ? 2 : count >= 6 ? 2 : 1;
  const rows = Math.ceil(count / cols);
  const colSpacing = archetype === "cavalry" ? 13 : 10.5;
  const rowSpacing = archetype === "cavalry" ? 10.5 : 8.5;

  for (let i = 0; i < count; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const itemsInRow = row === rows - 1 ? count - row * cols : cols;
    const x = ((cols - 1) / 2 - col) * colSpacing + (row % 2 === 0 ? 1.2 : -1.2);
    const y = (row - (rows - 1) / 2) * rowSpacing + (itemsInRow < cols ? rowSpacing * 0.25 : 0);
    offsets.push({ x, y });
  }
  return offsets;
}

function spawnCompany(spawn: BattleCompanySpawn, isReinforcement: boolean): BattleCompany {
  const stats = ARCHETYPE_STATS[spawn.archetype];
  const maxHp = Math.round(stats.maxHp * (spawn.hpScale ?? 1));
  const maxSoldiers = spawn.soldiers ?? stats.defaultSoldiers;

  return {
    id: spawn.id,
    name: spawn.name,
    shortName: spawn.shortName,
    side: spawn.side,
    faction: spawn.faction,
    archetype: spawn.archetype,
    x: spawn.x,
    y: spawn.y,
    facing: spawn.facing,
    hp: maxHp,
    maxHp,
    soldiers: maxSoldiers,
    maxSoldiers,
    radius: stats.radius,
    selected: false,
    order: { kind: "hold" },
    cooldownTimer: 0.2,
    hitFlashTimer: 0,
    chargeDistance: 0,
    isReinforcement,
    soldierOffsets: buildSoldierOffsets(spawn.archetype, maxSoldiers),
  };
}

function queueSfx(state: BattleState, kind: SoundEffectKind, minIntervalSec = 0): void {
  if (minIntervalSec > 0) {
    const lastPlayedAt = state.sfxCooldowns[kind] ?? -999;
    if (state.elapsedSec - lastPlayedAt < minIntervalSec) return;
    state.sfxCooldowns[kind] = state.elapsedSec;
  }
  state.pendingSfx.push(kind);
}

function pushFx(
  state: BattleState,
  kind: BattleState["effects"][number]["kind"],
  x: number,
  y: number,
  durationSec: number,
  color?: string,
): void {
  state.effects.push({
    id: state.nextEntityId++,
    kind,
    x,
    y,
    ageSec: 0,
    durationSec,
    color,
  });
}

export function createBattleState(scenario: BattleScenario): BattleState {
  const companies = scenario.startingCompanies.map((s) => spawnCompany(s, false));
  // Pre-select Gondor Guard I so the player sees how selection works immediately
  const firstFree = companies.find((c) => c.side === "free");
  if (firstFree) firstFree.selected = true;

  return {
    scenarioId: scenario.id,
    phase: "briefing",
    paused: false,
    speed: 1,
    elapsedSec: 0,
    gateHp: scenario.gate.maxHp,
    gateMaxHp: scenario.gate.maxHp,
    phase2Triggered: false,
    bannerText: null,
    bannerTimerSec: 0,
    companies,
    projectiles: [],
    effects: [],
    abilities: createInitialAbilities(),
    pendingSfx: [],
    sfxCooldowns: {},
    nextEntityId: 1,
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
  queueSfx(state, "battle-order");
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
    if (company.hp <= 0) continue;
    if (side && company.side !== side) continue;
    const d = Math.hypot(company.x - pt.x, company.y - pt.y);
    if (d <= company.radius + pad && d < bestDist) {
      best = company;
      bestDist = d;
    }
  }
  return best;
}

export function selectCompaniesAtPoint(
  state: BattleState,
  pt: Point,
  additive = false,
): boolean {
  const hit = findCompanyAtPoint(state, pt, "free", 11);
  if (!hit) {
    if (!additive) {
      for (const c of state.companies) {
        if (c.side === "free") c.selected = false;
      }
    }
    return false;
  }

  if (additive) {
    hit.selected = !hit.selected;
  } else {
    for (const c of state.companies) {
      if (c.side === "free") c.selected = c.id === hit.id;
    }
  }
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
    if (c.side !== "free" || c.hp <= 0) {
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
    (c) => c.id === companyId && c.side === "free" && c.hp > 0,
  );
  if (!target) return;
  if (additive) {
    target.selected = !target.selected;
  } else {
    for (const c of state.companies) {
      if (c.side === "free") c.selected = c.id === target.id;
    }
  }
}

export function selectAllPlayerCompanies(state: BattleState): void {
  for (const c of state.companies) {
    if (c.side === "free" && c.hp > 0) c.selected = true;
  }
}

export function clearSelection(state: BattleState): void {
  for (const c of state.companies) {
    c.selected = false;
  }
}

export function issueMoveOrder(
  state: BattleState,
  targetPoint: Point,
  scenario: BattleScenario,
): boolean {
  const selected = state.companies.filter((c) => c.side === "free" && c.hp > 0 && c.selected);
  if (selected.length === 0) return false;

  const clampedTarget = clampToBounds(targetPoint, scenario.bounds, 12);

  if (selected.length === 1) {
    selected[0]!.order = { kind: "move", target: clampedTarget };
  } else {
    let cx = 0;
    let cy = 0;
    for (const c of selected) {
      cx += c.x;
      cy += c.y;
    }
    cx /= selected.length;
    cy /= selected.length;

    const angle = Math.atan2(clampedTarget.y - cy, clampedTarget.x - cx);
    const perpX = -Math.sin(angle);
    const perpY = Math.cos(angle);
    const spacing = 54;

    selected.forEach((company, idx) => {
      const offset = (idx - (selected.length - 1) / 2) * spacing;
      const slot = clampToBounds(
        {
          x: clampedTarget.x + perpX * offset,
          y: clampedTarget.y + perpY * offset,
        },
        scenario.bounds,
        14,
      );
      company.order = { kind: "move", target: slot };
    });
  }

  pushFx(state, "ripple", clampedTarget.x, clampedTarget.y, 0.55, "#b68627");
  queueSfx(state, "battle-order", 0.08);
  return true;
}

export function issueAttackOrder(state: BattleState, enemyCompanyId: string): boolean {
  const enemy = state.companies.find(
    (c) => c.id === enemyCompanyId && c.side === "shadow" && c.hp > 0,
  );
  if (!enemy) return false;

  const selected = state.companies.filter((c) => c.side === "free" && c.hp > 0 && c.selected);
  if (selected.length === 0) return false;

  for (const company of selected) {
    company.order = { kind: "attack", targetId: enemy.id };
  }
  pushFx(state, "ripple", enemy.x, enemy.y, 0.55, "#9c2820");
  queueSfx(state, "battle-order", 0.08);
  return true;
}

export function activateBattleAbility(
  state: BattleState,
  abilityId: BattleAbilityId,
): boolean {
  if (state.phase !== "playing") return false;
  const ability = state.abilities[abilityId];
  if (!ability || ability.cooldownRemainingSec > 0) return false;

  ability.activeRemainingSec = ability.durationSec;
  ability.cooldownRemainingSec = ability.cooldownSec;

  if (abilityId === "horn") {
    queueSfx(state, "rohan-horn");
    const anchor =
      state.companies.find((c) => c.side === "free" && c.hp > 0 && c.faction === "rohan") ??
      state.companies.find((c) => c.side === "free" && c.hp > 0);
    if (anchor) {
      pushFx(state, "horn-wave", anchor.x, anchor.y, 1.0, "#e4ba59");
    }
    state.bannerText = "Horn of the Mark! Free Peoples surge forward!";
    state.bannerTimerSec = 3.2;
  } else {
    queueSfx(state, "battle-order");
    for (const c of state.companies) {
      if (c.side === "free" && c.hp > 0) {
        pushFx(state, "spawn", c.x, c.y, 0.6, "#3a6585");
      }
    }
    state.bannerText = "Shield Wall! Hold fast before the Great Gate!";
    state.bannerTimerSec = 3.2;
  }
  return true;
}

function getEffectiveMeleeReach(attacker: BattleCompany, defenderRadius: number): number {
  return ARCHETYPE_STATS[attacker.archetype].attackRange + defenderRadius * 0.55;
}

function applyDamageToCompany(
  state: BattleState,
  target: BattleCompany,
  rawDamage: number,
  attackerArchetype: BattleArchetype,
): void {
  if (target.hp <= 0) return;

  let multiplier = getArchetypeMultiplier(attackerArchetype, target.archetype);

  // Shield Wall active mitigates incoming damage to Free Peoples
  if (target.side === "free" && state.abilities["shield-wall"].activeRemainingSec > 0) {
    multiplier *= target.archetype === "infantry" ? 0.55 : 0.75;
  }

  const finalDmg = Math.max(1, rawDamage * multiplier);
  const prevSoldiers = target.soldiers;
  target.hp = Math.max(0, target.hp - finalDmg);
  target.hitFlashTimer = 0.16;

  const nextSoldiers =
    target.hp <= 0 ? 0 : Math.max(1, Math.ceil((target.hp / target.maxHp) * target.maxSoldiers));
  target.soldiers = nextSoldiers;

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
  const shouldTriggerByTime = state.elapsedSec >= scenario.phase2TriggerSec;
  const shouldTriggerEarly =
    state.elapsedSec >= scenario.phase2EarlyKillSec && state.stats.shadowCompaniesRouted >= 1;

  if (!shouldTriggerByTime && !shouldTriggerEarly) return;

  state.phase2Triggered = true;
  state.bannerText = scenario.phase2Banner;
  state.bannerTimerSec = 5.0;
  queueSfx(state, "rohan-horn");

  const chargeTargets: Record<string, Point> = {
    "rohirrim-theoden": { x: 470, y: 215 },
    "rohirrim-eomer": { x: 590, y: 245 },
  };

  for (const spawn of scenario.phase2Companies) {
    const company = spawnCompany(spawn, true);
    if (company.side === "free" && chargeTargets[company.id]) {
      company.order = { kind: "move", target: chargeTargets[company.id]! };
    }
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

function performCompanyAttack(
  state: BattleState,
  attacker: BattleCompany,
  target: BattleCompany,
): void {
  const stats = ARCHETYPE_STATS[attacker.archetype];
  attacker.cooldownTimer = stats.attackCooldownSec;
  attacker.facing = Math.atan2(target.y - attacker.y, target.x - attacker.x);

  // Living company strength slightly scales damage while keeping battle crisp
  const strengthFactor = 0.55 + 0.45 * (attacker.hp / attacker.maxHp);
  let damage = stats.attackDamage * strengthFactor;

  if (attacker.side === "free" && state.abilities.horn.activeRemainingSec > 0) {
    damage *= 1.35;
  }

  // Cavalry opening charge bonus after sustained gallop
  if (attacker.archetype === "cavalry" && attacker.chargeDistance >= 140) {
    damage *= 1.35;
    attacker.chargeDistance = 0;
    pushFx(state, "clash", (attacker.x + target.x) / 2, (attacker.y + target.y) / 2, 0.35, "#e4ba59");
  }

  if (stats.isRanged) {
    const dist = Math.hypot(target.x - attacker.x, target.y - attacker.y);
    state.projectiles.push({
      id: state.nextEntityId++,
      side: attacker.side,
      startX: attacker.x,
      startY: attacker.y,
      targetX: target.x + (Math.sin(attacker.id.length + state.elapsedSec * 7) * 6),
      targetY: target.y + (Math.cos(attacker.id.length + state.elapsedSec * 5) * 6),
      targetId: target.id,
      progress: 0,
      durationSec: clamp(dist / 360, 0.25, 0.65),
      damage,
      attackerArchetype: attacker.archetype,
    });
    queueSfx(state, "bow-volley", 0.42);
  } else {
    applyDamageToCompany(state, target, damage, attacker.archetype);
    pushFx(
      state,
      "clash",
      (attacker.x + target.x) / 2,
      (attacker.y + target.y) / 2,
      0.24,
      attacker.side === "free" ? "#e4ba59" : "#c43429",
    );
    queueSfx(state, "sword-clash", 0.34);
  }
}

export function stepBattleState(
  state: BattleState,
  rawDt: number,
  scenario: BattleScenario,
): BattleState {
  if (state.phase !== "playing" || state.paused) return state;

  const dt = Math.min(0.05, Math.max(0, rawDt)) * state.speed;
  if (dt <= 0) return state;

  state.elapsedSec += dt;

  // Tick abilities & banner
  for (const ability of Object.values(state.abilities)) {
    if (ability.activeRemainingSec > 0) {
      ability.activeRemainingSec = Math.max(0, ability.activeRemainingSec - dt);
    }
    if (ability.cooldownRemainingSec > 0) {
      ability.cooldownRemainingSec = Math.max(0, ability.cooldownRemainingSec - dt);
    }
  }
  if (state.bannerTimerSec > 0) {
    state.bannerTimerSec = Math.max(0, state.bannerTimerSec - dt);
    if (state.bannerTimerSec === 0) state.bannerText = null;
  }

  // Trigger Phase 2 reinforcements
  triggerPhase2IfReady(state, scenario);

  // Advance visual FX lifetimes
  for (let i = state.effects.length - 1; i >= 0; i--) {
    const fx = state.effects[i]!;
    fx.ageSec += dt;
    if (fx.ageSec >= fx.durationSec) {
      state.effects.splice(i, 1);
    }
  }

  // Advance projectiles & apply hits on arrival
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const proj = state.projectiles[i]!;
    proj.progress += dt / proj.durationSec;
    if (proj.progress >= 1) {
      const target = state.companies.find((c) => c.id === proj.targetId);
      if (target && target.hp > 0) {
        applyDamageToCompany(state, target, proj.damage, proj.attackerArchetype);
      } else {
        // Gate fallback if targeting gate
        if (proj.targetId === "__gate__" && state.gateHp > 0) {
          state.gateHp = Math.max(0, state.gateHp - proj.damage * 0.5);
          pushFx(state, "gate-hit", scenario.gate.x + 8, scenario.gate.y, 0.35, "#c43429");
          queueSfx(state, "gate-impact", 0.55);
        }
      }
      state.projectiles.splice(i, 1);
    }
  }

  // Company simulation: AI / orders, movement, boids separation, and combat
  const living = state.companies.filter((c) => c.hp > 0);
  const companyById = new Map(living.map((c) => [c.id, c]));

  for (const company of living) {
    if (company.cooldownTimer > 0) company.cooldownTimer = Math.max(0, company.cooldownTimer - dt);
    if (company.hitFlashTimer > 0) company.hitFlashTimer = Math.max(0, company.hitFlashTimer - dt);

    const stats = ARCHETYPE_STATS[company.archetype];
    let speed = stats.speed;
    if (company.side === "free") {
      if (state.abilities.horn.activeRemainingSec > 0) speed *= 1.35;
      if (state.abilities["shield-wall"].activeRemainingSec > 0) speed *= 0.75;
    }

    let moveTarget: Point | null = null;
    let attackTarget: BattleCompany | null = null;
    let attackGate = false;

    if (company.side === "free") {
      if (company.order.kind === "move") {
        const dist = Math.hypot(company.order.target.x - company.x, company.order.target.y - company.y);
        if (dist <= 7) {
          company.order = { kind: "hold" };
        } else {
          moveTarget = company.order.target;
        }
      } else if (company.order.kind === "attack") {
        const orderedEnemy = companyById.get(company.order.targetId);
        if (orderedEnemy) {
          attackTarget = orderedEnemy;
        } else {
          const fallback = findNearestEnemy(state, company, 175);
          if (fallback) {
            company.order = { kind: "attack", targetId: fallback.id };
            attackTarget = fallback;
          } else {
            company.order = { kind: "hold" };
          }
        }
      }

      if (company.order.kind === "hold") {
        if (stats.isRanged) {
          attackTarget = findNearestEnemy(state, company, stats.attackRange + 15);
        } else {
          // Melee companies hold post tightly, stepping out only if enemy is right in front
          const nearby = findNearestEnemy(state, company, 105);
          if (nearby) attackTarget = nearby;
        }
      }
    } else {
      // Shadow AI
      const nearestPlayer = findNearestEnemy(state, company, stats.aggroRange);
      const distToGate = Math.hypot(scenario.gate.x - company.x, scenario.gate.y - company.y);

      if (stats.isRanged) {
        if (nearestPlayer) {
          attackTarget = nearestPlayer;
        } else if (distToGate <= stats.attackRange + scenario.gate.radius) {
          attackGate = true;
        } else {
          moveTarget = { x: scenario.gate.x + 170, y: scenario.gate.y };
        }
      } else {
        // Melee Shadow prioritizes nearest defenders in aggroRange unless already right at the Gate
        if (nearestPlayer && distToGate > scenario.gate.radius + company.radius + 32) {
          attackTarget = nearestPlayer;
        } else if (nearestPlayer && Math.hypot(nearestPlayer.x - company.x, nearestPlayer.y - company.y) < 75) {
          attackTarget = nearestPlayer;
        } else {
          attackGate = true;
        }
      }
    }

    // Resolve movement & attacks
    if (attackTarget) {
      const dx = attackTarget.x - company.x;
      const dy = attackTarget.y - company.y;
      const dist = Math.hypot(dx, dy);
      const desiredRange = stats.isRanged
        ? stats.attackRange
        : getEffectiveMeleeReach(company, attackTarget.radius);
      const stopRange = stats.isRanged
        ? stats.attackRange * 0.92
        : (company.radius + attackTarget.radius) * 0.86;

      company.facing = Math.atan2(dy, dx);

      if (dist > stopRange) {
        const step = Math.min(dist - stopRange * 0.5, speed * dt);
        if (dist > 0.001) {
          company.x += (dx / dist) * step;
          company.y += (dy / dist) * step;
          company.chargeDistance += step;
        }
      } else {
        company.chargeDistance = 0;
      }

      if (dist <= desiredRange && company.cooldownTimer <= 0) {
        performCompanyAttack(state, company, attackTarget);
      }
    } else if (attackGate) {
      const gx = scenario.gate.x + scenario.gate.radius * 0.65;
      const gy = scenario.gate.y;
      const dx = gx - company.x;
      const dy = gy - company.y;
      const dist = Math.hypot(dx, dy);
      const reach = stats.isRanged ? stats.attackRange : stats.attackRange + scenario.gate.radius * 0.55;
      const stopDist = stats.isRanged ? stats.attackRange * 0.9 : company.radius + scenario.gate.radius * 0.6;

      company.facing = Math.atan2(dy, dx);

      if (dist > stopDist) {
        const step = Math.min(dist - stopDist * 0.5, speed * dt);
        if (dist > 0.001) {
          company.x += (dx / dist) * step;
        }
      }

      if (dist <= reach && company.cooldownTimer <= 0 && state.gateHp > 0) {
        company.cooldownTimer = stats.attackCooldownSec;
        const gateMult = company.archetype === "troll" ? 1.4 : 1;
        const strengthFactor = 0.55 + 0.45 * (company.hp / company.maxHp);
        const dmg = stats.attackDamage * strengthFactor * gateMult;
        if (stats.isRanged) {
          state.projectiles.push({
            id: state.nextEntityId++,
            side: company.side,
            startX: company.x,
            startY: company.y,
            targetX: scenario.gate.x + 6,
            targetY: scenario.gate.y,
            targetId: "__gate__",
            progress: 0,
            durationSec: clamp(dist / 360, 0.25, 0.65),
            damage: dmg,
            attackerArchetype: company.archetype,
          });
          queueSfx(state, "bow-volley", 0.42);
        } else {
          state.gateHp = Math.max(0, state.gateHp - dmg);
          pushFx(state, "gate-hit", scenario.gate.x + 8, scenario.gate.y, 0.35, "#c43429");
          queueSfx(state, "gate-impact", 0.55);
        }
      }
    } else if (moveTarget) {
      const dx = moveTarget.x - company.x;
      const dy = moveTarget.y - company.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.001) {
        company.facing = Math.atan2(dy, dx);
        const step = Math.min(dist, speed * dt);
        company.x += (dx / dist) * step;
        company.y += (dy / dist) * step;
        company.chargeDistance += step;
      }
    } else {
      company.chargeDistance = 0;
      const nearest = findNearestEnemy(state, company, 400);
      if (nearest) {
        company.facing = Math.atan2(nearest.y - company.y, nearest.x - company.x);
      }
    }
  }

  // Soft boids separation so squads don't collapse onto the same pixel
  for (let i = 0; i < living.length; i++) {
    for (let j = i + 1; j < living.length; j++) {
      const a = living[i]!;
      const b = living[j]!;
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

  // Clamp every company inside playable terrain bounds
  for (const company of living) {
    const clamped = clampToBounds({ x: company.x, y: company.y }, scenario.bounds, 4);
    company.x = clamped.x;
    company.y = clamped.y;
  }

  // Check victory / defeat end conditions
  const freeAlive = state.companies.some((c) => c.side === "free" && c.hp > 0);
  const shadowAlive = state.companies.some((c) => c.side === "shadow" && c.hp > 0);

  if (state.gateHp <= 0 || !freeAlive) {
    state.phase = "defeat";
    state.paused = false;
    state.bannerText = null;
    queueSfx(state, "ending-shadow");
  } else if (state.phase2Triggered && !shadowAlive) {
    state.phase = "victory";
    state.paused = false;
    state.bannerText = null;
    queueSfx(state, "ending-victory");
  }

  return state;
}

export function drainPendingSfx(state: BattleState): SoundEffectKind[] {
  if (state.pendingSfx.length === 0) return [];
  const items = state.pendingSfx.slice();
  state.pendingSfx.length = 0;
  return items;
}

export function extractBattleHud(state: BattleState): BattleHudSnapshot {
  const freeCompanies = state.companies.filter((c) => c.side === "free");
  const shadowCompanies = state.companies.filter((c) => c.side === "shadow");

  return {
    phase: state.phase,
    paused: state.paused,
    speed: state.speed,
    elapsedSec: state.elapsedSec,
    gateHp: Math.round(state.gateHp),
    gateMaxHp: state.gateMaxHp,
    phase2Triggered: state.phase2Triggered,
    bannerText: state.bannerText,
    freeAliveCount: freeCompanies.filter((c) => c.hp > 0).length,
    freeTotalCount: freeCompanies.length,
    shadowAliveCount: shadowCompanies.filter((c) => c.hp > 0).length,
    shadowTotalCount: shadowCompanies.length,
    selectedCount: freeCompanies.filter((c) => c.hp > 0 && c.selected).length,
    playerCompanies: freeCompanies.map((c) => ({
      id: c.id,
      name: c.name,
      shortName: c.shortName,
      faction: c.faction,
      archetype: c.archetype,
      hp: Math.round(c.hp),
      maxHp: c.maxHp,
      soldiers: c.soldiers,
      maxSoldiers: c.maxSoldiers,
      selected: c.selected,
      alive: c.hp > 0,
    })),
    abilities: (Object.values(state.abilities) as BattleState["abilities"][BattleAbilityId][]).map(
      (a) => ({
        id: a.id,
        label: a.label,
        hotkey: a.hotkey,
        description: a.description,
        activeRemainingSec: a.activeRemainingSec,
        cooldownRemainingSec: a.cooldownRemainingSec,
        durationSec: a.durationSec,
        cooldownSec: a.cooldownSec,
        ready: a.cooldownRemainingSec <= 0,
      }),
    ),
    stats: { ...state.stats },
  };
}
