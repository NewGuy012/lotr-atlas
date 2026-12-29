import { buildEagleArc, type EagleFlightArcSpec } from "../lib/eagleRelay.ts";
import type {
  AtlasToast,
  DwarvenDelving,
  EasterEggId,
  GreatHornSpec,
  OathbreakerStation,
  PhialCreatureSpec,
  PhialShrineSpec,
  Point,
  RealmWardField,
  RingOfPowerNode,
  SeatOfSeeingSector,
} from "./types.ts";

export const EREGION_FORGE_COORDS: Point = { x: 710, y: 466 };
export const AMON_HEN_COORDS: Point = { x: 955, y: 622 };

export const RING_STYLE_BY_KIND: Record<
  RingOfPowerNode["kind"],
  { strand: string; fill: string; rim: string }
> = {
  three: { strand: "#9fd4ff", fill: "#1e4268", rim: "#b4e0ff" },
  seven: { strand: "#e09f4c", fill: "#5e3814", rim: "#f5be6b" },
  nine: { strand: "#d45348", fill: "#521412", rim: "#ff7a61" },
  one: { strand: "#ffd35c", fill: "#4a3208", rim: "#ffe778" },
};

export const HORN_ACCENT: Record<
  GreatHornSpec["tone"],
  { rim: string; gleam: string }
> = {
  gold: { rim: "#f2c45e", gleam: "#ffe39a" },
  silver: { rim: "#cde8ff", gleam: "#eef7ff" },
  shire: { rim: "#9de07c", gleam: "#d4f7b8" },
};

export const REALM_WARD_FIELDS: RealmWardField[] = [
  { id: "ward-vilya", side: "elven", coords: { x: 725, y: 332 }, radius: 72 },
  { id: "ward-nenya", side: "elven", coords: { x: 842, y: 446 }, radius: 68 },
  { id: "ward-narya", side: "elven", coords: { x: 278, y: 342 }, radius: 56 },
  {
    id: "shadow-barad-dur",
    side: "shadow",
    coords: { x: 1236, y: 722 },
    radius: 124,
  },
  {
    id: "shadow-dol-guldur",
    side: "shadow",
    coords: { x: 985, y: 458 },
    radius: 68,
  },
  {
    id: "shadow-morgul",
    side: "shadow",
    coords: { x: 1094, y: 752 },
    radius: 56,
  },
  {
    id: "shadow-isengard",
    side: "shadow",
    coords: { x: 742, y: 582 },
    radius: 52,
  },
];

export const RINGS_OF_POWER: RingOfPowerNode[] = [
  {
    id: "vilya",
    name: "Vilya · Ring of Air",
    bearer: "Gil-galad → Elrond",
    fate: "Borne West from the Grey Havens in T.A. 3021.",
    coords: { x: 725, y: 332 },
    kind: "three",
  },
  {
    id: "nenya",
    name: "Nenya · Ring of Water",
    bearer: "Galadriel of Lórien",
    fate: "Preserved Caras Galadhon until passing West over Sea.",
    coords: { x: 842, y: 446 },
    kind: "three",
  },
  {
    id: "narya",
    name: "Narya · Ring of Fire",
    bearer: "Círdan → Gandalf",
    fate: "Kindled courage at Helm's Deep and Pelennor before sailing from Mithlond.",
    coords: { x: 278, y: 342 },
    kind: "three",
  },
  {
    id: "thror-ring",
    name: "Ring of Durin's Folk",
    bearer: "Durin III → Thráin II",
    fate: "First of the Seven; seized from Thráin inside the dungeons of Dol Guldur.",
    coords: { x: 985, y: 458 },
    kind: "seven",
  },
  {
    id: "heath-rings",
    name: "Four Consumed Dwarf-Rings",
    bearer: "Northern Dwarf Lords",
    fate: "Devoured by dragon-fire amid the cold wastes of the Withered Heath.",
    coords: { x: 1184, y: 140 },
    kind: "seven",
  },
  {
    id: "witch-king-ring",
    name: "Chief of the Nine",
    bearer: "Witch-king of Angmar",
    fate: "Ensnared a mighty king into shadow; broken at the Pelennor Fields.",
    coords: { x: 646, y: 132 },
    kind: "nine",
  },
  {
    id: "khamul-ring",
    name: "Ring of Khamûl",
    bearer: "Shadow of the East",
    fate: "Second of the Nine, commander of Dol Guldur beneath Sauron's will.",
    coords: { x: 1340, y: 440 },
    kind: "nine",
  },
  {
    id: "one-ring",
    name: "The One Ring",
    bearer: "Sauron → Isildur → Gollum → Bilbo → Frodo",
    fate: "Forged and unmade inside the Cracks of Doom at Mount Doom.",
    coords: { x: 1185, y: 736 },
    kind: "one",
  },
];

