import aragornImg from "../assets/illustrations/characters/aragorn.jpg";
import bolgImg from "../assets/illustrations/characters/bolg.jpg";
import dainIronfootImg from "../assets/illustrations/characters/dain-ironfoot.jpg";
import durinsBaneImg from "../assets/illustrations/characters/durins-bane.jpg";
import eomerImg from "../assets/illustrations/characters/eomer.jpg";
import gandalfImg from "../assets/illustrations/characters/gandalf.jpg";
import legolasImg from "../assets/illustrations/characters/legolas.jpg";
import sauronImg from "../assets/illustrations/characters/sauron.jpg";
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
import gilGaladHostImg from "../assets/illustrations/units/gil-galad-host.jpg";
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
import ologHaiTrollImg from "../assets/illustrations/units/olog-hai-troll.jpg";
import orcArchersImg from "../assets/illustrations/units/orc-archers.jpg";
import rohanRangersRallyImg from "../assets/illustrations/units/rohan-rangers-rally.jpg";
import rohanWallGuardImg from "../assets/illustrations/units/rohan-wall-guard.jpg";
import rohirrimRidersImg from "../assets/illustrations/units/rohirrim-riders.jpg";
import thorinOakenshieldImg from "../assets/illustrations/units/thorin-oakenshield.jpg";
import treebeardEntsImg from "../assets/illustrations/units/treebeard-ents.jpg";
import urukBerserkersImg from "../assets/illustrations/units/uruk-berserkers.jpg";
import urukCrossbowsImg from "../assets/illustrations/units/uruk-crossbows.jpg";
import urukPikemenImg from "../assets/illustrations/units/uruk-pikemen.jpg";
import wargRidersImg from "../assets/illustrations/units/warg-riders.jpg";
import witchKingImg from "../assets/illustrations/units/witch-king.jpg";
import woodlandElvesImg from "../assets/illustrations/units/woodland-elves.jpg";
import type { BattleUnitProfile, BattleUnitVisualKind } from "./types.ts";

export const MOUNTED_VISUALS: ReadonlySet<BattleUnitVisualKind> = new Set([
  "rohan-cavalry",
  "gandalf-mounted",
  "dwarf-cavalry",
  "nazgul-mounted",
  "warg-rider",
]);

