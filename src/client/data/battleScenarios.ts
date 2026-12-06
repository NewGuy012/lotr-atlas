import type { BattleAbilityId, BattleAbilityState, BattleArchetype, BattleScenario } from "./types.ts";

export const BATTLE_WORLD_WIDTH = 960;
export const BATTLE_WORLD_HEIGHT = 560;

export interface ArchetypeStatBlock {
  label: string;
  maxHp: number;
  speed: number;
  attackDamage: number;
  attackRange: number;
  aggroRange: number;
  attackCooldownSec: number;
  radius: number;
  isRanged: boolean;
  defaultSoldiers: number;
}

export const ARCHETYPE_STATS: Record<BattleArchetype, ArchetypeStatBlock> = {
  infantry: {
    label: "Infantry",
    maxHp: 220,
    speed: 62,
    attackDamage: 24,
    attackRange: 44,
    aggroRange: 250,
    attackCooldownSec: 1.15,
    radius: 23,
    isRanged: false,
    defaultSoldiers: 10,
  },
  archers: {
    label: "Archers",
    maxHp: 135,
    speed: 58,
    attackDamage: 18,
    attackRange: 220,
    aggroRange: 250,
    attackCooldownSec: 1.55,
    radius: 20,
    isRanged: true,
    defaultSoldiers: 8,
  },
  cavalry: {
    label: "Cavalry",
    maxHp: 205,
    speed: 112,
    attackDamage: 28,
    attackRange: 46,
    aggroRange: 300,
    attackCooldownSec: 1.05,
    radius: 24,
    isRanged: false,
    defaultSoldiers: 7,
  },
  troll: {
    label: "Olog-hai Troll",
    maxHp: 390,
    speed: 44,
    attackDamage: 38,
    attackRange: 48,
    aggroRange: 290,
    attackCooldownSec: 1.65,
    radius: 26,
    isRanged: false,
    defaultSoldiers: 2,
  },
};

/**
 * Rock-paper-scissors combat counter matrix:
 * - Cavalry shreds Archers (plus initial charge bonus in simulation)
 * - Infantry braces against Cavalry
 * - Archers focus down Heavy Trolls
 * - Heavy Trolls crush Infantry lines
 */
const ARCHETYPE_COUNTER_TABLE: Record<BattleArchetype, Partial<Record<BattleArchetype, number>>> = {
  cavalry: { archers: 1.55 },
  infantry: { cavalry: 1.35 },
  archers: { troll: 1.45 },
  troll: { infantry: 1.4 },
};

export function getArchetypeMultiplier(
  attacker: BattleArchetype,
  defender: BattleArchetype,
): number {
  return ARCHETYPE_COUNTER_TABLE[attacker]?.[defender] ?? 1;
}

export function createInitialAbilities(): Record<BattleAbilityId, BattleAbilityState> {
  return {
    horn: {
      id: "horn",
      label: "Horn of the Mark",
      hotkey: "1",
      description: "+35% speed & attack damage for all Free Peoples companies for 6s.",
      durationSec: 6,
      cooldownSec: 20,
      activeRemainingSec: 0,
      cooldownRemainingSec: 0,
    },
    "shield-wall": {
      id: "shield-wall",
      label: "Shield Wall",
      hotkey: "2",
      description: "Braces Free Peoples lines (-45% dmg on Infantry, -25% on others) for 6s.",
      durationSec: 6,
      cooldownSec: 18,
      activeRemainingSec: 0,
      cooldownRemainingSec: 0,
    },
  };
}