export const SEAT_OF_SEEING_SECTORS: SeatOfSeeingSector[] = [
  {
    id: "north",
    compass: "N",
    title: "Mirkwood, Erebor & the North",
    vision:
      "Far to the north beneath dark forest eaves, Thranduil's elves clash under misty boughs while the Lonely Mountain stands snow-crowned beside Long Lake.",
  },
  {
    id: "northeast",
    compass: "NE",
    title: "Rhûn & the Brown Lands",
    vision:
      "Columns of dust rise along the Sea of Rhûn as Easterling wains roll westward toward the blasted plains of Dagorlad.",
  },
  {
    id: "east",
    compass: "E",
    title: "Gorgoroth & Barad-dûr",
    vision:
      "The Dark Tower leaps out of choking soot—a fiery Eye sweeps back toward Amon Hen, searching for the Ring!",
  },
  {
    id: "southeast",
    compass: "SE",
    title: "Ithilien & Harad Road",
    vision:
      "Beneath green terraces of Ithilien, great Mûmakil and banners of Harad tramp north along the stony road.",
  },
  {
    id: "south",
    compass: "S",
    title: "Minas Tirith & the Sea",
    vision:
      "The White Tower of Ecthelion shines like bone against dark clouds while silver rivers wind down to the Bay of Belfalas.",
  },
  {
    id: "southwest",
    compass: "SW",
    title: "Ered Nimrais & Gondor's Fiefs",
    vision:
      "Cold peaks of the White Mountains gleam above quiet vales where beacons wait along the northern ridges.",
  },
  {
    id: "west",
    compass: "W",
    title: "Rohan, Hornburg & Isengard",
    vision:
      "Across the green sea of Rohan's plains, black smoke coils out of Nan Curunír around the iron spire of Orthanc.",
  },
  {
    id: "northwest",
    compass: "NW",
    title: "Lothlórien & Misty Mountains",
    vision:
      "Golden mist wraps Caras Galadhon at the confluence of Silverlode and Anduin; further north, snow crowns Caradhras and the Redhorn Gate.",
  },
];

export const OATHBREAKERS_STATIONS: OathbreakerStation[] = [
  { id: "dunharrow", name: "Dunharrow", coords: { x: 856, y: 678 } },
  { id: "dimholt", name: "The Dimholt Door", coords: { x: 848, y: 696 } },
  { id: "erech", name: "Stone of Erech", coords: { x: 784, y: 742 } },
  { id: "morthond", name: "Blackroot Vale", coords: { x: 758, y: 804 } },
  { id: "pelargir", name: "Pelargir", coords: { x: 966, y: 814 } },
  { id: "harlond", name: "Harlond Quays", coords: { x: 1024, y: 764 } },
];

export const OATHBREAKERS_TRAIL_PATH =
  "M 856 678 L 848 696 C 836 716, 804 726, 784 742 C 762 764, 754 784, 758 804 C 818 826, 902 832, 966 814 C 992 802, 1014 784, 1024 764";

export const CORSAIR_FLEET_COORDS: Point = { x: 992, y: 794 };