export const BATTLE_UNIT_PROFILES: Record<string, BattleUnitProfile> = {
  "ciryatur-mariners": {
    factionLabel: "Númenor · Ciryatur's Fleet",
    visual: "hero-champion",
    portraitSrc: elendilHostImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Admiral Ciryatur leading Númenórean sea-guard in winged sea-helms beneath starry banners",
    wargear: "Swan-Hilted Sword · Silver Sea-Helm · Starred Scale",
    specialTrait: "Royal landing vanguard shattering Sauron's flanks",
    isHero: true,
  },
  "numenor-infantry": {
    factionLabel: "Númenor · Royal Armada",
    visual: "gondor-infantry",
    portraitSrc: gondorGuardImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Númenórean marine spearmen in winged silver helms holding sea-blue kite shields",
    wargear: "Winged Steel Helm · Long Spear · Sea-Shield",
    specialTrait: "Unbroken Westernesse phalanx holding the riverhead",
  },
  "numenor-steelbows": {
    factionLabel: "Númenor · Hollowbow Corps",
    visual: "gondor-archer",
    portraitSrc: citadelArchersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Númenórean bowmen drawing gleaming hollow steel bows beneath white-stone battlements",
    wargear: "Hollow Steel Bow · Silver Scale · Broad Quiver",
    specialTrait: "Long-range armor-piercing volleys terrorizing Orc hosts",
  },
  "gil-galad-host": {
    factionLabel: "Lindon & Imladris",
    visual: "elf-infantry",
    portraitSrc: gilGaladHostImg,
    portraitAlt:
      "Ink-and-watercolor portrait of High King Gil-galad's Noldor spearmen in crested helms beneath eagle banners",
    wargear: "Aiglos · Silver-Crested Helm · Eagle Kite Shield",
    specialTrait: "High Elven phalanx bracing against Mordor assaults",
    isHero: true,
  },
  "elendil-host": {
    factionLabel: "Arnor & Gondor",
    visual: "hero-champion",
    portraitSrc: elendilHostImg,
    portraitAlt:
      "Ink-and-watercolor portrait of High King Elendil raising Narsil before the White Tree banner and winged-helm Dúnedain",
    wargear: "Narsil · Winged Sea-Helm · Starred Mail",
    specialTrait: "High King's Dúnedain vanguard breaking dark lines",
    isHero: true,
  },
  "anarion-knights": {
    factionLabel: "Gondor & Imladris",
    visual: "rohan-cavalry",
    portraitSrc: elendilHostImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Second Age Dúnedain and Elven knights charging beneath the Seven Stars",
    wargear: "Númenórean Lance · White-Tree Shield · Warhorse",
    specialTrait: "Rapid flank relief sweeping Easterling & Haradrim bows",
    isHero: true,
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
  },
  "gondor-guard": {
    factionLabel: "Gondor",
    visual: "gondor-infantry",
    portraitSrc: gondorGuardImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Gondor Tower Guard soldiers in winged silver helms holding spears and kite shields",
    wargear: "Winged Steel Helm · Long Spear · Tower Shield",
    specialTrait: "Braces against cavalry & anchors Shield Wall",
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
    portraitSrc: faramirRangersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Faramir and Ithilien Rangers aiming bows from mossy ruined arches",
    wargear: "Ithilien Bow · Forest Cloak · Ranger Sword",
    specialTrait: "Long-range ambush fire from ruined stone",
    isHero: true,
  },
  "ithilien-rangers": {
    factionLabel: "Gondor · Ithilien",
    visual: "ranger-archer",
    portraitSrc: faramirRangersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of hooded Ithilien Rangers loosing feathered arrows from cover",
    wargear: "Ash Longbow · Moss-Green Mantle · Dirk",
    specialTrait: "Deadly volley fire against Trolls & heavy foes",
  },
  "theoden-riders": {
    factionLabel: "Rohan · Royal Guard",
    visual: "rohan-cavalry",
    portraitSrc: rohirrimRidersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of King Théoden leading charging Rohirrim knights across the Pelennor",
    wargear: "Herugrim · Royal Sun Shield · Snowmane",
    specialTrait: "Devastating flank charge shatters enemy bow lines",
    isHero: true,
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
  },
  "rohan-wall-guard": {
    factionLabel: "Rohan",
    visual: "rohan-infantry",
    portraitSrc: rohanWallGuardImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Rohirrim infantry holding sun shields and spears on rain-swept stone ramparts",
    wargear: "Broad Spear · Linden Sun Shield · Scale Hauberk",
    specialTrait: "Stalwart defenders on Hornburg & wall choke-points",
  },
  "rohan-bowmen": {
    factionLabel: "Rohan · Westfold",
    visual: "rohan-archer",
    portraitSrc: rohanWallGuardImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Rohirrim defenders holding the stone battlements of the Hornburg in driving rain",
    wargear: "Ash Longbow · Spangenhelm · Leather Bracers",
    specialTrait: "Rampart bowmen loosing rain-darkened volleys from the Hornburg",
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
  },
  "woodland-elves": {
    factionLabel: "Elves",
    visual: "elf-archer",
    portraitSrc: woodlandElvesImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Elven archers in emerald-and-gold mail loosing arrows under golden boughs",
    wargear: "Elven Longbow · Leaf-Filigree Mail · Elven Blade",
    specialTrait: "Superior precision against Trolls and Uruk shock",
  },
  "dwarf-vanguard": {
    factionLabel: "Durin's Folk",
    visual: "dwarf-infantry",
    portraitSrc: dwarfVanguardImg,
    portraitAlt:
      "Ink-and-watercolor portrait of bearded Dwarven warriors with bronze-trimmed helms, shields, and war-axes",
    wargear: "Bearded Battle-Axe · Iron-Banded Shield · Scale Mail",
    specialTrait: "Stout shield-bearers resistant to flank charges",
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
  },
  "longbeard-axes": {
    factionLabel: "Dwarves · Khazad-dûm",
    visual: "dwarf-heavy",
    portraitSrc: longbeardAxesImg,
    portraitAlt:
      "Ink-and-watercolor portrait of heavy Longbeard Dwarven veterans in engraved plate wielding great two-handed axes",
    wargear: "Two-Handed Runic Great-Axe · Engraved Dwarven Plate",
    specialTrait: "Heavy armor-breakers; crush Orc & Goblin lines",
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
  },
  "men-of-dale": {
    factionLabel: "Dale",
    visual: "dale-infantry",
    portraitSrc: menOfDaleImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Men of Dale in fur-lined steel helms holding spears and round shields",
    wargear: "Northern Spear · Painted Round Shield · Fur-Lined Mail",
    specialTrait: "Steadfast spearmen guarding against Warg packs",
  },
  "hobbit-watch": {
    factionLabel: "The Shire",
    visual: "hobbit-watch",
    portraitSrc: hobbitWatchImg,
    portraitAlt:
      "Ink-and-watercolor portrait of four brave Hobbits holding Barrow-blades inside the night ruins of Weathertop",
    wargear: "Westernesse Barrow-Blades · Travel Cloaks",
    specialTrait: "Nimble defenders standing firm around the Fellowship",
  },
  "firebrand-torches": {
    factionLabel: "Weathertop Watch",
    visual: "firebrand",
    portraitSrc: firebrandTorchesImg,
    portraitAlt:
      "Ink-and-watercolor portrait of defenders raising blazing pine firebrands into midnight fog on Amon Sûl",
    wargear: "Blazing Pine Brands · Sling-Stones · Wool Cloaks",
    specialTrait: "Firelight drives back Ringwraiths & Witch-king",
  },
  "great-eagles": {
    factionLabel: "Misty Mountains",
    visual: "eagle",
    portraitSrc: greatEaglesImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Gwaihir and Great Eagles diving out of storm clouds with talons spread",
    wargear: "Great Wings · Iron-Hard Talons · Golden Plumage",
    specialTrait: "Airborne stoop strikes behind enemy lines",
  },
  "treebeard-ents": {
    factionLabel: "Fangorn",
    visual: "ent",
    portraitSrc: treebeardEntsImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Treebeard and Fangorn Ents striding forward with mossy bark and amber eyes",
    wargear: "Iron-Hard Heartwood · Crushing Root-Fists",
    specialTrait: "Siege titans shattering stone gates & Orc ranks",
    isHero: true,
  },
  "ent-flood": {
    factionLabel: "Fangorn",
    visual: "ent",
    portraitSrc: treebeardEntsImg,
    portraitAlt:
      "Ink-and-watercolor portrait of awakened Ents advancing with the floodwaters of the River Isen",
    wargear: "Moss-Armored Limbs · Flood-Breaker Might",
    specialTrait: "Reinforces the Ring assault from the northern dam",
  },
  "ent-stone-hurlers": {
    factionLabel: "Fangorn",
    visual: "ent-hurler",
    portraitSrc: entStoneHurlersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of massive rock-barked Ents hoisting shattered masonry boulders beside white floodwater",
    wargear: "Shattered Orthanc Boulders · Craggy Bark",
    specialTrait: "Long-range siege stones break walls and fortifications",
  },
  "huorn-grove": {
    factionLabel: "Fangorn",
    visual: "huorn",
    portraitSrc: huornGroveImg,
    portraitAlt:
      "Ink-and-watercolor portrait of shadowy ancient Huorn trees creeping forward through mountain mist",
    wargear: "Twisted Roots · Shadowed Canopies · Grasp of Wood",
    specialTrait: "Resilient living thicket trapping Wargs & Orcs",
  },
  "rohan-rangers-rally": {
    factionLabel: "Free Peoples",
    visual: "rohan-cavalry",
    portraitSrc: rohanRangersRallyImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Rangers and outriders galloping swiftly through autumn woods beside river cliffs",
    wargear: "Swift Coursers · Ranger Blades · Hunting Spears",
    specialTrait: "High-speed flank relief hunting Uruk trackers",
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
  },
  "uruk-crossbows": {
    factionLabel: "Isengard",
    visual: "uruk-crossbow",
    portraitSrc: urukCrossbowsImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Isengard Uruk-hai Crossbowmen aiming heavy siege crossbows through storm rain",
    wargear: "Heavy Steel Crossbow · Crested Iron Helm · Mail",
    specialTrait: "High-impact bolts threaten Ents, Trolls & walls",
  },
  "uruk-berserkers": {
    factionLabel: "Isengard",
    visual: "uruk-berserker",
    portraitSrc: urukBerserkersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of war-painted Uruk-hai Berserkers roaring with heavy iron cleavers",
    wargear: "Great Iron Cleaver · War-Paint · Broad Shield",
    specialTrait: "Shock wall-breachers; focus archers upon them",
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
  },
  "warg-riders": {
    factionLabel: "Shadow Packs",
    visual: "warg-rider",
    portraitSrc: wargRidersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of fierce grey Warg wolves ridden by grinning Orc raiders across rocky slopes",
    wargear: "Feral Warg Pack · Orc Scimitar · Hide Buckler",
    specialTrait: "Fast flanking beasts; intercept with spearmen",
  },
  "olog-hai-troll": {
    factionLabel: "Shadow Vanguard",
    visual: "troll",
    portraitSrc: ologHaiTrollImg,
    portraitAlt:
      "Ink-and-watercolor portrait of a colossal armored Olog-hai Siege Troll swinging a huge war-hammer",
    wargear: "Colossal War-Hammer · Blackened Spiked Plate",
    specialTrait: "Shatters shield-walls & gates; bring down with archers",
  },
  "haradrim-bowmen": {
    factionLabel: "Harad",
    visual: "haradrim-archer",
    portraitSrc: haradrimBowmenImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Haradrim archers in crimson robes and brass scales drawing horn bows",
    wargear: "Double-Curved Horn Bow · Brass Scale · Crimson Robes",
    specialTrait: "Deadly volley support; scatter with cavalry charges",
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
  },
  "nazgul-foot": {
    factionLabel: "Morgul · Ringwraiths",
    visual: "nazgul-foot",
    portraitSrc: nazgulRidersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of hooded Ringwraiths in tattered midnight robes advancing through fog",
    wargear: "Morgul Blade · Tattered Midnight Cloak · Iron Gauntlets",
    specialTrait: "Relentless wraiths closing around the watch-ring",
  },
  "nazgul-mounted": {
    factionLabel: "Morgul · Ringwraiths",
    visual: "nazgul-mounted",
    portraitSrc: nazgulRidersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of mounted Black Riders closing out of the night darkness",
    wargear: "Pale Longsword · Black Steed · Unseen Dread",
    specialTrait: "Rapid nocturnal flankers converging from north & south",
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
  },
};

export function getBattleUnitProfile(id: string): BattleUnitProfile {
  return (
    (Object.hasOwn(BATTLE_UNIT_PROFILES, id) ? BATTLE_UNIT_PROFILES[id] : undefined) ??
    BATTLE_UNIT_PROFILES["gondor-guard"]!
  );
}