export const PELENNOR_SCENARIO: BattleScenario = {
  id: "battle-pelennor",
  battleId: "battle-pelennor",
  title: "Battle of the Pelennor Fields",
  dateLabel: "March 15, T.A. 3019",
  theater: "Before the Great Gate of Minas Tirith",
  briefing:
    "The Dawnless Day lies heavy over the Pelennor. Hold the Great Gate of Minas Tirith with the Tower Guard and Citadel Archers against the Morgul vanguard until the Horns of Rohan sound from the north.",
  victoryTitle: "Dawn Breaks Over the Pelennor",
  victoryEpilogue:
    "Théoden's riders and Gondor's shield-wall shattered the hosts of Mordor upon the green fields. Though hard-bought, the White City stands unbroken.",
  defeatTitle: "The Great Gate Falls",
  defeatEpilogue:
    "The legions of Minas Morgul breached the shattered gate and swept across the lower circle. Rally your companies and hold the Pelennor anew.",
  bounds: {
    minX: 108,
    maxX: 882,
    minY: 34,
    maxY: 526,
  },
  gate: {
    label: "Great Gate",
    x: 86,
    y: 280,
    radius: 30,
    maxHp: 300,
  },
  phase2TriggerSec: 22,
  phase2EarlyKillSec: 12,
  phase2Banner: "Horns of Rohan! Éoreds ride from the north as Mordor's Troll reserve crosses the Anduin!",
  startingCompanies: [
    {
      id: "gondor-guard-1",
      name: "Gondor Guard I",
      shortName: "Guard I",
      side: "free",
      faction: "gondor",
      archetype: "infantry",
      x: 230,
      y: 205,
      facing: 0,
    },
    {
      id: "gondor-guard-2",
      name: "Gondor Guard II",
      shortName: "Guard II",
      side: "free",
      faction: "gondor",
      archetype: "infantry",
      x: 230,
      y: 355,
      facing: 0,
    },
    {
      id: "citadel-archers",
      name: "Citadel Archers",
      shortName: "Archers",
      side: "free",
      faction: "gondor",
      archetype: "archers",
      x: 158,
      y: 280,
      facing: 0,
    },
    {
      id: "morgul-orcs-1",
      name: "Morgul Orcs I",
      shortName: "Orcs I",
      side: "shadow",
      faction: "shadow",
      archetype: "infantry",
      x: 645,
      y: 195,
      facing: Math.PI,
      hpScale: 0.92,
    },
    {
      id: "morgul-orcs-2",
      name: "Morgul Orcs II",
      shortName: "Orcs II",
      side: "shadow",
      faction: "shadow",
      archetype: "infantry",
      x: 655,
      y: 365,
      facing: Math.PI,
      hpScale: 0.92,
    },
    {
      id: "morgul-archers",
      name: "Morgul Archers",
      shortName: "Orc Bows",
      side: "shadow",
      faction: "shadow",
      archetype: "archers",
      x: 745,
      y: 280,
      facing: Math.PI,
      hpScale: 0.95,
    },
  ],
  phase2Companies: [
    {
      id: "rohirrim-theoden",
      name: "Éored of Théoden",
      shortName: "Théoden",
      side: "free",
      faction: "rohan",
      archetype: "cavalry",
      x: 345,
      y: 48,
      facing: Math.PI / 2.6,
    },
    {
      id: "rohirrim-eomer",
      name: "Riders of Éomer",
      shortName: "Éomer",
      side: "free",
      faction: "rohan",
      archetype: "cavalry",
      x: 470,
      y: 48,
      facing: Math.PI / 2.2,
    },
    {
      id: "olog-hai-troll",
      name: "Olog-hai Siege Troll",
      shortName: "Troll",
      side: "shadow",
      faction: "shadow",
      archetype: "troll",
      x: 845,
      y: 278,
      facing: Math.PI,
      hpScale: 0.95,
    },
    {
      id: "morgul-orcs-3",
      name: "Morgul Reserve",
      shortName: "Orc Res.",
      side: "shadow",
      faction: "shadow",
      archetype: "infantry",
      x: 848,
      y: 175,
      facing: Math.PI,
      hpScale: 0.85,
    },
    {
      id: "haradrim-bowmen",
      name: "Haradrim Bowmen",
      shortName: "Harad Bows",
      side: "shadow",
      faction: "shadow",
      archetype: "archers",
      x: 848,
      y: 392,
      facing: Math.PI,
      hpScale: 0.9,
    },
  ],
  landmarks: {
    wallArc: [
      { x: 34, y: 20 },
      { x: 66, y: 112 },
      { x: 86, y: 242 },
      { x: 86, y: 318 },
      { x: 66, y: 448 },
      { x: 34, y: 540 },
    ],
    causeway: [
      { x: 86, y: 280 },
      { x: 265, y: 280 },
      { x: 465, y: 274 },
      { x: 690, y: 282 },
      { x: 896, y: 280 },
    ],
    rammasArc: [
      { x: 540, y: 36 },
      { x: 585, y: 155 },
      { x: 602, y: 278 },
      { x: 584, y: 405 },
      { x: 542, y: 525 },
    ],
    anduinShore: [
      { x: 912, y: 0 },
      { x: 894, y: 120 },
      { x: 904, y: 248 },
      { x: 892, y: 380 },
      { x: 916, y: 560 },
    ],
    osgiliathFord: { x: 898, y: 280 },
    hillContoures: [
      [
        { x: 280, y: 88 },
        { x: 340, y: 72 },
        { x: 410, y: 84 },
        { x: 458, y: 108 },
      ],
      [
        { x: 315, y: 468 },
        { x: 382, y: 446 },
        { x: 448, y: 454 },
        { x: 492, y: 478 },
      ],
      [
        { x: 685, y: 112 },
        { x: 742, y: 96 },
        { x: 798, y: 118 },
      ],
    ],
  },
};

export const BATTLE_SCENARIOS: BattleScenario[] = [PELENNOR_SCENARIO];

export const BATTLE_SCENARIO_BY_ID = new Map<string, BattleScenario>(
  BATTLE_SCENARIOS.map((scenario) => [scenario.battleId, scenario]),
);

export function hasBattleScenario(battleId: string): boolean {
  return BATTLE_SCENARIO_BY_ID.has(battleId);
}