export const GREAT_HORNS: GreatHornSpec[] = [
  {
    id: "horn-gondor",
    name: "Horn of Gondor",
    holder: "Boromir of Gondor",
    coords: { x: 955, y: 622 },
    waveRadius: 148,
    tone: "gold",
    quote:
      "If he be in need, the horn of Vorondil shall never sound unheeded across the hills.",
  },
  {
    id: "horn-helm",
    name: "Horn of Helm Hammerhand",
    holder: "King Théoden of Rohan",
    coords: { x: 782, y: 655 },
    waveRadius: 96,
    tone: "silver",
    quote:
      "The horn of Helm Hammerhand shall sound in the deep, one last time!",
  },
  {
    id: "horn-rohirrim",
    name: "Horns of the Rohirrim",
    holder: "Riders of the Mark",
    coords: { x: 1018, y: 748 },
    waveRadius: 112,
    tone: "gold",
    quote:
      "Forth Eorlingas! Great horns blew as dawn broke over the Rammas Echor.",
  },
  {
    id: "horn-mark",
    name: "Horn of the Mark",
    holder: "Meriadoc Brandybuck",
    coords: { x: 856, y: 678 },
    waveRadius: 82,
    tone: "gold",
    quote:
      "Blow it in your hour of need, Merry of the Shire, and friends will stir.",
  },
  {
    id: "horn-buckland",
    name: "Horn-call of Buckland",
    holder: "Bounders of Brandy Hall",
    coords: { x: 456, y: 356 },
    waveRadius: 58,
    tone: "shire",
    quote:
      "Awake! Fear! Fire! Foes! Awake! The Hobbit-horn rings down the Withywindle.",
  },
];

export const DWARVEN_DELVINGS: DwarvenDelving[] = [
  {
    id: "thorins-halls",
    name: "Thorin's Halls",
    kindred: "Longbeards in Exile",
    status: "Prosperous Halls · Ered Luin",
    treasure:
      "Coal & iron forges where Thorin Oakenshield dwelt before reclaiming Erebor.",
    coords: { x: 314, y: 268 },
    linkedIds: ["belegost-nogrod", "khazad-dum"],
  },
  {
    id: "belegost-nogrod",
    name: "Old Belegost & Nogrod",
    kindred: "Broadbeams & Firebeards",
    status: "First Age Ruined Gates",
    treasure:
      "Ancient smithies of Telchar, maker of Narsil and the Dragon-helm of Dor-lómin.",
    coords: { x: 320, y: 356 },
    linkedIds: ["thorins-halls", "khazad-dum"],
  },
  {
    id: "khazad-dum",
    name: "Khazad-dûm (Moria)",
    kindred: "House of Durin",
    status: "Fallen to Durin's Bane · Reclaimed in F.A.",
    treasure:
      "The sole veins of true-silver Mithril beneath Caradhras and Celebdil.",
    coords: { x: 774, y: 424 },
    linkedIds: [
      "thorins-halls",
      "belegost-nogrod",
      "mount-gundabad",
      "aglarond",
      "erebor",
    ],
  },
  {
    id: "mount-gundabad",
    name: "Mount Gundabad",
    kindred: "Awakening Place of Durin",
    status: "Seized by Orcs · Contested",
    treasure:
      "Sacred mountain cradle where Durin the Deathless first awoke beneath starlight.",
    coords: { x: 794, y: 162 },
    linkedIds: ["khazad-dum", "grey-mountains"],
  },
  {
    id: "grey-mountains",
    name: "Ered Mithrin Delvings",
    kindred: "Longbeard Outposts",
    status: "Abandoned to Cold-drakes (T.A. 2589)",
    treasure:
      "Northern gold veins lost to Scatha and cold-wyrms of the Withered Heath.",
    coords: { x: 1020, y: 152 },
    linkedIds: ["mount-gundabad", "erebor"],
  },
  {
    id: "erebor",
    name: "Erebor (Lonely Mountain)",
    kindred: "King Under the Mountain",
    status: "Restored under Dáin II & Thorin III",
    treasure: "The Arkenstone and deep halls of carved jewel-craft above Dale.",
    coords: { x: 1185, y: 215 },
    linkedIds: ["khazad-dum", "grey-mountains", "iron-hills"],
  },
  {
    id: "iron-hills",
    name: "The Iron Hills",
    kindred: "Grór's Folk",
    status: "Stalwart Eastern Stronghold",
    treasure:
      "Red-iron mattocks and heavy mail that turned the Battle of Five Armies.",
    coords: { x: 1342, y: 198 },
    linkedIds: ["erebor"],
  },
  {
    id: "aglarond",
    name: "Glittering Caves of Aglarond",
    kindred: "Gimli Elf-friend's Colony",
    status: "Fourth Age Jewel-Halls",
    treasure:
      "Crystal caverns behind Helm's Deep where Gimli's folk forged Minas Tirith's mithril gates.",
    coords: { x: 782, y: 655 },
    linkedIds: ["khazad-dum"],
  },
];

