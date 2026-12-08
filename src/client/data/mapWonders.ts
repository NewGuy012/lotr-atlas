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
export const OLD_FOREST_GLADE_COORDS: Point = { x: 484, y: 368 };

export const REALM_WARD_FIELDS: RealmWardField[] = [
  {
    id: "ward-vilya",
    name: "Ward of Vilya (Rivendell)",
    keeper: "Elrond Half-elven",
    side: "elven",
    coords: { x: 725, y: 332 },
    radius: 72,
    note: "Vilya, Ring of Air, preserves Imladris in timeless starlight behind the roaring Bruinen.",
  },
  {
    id: "ward-nenya",
    name: "Sanctuary of Nenya (Lothlórien)",
    keeper: "Lady Galadriel",
    side: "elven",
    coords: { x: 842, y: 446 },
    radius: 68,
    note: "Galadriel's white ring of adamant holds the Golden Wood untouched by decay or the Eye's reach.",
  },
  {
    id: "ward-narya",
    name: "Haven of Narya (Lindon)",
    keeper: "Círdan → Gandalf",
    side: "elven",
    coords: { x: 278, y: 342 },
    radius: 56,
    note: "Entrusted by Círdan at Mithlond to Gandalf the Grey to rekindle weary hearts across Middle-earth.",
  },
  {
    id: "shadow-barad-dur",
    name: "Dominion of Barad-dûr",
    keeper: "Sauron the Great",
    side: "shadow",
    coords: { x: 1236, y: 722 },
    radius: 124,
    note: "Iron-crowned seat of the Dark Lord; every lesser Ring bends toward Sammath Naur.",
  },
  {
    id: "shadow-dol-guldur",
    name: "Shadow of Dol Guldur",
    keeper: "Khamûl & the Necromancer",
    side: "shadow",
    coords: { x: 985, y: 458 },
    radius: 68,
    note: "Necromancer's hill brooding over southern Mirkwood, contesting Galadriel's veil across the Anduin.",
  },
  {
    id: "shadow-morgul",
    name: "Gaze of Minas Morgul",
    keeper: "Witch-king of Angmar",
    side: "shadow",
    coords: { x: 1094, y: 752 },
    radius: 56,
    note: "Corpselight fortress holding the stolen Ithil-stone and the Nine's main western road.",
  },
  {
    id: "shadow-isengard",
    name: "Ring of Orthanc",
    keeper: "Saruman of Many Colours",
    side: "shadow",
    coords: { x: 742, y: 582 },
    radius: 52,
    note: "Ring-craft turned to rivalry: Saruman forged his own lesser ring and betrayed the White Council.",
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
    region: "Rhovanion",
    vision:
      "Far to the north beneath dark forest eaves, Thranduil's elves clash under misty boughs while the Lonely Mountain stands snow-crowned beside Long Lake.",
    coords: { x: 955, y: 300 },
  },
  {
    id: "northeast",
    compass: "NE",
    title: "Rhûn & the Brown Lands",
    region: "Dagorlad & Rhûn",
    vision:
      "Columns of dust rise along the Sea of Rhûn as Easterling wains roll westward toward the blasted plains of Dagorlad.",
    coords: { x: 1180, y: 420 },
  },
  {
    id: "east",
    compass: "E",
    title: "Gorgoroth & Barad-dûr",
    region: "Mordor",
    vision:
      "The Dark Tower leaps out of choking soot—a fiery Eye sweeps back toward Amon Hen, searching for the Ring!",
    coords: { x: 1236, y: 722 },
    perilous: true,
  },
  {
    id: "southeast",
    compass: "SE",
    title: "Ithilien & Harad Road",
    region: "Morgul & Harad",
    vision:
      "Beneath green terraces of Ithilien, great Mûmakil and banners of Harad tramp north along the stony road.",
    coords: { x: 1090, y: 860 },
  },
  {
    id: "south",
    compass: "S",
    title: "Minas Tirith & the Sea",
    region: "Gondor & Belfalas",
    vision:
      "The White Tower of Ecthelion shines like bone against dark clouds while silver rivers wind down to the Bay of Belfalas.",
    coords: { x: 955, y: 840 },
  },
  {
    id: "southwest",
    compass: "SW",
    title: "Ered Nimrais & Gondor's Fiefs",
    region: "White Mountains",
    vision:
      "Cold peaks of the White Mountains gleam above quiet vales where beacons wait along the northern ridges.",
    coords: { x: 760, y: 760 },
  },
  {
    id: "west",
    compass: "W",
    title: "Rohan, Hornburg & Isengard",
    region: "Calenardhon",
    vision:
      "Across the green sea of Rohan's plains, black smoke coils out of Nan Curunír around the iron spire of Orthanc.",
    coords: { x: 742, y: 582 },
  },
  {
    id: "northwest",
    compass: "NW",
    title: "Lothlórien & Misty Mountains",
    region: "Vales of Anduin",
    vision:
      "Golden mist wraps Caras Galadhon at the confluence of Silverlode and Anduin; further north, snow crowns Caradhras and the Redhorn Gate.",
    coords: { x: 800, y: 430 },
  },
];

