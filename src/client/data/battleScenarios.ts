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
    effectSummary: "-45% Infantry, -25% Ally Dmg · -25% Spd · 6s",
    description: "Braces Free Peoples lines (-45% dmg taken on Infantry, -25% on others, -25% speed) for 6s.",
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
    effectSummary: "Allies: +35% Speed & Attack · 6s",
    description: "+35% speed & attack damage for all Shadow companies for 6s.",
    banner: "Drums in the deep! Shadow legions surge forward!",
    durationSec: 6,
    cooldownSec: 20,
  },
  "shield-wall": {
    id: "shield-wall",
    label: "Iron Phalanx",
    hotkey: "2",
    effectSummary: "-45% Infantry, -25% Ally Dmg · -25% Spd · 6s",
    description: "Braces Shadow lines (-45% dmg taken on Infantry, -25% on others, -25% speed) for 6s.",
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
    effectSummary: "Target Area: Heal +42% HP & Rally Fallen",
    description: "Restores +42% max HP and rallies fallen soldiers within the targeted circle.",
    banner: "Elven Light! The wounded are restored and stand fast!",
    radius: 95,
    cooldownSec: 26,
  },
  "arrow-volley": {
    id: "arrow-volley",
    label: "Arrow Volley",
    hotkey: "4",
    effectSummary: "Target Area: 72 Damage to Enemies",
    description: "Unleashes a focused hail of arrows across the targeted enemy ground.",
    banner: "Volley loose! Shadows scatter beneath a rain of shafts!",
    radius: 88,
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
    effectSummary: "Target Area: Rally +42% HP & Reform Ranks",
    description: "Drives Shadow companies forward, restoring +42% HP and reforming fallen ranks.",
    banner: "Fear drives the host! Broken ranks surge back into battle!",
    radius: 95,
    cooldownSec: 26,
  },
  "arrow-volley": {
    id: "arrow-volley",
    label: "Black Volley",
    hotkey: "4",
    effectSummary: "Target Area: 72 Damage to Free Peoples",
    description: "Unleashes a dark storm of poisoned shafts across the targeted enemy ground.",
    banner: "Black Volley! Dark-fletched shafts rain upon the Free Peoples!",
    radius: 88,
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
    abilityOverrides: {
      horn: {
        label: "Horns of Westernesse",
        description: "+35% speed & attack damage for Númenórean & Elven hosts for 6s.",
        banner: "Horns of Tar-Minastir! Press the pincer on the Gwathló!",
      },
      "shield-wall": {
        label: "Sea-Guard Shield Wall",
        description: "Locks Númenórean & Elven shields (-45% dmg taken on Infantry, -25% on others) for 6s.",
        banner: "Shields of Westernesse locked! Hold the riverhead!",
      },
    },
    powerOverrides: {
      "arrow-volley": {
        label: "Steel-Bow Storm",
        description: "Númenórean hollowbow corps loose heavy steel-fletched shafts on the target zone.",
        banner: "Steel-Bow Storm! Heavy Westernesse shafts sweep the bank!",
      },
    },
    shadowAbilityOverrides: {
      horn: {
        label: "Dark Lord's Fury",
        description: "+35% speed & attack damage for Sauron's Eriador host for 6s.",
        banner: "Break the sea-kings! Hold the Tharbad road!",
      },
    },
    shadowPowerOverrides: {
      "arrow-volley": {
        label: "Eriador Dark Volley",
        description: "Orc bowmen rain black shafts across the Lond Daer quays.",
        banner: "Black-fletched arrows rain along the Greyflood bank!",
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
      { id: "sauron-eriador-guard", name: "Sauron & Guard", shortName: "Sauron", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "sauron-mordor", isHero: true, x: 822, y: 278, facing: Math.PI, soldiers: 2, hpScale: 0.96 },
      { id: "gwathlo-warg-pack", name: "Gwathló Warg Raiders", shortName: "Wargs", side: "shadow", faction: "shadow", archetype: "cavalry", unitProfileId: "warg-riders", x: 820, y: 165, facing: Math.PI, hpScale: 0.88 },
      { id: "tharbad-orc-reserve", name: "Tharbad Orc Reserve", shortName: "Orc Res.", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 820, y: 392, facing: Math.PI, hpScale: 0.88 },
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
    objective: { mode: "assault", label: "Udûn Gate", x: 866, y: 280, radius: 34, maxHp: 300 },
    phase2TriggerSec: 20,
    phase2EarlyKillSec: 11,
    phase2Banner:
      "Durin's Folk and Anárion's knights surge into the flank as Sauron himself comes forth!",
    abilityOverrides: {
      horn: {
        label: "Alliance Banners",
        description: "+35% speed & attack damage for Elves, Dúnedain & Dwarves for 6s.",
        banner: "Banners of Lindon and Elendil! For the Last Alliance!",
      },
      "shield-wall": {
        label: "Noldor Phalanx",
        description: "Locks Elven & Dúnedain shields (-45% dmg taken on Infantry, -25% on others) for 6s.",
        banner: "Shield-wall of the West! Hold fast against Mordor!",
      },
    },
    powerOverrides: {
      "arrow-volley": {
        label: "Silvan Volley",
        description: "Archers of Lórien and Greenwood rain white-fletched shafts on the target zone.",
        banner: "Silvan Volley! Arrows of Lórien and Greenwood sweep Dagorlad!",
      },
    },
    shadowAbilityOverrides: {
      horn: {
        label: "The One's Command",
        description: "+35% speed & attack damage for all Sauron's hosts for 6s.",
        banner: "The Dark Lord commands! Crush the Alliance before Udûn!",
      },
    },
    shadowPowerOverrides: {
      "arrow-volley": {
        label: "Rhûn & Harad Volley",
        description: "Easterling and Haradrim bowmen loose a dark rain across Dagorlad.",
        banner: "Easterling and Haradrim shafts darken the plain of Dagorlad!",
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
      { id: "sauron-black-guard", name: "Sauron the Dark Lord", shortName: "Sauron", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "sauron-mordor", isHero: true, x: 825, y: 278, facing: Math.PI, soldiers: 2, hpScale: 0.98 },
      { id: "haradrim-alliance-bows", name: "Haradrim Bowmen", shortName: "Haradrim", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "haradrim-bowmen", x: 825, y: 165, facing: Math.PI, hpScale: 0.88 },
      { id: "gorgoroth-troll-guard", name: "Gorgoroth Siege Trolls", shortName: "Trolls", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "olog-hai-troll", x: 825, y: 392, facing: Math.PI, hpScale: 0.85 },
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
    objective: { mode: "assault", label: "Moria East Gate", x: 88, y: 280, radius: 32, maxHp: 260 },
    phase2TriggerSec: 18,
    phase2EarlyKillSec: 10,
    phase2Banner: "Dáin Ironfoot's Iron Hills march up from the south as Azog's Troll Guard sallies!",
    abilityOverrides: {
      horn: { label: "Baruk Khazâd!", description: "+35% speed & attack damage for all Dwarven companies for 6s.", banner: "Baruk Khazâd! Khazâd ai-mênu!" },
      "shield-wall": { label: "Oakenshield", description: "Braces Dwarven ranks (-45% dmg taken on Infantry, -25% on others) for 6s.", banner: "Oakenshield! Hold the stone of Dimrill Dale!" },
    },
    powerOverrides: {
      "arrow-volley": {
        label: "Throwing Axes",
        description: "Dwarven throwing-axes and crag stones shatter Orc formations in the zone.",
        banner: "Throwing Axes! Khazâd steel rains before Moria's Gate!",
      },
    },
    shadowAbilityOverrides: {
      horn: { label: "Azog's War-Cry", description: "+35% speed & attack damage for all Moria Orcs for 6s.", banner: "Gundabad and Moria! Tear them from the steps!" },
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
      { id: "azog-troll-guard", name: "Azog's Troll Guard", shortName: "Azog Guard", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "olog-hai-troll", x: 145, y: 278, facing: 0, hpScale: 0.95 },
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
    objective: { mode: "defend", label: "Ravenhill Spur", x: 108, y: 280, radius: 28, maxHp: 280 },
    phase2TriggerSec: 20,
    phase2EarlyKillSec: 11,
    phase2Banner: "Thorin Oakenshield sallies from Erebor while the Great Eagles stoop from the north!",
    abilityOverrides: {
      horn: { label: "King Under Mountain", description: "+35% speed & attack damage for all allied bands for 6s.", banner: "To the King! Elves, Men, and Dwarves charge together!" },
      "shield-wall": { label: "Dale & Elf-Hedge", description: "Braces defensive lines (-45% dmg taken on Infantry, -25% on others) for 6s.", banner: "Hold Ravenhill Spur! Not one step back!" },
    },
    powerOverrides: {
      "arrow-volley": {
        label: "Mirkwood Volley",
        description: "Woodland Elf archers rain a deadly sky-darkening volley across the slope.",
        banner: "Mirkwood Volley! Elven-shafts sweep the vale of Dale!",
      },
    },
    startingCompanies: [
      { id: "woodland-elves", name: "Woodland Elves", shortName: "Elf Bows", side: "free", faction: "elves", archetype: "archers", unitProfileId: "woodland-elves", x: 210, y: 195, facing: 0, hpScale: 1.15 },
      { id: "men-of-dale", name: "Men of Dale", shortName: "Dale Guard", side: "free", faction: "free-peoples", archetype: "infantry", unitProfileId: "men-of-dale", x: 270, y: 345, facing: 0, hpScale: 1.2 },
      { id: "iron-hills-guard", name: "Dwarven Guard", shortName: "Dwarf Guard", side: "free", faction: "dwarves", archetype: "heavy", unitProfileId: "longbeard-axes", x: 280, y: 225, facing: 0, soldiers: 4, hpScale: 0.9 },
      { id: "gundabad-goblins", name: "Misty Goblins", shortName: "Goblins", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "goblin-horde", x: 565, y: 205, facing: Math.PI, hpScale: 1.05 },
      { id: "gundabad-wargs", name: "Warg Riders", shortName: "Wargs", side: "shadow", faction: "shadow", archetype: "cavalry", unitProfileId: "warg-riders", x: 585, y: 365, facing: Math.PI, hpScale: 1.05 },
      { id: "goblin-trackers", name: "Goblin Archers", shortName: "Goblin Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "orc-archers", x: 690, y: 278, facing: Math.PI, hpScale: 1.0 },
    ],
    phase2Companies: [
      { id: "thorin-sally", name: "Thorin's Sally", shortName: "Thorin", side: "free", faction: "dwarves", archetype: "cavalry", unitProfileId: "thorin-sally", isHero: true, x: 135, y: 280, facing: 0, soldiers: 5, hpScale: 0.9, initialTarget: { x: 465, y: 278 } },
      { id: "great-eagles-five", name: "Great Eagles", shortName: "Eagles", side: "free", faction: "free-peoples", archetype: "cavalry", unitProfileId: "great-eagles", x: 440, y: 52, facing: Math.PI / 2, soldiers: 4, hpScale: 0.95, initialTarget: { x: 585, y: 235 } },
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
      "Five Black Riders close around the hilltop ruins of Amon Sûl in the dead of night. Keep Aragorn, the Hobbits, and the firebrand circle alive for 45 seconds until the Nazgûl recoil from flame and Elbereth's name.",
    shadowBriefing:
      "Lead the Witch-king and the Black Riders up the dark slopes of Amon Sûl. Crush Strider and the Hobbit watch inside the 45-second night window before dawn and firebrands drive you back.",
    victoryTitle: "Driven Back Into the Dark",
    victoryEpilogue:
      "Leaping forward with blazing brands in both hands, Strider drove the Witch-king's company back down the Weather Hills before daybreak.",
    defeatTitle: "Overwhelmed on Amon Sûl",
    defeatEpilogue:
      "The Ringwraiths closed the dell and claimed the Ring before dawn. Keep your firebrands moving and guard the Hobbit watch.",
    shadowVictoryTitle: "The Ring Reclaimed on Amon Sûl",
    shadowVictoryEpilogue:
      "Beneath the pale terror of the Nazgûl, the Ranger fell and the One Ring was borne swiftly eastward toward Barad-dûr.",
    shadowDefeatTitle: "Repulsed by Flame & Elbereth",
    shadowDefeatEpilogue:
      "Strider's firebrands held the dell until dawn broke over the Weather Hills. Converge from both sides and target the torches early.",
    bounds: { minX: 54, maxX: 906, minY: 42, maxY: 518 },
    objective: { mode: "survive", label: "Hold Dell", x: 480, y: 280, radius: 42, surviveSec: 45 },
    phase2TriggerSec: 24,
    phase2EarlyKillSec: 16,
    phase2Banner: "The Witch-king and his Ringwraiths converge from all sides in the dark!",
    abilityOverrides: {
      horn: { label: "Firebrands", description: "+35% speed & attack damage as blazing brands scatter the shadow for 6s.", banner: "Firebrands ablaze! Aragorn strikes with flame!" },
      "shield-wall": { label: "Stand Fast", description: "Braces the watch-ring (-45% dmg taken on Infantry, -25% on others) for 6s.", banner: "O Elbereth! Stand fast inside the stone ring!" },
    },
    powerOverrides: {
      "arrow-volley": {
        label: "Firebrand Hail",
        description: "Blazing brands and stone-throws drive back Wraiths inside the targeted circle.",
        banner: "Blazing firebrands rain down across Amon Sûl!",
      },
    },
    shadowAbilityOverrides: {
      horn: { label: "Fell Screech", description: "+35% speed & attack damage for all Ringwraiths for 6s.", banner: "The Black Breath descends upon Amon Sûl!" },
    },
    shadowPowerOverrides: {
      "arrow-volley": {
        label: "Morgul Terror",
        description: "Spectral darts and dread chill strike the defenders inside the stone ring.",
        banner: "Morgul chill pierces the watch-circle of Amon Sûl!",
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
      { id: "witch-king-sull", name: "The Witch-king", shortName: "Witch-king", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "witch-king", isHero: true, x: 840, y: 280, facing: Math.PI, soldiers: 2, hpScale: 0.7 },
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
    objective: { mode: "survive", label: "Hold Bridge", x: 545, y: 280, radius: 42, surviveSec: 45 },
    phase2TriggerSec: 18,
    phase2EarlyKillSec: 10,
    phase2Banner: "Durin's Bane strides out of the flame! 'You cannot pass!'",
    abilityOverrides: {
      horn: {
        label: "Flame of Anor",
        description: "+35% speed & attack damage as Gandalf raises Glamdring and Narya's fire for 6s.",
        banner: "Servant of the Secret Fire, wielder of the flame of Anor!",
      },
      "shield-wall": {
        label: "You Cannot Pass!",
        description: "Braces the bridgehead (-45% dmg taken on Infantry, -25% on others) for 6s.",
        banner: "You cannot pass! Hold the narrow span of Khazad-dûm!",
      },
    },
    powerOverrides: {
      "arrow-volley": {
        label: "Elven Volley",
        description: "Legolas's rapid arrows and Dwarven axes sweep the Second Hall approach.",
        banner: "White shafts streak through the pillar-hall of Moria!",
      },
    },
    shadowAbilityOverrides: {
      horn: {
        label: "Shadow & Flame",
        description: "+35% speed & attack damage for Durin's Bane and Moria's hordes for 6s.",
        banner: "Drums in the deep! Shadow and flame roll across the Second Hall!",
      },
    },
    shadowPowerOverrides: {
      "arrow-volley": {
        label: "Whip of Fire",
        description: "A lash of white-hot flame and black arrows sears the defenders on the Bridge.",
        banner: "The Balrog's fiery whip lashes across the stone arch!",
      },
    },
    startingCompanies: [
      { id: "gandalf-bridge", name: "Gandalf the Grey", shortName: "Gandalf", side: "free", faction: "free-peoples", archetype: "heavy", unitProfileId: "gandalf-grey", isHero: true, x: 520, y: 280, facing: Math.PI, soldiers: 1, hpScale: 1.55 },
      { id: "aragorn-gimli-kd", name: "Aragorn, Boromir & Gimli", shortName: "Fellowship", side: "free", faction: "dwarves", archetype: "infantry", unitProfileId: "aragorn-gimli", isHero: true, x: 635, y: 245, facing: Math.PI, soldiers: 5, hpScale: 1.2 },
      { id: "legolas-kd", name: "Legolas Greenleaf", shortName: "Legolas", side: "free", faction: "elves", archetype: "archers", unitProfileId: "legolas-greenleaf", isHero: true, x: 715, y: 320, facing: Math.PI, soldiers: 5, hpScale: 1.15 },
      { id: "moria-goblins-1", name: "Moria Goblins I", shortName: "Goblins I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "goblin-horde", x: 245, y: 195, facing: 0, soldiers: 8, hpScale: 0.72 },
      { id: "moria-goblins-2", name: "Moria Goblins II", shortName: "Goblins II", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "goblin-horde", x: 245, y: 365, facing: 0, soldiers: 8, hpScale: 0.72 },
      { id: "moria-orc-bows", name: "Moria Orc Bowmen", shortName: "Orc Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "orc-archers", x: 145, y: 280, facing: 0, soldiers: 7, hpScale: 0.75 },
      { id: "mazarbul-troll", name: "Cave-troll of Mazarbul", shortName: "Cave-troll", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "olog-hai-troll", x: 190, y: 280, facing: 0, soldiers: 1, hpScale: 0.85 },
    ],
    phase2Companies: [
      { id: "fellowship-hobbits", name: "East Gate Watch", shortName: "Hobbits", side: "free", faction: "free-peoples", archetype: "infantry", unitProfileId: "hobbit-watch", x: 830, y: 280, facing: Math.PI, soldiers: 4, hpScale: 1.1, initialTarget: { x: 640, y: 280 } },
      { id: "durins-bane-boss", name: "Durin's Bane (Balrog)", shortName: "Durin's Bane", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "durins-bane", isHero: true, x: 110, y: 280, facing: 0, soldiers: 1, hpScale: 1.35, initialTarget: { x: 520, y: 280 } },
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
    objective: { mode: "defend", label: "Anduin Boats", x: 860, y: 285, radius: 30, maxHp: 260 },
    phase2TriggerSec: 18,
    phase2EarlyKillSec: 10,
    phase2Banner: "Lurtz's Uruk-hai Scouts and Bowmen burst from the western thickets!",
    abilityOverrides: {
      horn: { label: "Horn of Gondor", description: "+35% speed & attack damage as Boromir winds the Great Horn for 6s.", banner: "The Horn of Gondor echoes across Nen Hithoel!" },
      "shield-wall": { label: "Stand of the Three", description: "Braces the Fellowship (-45% dmg taken on Infantry, -25% on others) for 6s.", banner: "Hold the shore! Let none reach the boats!" },
    },
    powerOverrides: {
      "arrow-volley": {
        label: "Lórien Volley",
        description: "Legolas's rapid bow-fire sweeps the woods of Parth Galen.",
        banner: "White shafts of Lórien! The Uruk pack falters in the woods!",
      },
    },
    startingCompanies: [
      { id: "boromir-ward", name: "Boromir of Gondor", shortName: "Boromir", side: "free", faction: "gondor", archetype: "heavy", unitProfileId: "boromir-gondor", isHero: true, x: 675, y: 265, facing: Math.PI, soldiers: 2, hpScale: 1.15 },
      { id: "aragorn-gimli", name: "Aragorn & Gimli", shortName: "Aragorn", side: "free", faction: "free-peoples", archetype: "infantry", unitProfileId: "aragorn-gimli", isHero: true, x: 685, y: 360, facing: Math.PI, soldiers: 6, hpScale: 1.2 },
      { id: "legolas-greenleaf", name: "Legolas Greenleaf", shortName: "Legolas", side: "free", faction: "elves", archetype: "archers", unitProfileId: "legolas-greenleaf", isHero: true, x: 755, y: 235, facing: Math.PI, soldiers: 5, hpScale: 1.2 },
      { id: "uruk-raiders-1", name: "Isengard Raiders I", shortName: "Uruks I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "uruk-pikemen", x: 185, y: 190, facing: 0, hpScale: 0.85 },
      { id: "uruk-raiders-2", name: "Isengard Raiders II", shortName: "Uruks II", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "uruk-pikemen", x: 195, y: 380, facing: 0, hpScale: 0.85 },
      { id: "uruk-trackers-a", name: "Uruk Trackers", shortName: "Trackers", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "uruk-crossbows", x: 125, y: 285, facing: 0, hpScale: 0.85 },
    ],
    phase2Companies: [
      { id: "three-hunters-rally", name: "Rangers & Rohirrim Spy", shortName: "Rally", side: "free", faction: "free-peoples", archetype: "cavalry", unitProfileId: "rohan-rangers-rally", x: 765, y: 80, facing: Math.PI * 0.75, soldiers: 4, hpScale: 0.9, initialTarget: { x: 460, y: 210 } },
      { id: "lurtz-pack", name: "Lurtz's Champions", shortName: "Lurtz", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "lurtz-champions", isHero: true, x: 110, y: 280, facing: 0, hpScale: 0.9 },
      { id: "ugluk-bowmen", name: "Uglúk's Bowmen", shortName: "Uruk Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "uruk-crossbows", x: 115, y: 150, facing: 0, hpScale: 0.85 },
    ],
    terrain: {
      theme: "meadow",
      waterPolys: [[{ x: 960, y: 0 }, { x: 878, y: 0 }, { x: 865, y: 140 }, { x: 872, y: 285 }, { x: 860, y: 420 }, { x: 885, y: 560 }, { x: 960, y: 560 }]],
      wallArcs: [{ dashed: true, points: [{ x: 240, y: 130 }, { x: 278, y: 165 }, { x: 245, y: 205 }] }],
      contours: [
        [{ x: 140, y: 95 }, { x: 235, y: 120 }, { x: 310, y: 195 }],
        [{ x: 340, y: 470 }, { x: 445, y: 435 }, { x: 560, y: 465 }],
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
      "Isengard's berserkers broke through the Hornburg gate before dawn. Brace your infantry along the wall and focus archers on the heavy breachers.",
    shadowVictoryTitle: "The Hornburg Shattered in Night",
    shadowVictoryEpilogue:
      "Isengard's blasting-fire and Uruk-hai pikemen carried the Deeping Wall, ending the line of Rohan's defense inside the Coomb.",
    shadowDefeatTitle: "Isengard Broken at Dawn",
    shadowDefeatEpilogue:
      "Gandalf's dawn charge and the Huorns trapped your army in the Deeping Coomb. Press the Deeping Wall hard with your Uruk Berserkers.",
    bounds: { minX: 112, maxX: 896, minY: 34, maxY: 526 },
    objective: { mode: "defend", label: "Deeping Wall", x: 92, y: 280, radius: 32, maxHp: 320 },
    phase2TriggerSec: 22,
    phase2EarlyKillSec: 12,
    phase2Banner: "Look to the East! Gandalf & Erkenbrand charge at dawn while Huorns close the coomb!",
    abilityOverrides: {
      horn: { label: "Horn of Helm", description: "+35% speed & attack damage for all defenders for 6s.", banner: "The Horn of Helm Hammerhand sounds in the Deep!" },
      "shield-wall": { label: "Deeping Brace", description: "Braces wall defenders (-45% dmg taken on Infantry, -25% on others, -25% speed) for 6s.", banner: "Hold the Deeping Wall! Dawn is near!" },
    },
    powerOverrides: {
      "arrow-volley": {
        label: "Wall Volley",
        description: "Hornburg bowmen loose a storm-lit volley across the Deeping Coomb.",
        banner: "Hornburg Volley! Rohirrim shafts break the Uruk assault!",
      },
    },
    startingCompanies: [
      { id: "rohirrim-wall-1", name: "Rohirrim Wall Guard I", shortName: "Wall I", side: "free", faction: "rohan", archetype: "infantry", unitProfileId: "rohan-wall-guard", x: 235, y: 195, facing: 0 },
      { id: "rohirrim-wall-2", name: "Rohirrim Wall Guard II", shortName: "Wall II", side: "free", faction: "rohan", archetype: "infantry", unitProfileId: "rohan-wall-guard", x: 235, y: 365, facing: 0 },
      { id: "hornburg-bowmen", name: "Hornburg Bowmen", shortName: "Westfold Bows", side: "free", faction: "rohan", archetype: "archers", unitProfileId: "rohan-bowmen", x: 158, y: 280, facing: 0 },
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
        { dashed: true, points: [{ x: 520, y: 36 }, { x: 558, y: 190 }, { x: 560, y: 370 }, { x: 522, y: 524 }] },
      ],
      roads: [[{ x: 92, y: 280 }, { x: 380, y: 278 }, { x: 760, y: 282 }, { x: 910, y: 280 }]],
      contours: [
        [{ x: 185, y: 76 }, { x: 325, y: 58 }, { x: 445, y: 82 }],
        [{ x: 195, y: 486 }, { x: 335, y: 504 }, { x: 455, y: 478 }],
      ],
      labels: [
        { text: "HORNBURG", x: 44, y: 74 },
        { text: "DEEPING COOMB", x: 490, y: 44 },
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
      "Defend the Ring of Isengard and Saruman's furnaces against Treebeard's enraged Ents and Huorns. Hold the wall and kite the slow giant tree-shepherds with Orthanc's crossbows and Wargs.",
    victoryTitle: "The Furnaces of Orthanc Drowned",
    victoryEpilogue:
      "Torn masonry tumbled into swirling floodwaters as the River Isen flooded the pits of Isengard, trapping Saruman inside black Orthanc.",
    defeatTitle: "Check Before the Ring",
    defeatEpilogue:
      "Saruman's crossbows and fire-pits drove the Ents back toward Fangorn. Lead with Huorn infantry and break the Ring before Orthanc!",
    shadowVictoryTitle: "Fangorn Checked Before Orthanc",
    shadowVictoryEpilogue:
      "Isengard's crossbows, fire-pits, and Warg packs felled the advancing Ents before the Ringwall, keeping Orthanc's forges burning.",
    shadowDefeatTitle: "Isengard Drowned Beneath the Isen",
    shadowDefeatEpilogue:
      "The Ents shattered Orthanc's ringwall and loosed the River Isen into the caverns. Focus archers on Treebeard's heavy Ents and shield the wall.",
    bounds: { minX: 48, maxX: 878, minY: 36, maxY: 524 },
    objective: { mode: "assault", label: "Ring of Isengard", x: 782, y: 280, radius: 38, maxHp: 280 },
    phase2TriggerSec: 18,
    phase2EarlyKillSec: 10,
    phase2Banner: "The Ents break the dams! White waters of the Isen surge through Nan Curunír!",
    abilityOverrides: {
      horn: { label: "Ent-draught", description: "+35% speed & attack damage for Ents & Huorns for 6s.", banner: "Hoom, hom! To Isengard with doom!" },
      "shield-wall": { label: "Iron Bark", description: "Hardens bark & root (-45% dmg taken on Infantry, -25% on others) for 6s.", banner: "Iron Bark! Endure Saruman's fire and bolts!" },
    },
    powerOverrides: {
      "arrow-volley": {
        label: "Boulder Hail",
        description: "Ents hurl shattering boulders into Saruman's garrison and wall.",
        banner: "Hoom! Shattered stone rains upon Orthanc's defenders!",
      },
    },
    startingCompanies: [
      { id: "treebeard-quickbeam", name: "Treebeard & Quickbeam", shortName: "Ents", side: "free", faction: "free-peoples", archetype: "heavy", unitProfileId: "treebeard-ents", isHero: true, x: 255, y: 235, facing: 0, soldiers: 4, hpScale: 1.2 },
      { id: "huorn-grove", name: "Huorn Grove", shortName: "Huorns", side: "free", faction: "free-peoples", archetype: "infantry", unitProfileId: "huorn-grove", x: 245, y: 355, facing: 0, hpScale: 1.15 },
      { id: "ent-stone-hurlers", name: "Stone-Hurlers", shortName: "Stones", side: "free", faction: "free-peoples", archetype: "archers", unitProfileId: "ent-stone-hurlers", x: 165, y: 285, facing: 0, soldiers: 5, hpScale: 1.15 },
      { id: "isengard-orcs", name: "Isengard Garrison", shortName: "Orcs", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 615, y: 205, facing: Math.PI, hpScale: 0.88 },
      { id: "dunland-raiders", name: "Dunland Guard", shortName: "Dunlendings", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "dunland-guard", x: 615, y: 355, facing: Math.PI, hpScale: 0.88 },
      { id: "orthanc-crossbows", name: "Orthanc Crossbows", shortName: "Crossbows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "uruk-crossbows", x: 705, y: 280, facing: Math.PI, hpScale: 0.85 },
    ],
    phase2Companies: [
      { id: "isen-flood-ents", name: "River Isen Surge", shortName: "Flood Ents", side: "free", faction: "free-peoples", archetype: "heavy", unitProfileId: "ent-flood", x: 460, y: 50, facing: Math.PI / 2, soldiers: 3, hpScale: 1.0, initialTarget: { x: 635, y: 255 } },
      { id: "saruman-wargs", name: "Isengard Warg Pack", shortName: "Wargs", side: "shadow", faction: "shadow", archetype: "cavalry", unitProfileId: "warg-riders", x: 835, y: 470, facing: -Math.PI * 0.75, hpScale: 0.85 },
    ],
    terrain: {
      theme: "flood",
      waterPolys: [[{ x: 465, y: 0 }, { x: 505, y: 0 }, { x: 492, y: 240 }, { x: 515, y: 560 }, { x: 472, y: 560 }, { x: 458, y: 250 }]],
      wallArcs: [{ fill: "closed", points: [{ x: 710, y: 215 }, { x: 782, y: 185 }, { x: 855, y: 215 }, { x: 882, y: 280 }, { x: 855, y: 345 }, { x: 782, y: 375 }, { x: 710, y: 345 }, { x: 682, y: 280 }] }],
      roads: [[{ x: 120, y: 280 }, { x: 480, y: 280 }, { x: 782, y: 280 }]],
      contours: [[{ x: 120, y: 110 }, { x: 240, y: 80 }, { x: 340, y: 118 }]],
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
      "Faramir's Rangers slipped back toward the Causeway intact before your siege troll could close. Push across both flanks and burst Faramir with Black Volley.",
    bounds: { minX: 60, maxX: 896, minY: 36, maxY: 524 },
    objective: { mode: "survive", label: "West Bank", x: 220, y: 280, radius: 34, surviveSec: 50 },
    phase2TriggerSec: 25,
    phase2EarlyKillSec: 16,
    phase2Banner: "Morgul rafts swarm ashore with Haradrim bowmen and a Siege Troll!",
    abilityOverrides: {
      horn: { label: "Ithilien Volley", description: "+35% speed & attack damage for Faramir's garrison for 6s.", banner: "Loose! Hold the broken quays!" },
      "shield-wall": { label: "Hold the Ruins", description: "Braces defenders in stone cover (-45% dmg taken on Infantry, -25% on others) for 6s.", banner: "Stand to the ruined arches!" },
    },
    powerOverrides: {
      "arrow-volley": {
        label: "Ambush Volley",
        description: "Hidden Ithilien rangers loose a deadly shaft barrage across the quays.",
        banner: "Ambush Volley! Ithilien shafts strike from the ruins!",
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
      "Lead the Witch-king's Morgul legions across the Pelennor Fields under the Dawnless Day. Batter down the Great Gate of Minas Tirith and crush the Tower Guard before Théoden's Rohirrim break your flank.",
    victoryTitle: "Dawn Breaks Over the Pelennor",
    victoryEpilogue:
      "Théoden's riders and Gondor's shield-wall shattered the hosts of Mordor upon the green fields. Though hard-bought, the White City stands unbroken.",
    defeatTitle: "The Great Gate Falls",
    defeatEpilogue:
      "The legions of Minas Morgul breached the shattered gate and swept across the lower circle. Rally your companies and hold the Pelennor anew.",
    shadowVictoryTitle: "The Great Gate Shattered",
    shadowVictoryEpilogue:
      "Beneath Grond's iron blows and Morgul steel, the Great Gate fell and the White City lay open to Barad-dûr's host.",
    shadowDefeatTitle: "Morgul Broken on the Pelennor",
    shadowDefeatEpilogue:
      "The Horns of Rohan and Gondor's sortie shattered your vanguard before the Great Gate. Reform your siege lines and strike harder at the gate.",
    bounds: { minX: 108, maxX: 882, minY: 34, maxY: 526 },
    objective: { mode: "defend", label: "Great Gate", x: 86, y: 280, radius: 30, maxHp: 300 },
    phase2TriggerSec: 22,
    phase2EarlyKillSec: 12,
    phase2Banner:
      "Horns of Rohan! Éoreds ride from the north as Mordor's Troll reserve crosses the Anduin!",
    powerOverrides: {
      "arrow-volley": {
        label: "Citadel Volley",
        description: "Citadel archers rain a concentrated volley upon the targeted field.",
        banner: "Citadel Volley! White-fletched shafts darken the Pelennor!",
      },
    },
    shadowAbilityOverrides: {
      horn: { label: "Grond's Advance", description: "+35% speed & attack damage for all Mordor hosts for 6s.", banner: "Grond! The Great Gate shall tremble!" },
    },
    shadowPowerOverrides: {
      "arrow-volley": {
        label: "Morgul Siege Rain",
        description: "Haradrim and Morgul bowmen loose a dark hail across the defenders.",
        banner: "Morgul Volley! Shadow shafts darken the White City's wall!",
      },
    },
    startingCompanies: [
      { id: "gondor-guard-1", name: "Gondor Guard I", shortName: "Guard I", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "gondor-guard", x: 230, y: 205, facing: 0 },
      { id: "gondor-guard-2", name: "Gondor Guard II", shortName: "Guard II", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "gondor-guard", x: 230, y: 355, facing: 0 },
      { id: "citadel-archers", name: "Citadel Archers", shortName: "Archers", side: "free", faction: "gondor", archetype: "archers", unitProfileId: "citadel-archers", x: 158, y: 280, facing: 0 },
      { id: "morgul-orcs-1", name: "Morgul Orcs I", shortName: "Orcs I", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 645, y: 195, facing: Math.PI, hpScale: 0.92 },
      { id: "morgul-orcs-2", name: "Morgul Orcs II", shortName: "Orcs II", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 655, y: 365, facing: Math.PI, hpScale: 0.92 },
      { id: "morgul-archers", name: "Morgul Archers", shortName: "Orc Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "orc-archers", x: 745, y: 280, facing: Math.PI, hpScale: 0.95 },
    ],
    phase2Companies: [
      { id: "rohirrim-theoden", name: "Éored of Théoden", shortName: "Théoden", side: "free", faction: "rohan", archetype: "cavalry", unitProfileId: "theoden-riders", isHero: true, x: 345, y: 48, facing: Math.PI / 2.6, initialTarget: { x: 470, y: 215 } },
      { id: "rohirrim-eomer", name: "Riders of Éomer", shortName: "Éomer", side: "free", faction: "rohan", archetype: "cavalry", unitProfileId: "eomer-riders", isHero: true, x: 470, y: 48, facing: Math.PI / 2.2, initialTarget: { x: 590, y: 245 } },
      { id: "olog-hai-troll", name: "Olog-hai Siege Troll", shortName: "Troll", side: "shadow", faction: "shadow", archetype: "heavy", unitProfileId: "olog-hai-troll", x: 845, y: 278, facing: Math.PI, hpScale: 0.95 },
      { id: "morgul-orcs-3", name: "Morgul Reserve", shortName: "Orc Res.", side: "shadow", faction: "shadow", archetype: "infantry", unitProfileId: "mordor-orcs", x: 848, y: 175, facing: Math.PI, hpScale: 0.85 },
      { id: "haradrim-bowmen", name: "Haradrim Bowmen", shortName: "Harad Bows", side: "shadow", faction: "shadow", archetype: "archers", unitProfileId: "haradrim-bowmen", x: 848, y: 392, facing: Math.PI, hpScale: 0.9 },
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
      roads: [[{ x: 86, y: 280 }, { x: 265, y: 280 }, { x: 465, y: 274 }, { x: 690, y: 282 }, { x: 896, y: 280 }]],
      contours: [
        [{ x: 280, y: 88 }, { x: 340, y: 72 }, { x: 410, y: 84 }, { x: 458, y: 108 }],
        [{ x: 315, y: 468 }, { x: 382, y: 446 }, { x: 448, y: 454 }, { x: 492, y: 478 }],
        [{ x: 685, y: 112 }, { x: 742, y: 96 }, { x: 798, y: 118 }],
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
      "Outnumbered before the Teeth of Mordor, hold the Slag-hills for 55 seconds so Sauron's Eye stays fixed upon your banners while Frodo and Sam reach the Cracks of Doom.",
    shadowBriefing:
      "Unleash Mordor's hosts from the Teeth of the Black Gate! Annihilate the outnumbered Captains of the West upon the Slag-hills before 55 seconds expire and doom strikes Mount Doom.",
    victoryTitle: "The Ring Perishes in Fire",
    victoryEpilogue:
      "Just as the Nazgûl stooped and Olog-hai pressed the twin rings, Mount Doom thundered—the Black Gate collapsed, the Great Eagles soared south toward Orodruin, and the long peace of King Elessar's reign dawned across Middle-earth.",
    defeatTitle: "The Captains of the West Fall",
    defeatEpilogue:
      "Mordor's endless legions broke the twin hills before Frodo could reach Sammath Naur. Rally Éomer's riders and shield the Rangers!",
    shadowVictoryTitle: "The Last Host Broken at the Gate",
    shadowVictoryEpilogue:
      "Sauron's Olog-hai and Easterlings overran the Slag-hills in overwhelming numbers, extinguishing the final muster of Gondor and Rohan.",
    shadowDefeatTitle: "Mount Doom Erupts!",
    shadowDefeatEpilogue:
      "The Captains of the West bought the Ring-bearer his final hour! Press both rings aggressively with Dark War-Drums and Olog-hai shock before time expires.",
    bounds: { minX: 48, maxX: 850, minY: 36, maxY: 524 },
    objective: { mode: "survive", label: "Slag-hills Stand", x: 265, y: 280, radius: 42, surviveSec: 55 },
    phase2TriggerSec: 26,
    phase2EarlyKillSec: 16,
    phase2Banner: "The Eagles are coming! Gwaihir dives from the north as Olog-hai Trolls encircle the hills!",
    abilityOverrides: {
      horn: { label: "For Frodo!", description: "+35% speed & attack damage for the Men of the West for 6s.", banner: "For Frodo! Hold Sauron's gaze upon the Gate!" },
      "shield-wall": { label: "Twin Rings", description: "Braces the Captains' circles (-45% dmg taken on Infantry, -25% on others) for 6s.", banner: "Stand firm upon the Slag-hills!" },
    },
    powerOverrides: {
      "arrow-volley": {
        label: "Eagle Strike",
        description: "Great Eagles stoop from the clouds upon Mordor's legions at the target point.",
        banner: "The Eagles! Gwaihir dives upon the Black Gate's vanguard!",
      },
    },
    startingCompanies: [
      { id: "gondor-host-m", name: "Host of Gondor", shortName: "Gondor", side: "free", faction: "gondor", archetype: "infantry", unitProfileId: "gondor-guard", x: 320, y: 230, facing: 0, hpScale: 1.7 },
      { id: "ithilien-rangers-m", name: "Rangers & Archers", shortName: "Rangers", side: "free", faction: "gondor", archetype: "archers", unitProfileId: "ithilien-rangers", x: 205, y: 280, facing: 0, hpScale: 1.65 },
      { id: "eomer-riders-m", name: "Riders of Éomer", shortName: "Éomer", side: "free", faction: "rohan", archetype: "cavalry", unitProfileId: "eomer-riders", isHero: true, x: 320, y: 355, facing: 0, hpScale: 1.6 },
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
      labels: [
        { text: "SLAG-HILLS", x: 265, y: 158 },
        { text: "BLACK GATE", x: 912, y: 72 },
        { text: "DAGORLAD", x: 520, y: 46 },
      ],
    },
  },
];

export const BATTLE_SCENARIO_BY_ID = new Map<string, BattleScenario>(
  BATTLE_SCENARIOS.map((scenario) => [scenario.id, scenario]),
);
