import {
  BATTLE_WORLD_HEIGHT,
  BATTLE_WORLD_WIDTH,
} from "../data/battleScenarios.ts";
import type {
  BattleBarrier,
  BattleCompany,
  BattleScenario,
  BattleState,
  BattleTerrainZone,
  Point,
} from "../data/types.ts";

interface TerrainCombatModifiers {
  speedMult: number;
  attackMult: number;
  rangedDamageTakenMult: number;
  meleeDamageTakenMult: number;
  rangeBonus: number;
  inFirelight: boolean;
  inCover: boolean;
  inHighGround: boolean;
  inMire: boolean;
  inRampart: boolean;
  rampartMeleeProtected: boolean;
}

export function isBarrierOpen(
  barrier: BattleBarrier,
  activeBreaches: readonly string[],
  collapsedBridges: readonly string[] = [],
): boolean {
  if (barrier.collapseId) {
    return !collapsedBridges.includes(barrier.collapseId);
  }
  return Boolean(barrier.breachId && activeBreaches.includes(barrier.breachId));
}

function canCompanyTraverseBarrier(
  company: Pick<BattleCompany, "traits">,
  barrier: BattleBarrier,
  activeBreaches: readonly string[],
  collapsedBridges: readonly string[] = [],
): boolean {
  if (isBarrierOpen(barrier, activeBreaches, collapsedBridges)) return true;
  if (company.traits.includes("flying")) return true;
  if (company.traits.includes("raft") && barrier.kind === "river") return true;
  return false;
}

export function isZoneActive(
  zone: BattleTerrainZone,
  state: BattleState,
): boolean {
  if (zone.linkedStructureId) {
    const struct = state.structures.find(
      (s) => s.id === zone.linkedStructureId,
    );
    if (struct && struct.destroyed) return false;
  }
  return true;
}