export const DELVING_BY_ID = new Map(DWARVEN_DELVINGS.map((d) => [d.id, d]));

export const HISTORIC_EAGLE_ARCS: EagleFlightArcSpec[] = [
  buildEagleArc(
    "eyrie-carrock",
    "Escape from the High Pass",
    "Thorin's Company to the Carrock (T.A. 2941)",
    { x: 806, y: 288 },
    { x: 874, y: 260 },
  ),
  buildEagleArc(
    "orthanc-edoras",
    "Rescue from Orthanc",
    "Gwaihir bears Gandalf to Rohan (T.A. 3018)",
    { x: 742, y: 582 },
    { x: 856, y: 678 },
  ),
  buildEagleArc(
    "celebdil-lorien",
    "Silverlode Bearing",
    "Gandalf the White carried from Zirakzigil to Lórien",
    { x: 774, y: 416 },
    { x: 842, y: 446 },
  ),
  buildEagleArc(
    "morannon-orodruin",
    "Eagles Are Coming!",
    "Flight to Sammath Naur as Mount Doom erupts",
    { x: 1098, y: 664 },
    { x: 1185, y: 736 },
    true,
  ),
];

export const PHIAL_CREATURES: PhialCreatureSpec[] = [
  {
    id: "shelob",
    name: "Shelob of Cirith Ungol",
    kind: "spider",
    home: { x: 1114, y: 738 },
  },
  {
    id: "mirk-spiders",
    name: "Mirkwood Spiders",
    kind: "spider",
    home: { x: 1022, y: 296 },
  },
  {
    id: "barrow-wights",
    name: "Barrow-wights",
    kind: "wight",
    home: { x: 552, y: 406 },
  },
  {
    id: "durins-bane",
    name: "Shadow & Flame",
    kind: "balrog",
    home: { x: 774, y: 424 },
  },
  {
    id: "watcher",
    name: "Watcher in the Water",
    kind: "watcher",
    home: { x: 744, y: 436 },
  },
  {
    id: "dol-guldur-mist",
    name: "Shade of Dol Guldur",
    kind: "shadow",
    home: { x: 985, y: 458 },
  },
  {
    id: "emyn-muil-scouts",
    name: "Mordor Trackers",
    kind: "uruk",
    home: { x: 1004, y: 598 },
  },
];

export const PHIAL_SHRINES: PhialShrineSpec[] = [
  { id: "shrine-tower-hills", name: "Elostirion", coords: { x: 356, y: 344 } },
  { id: "shrine-rivendell", name: "Hall of Fire", coords: { x: 725, y: 332 } },
  { id: "shrine-mirrormere", name: "Kheled-zâram", coords: { x: 804, y: 428 } },
  {
    id: "shrine-lorien",
    name: "Fountain of Galadriel",
    coords: { x: 842, y: 446 },
  },
  { id: "shrine-argonath", name: "The Argonath", coords: { x: 943, y: 594 } },
  {
    id: "shrine-cirith-ungol",
    name: "Cleft of Cirith Ungol",
    coords: { x: 1114, y: 738 },
  },
];

