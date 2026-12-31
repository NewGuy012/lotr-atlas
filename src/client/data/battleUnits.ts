import anarionImg from "../assets/illustrations/characters/anarion.jpg";
import aragornImg from "../assets/illustrations/characters/aragorn.jpg";
import azogImg from "../assets/illustrations/characters/azog.jpg";
import beornImg from "../assets/illustrations/characters/beorn.jpg";
import bolgImg from "../assets/illustrations/characters/bolg.jpg";
import dainIronfootImg from "../assets/illustrations/characters/dain-ironfoot.jpg";
import durinsBaneImg from "../assets/illustrations/characters/durins-bane.jpg";
import elendilImg from "../assets/illustrations/characters/elendil.jpg";
import eomerImg from "../assets/illustrations/characters/eomer.jpg";
import faramirImg from "../assets/illustrations/characters/faramir.jpg";
import frodoImg from "../assets/illustrations/characters/frodo.jpg";
import gandalfImg from "../assets/illustrations/characters/gandalf.jpg";
import gilGaladImg from "../assets/illustrations/characters/gil-galad.jpg";
import legolasImg from "../assets/illustrations/characters/legolas.jpg";
import sarumanImg from "../assets/illustrations/characters/saruman.jpg";
import sauronImg from "../assets/illustrations/characters/sauron.jpg";
import theodenImg from "../assets/illustrations/characters/theoden.jpg";
import treebeardImg from "../assets/illustrations/characters/treebeard.jpg";
import nineShipsFaithfulImg from "../assets/illustrations/numenor/nine-ships-faithful.jpg";
import pathsOfTheDeadImg from "../assets/illustrations/quests/paths-of-the-dead.jpg";
import witchKingNineImg from "../assets/illustrations/quests/witch-king-nine.jpg";
import aragornGimliImg from "../assets/illustrations/units/aragorn-gimli.jpg";
import boromirGondorImg from "../assets/illustrations/units/boromir-gondor.jpg";
import citadelArchersImg from "../assets/illustrations/units/citadel-archers.jpg";
import dunlandGuardImg from "../assets/illustrations/units/dunland-guard.jpg";
import dwarfVanguardImg from "../assets/illustrations/units/dwarf-vanguard.jpg";
import easterlingBowmenImg from "../assets/illustrations/units/easterling-bowmen.jpg";
import elendilHostImg from "../assets/illustrations/units/elendil-host.jpg";
import entStoneHurlersImg from "../assets/illustrations/units/ent-stone-hurlers.jpg";
import faramirRangersImg from "../assets/illustrations/units/faramir-rangers.jpg";
import firebrandTorchesImg from "../assets/illustrations/units/firebrand-torches.jpg";
import gandalfShadowfaxImg from "../assets/illustrations/units/gandalf-shadowfax.jpg";
import goblinHordeImg from "../assets/illustrations/units/goblin-horde.jpg";
import gondorGuardImg from "../assets/illustrations/units/gondor-guard.jpg";
import greatEaglesImg from "../assets/illustrations/units/great-eagles.jpg";
import haradrimBowmenImg from "../assets/illustrations/units/haradrim-bowmen.jpg";
import hobbitWatchImg from "../assets/illustrations/units/hobbit-watch.jpg";
import huornGroveImg from "../assets/illustrations/units/huorn-grove.jpg";
import longbeardAxesImg from "../assets/illustrations/units/longbeard-axes.jpg";
import menOfDaleImg from "../assets/illustrations/units/men-of-dale.jpg";
import mordorOrcsImg from "../assets/illustrations/units/mordor-orcs.jpg";
import nazgulRidersImg from "../assets/illustrations/units/nazgul-riders.jpg";
import numenorInfantryImg from "../assets/illustrations/units/numenor-infantry.jpg";
import numenorSteelbowsImg from "../assets/illustrations/units/numenor-steelbows.jpg";
import ologHaiTrollImg from "../assets/illustrations/units/olog-hai-troll.jpg";
import orcArchersImg from "../assets/illustrations/units/orc-archers.jpg";
import rohanRangersRallyImg from "../assets/illustrations/units/rohan-rangers-rally.jpg";
import rohanWallGuardImg from "../assets/illustrations/units/rohan-wall-guard.jpg";
import thorinOakenshieldImg from "../assets/illustrations/units/thorin-oakenshield.jpg";
import treebeardEntsImg from "../assets/illustrations/units/treebeard-ents.jpg";
import urukBerserkersImg from "../assets/illustrations/units/uruk-berserkers.jpg";
import urukCrossbowsImg from "../assets/illustrations/units/uruk-crossbows.jpg";
import urukPikemenImg from "../assets/illustrations/units/uruk-pikemen.jpg";
import wargRidersImg from "../assets/illustrations/units/warg-riders.jpg";
import witchKingImg from "../assets/illustrations/units/witch-king.jpg";
import woodlandElvesImg from "../assets/illustrations/units/woodland-elves.jpg";
import type {
  BattleHeroSkillId,
  BattleHeroSkillSpec,
  BattleUnitProfile,
  BattleUnitTrait,
  BattleUnitVisualKind,
} from "./types.ts";

export const MOUNTED_VISUALS: ReadonlySet<BattleUnitVisualKind> = new Set([
  "rohan-cavalry",
  "gandalf-mounted",
  "dwarf-cavalry",
  "nazgul-mounted",
  "warg-rider",
]);

export const BATTLE_TRAIT_META: Record<
  BattleUnitTrait,
  { label: string; hint: string }
> = {
  flying: { label: "Flying", hint: "Soars over terrain barriers & mire" },
  cleave: { label: "Cleave", hint: "Melee strikes splash adjacent foes" },
  "siege-breaker": {
    label: "Siege-Breaker",
    hint: "+50% damage to gates & structures",
  },
  "armor-pierce": {
    label: "Armor-Pierce",
    hint: "Ignores Shield Wall & Heavy armor reduction",
  },
  "fire-bane": {
    label: "Fire-Bane",
    hint: "+35% damage vs Nazgûl & Shadow dread",
  },
  "anti-cavalry": {
    label: "Spear Brace",
    hint: "Cancels enemy Cavalry charge bonuses",
  },
  "dread-aura": {
    label: "Dread Aura",
    hint: "Weakens nearby enemies (-20% ATK)",
  },
  "siege-engine": {
    label: "Siege Engine",
    hint: "Resists 55% arrow damage; crushes gates",
  },
  sapper: {
    label: "Blasting-Fire",
    hint: "Explodes on wall impact to open a breach",
  },
  raft: {
    label: "River Skiff",
    hint: "Crosses deep rivers to land troops ashore",
  },
  trample: {
    label: "Trample",
    hint: "Crushes & scatters infantry along its charge path",
  },
  escort: {
    label: "Escort",
    hint: "Advances when guarded; must survive to the goal",
  },
  ladder: {
    label: "Siege Ladder",
    hint: "Scales fortress walls to open a rampart breach",
  },
  spectral: {
    label: "Spectral",
    hint: "Resists 45% non-magical harm; chills nearby foes",
  },
  warship: {
    label: "Swan-Ship",
    hint: "Númenórean vessel supporting the shoreline with fire",
  },
};