export function pointInZone(pt: Point, zone: BattleTerrainZone): boolean {
  const dx = pt.x - zone.x;
  const dy = pt.y - zone.y;
  const rx = Math.max(1, zone.rx);
  const ry = Math.max(1, zone.ry);
  return (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1;
}

export function getTerrainModifiersAt(
  company: Pick<BattleCompany, "x" | "y" | "side" | "traits">,
  state: BattleState,
  scenario: BattleScenario,
): TerrainCombatModifiers {
  const isFlying = company.traits.includes("flying");
  const isRaft = company.traits.includes("raft");
  const mods: TerrainCombatModifiers = {
    speedMult: 1,
    attackMult: 1,
    rangedDamageTakenMult: 1,
    meleeDamageTakenMult: 1,
    rangeBonus: 0,
    inFirelight: false,
    inCover: false,
    inHighGround: false,
    inMire: false,
    inRampart: false,
    rampartMeleeProtected: false,
  };

  for (const zone of scenario.terrain.zones ?? []) {
    if (!isZoneActive(zone, state)) continue;
    if (!pointInZone(company, zone)) continue;

    if (zone.kind === "high-ground") {
      mods.inHighGround = true;
      mods.attackMult *= 1.15;
      mods.rangedDamageTakenMult *= 0.88;
      mods.rangeBonus += 28;
    } else if (zone.kind === "rampart") {
      mods.inRampart = true;
      mods.attackMult *= 1.12;
      mods.rangedDamageTakenMult *= 0.62;
      mods.rangeBonus += 60;
      const unlocked = Boolean(
        zone.breachUnlockIds?.some((id) => state.activeBreaches.includes(id)),
      );
      if (!unlocked) mods.rampartMeleeProtected = true;
    } else if (zone.kind === "cover" && !isFlying) {
      mods.inCover = true;
      mods.speedMult *= 0.9;
      mods.rangedDamageTakenMult *= 0.7;
    } else if (zone.kind === "mire" && !isFlying && !isRaft) {
      mods.inMire = true;
      mods.speedMult *= 0.66;
      mods.meleeDamageTakenMult *= 1.15;
    } else if (zone.kind === "firelight") {
      mods.inFirelight = true;
      if (company.side === "free") {
        mods.attackMult *= 1.12;
        mods.meleeDamageTakenMult *= 0.85;
      } else {
        mods.meleeDamageTakenMult *= 1.28;
        mods.rangedDamageTakenMult *= 1.22;
      }
    } else if (zone.kind === "hazard" && !isFlying) {
      if (
        !zone.affectsSide ||
        zone.affectsSide === "both" ||
        zone.affectsSide === company.side
      ) {
        mods.speedMult *= 0.88;
      }
    }
  }

  return mods;
}

function clipSegmentEdge(
  p: number,
  q: number,
  state: { t0: number; t1: number },
): boolean {
  if (Math.abs(p) < 1e-8) return q >= 0;
  const r = q / p;
  if (p < 0) {
    if (r > state.t1) return false;
    if (r > state.t0) state.t0 = r;
  } else {
    if (r < state.t0) return false;
    if (r < state.t1) state.t1 = r;
  }
  return true;
}

function segmentIntersectsRect(
  a: Point,
  b: Point,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  pad = 0,
): boolean {
  const minX = rx - pad;
  const maxX = rx + rw + pad;
  const minY = ry - pad;
  const maxY = ry + rh + pad;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const clip = { t0: 0, t1: 1 };
  return (
    clipSegmentEdge(-dx, a.x - minX, clip) &&
    clipSegmentEdge(dx, maxX - a.x, clip) &&
    clipSegmentEdge(-dy, a.y - minY, clip) &&
    clipSegmentEdge(dy, maxY - a.y, clip)
  );
}

export function isRampartMeleeProtected(
  attacker: Pick<BattleCompany, "x" | "y" | "side" | "traits">,
  defender: Pick<BattleCompany, "x" | "y" | "side" | "traits">,
  state: BattleState,
  scenario: BattleScenario,
): boolean {
  if (
    attacker.traits.includes("flying") ||
    attacker.traits.includes("ladder") ||
    attacker.traits.includes("sapper")
  ) {
    return false;
  }
  const defMods = getTerrainModifiersAt(defender, state, scenario);
  if (!defMods.rampartMeleeProtected) return false;
  return !getTerrainModifiersAt(attacker, state, scenario).inRampart;
}

function getCrossingExitPoint(
  barrier: BattleBarrier,
  crossing: Point,
  to: Point,
): Point {
  const clearPad = 24;
  if (barrier.h >= barrier.w) {
    const midX = barrier.x + barrier.w * 0.5;
    return {
      x: to.x < midX ? barrier.x - clearPad : barrier.x + barrier.w + clearPad,
      y: crossing.y,
    };
  }
  const midY = barrier.y + barrier.h * 0.5;
  return {
    x: crossing.x,
    y: to.y < midY ? barrier.y - clearPad : barrier.y + barrier.h + clearPad,
  };
}

function isInsideCrossingCorridor(
  from: Point,
  barrier: BattleBarrier,
  crossing: Point,
): boolean {
  const clearPad = 24;
  if (barrier.h >= barrier.w) {
    return (
      Math.abs(from.y - crossing.y) <= 36 &&
      from.x >= barrier.x - clearPad &&
      from.x <= barrier.x + barrier.w + clearPad
    );
  }
  return (
    Math.abs(from.x - crossing.x) <= 36 &&
    from.y >= barrier.y - clearPad &&
    from.y <= barrier.y + barrier.h + clearPad
  );
}

/**
 * Routes ground units cleanly through bridge/ford/gate crossings when a straight
 * line to `to` intersects an active impassable terrain barrier.
 */
export function resolveWaypointAroundBarriers(
  from: Point,
  to: Point,
  company: Pick<BattleCompany, "traits">,
  barriers: readonly BattleBarrier[] | undefined,
  activeBreaches: readonly string[],
  collapsedBridges: readonly string[] = [],
): Point {
  if (!barriers || barriers.length === 0) return to;

  const blocking = barriers.filter(
    (b) =>
      !canCompanyTraverseBarrier(
        company,
        b,
        activeBreaches,
        collapsedBridges,
      ) && segmentIntersectsRect(from, to, b.x, b.y, b.w, b.h, 6),
  );
  if (blocking.length === 0) return to;

  // Gather open crossings from the blocking barriers and any breached gaps nearby
  // Skip crossings that sit inside a collapsed bridge span (e.g. Osgiliath East Span).
  const isInsideCollapsedSpan = (pt: Point): boolean =>
    barriers.some(
      (b) =>
        b.collapseId &&
        collapsedBridges.includes(b.collapseId) &&
        pt.x >= b.x - 2 &&
        pt.x <= b.x + b.w + 2 &&
        pt.y >= b.y - 2 &&
        pt.y <= b.y + b.h + 2,
    );
  const candidates: Point[] = [];
  for (const b of blocking) {
    for (const c of b.crossings) {
      if (!isInsideCollapsedSpan(c)) candidates.push(c);
    }
  }
  for (const b of barriers) {
    if (!b.collapseId && isBarrierOpen(b, activeBreaches, collapsedBridges)) {
      candidates.push({ x: b.x + b.w * 0.5, y: b.y + b.h * 0.5 });
    }
  }
  if (candidates.length === 0) return from;

  let best: Point | null = null;
  let bestScore = Infinity;

  for (const cand of candidates) {
    const blockedFirstLeg = barriers.some(
      (b) =>
        !canCompanyTraverseBarrier(
          company,
          b,
          activeBreaches,
          collapsedBridges,
        ) && segmentIntersectsRect(from, cand, b.x, b.y, b.w, b.h, 2),
    );
    if (blockedFirstLeg) continue;
    const score =
      Math.hypot(cand.x - from.x, cand.y - from.y) +
      Math.hypot(to.x - cand.x, to.y - cand.y);
    if (score < bestScore) {
      bestScore = score;
      best = cand;
    }
  }

  const hostBarrier = best
    ? blocking.find((b) =>
        b.crossings.some((c) => c.x === best.x && c.y === best.y),
      )
    : undefined;

  if (best && Math.hypot(best.x - from.x, best.y - from.y) > 12) {
    return hostBarrier && isInsideCrossingCorridor(from, hostBarrier, best)
      ? getCrossingExitPoint(hostBarrier, best, to)
      : best;
  }

  // Fallback: steer out the crossing corridor toward `to` (or pick another crossing > 12px away).
  if (best && hostBarrier) {
    return getCrossingExitPoint(hostBarrier, best, to);
  }
  let fallbackBest: Point | null = null;
  let fallbackScore = Infinity;
  for (const cand of candidates) {
    const distFrom = Math.hypot(cand.x - from.x, cand.y - from.y);
    if (distFrom <= 12) continue;
    const blockedFirstLeg = barriers.some(
      (b) =>
        !canCompanyTraverseBarrier(
          company,
          b,
          activeBreaches,
          collapsedBridges,
        ) && segmentIntersectsRect(from, cand, b.x, b.y, b.w, b.h, 2),
    );
    if (blockedFirstLeg) continue;
    const score = distFrom + Math.hypot(to.x - cand.x, to.y - cand.y);
    if (score < fallbackScore) {
      fallbackScore = score;
      fallbackBest = cand;
    }
  }
  return fallbackBest ?? from;
}

/** Keeps ground companies strictly outside solid chasms, deep rivers, cliffs, and unbroken walls. */
export function pushOutOfBarriers(
  pt: Point,
  radius: number,
  company: Pick<BattleCompany, "traits">,
  barriers: readonly BattleBarrier[] | undefined,
  activeBreaches: readonly string[],
  collapsedBridges: readonly string[] = [],
  bounds?: { minX: number; maxX: number; minY: number; maxY: number },
): Point {
  if (!barriers || barriers.length === 0) return pt;
  const activeSolid = barriers.filter(
    (b) =>
      !canCompanyTraverseBarrier(company, b, activeBreaches, collapsedBridges),
  );
  if (activeSolid.length === 0) return pt;

  let x = pt.x;
  let y = pt.y;
  const pad = radius * 0.55;
  const minBoundX = bounds ? bounds.minX + 4 : 4;
  const maxBoundX = bounds ? bounds.maxX - 4 : BATTLE_WORLD_WIDTH - 4;
  const minBoundY = bounds ? bounds.minY + 4 : 4;
  const maxBoundY = bounds ? bounds.maxY - 4 : BATTLE_WORLD_HEIGHT - 4;

  const isInsideOther = (
    cx: number,
    cy: number,
    skip: BattleBarrier,
  ): boolean =>
    activeSolid.some(
      (other) =>
        other !== skip &&
        cx > other.x - pad &&
        cx < other.x + other.w + pad &&
        cy > other.y - pad &&
        cy < other.y + other.h + pad,
    );

  const inBounds = (cx: number, cy: number): boolean =>
    cx >= minBoundX && cx <= maxBoundX && cy >= minBoundY && cy <= maxBoundY;

  for (let pass = 0; pass < 4; pass++) {
    let moved = false;
    for (const b of activeSolid) {
      const minX = b.x - pad;
      const maxX = b.x + b.w + pad;
      const minY = b.y - pad;
      const maxY = b.y + b.h + pad;

      if (x > minX && x < maxX && y > minY && y < maxY) {
        const candidates = [
          { x: minX, y, dist: x - minX },
          { x: maxX, y, dist: maxX - x },
          { x, y: minY, dist: y - minY },
          { x, y: maxY, dist: maxY - y },
        ].sort((a, c) => a.dist - c.dist);
        const best =
          candidates.find(
            (c) => inBounds(c.x, c.y) && !isInsideOther(c.x, c.y, b),
          ) ??
          candidates.find((c) => !isInsideOther(c.x, c.y, b)) ??
          candidates.find((c) => inBounds(c.x, c.y)) ??
          candidates[0]!;
        x = best.x;
        y = best.y;
        moved = true;
      }
    }
    if (!moved) break;
  }

  return { x, y };
}

function normalizeAngleDelta(a: number, b: number): number {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

/** Computes directional flanking bonus relative to the defender's facing direction. */
export function computeFlankBonus(
  attackerPos: Point,
  defender: Pick<BattleCompany, "x" | "y" | "facing" | "traits">,
  isRanged: boolean,
): { mult: number; label: "REAR FLANK!" | "FLANK!" | null } {
  if (defender.traits.includes("siege-engine")) {
    return { mult: 1, label: null };
  }
  const dist = Math.hypot(
    attackerPos.x - defender.x,
    attackerPos.y - defender.y,
  );
  if (dist < 4) return { mult: 1, label: null };

  const attackAngle = Math.atan2(
    attackerPos.y - defender.y,
    attackerPos.x - defender.x,
  );
  const delta = normalizeAngleDelta(attackAngle, defender.facing);

  if (delta >= 2.25) {
    return { mult: isRanged ? 1.22 : 1.42, label: "REAR FLANK!" };
  }
  if (delta >= 1.32) {
    return { mult: isRanged ? 1.12 : 1.24, label: "FLANK!" };
  }
  return { mult: 1, label: null };
}
