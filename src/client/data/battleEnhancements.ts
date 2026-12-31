import type {
  BattleLandmarkSpec,
  BattleSide,
  BattleSoundCue,
  BattleTheaterTheme,
  BattleWarCouncilPerk,
} from "./types.ts";

export interface BattleDeployZone {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface BattleEnhancementSpec {
  theaterTheme: BattleTheaterTheme;
  weatherLabel: string;
  hornCueFree: BattleSoundCue;
  hornCueShadow: BattleSoundCue;
  deployZones: Record<BattleSide, BattleDeployZone>;
  landmark: BattleLandmarkSpec;
  perks: Record<
    BattleSide,
    readonly [BattleWarCouncilPerk, BattleWarCouncilPerk, BattleWarCouncilPerk]
  >;
  phase2CutIn: {
    speaker: string;
    title: string;
    quote: string;
    portraitProfileId: string;
    tone: "free" | "shadow" | "gold" | "fire" | "frost";
  };
  phase3CutIn?: {
    speaker: string;
    title: string;
    quote: string;
    portraitProfileId: string;
    tone: "free" | "shadow" | "gold" | "fire" | "frost";
  };
}

export const BATTLE_ENHANCEMENTS: Readonly<
  Record<string, BattleEnhancementSpec>
> = {
  "battle-gwathlo": {
    theaterTheme: "estuary",
    weatherLabel: "Estuary Mist",
    hornCueFree: "battle-horn-gondor",
    hornCueShadow: "battle-drums",
    deployZones: {
      free: { x1: 72, y1: 76, x2: 340, y2: 492 },
      shadow: { x1: 560, y1: 76, x2: 822, y2: 492 },
    },
    landmark: {
      id: "gwathlo-beacon",
      label: "Lond Daer Signal Beacon",
      shortLabel: "Signal Beacon",
      x: 152,
      y: 122,
      radius: 26,
      chargeSec: 16,
      targetX: 660,
      targetY: 280,
      targetRadius: 125,
      freeEffect: "naval-salvo",
      shadowEffect: "siege-barrage",
      freeLabel: "Swan-Ship Salvo",
      shadowLabel: "Marsh Ambush Volley",
      freeSummary:
        "Moored ships unleash a sweeping ballista barrage across the ford (80 dmg).",
      shadowSummary:
        "Hidden hillmen loose a barbed volley across the estuary approach (74 dmg).",
      freeQuote: "Loose the broadside! Clear the road to Tharbad!",
      shadowQuote: "Pin them upon the mudbanks!",
      speakerFree: "Admiral Ciryatur",
      speakerShadow: "Sauron's Captain",
      portraitFree: "ciryatur-mariners",
      portraitShadow: "dunland-guard",
    },
    perks: {
      free: [
        {
          id: "gwathlo-hollowbow",
          label: "Hollowbow Masters",
          subtitle: "Númenórean Craft",
          effectSummary: "Archers +34 RNG & Armor-Pierce",
          mods: { archerRangeBonus: 34, armorPierceArchers: true },
        },
        {
          id: "gwathlo-shieldline",
          label: "Westernesse Phalanx",
          subtitle: "Sea-Guard Discipline",
          effectSummary: "Infantry +22% HP · +2 Soldiers",
          mods: { infantryHpMult: 1.22, startingSoldiersBonus: 2 },
        },
        {
          id: "gwathlo-signal",
          label: "Admiral's Signal",
          subtitle: "Fleet Coordination",
          effectSummary: "Beacon +45% Charge · -15% Ability CD",
          mods: { landmarkChargeMult: 1.45, abilityCooldownMult: 0.85 },
        },
      ],
      shadow: [
        {
          id: "gwathlo-mudtraps",
          label: "Estuary Ambush",
          subtitle: "River Reeds",
          effectSummary: "Allies +14% Speed · Opening Surge 5s",
          mods: { allSpeedMult: 1.14, openingInspireSec: 5 },
        },
        {
          id: "gwathlo-dunland",
          label: "Dunland Savagery",
          subtitle: "Hillmen Fury",
          effectSummary: "Infantry +18% HP · Cav +20% ATK",
          mods: { infantryHpMult: 1.18, cavalryAttackMult: 1.2 },
        },
        {
          id: "gwathlo-sauron-will",
          label: "Sauron's Will",
          subtitle: "Bridgehead Bastion",
          effectSummary: "Tharbad +90 HP · -18% Hero CD",
          mods: { objectiveHpBonus: 90, heroCooldownMult: 0.82 },
        },
      ],
    },
    phase2CutIn: {
      speaker: "High King Gil-galad",
      title: "The Northern Pincer Closes",
      quote: "Elves of Lindon! Drive them back against the flood!",
      portraitProfileId: "gil-galad-host",
      tone: "free",
    },
    phase3CutIn: {
      speaker: "Sauron of Mordor",
      title: "The Black Guard Rallies",
      quote: "Hold Tharbad at any cost!",
      portraitProfileId: "sauron-mordor",
      tone: "fire",
    },
  },
  "battle-last-alliance": {
    theaterTheme: "dagorlad",
    weatherLabel: "Ash & Embers",
    hornCueFree: "battle-horn-elf",
    hornCueShadow: "battle-drums",
    deployZones: {
      free: { x1: 72, y1: 76, x2: 360, y2: 492 },
      shadow: { x1: 560, y1: 76, x2: 822, y2: 492 },
    },
    landmark: {
      id: "dagorlad-standard",
      label: "Banner of the Kings",
      shortLabel: "Kings' Banner",
      x: 415,
      y: 112,
      radius: 26,
      chargeSec: 17,
      targetX: 640,
      targetY: 280,
      targetRadius: 145,
      freeEffect: "kings-charge",
      shadowEffect: "lava-vent",
      freeLabel: "Charge of the Kings",
      shadowLabel: "Orodruin Fissure Blast",
      freeSummary:
        "Inspires the Alliance, heals +18% HP, and deals 55 shock dmg to Udûn's front.",
      shadowSummary:
        "Erupts molten fissures across the plain for 82 fire damage & knockback.",
      freeQuote: "Hold the high ground! For Lindon and Westernesse!",
      shadowQuote: "The fires of Orodruin devour their pride!",
      speakerFree: "High King Elendil",
      speakerShadow: "Sauron",
      portraitFree: "elendil-host",
      portraitShadow: "sauron-mordor",
    },
    perks: {
      free: [
        {
          id: "la-noldor-spears",
          label: "Noldor Forged Spears",
          subtitle: "First Age Edge",
          effectSummary: "Infantry +20% HP · -18% Hero CD",
          mods: { infantryHpMult: 1.2, heroCooldownMult: 0.82 },
        },
        {
          id: "la-seven-stars",
          label: "Seven Stars Resolve",
          subtitle: "High Kings' Oath",
          effectSummary: "Opening Inspire 6s · Banner +40% Charge",
          mods: { openingInspireSec: 6, landmarkChargeMult: 1.4 },
        },
        {
          id: "la-silvan-volleys",
          label: "Silvan Bow-Line",
          subtitle: "Greenwood & Lórien",
          effectSummary: "Archers +32 RNG & Armor-Pierce",
          mods: { archerRangeBonus: 32, armorPierceArchers: true },
        },
      ],
      shadow: [
        {
          id: "la-dread-standard",
          label: "Shadow of Barad-dûr",
          subtitle: "One Ring Terror",
          effectSummary: "Udûn Gate +100 HP · -15% Ability CD",
          mods: { objectiveHpBonus: 100, abilityCooldownMult: 0.85 },
        },
        {
          id: "la-harad-shafts",
          label: "Harad Venom-Arrows",
          subtitle: "Sun-Lands Craft",
          effectSummary: "Archers +28 RNG & Armor-Pierce",
          mods: { archerRangeBonus: 28, armorPierceArchers: true },
        },
        {
          id: "la-gorgoroth-fury",
          label: "Gorgoroth Vanguard",
          subtitle: "Iron & Ash",
          effectSummary: "Heavy +22% ATK · Infantry +15% HP",
          mods: { heavyAttackMult: 1.22, infantryHpMult: 1.15 },
        },
      ],
    },
    phase2CutIn: {
      speaker: "Prince Anárion",
      title: "Durin's Folk & Gondor Arrive",
      quote: "Steel of Khazad-dûm and lances of the South close the flank!",
      portraitProfileId: "anarion-knights",
      tone: "gold",
    },
    phase3CutIn: {
      speaker: "Sauron the Great",
      title: "The Dark Lord Emerges",
      quote: "I am the Lord of the Rings — tremble before Udûn!",
      portraitProfileId: "sauron-mordor",
      tone: "fire",
    },
  },
  "battle-azanulbizar": {
    theaterTheme: "dimrill",
    weatherLabel: "Alpine Snow",
    hornCueFree: "battle-horn-dwarf",
    hornCueShadow: "battle-drums",
    deployZones: {
      free: { x1: 560, y1: 72, x2: 882, y2: 492 },
      shadow: { x1: 124, y1: 72, x2: 390, y2: 492 },
    },
    landmark: {
      id: "dimrill-crag",
      label: "Dimrill Crag Overhang",
      shortLabel: "Crag Rockslide",
      x: 315,
      y: 122,
      radius: 26,
      chargeSec: 15,
      targetX: 290,
      targetY: 260,
      targetRadius: 120,
      freeEffect: "crag-rockslide",
      shadowEffect: "crag-rockslide",
      freeLabel: "Dimrill Rockslide",
      shadowLabel: "Avalanche Drop",
      freeSummary:
        "Tumbles alpine boulders down the pass for 88 dmg, stun & knockback.",
      shadowSummary: "Drops shattering scree down the slope for 84 dmg & slow.",
      freeQuote: "Khazâd! Bring the mountain down upon them!",
      shadowQuote: "Crush the beardlings beneath stone!",
      speakerFree: "Thorin Oakenshield",
      speakerShadow: "Azog the Defiler",
      portraitFree: "thorin-oakenshield",
      portraitShadow: "azog-warlord",
    },
    perks: {
      free: [
        {
          id: "az-iron-mail",
          label: "Khazâd Iron-Mail",
          subtitle: "Forge-Tempered",
          effectSummary: "Heavy +20% ATK · Infantry +18% HP",
          mods: { heavyAttackMult: 1.2, infantryHpMult: 1.18 },
        },
        {
          id: "az-oak-grit",
          label: "Oakenshield Grit",
          subtitle: "Unbroken Line",
          effectSummary: "Opening Inspire 6s · -18% Hero CD",
          mods: { openingInspireSec: 6, heroCooldownMult: 0.82 },
        },
        {
          id: "az-scree-scouts",
          label: "Avalanche Scouts",
          subtitle: "High Crag Eyes",
          effectSummary: "Crag +45% Charge · All +12% Speed",
          mods: { landmarkChargeMult: 1.45, allSpeedMult: 1.12 },
        },
      ],
      shadow: [
        {
          id: "az-gate-bastion",
          label: "East Gate Barricade",
          subtitle: "Stone Threshold",
          effectSummary: "East Gate +95 HP · -15% Ability CD",
          mods: { objectiveHpBonus: 95, abilityCooldownMult: 0.85 },
        },
        {
          id: "az-troll-momentum",
          label: "Cave-Troll Bruisers",
          subtitle: "Moria Depths",
          effectSummary: "Heavy +25% ATK · +2 Soldiers",
          mods: { heavyAttackMult: 1.25, startingSoldiersBonus: 2 },
        },
        {
          id: "az-swarm",
          label: "Moria Swarm",
          subtitle: "Endless Tunnels",
          effectSummary: "All +15% Speed · Crag +35% Charge",
          mods: { allSpeedMult: 1.15, landmarkChargeMult: 1.35 },
        },
      ],
    },
    phase2CutIn: {
      speaker: "Dáin Ironfoot",
      title: "The Iron Hills Charge",
      quote: "Baruk Khazâd! To the East Gate — avenge Thrór!",
      portraitProfileId: "dain-iron-hills",
      tone: "gold",
    },
  },
  "battle-five-armies": {
    theaterTheme: "erebor",
    weatherLabel: "Gale Snow",
    hornCueFree: "battle-horn-dwarf",
    hornCueShadow: "battle-drums",
    deployZones: {
      free: { x1: 126, y1: 72, x2: 390, y2: 492 },
      shadow: { x1: 560, y1: 72, x2: 874, y2: 492 },
    },
    landmark: {
      id: "ravenhill-cairn",
      label: "Ravenhill Signal Cairn",
      shortLabel: "Eagle Cairn",
      x: 470,
      y: 120,
      radius: 26,
      chargeSec: 16,
      targetX: 600,
      targetY: 220,
      targetRadius: 135,
      freeEffect: "eagle-signal",
      shadowEffect: "siege-barrage",
      freeLabel: "Signal the Eagles",
      shadowLabel: "Gundabad War-Horn",
      freeSummary:
        "Great Eagles stoop from the crags, dealing 82 dmg & scattering goblins.",
      shadowSummary:
        "Battering volley & war-shriek blasts the spur defenders for 76 dmg.",
      freeQuote: "The Eagles are coming! Clear the spurs!",
      shadowQuote: "Gundabad! Take Ravenhill before dusk!",
      speakerFree: "Bard the Bowman",
      speakerShadow: "Bolg of Gundabad",
      portraitFree: "men-of-dale",
      portraitShadow: "bolg-bodyguard",
    },
    perks: {
      free: [
        {
          id: "bfa-mirkwood",
          label: "Mirkwood Precision",
          subtitle: "Woodland Realm",
          effectSummary: "Archers +34 RNG & Armor-Pierce",
          mods: { archerRangeBonus: 34, armorPierceArchers: true },
        },
        {
          id: "bfa-dale-wall",
          label: "Dale Shield-Line",
          subtitle: "Spur Defenders",
          effectSummary: "Infantry +18% HP · Watch +85 HP",
          mods: { infantryHpMult: 1.18, objectiveHpBonus: 85 },
        },
        {
          id: "bfa-erebor-charge",
          label: "Erebor Vanguard",
          subtitle: "Dwarven Resolve",
          effectSummary: "Heavy +20% ATK · Cairn +40% Charge",
          mods: { heavyAttackMult: 1.2, landmarkChargeMult: 1.4 },
        },
      ],
      shadow: [
        {
          id: "bfa-warg-prowl",
          label: "Warg Pack Prowl",
          subtitle: "Northern Wastes",
          effectSummary: "Cavalry +24% ATK · All +10% Speed",
          mods: { cavalryAttackMult: 1.24, allSpeedMult: 1.1 },
        },
        {
          id: "bfa-gundabad-guard",
          label: "Bolg's Bodyguard",
          subtitle: "Iron & Bone",
          effectSummary: "Infantry +18% HP · -18% Hero CD",
          mods: { infantryHpMult: 1.18, heroCooldownMult: 0.82 },
        },
        {
          id: "bfa-bat-cloud",
          label: "Cloud of Bats",
          subtitle: "Sky Blotted Out",
          effectSummary: "-18% Ability CD · Cairn +40% Charge",
          mods: { abilityCooldownMult: 0.82, landmarkChargeMult: 1.4 },
        },
      ],
    },
    phase2CutIn: {
      speaker: "Thorin Oakenshield",
      title: "The Sally From Erebor",
      quote: "To the King! Follow me into Bolg's center!",
      portraitProfileId: "thorin-sally",
      tone: "gold",
    },
    phase3CutIn: {
      speaker: "Beorn & the Eagles",
      title: "Thunder From the Peaks",
      quote: "The skin-changer and the Great Eagles sweep the vale!",
      portraitProfileId: "beorn-bear",
      tone: "frost",
    },
  },
  "skirmish-weathertop": {
    theaterTheme: "weathertop",
    weatherLabel: "Moonlit Night",
    hornCueFree: "battle-horn-gondor",
    hornCueShadow: "battle-dread",
    deployZones: {
      free: { x1: 375, y1: 195, x2: 585, y2: 365 },
      shadow: { x1: 80, y1: 60, x2: 240, y2: 500 },
    },
    landmark: {
      id: "amon-sul-watchfire",
      label: "Amon Sûl Watch-Fire",
      shortLabel: "Watch-Fire",
      x: 480,
      y: 280,
      radius: 26,
      chargeSec: 13,
      targetX: 480,
      targetY: 280,
      targetRadius: 175,
      freeEffect: "stoke-watchfire",
      shadowEffect: "snuff-surge",
      freeLabel: "Stoke Watch-Fire",
      shadowLabel: "Black Breath Chill",
      freeSummary:
        "Rekindles the brazier, sears Nazgûl with Fire-Bane wave (74 dmg) & heals allies.",
      shadowSummary:
        "Freezes the hill crown, blasts defenders (56 dmg) & drains the brazier.",
      freeQuote: "O Elbereth! Drive the Nine back into the dark!",
      shadowQuote: "Quench the fire! Take the Ring-bearer!",
      speakerFree: "Aragorn (Strider)",
      speakerShadow: "Lord of the Nazgûl",
      portraitFree: "aragorn-strider",
      portraitShadow: "witch-king",
    },
    perks: {
      free: [
        {
          id: "wt-brands",
          label: "Strider's Brands",
          subtitle: "Flame Against Dread",
          effectSummary: "Allies gain Fire-Bane vs Nazgûl",
          mods: { fireBaneAll: true },
        },
        {
          id: "wt-stone-ring",
          label: "Ring of Stone",
          subtitle: "Ancient Crown",
          effectSummary: "Infantry +24% HP · Opening Inspire 5s",
          mods: { infantryHpMult: 1.24, openingInspireSec: 5 },
        },
        {
          id: "wt-elbereth",
          label: "Elbereth's Ward",
          subtitle: "Watch-Fire Bright",
          effectSummary: "Watch-Fire +50% Charge · -18% Hero CD",
          mods: { landmarkChargeMult: 1.5, heroCooldownMult: 0.82 },
        },
      ],
      shadow: [
        {
          id: "wt-morgul-chill",
          label: "Morgul Chill",
          subtitle: "Pale Blade",
          effectSummary: "All +14% Speed · -15% Ability CD",
          mods: { allSpeedMult: 1.14, abilityCooldownMult: 0.85 },
        },
        {
          id: "wt-ninefold",
          label: "Ninefold Terror",
          subtitle: "Closing Ring",
          effectSummary: "Infantry +20% HP · -18% Hero CD",
          mods: { infantryHpMult: 1.2, heroCooldownMult: 0.82 },
        },
        {
          id: "wt-encircle",
          label: "Dark Ascent",
          subtitle: "Hilltop Stalkers",
          effectSummary: "Landmark +45% Charge · Opening Surge 5s",
          mods: { landmarkChargeMult: 1.45, openingInspireSec: 5 },
        },
      ],
    },
    phase2CutIn: {
      speaker: "The Witch-king",
      title: "All Five Converge",
      quote: "The darkness deepens — the pale blade seeks the Shireling!",
      portraitProfileId: "witch-king",
      tone: "shadow",
    },
  },
  "battle-khazad-dum": {
    theaterTheme: "moria",
    weatherLabel: "Abyss Embers",
    hornCueFree: "battle-horn-elf",
    hornCueShadow: "battle-drums",
    deployZones: {
      free: { x1: 420, y1: 185, x2: 755, y2: 375 },
      shadow: { x1: 72, y1: 76, x2: 360, y2: 492 },
    },
    landmark: {
      id: "khazad-keystone",
      label: "Dwarven Bridge Keystone",
      shortLabel: "Keystone",
      x: 545,
      y: 280,
      radius: 26,
      chargeSec: 15,
      targetX: 545,
      targetY: 280,
      targetRadius: 145,
      freeEffect: "bridge-keystone",
      shadowEffect: "lava-vent",
      freeLabel: "Flame of Anor Surge",
      shadowLabel: "Abyssal Flame Burst",
      freeSummary:
        "Pulses white fire along the arch (78 Fire-Bane dmg + knockback; shatters span if ready!).",
      shadowSummary:
        "Erupts chasm flame across the bridgehead for 80 damage & scatter.",
      freeQuote: "Go back to the Shadow! Flame of Udûn!",
      shadowQuote: "Shadow and flame break the stone!",
      speakerFree: "Gandalf the Grey",
      speakerShadow: "Durin's Bane",
      portraitFree: "gandalf-grey",
      portraitShadow: "durins-bane",
    },
    perks: {
      free: [
        {
          id: "kd-secret-fire",
          label: "Secret Fire Ward",
          subtitle: "Ring Narya",
          effectSummary: "Allies gain Fire-Bane · -18% Hero CD",
          mods: { fireBaneAll: true, heroCooldownMult: 0.82 },
        },
        {
          id: "kd-elven-eye",
          label: "Elven Deadeye",
          subtitle: "Arrow Over the Abyss",
          effectSummary: "Archers +36 RNG & Armor-Pierce",
          mods: { archerRangeBonus: 36, armorPierceArchers: true },
        },
        {
          id: "kd-sprint",
          label: "Fly, You Fools!",
          subtitle: "East Gate Dash",
          effectSummary: "All +14% Speed · Keystone +45% Charge",
          mods: { allSpeedMult: 1.14, landmarkChargeMult: 1.45 },
        },
      ],
      shadow: [
        {
          id: "kd-drums",
          label: "Drums in the Deep",
          subtitle: "Chamber of Mazarbul",
          effectSummary: "All +14% Speed · +2 Soldiers",
          mods: { allSpeedMult: 1.14, startingSoldiersBonus: 2 },
        },
        {
          id: "kd-balrog-lash",
          label: "Balrog's Lash",
          subtitle: "Deepest Shadow",
          effectSummary: "Heavy +24% ATK · -18% Hero CD",
          mods: { heavyAttackMult: 1.24, heroCooldownMult: 0.82 },
        },
        {
          id: "kd-goblin-tide",
          label: "Goblin Tide",
          subtitle: "Second Hall Swarm",
          effectSummary: "Infantry +22% HP · -15% Ability CD",
          mods: { infantryHpMult: 1.22, abilityCooldownMult: 0.85 },
        },
      ],
    },
    phase2CutIn: {
      speaker: "Durin's Bane",
      title: "The Balrog Awakens",
      quote: "A demon of the ancient world strides across the Second Hall!",
      portraitProfileId: "durins-bane",
      tone: "fire",
    },
  },
  "breaking-fellowship": {
    theaterTheme: "amon-hen",
    weatherLabel: "Autumn Leaves",
    hornCueFree: "battle-horn-gondor",
    hornCueShadow: "battle-drums",
    deployZones: {
      free: { x1: 220, y1: 110, x2: 470, y2: 445 },
      shadow: { x1: 72, y1: 66, x2: 290, y2: 492 },
    },
    landmark: {
      id: "seat-of-seeing",
      label: "Seat of Seeing",
      shortLabel: "High Seat",
      x: 235,
      y: 165,
      radius: 26,
      chargeSec: 15,
      targetX: 430,
      targetY: 280,
      targetRadius: 160,
      freeEffect: "seat-reveal",
      shadowEffect: "siege-barrage",
      freeLabel: "Vision of Amon Hen",
      shadowLabel: "White Hand Hunt",
      freeSummary:
        "Slows & marks Uruk trackers (50 dmg) while granting allies +20% speed to guard the shore.",
      shadowSummary:
        "Calls heavy black-arrow ambush fire down the ridge (72 dmg).",
      freeQuote: "To the boats! Hold the ridge while Frodo slips away!",
      shadowQuote: "Find the halfling! Bring him alive!",
      speakerFree: "Boromir of Gondor",
      speakerShadow: "Lurtz",
      portraitFree: "boromir-gondor",
      portraitShadow: "uruk-berserkers",
    },
    perks: {
      free: [
        {
          id: "ah-horn-echo",
          label: "Horn of Gondor Echo",
          subtitle: "Parth Galen Stand",
          effectSummary: "Heavy +20% ATK · -18% Hero CD",
          mods: { heavyAttackMult: 1.2, heroCooldownMult: 0.82 },
        },
        {
          id: "ah-hunters",
          label: "Three Hunters Stride",
          subtitle: "Swift Pursuit",
          effectSummary: "All +14% Speed · Archers +30 RNG",
          mods: { allSpeedMult: 1.14, archerRangeBonus: 30 },
        },
        {
          id: "ah-elven-cloaks",
          label: "Lórien Cloaks",
          subtitle: "Autumn Cover",
          effectSummary: "Boats +90 HP · Seat +40% Charge",
          mods: { objectiveHpBonus: 90, landmarkChargeMult: 1.4 },
        },
      ],
      shadow: [
        {
          id: "ah-trackers",
          label: "Lurtz's Trackers",
          subtitle: "Black Yew Bows",
          effectSummary: "Archers +34 RNG & Armor-Pierce",
          mods: { archerRangeBonus: 34, armorPierceArchers: true },
        },
        {
          id: "ah-haste",
          label: "Saruman's Haste",
          subtitle: "We Do Not Stop",
          effectSummary: "All +15% Speed · Opening Surge 5s",
          mods: { allSpeedMult: 1.15, openingInspireSec: 5 },
        },
        {
          id: "ah-snare",
          label: "Woodland Snare",
          subtitle: "Thick Canopy",
          effectSummary: "Infantry +20% HP · +2 Soldiers",
          mods: { infantryHpMult: 1.2, startingSoldiersBonus: 2 },
        },
      ],
    },
    phase2CutIn: {
      speaker: "Lurtz, Uruk Captain",
      title: "The Pack Closes In",
      quote: "Saruman wants the halfling — break the shield-bearer!",
      portraitProfileId: "uruk-berserkers",
      tone: "shadow",
    },
  },
  "battle-helms-deep": {
    theaterTheme: "hornburg",
    weatherLabel: "Storm & Dawn",
    hornCueFree: "battle-horn-helm",
    hornCueShadow: "battle-drums",
    deployZones: {
      free: { x1: 126, y1: 100, x2: 278, y2: 460 },
      shadow: { x1: 560, y1: 72, x2: 874, y2: 492 },
    },
    landmark: {
      id: "hornburg-horn",
      label: "Hornburg Oil & Great Horn",
      shortLabel: "Boiling Oil",
      x: 196,
      y: 120,
      radius: 26,
      chargeSec: 15,
      targetX: 350,
      targetY: 280,
      targetRadius: 150,
      freeEffect: "boiling-oil",
      shadowEffect: "siege-barrage",
      freeLabel: "Oil & Helm's Horn",
      shadowLabel: "Blasting-Fire Salvo",
      freeSummary:
        "Pours scalding oil off the Deeping Wall (82 dmg) & blasts Uruks back with Helm's Horn!",
      shadowSummary:
        "Isengard mortar-pots blast the wall defenders for 72 siege dmg.",
      freeQuote: "The horn of Helm Hammerhand shall sound in the Deep!",
      shadowQuote: "Tear down the wall! Leave none alive!",
      speakerFree: "Aragorn & Théoden",
      speakerShadow: "Uruk Siege Captain",
      portraitFree: "aragorn-gimli",
      portraitShadow: "uruk-pikemen",
    },
    perks: {
      free: [
        {
          id: "hd-galadhrim",
          label: "Galadhrim Longbows",
          subtitle: "Lórien Contingent",
          effectSummary: "Archers +38 RNG & Armor-Pierce",
          mods: { archerRangeBonus: 38, armorPierceArchers: true },
        },
        {
          id: "hd-culvert",
          label: "Reinforced Culvert",
          subtitle: "Helm's Stone",
          effectSummary: "Wall +110 HP · Infantry +16% HP",
          mods: { objectiveHpBonus: 110, infantryHpMult: 1.16 },
        },
        {
          id: "hd-horn-crew",
          label: "Helm's Horn Crew",
          subtitle: "Thunder in the Deep",
          effectSummary: "Oil/Horn +45% Charge · -15% Ability CD",
          mods: { landmarkChargeMult: 1.45, abilityCooldownMult: 0.85 },
        },
      ],
      shadow: [
        {
          id: "hd-sapper",
          label: "Sapper Vanguard",
          subtitle: "Fire of Orthanc",
          effectSummary: "All +13% Speed · Opening Surge 5s",
          mods: { allSpeedMult: 1.13, openingInspireSec: 5 },
        },
        {
          id: "hd-ladders",
          label: "Iron Siege Ladders",
          subtitle: "Breach the Parapet",
          effectSummary: "Infantry +22% HP · +2 Soldiers",
          mods: { infantryHpMult: 1.22, startingSoldiersBonus: 2 },
        },
        {
          id: "hd-crossbows",
          label: "Crossbow Barrage",
          subtitle: "Heavy Bolts",
          effectSummary: "Archers +30 RNG & Armor-Pierce",
          mods: { archerRangeBonus: 30, armorPierceArchers: true },
        },
      ],
    },
    phase2CutIn: {
      speaker: "Uruk Berserkers",
      title: "The Second Wave Storms Up",
      quote: "The storm breaks upon the Hornburg!",
      portraitProfileId: "uruk-berserkers",
      tone: "shadow",
    },
    phase3CutIn: {
      speaker: "Gandalf the White",
      title: "Dawn Breaks Over the Ridge",
      quote: "Look to my coming, at first light on the fifth day!",
      portraitProfileId: "gandalf-shadowfax",
      tone: "gold",
    },
  },
  "destruction-isengard": {
    theaterTheme: "isengard",
    weatherLabel: "Furnace Embers",
    hornCueFree: "battle-horn-dwarf",
    hornCueShadow: "battle-drums",
    deployZones: {
      free: { x1: 68, y1: 72, x2: 350, y2: 492 },
      shadow: { x1: 530, y1: 72, x2: 830, y2: 492 },
    },
    landmark: {
      id: "isen-sluice-trigger",
      label: "Isen Dam Sluice Gate",
      shortLabel: "Dam Sluice",
      x: 484,
      y: 92,
      radius: 28,
      chargeSec: 15,
      targetX: 625,
      targetY: 280,
      targetRadius: 175,
      freeEffect: "isen-sluice",
      shadowEffect: "lava-vent",
      freeLabel: "Release the River Isen",
      shadowLabel: "Overcharge Furnaces",
      freeSummary:
        "Shatters the dam sluice, flooding Orthanc's fire-pits & blasting foes for 78 dmg!",
      shadowSummary:
        "Detonates Orthanc pitch vents beneath the advancing Ents (78 fire dmg).",
      freeQuote: "Break the dam! Release the river!",
      shadowQuote: "Feed the wheels! Burn the trees to ash!",
      speakerFree: "Treebeard (Fangorn)",
      speakerShadow: "Saruman of Many Colours",
      portraitFree: "treebeard-ents",
      portraitShadow: "orthanc-captain",
    },
    perks: {
      free: [
        {
          id: "is-roots",
          label: "Deep Fangorn Roots",
          subtitle: "Ancient Bark",
          effectSummary: "Heavy +20% ATK · Infantry +20% HP",
          mods: { heavyAttackMult: 1.2, infantryHpMult: 1.2 },
        },
        {
          id: "is-boulders",
          label: "Stone Hurlers",
          subtitle: "Siege Throw",
          effectSummary: "Archers +34 RNG & Armor-Pierce",
          mods: { archerRangeBonus: 34, armorPierceArchers: true },
        },
        {
          id: "is-quickbeam",
          label: "Quickbeam's Stride",
          subtitle: "Swift March",
          effectSummary: "All +16% Speed · Sluice +45% Charge",
          mods: { allSpeedMult: 1.16, landmarkChargeMult: 1.45 },
        },
      ],
      shadow: [
        {
          id: "is-sluices",
          label: "Reinforced Ringwall",
          subtitle: "Black Stone",
          effectSummary: "Ringwall +100 HP · -15% Ability CD",
          mods: { objectiveHpBonus: 100, abilityCooldownMult: 0.85 },
        },
        {
          id: "is-crossbows",
          label: "Orthanc Crossbows",
          subtitle: "Iron Quarry",
          effectSummary: "Archers +34 RNG & Armor-Pierce",
          mods: { archerRangeBonus: 34, armorPierceArchers: true },
        },
        {
          id: "is-pitch",
          label: "Deep Furnace Pitch",
          subtitle: "Caverns of Smoke",
          effectSummary: "Allies gain Fire-Bane · +45% Vent Charge",
          mods: { fireBaneAll: true, landmarkChargeMult: 1.45 },
        },
      ],
    },
    phase2CutIn: {
      speaker: "Ents of Fangorn",
      title: "The Huorns Close the Valley",
      quote: "Burárum! Tear the stone from the Ring of Isengard!",
      portraitProfileId: "huorn-grove",
      tone: "free",
    },
  },
  "fall-osgiliath": {
    theaterTheme: "osgiliath",
    weatherLabel: "Dusk Mist",
    hornCueFree: "battle-horn-gondor",
    hornCueShadow: "battle-drums",
    deployZones: {
      free: { x1: 78, y1: 72, x2: 390, y2: 492 },
      shadow: { x1: 635, y1: 72, x2: 874, y2: 492 },
    },
    landmark: {
      id: "osgiliath-span-kegs",
      label: "East Span Powder Kegs",
      shortLabel: "Span Charge",
      x: 422,
      y: 280,
      radius: 26,
      chargeSec: 15,
      targetX: 568,
      targetY: 280,
      targetRadius: 135,
      freeEffect: "span-detonate",
      shadowEffect: "siege-barrage",
      freeLabel: "Blow the East Span",
      shadowLabel: "Morgul Bank Barrage",
      freeSummary:
        "Collapses the stone span on demand, blasting crossing foes (84 dmg) & blocking the bridge!",
      shadowSummary:
        "Morgul siege-engines pound the ruined West Bank arches (74 dmg).",
      freeQuote: "Drop the span! Hold the West Bank for Gondor!",
      shadowQuote: "Push the rafts across under cover of night!",
      speakerFree: "Captain Faramir",
      speakerShadow: "Gothmog",
      portraitFree: "faramir-rangers",
      portraitShadow: "mordor-orcs",
    },
    perks: {
      free: [
        {
          id: "os-snipers",
          label: "Ithilien Snipers",
          subtitle: "Rangers of Gondor",
          effectSummary: "Archers +38 RNG & Armor-Pierce",
          mods: { archerRangeBonus: 38, armorPierceArchers: true },
        },
        {
          id: "os-arches",
          label: "Ruined Arch Cover",
          subtitle: "Broken Stone",
          effectSummary: "Infantry +22% HP · -18% Hero CD",
          mods: { infantryHpMult: 1.22, heroCooldownMult: 0.82 },
        },
        {
          id: "os-sappers",
          label: "Bridge Sapper Team",
          subtitle: "Quick Fuse",
          effectSummary: "Span +50% Charge · Opening Inspire 5s",
          mods: { landmarkChargeMult: 1.5, openingInspireSec: 5 },
        },
      ],
      shadow: [
        {
          id: "os-skiffs",
          label: "Morgul River Skiffs",
          subtitle: "Silent Oars",
          effectSummary: "All +14% Speed · Opening Surge 5s",
          mods: { allSpeedMult: 1.14, openingInspireSec: 5 },
        },
        {
          id: "os-gothmog",
          label: "Gothmog's Drive",
          subtitle: "Age of the Orc",
          effectSummary: "Infantry +18% HP · +2 Soldiers",
          mods: { infantryHpMult: 1.18, startingSoldiersBonus: 2 },
        },
        {
          id: "os-dusk-volley",
          label: "Morgul Dusk Volley",
          subtitle: "Dark-Fletched Rain",
          effectSummary: "Archers +30 RNG & Armor-Pierce",
          mods: { archerRangeBonus: 30, armorPierceArchers: true },
        },
      ],
    },
    phase2CutIn: {
      speaker: "Gothmog, Lieutenant",
      title: "The Morgul Assault Lands",
      quote: "The age of Men is over! Take the West Bank!",
      portraitProfileId: "gothmog-captain",
      tone: "shadow",
    },
  },
  "battle-pelennor": {
    theaterTheme: "pelennor",
    weatherLabel: "Dawnless Storm",
    hornCueFree: "battle-horn-rohan",
    hornCueShadow: "battle-dread",
    deployZones: {
      free: { x1: 124, y1: 86, x2: 370, y2: 478 },
      shadow: { x1: 560, y1: 72, x2: 860, y2: 492 },
    },
    landmark: {
      id: "minas-tirith-trebuchet",
      label: "Citadel Trebuchet",
      shortLabel: "Trebuchet",
      x: 162,
      y: 196,
      radius: 26,
      chargeSec: 15,
      targetX: 600,
      targetY: 280,
      targetRadius: 135,
      freeEffect: "citadel-trebuchet",
      shadowEffect: "siege-barrage",
      freeLabel: "Citadel Trebuchet Salvo",
      shadowLabel: "Morgul Catapult Fire",
      freeSummary:
        "Hurls massive white-stone boulders crushing siege lines & Grond (94 dmg).",
      shadowSummary:
        "Catapults hurl flaming masonry into Minas Tirith's forward defense (78 dmg).",
      freeQuote: "Release the weights! Break the siege of the White City!",
      shadowQuote: "Break the Great Gate! Bring up the Wolf's Head!",
      speakerFree: "Citadel Guard",
      speakerShadow: "Lord of the Nazgûl",
      portraitFree: "citadel-archers",
      portraitShadow: "witch-king-fellbeast",
    },
    perks: {
      free: [
        {
          id: "pel-trebuchet",
          label: "Master Engineers",
          subtitle: "First Tier Battery",
          effectSummary: "Trebuchet +50% Charge · Gate +90 HP",
          mods: { landmarkChargeMult: 1.5, objectiveHpBonus: 90 },
        },
        {
          id: "pel-dol-amroth",
          label: "Dol Amroth Lancers",
          subtitle: "Swan-Knights",
          effectSummary: "Cavalry +25% ATK · All +8% Speed",
          mods: { cavalryAttackMult: 1.25, allSpeedMult: 1.08 },
        },
        {
          id: "pel-eowyn",
          label: "Shieldmaiden's Bane",
          subtitle: "Against Dread",
          effectSummary: "Allies Fire-Bane · Infantry +16% HP",
          mods: { fireBaneAll: true, infantryHpMult: 1.16 },
        },
      ],
      shadow: [
        {
          id: "pel-grond-hide",
          label: "Grond's Iron Hide",
          subtitle: "Hammer of Underworld",
          effectSummary: "Heavy +24% ATK · Infantry +16% HP",
          mods: { heavyAttackMult: 1.24, infantryHpMult: 1.16 },
        },
        {
          id: "pel-mumakil",
          label: "Harad War-Towers",
          subtitle: "Beasts of the South",
          effectSummary: "Cavalry +20% ATK · Opening Surge 5s",
          mods: { cavalryAttackMult: 1.2, openingInspireSec: 5 },
        },
        {
          id: "pel-dread",
          label: "Nazgûl Dread",
          subtitle: "Wings of Shadow",
          effectSummary: "-18% Hero CD · -15% Ability CD",
          mods: { heroCooldownMult: 0.82, abilityCooldownMult: 0.85 },
        },
      ],
    },
    phase2CutIn: {
      speaker: "King Théoden",
      title: "The Horns of Rohan",
      quote:
        "Arise, arise, Riders of Théoden! Ride for ruin and the world's ending!",
      portraitProfileId: "theoden-riders",
      tone: "gold",
    },
    phase3CutIn: {
      speaker: "Aragorn at the Harlond",
      title: "The Black Fleet Unfurls the White Tree",
      quote: "The King returns — and the Dead follow behind him!",
      portraitProfileId: "aragorn-king",
      tone: "frost",
    },
  },
  "battle-morannon": {
    theaterTheme: "morannon",
    weatherLabel: "Volcanic Ash",
    hornCueFree: "battle-horn-gondor",
    hornCueShadow: "battle-dread",
    deployZones: {
      free: { x1: 72, y1: 72, x2: 365, y2: 492 },
      shadow: { x1: 580, y1: 72, x2: 830, y2: 492 },
    },
    landmark: {
      id: "morannon-standard",
      label: "White Tree Standard",
      shortLabel: "West Standard",
      x: 265,
      y: 280,
      radius: 26,
      chargeSec: 16,
      targetX: 540,
      targetY: 280,
      targetRadius: 165,
      freeEffect: "west-standard",
      shadowEffect: "eye-redirect",
      freeLabel: "Hold the Eye's Gaze",
      shadowLabel: "Focus the Lidless Eye",
      freeSummary:
        "Inspires the Captains, heals +20% HP, and surges the Mount Doom clock forward!",
      shadowSummary:
        "Drives a blazing gaze-beam across the Slag-hills (88 dmg + dread).",
      freeQuote:
        "Hold your ground! By all that you hold dear, stand, Men of the West!",
      shadowQuote: "The Eye sees all — crush them before the Gate!",
      speakerFree: "Aragorn, Son of Arathorn",
      speakerShadow: "Mouth of Sauron",
      portraitFree: "aragorn-king",
      portraitShadow: "mouth-of-sauron",
    },
    perks: {
      free: [
        {
          id: "mor-captains",
          label: "Captains of the West",
          subtitle: "Final Stand",
          effectSummary: "Opening Inspire 6s · -18% Hero CD",
          mods: { openingInspireSec: 6, heroCooldownMult: 0.82 },
        },
        {
          id: "mor-slag",
          label: "Slag-Hill Fortitude",
          subtitle: "Two Hills Held",
          effectSummary: "Infantry +22% HP · Standard +45% Charge",
          mods: { infantryHpMult: 1.22, landmarkChargeMult: 1.45 },
        },
        {
          id: "mor-eagles",
          label: "Eagles' Vigil",
          subtitle: "Clearing the Sky",
          effectSummary: "Archers +34 RNG · Fire-Bane Allies",
          mods: { archerRangeBonus: 34, fireBaneAll: true },
        },
      ],
      shadow: [
        {
          id: "mor-gaze-focus",
          label: "Lidless Gaze Focus",
          subtitle: "Tower of Barad-dûr",
          effectSummary: "Eye +45% Charge · -15% Ability CD",
          mods: { landmarkChargeMult: 1.45, abilityCooldownMult: 0.85 },
        },
        {
          id: "mor-olog-hai",
          label: "Olog-hai Vanguard",
          subtitle: "Black Gate Trolls",
          effectSummary: "Heavy +26% ATK · +2 Soldiers",
          mods: { heavyAttackMult: 1.26, startingSoldiersBonus: 2 },
        },
        {
          id: "mor-despair",
          label: "Mouth's Despair",
          subtitle: "Broken Hope",
          effectSummary: "All +13% Speed · Infantry +16% HP",
          mods: { allSpeedMult: 1.13, infantryHpMult: 1.16 },
        },
      ],
    },
    phase2CutIn: {
      speaker: "Gwaihir & the Eagles",
      title: "The Eagles Are Coming!",
      quote: "The Windlord swoops down against the Nazgûl!",
      portraitProfileId: "great-eagles",
      tone: "gold",
    },
    phase3CutIn: {
      speaker: "Barad-dûr",
      title: "The Final Assault Pours Forth",
      quote: "Winged shadows descend from the Black Gate!",
      portraitProfileId: "fell-beast-pack",
      tone: "fire",
    },
  },
};

export function getBattleEnhancement(battleId: string): BattleEnhancementSpec {
  if (Object.hasOwn(BATTLE_ENHANCEMENTS, battleId)) {
    return BATTLE_ENHANCEMENTS[battleId]!;
  }
  return BATTLE_ENHANCEMENTS["battle-pelennor"]!;
}

export function getWarCouncilPerks(
  battleId: string,
  side: BattleSide,
): readonly [BattleWarCouncilPerk, BattleWarCouncilPerk, BattleWarCouncilPerk] {
  return getBattleEnhancement(battleId).perks[side];
}

export function findWarCouncilPerk(
  battleId: string,
  side: BattleSide,
  perkId: string | null | undefined,
): BattleWarCouncilPerk | null {
  if (!perkId) return null;
  return (
    getWarCouncilPerks(battleId, side).find((p) => p.id === perkId) ?? null
  );
}
