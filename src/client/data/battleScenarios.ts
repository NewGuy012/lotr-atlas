import type {
  BattleAbilityId,
  BattleAbilityState,
  BattleArchetype,
  BattlePowerId,
  BattlePowerState,
  BattleScenario,
  BattleSide,
} from "./types.ts";

export const BATTLE_WORLD_WIDTH = 960;
export const BATTLE_WORLD_HEIGHT = 560;

interface ArchetypeStatBlock {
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
  heavy: {
    label: "Heavy Shock",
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

const ARCHETYPE_COUNTER_TABLE: Record<BattleArchetype, Partial<Record<BattleArchetype, number>>> = {
  cavalry: { archers: 1.55 },
  infantry: { cavalry: 1.35 },
  archers: { heavy: 1.45 },
  heavy: { infantry: 1.4 },
};

export function getArchetypeMultiplier(
  attacker: BattleArchetype,
  defender: BattleArchetype,
): number {
  const row = Object.hasOwn(ARCHETYPE_COUNTER_TABLE, attacker)
    ? ARCHETYPE_COUNTER_TABLE[attacker]
    : undefined;
  return row && Object.hasOwn(row, defender) ? (row[defender] ?? 1) : 1;
}

const DEFAULT_ABILITIES: Record<
  BattleAbilityId,
  Omit<BattleAbilityState, "activeRemainingSec" | "cooldownRemainingSec">
> = {
  horn: {
    id: "horn",
    label: "Horn of the Mark",
    hotkey: "1",
    effectKind: "surge",
    effectSummary: "Allies: +35% Speed & Attack · 6s",
    description: "+35% speed & attack damage for all Free Peoples companies for 6s.",
    banner: "Horn of the Mark! Free Peoples surge forward!",
    durationSec: 6,
    cooldownSec: 20,
  },
  "shield-wall": {
    id: "shield-wall",
    label: "Shield Wall",
    hotkey: "2",
    effectKind: "fortify",
    effectSummary: "-45% Infantry, -25% Ally Dmg · -25% Spd · 6s",
    description:
      "Braces Free Peoples lines (-45% dmg taken on Infantry, -25% on others, -25% speed) for 6s.",
    banner: "Shield Wall! Stand fast and hold the line!",
    durationSec: 6,
    cooldownSec: 18,
  },
};

const DEFAULT_SHADOW_ABILITIES: Record<
  BattleAbilityId,
  Omit<BattleAbilityState, "activeRemainingSec" | "cooldownRemainingSec">
> = {
  horn: {
    id: "horn",
    label: "Dark War-Drums",
    hotkey: "1",
    effectKind: "frenzy",
    effectSummary: "Allies: +45% Atk & +20% Spd · +15% Dmg Taken · 6s",
    description: "Frenzies Shadow legions (+45% attack, +20% speed, +15% dmg taken) for 6s.",
    banner: "Drums in the deep! Shadow legions surge in frenzy!",
    durationSec: 6,
    cooldownSec: 20,
  },
  "shield-wall": {
    id: "shield-wall",
    label: "Iron Phalanx",
    hotkey: "2",
    effectKind: "fortify",
    effectSummary: "-45% Infantry, -25% Ally Dmg · -25% Spd · 6s",
    description:
      "Braces Shadow lines (-45% dmg taken on Infantry, -25% on others, -25% speed) for 6s.",
    banner: "Iron Phalanx! Lock shields and press the line!",
    durationSec: 6,
    cooldownSec: 18,
  },
};

function applySideOverrides<K extends string, D extends object, E extends object>(
  keys: readonly [K, K],
  defaults: Record<K, D>,
  overrides: Partial<Record<K, Partial<D>>> | undefined,
  extra: E,
): Record<K, D & E> {
  return {
    [keys[0]]: { ...defaults[keys[0]], ...overrides?.[keys[0]], ...extra },
    [keys[1]]: { ...defaults[keys[1]], ...overrides?.[keys[1]], ...extra },
  } as Record<K, D & E>;
}

export function createInitialAbilities(
  scenario?: BattleScenario,
  playerSide: BattleSide = "free",
): Record<BattleAbilityId, BattleAbilityState> {
  return applySideOverrides(
    ["horn", "shield-wall"],
    playerSide === "shadow" ? DEFAULT_SHADOW_ABILITIES : DEFAULT_ABILITIES,
    playerSide === "shadow" ? scenario?.shadowAbilityOverrides : scenario?.abilityOverrides,
    { activeRemainingSec: 0, cooldownRemainingSec: 0 },
  );
}

const DEFAULT_POWERS: Record<
  BattlePowerId,
  Omit<BattlePowerState, "cooldownRemainingSec">
> = {
  "heal-ring": {
    id: "heal-ring",
    label: "Heal Ring",
    hotkey: "3",
    effectKind: "heal-ring",
    effectSummary: "Target Area: Heal +42% HP & Rally Fallen",
    description: "Restores +42% max HP and rallies fallen soldiers within the targeted circle.",
    banner: "Elven Light! The wounded are restored and stand fast!",
    radius: 95,
    damage: 0,
    cooldownSec: 26,
  },
  "arrow-volley": {
    id: "arrow-volley",
    label: "Arrow Volley",
    hotkey: "4",
    effectKind: "arrow-volley",
    effectSummary: "Target Area: 72 Damage to Enemies",
    description: "Unleashes a focused hail of arrows across the targeted enemy ground.",
    banner: "Volley loose! Shadows scatter beneath a rain of shafts!",
    radius: 88,
    damage: 72,
    cooldownSec: 30,
  },
};

const DEFAULT_SHADOW_POWERS: Record<
  BattlePowerId,
  Omit<BattlePowerState, "cooldownRemainingSec">
> = {
  "heal-ring": {
    id: "heal-ring",
    label: "Dark Rally",
    hotkey: "3",
    effectKind: "dark-rally",
    effectSummary: "Target Area: Rally +34% HP & +25% Speed",
    description:
      "Drives Shadow companies forward, restoring +34% HP and granting a 4s speed surge.",
    banner: "Fear drives the host! Broken ranks surge back into battle!",
    radius: 95,
    damage: 0,
    cooldownSec: 26,
  },
  "arrow-volley": {
    id: "arrow-volley",
    label: "Black Volley",
    hotkey: "4",
    effectKind: "arrow-volley",
    effectSummary: "Target Area: 72 Damage to Free Peoples",
    description: "Unleashes a dark storm of poisoned shafts across the targeted enemy ground.",
    banner: "Black Volley! Dark-fletched shafts rain upon the Free Peoples!",
    radius: 88,
    damage: 72,
    cooldownSec: 30,
  },
};

export function createInitialPowers(
  scenario?: BattleScenario,
  playerSide: BattleSide = "free",
): Record<BattlePowerId, BattlePowerState> {
  return applySideOverrides(
    ["heal-ring", "arrow-volley"],
    playerSide === "shadow" ? DEFAULT_SHADOW_POWERS : DEFAULT_POWERS,
    playerSide === "shadow" ? scenario?.shadowPowerOverrides : scenario?.powerOverrides,
    { cooldownRemainingSec: 0 },
  );
}

export const BATTLE_SCENARIOS: BattleScenario[] = [
  {
    id: "battle-gwathlo",
    title: "Battle of the Gwathló",
    dateLabel: "S.A. 1700",
    theater: "Lond Daer Estuary & Tharbad Crossing",
    briefing:
      "Disembark Admiral Ciryatur's Númenórean marines and steel-bowmen from the Greyflood quays at Lond Daer, crush Sauron's retreating Eriador host, and seize the Tharbad Bridge as High King Gil-galad strikes from the north.",
    shadowBriefing:
      "Command Sauron's retreating Eriador host before the Tharbad Crossing. Break Ciryatur's disembarking Númenórean vanguard and shatter the bridgehead before Gil-galad's Elven relief traps you in a pincer.",
    victoryTitle: "Sauron Driven From Eriador",
    victoryEpilogue:
      "Caught between Ciryatur's Númenórean legions and Gil-galad's High Elves, Sauron's army was annihilated on the Gwathló; the Dark Lord fled back to Mordor with barely a bodyguard, securing Eriador's peace for a millennium.",
    defeatTitle: "Thrown Back to the Quays",
    defeatEpilogue:
      "Sauron's Orcs and hillmen held the Tharbad road long enough to slip past the Greyflood. Reform Ciryatur's phalanx beside the river quays and loose steel-bow volleys on the Warg flank.",
    shadowVictoryTitle: "The Gwathló Crossings Held",
    shadowVictoryEpilogue:
      "Sauron's Eriador army broke Ciryatur's landing force at Lond Daer and held Tharbad intact, keeping the northern realms beneath Barad-dûr's shadow.",
    shadowDefeatTitle: "Broken on the Greyflood",
    shadowDefeatEpilogue:
      "Númenor's steel bows and Gil-galad's Elven spears closed the pincer around Tharbad. Screen the crossing with Dunland hillmen and strike Ciryatur's flank early.",
    bounds: { minX: 48, maxX: 842, minY: 34, maxY: 526 },
    objective: { mode: "assault", label: "Tharbad Bridge", x: 866, y: 280, radius: 34, maxHp: 300 },
    phase2TriggerSec: 20,
    phase2EarlyKillSec: 11,
    phase2Banner:
      "High King Gil-galad's Lindon host closes from the north as Sauron rallies his guard!",
    setPiece: "gwathlo-pincer",
    twistSummary:
      "Marsh mudbanks slow the flanks while Steel-Bows pierce armor; Gil-galad's northern pincer strikes Sauron's rear with amplified flank damage.",
    shadowTwistSummary:
      "Anchor Tharbad Bridge behind the river mudbanks and smash Ciryatur's landing guard before Gil-galad traps your rear.",
    aiDoctrine: { free: "flank-ambush", shadow: "chokepoint-press" },
    enemyAbilitySpecs: {
      free: {
        id: "gwathlo-steelbow",
        label: "Steel-Bow Storm",
        banner: "Ciryatur's Steel-Bows loose a blinding armor-piercing volley!",
        effectKind: "pierce-barrage",
        radius: 82,
        damage: 50,
        windupSec: 1.8,
        cooldownSec: 22,
        soundCue: "battle-volley",
      },
      shadow: {
        id: "gwathlo-orc-volley",
        label: "Mordor Barbed Volley",
        banner: "Sauron's bowmen loose black-fletched shafts toward the quays!",
        effectKind: "arrow-volley",
        radius: 84,
        damage: 48,
        windupSec: 1.8,
        cooldownSec: 22,
        soundCue: "battle-volley",
      },
    },
    abilityOverrides: {
      horn: {
        label: "Horns of Westernesse",
        effectKind: "surge",
        description: "+35% speed & attack damage for Númenórean & Elven hosts for 6s.",
        banner: "Horns of Tar-Minastir! Press the pincer on the Gwathló!",
      },
      "shield-wall": {
        label: "Sea-Guard Phalanx",
        effectKind: "fortify",
        description:
          "Locks Númenórean & Elven shields (-45% dmg taken on Infantry, -25% on others) for 6s.",
        banner: "Shields of Westernesse locked! Hold the riverhead!",
      },
    },
    powerOverrides: {
      "heal-ring": {
        label: "Starlight Grace",
        effectKind: "heal-ring",
        description: "Restores +42% max HP and rallies fallen Westernesse marines.",
        banner: "Light of Westernesse restores the landing vanguard!",
      },
      "arrow-volley": {
        label: "Steel-Bow Storm",
        effectKind: "pierce-barrage",
        effectSummary: "Target Area: 80 Armor-Piercing Dmg",
        description:
          "Númenórean hollowbow corps loose armor-piercing steel shafts ignoring shield mitigation.",
        banner: "Steel-Bow Storm! Heavy Westernesse shafts pierce Sauron's shields!",
        damage: 80,
        radius: 86,
        cooldownSec: 28,
      },
    },
    shadowAbilityOverrides: {
      horn: {
        label: "Dark Lord's Fury",
        effectKind: "frenzy",
        effectSummary: "Allies: +45% Atk & +20% Spd · +15% Dmg Taken · 6s",
        description: "Drives Sauron's Eriador host into reckless fury (+45% attack, +20% speed) for 6s.",
        banner: "Break the sea-kings! Hold the Tharbad road!",
      },
      "shield-wall": {
        label: "Dread of Eriador",
        effectKind: "dread-howl",
        effectSummary: "Nearby Foes: -25% Attack & -20% Spd · 6s",
        description: "Emanates Barad-dûr's terror, weakening nearby Free Peoples attackers for 6s.",
        banner: "Terror from the East dims the western banners!",
      },
    },
    shadowPowerOverrides: {
      "arrow-volley": {
        label: "Eriador Dark Volley",
        effectKind: "arrow-volley",
        description: "Orc bowmen rain black shafts across the Lond Daer quays.",
        banner: "Black-fletched arrows rain along the Greyflood bank!",
        damage: 74,
      },
    },
    startingCompanies: [
      { id: "ciryatur-sea-guard", name: "Ciryatur's Sea-Guard", shortName: "Ciryatur", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "ciryatur-mariners", isHero: true, x: 240, y: 205, facing: 0 },
      { id: "numenor-landing-cohorts", name: "Númenórean Landing Guard", shortName: "Sea-Guard", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "numenor-infantry", x: 240, y: 355, facing: 0 },
      { id: "numenor-steel-bows", name: "Númenórean Steel-Bows", shortName: "Steel-Bows", side: "free", faction: "gondor", archetype: "archers", unitProfileId: "numenor-steelbows", x: 162, y: 280, facing: 0 },
      { id: "eriador-orcs-1", name: "Eriador Orc Vanguard", shortName: "Orcs I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 640, y: 195, facing: Math.PI, hpScale: 0.92 },
      { id: "dunland-hillmen", name: "Enedwaith Hillmen", shortName: "Hillmen", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "dunland-guard", x: 640, y: 365, facing: Math.PI, hpScale: 0.92 },
      { id: "eriador-orc-bows", name: "Mordor Skirmishers", shortName: "Orc Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "orc-archers", x: 738, y: 280, facing: Math.PI, hpScale: 0.92 },
    ],
    phase2Companies: [
      { id: "gil-galad-relief", name: "Gil-galad's Lindon Host", shortName: "Gil-galad", side: "free", faction: "elves", archetype: "infantry", unitProfileId: "gil-galad-host", isHero: true, x: 355, y: 50, facing: Math.PI / 2.3, initialTarget: { x: 585, y: 240 } },
      { id: "sauron-eriador-guard", name: "Sauron & Guard", shortName: "Sauron", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "sauron-mordor", isHero: true, x: 818, y: 278, facing: Math.PI, soldiers: 2, hpScale: 0.96 },
      { id: "gwathlo-warg-pack", name: "Gwathló Warg Raiders", shortName: "Wargs", side: "shadow", faction: "shadow", archetype: "cavalry", unitProfileId: "warg-riders", x: 815, y: 165, facing: Math.PI, hpScale: 0.88 },
      { id: "tharbad-orc-reserve", name: "Tharbad Orc Reserve", shortName: "Orc Res.", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 815, y: 392, facing: Math.PI, hpScale: 0.88 },
    ],
    terrain: {
      theme: "meadow",
      waterPolys: [
        [{ x: 0, y: 0 }, { x: 112, y: 0 }, { x: 98, y: 210 }, { x: 118, y: 375 }, { x: 132, y: 560 }, { x: 0, y: 560 }],
        [{ x: 882, y: 0 }, { x: 960, y: 0 }, { x: 960, y: 560 }, { x: 888, y: 560 }, { x: 874, y: 340 }, { x: 874, y: 220 }],
      ],
      wallArcs: [
        { points: [{ x: 108, y: 155 }, { x: 122, y: 280 }, { x: 114, y: 410 }] },
      ],
      roads: [[{ x: 118, y: 280 }, { x: 480, y: 280 }, { x: 866, y: 280 }]],
      contours: [
        [{ x: 260, y: 88 }, { x: 390, y: 70 }, { x: 520, y: 96 }],
        [{ x: 350, y: 472 }, { x: 485, y: 448 }, { x: 610, y: 476 }],
      ],
      barriers: [
        { id: "gwathlo-east-n", x: 874, y: 0, w: 86, h: 235, kind: "river", crossings: [{ x: 836, y: 280 }] },
        { id: "gwathlo-east-s", x: 874, y: 325, w: 86, h: 235, kind: "river", crossings: [{ x: 836, y: 280 }] },
      ],
      zones: [
        { id: "gwathlo-woods", kind: "cover", label: "Minhiriath Woods", x: 300, y: 125, rx: 86, ry: 44 },
        { id: "gwathlo-mud-n", kind: "mire", label: "Greyflood Mud", x: 470, y: 125, rx: 95, ry: 44 },
        { id: "gwathlo-mud-s", kind: "mire", label: "South Shoals", x: 525, y: 445, rx: 105, ry: 44 },
      ],
      labels: [
        { text: "LOND DAER QUAYS", x: 62, y: 118, tone: "water" },
        { text: "MINHIRIATH WOODS", x: 430, y: 46 },
        { text: "GWATHLÓ", x: 922, y: 120, rotate: Math.PI / 2, tone: "water" },
      ],
    },
  },
  {
    id: "battle-last-alliance",
    title: "Battle of the Last Alliance",
    dateLabel: "S.A. 3434 – 3441",
    theater: "Battle Plain of Dagorlad before Udûn",
    briefing:
      "Lead High King Gil-galad's Elves of Lindon, Elendil's Dúnedain, and Silvan Elves of Lórien and Greenwood across Dagorlad to break Sauron's vanguard and force the Gate of Udûn as Durin's Folk and Anárion arrive.",
    shadowBriefing:
      "Hold the Gate of Udûn with Mordor's legions, Easterlings of Rhûn, and Haradrim against the combined hosts of Elves, Dúnedain, and Durin's Folk until Sauron himself takes the field.",
    victoryTitle: "The Gate of Udûn Forced",
    victoryEpilogue:
      "The Last Alliance shattered Sauron's armies across Dagorlad and drove them behind the walls of Mordor, beginning the seven-year siege that ended with Sauron's overthrow upon Mount Doom.",
    defeatTitle: "Broken Upon Dagorlad",
    defeatEpilogue:
      "Sauron's Orcs, Easterlings, and Trolls held the Dead Marshes and barred the pass into Mordor. Reform Gil-galad's phalanx beside Elendil and strike the Udûn Gate anew.",
    shadowVictoryTitle: "The Last Alliance Shattered",
    shadowVictoryEpilogue:
      "Sauron's hosts broke the united kings upon Dagorlad before the passes of Mordor could be forced, fastening the Dark Lord's dominion over Middle-earth.",
    shadowDefeatTitle: "Mordor's Gate Breached",
    shadowDefeatEpilogue:
      "Elven spears, Dúnedain steel, and Durin's axes carried the plain of Dagorlad. Focus Haradrim and Easterling bows on the heavy Dwarves and shield the Udûn Gate.",
    bounds: { minX: 48, maxX: 842, minY: 34, maxY: 526 },
    objective: { mode: "assault", label: "Udûn Gate", x: 866, y: 280, radius: 34, maxHp: 320 },
    phase2TriggerSec: 20,
    phase2EarlyKillSec: 11,
    phase2Banner:
      "Durin's Folk and Anárion's knights surge into the flank as Sauron himself comes forth!",
    setPiece: "last-alliance-dread",
    twistSummary:
      "Sauron radiates sweeping Dread Aura in Phase II — engage him directly with Gil-galad or Elendil to shatter his terror! Skirt the southern Dead Marshes.",
    shadowTwistSummary:
      "Hold the Udûn Gate pass while Harad & Rhûn bowmen bleed the Alliance across Dagorlad until Sauron arrives to break their ranks.",
    aiDoctrine: { free: "chokepoint-press", shadow: "skirmish-kite" },
    enemyAbilitySpecs: {
      free: {
        id: "alliance-silvan-hail",
        label: "Silvan Arrow Hail",
        banner: "Archers of Lórien and Greenwood unleash an armor-piercing volley!",
        effectKind: "pierce-barrage",
        radius: 85,
        damage: 50,
        windupSec: 1.8,
        cooldownSec: 22,
        soundCue: "battle-volley",
      },
      shadow: {
        id: "alliance-barad-miasma",
        label: "Shadow of Barad-dûr",
        banner: "A black miasma sweeps from Udûn across the plain of Dagorlad!",
        effectKind: "dread-miasma",
        radius: 90,
        damage: 46,
        windupSec: 1.8,
        cooldownSec: 22,
        soundCue: "battle-dread",
      },
    },
    abilityOverrides: {
      horn: {
        label: "Alliance Banners",
        effectKind: "surge",
        description: "+35% speed & attack damage for Elves, Dúnedain & Dwarves for 6s.",
        banner: "Banners of Lindon and Elendil! For the Last Alliance!",
      },
      "shield-wall": {
        label: "Noldor Phalanx",
        effectKind: "fortify",
        description:
          "Locks Elven & Dúnedain shields (-45% dmg taken on Infantry, -25% on others) for 6s.",
        banner: "Shield-wall of the West! Hold fast against Mordor!",
      },
    },
    powerOverrides: {
      "heal-ring": {
        label: "Light of Aman",
        effectKind: "heal-ring",
        description: "High Elven grace heals +42% HP and rallies fallen Alliance warriors.",
        banner: "Light of Aman sustains the Last Alliance!",
      },
      "arrow-volley": {
        label: "Silvan Volley",
        effectKind: "pierce-barrage",
        effectSummary: "Target Area: 78 Armor-Piercing Dmg",
        description: "Archers of Lórien and Greenwood rain armor-piercing white shafts.",
        banner: "Silvan Volley! Arrows of Lórien and Greenwood sweep Dagorlad!",
        damage: 78,
      },
    },
    shadowAbilityOverrides: {
      horn: {
        label: "The One's Command",
        effectKind: "dread-howl",
        effectSummary: "Terrifies Foes: -25% Attack & -20% Spd · 6s",
        description: "Sauron's will strikes fear into nearby Alliance companies (-25% atk, -20% spd).",
        banner: "The Dark Lord commands! Despair falls upon Dagorlad!",
      },
      "shield-wall": {
        label: "Black Gate Phalanx",
        effectKind: "fortify",
        description: "Braces Mordor lines (-45% dmg taken on Infantry, -25% on others) for 6s.",
        banner: "Bar the pass of Udûn! Hold against the Kings!",
      },
    },
    shadowPowerOverrides: {
      "arrow-volley": {
        label: "Rhûn & Harad Volley",
        effectKind: "fire-zone",
        effectSummary: "Target Area: 54 Dmg + Burning Ash (6s)",
        description: "Easterling and Haradrim fire-arrows scorch the Dagorlad plain.",
        banner: "Burning shafts from Rhûn and Harad set Dagorlad ablaze!",
        damage: 54,
        radius: 86,
      },
    },
    startingCompanies: [
      { id: "gil-galad-lindon", name: "Gil-galad's High Elves", shortName: "Gil-galad", side: "free", faction: "elves", archetype: "infantry", unitProfileId: "gil-galad-host", isHero: true, x: 245, y: 195, facing: 0 },
      { id: "elendil-arnor", name: "Elendil's Dúnedain", shortName: "Elendil", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "elendil-host", isHero: true, x: 245, y: 365, facing: 0 },
      { id: "silvan-elves-alliance", name: "Lórien & Greenwood Bows", shortName: "Silvan Bows", side: "free", faction: "elves", archetype: "archers", unitProfileId: "woodland-elves", x: 160, y: 280, facing: 0 },
      { id: "mordor-vanguard-1", name: "Mordor Vanguard I", shortName: "Mordor I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 645, y: 195, facing: Math.PI, hpScale: 0.92 },
      { id: "mordor-vanguard-2", name: "Mordor Vanguard II", shortName: "Mordor II", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 645, y: 365, facing: Math.PI, hpScale: 0.92 },
      { id: "easterling-alliance-bows", name: "Easterlings of Rhûn", shortName: "Easterlings", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "easterling-bowmen", x: 735, y: 280, facing: Math.PI, hpScale: 0.92 },
    ],
    phase2Companies: [
      { id: "durin-khazad-dum", name: "Durin's Folk of Moria", shortName: "Durin's Folk", side: "free", faction: "dwarves", archetype: "heavy", unitProfileId: "longbeard-axes", x: 350, y: 505, facing: -Math.PI / 2, soldiers: 4, hpScale: 0.95, initialTarget: { x: 560, y: 335 } },
      { id: "anarion-knights", name: "Anárion & Imladris", shortName: "Anárion", side: "free", faction: "gondor", archetype: "cavalry", unitProfileId: "anarion-knights", isHero: true, x: 340, y: 50, facing: Math.PI / 2.4, initialTarget: { x: 585, y: 235 } },
      { id: "sauron-black-guard", name: "Sauron the Dark Lord", shortName: "Sauron", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "sauron-mordor", isHero: true, x: 816, y: 278, facing: Math.PI, soldiers: 2, hpScale: 0.98 },
      { id: "haradrim-alliance-bows", name: "Haradrim Bowmen", shortName: "Haradrim", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "haradrim-bowmen", x: 816, y: 165, facing: Math.PI, hpScale: 0.88 },
      { id: "gorgoroth-troll-guard", name: "Gorgoroth Siege Trolls", shortName: "Trolls", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "olog-hai-troll", x: 816, y: 392, facing: Math.PI, hpScale: 0.85 },
    ],
    terrain: {
      theme: "ash",
      waterPolys: [
        [{ x: 40, y: 475 }, { x: 195, y: 452 }, { x: 265, y: 510 }, { x: 245, y: 560 }, { x: 40, y: 560 }],
      ],
      wallArcs: [
        { fill: "east", points: [{ x: 924, y: 18 }, { x: 886, y: 140 }, { x: 866, y: 280 }, { x: 886, y: 420 }, { x: 924, y: 542 }] },
      ],
      roads: [[{ x: 60, y: 280 }, { x: 455, y: 280 }, { x: 866, y: 280 }]],
      contours: [
        [{ x: 290, y: 92 }, { x: 410, y: 74 }, { x: 525, y: 98 }],
        [{ x: 370, y: 468 }, { x: 485, y: 446 }, { x: 590, y: 472 }],
      ],
      barriers: [
        { id: "udun-wall-n", x: 866, y: 0, w: 94, h: 235, kind: "wall", crossings: [{ x: 834, y: 280 }] },
        { id: "udun-wall-s", x: 866, y: 325, w: 94, h: 235, kind: "wall", crossings: [{ x: 834, y: 280 }] },
      ],
      zones: [
        { id: "dead-marshes-mire", kind: "mire", label: "Dead Marshes", x: 170, y: 495, rx: 100, ry: 48 },
        { id: "dagorlad-ridge", kind: "high-ground", label: "Dagorlad Ridge", x: 415, y: 112, rx: 92, ry: 42 },
        { id: "udun-ash-crater", kind: "hazard", label: "Ash Fissures", x: 735, y: 398, rx: 64, ry: 36, affectsSide: "free" },
      ],
      labels: [
        { text: "DAGORLAD", x: 465, y: 46 },
        { text: "DEAD MARSHES", x: 145, y: 515, tone: "water" },
        { text: "UDÛN GATE", x: 908, y: 74 },
      ],
    },
  },
  {
    id: "battle-azanulbizar",
    title: "Battle of Azanulbizar",
    dateLabel: "T.A. 2799",
    theater: "Dimrill Dale before Moria's East Gate",
    briefing:
      "At the climax of the War of the Dwarves and Orcs, lead Durin's Houses across Dimrill Dale to shatter Azog's garrison and break the East Gate of Khazad-dûm before Dáin Ironfoot charges from the south.",
    shadowBriefing:
      "Command Azog's Moria garrison before the East Gate of Khazad-dûm. Hold the threshold against Durin's Seven Houses and repel Dáin Ironfoot's southern charge.",
    victoryTitle: "Azog Falls Before the Gate",
    victoryEpilogue:
      "Dáin Ironfoot slew Azog upon the steps of Moria while Thorin earned the name Oakenshield—breaking the Orcs of the Misty Mountains for generations.",
    defeatTitle: "Repulsed in Dimrill Dale",
    defeatEpilogue:
      "Azog's dark host drove the Seven Houses back toward Mirrormere. Rally the Longbeards and storm the East Gate anew.",
    shadowVictoryTitle: "Khazad-dûm Remains Dark",
    shadowVictoryEpilogue:
      "Azog's Orcs and Trolls broke Durin's Seven Houses across Dimrill Dale, keeping the East Gate barred beneath the Misty Mountains.",
    shadowDefeatTitle: "The East Gate Breached",
    shadowDefeatEpilogue:
      "Longbeard axes and Dáin's Iron Hills host shattered your line before Khazad-dûm. Protect the Gate and focus bows on the heavy Dwarves.",
    bounds: { minX: 112, maxX: 904, minY: 36, maxY: 524 },
    objective: { mode: "assault", label: "Moria East Gate", x: 88, y: 280, radius: 32, maxHp: 280 },
    phase2TriggerSec: 18,
    phase2EarlyKillSec: 10,
    phase2Banner: "Dáin Ironfoot's Iron Hills march up from the south as Azog's Troll Guard sallies!",
    setPiece: "azanulbizar-duel",
    twistSummary:
      "Dual win condition: break the East Gate OR slay Azog himself when he sallies on the steps in Phase II! Blast foes off the slope with Baruk Khazâd.",
    shadowTwistSummary:
      "Hold the high Dimrill crags and protect Azog in Phase II — if Azog falls upon the steps of Moria, the garrison breaks immediately!",
    aiDoctrine: { free: "chokepoint-press", shadow: "skirmish-kite" },
    enemyAbilitySpecs: {
      free: {
        id: "azanul-axe-barrage",
        label: "Khazâd Axe Barrage",
        banner: "Dwarven veterans hurl heavy broad-axes across the Dimrill steps!",
        effectKind: "siege-boulders",
        radius: 80,
        damage: 54,
        windupSec: 1.8,
        cooldownSec: 21,
        soundCue: "battle-breach",
      },
      shadow: {
        id: "azanul-crag-volley",
        label: "Gundabad Crag-Volley",
        banner: "Goblin bowmen loose jagged shafts down the Dimrill crags!",
        effectKind: "arrow-volley",
        radius: 84,
        damage: 48,
        windupSec: 1.8,
        cooldownSec: 21,
        soundCue: "battle-volley",
      },
    },
    abilityOverrides: {
      horn: {
        label: "Baruk Khazâd!",
        effectKind: "shockwave",
        effectSummary: "War-Roar: Knock Back Foes + 40 Dmg + +25% Atk · 5s",
        description: "Dwarven battle-cry blasts nearby Orcs backward, deals 40 dmg, and boosts ATK +25%.",
        banner: "Baruk Khazâd! Khazâd ai-mênu!",
        durationSec: 5,
        cooldownSec: 19,
      },
      "shield-wall": {
        label: "Oakenshield",
        effectKind: "fortify",
        description: "Braces Dwarven ranks (-45% dmg taken on Infantry, -25% on others) for 6s.",
        banner: "Oakenshield! Hold the stone of Dimrill Dale!",
      },
    },
    powerOverrides: {
      "heal-ring": {
        label: "Dwarven Draught",
        effectKind: "heal-ring",
        description: "Restores +42% HP and rallies fallen warriors of Durin's Folk.",
        banner: "Durin's warriors bind their wounds and press the steps!",
      },
      "arrow-volley": {
        label: "Throwing Axes",
        effectKind: "siege-boulders",
        effectSummary: "Target Area: 88 Heavy & Gate Dmg",
        description: "Dwarven throwing-axes and crag stones shatter Orcs and smash the East Gate.",
        banner: "Throwing Axes! Khazâd steel rains before Moria's Gate!",
        radius: 80,
        damage: 88,
        cooldownSec: 27,
      },
    },
    shadowAbilityOverrides: {
      horn: {
        label: "Azog's War-Cry",
        effectKind: "frenzy",
        effectSummary: "Allies: +45% Atk & +20% Spd · +15% Dmg Taken · 6s",
        description: "Drives Moria Orcs into bloodthirsty frenzy (+45% attack, +20% speed) for 6s.",
        banner: "Gundabad and Moria! Tear them from the steps!",
      },
    },
    startingCompanies: [
      { id: "dwarven-vanguard-1", name: "Dwarven Vanguard I", shortName: "Dwarves I", side: "free", faction: "dwarves", archetype: "infantry", unitProfileId: "dwarf-vanguard", x: 640, y: 205, facing: Math.PI },
      { id: "dwarven-vanguard-2", name: "Dwarven Vanguard II", shortName: "Dwarves II", side: "free", faction: "dwarves", archetype: "infantry", unitProfileId: "dwarf-vanguard", x: 640, y: 355, facing: Math.PI },
      { id: "longbeard-axes", name: "Longbeard Axes", shortName: "Longbeards", side: "free", faction: "dwarves", archetype: "heavy", unitProfileId: "longbeard-axes", x: 705, y: 280, facing: Math.PI, soldiers: 4, hpScale: 0.9 },
      { id: "moria-orcs-a", name: "Moria Orcs I", shortName: "Orcs I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 265, y: 205, facing: 0, hpScale: 0.85 },
      { id: "moria-orcs-b", name: "Moria Orcs II", shortName: "Orcs II", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 265, y: 355, facing: 0, hpScale: 0.85 },
      { id: "moria-archers-a", name: "Gundabad Bows", shortName: "Goblin Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "orc-archers", x: 185, y: 280, facing: 0, hpScale: 0.85 },
    ],
    phase2Companies: [
      { id: "dain-iron-hills", name: "Dáin's Iron Hills", shortName: "Dáin", side: "free", faction: "dwarves", archetype: "infantry", unitProfileId: "dain-iron-hills", isHero: true, x: 430, y: 505, facing: -Math.PI * 0.75, hpScale: 1.15, initialTarget: { x: 240, y: 330 } },
      { id: "thorin-oakenshield", name: "Thorin's Banner", shortName: "Thorin", side: "free", faction: "dwarves", archetype: "heavy", unitProfileId: "thorin-oakenshield", isHero: true, x: 560, y: 505, facing: -Math.PI * 0.75, soldiers: 3, hpScale: 0.9, initialTarget: { x: 220, y: 250 } },
      { id: "azog-troll-guard", name: "Azog & Troll Guard", shortName: "Azog", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "bolg-bodyguard", isHero: true, isBoss: true, traits: ["cleave", "dread-aura", "siege-breaker"], x: 145, y: 278, facing: 0, soldiers: 2, hpScale: 1.1 },
      { id: "azog-reserves", name: "East-Gate Orcs", shortName: "Gate Orcs", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 145, y: 155, facing: 0, hpScale: 0.85 },
    ],
    terrain: {
      theme: "mountain",
      waterPolys: [[{ x: 640, y: 560 }, { x: 690, y: 470 }, { x: 785, y: 442 }, { x: 890, y: 482 }, { x: 930, y: 560 }]],
      wallArcs: [{ fill: "west", points: [{ x: 48, y: 18 }, { x: 76, y: 130 }, { x: 88, y: 244 }, { x: 88, y: 316 }, { x: 76, y: 430 }, { x: 48, y: 542 }] }],
      roads: [[{ x: 88, y: 280 }, { x: 340, y: 282 }, { x: 620, y: 274 }, { x: 880, y: 280 }]],
      contours: [
        [{ x: 220, y: 86 }, { x: 310, y: 66 }, { x: 405, y: 88 }],
        [{ x: 225, y: 474 }, { x: 325, y: 492 }, { x: 420, y: 468 }],
      ],
      barriers: [
        { id: "moria-wall-n", x: 0, y: 0, w: 88, h: 236, kind: "wall", crossings: [{ x: 118, y: 280 }] },
        { id: "moria-wall-s", x: 0, y: 324, w: 88, h: 236, kind: "wall", crossings: [{ x: 118, y: 280 }] },
      ],
      zones: [
        { id: "dimrill-north-crag", kind: "high-ground", label: "North Crags", x: 315, y: 122, rx: 88, ry: 42 },
        { id: "dimrill-south-crag", kind: "high-ground", label: "South Slope", x: 325, y: 438, rx: 88, ry: 42 },
        { id: "mirrormere-shoals", kind: "mire", label: "Mirrormere Edge", x: 775, y: 488, rx: 90, ry: 38 },
      ],
      labels: [
        { text: "KHAZAD-DÛM", x: 42, y: 74 },
        { text: "DIMRILL DALE", x: 475, y: 46 },
        { text: "MIRRORMERE", x: 785, y: 512, tone: "water" },
      ],
    },
  },
  {
    id: "battle-five-armies",
    title: "Battle of Five Armies",
    dateLabel: "November T.A. 2941",
    theater: "Ravenhill & the Valley of Dale",
    briefing:
      "Bolg's Goblin and Warg legions pour down from Mount Gundabad. Hold the Ravenhill spur with Elves of Mirkwood, Men of Dale, and Dáin's Dwarves until Thorin's sally and the Great Eagles turn the tide.",
    shadowBriefing:
      "Command Bolg's Goblin and Warg host descending from Mount Gundabad. Swarm the Ravenhill Spur and break the uneasy alliance of Elves, Men, and Dwarves before the Great Eagles arrive.",
    victoryTitle: "The Skies Clear Over Erebor",
    victoryEpilogue:
      "Out of the northern clouds swept the Great Eagles as Beorn and Thorin's sally shattered Bolg's bodyguard, securing Dale and the Lonely Mountain.",
    defeatTitle: "Ravenhill Overrun",
    defeatEpilogue:
      "Wargs and Mountain Goblins broke the spur above Dale. Reunite Elves, Men, and Dwarves to hold the Mountain.",
    shadowVictoryTitle: "Erebor Falls to the North",
    shadowVictoryEpilogue:
      "Bolg's Goblin vanguard and Warg packs overran Ravenhill Spur, claiming the wealth of the Lonely Mountain for Mount Gundabad.",
    shadowDefeatTitle: "Gundabad Scattered in Dale",
    shadowDefeatEpilogue:
      "Thorin's sally and the Great Eagles scattered your northern horde. Flank the Woodland Elves early with Warg Riders.",
    bounds: { minX: 112, maxX: 894, minY: 36, maxY: 524 },
    objective: { mode: "defend", label: "Ravenhill Watch", x: 108, y: 280, radius: 28, maxHp: 300 },
    phase2TriggerSec: 20,
    phase2EarlyKillSec: 11,
    phase2Banner: "Thorin Oakenshield sallies from Erebor while the Great Eagles stoop from the north!",
    setPiece: "five-armies-spurs",
    twistSummary:
      "Two mountain passes flank an impassable central ridge! Hold BOTH Ravenhill & Dale Spurs for +15% Attack & faster cooldowns; Great Eagles fly straight over crags.",
    shadowTwistSummary:
      "Split around the central Erebor ridge with fast Wargs to seize a Spur from Elves or Men before Thorin & flying Eagles relieve them.",
    aiDoctrine: { free: "encircle", shadow: "flank-ambush" },
    enemyAbilitySpecs: {
      free: {
        id: "five-armies-mirkwood",
        label: "Mirkwood Arrow Rain",
        banner: "Thranduil's Woodland Elves loose a deadly sky-darkening volley!",
        effectKind: "pierce-barrage",
        radius: 85,
        damage: 50,
        windupSec: 1.8,
        cooldownSec: 22,
        soundCue: "battle-volley",
      },
      shadow: {
        id: "five-armies-warg-howl",
        label: "Gundabad Warg Howl",
        banner: "Bolg's Warg packs howl down the mountain spurs!",
        effectKind: "dread-howl",
        radius: 118,
        damage: 28,
        windupSec: 1.7,
        cooldownSec: 22,
        soundCue: "battle-dread",
      },
    },
    controlPoints: [
      { id: "ravenhill-spur", label: "Ravenhill Spur", x: 345, y: 145, radius: 46, initialOwner: "free" },
      { id: "dale-spur", label: "Dale Spur", x: 345, y: 415, radius: 46, initialOwner: "free" },
    ],
    abilityOverrides: {
      horn: {
        label: "King Under Mountain",
        effectKind: "surge",
        description: "+35% speed & attack damage for all allied bands for 6s.",
        banner: "To the King! Elves, Men, and Dwarves charge together!",
      },
      "shield-wall": {
        label: "Dale & Elf-Hedge",
        effectKind: "fortify",
        description: "Braces defensive lines (-45% dmg taken on Infantry, -25% on others) for 6s.",
        banner: "Hold Ravenhill Spur! Not one step back!",
      },
    },
    powerOverrides: {
      "heal-ring": {
        label: "Elven Balm",
        effectKind: "heal-ring",
        description: "Restores +42% HP and rallies defenders holding the twin spurs.",
        banner: "Woodland healers mend the line across the spurs!",
      },
      "arrow-volley": {
        label: "Eagle Stoop",
        effectKind: "eagle-swoop",
        effectSummary: "Target Area: 78 Dive Dmg + Knockback",
        description: "Great Eagles stoop from above, crushing Goblin formations and scattering foes.",
        banner: "The Eagles are coming! Talons scatter Bolg's host!",
        radius: 90,
        damage: 78,
        cooldownSec: 28,
      },
    },
    shadowAbilityOverrides: {
      horn: {
        label: "Gundabad Swarm",
        effectKind: "frenzy",
        effectSummary: "Allies: +45% Atk & +20% Spd · +15% Dmg Taken · 6s",
        description: "Goblins and Wargs swarm forward in vicious frenzy (+45% atk, +20% spd).",
        banner: "Bolg's horn sounds! Overrun the spurs of Dale!",
      },
      "shield-wall": {
        label: "Warg Ambush",
        effectKind: "stealth-ambush",
        effectSummary: "Shadow: +35% Spd & First-Strike Crit · 6s",
        description: "Accelerates Shadow packs (+35% speed) and empowers their opening strike (+45% dmg).",
        banner: "Wargs slip the northern rocks — strike their flanks!",
      },
    },
    startingCompanies: [
      { id: "woodland-elves", name: "Woodland Elves", shortName: "Elf Bows", side: "free", faction: "elves", archetype: "archers", unitProfileId: "woodland-elves", x: 275, y: 145, facing: 0, hpScale: 1.15 },
      { id: "men-of-dale", name: "Men of Dale", shortName: "Dale Guard", side: "free", faction: "free-peoples", archetype: "infantry", unitProfileId: "men-of-dale", x: 285, y: 415, facing: 0, hpScale: 1.2 },
      { id: "iron-hills-guard", name: "Dwarven Guard", shortName: "Dwarf Guard", side: "free", faction: "dwarves", archetype: "heavy", unitProfileId: "longbeard-axes", x: 215, y: 280, facing: 0, soldiers: 4, hpScale: 0.92 },
      { id: "gundabad-goblins", name: "Misty Goblins", shortName: "Goblins", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "goblin-horde", x: 635, y: 155, facing: Math.PI, hpScale: 1.05 },
      { id: "gundabad-wargs", name: "Warg Riders", shortName: "Wargs", side: "shadow", faction: "shadow", archetype: "cavalry", unitProfileId: "warg-riders", x: 635, y: 410, facing: Math.PI, hpScale: 1.05 },
      { id: "goblin-trackers", name: "Goblin Archers", shortName: "Goblin Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "orc-archers", x: 735, y: 280, facing: Math.PI, hpScale: 1.0 },
    ],
    phase2Companies: [
      { id: "thorin-sally", name: "Thorin's Sally", shortName: "Thorin", side: "free", faction: "dwarves", archetype: "cavalry", unitProfileId: "thorin-sally", isHero: true, x: 145, y: 280, facing: 0, soldiers: 5, hpScale: 0.92, initialTarget: { x: 390, y: 220 } },
      { id: "great-eagles-five", name: "Great Eagles", shortName: "Eagles", side: "free", faction: "free-peoples", archetype: "cavalry", unitProfileId: "great-eagles", x: 440, y: 52, facing: Math.PI / 2, soldiers: 4, hpScale: 0.95, initialTarget: { x: 595, y: 235 } },
      { id: "bolg-bodyguard", name: "Bolg's Bodyguard", shortName: "Bolg Guard", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "bolg-bodyguard", isHero: true, x: 845, y: 270, facing: Math.PI, hpScale: 1.25 },
      { id: "bolg-warg-pack", name: "Northern Wargs", shortName: "Warg Pack", side: "shadow", faction: "shadow", archetype: "cavalry", unitProfileId: "warg-riders", x: 845, y: 405, facing: Math.PI, hpScale: 1.1 },
    ],
    terrain: {
      theme: "mountain",
      waterPolys: [[{ x: 760, y: 560 }, { x: 830, y: 495 }, { x: 960, y: 465 }, { x: 960, y: 560 }]],
      wallArcs: [{ fill: "west", points: [{ x: 42, y: 20 }, { x: 84, y: 150 }, { x: 108, y: 280 }, { x: 84, y: 410 }, { x: 42, y: 540 }] }],
      roads: [[{ x: 108, y: 280 }, { x: 380, y: 310 }, { x: 640, y: 360 }, { x: 860, y: 470 }]],
      contours: [
        [{ x: 310, y: 92 }, { x: 390, y: 74 }, { x: 468, y: 102 }],
        [{ x: 520, y: 448 }, { x: 615, y: 424 }, { x: 695, y: 446 }],
      ],
      barriers: [
        { id: "erebor-central-ridge", x: 470, y: 232, w: 96, h: 96, kind: "cliff", crossings: [{ x: 518, y: 155 }, { x: 518, y: 405 }] },
      ],
      zones: [
        { id: "ravenhill-high", kind: "high-ground", label: "Ravenhill Spur", x: 345, y: 145, rx: 64, ry: 42 },
        { id: "dale-high", kind: "high-ground", label: "Dale Spur", x: 345, y: 415, rx: 64, ry: 42 },
      ],
      labels: [
        { text: "EREBOR SPUR", x: 54, y: 74 },
        { text: "VALE OF DALE", x: 480, y: 46 },
        { text: "RIVER RUNNING", x: 878, y: 530, tone: "water" },
      ],
    },
  },
  {
    id: "skirmish-weathertop",
    title: "Skirmish at Weathertop",
    dateLabel: "October 6, T.A. 3018",
    theater: "Watchtower Ring of Amon Sûl",
    briefing:
      "Five Black Riders close around the hilltop ruins of Amon Sûl in the dead of night. Keep Aragorn, the Hobbits, and the firebrand circle inside the dell for 45 seconds until the Nazgûl recoil from flame and Elbereth's name.",
    shadowBriefing:
      "Lead the Witch-king and the Black Riders up the dark slopes of Amon Sûl. Snuff the Watch-Fire Brazier and crush Strider inside the 45-second night window before dawn drives you back.",
    victoryTitle: "Driven Back Into the Dark",
    victoryEpilogue:
      "Leaping forward with blazing brands in both hands, Strider drove the Witch-king's company back down the Weather Hills before daybreak.",
    defeatTitle: "Overwhelmed on Amon Sûl",
    defeatEpilogue:
      "The Ringwraiths closed the dell and claimed the Ring before dawn. Keep your firebrands inside the Watch-Fire ring and guard the Hobbit watch.",
    shadowVictoryTitle: "The Ring Reclaimed on Amon Sûl",
    shadowVictoryEpilogue:
      "Beneath the pale terror of the Nazgûl, the Ranger fell and the One Ring was borne swiftly eastward toward Barad-dûr.",
    shadowDefeatTitle: "Repulsed by Flame & Elbereth",
    shadowDefeatEpilogue:
      "Strider's firebrands held the dell until dawn broke over the Weather Hills. Snuff the Watch-Fire Brazier early and encircle from north and south.",
    bounds: { minX: 54, maxX: 906, minY: 42, maxY: 518 },
    objective: { mode: "survive", label: "Hold Dell", x: 480, y: 280, radius: 56, surviveSec: 45, holdZone: true },
    phase2TriggerSec: 24,
    phase2EarlyKillSec: 16,
    phase2Banner: "The Witch-king and his Ringwraiths converge from all sides in the dark!",
    setPiece: "weathertop-firelight",
    twistSummary:
      "Zone-Hold Survival: stay inside Amon Sûl Dell or the dawn clock stalls! The Watch-Fire Brazier radiates Firelight (+28% dmg vs Nazgûl); use Firebrands to rekindle it if snuffed.",
    shadowTwistSummary:
      "Encircle the hilltop and destroy the Watch-Fire Brazier to extinguish Free Peoples firelight, or push defenders out of the Dell to stall dawn!",
    aiDoctrine: { free: "chokepoint-press", shadow: "encircle" },
    enemyAbilitySpecs: {
      free: {
        id: "weathertop-brands",
        label: "Strider's Blazing Sweep",
        banner: "Aragorn hurls blazing pine brands into the encroaching shadow!",
        effectKind: "fire-zone",
        radius: 85,
        damage: 46,
        windupSec: 1.7,
        cooldownSec: 20,
        soundCue: "battle-breach",
      },
      shadow: {
        id: "weathertop-morgul-chill",
        label: "Morgul Terror Burst",
        banner: "The Witch-king's Black Breath chills the stone ring of Amon Sûl!",
        effectKind: "dread-miasma",
        radius: 90,
        damage: 42,
        windupSec: 1.8,
        cooldownSec: 21,
        soundCue: "battle-dread",
      },
    },
    structures: [
      { id: "weathertop-brazier", label: "Watch-Fire", kind: "brazier", side: "free", x: 480, y: 280, radius: 18, maxHp: 170 },
    ],
    abilityOverrides: {
      horn: {
        label: "Firebrands",
        effectKind: "fire-aura",
        effectSummary: "Blazing Brands: +40% vs Wraiths & Rekindles Fire · 6s",
        description: "Ignites weapons (+40% vs Wraiths/Shadow) and rekindles the Watch-Fire if snuffed.",
        banner: "Firebrands ablaze! Aragorn drives back the Nine with flame!",
      },
      "shield-wall": {
        label: "O Elbereth!",
        effectKind: "shockwave",
        effectSummary: "Light Blast: Knock Back Wraiths + 38 Dmg · 5s",
        description: "Invocation of Elbereth blasts encircling Ringwraiths back and slows them.",
        banner: "O Elbereth! Gilthoniel! Shadow recoils from the Watch-Ring!",
        durationSec: 5,
        cooldownSec: 19,
      },
    },
    powerOverrides: {
      "heal-ring": {
        label: "Athelas Warmth",
        effectKind: "heal-ring",
        description: "Restores +42% HP and lifts Shadow Dread within the watch-circle.",
        banner: "Kingsfoil and firelight steady the Hobbit watch!",
      },
      "arrow-volley": {
        label: "Firebrand Hail",
        effectKind: "fire-zone",
        effectSummary: "Target Area: 58 Dmg + Burning Embers (7s)",
        description: "Hurls blazing pine brands leaving a searing ember zone that burns Wraiths.",
        banner: "Blazing firebrands scorch the dark slopes of Amon Sûl!",
        radius: 88,
        damage: 58,
        cooldownSec: 26,
      },
    },
    shadowAbilityOverrides: {
      horn: {
        label: "Fell Screech",
        effectKind: "dread-howl",
        effectSummary: "Black Breath: -25% Foe Atk & -20% Spd · 6s",
        description: "Piercing wraith-cry weakens nearby defenders (-25% atk, -20% spd) for 6s.",
        banner: "The Black Breath descends upon Amon Sûl!",
      },
      "shield-wall": {
        label: "Shadow Shroud",
        effectKind: "stealth-ambush",
        effectSummary: "Wraiths: +35% Spd & Ambush Strike · 6s",
        description: "Cloaks Nazgûl in night shadow (+35% speed, +45% opening ambush damage).",
        banner: "Five shadows slip unseen up the western dell!",
      },
    },
    shadowPowerOverrides: {
      "arrow-volley": {
        label: "Morgul Terror",
        effectKind: "dread-miasma",
        effectSummary: "Target Area: 54 Dread Dmg + Miasma Cloud (7s)",
        description: "Erupts a chilling Morgul miasma draining and slowing defenders inside the ring.",
        banner: "Morgul chill pierces the watch-circle of Amon Sûl!",
        radius: 90,
        damage: 54,
      },
    },
    startingCompanies: [
      { id: "aragorn-strider", name: "Aragorn (Strider)", shortName: "Aragorn", side: "free", faction: "free-peoples", archetype: "cavalry", unitProfileId: "aragorn-strider", isHero: true, x: 478, y: 245, facing: 0, soldiers: 2, hpScale: 1.75 },
      { id: "hobbit-watch", name: "Hobbit Watch", shortName: "Hobbits", side: "free", faction: "free-peoples", archetype: "infantry", unitProfileId: "hobbit-watch", x: 450, y: 312, facing: Math.PI, soldiers: 4, hpScale: 1.3 },
      { id: "firebrand-torches", name: "Firebrand Torches", shortName: "Torches", side: "free", faction: "free-peoples", archetype: "archers", unitProfileId: "firebrand-torches", x: 522, y: 306, facing: 0, soldiers: 5, hpScale: 1.35 },
      { id: "nazgul-east", name: "Black Riders East", shortName: "Riders E.", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "nazgul-foot", x: 820, y: 180, facing: Math.PI, soldiers: 3, hpScale: 0.65 },
      { id: "nazgul-west", name: "Black Riders West", shortName: "Riders W.", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "nazgul-foot", x: 140, y: 380, facing: 0, soldiers: 3, hpScale: 0.65 },
    ],
    phase2Companies: [
      { id: "witch-king-sull", name: "The Witch-king", shortName: "Witch-king", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "witch-king", isHero: true, x: 840, y: 280, facing: Math.PI, soldiers: 2, hpScale: 0.72 },
      { id: "nazgul-north", name: "Shadow North", shortName: "Wraith N.", side: "shadow", faction: "shadow", archetype: "cavalry", unitProfileId: "nazgul-mounted", x: 480, y: 60, facing: Math.PI / 2, soldiers: 3, hpScale: 0.65 },
      { id: "nazgul-south", name: "Shadow South", shortName: "Wraith S.", side: "shadow", faction: "shadow", archetype: "cavalry", unitProfileId: "nazgul-mounted", x: 480, y: 500, facing: -Math.PI / 2, soldiers: 3, hpScale: 0.65 },
    ],
    terrain: {
      theme: "night",
      wallArcs: [{ dashed: true, fill: "closed", points: [{ x: 425, y: 225 }, { x: 480, y: 205 }, { x: 535, y: 225 }, { x: 555, y: 280 }, { x: 535, y: 335 }, { x: 480, y: 355 }, { x: 425, y: 335 }, { x: 405, y: 280 }] }],
      roads: [[{ x: 30, y: 485 }, { x: 360, y: 472 }, { x: 640, y: 480 }, { x: 930, y: 470 }]],
      contours: [
        [{ x: 325, y: 165 }, { x: 480, y: 120 }, { x: 635, y: 165 }],
        [{ x: 325, y: 395 }, { x: 480, y: 440 }, { x: 635, y: 395 }],
      ],
      zones: [
        { id: "amon-sul-firelight", kind: "firelight", label: "Watch-Fire", x: 480, y: 280, rx: 118, ry: 98, linkedStructureId: "weathertop-brazier" },
        { id: "amon-sul-crown", kind: "high-ground", label: "Watchtower Ring", x: 480, y: 280, rx: 72, ry: 58 },
      ],
      labels: [
        { text: "AMON SÛL RUINS", x: 480, y: 112 },
        { text: "GREAT EAST ROAD", x: 760, y: 458 },
      ],
    },
  },
  {
    id: "battle-khazad-dum",
    title: "Bridge of Khazad-dûm",
    dateLabel: "January 15, T.A. 3019",
    theater: "Second Hall & Bridge of Khazad-dûm, Moria",
    briefing:
      "Drums thunder from Mazarbul and Durin's Bane awakens in flame! Hold the Bridge of Khazad-dûm with Gandalf the Grey, Aragorn, Legolas, and Gimli for 45 seconds so the Fellowship escapes through the East Gate.",
    shadowBriefing:
      "Drive Moria's Goblin legions and Cave-troll down the Second Hall until Durin's Bane strides across the chasm. Break Gandalf and the Fellowship before 45 seconds expire and they escape into Dimrill Dale.",
    victoryTitle: "You Cannot Pass!",
    victoryEpilogue:
      "Gandalf smote the stone arch with his staff and plunged into the abyss alongside Durin's Bane, buying the Fellowship escape into the winter sunlight of Dimrill Dale.",
    defeatTitle: "Broken Beneath the Mountain",
    defeatEpilogue:
      "The Goblin tide and Durin's Bane overwhelmed the narrow span before the Fellowship could gain the East Gate. Brace Gandalf at the bridgehead and keep Legolas firing from the eastern columns.",
    shadowVictoryTitle: "Shadow & Flame Claims the Ring",
    shadowVictoryEpilogue:
      "Durin's Bane shattered the grey wizard upon the bridge and Moria's hordes closed the East Gate, leaving the One Ring lost in the deep.",
    shadowDefeatTitle: "The Fellowship Gains Dimrill Dale",
    shadowDefeatEpilogue:
      "Gandalf held the Bridge until the Company escaped into daylight! Focus Goblin swarms on Legolas while Durin's Bane crushes the bridgehead.",
    bounds: { minX: 48, maxX: 912, minY: 42, maxY: 518 },
    objective: { mode: "survive", label: "Hold Bridge", x: 545, y: 280, radius: 52, surviveSec: 45, holdZone: true },
    phase2TriggerSec: 18,
    phase2EarlyKillSec: 10,
    phase2Banner: "Durin's Bane strides out of the flame! 'You cannot pass!'",
    setPiece: "khazad-dum-bridge",
    twistSummary:
      "Abyss Chasm Bottleneck: the chasm blocks all flanking — every foe must funnel onto the narrow stone Bridge! Hold the span and time [2] You Cannot Pass! shockwaves to hurl Goblins & Durin's Bane backward.",
    shadowTwistSummary:
      "Force the single narrow span over the Abyss! Break Gandalf's bridgehead with the Cave-troll and Durin's Bane's telegraphed Whip of Fire.",
    aiDoctrine: { free: "chokepoint-press", shadow: "chokepoint-press" },
    enemyAbilitySpecs: {
      free: {
        id: "kd-glamdring-smite",
        label: "Glamdring Smite",
        banner: "Gandalf and Legolas unleash white fire across the narrow Bridge!",
        effectKind: "pierce-barrage",
        radius: 78,
        damage: 52,
        windupSec: 1.8,
        cooldownSec: 21,
        soundCue: "battle-volley",
      },
      shadow: {
        id: "kd-balrog-whip",
        label: "Balrog's Whip of Fire",
        banner: "Durin's Bane lashes the stone bridge with a whip of white-hot flame!",
        effectKind: "fire-zone",
        radius: 82,
        damage: 52,
        windupSec: 1.8,
        cooldownSec: 20,
        soundCue: "battle-breach",
      },
    },
    abilityOverrides: {
      horn: {
        label: "Flame of Anor",
        effectKind: "fire-aura",
        effectSummary: "Secret Fire: +40% vs Shadow & +25% Atk · 6s",
        description: "Narya and Glamdring ignite Free Peoples strikes (+40% vs Shadow, +25% atk).",
        banner: "Servant of the Secret Fire, wielder of the flame of Anor!",
      },
      "shield-wall": {
        label: "You Cannot Pass!",
        effectKind: "shockwave",
        effectSummary: "Staff Blast: Knock Back Bridge Foes + 46 Dmg · 5s",
        description: "Gandalf smites the Bridge, blasting all nearby enemies backward and slowing them.",
        banner: "You cannot pass! Hold the narrow span of Khazad-dûm!",
        durationSec: 5,
        cooldownSec: 18,
      },
    },
    powerOverrides: {
      "heal-ring": {
        label: "Lórien Draught",
        effectKind: "heal-ring",
        description: "Restores +42% HP and rallies the Fellowship upon the eastern bridgehead.",
        banner: "Miruvor of Rivendell restores the weary Company!",
      },
      "arrow-volley": {
        label: "Elven Volley",
        effectKind: "pierce-barrage",
        effectSummary: "Target Area: 84 Armor-Piercing Dmg",
        description: "Legolas's rapid armor-piercing arrows shred the Cave-troll & Balrog across the chasm.",
        banner: "White shafts streak through the pillar-hall of Moria!",
        damage: 84,
      },
    },
    shadowAbilityOverrides: {
      horn: {
        label: "Shadow & Flame",
        effectKind: "frenzy",
        effectSummary: "Allies: +45% Atk & +20% Spd · +15% Dmg Taken · 6s",
        description: "Durin's Bane drives Moria's hordes in blazing fury (+45% attack, +20% speed).",
        banner: "Drums in the deep! Shadow and flame roll across the Second Hall!",
      },
      "shield-wall": {
        label: "Terror of the Deep",
        effectKind: "dread-howl",
        effectSummary: "Nearby Foes: -25% Attack & -20% Spd · 6s",
        description: "Balrog dread dims the hearts of defenders on the bridgehead for 6s.",
        banner: "A Nameless Terror chills the narrow bridge!",
      },
    },
    shadowPowerOverrides: {
      "arrow-volley": {
        label: "Whip of Fire",
        effectKind: "fire-zone",
        effectSummary: "Target Area: 66 Flame Dmg + Burning Span (6s)",
        description: "A lash of white-hot flame sears defenders and leaves burning ground.",
        banner: "The Balrog's fiery whip lashes across the stone arch!",
        radius: 82,
        damage: 66,
        cooldownSec: 27,
      },
    },
    startingCompanies: [
      { id: "gandalf-bridge", name: "Gandalf the Grey", shortName: "Gandalf", side: "free", faction: "free-peoples", archetype: "heavy", unitProfileId: "gandalf-grey", isHero: true, x: 545, y: 280, facing: Math.PI, soldiers: 1, hpScale: 1.55 },
      { id: "aragorn-gimli-kd", name: "Aragorn, Boromir & Gimli", shortName: "Fellowship", side: "free", faction: "dwarves", archetype: "infantry", unitProfileId: "aragorn-gimli", isHero: true, x: 645, y: 245, facing: Math.PI, soldiers: 5, hpScale: 1.2 },
      { id: "legolas-kd", name: "Legolas Greenleaf", shortName: "Legolas", side: "free", faction: "elves", archetype: "archers", unitProfileId: "legolas-greenleaf", isHero: true, x: 720, y: 320, facing: Math.PI, soldiers: 5, hpScale: 1.15 },
      { id: "moria-goblins-1", name: "Moria Goblins I", shortName: "Goblins I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "goblin-horde", x: 245, y: 195, facing: 0, soldiers: 8, hpScale: 0.72 },
      { id: "moria-goblins-2", name: "Moria Goblins II", shortName: "Goblins II", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "goblin-horde", x: 245, y: 365, facing: 0, soldiers: 8, hpScale: 0.72 },
      { id: "moria-orc-bows", name: "Moria Orc Bowmen", shortName: "Orc Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "orc-archers", x: 145, y: 280, facing: 0, soldiers: 7, hpScale: 0.75 },
      { id: "mazarbul-troll", name: "Cave-troll of Mazarbul", shortName: "Cave-troll", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "olog-hai-troll", x: 190, y: 280, facing: 0, soldiers: 1, hpScale: 0.85 },
    ],
    phase2Companies: [
      { id: "fellowship-hobbits", name: "East Gate Watch", shortName: "Hobbits", side: "free", faction: "free-peoples", archetype: "infantry", unitProfileId: "hobbit-watch", x: 830, y: 280, facing: Math.PI, soldiers: 4, hpScale: 1.1, initialTarget: { x: 640, y: 280 } },
      { id: "durins-bane-boss", name: "Durin's Bane (Balrog)", shortName: "Durin's Bane", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "durins-bane", isHero: true, x: 110, y: 280, facing: 0, soldiers: 1, hpScale: 1.35, initialTarget: { x: 545, y: 280 } },
      { id: "deep-hall-goblins", name: "Deep-hall Goblins", shortName: "Goblins III", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "goblin-horde", x: 120, y: 135, facing: 0, soldiers: 7, hpScale: 0.7 },
    ],
    terrain: {
      theme: "ash",
      wallArcs: [
        { fill: "closed", points: [{ x: 495, y: 0 }, { x: 595, y: 0 }, { x: 578, y: 235 }, { x: 512, y: 235 }] },
        { fill: "closed", points: [{ x: 512, y: 325 }, { x: 578, y: 325 }, { x: 595, y: 560 }, { x: 495, y: 560 }] },
      ],
      roads: [[{ x: 55, y: 280 }, { x: 545, y: 280 }, { x: 905, y: 280 }]],
      contours: [
        [{ x: 120, y: 95 }, { x: 260, y: 120 }, { x: 410, y: 95 }],
        [{ x: 120, y: 465 }, { x: 260, y: 440 }, { x: 410, y: 465 }],
      ],
      barriers: [
        { id: "abyss-north", x: 492, y: 0, w: 106, h: 244, kind: "chasm", crossings: [{ x: 545, y: 280 }] },
        { id: "abyss-south", x: 492, y: 316, w: 106, h: 244, kind: "chasm", crossings: [{ x: 545, y: 280 }] },
      ],
      zones: [
        { id: "second-hall-pillars-n", kind: "cover", label: "Hall Pillars", x: 315, y: 175, rx: 74, ry: 44 },
        { id: "second-hall-pillars-s", kind: "cover", label: "Hall Pillars", x: 315, y: 385, rx: 74, ry: 44 },
        { id: "east-bridgehead", kind: "high-ground", label: "East Bridgehead", x: 685, y: 280, rx: 66, ry: 66 },
      ],
      labels: [
        { text: "SECOND HALL", x: 250, y: 48 },
        { text: "ABYSS OF KHAZAD-DÛM", x: 545, y: 124 },
        { text: "EAST GATE", x: 845, y: 48 },
      ],
    },
  },
  {
    id: "breaking-fellowship",
    title: "Ambush at Amon Hen",
    dateLabel: "February 26, T.A. 3019",
    theater: "Parth Galen, West Shore of Anduin",
    briefing:
      "Saruman's Uruk-hai strike through the woods of Parth Galen while Frodo and Sam reach the Elven boats. Hold the eastern shore with Boromir, Aragorn, Legolas, and Gimli until the scouts are broken.",
    shadowBriefing:
      "Command Lurtz's Uruk-hai raiding pack through the woods of Parth Galen. Break the Fellowship's shore line and smash the Elven boats on the shingle before the Hobbits cross the Anduin.",
    victoryTitle: "The Boats Slip Safely East",
    victoryEpilogue:
      "Though the Fellowship fractured beneath the shadow of Amon Hen, the Uruk-hai were checked long enough for Frodo and Sam to cross the Great River toward Mordor.",
    defeatTitle: "Parth Galen Fallen",
    defeatEpilogue:
      "Lurtz's pack swept down to the shingle and seized the boats. Keep Boromir and Legolas guarding the landing!",
    shadowVictoryTitle: "The Halflings Taken at Parth Galen",
    shadowVictoryEpilogue:
      "Lurtz's Uruk-hai overwhelmed the Fellowship on the western shingle, seizing the Elven boats and turning back toward Isengard with their prize.",
    shadowDefeatTitle: "Ambushed by the Fellowship",
    shadowDefeatEpilogue:
      "Boromir's stand and Legolas's shafts broke the Uruk-hai pack before the shingle. Focus crossbows on Legolas while Uruks tie down Boromir.",
    bounds: { minX: 60, maxX: 842, minY: 36, maxY: 524 },
    objective: { mode: "defend", label: "Anduin Boats", x: 860, y: 285, radius: 30, maxHp: 280 },
    phase2TriggerSec: 18,
    phase2EarlyKillSec: 10,
    phase2Banner: "Lurtz's Uruk-hai Scouts and Bowmen burst from the north and south thickets!",
    setPiece: "amon-hen-ambush",
    twistSummary:
      "Woodland Ambush: Parth Galen thickets cut incoming arrow damage by 30%! Guard the shore as Uruk-hai ambush from three woodland angles.",
    shadowTwistSummary:
      "Multi-vector Ambush! Strike from north, west, and south thickets using Stealth-Ambush and armor-piercing Uruk Crossbows to burn the boats.",
    aiDoctrine: { free: "skirmish-kite", shadow: "flank-ambush" },
    enemyAbilitySpecs: {
      free: {
        id: "amon-hen-lorien",
        label: "Lórien Rapid Volley",
        banner: "Legolas's golden-fletched shafts sweep the Parth Galen glades!",
        effectKind: "pierce-barrage",
        radius: 80,
        damage: 50,
        windupSec: 1.7,
        cooldownSec: 21,
        soundCue: "battle-volley",
      },
      shadow: {
        id: "amon-hen-uruk-bolts",
        label: "Uruk Ambush Volley",
        banner: "Black-bolt crossbows snap out from the western woods!",
        effectKind: "pierce-barrage",
        radius: 80,
        damage: 50,
        windupSec: 1.8,
        cooldownSec: 21,
        soundCue: "battle-volley",
      },
    },
    abilityOverrides: {
      horn: {
        label: "Horn of Gondor",
        effectKind: "surge",
        description: "+35% speed & attack damage as Boromir winds the Great Horn for 6s.",
        banner: "The Horn of Gondor echoes across Nen Hithoel!",
      },
      "shield-wall": {
        label: "Stand of the Three",
        effectKind: "fortify",
        description: "Braces the Fellowship (-45% dmg taken on Infantry, -25% on others) for 6s.",
        banner: "Hold the shore! Let none reach the boats!",
      },
    },
    powerOverrides: {
      "heal-ring": {
        label: "Galadriel's Grace",
        effectKind: "heal-ring",
        description: "Lórien cloaks & grace restore +42% HP to wounded Fellowship heroes.",
        banner: "Galadriel's gift sustains the Fellowship upon the shingle!",
      },
      "arrow-volley": {
        label: "Lórien Volley",
        effectKind: "pierce-barrage",
        effectSummary: "Target Area: 80 Armor-Piercing Dmg",
        description: "Legolas's rapid bow-fire pierces Uruk armor across Parth Galen.",
        banner: "White shafts of Lórien! The Uruk pack falters in the woods!",
        damage: 80,
      },
    },
    shadowAbilityOverrides: {
      horn: {
        label: "Uruk Pack Hunt",
        effectKind: "stealth-ambush",
        effectSummary: "Uruks: +35% Spd & Ambush Strike · 6s",
        description: "Surges Uruk-hai scouts (+35% speed) with a +45% ambush strike bonus.",
        banner: "Find the Halflings! Uruk scouts burst from the trees!",
      },
      "shield-wall": {
        label: "Isengard Frenzy",
        effectKind: "frenzy",
        effectSummary: "Allies: +45% Atk & +20% Spd · +15% Dmg Taken · 6s",
        description: "Unleashes Saruman's Uruk-hai fury (+45% attack, +20% speed) for 6s.",
        banner: "Saruman commands! Tear through the shore guard!",
      },
    },
    shadowPowerOverrides: {
      "arrow-volley": {
        label: "Black-Bolt Volley",
        effectKind: "pierce-barrage",
        effectSummary: "Target Area: 78 Armor-Piercing Bolts",
        description: "Isengard crossbows pierce Fellowship armor across the clearing.",
        banner: "Heavy black bolts tear through the glades of Parth Galen!",
        damage: 78,
      },
    },
    startingCompanies: [
      { id: "boromir-ward", name: "Boromir of Gondor", shortName: "Boromir", side: "free", faction: "gondor", archetype: "heavy", unitProfileId: "boromir-gondor", isHero: true, x: 675, y: 265, facing: Math.PI, soldiers: 2, hpScale: 1.15 },
      { id: "aragorn-gimli", name: "Aragorn & Gimli", shortName: "Aragorn", side: "free", faction: "free-peoples", archetype: "infantry", unitProfileId: "aragorn-gimli", isHero: true, x: 685, y: 360, facing: Math.PI, soldiers: 6, hpScale: 1.2 },
      { id: "legolas-greenleaf", name: "Legolas Greenleaf", shortName: "Legolas", side: "free", faction: "elves", archetype: "archers", unitProfileId: "legolas-greenleaf", isHero: true, x: 755, y: 235, facing: Math.PI, soldiers: 5, hpScale: 1.2 },
      { id: "uruk-raiders-1", name: "Isengard Raiders I", shortName: "Uruks I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "uruk-pikemen", x: 185, y: 115, facing: 0, hpScale: 0.85 },
      { id: "uruk-raiders-2", name: "Isengard Raiders II", shortName: "Uruks II", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "uruk-pikemen", x: 195, y: 455, facing: 0, hpScale: 0.85 },
      { id: "uruk-trackers-a", name: "Uruk Trackers", shortName: "Trackers", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "uruk-crossbows", x: 125, y: 285, facing: 0, hpScale: 0.85 },
    ],
    phase2Companies: [
      { id: "three-hunters-rally", name: "Rangers & Rohirrim Spy", shortName: "Rally", side: "free", faction: "free-peoples", archetype: "cavalry", unitProfileId: "rohan-rangers-rally", x: 765, y: 80, facing: Math.PI * 0.75, soldiers: 4, hpScale: 0.9, initialTarget: { x: 460, y: 210 } },
      { id: "lurtz-pack", name: "Lurtz's Champions", shortName: "Lurtz", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "lurtz-champions", isHero: true, x: 125, y: 492, facing: -0.35, hpScale: 0.92 },
      { id: "ugluk-bowmen", name: "Uglúk's Bowmen", shortName: "Uruk Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "uruk-crossbows", x: 125, y: 65, facing: 0.35, hpScale: 0.85 },
    ],
    terrain: {
      theme: "meadow",
      waterPolys: [[{ x: 960, y: 0 }, { x: 878, y: 0 }, { x: 865, y: 140 }, { x: 872, y: 285 }, { x: 860, y: 420 }, { x: 885, y: 560 }, { x: 960, y: 560 }]],
      wallArcs: [{ dashed: true, points: [{ x: 240, y: 130 }, { x: 278, y: 165 }, { x: 245, y: 205 }] }],
      contours: [
        [{ x: 140, y: 95 }, { x: 235, y: 120 }, { x: 310, y: 195 }],
        [{ x: 340, y: 470 }, { x: 445, y: 435 }, { x: 560, y: 465 }],
      ],
      barriers: [
        { id: "nen-hithoel-n", x: 865, y: 0, w: 95, h: 240, kind: "river", crossings: [{ x: 836, y: 285 }] },
        { id: "nen-hithoel-s", x: 865, y: 330, w: 95, h: 230, kind: "river", crossings: [{ x: 836, y: 285 }] },
      ],
      zones: [
        { id: "amon-hen-ruin", kind: "high-ground", label: "Amon Hen Seat", x: 235, y: 165, rx: 64, ry: 44 },
        { id: "parth-thicket-n", kind: "cover", label: "North Thicket", x: 420, y: 155, rx: 92, ry: 52 },
        { id: "parth-thicket-s", kind: "cover", label: "South Thicket", x: 420, y: 405, rx: 92, ry: 52 },
        { id: "parth-glade", kind: "cover", label: "Parth Galen Woods", x: 580, y: 280, rx: 78, ry: 58 },
      ],
      labels: [
        { text: "AMON HEN", x: 220, y: 90 },
        { text: "PARTH GALEN", x: 520, y: 46 },
        { text: "NEN HITHOEL", x: 920, y: 170, rotate: Math.PI / 2, tone: "water" },
      ],
    },
  },
  {
    id: "battle-helms-deep",
    title: "Battle of the Hornburg",
    dateLabel: "March 3–4, T.A. 3019",
    theater: "Helm's Deep & the Deeping Wall",
    briefing:
      "Through driving storm-rain, ten thousand Uruk-hai storm the Deeping Wall. Hold the breach with Rohirrim defenders and Westfold bowmen until Gandalf and Erkenbrand ride down the coomb at first light.",
    shadowBriefing:
      "March Saruman's Uruk-hai host up the Deeping Coomb under storm-dark skies. Shatter the Deeping Wall and break the Rohirrim garrison before Gandalf charges down from the east ridge at dawn.",
    victoryTitle: "First Light on the East",
    victoryEpilogue:
      "At dawn Théoden's horn sounded from the Hornburg as Gandalf and Erkenbrand charged into the valley, driving Saruman's host into the waiting Huorns.",
    defeatTitle: "The Deeping Wall Breached",
    defeatEpilogue:
      "Isengard's berserkers broke through the Hornburg gate before dawn. Intercept the Blasting-Fire Sapper before he reaches the southern culvert!",
    shadowVictoryTitle: "The Hornburg Shattered in Night",
    shadowVictoryEpilogue:
      "Isengard's blasting-fire and Uruk-hai pikemen carried the Deeping Wall, ending the line of Rohan's defense inside the Coomb.",
    shadowDefeatTitle: "Isengard Broken at Dawn",
    shadowDefeatEpilogue:
      "Gandalf's dawn charge and the Huorns trapped your army in the Deeping Coomb. Escort the Blasting-Fire Sapper to the culvert and rush the breach before Dawn!",
    bounds: { minX: 112, maxX: 896, minY: 34, maxY: 526 },
    objective: { mode: "defend", label: "Deeping Wall", x: 92, y: 280, radius: 32, maxHp: 340 },
    phase2TriggerSec: 22,
    phase2EarlyKillSec: 12,
    phase2Banner: "First Light on the East! Dawn blinds Isengard as Gandalf & Huorns descend!",
    setPiece: "helms-deep-breach",
    twistSummary:
      "Culvert Breach & Dawn: At 12s a fast Blasting-Fire Sapper sprints for the southern Deeping Wall culvert — slay him before impact or the wall blasts wide open! Phase II Dawn blinds Uruks.",
    shadowTwistSummary:
      "Escort the Blasting-Fire Sapper (spawns at 12s) to the southern culvert to blast open a breach in the Deeping Wall before Dawn blinds your army!",
    aiDoctrine: { free: "chokepoint-press", shadow: "siege-escort" },
    enemyAbilitySpecs: {
      free: {
        id: "hd-westfold-volley",
        label: "Westfold Rampart Volley",
        banner: "Rohirrim bowmen loose a storm-lit volley from the Deeping Wall!",
        effectKind: "arrow-volley",
        radius: 86,
        damage: 48,
        windupSec: 1.8,
        cooldownSec: 22,
        soundCue: "battle-volley",
      },
      shadow: {
        id: "hd-orthanc-fire",
        label: "Orthanc Blasting-Fire",
        banner: "Isengard hurls Orthanc fire-pots against the Deeping Wall!",
        effectKind: "fire-zone",
        radius: 80,
        damage: 50,
        windupSec: 1.8,
        cooldownSec: 22,
        soundCue: "battle-breach",
      },
    },
    abilityOverrides: {
      horn: {
        label: "Horn of Helm",
        effectKind: "surge",
        description: "+35% speed & attack damage for all defenders for 6s.",
        banner: "The Horn of Helm Hammerhand sounds in the Deep!",
      },
      "shield-wall": {
        label: "Deeping Brace",
        effectKind: "fortify",
        description:
          "Braces wall defenders (-45% dmg taken on Infantry, -25% on others, -25% speed) for 6s.",
        banner: "Hold the Deeping Wall! Dawn is near!",
      },
    },
    powerOverrides: {
      "heal-ring": {
        label: "Keep Provisions",
        effectKind: "heal-ring",
        description: "Restores +42% HP and rallies defenders along the Deeping ramparts.",
        banner: "Hornburg guards rally behind the stone parapet!",
      },
      "arrow-volley": {
        label: "Wall Volley",
        effectKind: "arrow-volley",
        effectSummary: "Target Area: 78 Damage to Uruk-hai",
        description: "Hornburg bowmen loose a storm-lit volley across the Deeping Coomb.",
        banner: "Hornburg Volley! Rohirrim shafts break the Uruk assault!",
        damage: 78,
        radius: 90,
      },
    },
    shadowAbilityOverrides: {
      horn: {
        label: "White-Hand Fury",
        effectKind: "frenzy",
        effectSummary: "Uruks: +45% Atk & +20% Spd · +15% Dmg Taken · 6s",
        description: "Drives Uruk-hai up the causeway in siege frenzy (+45% atk, +20% spd).",
        banner: "Ten thousand strong! Storm the Deeping Wall!",
      },
      "shield-wall": {
        label: "Pike Phalanx",
        effectKind: "fortify",
        description: "Locks Isengard shields and pikes (-45% dmg taken on Infantry) for 6s.",
        banner: "Raise pikes and shields against the horse-lords!",
      },
    },
    shadowPowerOverrides: {
      "arrow-volley": {
        label: "Blasting-Fire Bomb",
        effectKind: "fire-zone",
        effectSummary: "Target Area: 64 Fire Dmg + Burning Coomb (6s)",
        description: "Detonates Orthanc fire across the wall, burning defenders over 6s.",
        banner: "Saruman's fire erupts across the Deeping Wall!",
        radius: 82,
        damage: 64,
        cooldownSec: 27,
      },
    },
    startingCompanies: [
      { id: "rohirrim-wall-1", name: "Rohirrim Wall Guard I", shortName: "Wall I", side: "free", faction: "rohan", archetype: "infantry", unitProfileId: "rohan-wall-guard", x: 225, y: 195, facing: 0 },
      { id: "rohirrim-wall-2", name: "Rohirrim Wall Guard II", shortName: "Wall II", side: "free", faction: "rohan", archetype: "infantry", unitProfileId: "rohan-wall-guard", x: 225, y: 365, facing: 0 },
      { id: "hornburg-bowmen", name: "Hornburg Bowmen", shortName: "Westfold Bows", side: "free", faction: "rohan", archetype: "archers", unitProfileId: "rohan-bowmen", x: 162, y: 280, facing: 0 },
      { id: "uruk-pikemen-1", name: "Uruk-hai Pikemen I", shortName: "Uruks I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "uruk-pikemen", x: 655, y: 195, facing: Math.PI, hpScale: 0.92 },
      { id: "uruk-pikemen-2", name: "Uruk-hai Pikemen II", shortName: "Uruks II", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "uruk-pikemen", x: 660, y: 365, facing: Math.PI, hpScale: 0.92 },
      { id: "uruk-crossbows", name: "Isengard Crossbows", shortName: "Crossbows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "uruk-crossbows", x: 750, y: 280, facing: Math.PI, hpScale: 0.9 },
    ],
    phase2Companies: [
      { id: "gandalf-erkenbrand", name: "Gandalf & Erkenbrand", shortName: "Gandalf", side: "free", faction: "rohan", archetype: "cavalry", unitProfileId: "gandalf-shadowfax", isHero: true, x: 430, y: 48, facing: Math.PI / 2.2, initialTarget: { x: 525, y: 235 } },
      { id: "fangorn-huorns", name: "Huorn Wood", shortName: "Huorns", side: "free", faction: "free-peoples", archetype: "heavy", unitProfileId: "huorn-grove", x: 720, y: 508, facing: -Math.PI / 2, soldiers: 4, hpScale: 0.9, initialTarget: { x: 625, y: 340 } },
      { id: "uruk-berserkers", name: "Uruk Berserkers", shortName: "Berserkers", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "uruk-berserkers", x: 845, y: 278, facing: Math.PI, hpScale: 0.95 },
      { id: "uruk-breachers", name: "Sapper Assault", shortName: "Breachers", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "uruk-pikemen", x: 848, y: 175, facing: Math.PI, hpScale: 0.85 },
    ],
    terrain: {
      theme: "night",
      waterPolys: [[{ x: 96, y: 340 }, { x: 420, y: 325 }, { x: 760, y: 350 }, { x: 960, y: 332 }, { x: 960, y: 358 }, { x: 760, y: 376 }, { x: 420, y: 350 }, { x: 96, y: 365 }]],
      wallArcs: [
        { fill: "west", points: [{ x: 34, y: 20 }, { x: 76, y: 135 }, { x: 92, y: 245 }, { x: 92, y: 315 }, { x: 76, y: 425 }, { x: 34, y: 540 }] },
        { points: [{ x: 298, y: 24 }, { x: 300, y: 242 }] },
        { points: [{ x: 300, y: 318 }, { x: 298, y: 536 }] },
        { dashed: true, points: [{ x: 520, y: 36 }, { x: 558, y: 190 }, { x: 560, y: 370 }, { x: 522, y: 524 }] },
      ],
      roads: [[{ x: 92, y: 280 }, { x: 380, y: 278 }, { x: 760, y: 282 }, { x: 910, y: 280 }]],
      contours: [
        [{ x: 185, y: 76 }, { x: 325, y: 58 }, { x: 445, y: 82 }],
        [{ x: 195, y: 486 }, { x: 335, y: 504 }, { x: 455, y: 478 }],
      ],
      barriers: [
        { id: "deeping-wall-north", x: 286, y: 0, w: 28, h: 242, kind: "wall", crossings: [{ x: 300, y: 280 }] },
        { id: "deeping-culvert", x: 286, y: 318, w: 28, h: 112, kind: "wall", crossings: [{ x: 300, y: 280 }], breachId: "deeping-culvert" },
        { id: "deeping-wall-south", x: 286, y: 430, w: 28, h: 130, kind: "wall", crossings: [{ x: 300, y: 280 }] },
      ],
      zones: [
        { id: "hornburg-rampart", kind: "high-ground", label: "Deeping Rampart", x: 222, y: 280, rx: 48, ry: 120 },
        { id: "deeping-stream-mire", kind: "mire", label: "Deeping Stream", x: 530, y: 350, rx: 135, ry: 30 },
      ],
      labels: [
        { text: "HORNBURG", x: 44, y: 74 },
        { text: "DEEPING WALL", x: 300, y: 20 },
        { text: "DEEPING COOMB", x: 520, y: 44 },
        { text: "HELM'S DIKE", x: 575, y: 520 },
      ],
    },
  },
  {
    id: "destruction-isengard",
    title: "Last March of the Ents",
    dateLabel: "March 2–3, T.A. 3019",
    theater: "Ring of Isengard & Nan Curunír",
    briefing:
      "Treebeard and the awakened shepherds of Fangorn descend upon Orthanc. Smash Saruman's garrison and breach the Ring of Isengard as the Ents break the dams of the River Isen.",
    shadowBriefing:
      "Defend the Ring of Isengard and Saruman's furnaces against Treebeard's enraged Ents and Huorns. Guard the Northern Isen Dam and kite the slow giant tree-shepherds through Orthanc's fire-pits.",
    victoryTitle: "The Furnaces of Orthanc Drowned",
    victoryEpilogue:
      "Torn masonry tumbled into swirling floodwaters as the River Isen flooded the pits of Isengard, trapping Saruman inside black Orthanc.",
    defeatTitle: "Check Before the Ring",
    defeatEpilogue:
      "Saruman's crossbows and fire-pits drove the Ents back toward Fangorn. Smash the Northern Isen Dam to flood the fire-pits and crack Orthanc's Ring!",
    shadowVictoryTitle: "Fangorn Checked Before Orthanc",
    shadowVictoryEpilogue:
      "Isengard's crossbows, fire-pits, and Warg packs felled the advancing Ents before the Ringwall, keeping Orthanc's forges burning.",
    shadowDefeatTitle: "Isengard Drowned Beneath the Isen",
    shadowDefeatEpilogue:
      "The Ents broke the northern sluices and drowned Orthanc's pits beneath the River Isen. Defend the Northern Dam and keep Ents inside the fire-pits!",
    bounds: { minX: 48, maxX: 878, minY: 36, maxY: 524 },
    objective: { mode: "assault", label: "Ring of Isengard", x: 782, y: 280, radius: 38, maxHp: 300 },
    phase2TriggerSec: 18,
    phase2EarlyKillSec: 10,
    phase2Banner: "Ent reinforcements march from Fangorn as Isengard's Warg pack sallies!",
    setPiece: "isengard-dam",
    twistSummary:
      "Break the Northern Dam! Right-click or boulder-strike the Isen Northern Dam (north river) to unleash a sweeping Flood Wave — drowning fire-pits, blasting enemies, and cracking Orthanc's Ring!",
    shadowTwistSummary:
      "Defend the Northern Isen Dam! As long as the Dam stands, Orthanc's burning Fire-Pits scorch advancing Ents while Crossbows pierce their bark.",
    aiDoctrine: { free: "chokepoint-press", shadow: "skirmish-kite" },
    enemyAbilitySpecs: {
      free: {
        id: "isengard-boulder-throw",
        label: "Entish Boulder Throw",
        banner: "Fangorn stone-hurlers hoist Orthanc masonry at the garrison!",
        effectKind: "siege-boulders",
        radius: 80,
        damage: 56,
        windupSec: 1.8,
        cooldownSec: 21,
        soundCue: "battle-breach",
      },
      shadow: {
        id: "isengard-firepit-blast",
        label: "Orthanc Fire-Pit Blast",
        banner: "Saruman's vents erupt beneath the marching shepherds of Fangorn!",
        effectKind: "fire-zone",
        radius: 84,
        damage: 54,
        windupSec: 1.8,
        cooldownSec: 21,
        soundCue: "battle-breach",
      },
    },
    structures: [
      { id: "isen-dam", label: "Isen Dam", kind: "dam", side: "shadow", x: 484, y: 92, radius: 22, maxHp: 180 },
    ],
    abilityOverrides: {
      horn: {
        label: "Ent-draught",
        effectKind: "frenzy",
        effectSummary: "Ents: +45% Atk & +20% Spd · +15% Dmg Taken · 6s",
        description: "Awakens Fangorn wrath (+45% attack, +20% speed, +15% dmg taken) for 6s.",
        banner: "Hoom, hom! To Isengard with doom!",
      },
      "shield-wall": {
        label: "Iron Bark",
        effectKind: "fortify",
        description: "Hardens bark & root (-45% dmg taken on Infantry, -25% on others) for 6s.",
        banner: "Iron Bark! Endure Saruman's fire and bolts!",
      },
    },
    powerOverrides: {
      "heal-ring": {
        label: "Entwash Spring",
        effectKind: "heal-ring",
        description: "Cool mountain waters restore +42% HP to Ents and Huorns.",
        banner: "Clear waters of Fangorn renew the ancient shepherds!",
      },
      "arrow-volley": {
        label: "Boulder Hail",
        effectKind: "siege-boulders",
        effectSummary: "Target Area: 92 Siege & Structure Dmg",
        description: "Ents hurl shattering boulders crushing Orthanc's defenders, Ring, and Dam.",
        banner: "Hoom! Shattered stone rains upon Orthanc!",
        radius: 82,
        damage: 92,
        cooldownSec: 27,
      },
    },
    shadowAbilityOverrides: {
      horn: {
        label: "Voice of Saruman",
        effectKind: "dread-howl",
        effectSummary: "Sows Doubt: -25% Ent Atk & -20% Spd · 6s",
        description: "Saruman's voice slows and weakens nearby Ents (-25% atk, -20% spd) for 6s.",
        banner: "Saruman speaks from Orthanc! Doubt slows the Fangorn host!",
      },
      "shield-wall": {
        label: "Orthanc Steel",
        effectKind: "fortify",
        description: "Braces Isengard's wall guard (-45% dmg taken on Infantry) for 6s.",
        banner: "Hold the Ringwall and guard the Isen sluices!",
      },
    },
    shadowPowerOverrides: {
      "arrow-volley": {
        label: "Fire-Pit Blast",
        effectKind: "fire-zone",
        effectSummary: "Target Area: 66 Flame Dmg + Burning Pits (7s)",
        description: "Vents Orthanc fire beneath Treebeard's feet, searing Ents over 7s.",
        banner: "Saruman's fire-pits erupt across Nan Curunír!",
        radius: 85,
        damage: 66,
      },
    },
    startingCompanies: [
      { id: "treebeard-quickbeam", name: "Treebeard & Quickbeam", shortName: "Ents", side: "free", faction: "free-peoples", archetype: "heavy", unitProfileId: "treebeard-ents", isHero: true, x: 255, y: 235, facing: 0, soldiers: 4, hpScale: 1.2 },
      { id: "huorn-grove", name: "Huorn Grove", shortName: "Huorns", side: "free", faction: "free-peoples", archetype: "infantry", unitProfileId: "huorn-grove", x: 245, y: 355, facing: 0, hpScale: 1.15 },
      { id: "ent-stone-hurlers", name: "Stone-Hurlers", shortName: "Stones", side: "free", faction: "free-peoples", archetype: "archers", unitProfileId: "ent-stone-hurlers", x: 165, y: 285, facing: 0, soldiers: 5, hpScale: 1.15 },
      { id: "isengard-orcs", name: "Isengard Garrison", shortName: "Orcs", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 615, y: 175, facing: Math.PI, hpScale: 0.88 },
      { id: "dunland-raiders", name: "Dunland Guard", shortName: "Dunlendings", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "dunland-guard", x: 615, y: 385, facing: Math.PI, hpScale: 0.88 },
      { id: "orthanc-crossbows", name: "Orthanc Crossbows", shortName: "Crossbows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "uruk-crossbows", x: 742, y: 280, facing: Math.PI, hpScale: 0.85 },
    ],
    phase2Companies: [
      { id: "isen-flood-ents", name: "River Isen Surge", shortName: "Flood Ents", side: "free", faction: "free-peoples", archetype: "heavy", unitProfileId: "ent-flood", x: 415, y: 54, facing: Math.PI / 4, soldiers: 3, hpScale: 1.0, initialTarget: { x: 484, y: 92 } },
      { id: "saruman-wargs", name: "Isengard Warg Pack", shortName: "Wargs", side: "shadow", faction: "shadow", archetype: "cavalry", unitProfileId: "warg-riders", x: 835, y: 470, facing: -Math.PI * 0.75, hpScale: 0.85 },
    ],
    terrain: {
      theme: "flood",
      waterPolys: [[{ x: 465, y: 0 }, { x: 505, y: 0 }, { x: 492, y: 240 }, { x: 515, y: 560 }, { x: 472, y: 560 }, { x: 458, y: 250 }]],
      wallArcs: [{ fill: "closed", points: [{ x: 710, y: 215 }, { x: 782, y: 185 }, { x: 855, y: 215 }, { x: 882, y: 280 }, { x: 855, y: 345 }, { x: 782, y: 375 }, { x: 710, y: 345 }, { x: 682, y: 280 }] }],
      roads: [[{ x: 120, y: 280 }, { x: 480, y: 280 }, { x: 782, y: 280 }]],
      contours: [[{ x: 120, y: 110 }, { x: 240, y: 80 }, { x: 340, y: 118 }]],
      barriers: [
        { id: "isen-river-mid", x: 466, y: 128, w: 36, h: 110, kind: "river", crossings: [{ x: 484, y: 280 }, { x: 484, y: 92 }] },
        { id: "isen-river-south", x: 466, y: 324, w: 36, h: 236, kind: "river", crossings: [{ x: 484, y: 280 }] },
        { id: "orthanc-ring-n", x: 686, y: 152, w: 28, h: 86, kind: "wall", crossings: [{ x: 695, y: 280 }], breachId: "isengard-flood-breach" },
        { id: "orthanc-ring-s", x: 686, y: 322, w: 28, h: 86, kind: "wall", crossings: [{ x: 695, y: 280 }], breachId: "isengard-flood-breach" },
      ],
      zones: [
        { id: "fangorn-cover", kind: "cover", label: "Fangorn Edge", x: 210, y: 175, rx: 82, ry: 52 },
        { id: "orthanc-fire-n", kind: "hazard", label: "Fire-Pits", x: 625, y: 210, rx: 52, ry: 32, linkedStructureId: "isen-dam", affectsSide: "free" },
        { id: "orthanc-fire-s", kind: "hazard", label: "Fire-Pits", x: 625, y: 350, rx: 52, ry: 32, linkedStructureId: "isen-dam", affectsSide: "free" },
      ],
      labels: [
        { text: "FANGORN APPROACH", x: 170, y: 48 },
        { text: "RIVER ISEN", x: 440, y: 95, rotate: Math.PI / 2, tone: "water" },
        { text: "ORTHANC", x: 782, y: 405 },
      ],
    },
  },
  {
    id: "fall-osgiliath",
    title: "Fall of Osgiliath",
    dateLabel: "March 11–12, T.A. 3019",
    theater: "Ruined Bridges of the Anduin",
    briefing:
      "Morgul legions cross the River Anduin under cover of darkness. Hold the ruined West Bank for 50 seconds with Faramir's Rangers and Gondor's garrison while covering the retreat toward Minas Tirith.",
    shadowBriefing:
      "Lead the Witch-king's river vanguard across the shattered bridges of Osgiliath. Overwhelm Faramir's Rangers and Gondor's West Bank garrison before the 50-second retreat window closes.",
    victoryTitle: "Ordered Retreat to the Causeway",
    victoryEpilogue:
      "Faramir's Rangers bled the vanguard across every broken arch before drawing back in good order toward the Rammas Echor.",
    defeatTitle: "Shattered on the West Bank",
    defeatEpilogue:
      "Morgul rafts and Haradrim bowmen overwhelmed the shattered piers before the garrison could withdraw.",
    shadowVictoryTitle: "Osgiliath Swept Clean",
    shadowVictoryEpilogue:
      "Morgul blades and Haradrim arrows crushed the West Bank garrison in the dark, clearing the Great Road straight to the Pelennor.",
    shadowDefeatTitle: "Gondor's Retreat Holds",
    shadowDefeatEpilogue:
      "Faramir's Rangers slipped back toward the Causeway intact before your siege troll could close. Escort the Morgul Rafts across both river flanks!",
    bounds: { minX: 60, maxX: 896, minY: 36, maxY: 524 },
    objective: { mode: "survive", label: "West Bank", x: 220, y: 280, radius: 52, surviveSec: 50, holdZone: true },
    phase2TriggerSec: 25,
    phase2EarlyKillSec: 16,
    phase2Banner: "Morgul rafts swarm ashore with Haradrim bowmen and a Siege Troll!",
    setPiece: "osgiliath-rafts",
    twistSummary:
      "Broken Bridges & Morgul Rafts: deep Anduin water forces foot Orcs onto the central span while Morgul Rafts row across the north & south river! Sink rafts before they disembark.",
    shadowTwistSummary:
      "Double Crossing: push across the central bridge while northern & southern Morgul Rafts ferry fresh Orc assault waves onto Faramir's flanks!",
    aiDoctrine: { free: "chokepoint-press", shadow: "encircle" },
    enemyAbilitySpecs: {
      free: {
        id: "osgiliath-faramir-ambush",
        label: "Faramir's Ambush Volley",
        banner: "Hidden Ithilien Rangers loose armor-piercing arrows from the ruined arches!",
        effectKind: "pierce-barrage",
        radius: 80,
        damage: 50,
        windupSec: 1.7,
        cooldownSec: 21,
        soundCue: "battle-volley",
      },
      shadow: {
        id: "osgiliath-morgul-barrage",
        label: "Morgul River Barrage",
        banner: "Black-fletched shafts rain from the eastern bank of Osgiliath!",
        effectKind: "arrow-volley",
        radius: 84,
        damage: 48,
        windupSec: 1.8,
        cooldownSec: 21,
        soundCue: "battle-volley",
      },
    },
    abilityOverrides: {
      horn: {
        label: "Ithilien Volley",
        effectKind: "surge",
        description: "+35% speed & attack damage for Faramir's garrison for 6s.",
        banner: "Loose! Hold the broken quays!",
      },
      "shield-wall": {
        label: "Hold the Ruins",
        effectKind: "fortify",
        description: "Braces defenders in stone cover (-45% dmg taken on Infantry, -25% on others) for 6s.",
        banner: "Stand to the ruined arches!",
      },
    },
    powerOverrides: {
      "heal-ring": {
        label: "Steward's Balm",
        effectKind: "heal-ring",
        description: "Restores +42% HP and rallies Gondor's West Bank garrison.",
        banner: "Faramir rallies the Tower Guard amid the rubble!",
      },
      "arrow-volley": {
        label: "Ambush Volley",
        effectKind: "pierce-barrage",
        effectSummary: "Target Area: 82 Armor-Piercing Dmg",
        description: "Hidden Ithilien rangers loose armor-piercing shafts across the quays & rafts.",
        banner: "Ambush Volley! Ithilien shafts strike from the ruins!",
        damage: 82,
      },
    },
    shadowAbilityOverrides: {
      horn: {
        label: "Morgul Advance",
        effectKind: "frenzy",
        effectSummary: "Allies: +45% Atk & +20% Spd · +15% Dmg Taken · 6s",
        description: "Drives Morgul raiders and oarsmen across the Anduin (+45% atk, +20% spd).",
        banner: "Drive them from the West Bank! Minas Morgul strikes!",
      },
      "shield-wall": {
        label: "Shadow of Gothmog",
        effectKind: "dread-howl",
        effectSummary: "Nearby Foes: -25% Attack & -20% Spd · 6s",
        description: "Projects Morgul terror across the ruins (-25% atk, -20% spd) for 6s.",
        banner: "Fear grips the shattered arches of Osgiliath!",
      },
    },
    startingCompanies: [
      { id: "osgiliath-guard-1", name: "Osgiliath Garrison I", shortName: "Garrison I", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "gondor-guard", x: 300, y: 205, facing: 0, hpScale: 1.75 },
      { id: "osgiliath-guard-2", name: "Osgiliath Garrison II", shortName: "Garrison II", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "gondor-guard", x: 300, y: 355, facing: 0, hpScale: 1.75 },
      { id: "faramir-rangers", name: "Faramir's Rangers", shortName: "Faramir", side: "free", faction: "gondor", archetype: "archers", unitProfileId: "faramir-rangers", isHero: true, x: 185, y: 280, facing: 0, hpScale: 1.65 },
      { id: "morgul-rafts-1", name: "Morgul Vanguard I", shortName: "Morgul I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 690, y: 205, facing: Math.PI, hpScale: 0.65 },
      { id: "morgul-rafts-2", name: "Morgul Vanguard II", shortName: "Morgul II", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 690, y: 355, facing: Math.PI, hpScale: 0.65 },
      { id: "morgul-skirmishers", name: "Morgul Skirmishers", shortName: "Skirmish", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "orc-archers", x: 765, y: 280, facing: Math.PI, hpScale: 0.7 },
    ],
    phase2Companies: [
      { id: "haradrim-osgiliath", name: "Haradrim Bowmen", shortName: "Harad Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "haradrim-bowmen", x: 838, y: 405, facing: Math.PI, hpScale: 0.65 },
      { id: "gothmog-troll", name: "Morgul Siege Troll", shortName: "Troll", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "olog-hai-troll", x: 838, y: 278, facing: Math.PI, hpScale: 0.68 },
      { id: "morgul-assault", name: "Morgul Assault", shortName: "Assault", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 838, y: 155, facing: Math.PI, hpScale: 0.65 },
    ],
    terrain: {
      theme: "night",
      waterPolys: [[{ x: 520, y: 0 }, { x: 615, y: 0 }, { x: 600, y: 220 }, { x: 625, y: 380 }, { x: 595, y: 560 }, { x: 505, y: 560 }, { x: 532, y: 320 }]],
      wallArcs: [
        { dashed: true, points: [{ x: 220, y: 90 }, { x: 265, y: 165 }, { x: 255, y: 385 }, { x: 215, y: 470 }] },
        { dashed: true, points: [{ x: 705, y: 100 }, { x: 680, y: 210 }, { x: 690, y: 370 }, { x: 720, y: 465 }] },
      ],
      roads: [[{ x: 40, y: 280 }, { x: 515, y: 280 }], [{ x: 615, y: 280 }, { x: 920, y: 280 }]],
      barriers: [
        { id: "anduin-north", x: 526, y: 0, w: 84, h: 244, kind: "river", crossings: [{ x: 568, y: 280 }] },
        { id: "anduin-south", x: 526, y: 316, w: 84, h: 244, kind: "river", crossings: [{ x: 568, y: 280 }] },
      ],
      zones: [
        { id: "osgiliath-ruins-n", kind: "cover", label: "West Ruins N.", x: 280, y: 195, rx: 64, ry: 48 },
        { id: "osgiliath-ruins-s", kind: "cover", label: "West Ruins S.", x: 280, y: 365, rx: 64, ry: 48 },
        { id: "anduin-shallows-n", kind: "mire", label: "Bank Mud", x: 485, y: 120, rx: 40, ry: 52 },
        { id: "anduin-shallows-s", kind: "mire", label: "Bank Mud", x: 485, y: 440, rx: 40, ry: 52 },
      ],
      labels: [
        { text: "WEST OSGILIATH", x: 220, y: 48 },
        { text: "RIVER ANDUIN", x: 566, y: 165, rotate: Math.PI / 2, tone: "water" },
        { text: "EAST BANK", x: 775, y: 48 },
      ],
    },
  },
  {
    id: "battle-pelennor",
    title: "Battle of the Pelennor Fields",
    dateLabel: "March 15, T.A. 3019",
    theater: "Before the Great Gate of Minas Tirith",
    briefing:
      "The Dawnless Day lies heavy over the Pelennor. Hold the Great Gate of Minas Tirith with the Tower Guard and Citadel Archers against the Morgul vanguard until the Horns of Rohan sound from the north.",
    shadowBriefing:
      "Lead the Witch-king's Morgul legions across the Pelennor Fields under the Dawnless Day. Batter down the Great Gate of Minas Tirith with Grond and crush the Tower Guard before Théoden's Rohirrim break your flank.",
    victoryTitle: "Dawn Breaks Over the Pelennor",
    victoryEpilogue:
      "Théoden's riders and Gondor's shield-wall shattered the hosts of Mordor upon the green fields. Though hard-bought, the White City stands unbroken.",
    defeatTitle: "The Great Gate Falls",
    defeatEpilogue:
      "The legions of Minas Morgul and Grond breached the shattered gate and swept across the lower circle. Sally out to smash Grond and hold the Pelennor anew.",
    shadowVictoryTitle: "The Great Gate Shattered",
    shadowVictoryEpilogue:
      "Beneath Grond's iron blows and Morgul steel, the Great Gate fell and the White City lay open to Barad-dûr's host.",
    shadowDefeatTitle: "Morgul Broken on the Pelennor",
    shadowDefeatEpilogue:
      "The Horns of Rohan and Gondor's sortie shattered your vanguard before the Great Gate. Screen Grond along the Pelennor Road and break the Rohirrim charge.",
    bounds: { minX: 108, maxX: 882, minY: 34, maxY: 526 },
    objective: { mode: "defend", label: "Great Gate", x: 86, y: 280, radius: 30, maxHp: 320 },
    phase2TriggerSec: 22,
    phase2EarlyKillSec: 12,
    phase2Banner:
      "Horns of Rohan! Éoreds ride from the north as Grond & the Witch-king take the field!",
    setPiece: "pelennor-grond",
    twistSummary:
      "Grond the Battering Ram advances down Pelennor Road at 10s! Grond resists 55% of arrow fire — intercept it in melee & flank Mordor with Théoden's Rohirrim!",
    shadowTwistSummary:
      "Escort Grond down the Pelennor Road! Screen the ram from melee sorties while the Witch-king's Dread Aura suppresses Rohan's northern cavalry charge.",
    aiDoctrine: { free: "flank-ambush", shadow: "siege-escort" },
    enemyAbilitySpecs: {
      free: {
        id: "pelennor-citadel-volley",
        label: "Citadel Rain",
        banner: "Citadel Archers loose a storm of shafts from Minas Tirith's walls!",
        effectKind: "arrow-volley",
        radius: 86,
        damage: 48,
        windupSec: 1.8,
        cooldownSec: 22,
        soundCue: "battle-volley",
      },
      shadow: {
        id: "pelennor-black-breath",
        label: "Witch-king's Black Breath",
        banner: "Dread terror sweeps out from the Lord of the Nazgûl across the Pelennor!",
        effectKind: "dread-miasma",
        radius: 90,
        damage: 46,
        windupSec: 1.8,
        cooldownSec: 22,
        soundCue: "battle-dread",
      },
    },
    powerOverrides: {
      "arrow-volley": {
        label: "Citadel Volley",
        effectKind: "arrow-volley",
        description: "Citadel archers rain a concentrated volley upon the targeted field.",
        banner: "Citadel Volley! White-fletched shafts darken the Pelennor!",
        damage: 76,
      },
    },
    shadowAbilityOverrides: {
      horn: {
        label: "Grond's Advance",
        effectKind: "frenzy",
        effectSummary: "Allies: +45% Atk & +20% Spd · +15% Dmg Taken · 6s",
        description: "Drives Grond and Mordor hosts forward (+45% attack, +20% speed) for 6s.",
        banner: "Grond! Grond! The Great Gate shall tremble!",
      },
      "shield-wall": {
        label: "Nazgûl Dread",
        effectKind: "dread-howl",
        effectSummary: "Nearby Foes: -25% Attack & -20% Spd · 6s",
        description: "Unleashes the Black Breath, weakening nearby Free Peoples companies for 6s.",
        banner: "Fell terror descends upon the defenders of the White City!",
      },
    },
    shadowPowerOverrides: {
      "arrow-volley": {
        label: "Morgul Siege Rain",
        effectKind: "arrow-volley",
        description: "Haradrim and Morgul bowmen loose a dark hail across the defenders.",
        banner: "Morgul Volley! Shadow shafts darken the White City's wall!",
        damage: 76,
      },
    },
    startingCompanies: [
      { id: "gondor-guard-1", name: "Gondor Guard I", shortName: "Guard I", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "gondor-guard", x: 230, y: 205, facing: 0 },
      { id: "gondor-guard-2", name: "Gondor Guard II", shortName: "Guard II", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "gondor-guard", x: 230, y: 355, facing: 0 },
      { id: "citadel-archers", name: "Citadel Archers", shortName: "Archers", side: "free", faction: "gondor", archetype: "archers", unitProfileId: "citadel-archers", x: 158, y: 280, facing: 0 },
      { id: "morgul-orcs-1", name: "Morgul Orcs I", shortName: "Orcs I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 645, y: 195, facing: Math.PI, hpScale: 0.85 },
      { id: "morgul-orcs-2", name: "Morgul Orcs II", shortName: "Orcs II", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 655, y: 365, facing: Math.PI, hpScale: 0.85 },
      { id: "morgul-archers", name: "Morgul Archers", shortName: "Orc Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "orc-archers", x: 745, y: 280, facing: Math.PI, hpScale: 0.95 },
    ],
    phase2Companies: [
      { id: "rohirrim-theoden", name: "Éored of Théoden", shortName: "Théoden", side: "free", faction: "rohan", archetype: "cavalry", unitProfileId: "theoden-riders", isHero: true, x: 345, y: 48, facing: Math.PI / 2.6, initialTarget: { x: 470, y: 215 } },
      { id: "rohirrim-eomer", name: "Riders of Éomer", shortName: "Éomer", side: "free", faction: "rohan", archetype: "cavalry", unitProfileId: "eomer-riders", isHero: true, x: 470, y: 48, facing: Math.PI / 2.2, initialTarget: { x: 590, y: 245 } },
      { id: "olog-hai-troll", name: "Olog-hai Siege Troll", shortName: "Troll", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "olog-hai-troll", x: 845, y: 278, facing: Math.PI, hpScale: 0.95 },
      { id: "witch-king-pelennor", name: "The Witch-king", shortName: "Witch-king", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "witch-king", isHero: true, x: 845, y: 175, facing: Math.PI, soldiers: 2, hpScale: 0.88 },
      { id: "haradrim-bowmen", name: "Haradrim Bowmen", shortName: "Harad Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "haradrim-bowmen", x: 845, y: 392, facing: Math.PI, hpScale: 0.9 },
    ],
    terrain: {
      theme: "meadow",
      waterPolys: [
        [{ x: 960, y: 0 }, { x: 912, y: 0 }, { x: 894, y: 120 }, { x: 904, y: 248 }, { x: 892, y: 380 }, { x: 916, y: 560 }, { x: 960, y: 560 }],
      ],
      wallArcs: [
        { fill: "west", points: [{ x: 34, y: 20 }, { x: 66, y: 112 }, { x: 86, y: 242 }, { x: 86, y: 318 }, { x: 66, y: 448 }, { x: 34, y: 540 }] },
        { dashed: true, points: [{ x: 540, y: 36 }, { x: 585, y: 155 }, { x: 602, y: 278 }, { x: 584, y: 405 }, { x: 542, y: 525 }] },
      ],
      roads: [[{ x: 86, y: 280 }, { x: 265, y: 280 }, { x: 465, y: 274 }, { x: 690, y: 282 }, { x: 878, y: 280 }]],
      contours: [
        [{ x: 280, y: 88 }, { x: 340, y: 72 }, { x: 410, y: 84 }, { x: 458, y: 108 }],
        [{ x: 315, y: 468 }, { x: 382, y: 446 }, { x: 448, y: 454 }, { x: 492, y: 478 }],
        [{ x: 685, y: 112 }, { x: 742, y: 96 }, { x: 798, y: 118 }],
      ],
      zones: [
        { id: "pelennor-north-rise", kind: "high-ground", label: "North Pelennor", x: 375, y: 104, rx: 92, ry: 40 },
        { id: "rammas-ruins", kind: "cover", label: "Rammas Ruins", x: 580, y: 280, rx: 46, ry: 88 },
        { id: "pelennor-floodplain", kind: "mire", label: "Anduin Silt", x: 825, y: 465, rx: 52, ry: 44 },
      ],
      labels: [
        { text: "MINAS TIRITH", x: 42, y: 68 },
        { text: "PELENNOR FIELDS", x: 460, y: 44 },
        { text: "RAMMAS ECHOR", x: 588, y: 520 },
        { text: "OSGILIATH FORD", x: 834, y: 256 },
        { text: "RIVER ANDUIN", x: 932, y: 165, rotate: Math.PI / 2, tone: "water" },
      ],
    },
  },
  {
    id: "battle-morannon",
    title: "Battle of the Morannon",
    dateLabel: "March 25, T.A. 3019",
    theater: "Slag-hills before the Black Gate",
    briefing:
      "Outnumbered before the Teeth of Mordor, hold the Twin Slag-hills for 55 seconds so Sauron's Eye stays fixed upon your banners while Frodo and Sam reach the Cracks of Doom.",
    shadowBriefing:
      "Unleash Mordor's hosts from the Teeth of the Black Gate! Seize the Twin Slag-hills to stall Frodo's Mount Doom clock and crush the outnumbered Captains of the West.",
    victoryTitle: "The Ring Perishes in Fire",
    victoryEpilogue:
      "Just as the Nazgûl stooped and Olog-hai pressed the twin rings, Mount Doom thundered—the Black Gate collapsed, the Great Eagles soared south toward Orodruin, and the long peace of King Elessar's reign dawned across Middle-earth.",
    defeatTitle: "The Captains of the West Fall",
    defeatEpilogue:
      "Mordor's endless legions broke the twin hills before Frodo could reach Sammath Naur. Keep squads on both Slag-Hills and scatter before Sauron's Gaze strikes!",
    shadowVictoryTitle: "The Last Host Broken at the Gate",
    shadowVictoryEpilogue:
      "Sauron's Olog-hai and Easterlings overran the Slag-hills in overwhelming numbers, extinguishing the final muster of Gondor and Rohan.",
    shadowDefeatTitle: "Mount Doom Erupts!",
    shadowDefeatEpilogue:
      "The Captains of the West held the Slag-hills and bought the Ring-bearer his final hour! Contest both hills early with Olog-hai shock before time expires.",
    bounds: { minX: 48, maxX: 850, minY: 36, maxY: 524 },
    objective: { mode: "survive", label: "Mount Doom Clock", x: 265, y: 280, radius: 46, surviveSec: 55, holdZone: true },
    phase2TriggerSec: 26,
    phase2EarlyKillSec: 16,
    phase2Banner: "The Eagles are coming! Gwaihir dives from the north as Olog-hai Trolls encircle the hills!",
    setPiece: "morannon-gaze",
    twistSummary:
      "Twin Slag-Hills & Sauron's Gaze: Hold BOTH hills to speed Frodo's clock (1.25×); losing both stalls it! Dodge Sauron's crimson Gaze beam and break encirclement with flying Eagles.",
    shadowTwistSummary:
      "Capture the Twin Slag-Hills to halt Frodo's Mount Doom clock! Sauron's Gaze telegraphs strikes onto clustered West companies every 16s.",
    aiDoctrine: { free: "chokepoint-press", shadow: "encircle" },
    enemyAbilitySpecs: {
      free: {
        id: "morannon-eagle-ai",
        label: "Gwaihir's Dive",
        banner: "The Great Eagles stoop out of the northern smoke!",
        effectKind: "eagle-swoop",
        radius: 88,
        damage: 52,
        windupSec: 1.7,
        cooldownSec: 21,
        soundCue: "battle-horn",
      },
      shadow: {
        id: "morannon-sauron-gaze",
        label: "Sauron's Lidless Gaze",
        banner: "The Lidless Eye fixes upon the Slag-hills — scatter before its beam!",
        effectKind: "sauron-gaze",
        radius: 88,
        damage: 56,
        windupSec: 2.0,
        cooldownSec: 16,
        soundCue: "battle-dread",
      },
    },
    controlPoints: [
      { id: "slag-hill-north", label: "North Slag-Hill", x: 265, y: 175, radius: 46, initialOwner: "free" },
      { id: "slag-hill-south", label: "South Slag-Hill", x: 265, y: 385, radius: 46, initialOwner: "free" },
    ],
    abilityOverrides: {
      horn: {
        label: "For Frodo!",
        effectKind: "surge",
        effectSummary: "Allies: +35% Speed & Attack + Immune to Dread · 6s",
        description: "Inspires the Men of the West (+35% atk & speed, clears Dread) for 6s.",
        banner: "For Frodo! Hold Sauron's gaze upon the Gate!",
      },
      "shield-wall": {
        label: "Twin Rings",
        effectKind: "fortify",
        description: "Braces the Captains' circles (-45% dmg taken on Infantry, -25% on others) for 6s.",
        banner: "Stand firm upon the Slag-hills!",
      },
    },
    powerOverrides: {
      "heal-ring": {
        label: "Hope of the West",
        effectKind: "heal-ring",
        description: "Restores +42% HP and rallies the Captains holding the Twin Hills.",
        banner: "Aragorn's banner shines beneath the dark sky of Mordor!",
      },
      "arrow-volley": {
        label: "Eagle Strike",
        effectKind: "eagle-swoop",
        effectSummary: "Target Area: 82 Dive Dmg + Knockback",
        description: "Great Eagles stoop from the clouds, smashing and knocking back Mordor's legions.",
        banner: "The Eagles! Gwaihir dives upon the Black Gate's vanguard!",
        radius: 92,
        damage: 82,
        cooldownSec: 28,
      },
    },
    shadowAbilityOverrides: {
      horn: {
        label: "Mouth of Sauron",
        effectKind: "dread-howl",
        effectSummary: "Despair: -25% Foe Atk & -20% Spd · 6s",
        description: "Projects the Dark Lord's terror across the Slag-hills (-25% atk, -20% spd).",
        banner: "None shall pass the Teeth of Mordor! Despair upon the West!",
      },
      "shield-wall": {
        label: "Teeth of Mordor",
        effectKind: "frenzy",
        effectSummary: "Mordor: +45% Atk & +20% Spd · +15% Dmg Taken · 6s",
        description: "Drives Easterlings and Olog-hai up the hills in overwhelming frenzy.",
        banner: "Pour forth from the Black Gate! Sweep the Slag-hills clean!",
      },
    },
    shadowPowerOverrides: {
      "arrow-volley": {
        label: "Eye's Scorching Gaze",
        effectKind: "fire-zone",
        effectSummary: "Target Area: 66 Lidless Fire + Scorch (7s)",
        description: "Channels Barad-dûr's scorching malice onto the targeted Slag-hill.",
        banner: "The Eye burns down upon the Captains of the West!",
        radius: 88,
        damage: 66,
      },
    },
    startingCompanies: [
      { id: "gondor-host-m", name: "Host of Gondor", shortName: "Gondor", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "gondor-guard", x: 295, y: 185, facing: 0, hpScale: 1.7 },
      { id: "ithilien-rangers-m", name: "Rangers & Archers", shortName: "Rangers", side: "free", faction: "gondor", archetype: "archers", unitProfileId: "ithilien-rangers", x: 205, y: 280, facing: 0, hpScale: 1.65 },
      { id: "eomer-riders-m", name: "Riders of Éomer", shortName: "Éomer", side: "free", faction: "rohan", archetype: "cavalry", unitProfileId: "eomer-riders", isHero: true, x: 295, y: 380, facing: 0, hpScale: 1.6 },
      { id: "morannon-orcs-1", name: "Morannon Guard I", shortName: "Mordor I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 665, y: 195, facing: Math.PI, hpScale: 0.68 },
      { id: "morannon-orcs-2", name: "Morannon Guard II", shortName: "Mordor II", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 665, y: 365, facing: Math.PI, hpScale: 0.68 },
      { id: "easterling-bows", name: "Easterling Bowmen", shortName: "Rhûn Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "easterling-bowmen", x: 750, y: 280, facing: Math.PI, hpScale: 0.68 },
    ],
    phase2Companies: [
      { id: "great-eagles-morannon", name: "Great Eagles", shortName: "Eagles", side: "free", faction: "free-peoples", archetype: "cavalry", unitProfileId: "great-eagles", x: 465, y: 50, facing: Math.PI / 2, soldiers: 5, hpScale: 1.3, initialTarget: { x: 560, y: 260 } },
      { id: "morannon-trolls", name: "Olog-hai Trolls", shortName: "Olog-hai", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "olog-hai-troll", x: 825, y: 278, facing: Math.PI, hpScale: 0.72 },
      { id: "morgul-north", name: "Black Gate Flank N.", shortName: "Flank N.", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 815, y: 120, facing: Math.PI, hpScale: 0.66 },
      { id: "morgul-south", name: "Black Gate Flank S.", shortName: "Flank S.", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 815, y: 440, facing: Math.PI, hpScale: 0.66 },
    ],
    terrain: {
      theme: "ash",
      wallArcs: [{ fill: "east", points: [{ x: 920, y: 18 }, { x: 882, y: 140 }, { x: 862, y: 280 }, { x: 882, y: 420 }, { x: 920, y: 542 }] }],
      roads: [[{ x: 60, y: 280 }, { x: 460, y: 280 }, { x: 865, y: 280 }]],
      contours: [
        [{ x: 185, y: 205 }, { x: 265, y: 175 }, { x: 350, y: 205 }],
        [{ x: 185, y: 355 }, { x: 265, y: 385 }, { x: 350, y: 355 }],
      ],
      barriers: [
        { id: "black-gate-n", x: 862, y: 0, w: 98, h: 230, kind: "wall", crossings: [{ x: 834, y: 280 }] },
        { id: "black-gate-s", x: 862, y: 330, w: 98, h: 230, kind: "wall", crossings: [{ x: 834, y: 280 }] },
      ],
      zones: [
        { id: "slag-north-high", kind: "high-ground", label: "North Slag-Hill", x: 265, y: 175, rx: 56, ry: 42 },
        { id: "slag-south-high", kind: "high-ground", label: "South Slag-Hill", x: 265, y: 385, rx: 56, ry: 42 },
        { id: "morannon-ash-pit", kind: "mire", label: "Ash Pit", x: 525, y: 280, rx: 72, ry: 66 },
      ],
      labels: [
        { text: "SLAG-HILLS", x: 265, y: 118 },
        { text: "BLACK GATE", x: 912, y: 72 },
        { text: "DAGORLAD", x: 520, y: 46 },
      ],
    },
  },
];

export const BATTLE_SCENARIO_BY_ID = new Map<string, BattleScenario>(
  BATTLE_SCENARIOS.map((scenario) => [scenario.id, scenario]),
);