const HERO_SKILL_SPECS: Record<BattleHeroSkillId, BattleHeroSkillSpec> = {
  "tide-breaker": {
    label: "Tide-Breaker",
    effectKind: "arc-cleave",
    effectSummary: "Cone Sweep: 68 Dmg + Push Back",
    description:
      "Ciryatur sweeps his swan-hilted blade, cleaving and shoving foes backward.",
    banner: "Ciryatur's Tide-Breaker scatters Sauron's river guard!",
    radius: 105,
    damage: 68,
    cooldownSec: 15,
    soundCue: "battle-hero",
  },
  "aiglos-sweep": {
    label: "Aiglos Sweep",
    effectKind: "arc-cleave",
    effectSummary: "Noldor Spear: 74 Piercing Dmg + Shatters Dread",
    description:
      "Gil-galad sweeps Aiglos in silver fire, piercing armor and breaking Sauron's Dread Shield.",
    banner: "Aiglos flashes! Gil-galad pierces the Shadow!",
    radius: 112,
    damage: 74,
    cooldownSec: 16,
    soundCue: "battle-hero",
    armorPierce: true,
    shattersSauronShield: true,
  },
  "narsil-cleave": {
    label: "Narsil Cleave",
    effectKind: "arc-cleave",
    effectSummary: "Flame of the West: 76 Dmg + Shatters Dread",
    description:
      "Elendil hews with Narsil in white starlight, cleaving foes and shattering Sauron's Dread Shield.",
    banner: "Narsil blazes white! Elendil cleaves the dark line!",
    radius: 108,
    damage: 76,
    cooldownSec: 16,
    soundCue: "battle-hero",
    fireBane: true,
    shattersSauronShield: true,
  },
  "sun-lance": {
    label: "Sun-Lance Charge",
    effectKind: "dash-charge",
    effectSummary: "Cavalry Surge: 68 Impact Dmg + Knockback",
    description:
      "Anárion's knights thunder forward, smashing through bowmen and flanks.",
    banner: "Anárion charges under the Seven Stars!",
    radius: 95,
    damage: 68,
    cooldownSec: 15,
    soundCue: "battle-horn",
  },
  "mattock-slam": {
    label: "Red-Iron Slam",
    effectKind: "radial-slam",
    effectSummary: "Shock Slam: 76 Dmg + Heavy Stun",
    description:
      "Dáin Ironfoot crashes his red-iron mattock into the stone steps, staggering nearby Orcs.",
    banner: "Baruk Khazâd! Dáin's mattock shatters the dark line!",
    radius: 118,
    damage: 76,
    cooldownSec: 16,
    soundCue: "battle-breach",
    armorPierce: true,
  },
  "oakenshield-bulwark": {
    label: "Oakenshield Stand",
    effectKind: "taunt-bulwark",
    effectSummary: "Taunt + Shield + +20% Rally Heal",
    description:
      "Thorin locks his oak-bough shield, drawing enemy blades and steadying nearby Dwarves.",
    banner: "Oakenshield stands unbroken on the stone of Dimrill Dale!",
    radius: 130,
    damage: 42,
    cooldownSec: 16,
    soundCue: "battle-shield",
  },
  "orcrist-charge": {
    label: "Orcrist Sally",
    effectKind: "dash-charge",
    effectSummary: "Foe-Hammer: 72 Charge Dmg vs Goblins",
    description:
      "Thorin charges forward with Orcrist gleaming blue, scattering Goblin & Warg packs.",
    banner: "To the King! Orcrist cleaves Bolg's vanguard!",
    radius: 105,
    damage: 72,
    cooldownSec: 15,
    soundCue: "battle-hero",
    armorPierce: true,
  },
  "bear-maul": {
    label: "Great Bear Maul",
    effectKind: "radial-slam",
    effectSummary: "Savage Roar: 92 Cleave + Knockback",
    description:
      "Beorn rears in giant bear form, hurling Goblin bodyguards aside in fury.",
    banner: "Beorn's roar shakes Ravenhill! None can stand before him!",
    radius: 132,
    damage: 92,
    cooldownSec: 15,
    soundCue: "battle-roar",
    armorPierce: true,
  },
  "firebrand-sweep": {
    label: "Firebrand Sweep",
    effectKind: "radial-slam",
    effectSummary: "Flame Arc: 66 Fire-Bane Dmg + Rekindles Fire",
    description:
      "Aragorn whirls blazing brands, searing Ringwraiths and rekindling the Watch-Fire Brazier.",
    banner: "Flame and Elbereth! Strider drives the Nine back into the dark!",
    radius: 122,
    damage: 66,
    cooldownSec: 14,
    soundCue: "battle-hero",
    fireBane: true,
    rekindlesBrazier: true,
  },
  "staff-anor": {
    label: "Staff of Anor",
    effectKind: "radial-slam",
    effectSummary: "White Fire: 68 Fire-Bane Dmg + Knockback",
    description:
      "Gandalf smites the stone with his staff, hurling Goblins back from the narrow span.",
    banner: "Flame of Anor! Stand fast upon the Bridge!",
    radius: 125,
    damage: 68,
    cooldownSec: 14,
    soundCue: "battle-hero",
    fireBane: true,
  },
  "shatter-bridge": {
    label: "Shatter Bridge!",
    effectKind: "shatter-bridge",
    effectSummary: "READY! Collapse Arch & Cast Balrog Into Abyss",
    description:
      "The Hobbits are safe! Strike the keystone to shatter the Bridge beneath Durin's Bane!",
    banner:
      "You cannot pass! The Bridge of Khazad-dûm shatters beneath the Balrog!",
    radius: 150,
    damage: 999,
    cooldownSec: 30,
    soundCue: "battle-bridge",
    fireBane: true,
    armorPierce: true,
  },
  "piercing-line": {
    label: "Piercing Line",
    effectKind: "line-pierce",
    effectSummary: "Elven Shot: 74 Piercing Dmg in Line",
    description:
      "Legolas looses a rapid golden-fletched line shot skewering heavy foes in its path.",
    banner: "Swift as wind — Legolas's arrow pierces the dark rank!",
    radius: 240,
    damage: 74,
    cooldownSec: 13,
    soundCue: "battle-volley",
    armorPierce: true,
  },
  "anduril-cleave": {
    label: "Blade & Axe Cleave",
    effectKind: "arc-cleave",
    effectSummary: "Fellowship Strike: 70 Cleave Dmg",
    description:
      "Aragorn and Gimli strike together in a wide steel-and-axe arc.",
    banner: "Andúril and Khazâd steel hew side by side!",
    radius: 108,
    damage: 70,
    cooldownSec: 14,
    soundCue: "battle-hero",
  },
  "horn-taunt": {
    label: "Horn Taunt",
    effectKind: "taunt-bulwark",
    effectSummary: "Draws Uruks Onto Boromir + Shield",
    description:
      "Boromir sounds the Horn of Gondor, forcing nearby Uruks away from the Hobbits onto himself.",
    banner: "The Horn of Gondor! Look to me, fell beasts!",
    radius: 165,
    damage: 45,
    cooldownSec: 14,
    soundCue: "battle-horn",
  },
  "hornburg-sally": {
    label: "Hornburg Sally",
    effectKind: "dash-charge",
    effectSummary: "Wall Sortie: 72 Dmg + Breaks Ladders",
    description:
      "Aragorn vaults from the parapet, smashing nearby ladders and berserkers.",
    banner: "Aragorn leads a fierce sortie along the Deeping Wall!",
    radius: 112,
    damage: 72,
    cooldownSec: 15,
    soundCue: "battle-hero",
  },
  "dawn-flash": {
    label: "White Dawn Flash",
    effectKind: "radial-slam",
    effectSummary: "Blinding Light: 64 Dmg + Blinds Uruks",
    description:
      "Gandalf the White unleashes blinding sunlight, dazzling and scattering Isengard ranks.",
    banner: "The White Rider strikes! Sunlight blinds the Uruk host!",
    radius: 148,
    damage: 64,
    cooldownSec: 15,
    soundCue: "battle-hero",
    fireBane: true,
  },
  "root-quake": {
    label: "Root-Quake",
    effectKind: "radial-slam",
    effectSummary: "Ent Smash: 86 Siege Dmg + Scatter",
    description:
      "Treebeard stomps the flagstones of Nan Curunír, shattering structures and flinging Orcs.",
    banner: "Burárum! Treebeard's roots crack the stone of Isengard!",
    radius: 135,
    damage: 86,
    cooldownSec: 16,
    soundCue: "battle-breach",
    armorPierce: true,
  },
  "ithilien-snipe": {
    label: "Ithilien Snipe",
    effectKind: "line-pierce",
    effectSummary: "Piercing Bolt: 86 Dmg (2× vs Rafts)",
    description:
      "Faramir fires a precision armor-piercing arrow volley that sinks Morgul river rafts.",
    banner: "Faramir's arrow strikes true across the dark Anduin!",
    radius: 265,
    damage: 86,
    cooldownSec: 12,
    soundCue: "battle-volley",
    armorPierce: true,
  },
  "rohirrim-charge": {
    label: "Ride for Ruin!",
    effectKind: "dash-charge",
    effectSummary: "Éored Surge: 82 Impact Dmg + Rally",
    description:
      "Théoden or Éomer leads a thundering lance surge that shatters evil infantry.",
    banner: "Forth Eorlingas! Death and glory upon the Pelennor!",
    radius: 125,
    damage: 82,
    cooldownSec: 15,
    soundCue: "battle-horn",
  },
  "kings-standard": {
    label: "King's Standard",
    effectKind: "rally-aura",
    effectSummary: "Heal +25% + Clear Dread + Inspire Allies",
    description:
      "Aragorn unfurls the White Tree standard, healing allies and breaking Nazgûl fear.",
    banner: "The Return of the King! Courage flames anew across the Pelennor!",
    radius: 165,
    damage: 54,
    cooldownSec: 16,
    soundCue: "battle-hero",
  },
  "for-frodo": {
    label: "For Frodo!",
    effectKind: "dash-charge",
    effectSummary: "Heroic Surge: 82 Dmg + Inspire Allies",
    description:
      "Aragorn charges straight into Mordor's host, rallying nearby Captains and cleaving foes.",
    banner: "For Frodo! The Men of the West charge into the shadow!",
    radius: 130,
    damage: 82,
    cooldownSec: 15,
    soundCue: "battle-hero",
    fireBane: true,
  },
  "white-radiance": {
    label: "White Radiance",
    effectKind: "rally-aura",
    effectSummary: "Purify Dread + Heal +24% + Burn Shadow",
    description:
      "Gandalf lifts Narya's light, burning Shadow foes and restoring nearby defenders.",
    banner: "Light shines before the Black Gate! Shadow recoils!",
    radius: 155,
    damage: 62,
    cooldownSec: 15,
    soundCue: "battle-hero",
    fireBane: true,
  },
  "sauron-ring-pulse": {
    label: "One Ring Pulse",
    effectKind: "radial-slam",
    effectSummary: "Dark Shock: 88 Dmg + Dread Blast",
    description:
      "Sauron unleashes the terrible power of the One Ring, hurling Kings and guards aside.",
    banner: "The One Ring blazes! Darkness sweeps across the field!",
    radius: 140,
    damage: 88,
    cooldownSec: 16,
    soundCue: "battle-dread",
    armorPierce: true,
  },
  "azog-cleave": {
    label: "Pale Warlord Cleave",
    effectKind: "arc-cleave",
    effectSummary: "Brutal Hew: 82 Dmg + Knockback",
    description:
      "Azog swings his jagged iron mace-cleaver across the steps of Moria.",
    banner: "Azog bellows before the East Gate, hewing Longbeards aside!",
    radius: 118,
    damage: 82,
    cooldownSec: 15,
    soundCue: "battle-roar",
    armorPierce: true,
  },
  "bolg-breaker": {
    label: "Iron-Breaker",
    effectKind: "radial-slam",
    effectSummary: "Spiked Smash: 78 Dmg + Slow",
    description:
      "Bolg crushes the ground with his spiked mace, staggering Elves, Men, and Dwarves.",
    banner: "Bolg smashes the spur line with Gundabad iron!",
    radius: 120,
    damage: 78,
    cooldownSec: 15,
    soundCue: "battle-roar",
  },
  "morgul-lunge": {
    label: "Morgul Lunge",
    effectKind: "dash-charge",
    effectSummary: "Pale Blade: 72 Dmg + Dread + Chills Fire",
    description:
      "The Witch-king lunges through the dark toward the Watch-Fire ring.",
    banner: "The Witch-king strikes with the pale Morgul-blade!",
    radius: 112,
    damage: 72,
    cooldownSec: 15,
    soundCue: "battle-dread",
    armorPierce: true,
  },
  "balrog-whip": {
    label: "Whip of Thongs",
    effectKind: "arc-cleave",
    effectSummary: "Flame Lash: 84 Fire Dmg + Knockback",
    description:
      "Durin's Bane lashes his many-thonged whip of flame across the Bridge.",
    banner: "Shadow and flame! The Balrog's whip sears the stone span!",
    radius: 135,
    damage: 84,
    cooldownSec: 15,
    soundCue: "battle-roar",
    armorPierce: true,
  },
  "lurtz-snipe": {
    label: "Black-Arrow Snipe",
    effectKind: "line-pierce",
    effectSummary: "Uruk Bow: 82 Piercing Dmg in Line",
    description:
      "Lurtz draws his heavy black yew bow, skewering Fellowship defenders from the woods.",
    banner: "Lurtz looses a deadly black-fletched shaft!",
    radius: 260,
    damage: 82,
    cooldownSec: 13,
    soundCue: "battle-volley",
    armorPierce: true,
  },
  "uruk-rampage": {
    label: "Berserker Rampage",
    effectKind: "radial-slam",
    effectSummary: "White Hand Fury: 76 Dmg + Siege Smash",
    description:
      "The Uruk Captain cleaves defenders and batters battlements in berserk fury.",
    banner: "For Saruman! Uruk blades tear into the breach!",
    radius: 118,
    damage: 76,
    cooldownSec: 15,
    soundCue: "battle-roar",
    armorPierce: true,
  },
  "orthanc-vent": {
    label: "Furnace Detonation",
    effectKind: "radial-slam",
    effectSummary: "Fire Blast: 76 Dmg vs Ents & Huorns",
    description:
      "Detonates subterranean Orthanc pitch beneath Treebeard's vanguard.",
    banner: "Black smoke and Orthanc fire blast the Fangorn advance!",
    radius: 125,
    damage: 76,
    cooldownSec: 15,
    soundCue: "battle-breach",
    fireBane: true,
  },
  "morgul-smash": {
    label: "Morgul Crush",
    effectKind: "radial-slam",
    effectSummary: "Siege Slam: 80 Dmg + Knockback",
    description:
      "Gothmog's champion slams through Osgiliath rubble, scattering Rangers.",
    banner: "The Morgul vanguard smashes the ruined arches!",
    radius: 118,
    damage: 80,
    cooldownSec: 15,
    soundCue: "battle-roar",
  },
  "angmar-swoop": {
    label: "Fell Beast Swoop",
    effectKind: "dash-charge",
    effectSummary: "Aerial Terror: 82 Dmg + Mass Dread",
    description:
      "The Witch-king stoops upon his winged Fell Beast, terrifying men and horses.",
    banner: "A shrill cry splits the sky! The Lord of the Nazgûl stoops!",
    radius: 140,
    damage: 82,
    cooldownSec: 15,
    soundCue: "battle-roar",
    armorPierce: true,
  },
  "lidless-terror": {
    label: "Lidless Terror",
    effectKind: "radial-slam",
    effectSummary: "Mordor Dread: 78 Dmg + Slows Hills",
    description:
      "The Mouth of Sauron's host unleashes paralyzing terror from the Black Gate.",
    banner: "Despair falls upon the Slag-hills!",
    radius: 145,
    damage: 78,
    cooldownSec: 15,
    soundCue: "battle-dread",
    armorPierce: true,
  },
};

