import aragornImg from "../assets/illustrations/characters/aragorn.jpg";
import legolasImg from "../assets/illustrations/characters/legolas.jpg";
import aragornGimliImg from "../assets/illustrations/units/aragorn-gimli.jpg";
import boromirGondorImg from "../assets/illustrations/units/boromir-gondor.jpg";
import citadelArchersImg from "../assets/illustrations/units/citadel-archers.jpg";
import dunlandGuardImg from "../assets/illustrations/units/dunland-guard.jpg";
import dwarfVanguardImg from "../assets/illustrations/units/dwarf-vanguard.jpg";
import easterlingBowmenImg from "../assets/illustrations/units/easterling-bowmen.jpg";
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
import type { BattleUnitProfile } from "./types.ts";

export const BATTLE_UNIT_PROFILES: Record<string, BattleUnitProfile> = {
  "gondor-guard": {
    id: "gondor-guard",
    name: "Gondor Tower Guard",
    factionLabel: "Gondor",
    side: "free",
    archetype: "infantry",
    visual: "gondor-infantry",
    portraitSrc: gondorGuardImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Gondor Tower Guard soldiers in winged silver helms holding spears and kite shields",
    wargear: "Winged Steel Helm · Long Spear · Tower Shield",
    specialTrait: "Braces against cavalry & anchors Shield Wall",
  },
  "citadel-archers": {
    id: "citadel-archers",
    name: "Citadel Archers",
    factionLabel: "Gondor",
    side: "free",
    archetype: "archers",
    visual: "gondor-archer",
    portraitSrc: citadelArchersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Gondor Citadel Archers drawing longbows from white stone battlements",
    wargear: "Yew Longbow · Silver-Crested Mail · Short Blade",
    specialTrait: "Focused volleys shred Heavy Shock monsters",
  },
  "faramir-rangers": {
    id: "faramir-rangers",
    name: "Faramir's Rangers",
    factionLabel: "Gondor · Ithilien",
    side: "free",
    archetype: "archers",
    visual: "ranger-archer",
    portraitSrc: faramirRangersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Faramir and Ithilien Rangers aiming bows from mossy ruined arches",
    wargear: "Ithilien Bow · Forest Cloak · Ranger Sword",
    specialTrait: "Long-range ambush fire from ruined stone",
    isHero: true,
  },
  "ithilien-rangers": {
    id: "ithilien-rangers",
    name: "Ithilien Rangers",
    factionLabel: "Gondor · Ithilien",
    side: "free",
    archetype: "archers",
    visual: "ranger-archer",
    portraitSrc: faramirRangersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of hooded Ithilien Rangers loosing feathered arrows from cover",
    wargear: "Ash Longbow · Moss-Green Mantle · Dirk",
    specialTrait: "Deadly volley fire against Trolls & heavy foes",
  },
  "rohirrim-riders": {
    id: "rohirrim-riders",
    name: "Rohirrim Riders",
    factionLabel: "Rohan",
    side: "free",
    archetype: "cavalry",
    visual: "rohan-cavalry",
    portraitSrc: rohirrimRidersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Rohirrim cavalry charging across golden plains with sun shields and lances",
    wargear: "Ash Lance · Golden Sun Shield · Horse-Tail Helm",
    specialTrait: "Sustained gallop delivers +35% charge impact",
  },
  "theoden-riders": {
    id: "theoden-riders",
    name: "Éored of Théoden",
    factionLabel: "Rohan · Royal Guard",
    side: "free",
    archetype: "cavalry",
    visual: "rohan-cavalry",
    portraitSrc: rohirrimRidersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of King Théoden leading charging Rohirrim knights across the Pelennor",
    wargear: "Herugrim · Royal Sun Shield · Snowmane",
    specialTrait: "Devastating flank charge shatters enemy bow lines",
    isHero: true,
  },
  "eomer-riders": {
    id: "eomer-riders",
    name: "Riders of Éomer",
    factionLabel: "Rohan · Marshals",
    side: "free",
    archetype: "cavalry",
    visual: "rohan-cavalry",
    portraitSrc: rohirrimRidersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Éomer's Éored riding swiftly with raised spears and banners",
    wargear: "Gúthwinë · Ash Lance · Green-Gold Shield",
    specialTrait: "Swift shock cavalry built to break archer ranks",
    isHero: true,
  },
  "rohan-wall-guard": {
    id: "rohan-wall-guard",
    name: "Rohirrim Wall Guard",
    factionLabel: "Rohan",
    side: "free",
    archetype: "infantry",
    visual: "rohan-infantry",
    portraitSrc: rohanWallGuardImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Rohirrim infantry holding sun shields and spears on rain-swept stone ramparts",
    wargear: "Broad Spear · Linden Sun Shield · Scale Hauberk",
    specialTrait: "Stalwart defenders on Hornburg & wall choke-points",
  },
  "gandalf-shadowfax": {
    id: "gandalf-shadowfax",
    name: "Gandalf & Erkenbrand",
    factionLabel: "Rohan · White Rider",
    side: "free",
    archetype: "cavalry",
    visual: "gandalf-mounted",
    portraitSrc: gandalfShadowfaxImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Gandalf the White astride Shadowfax charging down the ridge at dawn",
    wargear: "White Staff · Glamdring · Shadowfax & Westfold Riders",
    specialTrait: "Dawn charge scatters pikemen and bolsters morale",
    isHero: true,
  },
  "boromir-gondor": {
    id: "boromir-gondor",
    name: "Boromir of Gondor",
    factionLabel: "Gondor · Fellowship",
    side: "free",
    archetype: "heavy",
    visual: "hero-champion",
    portraitSrc: boromirGondorImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Boromir sounding the Horn of Gondor with broadsword drawn by the Anduin",
    wargear: "Gondorian Broadsword · Shield · Great Horn",
    specialTrait: "Heavy melee champion; cleaves raiding infantry",
    isHero: true,
  },
  "aragorn-strider": {
    id: "aragorn-strider",
    name: "Aragorn (Strider)",
    factionLabel: "Dúnedain · Fellowship",
    side: "free",
    archetype: "cavalry",
    visual: "hero-ranger",
    portraitSrc: aragornImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Aragorn in weathered ranger cloak gripping his sword hilt before misty peaks",
    wargear: "Broken Blade & Firebrands · Ranger Cloak · Mail",
    specialTrait: "Swift hero striker guarding the watch-circle",
    isHero: true,
  },
  "aragorn-gimli": {
    id: "aragorn-gimli",
    name: "Aragorn & Gimli",
    factionLabel: "Fellowship",
    side: "free",
    archetype: "infantry",
    visual: "hero-ranger",
    portraitSrc: aragornGimliImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Aragorn and Gimli fighting side by side in the autumn woods of Amon Hen",
    wargear: "Andúril · Bearded Dwarven Broad-Axe · Mail",
    specialTrait: "Unbreakable frontline duo holding the landing",
    isHero: true,
  },
  "legolas-greenleaf": {
    id: "legolas-greenleaf",
    name: "Legolas Greenleaf",
    factionLabel: "Woodland Elves",
    side: "free",
    archetype: "archers",
    visual: "elf-archer",
    portraitSrc: legolasImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Legolas Greenleaf in forest tunic with golden-fletched bow amid sunlit trees",
    wargear: "Bow of Galadriel · Twin Long-Knives · Quiver",
    specialTrait: "Rapid Elven archery downs armored Uruk captains",
    isHero: true,
  },
  "woodland-elves": {
    id: "woodland-elves",
    name: "Woodland Elves",
    factionLabel: "Elves",
    side: "free",
    archetype: "archers",
    visual: "elf-archer",
    portraitSrc: woodlandElvesImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Elven archers in emerald-and-gold mail loosing arrows under golden boughs",
    wargear: "Galadhrim Longbow · Leaf-Filigree Mail · Elven Blade",
    specialTrait: "Superior precision against Trolls and Uruk shock",
  },
  "dwarf-vanguard": {
    id: "dwarf-vanguard",
    name: "Dwarven Vanguard",
    factionLabel: "Durin's Folk",
    side: "free",
    archetype: "infantry",
    visual: "dwarf-infantry",
    portraitSrc: dwarfVanguardImg,
    portraitAlt:
      "Ink-and-watercolor portrait of bearded Dwarven warriors with bronze-trimmed helms, shields, and war-axes",
    wargear: "Bearded Battle-Axe · Iron-Banded Shield · Scale Mail",
    specialTrait: "Stout shield-bearers resistant to flank charges",
  },
  "dain-iron-hills": {
    id: "dain-iron-hills",
    name: "Dáin's Iron Hills",
    factionLabel: "Dwarves · Iron Hills",
    side: "free",
    archetype: "infantry",
    visual: "dwarf-infantry",
    portraitSrc: dwarfVanguardImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Dáin Ironfoot's armored Dwarven host advancing through Dimrill Dale",
    wargear: "Red-Iron Mattock · Iron Hills Shield · Steel Hauberk",
    specialTrait: "Fresh southern relief regiment turning the tide",
    isHero: true,
  },
  "longbeard-axes": {
    id: "longbeard-axes",
    name: "Longbeard Axes",
    factionLabel: "Dwarves · Khazad-dûm",
    side: "free",
    archetype: "heavy",
    visual: "dwarf-heavy",
    portraitSrc: longbeardAxesImg,
    portraitAlt:
      "Ink-and-watercolor portrait of heavy Longbeard Dwarven veterans in engraved plate wielding great two-handed axes",
    wargear: "Two-Handed Runic Great-Axe · Engraved Dwarven Plate",
    specialTrait: "Heavy armor-breakers; crush Orc & Goblin lines",
  },
  "thorin-oakenshield": {
    id: "thorin-oakenshield",
    name: "Thorin's Banner",
    factionLabel: "Dwarves · Erebor",
    side: "free",
    archetype: "heavy",
    visual: "hero-champion",
    portraitSrc: thorinOakenshieldImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Thorin Oakenshield clutching an oak-branch shield and gleaming Elven sword",
    wargear: "Oak-Bough Shield · Elven Blade · Royal Dwarven Mail",
    specialTrait: "Heroic sally vanguard breaking Azog's garrison",
    isHero: true,
  },
  "thorin-sally": {
    id: "thorin-sally",
    name: "Thorin's Sally",
    factionLabel: "Dwarves · Erebor",
    side: "free",
    archetype: "cavalry",
    visual: "dwarf-cavalry",
    portraitSrc: thorinOakenshieldImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Thorin Oakenshield charging out from Erebor in royal blue battle-coat",
    wargear: "Orcrist · Royal Mail · Iron-Barded Mountain Steed",
    specialTrait: "Thunderous gatehouse sally scattering Goblin archers",
    isHero: true,
  },
  "men-of-dale": {
    id: "men-of-dale",
    name: "Men of Dale",
    factionLabel: "Dale",
    side: "free",
    archetype: "infantry",
    visual: "dale-infantry",
    portraitSrc: menOfDaleImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Men of Dale in fur-lined steel helms holding spears and round shields",
    wargear: "Northern Spear · Painted Round Shield · Fur-Lined Mail",
    specialTrait: "Steadfast spearmen guarding against Warg packs",
  },
  "hobbit-watch": {
    id: "hobbit-watch",
    name: "Hobbit Watch",
    factionLabel: "The Shire",
    side: "free",
    archetype: "infantry",
    visual: "hobbit-watch",
    portraitSrc: hobbitWatchImg,
    portraitAlt:
      "Ink-and-watercolor portrait of four brave Hobbits holding Barrow-blades inside the night ruins of Weathertop",
    wargear: "Westernesse Barrow-Blades · Travel Cloaks",
    specialTrait: "Nimble defenders holding the center stone ring",
  },
  "firebrand-torches": {
    id: "firebrand-torches",
    name: "Firebrand Torches",
    factionLabel: "Weathertop Watch",
    side: "free",
    archetype: "archers",
    visual: "firebrand",
    portraitSrc: firebrandTorchesImg,
    portraitAlt:
      "Ink-and-watercolor portrait of defenders raising blazing pine firebrands into midnight fog on Amon Sûl",
    wargear: "Blazing Pine Brands · Sling-Stones · Wool Cloaks",
    specialTrait: "Firelight drives back Ringwraiths & Witch-king",
  },
  "great-eagles": {
    id: "great-eagles",
    name: "Great Eagles",
    factionLabel: "Misty Mountains",
    side: "free",
    archetype: "cavalry",
    visual: "eagle",
    portraitSrc: greatEaglesImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Gwaihir and Great Eagles diving out of storm clouds with talons spread",
    wargear: "Great Wings · Iron-Hard Talons · Golden Plumage",
    specialTrait: "Airborne stoop strikes behind enemy lines",
  },
  "treebeard-ents": {
    id: "treebeard-ents",
    name: "Treebeard & Quickbeam",
    factionLabel: "Fangorn",
    side: "free",
    archetype: "heavy",
    visual: "ent",
    portraitSrc: treebeardEntsImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Treebeard and Fangorn Ents striding forward with mossy bark and amber eyes",
    wargear: "Iron-Hard Heartwood · Crushing Root-Fists",
    specialTrait: "Siege titans shattering stone gates & Orc ranks",
    isHero: true,
  },
  "ent-flood": {
    id: "ent-flood",
    name: "River Isen Surge",
    factionLabel: "Fangorn",
    side: "free",
    archetype: "heavy",
    visual: "ent",
    portraitSrc: treebeardEntsImg,
    portraitAlt:
      "Ink-and-watercolor portrait of awakened Ents advancing with the floodwaters of the River Isen",
    wargear: "Moss-Armored Limbs · Flood-Breaker Might",
    specialTrait: "Reinforces the Ring assault from the northern dam",
  },
  "ent-stone-hurlers": {
    id: "ent-stone-hurlers",
    name: "Stone-Hurlers",
    factionLabel: "Fangorn",
    side: "free",
    archetype: "archers",
    visual: "ent-hurler",
    portraitSrc: entStoneHurlersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of massive rock-barked Ents hoisting shattered masonry boulders beside white floodwater",
    wargear: "Shattered Orthanc Boulders · Craggy Bark",
    specialTrait: "Long-range siege stones break walls and fortifications",
  },
  "huorn-grove": {
    id: "huorn-grove",
    name: "Huorn Grove",
    factionLabel: "Fangorn",
    side: "free",
    archetype: "infantry",
    visual: "huorn",
    portraitSrc: huornGroveImg,
    portraitAlt:
      "Ink-and-watercolor portrait of shadowy ancient Huorn trees creeping forward through mountain mist",
    wargear: "Twisted Roots · Shadowed Canopies · Grasp of Wood",
    specialTrait: "Resilient living thicket trapping Wargs & Orcs",
  },
  "rohan-rangers-rally": {
    id: "rohan-rangers-rally",
    name: "Rangers & Outriders",
    factionLabel: "Free Peoples",
    side: "free",
    archetype: "cavalry",
    visual: "rohan-cavalry",
    portraitSrc: rohanRangersRallyImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Rangers and outriders galloping swiftly through autumn woods beside river cliffs",
    wargear: "Swift Coursers · Ranger Blades · Hunting Spears",
    specialTrait: "High-speed flank relief hunting Uruk trackers",
  },
  "mordor-orcs": {
    id: "mordor-orcs",
    name: "Morgul & Mordor Orcs",
    factionLabel: "Mordor",
    side: "shadow",
    archetype: "infantry",
    visual: "orc-infantry",
    portraitSrc: mordorOrcsImg,
    portraitAlt:
      "Ink-and-watercolor portrait of snarling Mordor Orcs with jagged iron helms, spiked shields, and curved scimitars",
    wargear: "Notched Scimitar · Spiked Iron Shield · Black Hide",
    specialTrait: "Swarms gates and overwhelms isolated companies",
  },
  "goblin-horde": {
    id: "goblin-horde",
    name: "Misty Mountain Goblins",
    factionLabel: "Mount Gundabad",
    side: "shadow",
    archetype: "infantry",
    visual: "goblin-infantry",
    portraitSrc: goblinHordeImg,
    portraitAlt:
      "Ink-and-watercolor portrait of crouching Misty Mountain Goblins with pale eyes and hooked iron blades",
    wargear: "Hooked Scimitar · Scrap Iron Helm · Buckler",
    specialTrait: "Low-slung tunnel raiders swarming rocky spurs",
  },
  "orc-archers": {
    id: "orc-archers",
    name: "Orc & Goblin Bowmen",
    factionLabel: "Shadow",
    side: "shadow",
    archetype: "archers",
    visual: "orc-archer",
    portraitSrc: orcArchersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of crouching Orc Archers drawing jagged horn bows with barbed black arrows",
    wargear: "Horn Bow · Barbed Black Arrows · Jagged Knife",
    specialTrait: "Dangerous in numbers; vulnerable to cavalry charges",
  },
  "uruk-pikemen": {
    id: "uruk-pikemen",
    name: "Uruk-hai Pikemen",
    factionLabel: "Isengard",
    side: "shadow",
    archetype: "infantry",
    visual: "uruk-pike",
    portraitSrc: urukPikemenImg,
    portraitAlt:
      "Ink-and-watercolor portrait of armored Isengard Uruk-hai Pikemen bearing the White Hand emblem and long pikes",
    wargear: "Long Iron Pike · White-Hand Steel Plate · Shield",
    specialTrait: "Heavy disciplined phalanx punishing careless cavalry",
  },
  "uruk-crossbows": {
    id: "uruk-crossbows",
    name: "Isengard Crossbows",
    factionLabel: "Isengard",
    side: "shadow",
    archetype: "archers",
    visual: "uruk-crossbow",
    portraitSrc: urukCrossbowsImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Isengard Uruk-hai Crossbowmen aiming heavy siege crossbows through storm rain",
    wargear: "Heavy Steel Crossbow · Crested Iron Helm · Mail",
    specialTrait: "High-impact bolts threaten Ents, Trolls & walls",
  },
  "uruk-berserkers": {
    id: "uruk-berserkers",
    name: "Uruk Berserkers",
    factionLabel: "Isengard",
    side: "shadow",
    archetype: "heavy",
    visual: "uruk-berserker",
    portraitSrc: urukBerserkersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of war-painted Uruk-hai Berserkers roaring with heavy iron cleavers",
    wargear: "Great Iron Cleaver · War-Paint · Broad Shield",
    specialTrait: "Shock wall-breachers; focus archers upon them",
  },
  "lurtz-champions": {
    id: "lurtz-champions",
    name: "Lurtz's Champions",
    factionLabel: "Isengard · Command",
    side: "shadow",
    archetype: "heavy",
    visual: "uruk-berserker",
    portraitSrc: urukBerserkersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Lurtz and Uruk-hai champions charging through the woods of Amon Hen",
    wargear: "Uruk Cleaver · Black Bow · White-Hand Shield",
    specialTrait: "Ruthless Uruk warleader hunting Fellowship heroes",
    isHero: true,
  },
  "bolg-bodyguard": {
    id: "bolg-bodyguard",
    name: "Bolg's Bodyguard",
    factionLabel: "Gundabad · Command",
    side: "shadow",
    archetype: "heavy",
    visual: "uruk-berserker",
    portraitSrc: urukBerserkersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Bolg's massive armored Goblin bodyguard advancing beneath Ravenhill",
    wargear: "Iron-Spiked Mace · Gundabad Plate · Great Shield",
    specialTrait: "Brutal shock guard pressing the center line",
    isHero: true,
  },
  "warg-riders": {
    id: "warg-riders",
    name: "Warg Riders",
    factionLabel: "Gundabad · Isengard",
    side: "shadow",
    archetype: "cavalry",
    visual: "warg-rider",
    portraitSrc: wargRidersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of fierce grey Warg wolves ridden by grinning Orc raiders across rocky slopes",
    wargear: "Feral Warg Pack · Orc Scimitar · Hide Buckler",
    specialTrait: "Fast flanking beasts; intercept with spearmen",
  },
  "olog-hai-troll": {
    id: "olog-hai-troll",
    name: "Olog-hai Siege Troll",
    factionLabel: "Mordor",
    side: "shadow",
    archetype: "heavy",
    visual: "troll",
    portraitSrc: ologHaiTrollImg,
    portraitAlt:
      "Ink-and-watercolor portrait of a colossal armored Olog-hai Siege Troll swinging a huge war-hammer",
    wargear: "Colossal War-Hammer · Blackened Spiked Plate",
    specialTrait: "Shatters gates & infantry; bring down with archers",
  },
  "haradrim-bowmen": {
    id: "haradrim-bowmen",
    name: "Haradrim Bowmen",
    factionLabel: "Harad",
    side: "shadow",
    archetype: "archers",
    visual: "haradrim-archer",
    portraitSrc: haradrimBowmenImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Haradrim archers in crimson robes and brass scales drawing horn bows",
    wargear: "Double-Curved Horn Bow · Brass Scale · Crimson Robes",
    specialTrait: "Deadly volley support; scatter with cavalry charges",
  },
  "easterling-bowmen": {
    id: "easterling-bowmen",
    name: "Easterling Bowmen",
    factionLabel: "Rhûn",
    side: "shadow",
    archetype: "archers",
    visual: "easterling-archer",
    portraitSrc: easterlingBowmenImg,
    portraitAlt:
      "Ink-and-watercolor portrait of Easterling archers in flared gilded bronze helms and crimson cloaks drawing recurve bows",
    wargear: "Lacquered Recurve Bow · Flared Bronze Helm · Scale Mail",
    specialTrait: "Disciplined archers guarding the Black Gate flanks",
  },
  "dunland-guard": {
    id: "dunland-guard",
    name: "Dunland Guard",
    factionLabel: "Dunland",
    side: "shadow",
    archetype: "infantry",
    visual: "dunland-infantry",
    portraitSrc: dunlandGuardImg,
    portraitAlt:
      "Ink-and-watercolor portrait of wild Dunlending hillmen warriors in wolf-pelts raising broad iron axes",
    wargear: "Broad Hill-Axe · Wolf-Pelt Cloak · Studded Shield",
    specialTrait: "Fierce hillmen auxiliaries defending Orthanc's ring",
  },
  "nazgul-foot": {
    id: "nazgul-foot",
    name: "Black Riders (Foot)",
    factionLabel: "Morgul · Ringwraiths",
    side: "shadow",
    archetype: "infantry",
    visual: "nazgul-foot",
    portraitSrc: nazgulRidersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of hooded Ringwraiths in tattered midnight robes advancing through fog",
    wargear: "Morgul Blade · Tattered Midnight Cloak · Iron Gauntlets",
    specialTrait: "Relentless wraiths closing around the watch-ring",
  },
  "nazgul-mounted": {
    id: "nazgul-mounted",
    name: "Black Riders (Mounted)",
    factionLabel: "Morgul · Ringwraiths",
    side: "shadow",
    archetype: "cavalry",
    visual: "nazgul-mounted",
    portraitSrc: nazgulRidersImg,
    portraitAlt:
      "Ink-and-watercolor portrait of mounted Black Riders closing out of the night darkness",
    wargear: "Pale Longsword · Black Steed · Unseen Dread",
    specialTrait: "Rapid nocturnal flankers converging from north & south",
  },
  "witch-king": {
    id: "witch-king",
    name: "The Witch-king",
    factionLabel: "Angmar · Lord of Nazgûl",
    side: "shadow",
    archetype: "heavy",
    visual: "witch-king",
    portraitSrc: witchKingImg,
    portraitAlt:
      "Ink-and-watercolor portrait of the Witch-king of Angmar in towering jagged iron crown raising a chained flail",
    wargear: "Iron Crown of Angmar · Chained Black Flail · Morgul Knife",
    specialTrait: "Dread captain of the Nine; strike with Firebrands",
    isHero: true,
  },
};

export function getBattleUnitProfile(id: string): BattleUnitProfile {
  return BATTLE_UNIT_PROFILES[id] ?? BATTLE_UNIT_PROFILES["gondor-guard"]!;
}