export const OATHBREAKERS_STATIONS: OathbreakerStation[] = [
  {
    id: "dunharrow",
    name: "Dunharrow",
    subtitle: "Harrowdale Muster",
    coords: { x: 856, y: 678 },
  },
  {
    id: "dimholt",
    name: "The Dimholt Door",
    subtitle: "Paths of the Dead",
    coords: { x: 848, y: 696 },
  },
  {
    id: "erech",
    name: "Stone of Erech",
    subtitle: "Shadow Host Summoned",
    coords: { x: 784, y: 742 },
  },
  {
    id: "morthond",
    name: "Blackroot Vale",
    subtitle: "March Through Lamedon",
    coords: { x: 758, y: 804 },
  },
  {
    id: "pelargir",
    name: "Pelargir",
    subtitle: "Corsair Fleet Seized",
    coords: { x: 966, y: 814 },
  },
  {
    id: "harlond",
    name: "Harlond Quays",
    subtitle: "Banner of Elendil Unfurled",
    coords: { x: 1024, y: 764 },
  },
];

export const OATHBREAKERS_TRAIL_PATH =
  "M 856 678 L 848 696 C 836 716, 804 726, 784 742 C 762 764, 754 784, 758 804 C 818 826, 902 832, 966 814 C 992 802, 1014 784, 1024 764";

export const CORSAIR_FLEET_COORDS: Point = { x: 992, y: 794 };

export const GREAT_HORNS: GreatHornSpec[] = [
  {
    id: "horn-gondor",
    name: "Horn of Gondor",
    holder: "Boromir of Gondor",
    locationLabel: "Amon Hen · Heard in Minas Tirith",
    coords: { x: 955, y: 622 },
    waveRadius: 148,
    tone: "gold",
    quote: "If he be in need, the horn of Vorondil shall never sound unheeded across the hills.",
  },
  {
    id: "horn-helm",
    name: "Horn of Helm Hammerhand",
    holder: "King Théoden of Rohan",
    locationLabel: "Helm's Deep (Hornburg)",
    coords: { x: 782, y: 655 },
    waveRadius: 96,
    tone: "silver",
    quote: "The horn of Helm Hammerhand shall sound in the deep, one last time!",
  },
  {
    id: "horn-rohirrim",
    name: "Horns of the Rohirrim",
    holder: "Riders of the Mark",
    locationLabel: "Pelennor Fields",
    coords: { x: 1018, y: 748 },
    waveRadius: 112,
    tone: "gold",
    quote: "Forth Eorlingas! Great horns blew as dawn broke over the Rammas Echor.",
  },
  {
    id: "horn-mark",
    name: "Horn of the Mark",
    holder: "Meriadoc Brandybuck",
    locationLabel: "Edoras & Buckland",
    coords: { x: 856, y: 678 },
    waveRadius: 82,
    tone: "gold",
    quote: "Blow it in your hour of need, Merry of the Shire, and friends will stir.",
  },
  {
    id: "horn-buckland",
    name: "Horn-call of Buckland",
    holder: "Bounders of Brandy Hall",
    locationLabel: "Crickhollow, Buckland",
    coords: { x: 456, y: 356 },
    waveRadius: 58,
    tone: "shire",
    quote: "Awake! Fear! Fire! Foes! Awake! The Hobbit-horn rings down the Withywindle.",
  },
];