export function getHeroSkillSpec(id: BattleHeroSkillId): BattleHeroSkillSpec {
  return Object.hasOwn(HERO_SKILL_SPECS, id)
    ? HERO_SKILL_SPECS[id]
    : HERO_SKILL_SPECS["for-frodo"];
}

export const BATTLE_UNIT_PROFILES: Record<string, BattleUnitProfile> = {
  "ciryatur-mariners": {
    factionLabel: "Númenor · Ciryatur's Fleet",
    visual: "hero-champion",
    portraitSrc: elendilHostImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Admiral Ciryatur leading Númenórean sea-guard in burnished silver-and-gold armor, gilded winged sea-helms, and gold-trimmed ivory cloaks beneath a golden Star of Westernesse banner",
    wargear: "Swan-Hilted Sword · Silver-Gold Helm · Starred Scale",
    specialTrait: "Royal landing vanguard shattering Sauron's flanks",
    isHero: true,
    heroSkillId: "tide-breaker",
    traits: ["anti-cavalry"],
    attackScale: 1.08,
  },
  "numenor-warship": {
    factionLabel: "Númenor · Royal Armada",
    visual: "warship",
    portraitSrc: nineShipsFaithfulImg,
    portraitAlt:
      "Ink-and-watercolor painting of silver-white gold-trimmed Númenórean swan-ships with gilded prows and starry pennants cutting through stormy waters",
    wargear: "Gilded Swan-Prow Hull · Heavy Deck Ballistae",
    specialTrait: "Fires long-range heavy bolts along the Gwathló estuary",
    traits: ["warship", "armor-pierce"],
    rangeScale: 1.38,
    attackScale: 1.25,
    speedScale: 0.28,
  },
  "numenor-infantry": {
    factionLabel: "Númenor · Royal Armada",
    visual: "gondor-infantry",
    portraitSrc: numenorInfantryImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Númenórean marine spearmen in burnished silver-and-gold scale armor, gilded winged sea-helms, and ivory kite shields bearing the golden Star of Westernesse",
    wargear: "Silver-Gold Winged Helm · Long Spear · Star Shield",
    specialTrait: "Unbroken Westernesse phalanx holding the riverhead",
    traits: ["anti-cavalry"],
  },
  "numenor-steelbows": {
    factionLabel: "Númenor · Hollowbow Corps",
    visual: "gondor-archer",
    portraitSrc: numenorSteelbowsImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Númenórean Hollowbow Corps archers in silver-and-gold scale armor and gilded winged sea-helms drawing hollow silver-steel bows from sunlit ivory ramparts",
    wargear: "Hollow Steel Bow · Silver-Gold Scale · Broad Quiver",
    specialTrait: "Long-range armor-piercing volleys terrorizing Orc hosts",
    traits: ["armor-pierce"],
    rangeScale: 1.08,
  },
  "gil-galad-host": {
    factionLabel: "Lindon & Imladris",
    visual: "elf-infantry",
    portraitSrc: gilGaladImg,
    portraitAlt:
      "Ink-and-watercolor portrait of High King Gil-galad wielding Aiglos beneath silver banners of Lindon",
    wargear: "Aiglos · Silver-Crested Helm · Eagle Kite Shield",
    specialTrait: "High Elven phalanx bracing against Mordor assaults",
    isHero: true,
    heroSkillId: "aiglos-sweep",
    traits: ["anti-cavalry"],
    attackScale: 1.12,
  },
  "elendil-host": {
    factionLabel: "Arnor & Gondor",
    visual: "hero-champion",
    portraitSrc: elendilImg,
    portraitAlt:
      "Ink-and-watercolor portrait of High King Elendil in burnished silver-and-gold armor and gilded winged sea-helm raising Narsil before Amon Sûl's gold-trimmed banners",
    wargear: "Narsil · Silver-Gold Sea-Helm · Starred Mail",
    specialTrait: "High King's Dúnedain vanguard breaking dark lines",
    isHero: true,
    heroSkillId: "narsil-cleave",
    traits: ["cleave"],
    attackScale: 1.1,
  },
  "anarion-knights": {
    factionLabel: "Gondor & Imladris",
    visual: "rohan-cavalry",
    portraitSrc: anarionImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Prince Anárion of Gondor in winged silver helm leading royal knights",
    wargear: "Númenórean Lance · White-Tree Shield · Warhorse",
    specialTrait: "Rapid flank relief sweeping Easterling & Haradrim bows",
    isHero: true,
    heroSkillId: "sun-lance",
    speedScale: 1.08,
  },
  "sauron-mordor": {
    factionLabel: "Barad-dûr · Dark Lord",
    visual: "witch-king",
    portraitSrc: sauronImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Sauron in blackened spiked iron armor emerging from ash and crimson firelight",
    wargear: "The One Ring · Great Iron Mace · Obsidian Plate",
    specialTrait: "Dread Lord of Mordor crushing frontline infantry",
    isHero: true,
    heroSkillId: "sauron-ring-pulse",
    traits: ["cleave", "dread-aura", "siege-breaker"],
    attackScale: 1.22,
    speedScale: 0.94,
  },
  "gondor-guard": {
    factionLabel: "Gondor",
    visual: "gondor-infantry",
    portraitSrc: gondorGuardImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Gondor Tower Guard soldiers in winged silver helms holding spears and kite shields",
    wargear: "Winged Steel Helm · Long Spear · Tower Shield",
    specialTrait: "Braces against cavalry & anchors Shield Wall",
    traits: ["anti-cavalry"],
  },
  "citadel-archers": {
    factionLabel: "Gondor",
    visual: "gondor-archer",
    portraitSrc: citadelArchersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Gondor Citadel Archers drawing longbows from white stone battlements",
    wargear: "Yew Longbow · Silver-Crested Mail · Short Blade",
    specialTrait: "Focused volleys shred Heavy Shock monsters",
  },
  "faramir-rangers": {
    factionLabel: "Gondor · Ithilien",
    visual: "ranger-archer",
    portraitSrc: faramirImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Captain Faramir in green ranger cloak holding bow and Gondorian steel",
    wargear: "Ithilien Bow · Forest Cloak · Ranger Sword",
    specialTrait: "Long-range ambush fire from ruined stone",
    isHero: true,
    heroSkillId: "ithilien-snipe",
    traits: ["armor-pierce"],
    rangeScale: 1.1,
  },
  "ithilien-rangers": {
    factionLabel: "Gondor · Ithilien",
    visual: "ranger-archer",
    portraitSrc: faramirRangersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of hooded Ithilien Rangers loosing feathered arrows from cover",
    wargear: "Ash Longbow · Moss-Green Mantle · Dirk",
    specialTrait: "Deadly volley fire against Trolls & heavy foes",
    traits: ["armor-pierce"],
    rangeScale: 1.06,
  },
  "theoden-riders": {
    factionLabel: "Rohan · Royal Guard",
    visual: "rohan-cavalry",
    portraitSrc: theodenImg,
    portraitAlt:
      "Ink-and-watercolor portrait of King Théoden raising Herugrim atop Snowmane before charging Rohirrim",
    wargear: "Herugrim · Royal Sun Shield · Snowmane",
    specialTrait: "Devastating flank charge shatters enemy bow lines",
    isHero: true,
    heroSkillId: "rohirrim-charge",
    speedScale: 1.08,
    attackScale: 1.1,
  },
  "eomer-riders": {
    factionLabel: "Rohan · Marshals",
    visual: "rohan-cavalry",
    portraitSrc: eomerImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Éomer's Éored riding swiftly with raised spears and banners",
    wargear: "Gúthwinë · Ash Lance · Green-Gold Shield",
    specialTrait: "Swift shock cavalry built to break archer ranks",
    isHero: true,
    heroSkillId: "rohirrim-charge",
    speedScale: 1.12,
  },
  "rohan-wall-guard": {
    factionLabel: "Rohan",
    visual: "rohan-infantry",
    portraitSrc: rohanWallGuardImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Rohirrim infantry holding sun shields and spears on rain-swept stone ramparts",
    wargear: "Broad Spear · Linden Sun Shield · Scale Hauberk",
    specialTrait: "Stalwart defenders on Hornburg & wall choke-points",
    traits: ["anti-cavalry"],
  },
  "rohan-bowmen": {
    factionLabel: "Rohan · Westfold",
    visual: "rohan-archer",
    portraitSrc: rohanWallGuardImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Rohirrim defenders holding the stone battlements of the Hornburg in driving rain",
    wargear: "Ash Longbow · Spangenhelm · Leather Bracers",
    specialTrait:
      "Rampart bowmen loosing rain-darkened volleys from the Hornburg",
  },
  "gandalf-grey": {
    factionLabel: "Fellowship · Istari",
    visual: "gandalf-foot",
    portraitSrc: gandalfImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Gandalf the Grey raising his glowing staff with silver beard and pointed hat",
    wargear: "Glamdring · Staff of the Istari · Narya",
    specialTrait: "Servant of the Secret Fire holding the narrow Bridge",
    isHero: true,
    heroSkillId: "staff-anor",
    traits: ["fire-bane", "cleave"],
    attackScale: 1.15,
  },
  "gandalf-shadowfax": {
    factionLabel: "Rohan · White Rider",
    visual: "gandalf-mounted",
    portraitSrc: gandalfShadowfaxImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Gandalf the White astride Shadowfax charging down the ridge at dawn",
    wargear: "White Staff · Glamdring · Shadowfax & Westfold Riders",
    specialTrait: "Dawn charge scatters pikemen and bolsters morale",
    isHero: true,
    heroSkillId: "dawn-flash",
    traits: ["fire-bane"],
    speedScale: 1.14,
    attackScale: 1.12,
  },
  "boromir-gondor": {
    factionLabel: "Gondor · Fellowship",
    visual: "hero-champion",
    portraitSrc: boromirGondorImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Boromir sounding the Horn of Gondor with broadsword drawn by the Anduin",
    wargear: "Gondorian Broadsword · Shield · Great Horn",
    specialTrait: "Heavy melee champion; cleaves raiding infantry",
    isHero: true,
    heroSkillId: "horn-taunt",
    traits: ["cleave"],
    attackScale: 1.1,
  },
  "aragorn-strider": {
    factionLabel: "Dúnedain · Fellowship",
    visual: "hero-ranger",
    portraitSrc: aragornImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Aragorn in weathered ranger cloak gripping his sword hilt before misty peaks",
    wargear: "Broken Blade & Firebrands · Ranger Cloak · Mail",
    specialTrait: "Swift hero striker guarding the watch-circle",
    isHero: true,
    heroSkillId: "firebrand-sweep",
    traits: ["fire-bane"],
    attackScale: 1.1,
  },
  "aragorn-gimli": {
    factionLabel: "Fellowship",
    visual: "hero-ranger",
    portraitSrc: aragornGimliImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Aragorn and Gimli fighting side by side in the autumn woods of Amon Hen",
    wargear: "Andúril · Bearded Dwarven Broad-Axe · Mail",
    specialTrait: "Unbreakable blade-and-axe duo holding the vanguard",
    isHero: true,
    heroSkillId: "anduril-cleave",
    traits: ["cleave"],
    attackScale: 1.12,
  },
  "aragorn-king": {
    factionLabel: "Gondor · King Elessar",
    visual: "hero-champion",
    portraitSrc: aragornImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Aragorn bearing the Star of Elendil and Andúril Flame of the West",
    wargear: "Andúril · Banner of the White Tree · Elven Mail",
    specialTrait: "High King rallying Gondor and commanding the Dead",
    isHero: true,
    heroSkillId: "kings-standard",
    traits: ["cleave", "fire-bane"],
    attackScale: 1.16,
  },
  "legolas-greenleaf": {
    factionLabel: "Woodland Elves",
    visual: "elf-archer",
    portraitSrc: legolasImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Legolas Greenleaf in forest tunic with golden-fletched bow amid sunlit trees",
    wargear: "Elven Longbow · Twin Long-Knives · Quiver",
    specialTrait: "Rapid Elven archery piercing armored foes",
    isHero: true,
    heroSkillId: "piercing-line",
    traits: ["armor-pierce"],
    rangeScale: 1.12,
    cooldownScale: 0.86,
  },
  "woodland-elves": {
    factionLabel: "Elves",
    visual: "elf-archer",
    portraitSrc: woodlandElvesImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Elven archers in emerald-and-gold mail loosing arrows under golden boughs",
    wargear: "Elven Longbow · Leaf-Filigree Mail · Elven Blade",
    specialTrait: "Superior precision against Trolls and Uruk shock",
    traits: ["armor-pierce"],
    rangeScale: 1.06,
  },
  "dwarf-vanguard": {
    factionLabel: "Durin's Folk",
    visual: "dwarf-infantry",
    portraitSrc: dwarfVanguardImg,
    portraitAlt:
      "Ink-and-watercolor portrait of bearded Dwarven warriors with bronze-trimmed helms, shields, and war-axes",
    wargear: "Bearded Battle-Axe · Iron-Banded Shield · Scale Mail",
    specialTrait: "Stout shield-bearers resistant to flank charges",
    speedScale: 0.92,
    attackScale: 1.08,
  },
  "dain-iron-hills": {
    factionLabel: "Dwarves · Iron Hills",
    visual: "dwarf-infantry",
    portraitSrc: dainIronfootImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Dáin Ironfoot's armored Dwarven host advancing through Dimrill Dale",
    wargear: "Red-Iron Mattock · Iron Hills Shield · Steel Hauberk",
    specialTrait: "Fresh southern relief regiment turning the tide",
    isHero: true,
    heroSkillId: "mattock-slam",
    traits: ["cleave", "siege-breaker"],
    attackScale: 1.15,
  },
  "longbeard-axes": {
    factionLabel: "Dwarves · Khazad-dûm",
    visual: "dwarf-heavy",
    portraitSrc: longbeardAxesImg,
    portraitAlt:
      "Ink-and-watercolor portrait of heavy Longbeard Dwarven veterans in engraved plate wielding great two-handed axes",
    wargear: "Two-Handed Runic Great-Axe · Engraved Dwarven Plate",
    specialTrait: "Heavy armor-breakers; crush Orc & Goblin lines",
    traits: ["siege-breaker"],
  },
  "thorin-oakenshield": {
    factionLabel: "Dwarves · Erebor",
    visual: "hero-champion",
    portraitSrc: thorinOakenshieldImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Thorin Oakenshield clutching an oak-branch shield and gleaming Elven sword",
    wargear: "Oak-Bough Shield · Elven Blade · Royal Dwarven Mail",
    specialTrait: "Heroic sally vanguard breaking Azog's garrison",
    isHero: true,
    heroSkillId: "oakenshield-bulwark",
    traits: ["cleave"],
    attackScale: 1.12,
  },
  "thorin-sally": {
    factionLabel: "Dwarves · Erebor",
    visual: "dwarf-cavalry",
    portraitSrc: thorinOakenshieldImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Thorin Oakenshield charging out from Erebor in royal blue battle-coat",
    wargear: "Orcrist · Royal Mail · Iron-Barded Mountain Steed",
    specialTrait: "Thunderous gatehouse sally scattering Goblin archers",
    isHero: true,
    heroSkillId: "orcrist-charge",
    traits: ["cleave"],
    attackScale: 1.14,
  },
  "beorn-bear": {
    factionLabel: "Carrock · Skin-Changer",
    visual: "beorn",
    portraitSrc: beornImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Beorn, giant skin-changer and bear-lord of the Vales of Anduin",
    wargear: "Colossal Claws · Great Bear Hide · Untamed Wrath",
    specialTrait: "Colossal bear-form titan smashing Goblin bodyguards",
    isHero: true,
    heroSkillId: "bear-maul",
    traits: ["cleave", "trample"],
    attackScale: 1.32,
    speedScale: 1.08,
  },
  "frodo-sam-escort": {
    factionLabel: "Fellowship · Ring-Bearer",
    visual: "escort-hobbits",
    portraitSrc: frodoImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Frodo Baggins holding Sting and the Elven cloak beside Samwise",
    wargear: "Sting · Mithril Coat · Elven Cloak of Lórien",
    specialTrait:
      "Escort Ring-bearers safely to the Elven boats on Nen Hithoel",
    traits: ["escort", "fire-bane"],
    speedScale: 0.56,
    attackScale: 0.55,
  },
  "escort-hobbits": {
    factionLabel: "Fellowship · Shire",
    visual: "escort-hobbits",
    portraitSrc: hobbitWatchImg,
    portraitAlt:
      "Ink-and-watercolor portrait of the four Hobbits crossing the stone bridge of Moria toward Dimrill Dale",
    wargear: "Barrow-Blades · Elven Cloaks · Travel Packs",
    specialTrait:
      "Must cross the Bridge of Khazad-dûm so Gandalf can shatter the arch",
    traits: ["escort", "fire-bane"],
    speedScale: 0.78,
    attackScale: 0.55,
  },
  "oathbreakers-host": {
    factionLabel: "Dunharrow · Dead Men",
    visual: "oathbreakers",
    portraitSrc: pathsOfTheDeadImg,
    portraitAlt:
      "Ink-and-watercolor painting of the pale emerald Oathbreakers sweeping from the Paths of the Dead",
    wargear: "Ancient Spectral Blades · Pale Banners · Uncanny Dread",
    specialTrait: "Luminous ghost-host resisting harm and terrifying Mordor",
    traits: ["spectral", "dread-aura", "cleave"],
    speedScale: 1.15,
    attackScale: 1.16,
  },
  "men-of-dale": {
    factionLabel: "Dale",
    visual: "dale-infantry",
    portraitSrc: menOfDaleImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Men of Dale in fur-lined steel helms holding spears and round shields",
    wargear: "Northern Spear · Painted Round Shield · Fur-Lined Mail",
    specialTrait: "Steadfast spearmen guarding against Warg packs",
    traits: ["anti-cavalry"],
  },
  "hobbit-watch": {
    factionLabel: "The Shire",
    visual: "hobbit-watch",
    portraitSrc: hobbitWatchImg,
    portraitAlt:
      "Ink-and-watercolor portrait of four brave Hobbits holding Barrow-blades inside the night ruins of Weathertop",
    wargear: "Westernesse Barrow-Blades · Travel Cloaks",
    specialTrait: "Nimble defenders standing firm around the Fellowship",
    traits: ["fire-bane"],
  },
  "firebrand-torches": {
    factionLabel: "Weathertop Watch",
    visual: "firebrand",
    portraitSrc: firebrandTorchesImg,
    portraitAlt:
      "Ink-and-watercolor portrait of defenders raising blazing pine firebrands into midnight fog on Amon Sûl",
    wargear: "Blazing Pine Brands · Sling-Stones · Wool Cloaks",
    specialTrait: "Firelight drives back Ringwraiths & Witch-king",
    traits: ["fire-bane"],
  },
  "great-eagles": {
    factionLabel: "Misty Mountains",
    visual: "eagle",
    portraitSrc: greatEaglesImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Gwaihir and Great Eagles diving out of storm clouds with talons spread",
    wargear: "Great Wings · Iron-Hard Talons · Golden Plumage",
    specialTrait: "Airborne stoop strikes behind enemy lines",
    traits: ["flying"],
    speedScale: 1.18,
    attackScale: 1.08,
  },
  "treebeard-ents": {
    factionLabel: "Fangorn",
    visual: "ent",
    portraitSrc: treebeardImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Treebeard, eldest of the Ents, striding from misty Fangorn Forest",
    wargear: "Iron-Hard Heartwood · Crushing Root-Fists",
    specialTrait: "Siege titans shattering stone gates & Orc ranks",
    isHero: true,
    heroSkillId: "root-quake",
    traits: ["cleave", "siege-breaker"],
    attackScale: 1.14,
  },
  "ent-flood": {
    factionLabel: "Fangorn",
    visual: "ent",
    portraitSrc: treebeardEntsImg,
    portraitAlt:
      "Ink-and-watercolor portrait of awakened Ents advancing with the floodwaters of the River Isen",
    wargear: "Moss-Armored Limbs · Flood-Breaker Might",
    specialTrait: "Reinforces the Ring assault from the northern dam",
    traits: ["cleave", "siege-breaker"],
  },
  "ent-stone-hurlers": {
    factionLabel: "Fangorn",
    visual: "ent-hurler",
    portraitSrc: entStoneHurlersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of massive rock-barked Ents hoisting shattered masonry boulders beside white floodwater",
    wargear: "Shattered Orthanc Boulders · Craggy Bark",
    specialTrait: "Long-range siege stones break walls and fortifications",
    traits: ["siege-breaker"],
    rangeScale: 1.1,
    attackScale: 1.12,
  },
  "huorn-grove": {
    factionLabel: "Fangorn",
    visual: "huorn",
    portraitSrc: huornGroveImg,
    portraitAlt:
      "Ink-and-watercolor portrait of shadowy ancient Huorn trees creeping forward through mountain mist",
    wargear: "Twisted Roots · Shadowed Canopies · Grasp of Wood",
    specialTrait: "Resilient living thicket trapping Wargs & Orcs",
    traits: ["anti-cavalry"],
  },
  "rohan-rangers-rally": {
    factionLabel: "Free Peoples",
    visual: "rohan-cavalry",
    portraitSrc: rohanRangersRallyImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Rangers and outriders galloping swiftly through autumn woods beside river cliffs",
    wargear: "Swift Coursers · Ranger Blades · Hunting Spears",
    specialTrait: "High-speed flank relief hunting Uruk trackers",
    speedScale: 1.12,
  },
  "mordor-orcs": {
    factionLabel: "Mordor",
    visual: "orc-infantry",
    portraitSrc: mordorOrcsImg,
    portraitAlt:
      "Ink-and-watercolor portrait of snarling Mordor Orcs with jagged iron helms, spiked shields, and curved scimitars",
    wargear: "Notched Scimitar · Spiked Iron Shield · Black Hide",
    specialTrait: "Relentless orc hordes overwhelming isolated companies",
  },
  "goblin-horde": {
    factionLabel: "Mount Gundabad",
    visual: "goblin-infantry",
    portraitSrc: goblinHordeImg,
    portraitAlt:
      "Ink-and-watercolor portrait of crouching Misty Mountain Goblins with pale eyes and hooked iron blades",
    wargear: "Hooked Scimitar · Scrap Iron Helm · Buckler",
    specialTrait: "Low-slung tunnel raiders swarming rocky spurs",
    speedScale: 1.08,
  },
  "orc-archers": {
    factionLabel: "Shadow",
    visual: "orc-archer",
    portraitSrc: orcArchersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of crouching Orc Archers drawing jagged horn bows with barbed black arrows",
    wargear: "Horn Bow · Barbed Black Arrows · Jagged Knife",
    specialTrait: "Dangerous in numbers; vulnerable to cavalry charges",
  },
  "uruk-pikemen": {
    factionLabel: "Isengard",
    visual: "uruk-pike",
    portraitSrc: urukPikemenImg,
    portraitAlt:
      "Ink-and-watercolor portrait of armored Isengard Uruk-hai Pikemen bearing the White Hand emblem and long pikes",
    wargear: "Long Iron Pike · White-Hand Steel Plate · Shield",
    specialTrait: "Heavy disciplined phalanx punishing careless cavalry",
    traits: ["anti-cavalry"],
  },
  "uruk-crossbows": {
    factionLabel: "Isengard",
    visual: "uruk-crossbow",
    portraitSrc: urukCrossbowsImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Isengard Uruk-hai Crossbowmen aiming heavy siege crossbows through storm rain",
    wargear: "Heavy Steel Crossbow · Crested Iron Helm · Mail",
    specialTrait: "High-impact bolts threaten Ents, Trolls & walls",
    traits: ["armor-pierce"],
    attackScale: 1.1,
  },
  "uruk-berserkers": {
    factionLabel: "Isengard",
    visual: "uruk-berserker",
    portraitSrc: urukBerserkersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of war-painted Uruk-hai Berserkers roaring with heavy iron cleavers",
    wargear: "Great Iron Cleaver · War-Paint · Broad Shield",
    specialTrait: "Shock wall-breachers; focus archers upon them",
    traits: ["cleave", "siege-breaker"],
    attackScale: 1.12,
  },
  "lurtz-champions": {
    factionLabel: "Isengard · Command",
    visual: "uruk-berserker",
    portraitSrc: urukBerserkersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Lurtz and Uruk-hai champions charging through the woods of Amon Hen",
    wargear: "Uruk Cleaver · Black Bow · White-Hand Shield",
    specialTrait: "Ruthless Uruk warleader hunting Fellowship heroes",
    isHero: true,
    heroSkillId: "lurtz-snipe",
    traits: ["cleave"],
    attackScale: 1.12,
  },
  "uruk-captain": {
    factionLabel: "Isengard · Assault",
    visual: "uruk-berserker",
    portraitSrc: urukBerserkersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of an armored Uruk-hai siege captain leading the Deeping Wall storm",
    wargear: "Broad Siege Cleaver · Crested Steel Plate",
    specialTrait: "Lead assault commander breaching Hornburg battlements",
    isHero: true,
    heroSkillId: "uruk-rampage",
    traits: ["cleave", "siege-breaker"],
    attackScale: 1.12,
  },
  "azog-warlord": {
    factionLabel: "Moria · Pale Orc",
    visual: "uruk-berserker",
    portraitSrc: azogImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Azog the Pale Orc armored in jagged Moria iron before the East Gate",
    wargear: "Moria Iron Cleaver · Blackened Bone Plate",
    specialTrait:
      "Supreme chieftain of Khazad-dûm; if Azog falls, the garrison breaks",
    isHero: true,
    heroSkillId: "azog-cleave",
    traits: ["cleave", "dread-aura", "siege-breaker"],
    attackScale: 1.2,
  },
  "bolg-bodyguard": {
    factionLabel: "Gundabad · Command",
    visual: "uruk-berserker",
    portraitSrc: bolgImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Bolg's massive armored Goblin bodyguard advancing beneath Ravenhill",
    wargear: "Iron-Spiked Mace · Gundabad Plate · Great Shield",
    specialTrait: "Brutal shock guard pressing the center line",
    isHero: true,
    heroSkillId: "bolg-breaker",
    traits: ["cleave", "siege-breaker"],
    attackScale: 1.12,
  },
  "siege-ladder": {
    factionLabel: "Isengard · Siege Works",
    visual: "siege-ladder",
    portraitSrc: urukPikemenImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Isengard Uruk-hai hoisting iron-hooked assault ladders toward stone walls",
    wargear: "Iron-Hooked Assault Ladder · Uruk Climbing Party",
    specialTrait: "Scales the Deeping Wall to open a rampart climb breach",
    traits: ["ladder", "siege-breaker"],
    speedScale: 0.92,
  },
  "mumakil-oliphaunt": {
    factionLabel: "Harad · War-Beast",
    visual: "mumakil",
    portraitSrc: haradrimBowmenImg,
    portraitAlt:
      "Ink-and-watercolor painting of a towering Haradrim War-Mûmakil with crimson battle-tower and archers",
    wargear: "Brass-Bound Tusks · War-Howdah · Harad Archers",
    specialTrait: "Colossal war-beast that tramples infantry; focus archers!",
    traits: ["trample", "siege-breaker", "cleave"],
    speedScale: 0.72,
    attackScale: 1.28,
  },
  "witch-king-fellbeast": {
    factionLabel: "Angmar · Winged Shadow",
    visual: "fell-beast",
    portraitSrc: witchKingNineImg,
    portraitAlt:
      "Ink-and-watercolor painting of the Witch-king soaring atop a leathery winged Fell Beast",
    wargear: "Winged Fell Beast · Iron Crown · Morgul Flail",
    specialTrait: "Flying dread terror soaring over walls and smashing cavalry",
    isHero: true,
    heroSkillId: "angmar-swoop",
    traits: ["flying", "dread-aura", "cleave"],
    speedScale: 1.12,
    attackScale: 1.22,
  },
  "fell-beast-pack": {
    factionLabel: "Morgul · Winged Nine",
    visual: "fell-beast",
    portraitSrc: witchKingNineImg,
    portraitAlt:
      "Ink-and-watercolor painting of Ringwraiths diving out of volcanic clouds atop Fell Beasts",
    wargear: "Winged Steeds of Shadow · Pale Blades",
    specialTrait: "Flying Nazgûl clashing with Great Eagles above the Morannon",
    traits: ["flying", "dread-aura"],
    speedScale: 1.15,
    attackScale: 1.1,
  },
  "gothmog-captain": {
    factionLabel: "Minas Morgul · Command",
    visual: "uruk-berserker",
    portraitSrc: ologHaiTrollImg,
    portraitAlt:
      "Ink-and-watercolor portrait of a scarred Morgul siege captain driving Orc raiders across Osgiliath",
    wargear: "Morgul Great-Mace · Spiked Iron Shield",
    specialTrait: "Drives river assaults across Osgiliath's ruined piers",
    isHero: true,
    heroSkillId: "morgul-smash",
    traits: ["cleave", "siege-breaker"],
    attackScale: 1.14,
  },
  "warg-riders": {
    factionLabel: "Shadow Packs",
    visual: "warg-rider",
    portraitSrc: wargRidersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of fierce grey Warg wolves ridden by grinning Orc raiders across rocky slopes",
    wargear: "Feral Warg Pack · Orc Scimitar · Hide Buckler",
    specialTrait: "Fast flanking beasts; intercept with spearmen",
    speedScale: 1.08,
  },
  "olog-hai-troll": {
    factionLabel: "Shadow Vanguard",
    visual: "troll",
    portraitSrc: ologHaiTrollImg,
    portraitAlt:
      "Ink-and-watercolor portrait of a colossal armored Olog-hai Siege Troll swinging a huge war-hammer",
    wargear: "Colossal War-Hammer · Blackened Spiked Plate",
    specialTrait: "Shatters shield-walls & gates; bring down with archers",
    traits: ["cleave", "siege-breaker"],
  },
  "haradrim-bowmen": {
    factionLabel: "Harad",
    visual: "haradrim-archer",
    portraitSrc: haradrimBowmenImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Haradrim archers in crimson robes and brass scales drawing horn bows",
    wargear: "Double-Curved Horn Bow · Brass Scale · Crimson Robes",
    specialTrait: "Deadly volley support; scatter with cavalry charges",
    traits: ["armor-pierce"],
  },
  "easterling-bowmen": {
    factionLabel: "Rhûn",
    visual: "easterling-archer",
    portraitSrc: easterlingBowmenImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Easterling archers in flared gilded bronze helms and crimson cloaks drawing recurve bows",
    wargear: "Lacquered Recurve Bow · Flared Bronze Helm · Scale Mail",
    specialTrait: "Disciplined archers holding the outer flanks",
  },
  "dunland-guard": {
    factionLabel: "Dunland",
    visual: "dunland-infantry",
    portraitSrc: dunlandGuardImg,
    portraitAlt:
      "Ink-and-watercolor portrait of wild Dunlending hillmen warriors in wolf-pelts raising broad iron axes",
    wargear: "Broad Hill-Axe · Wolf-Pelt Cloak · Studded Shield",
    specialTrait: "Fierce hillmen axemen striking swiftly from wild borders",
    attackScale: 1.08,
  },
  "nazgul-foot": {
    factionLabel: "Morgul · Ringwraiths",
    visual: "nazgul-foot",
    portraitSrc: nazgulRidersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of hooded Ringwraiths in tattered midnight robes advancing through fog",
    wargear: "Morgul Blade · Tattered Midnight Cloak · Iron Gauntlets",
    specialTrait: "Relentless wraiths closing around the watch-ring",
    traits: ["dread-aura"],
  },
  "nazgul-mounted": {
    factionLabel: "Morgul · Ringwraiths",
    visual: "nazgul-mounted",
    portraitSrc: nazgulRidersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of mounted Black Riders closing out of the night darkness",
    wargear: "Pale Longsword · Black Steed · Unseen Dread",
    specialTrait: "Rapid nocturnal flankers converging from north & south",
    traits: ["dread-aura"],
  },
  "witch-king": {
    factionLabel: "Angmar · Lord of Nazgûl",
    visual: "witch-king",
    portraitSrc: witchKingImg,
    portraitAlt:
      "Ink-and-watercolor portrait of the Witch-king of Angmar in towering jagged iron crown raising a chained flail",
    wargear: "Iron Crown of Angmar · Chained Black Flail · Morgul Knife",
    specialTrait: "Dread captain of the Nine; strike with Firebrands",
    isHero: true,
    heroSkillId: "morgul-lunge",
    traits: ["dread-aura", "cleave"],
    attackScale: 1.14,
  },
  "durins-bane": {
    factionLabel: "Khazad-dûm · Valarauko",
    visual: "balrog",
    portraitSrc: durinsBaneImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Durin's Bane, a towering horned Balrog wreathed in smoke and fire wielding a blazing blade and flame whip",
    wargear: "Blade of White Fire · Many-Thonged Whip · Wings of Shadow",
    specialTrait: "Demon of shadow and flame breaking frontline defenders",
    isHero: true,
    heroSkillId: "balrog-whip",
    traits: ["cleave", "dread-aura", "siege-breaker"],
    attackScale: 1.24,
    speedScale: 0.92,
  },
  "grond-ram": {
    factionLabel: "Mordor · Siege Engine",
    visual: "grond",
    portraitSrc: ologHaiTrollImg,
    portraitAlt:
      "Ink-and-watercolor portrait of the massive wolf-headed siege ram Grond driven forward by Mordor trolls",
    wargear: "Wolf-Headed Black Iron Ram · Siege Chains",
    specialTrait: "Resists arrow volleys (-55%); shatters gates on impact",
    traits: ["siege-engine", "siege-breaker"],
    speedScale: 0.52,
    attackScale: 1.55,
  },
  "uruk-sapper": {
    factionLabel: "Isengard · Demolition",
    visual: "sapper",
    portraitSrc: urukBerserkersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of an Isengard sapper sprinting through storm rain bearing blazing Orthanc fire",
    wargear: "Orthanc Blasting-Fire · Torch · Iron Buckler",
    specialTrait: "Sprints toward the Deeping Culvert to breach the wall",
    traits: ["sapper", "siege-breaker"],
    speedScale: 1.38,
  },
  "morgul-raft": {
    factionLabel: "Morgul · River Assault",
    visual: "raft",
    portraitSrc: mordorOrcsImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Mordor Orcs rowing dark river rafts across the River Anduin",
    wargear: "Black Timber Skiff · Oars · Grappling Hooks",
    specialTrait: "Crosses deep Anduin waters to land Orc squads ashore",
    traits: ["raft"],
    speedScale: 0.88,
  },
  "aragorn-helms-deep": {
    factionLabel: "Dúnedain · Hornburg",
    visual: "hero-champion",
    portraitSrc: aragornImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Aragorn defending the storm-swept Deeping Wall of Helm's Deep",
    wargear: "Andúril · Rohirric Mail · Parapet Shield",
    specialTrait:
      "Vaults from the Deeping Wall to smash ladders and berserkers",
    isHero: true,
    heroSkillId: "hornburg-sally",
    traits: ["cleave", "anti-cavalry"],
    attackScale: 1.12,
  },
  "aragorn-morannon": {
    factionLabel: "Captains of the West",
    visual: "hero-champion",
    portraitSrc: aragornImg,
    portraitAlt:
      "Ink-and-watercolor portrait of King Elessar leading the final muster before the Black Gate",
    wargear: "Andúril · Winged Crown · Starred Surcoat",
    specialTrait: "Leads the final desperate charge to hold the Eye's gaze",
    isHero: true,
    heroSkillId: "for-frodo",
    traits: ["cleave", "fire-bane"],
    attackScale: 1.16,
  },
  "gandalf-morannon": {
    factionLabel: "West · White Rider",
    visual: "gandalf-foot",
    portraitSrc: gandalfImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Gandalf the White standing before the Slag-hills of the Morannon",
    wargear: "White Staff · Glamdring · Ring Narya",
    specialTrait: "Dispels Mordor dread and shields the twin Slag-hills",
    isHero: true,
    heroSkillId: "white-radiance",
    traits: ["fire-bane", "cleave"],
    attackScale: 1.15,
  },
  "orthanc-captain": {
    factionLabel: "Isengard · Orthanc",
    visual: "uruk-berserker",
    portraitSrc: sarumanImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Saruman gazing from Orthanc above smoking furnace vents",
    wargear: "Orthanc Fire-Vents · Iron-Bound Guard",
    specialTrait: "Triggers blasting-fire vents beneath advancing Ents",
    isHero: true,
    heroSkillId: "orthanc-vent",
    traits: ["cleave", "fire-bane"],
    attackScale: 1.12,
  },
  "mouth-of-sauron": {
    factionLabel: "Black Gate · Herald",
    visual: "witch-king",
    portraitSrc: witchKingNineImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Sauron's black-armored Herald riding forth from the Morannon",
    wargear: "Spiked Black Helm · Shadow Steed · Mordor Banner",
    specialTrait: "Projects Lidless Terror from the Teeth of Mordor",
    isHero: true,
    heroSkillId: "lidless-terror",
    traits: ["dread-aura", "cleave"],
    attackScale: 1.15,
  },
};

export function getBattleUnitProfile(id: string): BattleUnitProfile {
  return (
    (Object.hasOwn(BATTLE_UNIT_PROFILES, id)
      ? BATTLE_UNIT_PROFILES[id]
      : undefined) ?? BATTLE_UNIT_PROFILES["gondor-guard"]!
  );
}