export const SCALE_BAR_BENCHMARKS: readonly string[] = [
  "Hobbiton to Mount Doom: ~1,350 mi direct · ~1,779 mi walked over 6 months, 2 days.",
  "Shire to Rivendell: ~450 miles along the Great East Road (~32 Hobbit walking days).",
  "Edoras to Minas Tirith: ~320 miles along the White Mountains (~3 days for Shadowfax).",
  "Erebor to Mirkwood: ~200 miles from the Lonely Mountain down the River Running.",
];

export const CARTOUCHE_COLOPHONS: readonly string[] = [
  "Here ends the Red Book of Westmarch, copied by Findegil, King's Writer of Minas Tirith (F.A. 172).",
  "Bilbo's translations from the Elvish, kept in three red-leather volumes inside the Hall of Fire.",
  "The Downfall of the Lord of the Rings and the Return of the King — Frodo Baggins, Shire-reckoning 1419.",
  "Last pages left for Samwise Gamgee and Master Elanor at Bag End, Underhill, Westfarthing.",
];

interface EasterEggSpec {
  durationMs: number;
  toast?: [title: string, message: string, tone?: AtlasToast["tone"]];
}

export const EASTER_EGG_SPECS: Record<EasterEggId, EasterEggSpec> = {
  ship: {
    durationMs: 3800,
    toast: [
      "White Ship of Mithlond",
      "A swan-ship slips from Círdan's pier along the Straight Road into Belegaer.",
      "moon",
    ],
  },
  volcano: {
    durationMs: 2100,
    toast: [
      "Orodruin Roars!",
      "Ash and molten embers burst above the Cracks of Doom in Gorgoroth.",
      "crimson",
    ],
  },
  smoke: {
    durationMs: 2400,
    toast: [
      "Old Toby · Bag End",
      "Fragrant pipe-weed rings drift above Bilbo's green round door.",
    ],
  },
  eagles: {
    durationMs: 3200,
    toast: [
      "The Great Eagles",
      "Gwaihir the Windlord wheels swiftly over the Misty Mountains.",
    ],
  },
  morgul: {
    durationMs: 2600,
    toast: [
      "Minas Morgul Corpselight",
      "A livid green beam pierces the clouds above Ephel Dúath as the Witch-king rides to war.",
      "crimson",
    ],
  },
  leaves: {
    durationMs: 3200,
    toast: [
      "Golden Wood of Lórien",
      "Sunlit mallorn leaves drift on silver wind over Caras Galadhon and the Anduin.",
      "gold",
    ],
  },
  flood: {
    durationMs: 2800,
    toast: [
      "The Ents Break the Dams!",
      "White floodwaters of the Isen surge through Nan Curunír to drown Orthanc's furnaces.",
      "moon",
    ],
  },
  dragon: {
    durationMs: 3000,
    toast: [
      "Smoke Over Erebor",
      "Golden sparks and curling dragon-smoke drift from the ancient gate of the Lonely Mountain.",
      "crimson",
    ],
  },
  compass: { durationMs: 950 },
  bruinen: {
    durationMs: 2800,
    toast: [
      "Flood of the Bruinen!",
      "White-maned waters roar down the Loudwater ford at Elrond's command.",
      "moon",
    ],
  },
  barrels: {
    durationMs: 3600,
    toast: [
      "Barrels Out of Bond!",
      "Thirteen dwarves and one invisible burglar bob east along the Forest River toward Long Lake.",
    ],
  },
  marshes: {
    durationMs: 3200,
    toast: [
      "Don't Follow the Lights!",
      "Pale green corpse-candles flicker over the sunken faces of the Dead Marshes.",
      "moon",
    ],
  },
  mirrormere: {
    durationMs: 3000,
    toast: [
      "Kheled-zâram · Mirrormere",
      "Even under midday skies, Durin's Crown of seven stars glimmers in the cold dark tarn.",
      "moon",
    ],
  },
  gladden: {
    durationMs: 2400,
    toast: [
      "Glint in the Gladden Fields",
      "A sudden cold golden spark gleams beneath the rushes where Isildur fell.",
      "gold",
    ],
  },
  bombadil: {
    durationMs: 3000,
    toast: [
      "Hey Dol! Merry Dol!",
      "Old Tom Bombadil sings beside Old Man Willow along the banks of the Withywindle.",
      "gold",
    ],
  },
  rauros: {
    durationMs: 3600,
    toast: [
      "Lament for Boromir",
      "A golden-prowed Elven boat slips over the misty Falls of Rauros toward the Sea.",
      "moon",
    ],
  },
  blackArrow: {
    durationMs: 2100,
    toast: [
      "Arrow! Black Arrow!",
      "Bard of Dale speeds Girion's ancient black shaft straight north toward Erebor.",
      "gold",
    ],
  },
  whiteTree: {
    durationMs: 3000,
    toast: [
      "White Tree in Blossom",
      "Seven silver stars and white petals crown the Citadel of Minas Tirith once more.",
      "gold",
    ],
  },
  aurora: {
    durationMs: 3400,
    toast: [
      "Aurora of Forochel",
      "Emerald and violet fires ripple over the frozen Icebay of King Arvedui.",
      "moon",
    ],
  },
  woses: {
    durationMs: 2800,
    toast: [
      "Drums of Ghân-buri-Ghân",
      "The Wild Men of Drúadan Forest beat secret signals along the forgotten Stonewain Valley.",
    ],
  },
  watcher: {
    durationMs: 2800,
    toast: [
      "The Watcher in the Water!",
      "Coiled pale tentacles churn the black lake before Moria's West-gate.",
      "crimson",
    ],
  },
  crebain: {
    durationMs: 2800,
    toast: [
      "Crebain from Dunland! Hide!",
      "A dark cloud of Saruman's winged spies wheels swiftly over western Eriador.",
      "crimson",
    ],
  },
  secondBreakfast: {
    durationMs: 2600,
    toast: [
      "Second Breakfast on Weathertop",
      "Tomatoes, sausages, and nice crispy bacon sizzle over a dubious campfire in the dell.",
      "gold",
    ],
  },
  potatoes: {
    durationMs: 2800,
    toast: [
      "PO-TA-TOES! Ithilien Stew",
      "Boil 'em, mash 'em, stick 'em in a stew—Samwise tends a quiet woodsmoke pot in Ithilien.",
      "gold",
    ],
  },
  scaleBar: { durationMs: 900 },
  numenor: {
    durationMs: 3400,
    toast: [
      "Sunken Númenor · Star of Elenna",
      "Beneath the waves of Belegaer, a pale five-pointed memory of Westernesse glimmers under the tide.",
      "moon",
    ],
  },
  romennaBay: {
    durationMs: 3400,
    toast: [
      "Rómenna · East Bay of Númenor",
      "From the great eastern shipyard of the Star-Isle, the tall ships of Westernesse sailed for Middle-earth.",
      "moon",
    ],
  },
  prancingPony: {
    durationMs: 2600,
    toast: [
      "The Prancing Pony · Bree",
      "Barliman Butterbur's sign swings in the lantern-light while a dark Ranger watches from the corner.",
      "gold",
    ],
  },
  beornTracks: {
    durationMs: 2800,
    toast: [
      "Great Bear of the Carrock",
      "Huge bear-tracks cross the Anduin ford toward Beorn's wooden hall beneath the moon.",
      "gold",
    ],
  },
  stoneTrolls: {
    durationMs: 2800,
    toast: [
      "Dawn Take You All!",
      "First sunlight breaks over the Trollshaws—Tom, Bert, and William turn straight to cracked grey stone!",
      "gold",
    ],
  },
  fangornEnts: {
    durationMs: 3000,
    toast: [
      "Hoom, Hom! The Ents Awaken",
      "Ancient shepherds of Fangorn stride westward from Entmoot—don't be hasty!",
      "gold",
    ],
  },
  mirkwoodFeast: {
    durationMs: 3200,
    toast: [
      "Out Went the Elven Torches!",
      "Golden feast-lights beneath Mirkwood's eaves wink out in an instant, leaving silence in the dark.",
      "moon",
    ],
  },
  blueWizards: {
    durationMs: 3200,
    toast: [
      "Ithryn Luin · The Blue Wizards",
      "Alatar and Pallando walk the distant East beyond Rhûn—two sea-blue staves glimmering beyond Westmarch lore.",
      "moon",
    ],
  },
  dorwinionBarge: {
    durationMs: 3400,
    toast: [
      "Wine-Barge of Dorwinion",
      "A golden-sailed merchant barge glides across the inland Sea of Rhûn laden with vintage for Thranduil's cellars.",
      "gold",
    ],
  },
  haradOliphaunts: {
    durationMs: 3400,
    toast: [
      "Oliphaunts of Haradwaith",
      "Grey as a mouse, big as a house—tall Mûmakil with crimson battle-towers tramp north up the Harad Road.",
      "crimson",
    ],
  },
  corsairsUmbar: {
    durationMs: 3200,
    toast: [
      "Corsair Fleet of Umbar",
      "Black-sailed dromonds sweep past Tolfalas and the Bay of Belfalas toward the mouths of Anduin.",
      "crimson",
    ],
  },
  dolAmrothSwan: {
    durationMs: 3400,
    toast: [
      "Swan-Knights of Dol Amroth",
      "A silver-prowed swan-ship puts out from Belfalas's white haven beneath the banner of Prince Imrahil.",
      "moon",
    ],
  },
  nurnenFields: {
    durationMs: 3200,
    toast: [
      "Waters & Fields of Núrnen",
      "Shadow lifts over Mordor's bitter inland sea as freed hands sow green wheat across the Fourth Age plains.",
      "gold",
    ],
  },
  carnDumCrown: {
    durationMs: 3000,
    toast: [
      "Iron Crown of Carn Dûm",
      "A freezing wind howls across Angmar's shattered citadel where the Witch-king broke the North-kingdom.",
      "crimson",
    ],
  },
  witheredHeathDrake: {
    durationMs: 3200,
    toast: [
      "Cold-Drake of the Withered Heath",
      "Pale frost-wings wheel above the dragon-haunted wastes beyond Ered Mithrin, where four Dwarf-rings perished.",
      "moon",
    ],
  },
  annuminasStar: {
    durationMs: 3000,
    toast: [
      "Elendilmir · Lake Evendim",
      "Pure white starlight crowns the ruined terraces of Annúminas above the quiet waters of Nenuial.",
      "moon",
    ],
  },
  tharbadBridge: {
    durationMs: 3000,
    toast: [
      "Broken Bridge of Tharbad",
      "White rapids churn past Númenórean stone piers along the Greenway where Boromir once lost his steed.",
      "moon",
    ],
  },
  tolMorwen: {
    durationMs: 3400,
    toast: [
      "Tol Morwen · Stone of the Hapless",
      "Wave-worn above Beleriand's drowned shores, the lonely standing stone marks Túrin and Níniel beside Morwen's grave.",
      "moon",
    ],
  },
  entwivesGardens: {
    durationMs: 3200,
    toast: [
      "Lost Gardens of the Entwives",
      "Across the parched Brown Lands, forgotten furrows stir briefly with orchard blossoms and faint song.",
      "gold",
    ],
  },
  shadowfaxRohan: {
    durationMs: 2800,
    toast: [
      "Shadowfax · Lord of the Mearas",
      "Silver coat flying like mist over the Eastemnet—Gandalf's steed knows the meaning of haste.",
      "gold",
    ],
  },
  caradhrasStorm: {
    durationMs: 3000,
    toast: [
      "Caradhras the Cruel!",
      "Fierce snow-squalls and falling stones sweep the Redhorn Pass—the mountain has no love for the Fellowship.",
      "moon",
    ],
  },
  barrowDowns: {
    durationMs: 3000,
    toast: [
      "Barrow-downs · Blades of Westernesse",
      "Pale mist parts around an ancient standing stone, flashing a rune-wound dagger forged against Angmar.",
      "moon",
    ],
  },
  titleCartouche: { durationMs: 1800 },
};
