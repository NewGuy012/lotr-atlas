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
    battleStyleTag: "Amphibious Pincer · 3-Beat",
    lighting: "day",
    briefing:
      "Disembark Admiral Ciryatur's Númenórean legions beneath the guns of moored Swan-Ships at Lond Daer. Smash Sauron's retreating Eriador host across the estuary mudbanks and seize the Tharbad Bridge as Gil-galad strikes from the north.",
    shadowBriefing:
      "Command Sauron's retreating Eriador host before the Tharbad Crossing. Break Ciryatur's disembarking Númenórean vanguard and hold the bridgehead before Gil-galad closes the northern pincer and Sauron's bodyguard rallies.",
    victoryTitle: "Sauron Driven From Eriador",
    victoryEpilogue:
      "Caught between Ciryatur's Númenórean legions and Gil-galad's High Elves, Sauron's army was annihilated on the Gwathló; the Dark Lord fled back to Mordor with barely a bodyguard, securing Eriador's peace for a millennium.",
    defeatTitle: "Thrown Back to the Quays",
    defeatEpilogue:
      "Sauron's Orcs and hillmen held the Tharbad road long enough to slip past the Greyflood. Reform Ciryatur's phalanx under Swan-Ship broadsides and catch the Warg flank.",
    shadowVictoryTitle: "The Gwathló Crossings Held",
    shadowVictoryEpilogue:
      "Sauron's Eriador army broke Ciryatur's landing force at Lond Daer and held Tharbad intact, keeping the northern realms beneath Barad-dûr's shadow.",
    shadowDefeatTitle: "Broken on the Greyflood",
    shadowDefeatEpilogue:
      "Númenor's Swan-Ships and Gil-galad's Elven spears closed the pincer around Tharbad. Screen the crossing with Dunland hillmen and summon Marsh Raiders on Ciryatur's archers.",
    bounds: { minX: 48, maxX: 842, minY: 34, maxY: 526 },
    objective: { mode: "assault", label: "Tharbad Bridge", x: 866, y: 280, radius: 34, maxHp: 300 },
    phase2TriggerSec: 18,
    phase2EarlyKillSec: 10,
    phase2Banner:
      "High King Gil-galad's Lindon host closes from the north across Minhiriath!",
    phase3TriggerSec: 32,
    phase3Banner:
      "Sauron rallies his Black Guard upon the Tharbad Bridgehead!",
    phase3SoundCue: "battle-dread",
    setPiece: "gwathlo-pincer",
    twistSummary:
      "Moored Swan-Ships anchor Lond Daer with coastal ballista fire & [3] Naval Broadsides! Marsh mud slows flanks while Gil-galad strikes north at 18s.",
    shadowTwistSummary:
      "Anchor Tharbad Bridge behind the river mudbanks, summon [3] Marsh Raiders onto Ciryatur's shore batteries, and endure until Sauron takes the field.",
    aiDoctrine: { free: "flank-ambush", shadow: "chokepoint-press" },
    enemyAbilitySpecs: {
      free: {
        id: "gwathlo-steelbow",
        label: "Swan-Ship Broadside",
        banner: "Ciryatur's moored Swan-Ships loose a thunderous coastal broadside!",
        effectKind: "naval-broadside",
        radius: 86,
        damage: 52,
        windupSec: 1.8,
        cooldownSec: 22,
        soundCue: "battle-breach",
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
        label: "Naval Broadside",
        effectKind: "naval-broadside",
        effectSummary: "Target Area: 84 Coastal Siege Dmg + Scatter",
        description:
          "Ciryatur's moored Swan-Ships fire heavy coastal ballistae, blasting and scattering enemies.",
        banner: "Swan-Ship Broadside! Heavy bolts thunder from Lond Daer!",
        radius: 92,
        damage: 84,
        cooldownSec: 25,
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
      "heal-ring": {
        label: "Marsh Raiders",
        effectKind: "summon-reinforcement",
        effectSummary: "Target Area: Call Dunland Hillmen Raiders",
        description: "Summons fierce Dunlending hillmen raiders out of the Minhiriath marshes.",
        banner: "Hillmen ambushers emerge from the Greyflood reeds!",
        radius: 75,
        damage: 25,
        cooldownSec: 28,
        summonSpawn: {
          id: "gwathlo-marsh-raiders",
          name: "Dunland Marsh Raiders",
          shortName: "Raiders",
          side: "shadow",
          faction: "shadow",
          archetype: "infantry",
          unitProfileId: "dunland-guard",
          soldiers: 6,
          hpScale: 0.78,
        },
      },
      "arrow-volley": {
        label: "Eriador Dark Volley",
        effectKind: "arrow-volley",
        description: "Orc bowmen rain black shafts across the Lond Daer quays.",
        banner: "Black-fletched arrows rain along the Greyflood bank!",
        damage: 74,
      },
    },
    startingCompanies: [
      { id: "ciryatur-sea-guard", name: "Ciryatur's Sea-Guard", shortName: "Ciryatur", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "ciryatur-mariners", isHero: true, x: 225, y: 185, facing: 0 },
      { id: "numenor-landing-cohorts", name: "Númenórean Landing Guard", shortName: "Sea-Guard", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "numenor-infantry", x: 245, y: 365, facing: 0 },
      { id: "numenor-steel-bows", name: "Númenórean Steel-Bows", shortName: "Steel-Bows", side: "free", faction: "gondor", archetype: "archers", unitProfileId: "numenor-steelbows", x: 155, y: 278, facing: 0 },
      { id: "numenor-swan-ships", name: "Númenórean Swan-Ships", shortName: "Swan-Ships", side: "free", faction: "gondor", archetype: "archers", unitProfileId: "numenor-warship", x: 96, y: 388, facing: 0, soldiers: 2, hpScale: 1.55 },
      { id: "eriador-orcs-1", name: "Eriador Orc Vanguard", shortName: "Orcs I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 640, y: 195, facing: Math.PI, hpScale: 0.92 },
      { id: "dunland-hillmen", name: "Enedwaith Hillmen", shortName: "Hillmen", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "dunland-guard", x: 640, y: 365, facing: Math.PI, hpScale: 0.92 },
      { id: "eriador-orc-bows", name: "Mordor Skirmishers", shortName: "Orc Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "orc-archers", x: 740, y: 280, facing: Math.PI, hpScale: 0.92 },
      { id: "gwathlo-warg-scouts", name: "Gwathló Warg Scouts", shortName: "Warg Scouts", side: "shadow", faction: "shadow", archetype: "cavalry", unitProfileId: "warg-riders", x: 690, y: 112, facing: Math.PI, hpScale: 0.82 },
    ],
    phase2Companies: [
      { id: "gil-galad-relief", name: "Gil-galad's Lindon Host", shortName: "Gil-galad", side: "free", faction: "elves", archetype: "infantry", unitProfileId: "gil-galad-host", isHero: true, x: 360, y: 48, facing: Math.PI / 2.3, initialTarget: { x: 585, y: 240 } },
      { id: "gwathlo-warg-pack", name: "Gwathló Warg Raiders", shortName: "Wargs", side: "shadow", faction: "shadow", archetype: "cavalry", unitProfileId: "warg-riders", x: 815, y: 165, facing: Math.PI, hpScale: 0.88 },
      { id: "tharbad-orc-reserve", name: "Tharbad Orc Reserve", shortName: "Orc Res.", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 815, y: 392, facing: Math.PI, hpScale: 0.88 },
    ],
    phase3Companies: [
      { id: "sauron-eriador-guard", name: "Sauron & Guard", shortName: "Sauron", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "sauron-mordor", isHero: true, x: 816, y: 278, facing: Math.PI, soldiers: 2, hpScale: 0.96 },
      { id: "numenor-marines-2", name: "Westernesse Reserves", shortName: "Marines", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "numenor-infantry", x: 145, y: 468, facing: -0.35, initialTarget: { x: 540, y: 300 } },
    ],
    terrain: {
      theme: "meadow",
      waterPolys: [
        [{ x: 0, y: 0 }, { x: 112, y: 0 }, { x: 96, y: 195 }, { x: 132, y: 380 }, { x: 175, y: 560 }, { x: 0, y: 560 }],
        [{ x: 882, y: 0 }, { x: 960, y: 0 }, { x: 960, y: 560 }, { x: 888, y: 560 }, { x: 874, y: 340 }, { x: 874, y: 220 }],
      ],
      wallArcs: [
        { points: [{ x: 104, y: 145 }, { x: 122, y: 275 }, { x: 142, y: 425 }] },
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
        { text: "LOND DAER QUAYS", x: 68, y: 118, tone: "water" },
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
    battleStyleTag: "Grand Line & Boss Duel · 3-Beat",
    lighting: "dawnless",
    briefing:
      "Lead High King Gil-galad's Elves, Elendil's Dúnedain, and Silvan bowmen across the great plain of Dagorlad. Break Mordor's vanguard, rally Durin's Folk and Anárion on the flanks, and shatter Sauron's Dread Shield to force the Gate of Udûn.",
    shadowBriefing:
      "Hold the obsidian Gate of Udûn with Mordor's legions, Easterlings, and Haradrim against the grand host of Elves, Men, and Dwarves until Sauron himself comes forth clad in the Dread of the One Ring.",
    victoryTitle: "The Gate of Udûn Forced",
    victoryEpilogue:
      "The Last Alliance shattered Sauron's armies across Dagorlad and drove them behind the walls of Mordor, beginning the seven-year siege that ended with Sauron's overthrow upon Mount Doom.",
    defeatTitle: "Broken Upon Dagorlad",
    defeatEpilogue:
      "Sauron's Orcs, Easterlings, and Trolls held the Dead Marshes and barred the pass into Mordor. Reform Gil-galad's phalanx beside Elendil and shatter Sauron's Dread Shield with [Q] Aiglos Sweep or Narsil Cleave.",
    shadowVictoryTitle: "The Last Alliance Shattered",
    shadowVictoryEpilogue:
      "Sauron's hosts broke the united kings upon Dagorlad before the passes of Mordor could be forced, fastening the Dark Lord's dominion over Middle-earth.",
    shadowDefeatTitle: "Mordor's Gate Breached",
    shadowDefeatEpilogue:
      "Elven spears, Dúnedain steel, and Durin's axes carried the plain of Dagorlad. Summon Gorgoroth Trolls early and screen Sauron from Gil-galad and Elendil.",
    bounds: { minX: 48, maxX: 842, minY: 34, maxY: 526 },
    objective: { mode: "assault", label: "Udûn Gate", x: 866, y: 280, radius: 34, maxHp: 340 },
    phase2TriggerSec: 18,
    phase2EarlyKillSec: 10,
    phase2Banner:
      "Durin's Folk and Anárion's knights surge onto the flanks as Gorgoroth Trolls join the fray!",
    phase3TriggerSec: 31,
    phase3Banner:
      "Sauron strides forth from Udûn clad in an Unbroken Dread Shield! Challenge him with Gil-galad or Elendil!",
    phase3SoundCue: "battle-dread",
    setPiece: "last-alliance-dread",
    twistSummary:
      "Grand 4v4 Battle! In Phase III Sauron emerges with a -60% Dread Shield — strike him with Gil-galad or Elendil ([Q] Aiglos/Narsil) to shatter his terror!",
    shadowTwistSummary:
      "Bleed the Alliance across Dagorlad with Harad & Rhûn bows, call [3] Gorgoroth Trolls, and guard Sauron's Dread Shield in Phase III.",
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
      "heal-ring": {
        label: "Gorgoroth Trolls",
        effectKind: "summon-reinforcement",
        effectSummary: "Target Area: Deploy Siege Troll Guard",
        description: "Summons armored Olog-hai Siege Trolls to smash Alliance infantry lines.",
        banner: "Olog-hai Trolls march forth from Gorgoroth!",
        radius: 72,
        damage: 32,
        cooldownSec: 28,
        summonSpawn: {
          id: "gorgoroth-summoned-troll",
          name: "Gorgoroth Siege Troll",
          shortName: "Olog-hai",
          side: "shadow",
          faction: "shadow",
          archetype: "heavy",
          unitProfileId: "olog-hai-troll",
          soldiers: 2,
          hpScale: 0.78,
        },
      },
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
      { id: "gil-galad-lindon", name: "Gil-galad's High Elves", shortName: "Gil-galad", side: "free", faction: "elves", archetype: "infantry", unitProfileId: "gil-galad-host", isHero: true, x: 245, y: 175, facing: 0 },
      { id: "elendil-arnor", name: "Elendil's Dúnedain", shortName: "Elendil", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "elendil-host", isHero: true, x: 245, y: 385, facing: 0 },
      { id: "dunedain-spears", name: "Arnor & Gondor Guard", shortName: "Dúnedain", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "numenor-infantry", x: 295, y: 280, facing: 0, hpScale: 0.92 },
      { id: "silvan-elves-alliance", name: "Lórien & Greenwood Bows", shortName: "Silvan Bows", side: "free", faction: "elves", archetype: "archers", unitProfileId: "woodland-elves", x: 155, y: 280, facing: 0 },
      { id: "mordor-vanguard-1", name: "Mordor Vanguard I", shortName: "Mordor I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 640, y: 175, facing: Math.PI, hpScale: 0.9 },
      { id: "mordor-vanguard-2", name: "Mordor Vanguard II", shortName: "Mordor II", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 640, y: 385, facing: Math.PI, hpScale: 0.9 },
      { id: "easterling-alliance-bows", name: "Easterlings of Rhûn", shortName: "Easterlings", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "easterling-bowmen", x: 740, y: 225, facing: Math.PI, hpScale: 0.88 },
      { id: "haradrim-vanguard-bows", name: "Haradrim Skirmishers", shortName: "Haradrim", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "haradrim-bowmen", x: 740, y: 335, facing: Math.PI, hpScale: 0.88 },
    ],
    phase2Companies: [
      { id: "durin-khazad-dum", name: "Durin's Folk of Moria", shortName: "Durin's Folk", side: "free", faction: "dwarves", archetype: "heavy", unitProfileId: "longbeard-axes", x: 350, y: 505, facing: -Math.PI / 2, soldiers: 4, hpScale: 0.95, initialTarget: { x: 560, y: 335 } },
      { id: "anarion-knights", name: "Anárion & Imladris", shortName: "Anárion", side: "free", faction: "gondor", archetype: "cavalry", unitProfileId: "anarion-knights", isHero: true, x: 340, y: 50, facing: Math.PI / 2.4, initialTarget: { x: 585, y: 235 } },
      { id: "gorgoroth-troll-guard", name: "Gorgoroth Siege Trolls", shortName: "Trolls", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "olog-hai-troll", x: 816, y: 392, facing: Math.PI, hpScale: 0.88 },
      { id: "udun-orc-reserve", name: "Black Gate Guard", shortName: "Udûn Orcs", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 816, y: 165, facing: Math.PI, hpScale: 0.85 },
    ],
    phase3Companies: [
      { id: "sauron-black-guard", name: "Sauron the Dark Lord", shortName: "Sauron", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "sauron-mordor", isHero: true, isBoss: true, x: 816, y: 278, facing: Math.PI, soldiers: 2, hpScale: 1.05 },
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
    battleStyleTag: "Uphill Crag Assault · Hero Duel",
    lighting: "day",
    briefing:
      "Lead Durin's pure-melee Seven Houses uphill through winter snow to shatter Azog's Moria garrison. Storm the Dimrill crags without bowmen, meet Dáin Ironfoot's relief, and cut down Azog upon the steps of Khazad-dûm!",
    shadowBriefing:
      "Command Azog's Moria garrison from the high Dimrill crags before the East Gate. Rain jagged shafts down the slope upon Durin's heavy axes and protect Azog in Phase II — if the Pale Orc falls, your garrison routs instantly!",
    victoryTitle: "Azog Falls Before the Gate",
    victoryEpilogue:
      "Dáin Ironfoot slew Azog upon the steps of Moria while Thorin earned the name Oakenshield—breaking the Orcs of the Misty Mountains for generations.",
    defeatTitle: "Repulsed in Dimrill Dale",
    defeatEpilogue:
      "Azog's dark host drove the Seven Houses back toward Mirrormere. Use [3] Khazâd Charge to close the distance to Gundabad bowmen and shatter Azog on the steps.",
    shadowVictoryTitle: "Khazad-dûm Remains Dark",
    shadowVictoryEpilogue:
      "Azog's Orcs and Trolls broke Durin's Seven Houses across Dimrill Dale, keeping the East Gate barred beneath the Misty Mountains.",
    shadowDefeatTitle: "The East Gate Breached",
    shadowDefeatEpilogue:
      "Longbeard axes and Dáin's Iron Hills host shattered your line before Khazad-dûm. Hold the crags with bows and keep Azog screened from Dáin's Red-Iron Slam.",
    bounds: { minX: 112, maxX: 904, minY: 36, maxY: 524 },
    objective: { mode: "assault", label: "Moria East Gate", x: 88, y: 280, radius: 32, maxHp: 280 },
    phase2TriggerSec: 17,
    phase2EarlyKillSec: 10,
    phase2Banner: "Dáin Ironfoot charges up from the south as Azog strides onto the East Gate steps!",
    setPiece: "azanulbizar-duel",
    twistSummary:
      "All-Melee Dwarven Storm! You have NO archers — use [1] Baruk Khazâd! shockwaves & [3] Khazâd Charge to close uphill, and slay Azog in Phase II to win instantly!",
    shadowTwistSummary:
      "Hold the high Dimrill crags with bowmen, call [3] Moria Tunnel Swarms, and protect Azog in Phase II — if Azog falls upon the steps, Moria breaks immediately!",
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
        label: "Khazâd Charge",
        effectKind: "shield-charge",
        effectSummary: "Target Area: 54 Impact + +25% Ally Rally",
        description: "Dwarven veterans surge into the targeted ground, crushing Orcs and rallying allies (+25% HP).",
        banner: "Axes of Durin! Break the Orc ranks on the steps!",
        radius: 90,
        damage: 54,
        cooldownSec: 24,
      },
      "arrow-volley": {
        label: "Throwing Axes",
        effectKind: "siege-boulders",
        effectSummary: "Target Area: 90 Heavy & Gate Dmg",
        description: "Dwarven throwing-axes and crag stones shatter Orcs and smash the East Gate.",
        banner: "Throwing Axes! Khazâd steel rains before Moria's Gate!",
        radius: 80,
        damage: 90,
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
    shadowPowerOverrides: {
      "heal-ring": {
        label: "Tunnel Swarm",
        effectKind: "summon-reinforcement",
        effectSummary: "Target Area: Call Moria Goblin Raiders",
        description: "Summons fresh tunnel-goblins pouring out of Khazad-dûm fissures.",
        banner: "Goblins swarm up from the dark halls of Moria!",
        radius: 72,
        damage: 20,
        cooldownSec: 26,
        summonSpawn: {
          id: "azanul-tunnel-swarm",
          name: "Moria Tunnel Swarm",
          shortName: "Tunnel Goblins",
          side: "shadow",
          faction: "shadow",
          archetype: "infantry",
          unitProfileId: "goblin-horde",
          soldiers: 7,
          hpScale: 0.72,
        },
      },
    },
    startingCompanies: [
      { id: "thorin-oakenshield", name: "Thorin's Banner", shortName: "Thorin", side: "free", faction: "dwarves", archetype: "heavy", unitProfileId: "thorin-oakenshield", isHero: true, x: 615, y: 280, facing: Math.PI, soldiers: 4, hpScale: 1.05 },
      { id: "dwarven-vanguard-1", name: "Dwarven Vanguard I", shortName: "Dwarves I", side: "free", faction: "dwarves", archetype: "infantry", unitProfileId: "dwarf-vanguard", x: 655, y: 175, facing: Math.PI },
      { id: "dwarven-vanguard-2", name: "Dwarven Vanguard II", shortName: "Dwarves II", side: "free", faction: "dwarves", archetype: "infantry", unitProfileId: "dwarf-vanguard", x: 655, y: 385, facing: Math.PI },
      { id: "longbeard-axes", name: "Longbeard Axes", shortName: "Longbeards", side: "free", faction: "dwarves", archetype: "heavy", unitProfileId: "longbeard-axes", x: 745, y: 280, facing: Math.PI, soldiers: 4, hpScale: 0.95 },
      { id: "moria-orcs-a", name: "Moria Orcs I", shortName: "Orcs I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 265, y: 205, facing: 0, hpScale: 0.85 },
      { id: "moria-orcs-b", name: "Moria Orcs II", shortName: "Orcs II", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 265, y: 355, facing: 0, hpScale: 0.85 },
      { id: "moria-archers-a", name: "Gundabad Bows", shortName: "Goblin Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "orc-archers", x: 315, y: 122, facing: 0, hpScale: 0.85 },
      { id: "moria-troll-vanguard", name: "Gate Cave-Troll", shortName: "Cave-Troll", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "olog-hai-troll", x: 185, y: 280, facing: 0, soldiers: 2, hpScale: 0.85 },
    ],
    phase2Companies: [
      { id: "dain-iron-hills", name: "Dáin's Iron Hills", shortName: "Dáin", side: "free", faction: "dwarves", archetype: "infantry", unitProfileId: "dain-iron-hills", isHero: true, x: 430, y: 505, facing: -Math.PI * 0.75, hpScale: 1.15, initialTarget: { x: 220, y: 310 } },
      { id: "azog-troll-guard", name: "Azog & Troll Guard", shortName: "Azog", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "azog-warlord", isHero: true, isBoss: true, x: 145, y: 278, facing: 0, soldiers: 2, hpScale: 1.12 },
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
    battleStyleTag: "Three-Pass Spur Control · 3-Beat",
    lighting: "day",
    briefing:
      "Unite Woodland Elves, Men of Dale, and Dáin's Dwarves across three icy mountain passes beneath Erebor! Hold both Ravenhill and Dale Spurs while Thorin sallies from the gate—until Beorn and the Great Eagles clear the sky.",
    shadowBriefing:
      "Descend from Mount Gundabad through all three Erebor passes with Bolg's Goblin swarms and Warg packs. Seize Ravenhill and Dale Spurs, blind defenders with Bat-Clouds, and break the Mountain Gate before Beorn & Eagles arrive.",
    victoryTitle: "The Skies Clear Over Erebor",
    victoryEpilogue:
      "Out of the northern clouds swept the Great Eagles as Beorn and Thorin's sally shattered Bolg's bodyguard, securing Dale and the Lonely Mountain.",
    defeatTitle: "Ravenhill Overrun",
    defeatEpilogue:
      "Wargs and Mountain Goblins broke the spurs above Dale. Hold both Spurs for faster cooldowns and strike Bolg's bodyguard with Beorn and Eagles.",
    shadowVictoryTitle: "Erebor Falls to the North",
    shadowVictoryEpilogue:
      "Bolg's Goblin vanguard and Warg packs overran Ravenhill Spur, claiming the wealth of the Lonely Mountain for Mount Gundabad.",
    shadowDefeatTitle: "Gundabad Scattered in Dale",
    shadowDefeatEpilogue:
      "Thorin's sally, Beorn, and the Great Eagles scattered your northern horde. Blind the Woodland Elves with [3] Bat-Cloud Blind and contest both Spurs early.",
    bounds: { minX: 112, maxX: 894, minY: 36, maxY: 524 },
    objective: { mode: "defend", label: "Erebor Watch", x: 108, y: 280, radius: 28, maxHp: 300 },
    phase2TriggerSec: 17,
    phase2EarlyKillSec: 10,
    phase2Banner: "Thorin Oakenshield sallies from Erebor while Bolg's Bodyguard descends!",
    phase3TriggerSec: 30,
    phase3Banner: "Beorn in Great Bear form and the Great Eagles sweep across the crags!",
    phase3SoundCue: "battle-roar",
    setPiece: "five-armies-spurs",
    twistSummary:
      "Three-Pass Mountain Arena! Hold BOTH Ravenhill & Dale Spurs for +15% Attack & faster cooldowns; Great Eagles fly over crags & Beorn arrives in Phase III!",
    shadowTwistSummary:
      "Swarm through all 3 passes with Wargs & Goblins to capture the Spurs! Cast [3] Bat-Cloud Blind to shut down Woodland Elf volleys.",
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
        label: "Eagle Patrol Rally",
        effectKind: "summon-reinforcement",
        effectSummary: "Target Area: Call Great Eagles",
        description: "Summons a wing of Great Eagles soaring over the mountain ridges at the target.",
        banner: "The Eagles! Gwaihir's vanguard descends upon Gundabad!",
        radius: 85,
        damage: 38,
        cooldownSec: 28,
        summonSpawn: {
          id: "five-armies-called-eagles",
          name: "Wind-Lord Eagles",
          shortName: "Eagles",
          side: "free",
          faction: "free-peoples",
          archetype: "cavalry",
          unitProfileId: "great-eagles",
          soldiers: 3,
          hpScale: 0.78,
        },
      },
      "arrow-volley": {
        label: "Eagle Stoop",
        effectKind: "eagle-swoop",
        effectSummary: "Target Area: 82 Dive Dmg + Knockback",
        description: "Great Eagles stoop from above, crushing Goblin formations and scattering foes.",
        banner: "The Eagles are coming! Talons scatter Bolg's host!",
        radius: 90,
        damage: 82,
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
    shadowPowerOverrides: {
      "heal-ring": {
        label: "Bat-Cloud Blind",
        effectKind: "bat-blind",
        effectSummary: "Target Area: 46 Dmg + Blinds Foes (6s)",
        description: "Swarms of Gundabad bats darken the air, blinding Free Peoples companies for 6s.",
        banner: "A black cloud of Gundabad bats blinds the defenders!",
        radius: 96,
        damage: 46,
        cooldownSec: 25,
      },
    },
    startingCompanies: [
      { id: "woodland-elves", name: "Woodland Elves", shortName: "Elf Bows", side: "free", faction: "elves", archetype: "archers", unitProfileId: "woodland-elves", x: 275, y: 145, facing: 0, hpScale: 1.15 },
      { id: "men-of-dale", name: "Men of Dale", shortName: "Dale Guard", side: "free", faction: "free-peoples", archetype: "infantry", unitProfileId: "men-of-dale", x: 285, y: 415, facing: 0, hpScale: 1.2 },
      { id: "iron-hills-guard", name: "Dwarven Guard", shortName: "Dwarf Guard", side: "free", faction: "dwarves", archetype: "heavy", unitProfileId: "longbeard-axes", x: 240, y: 280, facing: 0, soldiers: 4, hpScale: 0.95 },
      { id: "gundabad-goblins", name: "Misty Goblins", shortName: "Goblins", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "goblin-horde", x: 635, y: 145, facing: Math.PI, hpScale: 1.0 },
      { id: "gundabad-wargs", name: "Warg Riders", shortName: "Wargs", side: "shadow", faction: "shadow", archetype: "cavalry", unitProfileId: "warg-riders", x: 635, y: 415, facing: Math.PI, hpScale: 1.0 },
      { id: "goblin-trackers", name: "Goblin Archers", shortName: "Goblin Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "orc-archers", x: 745, y: 280, facing: Math.PI, hpScale: 0.95 },
      { id: "gundabad-center", name: "Gundabad Spears", shortName: "Gundabad", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 645, y: 280, facing: Math.PI, hpScale: 0.9 },
    ],
    phase2Companies: [
      { id: "thorin-sally", name: "Thorin's Sally", shortName: "Thorin", side: "free", faction: "dwarves", archetype: "cavalry", unitProfileId: "thorin-sally", isHero: true, x: 145, y: 280, facing: 0, soldiers: 5, hpScale: 0.95, initialTarget: { x: 420, y: 280 } },
      { id: "bolg-bodyguard", name: "Bolg's Bodyguard", shortName: "Bolg Guard", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "bolg-bodyguard", isHero: true, x: 845, y: 270, facing: Math.PI, hpScale: 1.25 },
      { id: "bolg-warg-pack", name: "Northern Wargs", shortName: "Warg Pack", side: "shadow", faction: "shadow", archetype: "cavalry", unitProfileId: "warg-riders", x: 845, y: 405, facing: Math.PI, hpScale: 1.05 },
    ],
    phase3Companies: [
      { id: "beorn-great-bear", name: "Beorn (Great Bear)", shortName: "Beorn", side: "free", faction: "free-peoples", archetype: "heavy", unitProfileId: "beorn-bear", isHero: true, x: 420, y: 495, facing: -Math.PI / 2, soldiers: 1, hpScale: 1.4, initialTarget: { x: 600, y: 280 } },
      { id: "great-eagles-five", name: "Great Eagles", shortName: "Eagles", side: "free", faction: "free-peoples", archetype: "cavalry", unitProfileId: "great-eagles", x: 440, y: 52, facing: Math.PI / 2, soldiers: 4, hpScale: 0.95, initialTarget: { x: 615, y: 225 } },
    ],
    terrain: {
      theme: "mountain",
      waterPolys: [[{ x: 760, y: 560 }, { x: 830, y: 495 }, { x: 960, y: 465 }, { x: 960, y: 560 }]],
      wallArcs: [{ fill: "west", points: [{ x: 42, y: 20 }, { x: 84, y: 150 }, { x: 108, y: 280 }, { x: 84, y: 410 }, { x: 42, y: 540 }] }],
      roads: [
        [{ x: 108, y: 280 }, { x: 345, y: 145 }, { x: 640, y: 145 }],
        [{ x: 108, y: 280 }, { x: 520, y: 280 }, { x: 850, y: 280 }],
        [{ x: 108, y: 280 }, { x: 345, y: 415 }, { x: 640, y: 415 }],
      ],
      contours: [
        [{ x: 310, y: 92 }, { x: 390, y: 74 }, { x: 468, y: 102 }],
        [{ x: 520, y: 448 }, { x: 615, y: 424 }, { x: 695, y: 446 }],
      ],
      barriers: [
        { id: "erebor-north-spire", x: 472, y: 175, w: 94, h: 72, kind: "cliff", crossings: [{ x: 518, y: 120 }, { x: 518, y: 280 }] },
        { id: "erebor-south-spire", x: 472, y: 313, w: 94, h: 72, kind: "cliff", crossings: [{ x: 518, y: 280 }, { x: 518, y: 440 }] },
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
    battleStyleTag: "360° Night Firelight Survival",
    lighting: "night-firelight",
    briefing:
      "Midnight blankets Amon Sûl. Hold the lit Watch-Fire ring with Aragorn, the four Hobbits, and blazing firebrands for 45 seconds as Ringwraiths close from every compass quarter out of the darkness.",
    shadowBriefing:
      "Ascend the dark ruins of Amon Sûl from north, south, east, and west at once. Snuff the Watch-Fire Brazier to plunge the dell into darkness and overwhelm Strider before daybreak.",
    victoryTitle: "Driven Back Into the Dark",
    victoryEpilogue:
      "Leaping forward with blazing brands in both hands, Strider drove the Witch-king's company back down the Weather Hills before daybreak.",
    defeatTitle: "Overwhelmed on Amon Sûl",
    defeatEpilogue:
      "The Ringwraiths closed the dell and claimed the Ring before dawn. Rekindle the Brazier with Aragorn's [Q] Firebrand Sweep or [1] Firebrands and hold the Dell!",
    shadowVictoryTitle: "The Ring Reclaimed on Amon Sûl",
    shadowVictoryEpilogue:
      "Beneath the pale terror of the Nazgûl, the Ranger fell and the One Ring was borne swiftly eastward toward Barad-dûr.",
    shadowDefeatTitle: "Repulsed by Flame & Elbereth",
    shadowDefeatEpilogue:
      "Strider's firebrands held the dell until dawn broke over the Weather Hills. Cast [3] Black Chill to snuff the Watch-Fire Brazier early and swarm from all 4 sides.",
    bounds: { minX: 54, maxX: 906, minY: 42, maxY: 518 },
    objective: { mode: "survive", label: "Hold Dell", x: 480, y: 280, radius: 56, surviveSec: 45, holdZone: true },
    phase2TriggerSec: 19,
    phase2EarlyKillSec: 12,
    phase2Banner: "The Witch-king steps from the night mist as Black Riders encircle Amon Sûl!",
    setPiece: "weathertop-firelight",
    twistSummary:
      "360° Darkness Survival! Stay inside Amon Sûl Dell so dawn ticks down; Watch-Fire light burns Nazgûl (+28% dmg), and Aragorn's [Q] Firebrand Sweep rekindles the fire!",
    shadowTwistSummary:
      "Converge from all 4 sides out of the darkness! Snuff the Watch-Fire Brazier with blades or [3] Black Chill to plunge the hilltop into shadow.",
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
      "heal-ring": {
        label: "Black Chill",
        effectKind: "dread-miasma",
        effectSummary: "Target Area: Snuffs Fire & Chills Foes",
        description: "Blasts the targeted watch-circle with icy Morgul terror, damaging structures and slowing defenders.",
        banner: "Icy Black Breath closes upon the Watch-Fire of Amon Sûl!",
        radius: 95,
        damage: 42,
        cooldownSec: 24,
      },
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
      { id: "hobbit-watch", name: "Hobbit Watch", shortName: "Hobbits", side: "free", faction: "free-peoples", archetype: "infantry", unitProfileId: "hobbit-watch", x: 446, y: 312, facing: Math.PI, soldiers: 4, hpScale: 1.3 },
      { id: "firebrand-torches", name: "Firebrand Torches", shortName: "Torches", side: "free", faction: "free-peoples", archetype: "archers", unitProfileId: "firebrand-torches", x: 520, y: 306, facing: 0, soldiers: 5, hpScale: 1.35 },
      { id: "nazgul-east", name: "Black Riders East", shortName: "Riders E.", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "nazgul-foot", x: 830, y: 215, facing: Math.PI, soldiers: 2, hpScale: 0.62 },
      { id: "nazgul-west", name: "Black Riders West", shortName: "Riders W.", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "nazgul-foot", x: 130, y: 345, facing: 0, soldiers: 2, hpScale: 0.62 },
      { id: "nazgul-nw", name: "Shadow North", shortName: "Wraith N.", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "nazgul-foot", x: 465, y: 62, facing: Math.PI / 2, soldiers: 2, hpScale: 0.62 },
      { id: "nazgul-sw", name: "Shadow South", shortName: "Wraith S.", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "nazgul-foot", x: 495, y: 498, facing: -Math.PI / 2, soldiers: 2, hpScale: 0.62 },
    ],
    phase2Companies: [
      { id: "witch-king-sull", name: "The Witch-king", shortName: "Witch-king", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "witch-king", isHero: true, x: 840, y: 280, facing: Math.PI, soldiers: 2, hpScale: 0.72 },
      { id: "nazgul-north", name: "Black Riders North", shortName: "Riders N.", side: "shadow", faction: "shadow", archetype: "cavalry", unitProfileId: "nazgul-mounted", x: 345, y: 58, facing: Math.PI / 2, soldiers: 3, hpScale: 0.62 },
      { id: "nazgul-south", name: "Black Riders South", shortName: "Riders S.", side: "shadow", faction: "shadow", archetype: "cavalry", unitProfileId: "nazgul-mounted", x: 615, y: 502, facing: -Math.PI / 2, soldiers: 3, hpScale: 0.62 },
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
        { id: "amon-sul-firelight", kind: "firelight", label: "Watch-Fire", x: 480, y: 280, rx: 125, ry: 102, linkedStructureId: "weathertop-brazier" },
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
    battleStyleTag: "Escort & Bridge Shatter",
    lighting: "cavern-magma",
    briefing:
      "Escort the Hobbits across the narrow Bridge of Khazad-dûm to the East Gate while Gandalf, Aragorn, Legolas, and Gimli hold the Second Hall. Once the Hobbits gain the East Gate and Durin's Bane steps onto the span, smash [Q] Shatter Bridge!",
    shadowBriefing:
      "Pour Moria's Goblins and the Cave-troll down the Second Hall while Durin's Bane awakens from the flame. Hunt down the escaping Hobbits or shatter Gandalf before 45 seconds expire.",
    victoryTitle: "You Cannot Pass!",
    victoryEpilogue:
      "Gandalf smote the stone arch with his staff and plunged into the abyss alongside Durin's Bane, buying the Fellowship escape into the winter sunlight of Dimrill Dale.",
    defeatTitle: "Broken Beneath the Mountain",
    defeatEpilogue:
      "The Goblin tide and Durin's Bane overwhelmed the narrow span before the Fellowship could escape. Keep a hero beside the Hobbits until they reach the East Gate, then trigger [Q] Shatter Bridge!",
    shadowVictoryTitle: "Shadow & Flame Claims the Ring",
    shadowVictoryEpilogue:
      "Durin's Bane shattered the grey wizard upon the bridge and Moria's hordes closed the East Gate, leaving the One Ring lost in the deep.",
    shadowDefeatTitle: "The Fellowship Gains Dimrill Dale",
    shadowDefeatEpilogue:
      "Gandalf held the Bridge until the Company escaped into daylight! Summon [3] Deep-Hall Goblins behind the bridgehead and lash defenders with Whip of Fire.",
    bounds: { minX: 48, maxX: 912, minY: 42, maxY: 518 },
    objective: { mode: "survive", label: "Hold Bridge", x: 545, y: 280, radius: 52, surviveSec: 45, holdZone: true },
    escort: {
      companyId: "fellowship-hobbits",
      label: "Hobbit Escort",
      waypoints: [{ x: 685, y: 280 }],
      destination: { x: 825, y: 280 },
      destinationRadius: 34,
      requireGuardianRadius: 240,
    },
    phase2TriggerSec: 17,
    phase2EarlyKillSec: 10,
    phase2Banner: "Durin's Bane strides out of the flame! Escort the Hobbits East — 'You cannot pass!'",
    setPiece: "khazad-dum-bridge",
    twistSummary:
      "Escort & Bridge Shatter! Guard the Hobbits across the Bridge to the East Gate; once Durin's Bane approaches the span, Gandalf's [Q] becomes SHATTER BRIDGE! for an instant win!",
    shadowTwistSummary:
      "Funnel onto the single narrow span over the molten Abyss! Slay the escaping Hobbit Escort or break Gandalf's hold before the span collapses.",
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
      "heal-ring": {
        label: "Deep-Hall Goblins",
        effectKind: "summon-reinforcement",
        effectSummary: "Target Area: Call Moria Goblin Pack",
        description: "Calls fresh Goblin skirmishers climbing from the pillars of the Second Hall.",
        banner: "More Goblins pour from the dark vaults of Moria!",
        radius: 75,
        damage: 20,
        cooldownSec: 25,
        summonSpawn: {
          id: "kd-summoned-goblins",
          name: "Deep-Hall Goblins",
          shortName: "Goblins",
          side: "shadow",
          faction: "shadow",
          archetype: "infantry",
          unitProfileId: "goblin-horde",
          soldiers: 6,
          hpScale: 0.72,
        },
      },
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
      { id: "gandalf-bridge", name: "Gandalf the Grey", shortName: "Gandalf", side: "free", faction: "free-peoples", archetype: "heavy", unitProfileId: "gandalf-grey", isHero: true, x: 525, y: 280, facing: Math.PI, soldiers: 1, hpScale: 1.55 },
      { id: "aragorn-gimli-kd", name: "Aragorn, Boromir & Gimli", shortName: "Fellowship", side: "free", faction: "dwarves", archetype: "infantry", unitProfileId: "aragorn-gimli", isHero: true, x: 475, y: 268, facing: Math.PI, soldiers: 5, hpScale: 1.25 },
      { id: "legolas-kd", name: "Legolas Greenleaf", shortName: "Legolas", side: "free", faction: "elves", archetype: "archers", unitProfileId: "legolas-greenleaf", isHero: true, x: 700, y: 318, facing: Math.PI, soldiers: 5, hpScale: 1.15 },
      { id: "fellowship-hobbits", name: "Hobbit Escort", shortName: "Hobbits", side: "free", faction: "free-peoples", archetype: "infantry", unitProfileId: "escort-hobbits", x: 572, y: 280, facing: 0, soldiers: 4, hpScale: 1.55 },
      { id: "moria-goblins-1", name: "Moria Goblins I", shortName: "Goblins I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "goblin-horde", x: 235, y: 195, facing: 0, soldiers: 8, hpScale: 0.72 },
      { id: "moria-goblins-2", name: "Moria Goblins II", shortName: "Goblins II", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "goblin-horde", x: 235, y: 365, facing: 0, soldiers: 8, hpScale: 0.72 },
      { id: "moria-orc-bows", name: "Moria Orc Bowmen", shortName: "Orc Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "orc-archers", x: 135, y: 280, facing: 0, soldiers: 7, hpScale: 0.75 },
      { id: "mazarbul-troll", name: "Cave-troll of Mazarbul", shortName: "Cave-troll", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "olog-hai-troll", x: 185, y: 280, facing: 0, soldiers: 1, hpScale: 0.85 },
    ],
    phase2Companies: [
      { id: "durins-bane-boss", name: "Durin's Bane (Balrog)", shortName: "Durin's Bane", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "durins-bane", isHero: true, isBoss: true, x: 110, y: 280, facing: 0, soldiers: 1, hpScale: 1.35, initialTarget: { x: 545, y: 280 } },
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
        { id: "khazad-bridge-span", x: 512, y: 244, w: 66, h: 72, kind: "chasm", crossings: [], collapseId: "khazad-bridge" },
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
    battleStyleTag: "Woodland Escort · 3-Angle Ambush",
    lighting: "dusk",
    briefing:
      "Uruk-hai burst through the autumn woods of Parth Galen! Escort Frodo & Sam safely to the Elven boats on Nen Hithoel while Boromir uses [Q] Horn Taunt, Aragorn, Legolas, and Gimli check the three-angle ambush.",
    shadowBriefing:
      "Lead Lurtz's Uruk-hai pack from three woodland angles across Parth Galen. Slay Frodo & Sam before they gain the shingle or shatter the Elven boats before the Fellowship breaks free.",
    victoryTitle: "The Boats Slip Safely East",
    victoryEpilogue:
      "Though the Fellowship fractured beneath the shadow of Amon Hen, Frodo and Sam pushed off across Nen Hithoel toward Mordor while the Three Hunters swore to pursue.",
    defeatTitle: "Parth Galen Fallen",
    defeatEpilogue:
      "Lurtz's pack overwhelmed the Ring-bearer before reaching the shingle. Keep Boromir near Frodo with [Q] Horn Taunt and trigger [3] Elven Cloak Slip to speed the Hobbits east!",
    shadowVictoryTitle: "The Halflings Taken at Parth Galen",
    shadowVictoryEpilogue:
      "Lurtz's Uruk-hai cut down the escaping Hobbits on the western shingle, bearing the One Ring straight back toward Isengard.",
    shadowDefeatTitle: "Ambushed by the Fellowship",
    shadowDefeatEpilogue:
      "Boromir's stand and Legolas's shafts bought time for Frodo and Sam to escape by boat. Use [3] Thicket Ambush ahead of the escort path and snipe with Lurtz!",
    bounds: { minX: 60, maxX: 842, minY: 36, maxY: 524 },
    objective: { mode: "defend", label: "Anduin Boats", x: 860, y: 285, radius: 30, maxHp: 280 },
    escort: {
      companyId: "frodo-sam-escort",
      label: "Frodo & Sam",
      waypoints: [{ x: 480, y: 268 }, { x: 645, y: 280 }],
      destination: { x: 815, y: 285 },
      destinationRadius: 34,
      requireGuardianRadius: 225,
    },
    phase2TriggerSec: 13,
    phase2EarlyKillSec: 5,
    phase2Banner: "Lurtz and Uglúk's Uruk-hai Scouts burst from the north and south thickets!",
    setPiece: "amon-hen-ambush",
    twistSummary:
      "Woodland Escort! Keep a hero near Frodo & Sam so they sprint toward the Anduin Boats. Cast Boromir's [Q] Horn Taunt to pull Uruks away & [3] Elven Cloak Slip to surge past!",
    shadowTwistSummary:
      "3-Vector Woodland Hunt! Strike Frodo & Sam directly or destroy the Anduin Boats before they reach the shingle! Spawn extra packs with [3] Thicket Ambush.",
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
        banner: "Hold the shore! Guard Frodo to the boats!",
      },
    },
    powerOverrides: {
      "heal-ring": {
        label: "Elven Cloak Slip",
        effectKind: "cloak-sprint",
        effectSummary: "Target Area: +26% Heal + Inspire Surge",
        description: "Lórien cloaks conceal and heal the Fellowship (+26% HP) while granting an inspired speed surge.",
        banner: "Lórien cloaks slip between the trees toward Nen Hithoel!",
        radius: 110,
        damage: 0,
        cooldownSec: 24,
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
        banner: "Saruman commands! Cut off the Ring-bearer!",
      },
    },
    shadowPowerOverrides: {
      "heal-ring": {
        label: "Thicket Ambush",
        effectKind: "summon-reinforcement",
        effectSummary: "Target Area: Call Uruk Ambushers",
        description: "Summons fierce Uruk scouts leaping straight out of the autumn thickets.",
        banner: "Uruk ambushers leap from the golden trees of Parth Galen!",
        radius: 75,
        damage: 25,
        cooldownSec: 26,
        summonSpawn: {
          id: "amon-hen-called-ambush",
          name: "Uruk Scout Ambushers",
          shortName: "Scouts",
          side: "shadow",
          faction: "shadow",
          archetype: "infantry",
          unitProfileId: "uruk-berserkers",
          soldiers: 5,
          hpScale: 0.78,
        },
      },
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
      { id: "frodo-sam-escort", name: "Frodo & Sam (Ring-Bearer)", shortName: "Frodo & Sam", side: "free", faction: "free-peoples", archetype: "infantry", unitProfileId: "frodo-sam-escort", x: 315, y: 278, facing: 0, soldiers: 2, hpScale: 1.7 },
      { id: "boromir-ward", name: "Boromir of Gondor", shortName: "Boromir", side: "free", faction: "gondor", archetype: "heavy", unitProfileId: "boromir-gondor", isHero: true, x: 255, y: 240, facing: Math.PI, soldiers: 2, hpScale: 1.3 },
      { id: "aragorn-gimli", name: "Aragorn & Gimli", shortName: "Aragorn", side: "free", faction: "free-peoples", archetype: "infantry", unitProfileId: "aragorn-gimli", isHero: true, x: 268, y: 335, facing: Math.PI, soldiers: 6, hpScale: 1.25 },
      { id: "legolas-greenleaf", name: "Legolas Greenleaf", shortName: "Legolas", side: "free", faction: "elves", archetype: "archers", unitProfileId: "legolas-greenleaf", isHero: true, x: 365, y: 225, facing: Math.PI, soldiers: 5, hpScale: 1.25 },
      { id: "uruk-raiders-1", name: "Isengard Raiders I", shortName: "Uruks I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "uruk-pikemen", x: 165, y: 125, facing: 0, hpScale: 1.15 },
      { id: "uruk-raiders-2", name: "Isengard Raiders II", shortName: "Uruks II", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "uruk-pikemen", x: 175, y: 445, facing: 0, hpScale: 1.15 },
      { id: "uruk-ambush-scout", name: "Woodland Uruk Prowlers", shortName: "Prowlers", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "uruk-berserkers", x: 265, y: 78, facing: Math.PI / 3, hpScale: 0.98 },
      { id: "uruk-trackers-a", name: "Uruk Trackers", shortName: "Trackers", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "uruk-crossbows", x: 115, y: 285, facing: 0, hpScale: 1.1 },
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
      roads: [[{ x: 245, y: 185 }, { x: 460, y: 245 }, { x: 685, y: 280 }, { x: 830, y: 285 }]],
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
    battleStyleTag: "Fortress Siege · 3-Beat",
    lighting: "storm-dawn",
    briefing:
      "Through storm-rain and lightning, ten thousand Uruk-hai hoist Siege Ladders toward the elevated Deeping Rampart while a Blasting-Fire Sapper targets the Culvert! Hold the wall until golden Dawn breaks and Gandalf & the Huorns ride down the Coomb.",
    shadowBriefing:
      "Storm the Deeping Wall beneath lightning-lit skies. Dock Siege Ladders onto the parapet, escort the Blasting-Fire Sapper to the Culvert at 11s, and carry the Hornburg before Dawn blinds your army!",
    victoryTitle: "First Light on the East",
    victoryEpilogue:
      "At dawn Théoden's horn sounded from the Hornburg as Gandalf and Erkenbrand charged into the valley, driving Saruman's host into the waiting Huorns.",
    defeatTitle: "The Deeping Wall Breached",
    defeatEpilogue:
      "Isengard's berserkers carried the parapet and broke the Hornburg gate before dawn. Pour [3] Wall Boiling Oil on Siege Ladders and intercept the Culvert Sapper!",
    shadowVictoryTitle: "The Hornburg Shattered in Night",
    shadowVictoryEpilogue:
      "Isengard's ladders, blasting-fire, and Uruk-hai pikemen carried the Deeping Wall, ending the line of Rohan's defense inside the Coomb.",
    shadowDefeatTitle: "Isengard Broken at Dawn",
    shadowDefeatEpilogue:
      "Gandalf's dawn charge and the Huorns trapped your army in the Deeping Coomb. Deploy [3] Siege Ladders and escort the Blasting-Fire Sapper before Dawn breaks!",
    bounds: { minX: 112, maxX: 896, minY: 34, maxY: 526 },
    objective: { mode: "defend", label: "Deeping Wall", x: 92, y: 280, radius: 32, maxHp: 340 },
    phase2TriggerSec: 19,
    phase2EarlyKillSec: 11,
    phase2Banner: "Uruk Berserkers press the causeway as the battle for the Deeping Wall rages!",
    phase3TriggerSec: 28,
    phase3Banner: "First Light on the East! Golden Dawn blinds Isengard as Gandalf & Huorns descend!",
    phase3SoundCue: "battle-horn",
    setPiece: "helms-deep-breach",
    twistSummary:
      "Elevated Rampart & Siege Ladders! Defenders on the Rampart gain +60 Range & melee safety until Ladders dock or the Sapper (11s) blasts the Culvert! Pour [3] Boiling Oil & wait for Beat 3 Dawn!",
    shadowTwistSummary:
      "Storm the Elevated Rampart! Escort Siege Ladders to scale the wall (or deploy more with [3]), blast the Culvert at 11s, and take the Hornburg before Beat 3 Dawn blinds your Uruks!",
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
        label: "Wall Boiling Oil",
        effectKind: "boiling-oil",
        effectSummary: "Target Area: 86 Burn Dmg + Pitch Fire (6s)",
        description: "Tip cauldrons of boiling pitch along the battlements, searing siege ladders and berserkers.",
        banner: "Boiling oil pours down the Deeping Wall!",
        radius: 88,
        damage: 86,
        cooldownSec: 25,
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
        description: "Drives Uruk-hai up the causeway in siege frenzy (+45% atk, +20% speed).",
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
      "heal-ring": {
        label: "Deploy Siege Ladder",
        effectKind: "summon-reinforcement",
        effectSummary: "Target Area: Send Uruk Siege Ladder",
        description: "Deploys an iron-hooked assault ladder rushing straight at the Deeping Wall rampart.",
        banner: "Raise the siege ladders! Scale the Deeping Wall!",
        radius: 65,
        damage: 18,
        cooldownSec: 25,
        summonSpawn: {
          id: "hd-called-ladder",
          name: "Assault Siege Ladder",
          shortName: "Ladder",
          side: "shadow",
          faction: "shadow",
          archetype: "infantry",
          unitProfileId: "siege-ladder",
          soldiers: 5,
          hpScale: 0.75,
        },
      },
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
      { id: "aragorn-hornburg", name: "Aragorn (Hornburg)", shortName: "Aragorn", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "aragorn-helms-deep", isHero: true, x: 252, y: 278, facing: 0, soldiers: 4, hpScale: 1.25 },
      { id: "rohirrim-wall-1", name: "Rohirrim Wall Guard I", shortName: "Wall I", side: "free", faction: "rohan", archetype: "infantry", unitProfileId: "rohan-wall-guard", x: 235, y: 175, facing: 0 },
      { id: "rohirrim-wall-2", name: "Rohirrim Wall Guard II", shortName: "Wall II", side: "free", faction: "rohan", archetype: "infantry", unitProfileId: "rohan-wall-guard", x: 235, y: 385, facing: 0 },
      { id: "hornburg-bowmen", name: "Hornburg Bowmen", shortName: "Westfold Bows", side: "free", faction: "rohan", archetype: "archers", unitProfileId: "rohan-bowmen", x: 196, y: 280, facing: 0 },
      { id: "uruk-ladder-n", name: "Siege Ladder North", shortName: "Ladder N.", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "siege-ladder", x: 645, y: 148, facing: Math.PI, soldiers: 6, hpScale: 0.78 },
      { id: "uruk-pikemen-1", name: "Uruk-hai Pikemen I", shortName: "Uruks I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "uruk-pikemen", x: 655, y: 245, facing: Math.PI, hpScale: 0.9 },
      { id: "uruk-pikemen-2", name: "Uruk-hai Pikemen II", shortName: "Uruks II", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "uruk-pikemen", x: 660, y: 375, facing: Math.PI, hpScale: 0.9 },
      { id: "uruk-crossbows", name: "Isengard Crossbows", shortName: "Crossbows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "uruk-crossbows", x: 750, y: 280, facing: Math.PI, hpScale: 0.9 },
    ],
    phase2Companies: [
      { id: "uruk-captain-hd", name: "Uruk Assault Captain", shortName: "Uruk Capt.", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "uruk-captain", isHero: true, x: 845, y: 278, facing: Math.PI, soldiers: 3, hpScale: 0.96 },
      { id: "uruk-ladder-s", name: "Siege Ladder South", shortName: "Ladder S.", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "siege-ladder", x: 842, y: 408, facing: Math.PI, soldiers: 6, hpScale: 0.78 },
    ],
    phase3Companies: [
      { id: "gandalf-erkenbrand", name: "Gandalf & Erkenbrand", shortName: "Gandalf", side: "free", faction: "rohan", archetype: "cavalry", unitProfileId: "gandalf-shadowfax", isHero: true, x: 430, y: 48, facing: Math.PI / 2.2, initialTarget: { x: 525, y: 235 } },
      { id: "fangorn-huorns", name: "Huorn Wood", shortName: "Huorns", side: "free", faction: "free-peoples", archetype: "heavy", unitProfileId: "huorn-grove", x: 720, y: 508, facing: -Math.PI / 2, soldiers: 4, hpScale: 0.9, initialTarget: { x: 625, y: 340 } },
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
        { id: "deeping-wall-north", x: 286, y: 0, w: 28, h: 242, kind: "wall", crossings: [{ x: 300, y: 280 }], breachId: "deeping-ladder-n" },
        { id: "deeping-culvert", x: 286, y: 318, w: 28, h: 112, kind: "wall", crossings: [{ x: 300, y: 280 }], breachId: "deeping-culvert" },
        { id: "deeping-wall-south", x: 286, y: 430, w: 28, h: 130, kind: "wall", crossings: [{ x: 300, y: 280 }], breachId: "deeping-ladder-s" },
      ],
      zones: [
        { id: "hornburg-rampart", kind: "rampart", label: "Deeping Rampart", x: 222, y: 280, rx: 52, ry: 145, breachUnlockIds: ["deeping-culvert", "deeping-ladder-n", "deeping-ladder-s"] },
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
    battleStyleTag: "Kaiju Demolition & Flood",
    lighting: "volcanic",
    briefing:
      "Treebeard and the awakened giants of Fangorn march into the smoking pit of Nan Curunír! Hurl Orthanc masonry, shatter the Northern Isen Dam to drown Saruman's burning Fire-Pits, and tear down the Ring of Isengard.",
    shadowBriefing:
      "Defend the Northern Isen Dam and Orthanc's Ring against Treebeard's towering Ents. Stoke burning Fire-Pits in the Ents' path and use [Q] Furnace Detonation & crossbows to bring down the giants!",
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
    phase2TriggerSec: 14,
    phase2EarlyKillSec: 8,
    phase2Banner: "Flood Ents surge down from the river sluices as Saruman's Orthanc Guard sallies!",
    setPiece: "isengard-dam",
    twistSummary:
      "Giant Demolition & Flood! Break the Northern Isen Dam with Treebeard's [Q] Root-Quake or [4] Boulder Hail to flood the whole pit, snuff Fire-Pits & crack the Ring!",
    shadowTwistSummary:
      "Guard the Northern Isen Dam! While the Dam stands, Orthanc Fire-Pits scorch Ents; [3] Stoke Fire-Pits erupts extra furnace vents across Nan Curunír!",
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
        label: "Huorn Ambush Grove",
        effectKind: "summon-reinforcement",
        effectSummary: "Target Area: Summon Huorn Thicket",
        description: "Dark, ancient Huorns creep up from the earth at the target point to snare Orcs & Wargs.",
        banner: "The Huorns close in! Ancient roots rise around Orthanc!",
        radius: 82,
        damage: 28,
        cooldownSec: 26,
        summonSpawn: {
          id: "isengard-called-huorns",
          name: "Fangorn Huorns",
          shortName: "Huorns",
          side: "free",
          faction: "free-peoples",
          archetype: "infantry",
          unitProfileId: "huorn-grove",
          soldiers: 5,
          hpScale: 0.85,
        },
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
      "heal-ring": {
        label: "Stoke Fire-Pits",
        effectKind: "stoke-fire",
        effectSummary: "Target Area: 52 Fire + Empower Garrison",
        description: "Vents molten furnace fire and whips nearby Isengard defenders into frenzy.",
        banner: "Orthanc's bellows roar! Blazing vents scorch Nan Curunír!",
        radius: 90,
        damage: 52,
        cooldownSec: 25,
      },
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
      { id: "isengard-orcs", name: "Isengard Garrison", shortName: "Orcs", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 615, y: 175, facing: Math.PI, hpScale: 1.12 },
      { id: "dunland-raiders", name: "Dunland Guard", shortName: "Dunlendings", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "dunland-guard", x: 615, y: 385, facing: Math.PI, hpScale: 1.12 },
      { id: "orthanc-crossbows", name: "Orthanc Crossbows", shortName: "Crossbows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "uruk-crossbows", x: 742, y: 280, facing: Math.PI, hpScale: 1.05 },
    ],
    phase2Companies: [
      { id: "isen-flood-ents", name: "River Isen Surge", shortName: "Flood Ents", side: "free", faction: "free-peoples", archetype: "heavy", unitProfileId: "ent-flood", x: 415, y: 54, facing: Math.PI / 4, soldiers: 3, hpScale: 1.0, initialTarget: { x: 484, y: 92 } },
      { id: "orthanc-captain", name: "Orthanc Guard Captain", shortName: "Orthanc Capt.", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "orthanc-captain", isHero: true, x: 828, y: 280, facing: Math.PI, soldiers: 3, hpScale: 0.95 },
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
    battleStyleTag: "River Crossing & Span Collapse",
    lighting: "night-firelight",
    briefing:
      "Morgul legions cross the moonlit River Anduin! Hold the shattered West Bank for 50 seconds with Faramir's Rangers and Gondor's garrison. Use [3] Collapse East Span to drop the central stone bridge and sink oncoming Morgul Rafts with [Q] Ithilien Snipe!",
    shadowBriefing:
      "Force the Anduin bridges and river crossings under cover of darkness! Row Morgul Rafts across both flanks with [3] Launch Rafts and overwhelm Faramir's West Bank garrison before 50 seconds expire.",
    victoryTitle: "Ordered Retreat to the Causeway",
    victoryEpilogue:
      "Faramir's Rangers shattered the eastern piers and bled the vanguard across every broken arch before drawing back in good order toward the Rammas Echor.",
    defeatTitle: "Shattered on the West Bank",
    defeatEpilogue:
      "Morgul rafts and Haradrim bowmen overwhelmed the shattered piers. Collapse the East Span early with [3] and focus Faramir's [Q] Ithilien Snipe on crossing rafts!",
    shadowVictoryTitle: "Osgiliath Swept Clean",
    shadowVictoryEpilogue:
      "Morgul blades and Haradrim arrows crushed the West Bank garrison in the dark, clearing the Great Road straight to the Pelennor.",
    shadowDefeatTitle: "Gondor's Retreat Holds",
    shadowDefeatEpilogue:
      "Faramir's Rangers slipped back toward the Causeway intact. Launch extra Morgul Rafts across both river channels once the central span falls!",
    bounds: { minX: 60, maxX: 896, minY: 36, maxY: 524 },
    objective: { mode: "survive", label: "West Bank", x: 220, y: 280, radius: 52, surviveSec: 50, holdZone: true },
    phase2TriggerSec: 22,
    phase2EarlyKillSec: 14,
    phase2Banner: "Gothmog's assault captain leads Siege Trolls & Haradrim onto the East Bank!",
    setPiece: "osgiliath-rafts",
    twistSummary:
      "Bridge Demolition & Raft Defense! Trigger [3] Collapse East Span to shatter the central bridge forever—forcing all Orcs onto slow rafts vulnerable to Faramir's [Q] Ithilien Snipe!",
    shadowTwistSummary:
      "Double River Assault! Push across the central span before Faramir collapses it, then ferry troops across north & south channels with [3] Launch Rafts!",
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
        label: "Collapse East Span",
        effectKind: "bridge-collapse",
        effectSummary: "Destroys Central Span + 92 Rubble Dmg",
        description: "Faramir's sappers detonate the central Osgiliath stone span (92 dmg & forces Orcs onto rafts); subsequent casts drop heavy rubble.",
        banner: "Drop the span! The central bridge crashes into the Anduin!",
        radius: 96,
        damage: 92,
        cooldownSec: 26,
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
    shadowPowerOverrides: {
      "heal-ring": {
        label: "Launch Morgul Rafts",
        effectKind: "summon-reinforcement",
        effectSummary: "Target Area: Launch River Assault Raft",
        description: "Launches an armored Morgul skiff rowing across deep Anduin waters toward the West Bank.",
        banner: "Dark rafts push across the black water of Osgiliath!",
        radius: 70,
        damage: 16,
        cooldownSec: 24,
        summonSpawn: {
          id: "osgiliath-called-raft",
          name: "Morgul River Raft",
          shortName: "Raft",
          side: "shadow",
          faction: "shadow",
          archetype: "infantry",
          unitProfileId: "morgul-raft",
          soldiers: 5,
          hpScale: 0.68,
        },
      },
    },
    startingCompanies: [
      { id: "osgiliath-guard-1", name: "Osgiliath Garrison I", shortName: "Garrison I", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "gondor-guard", x: 305, y: 205, facing: 0, hpScale: 1.75 },
      { id: "osgiliath-guard-2", name: "Osgiliath Garrison II", shortName: "Garrison II", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "gondor-guard", x: 305, y: 355, facing: 0, hpScale: 1.75 },
      { id: "faramir-rangers", name: "Faramir's Rangers", shortName: "Faramir", side: "free", faction: "gondor", archetype: "archers", unitProfileId: "faramir-rangers", isHero: true, x: 185, y: 280, facing: 0, hpScale: 1.65 },
      { id: "morgul-rafts-1", name: "Morgul Vanguard I", shortName: "Morgul I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 690, y: 205, facing: Math.PI, hpScale: 0.65 },
      { id: "morgul-rafts-2", name: "Morgul Vanguard II", shortName: "Morgul II", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 690, y: 355, facing: Math.PI, hpScale: 0.65 },
      { id: "morgul-skirmishers", name: "Morgul Skirmishers", shortName: "Skirmish", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "orc-archers", x: 765, y: 280, facing: Math.PI, hpScale: 0.7 },
    ],
    phase2Companies: [
      { id: "gothmog-lieutenant", name: "Gothmog's Siege Guard", shortName: "Gothmog", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "gothmog-captain", isHero: true, x: 838, y: 278, facing: Math.PI, soldiers: 2, hpScale: 0.76 },
      { id: "haradrim-osgiliath", name: "Haradrim Bowmen", shortName: "Harad Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "haradrim-bowmen", x: 838, y: 405, facing: Math.PI, hpScale: 0.65 },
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
        { id: "osgiliath-center-span", x: 526, y: 244, w: 84, h: 72, kind: "river", crossings: [], collapseId: "osgiliath-center-span" },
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
    battleStyleTag: "Colossi, Cavalry & Ghost Tide · 3-Beat",
    lighting: "storm-dawn",
    briefing:
      "The Dawnless Day lies heavy over the Pelennor. Hold the Great Gate against Grond's advance until the Horns of Rohan sound from the north, withstand Haradrim War-Mûmakil & the Witch-king's Fell Beast, and unleash the Oathbreakers from Harlond!",
    shadowBriefing:
      "Lead Mordor's legions across the Pelennor Fields! Escort Grond to shatter the Great Gate, trample Gondor's shield-wall with War-Mûmakil, and swoop down atop the Witch-king's Fell Beast before Aragorn lands the Oathbreakers!",
    victoryTitle: "Dawn Breaks Over the Pelennor",
    victoryEpilogue:
      "Théoden's riders, Gondor's Tower Guard, and the pale Oathbreakers shattered the hosts of Mordor upon the green fields. Though hard-bought, the White City stands unbroken.",
    defeatTitle: "The Great Gate Falls",
    defeatEpilogue:
      "Grond and the hosts of Minas Morgul broke the White City's gate. Focus melee sorties on Grond, shoot down Mûmakil with archers, and sweep Mordor's rear with [3] Oathbreakers Tide!",
    shadowVictoryTitle: "The Great Gate Shattered",
    shadowVictoryEpilogue:
      "Beneath Grond's iron blows, Mûmakil tread, and Fell Beast terror, the Great Gate fell and the White City lay open to Barad-dûr.",
    shadowDefeatTitle: "Morgul Broken on the Pelennor",
    shadowDefeatEpilogue:
      "The Horns of Rohan and the Oathbreakers shattered your host before the Great Gate. Screen Grond and crush Gondor's bowmen with [3] Mûmakil Stampede!",
    bounds: { minX: 108, maxX: 882, minY: 34, maxY: 526 },
    objective: { mode: "defend", label: "Great Gate", x: 86, y: 280, radius: 30, maxHp: 320 },
    phase2TriggerSec: 18,
    phase2EarlyKillSec: 11,
    phase2Banner:
      "Horns of Rohan! Théoden & Éomer charge north as Mûmakil & the Winged Witch-king enter!",
    phase3TriggerSec: 32,
    phase3Banner:
      "Black Sails at Harlond! Aragorn & the Oathbreakers sweep across the Pelennor!",
    phase3SoundCue: "battle-ghost",
    setPiece: "pelennor-grond",
    twistSummary:
      "3-Beat Colossal Siege! Stop Grond (9s) in melee, shoot down trampling Mûmakil & the flying Witch-king in Phase II, and unleash [3] Oathbreakers Tide + Aragorn at Harlond!",
    shadowTwistSummary:
      "Escort Grond down Pelennor Road! Trample infantry with Phase II Haradrim Mûmakil, stoop over walls with the Witch-king's Fell Beast, and crush Gondor before Harlond falls!",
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
      "heal-ring": {
        label: "Oathbreakers Tide",
        effectKind: "oathbreaker-sweep",
        effectSummary: "Target Area: 88 Spectral Dmg + Dread & Slow",
        description: "The Dead Men of Dunharrow sweep across the targeted field, dealing 88 spectral damage and terrifying Mordor.",
        banner: "The Dead keep their oath! Pale blades sweep the Pelennor!",
        radius: 102,
        damage: 88,
        cooldownSec: 26,
      },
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
        description: "Drives Grond, Mûmakil, and Mordor hosts forward (+45% attack, +20% speed) for 6s.",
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
      "heal-ring": {
        label: "Mûmakil Stampede",
        effectKind: "fell-swoop",
        effectSummary: "Target Area: 78 Trample Dmg + Scatter",
        description: "Triggers a ferocious Mûmakil & Fell Beast rush crushing defenders across the targeted field.",
        banner: "Sound the Harad horns! Trample the captains of Gondor!",
        radius: 96,
        damage: 78,
        cooldownSec: 26,
      },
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
      { id: "pelennor-mumakil", name: "Haradrim War-Mûmakil", shortName: "Mûmakil", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "mumakil-oliphaunt", x: 845, y: 375, facing: Math.PI, soldiers: 2, hpScale: 1.05 },
      { id: "witch-king-pelennor", name: "Witch-king (Fell Beast)", shortName: "Witch-king", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "witch-king-fellbeast", isHero: true, x: 845, y: 168, facing: Math.PI, soldiers: 1, hpScale: 0.96 },
      { id: "haradrim-bowmen", name: "Haradrim Bowmen", shortName: "Harad Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "haradrim-bowmen", x: 845, y: 268, facing: Math.PI, hpScale: 0.88 },
    ],
    phase3Companies: [
      { id: "aragorn-harlond", name: "King Elessar", shortName: "Aragorn", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "aragorn-king", isHero: true, x: 755, y: 505, facing: -Math.PI * 0.75, soldiers: 4, hpScale: 1.15, initialTarget: { x: 560, y: 320 } },
      { id: "oathbreakers-harlond", name: "Oathbreakers Host", shortName: "Oathbreakers", side: "free", faction: "elves", archetype: "infantry", unitProfileId: "oathbreakers-host", x: 815, y: 505, facing: -Math.PI * 0.75, soldiers: 6, hpScale: 0.95, initialTarget: { x: 640, y: 300 } },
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
        { id: "minas-tirith-rampart", kind: "high-ground", label: "White Gate Wall", x: 162, y: 280, rx: 46, ry: 88 },
        { id: "pelennor-north-rise", kind: "high-ground", label: "North Pelennor", x: 375, y: 104, rx: 92, ry: 40 },
        { id: "rammas-ruins", kind: "cover", label: "Rammas Ruins", x: 580, y: 280, rx: 46, ry: 88 },
        { id: "pelennor-floodplain", kind: "mire", label: "Anduin Silt", x: 825, y: 465, rx: 52, ry: 44 },
      ],
      labels: [
        { text: "MINAS TIRITH", x: 42, y: 68 },
        { text: "PELENNOR FIELDS", x: 460, y: 44 },
        { text: "RAMMAS ECHOR", x: 588, y: 520 },
        { text: "HARLOND QUAYS", x: 785, y: 524 },
        { text: "RIVER ANDUIN", x: 932, y: 165, rotate: Math.PI / 2, tone: "water" },
      ],
    },
  },
  {
    id: "battle-morannon",
    title: "Battle of the Morannon",
    dateLabel: "March 25, T.A. 3019",
    theater: "Slag-hills before the Black Gate",
    battleStyleTag: "Last Stand Under the Eye · 3-Beat",
    lighting: "volcanic",
    briefing:
      "Outnumbered before the Teeth of Mordor, hold the Twin Slag-hills with Aragorn and Gandalf for 55 seconds so Sauron's Eye stays fixed upon your banners. Dodge the Lidless Gaze, call Great Eagles to clash with Fell Beasts, and buy Frodo his final hour!",
    shadowBriefing:
      "Pour forth from the Black Gate behind the Mouth of Sauron! Seize both Twin Slag-hills to stall Frodo's Mount Doom clock, blast defenders with Sauron's Lidless Gaze, and crush the West before Eagles and Orodruin end it all!",
    victoryTitle: "The Ring Perishes in Fire",
    victoryEpilogue:
      "Just as Fell Beasts stooped and Olog-hai pressed the twin rings, Mount Doom thundered—the Black Gate collapsed, the Great Eagles soared south toward Orodruin, and the long peace of King Elessar's reign dawned.",
    defeatTitle: "The Captains of the West Fall",
    defeatEpilogue:
      "Mordor's endless legions broke the twin hills before Frodo could reach Sammath Naur. Keep squads on both Slag-Hills, dodge Sauron's crimson Gaze, and call [3] Eagle Air-Cover!",
    shadowVictoryTitle: "The Last Host Broken at the Gate",
    shadowVictoryEpilogue:
      "Sauron's Olog-hai, Fell Beasts, and Easterlings overran the Slag-hills in overwhelming numbers, extinguishing the final muster of Gondor and Rohan.",
    shadowDefeatTitle: "Mount Doom Erupts!",
    shadowDefeatEpilogue:
      "The Captains of the West held the Slag-hills and bought the Ring-bearer his final hour! Contest both hills early with Olog-hai shock and [3] Fell Beast Swoop!",
    bounds: { minX: 48, maxX: 850, minY: 36, maxY: 524 },
    objective: { mode: "survive", label: "Mount Doom Clock", x: 265, y: 280, radius: 46, surviveSec: 55, holdZone: true },
    phase2TriggerSec: 25,
    phase2EarlyKillSec: 16,
    phase2Banner: "The Eagles are coming! Gwaihir dives from the north as Olog-hai Trolls encircle the hills!",
    phase3TriggerSec: 33,
    phase3Banner: "The Ringwraiths stoop on Fell Beasts! Clash in the smoke before the Black Gate!",
    phase3SoundCue: "battle-roar",
    setPiece: "morannon-gaze",
    twistSummary:
      "Twin Slag-Hills & Sweeping Eye! Hold BOTH hills to speed Frodo's clock (1.25×); losing both stalls it! Dodge Sauron's crimson Gaze beam and call [3] Eagle Air-Cover!",
    shadowTwistSummary:
      "Capture both Slag-Hills to stall Frodo's Mount Doom clock! Command the Mouth of Sauron ([Q] Lidless Terror) and swoop with [3] Fell Beast Swoop!",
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
        cooldownSec: 13,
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
        label: "Eagle Air-Cover",
        effectKind: "summon-reinforcement",
        effectSummary: "Target Area: Summon Great Eagles",
        description: "Calls a fresh wing of Great Eagles soaring over the Black Gate to break Mordor encirclements.",
        banner: "Gwaihir answers! Great Eagles stoop into the smoke of Mordor!",
        radius: 86,
        damage: 36,
        cooldownSec: 28,
        summonSpawn: {
          id: "morannon-called-eagles",
          name: "Eagles of the Crags",
          shortName: "Eagles",
          side: "free",
          faction: "free-peoples",
          archetype: "cavalry",
          unitProfileId: "great-eagles",
          soldiers: 3,
          hpScale: 0.9,
        },
      },
      "arrow-volley": {
        label: "Eagle Strike",
        effectKind: "eagle-swoop",
        effectSummary: "Target Area: 86 Dive Dmg + Knockback",
        description: "Great Eagles stoop from the clouds, smashing and knocking back Mordor's legions.",
        banner: "The Eagles! Gwaihir dives upon the Black Gate's vanguard!",
        radius: 92,
        damage: 86,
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
      "heal-ring": {
        label: "Fell Beast Swoop",
        effectKind: "fell-swoop",
        effectSummary: "Target Area: 76 Shadow Dive + Dread",
        description: "Winged Ringwraiths stoop upon the targeted Slag-hill, blasting and terrifying defenders.",
        banner: "Nazgûl shrieks tear the ash clouds above the Slag-hills!",
        radius: 95,
        damage: 76,
        cooldownSec: 26,
      },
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
      { id: "aragorn-morannon", name: "King Elessar", shortName: "Aragorn", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "aragorn-morannon", isHero: true, x: 295, y: 175, facing: 0, soldiers: 4, hpScale: 1.45 },
      { id: "gandalf-morannon", name: "Gandalf the White", shortName: "Gandalf", side: "free", faction: "free-peoples", archetype: "heavy", unitProfileId: "gandalf-morannon", isHero: true, x: 240, y: 280, facing: 0, soldiers: 1, hpScale: 1.55 },
      { id: "gondor-host-m", name: "Host of Gondor", shortName: "Gondor", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "gondor-guard", x: 300, y: 385, facing: 0, hpScale: 1.55 },
      { id: "ithilien-rangers-m", name: "Rangers & Archers", shortName: "Rangers", side: "free", faction: "gondor", archetype: "archers", unitProfileId: "ithilien-rangers", x: 185, y: 280, facing: 0, hpScale: 1.5 },
      { id: "eomer-riders-m", name: "Riders of Éomer", shortName: "Éomer", side: "free", faction: "rohan", archetype: "cavalry", unitProfileId: "eomer-riders", isHero: true, x: 315, y: 455, facing: 0, hpScale: 1.45 },
      { id: "mouth-of-sauron", name: "Mouth of Sauron", shortName: "Mouth", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "mouth-of-sauron", isHero: true, x: 645, y: 280, facing: Math.PI, soldiers: 2, hpScale: 0.85 },
      { id: "morannon-orcs-1", name: "Morannon Guard I", shortName: "Mordor I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 665, y: 175, facing: Math.PI, hpScale: 0.68 },
      { id: "morannon-orcs-2", name: "Morannon Guard II", shortName: "Mordor II", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 665, y: 385, facing: Math.PI, hpScale: 0.68 },
      { id: "easterling-bows", name: "Easterling Bowmen", shortName: "Rhûn Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "easterling-bowmen", x: 755, y: 280, facing: Math.PI, hpScale: 0.68 },
    ],
    phase2Companies: [
      { id: "great-eagles-morannon", name: "Great Eagles", shortName: "Eagles", side: "free", faction: "free-peoples", archetype: "cavalry", unitProfileId: "great-eagles", x: 465, y: 50, facing: Math.PI / 2, soldiers: 5, hpScale: 1.3, initialTarget: { x: 560, y: 260 } },
      { id: "morannon-trolls", name: "Olog-hai Trolls", shortName: "Olog-hai", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "olog-hai-troll", x: 825, y: 278, facing: Math.PI, hpScale: 0.72 },
      { id: "morgul-north", name: "Black Gate Flank N.", shortName: "Flank N.", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 815, y: 120, facing: Math.PI, hpScale: 0.66 },
      { id: "morgul-south", name: "Black Gate Flank S.", shortName: "Flank S.", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 815, y: 440, facing: Math.PI, hpScale: 0.66 },
    ],
    phase3Companies: [
      { id: "morannon-fell-beasts", name: "Winged Nazgûl", shortName: "Fell Beasts", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "fell-beast-pack", x: 830, y: 78, facing: Math.PI * 0.75, soldiers: 2, hpScale: 0.8 },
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