export const DWARVEN_DELVINGS: DwarvenDelving[] = [
  {
    id: "thorins-halls",
    name: "Thorin's Halls",
    kindred: "Longbeards in Exile",
    status: "Prosperous Halls · Ered Luin",
    treasure: "Coal & iron forges where Thorin Oakenshield dwelt before reclaiming Erebor.",
    coords: { x: 314, y: 268 },
    linkedIds: ["belegost-nogrod", "khazad-dum"],
  },
  {
    id: "belegost-nogrod",
    name: "Old Belegost & Nogrod",
    kindred: "Broadbeams & Firebeards",
    status: "First Age Ruined Gates",
    treasure: "Ancient smithies of Telchar, maker of Narsil and the Dragon-helm of Dor-lómin.",
    coords: { x: 320, y: 356 },
    linkedIds: ["thorins-halls", "khazad-dum"],
  },
  {
    id: "khazad-dum",
    name: "Khazad-dûm (Moria)",
    kindred: "House of Durin",
    status: "Fallen to Durin's Bane · Reclaimed in F.A.",
    treasure: "The sole veins of true-silver Mithril beneath Caradhras and Celebdil.",
    coords: { x: 774, y: 424 },
    linkedIds: ["thorins-halls", "belegost-nogrod", "mount-gundabad", "aglarond", "erebor"],
  },
  {
    id: "mount-gundabad",
    name: "Mount Gundabad",
    kindred: "Awakening Place of Durin",
    status: "Seized by Orcs · Contested",
    treasure: "Sacred mountain cradle where Durin the Deathless first awoke beneath starlight.",
    coords: { x: 794, y: 162 },
    linkedIds: ["khazad-dum", "grey-mountains"],
  },
  {
    id: "grey-mountains",
    name: "Ered Mithrin Delvings",
    kindred: "Longbeard Outposts",
    status: "Abandoned to Cold-drakes (T.A. 2589)",
    treasure: "Northern gold veins lost to Scatha and cold-wyrms of the Withered Heath.",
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
    treasure: "Red-iron mattocks and heavy mail that turned the Battle of Five Armies.",
    coords: { x: 1342, y: 198 },
    linkedIds: ["erebor"],
  },
  {
    id: "aglarond",
    name: "Glittering Caves of Aglarond",
    kindred: "Gimli Elf-friend's Colony",
    status: "Fourth Age Jewel-Halls",
    treasure: "Crystal caverns behind Helm's Deep where Gimli's folk forged Minas Tirith's mithril gates.",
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
  { id: "shelob", name: "Shelob of Cirith Ungol", kind: "spider", home: { x: 1114, y: 738 } },
  { id: "mirk-spiders", name: "Mirkwood Spiders", kind: "spider", home: { x: 1022, y: 296 } },
  { id: "barrow-wights", name: "Barrow-wights", kind: "wight", home: { x: 552, y: 406 } },
  { id: "durins-bane", name: "Shadow & Flame", kind: "balrog", home: { x: 774, y: 424 } },
  { id: "watcher", name: "Watcher in the Water", kind: "watcher", home: { x: 744, y: 436 } },
  { id: "dol-guldur-mist", name: "Shade of Dol Guldur", kind: "shadow", home: { x: 985, y: 458 } },
  { id: "emyn-muil-scouts", name: "Mordor Trackers", kind: "uruk", home: { x: 1004, y: 598 } },
];

export const PHIAL_SHRINES: PhialShrineSpec[] = [
  {
    id: "shrine-tower-hills",
    name: "Elostirion",
    coords: { x: 356, y: 344 },
    lore: "White tower gazing West toward the Undying Lands.",
  },
  {
    id: "shrine-rivendell",
    name: "Hall of Fire",
    coords: { x: 725, y: 332 },
    lore: "Vilya's haven of song and ancient star-lore.",
  },
  {
    id: "shrine-mirrormere",
    name: "Kheled-zâram",
    coords: { x: 804, y: 428 },
    lore: "Durin's seven stars reflected in still mountain water.",
  },
  {
    id: "shrine-lorien",
    name: "Fountain of Galadriel",
    coords: { x: 842, y: 446 },
    lore: "Where the star of Eärendil was captured in silver water.",
  },
  {
    id: "shrine-argonath",
    name: "The Argonath",
    coords: { x: 943, y: 594 },
    lore: "Twin stone kings gleaming above the narrows of Nen Hithoel.",
  },
  {
    id: "shrine-cirith-ungol",
    name: "Cleft of Cirith Ungol",
    coords: { x: 1114, y: 738 },
    lore: "Aiya Eärendil elenion ancalima! Starlight breaks Shelob's dark web.",
  },
];

export const SCALE_BAR_BENCHMARKS: readonly string[] = [
  "Hobbiton to Mount Doom: ~1,350 mi direct · ~1,779 mi walked over 6 months, 2 days.",
  "Shire to Rivendell: ~450 miles along the Great East Road (~32 Hobbit walking days).",
  "Edoras to Minas Tirith: ~320 miles along the White Mountains (~3 days for Shadowfax).",
  "Erebor to Mirkwood: ~200 miles from the Lonely Mountain down the River Running.",
];

export interface EasterEggSpec {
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
    toast: ["Old Toby · Bag End", "Fragrant pipe-weed rings drift above Bilbo's green round door."],
  },
  eagles: {
    durationMs: 3200,
    toast: ["The Great Eagles", "Gwaihir the Windlord wheels swiftly over the Misty Mountains."],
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
};
