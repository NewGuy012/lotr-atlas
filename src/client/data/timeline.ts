import { clamp } from "../lib/camera.ts";
import type {
  Faction,
  Point,
  TimelineBattlePeak,
  TimelineEraConfig,
  TimelineEraId,
  TimelineMarkerKind,
  TimelineMilestone,
  TimelinePartyId,
  TimelinePartyStatus,
  TimelineTrack,
} from "./types.ts";

/**
 * Shire-calendar day offsets from Sep 23, T.A. 3018 (Day 0) through Mar 26, T.A. 3019 (Day 183).
 * Months use 30 days each (matching Appendix D & lore.ts dates including Feb 29, 3019).
 */
export const TIMELINE_START_DAY = 0;
const TIMELINE_MAX_DAY = 183;

const TIMELINE_MONTH_SEGMENTS = [
  { month: "Sep", year: 3018, startDay: 0, firstDayOfMonth: 23, length: 8 }, // Sep 23–30 (0..7)
  { month: "Oct", year: 3018, startDay: 8, firstDayOfMonth: 1, length: 30 }, // Oct 1–30 (8..37)
  { month: "Nov", year: 3018, startDay: 38, firstDayOfMonth: 1, length: 30 }, // Nov 1–30 (38..67)
  { month: "Dec", year: 3018, startDay: 68, firstDayOfMonth: 1, length: 30 }, // Dec 1–30 (68..97)
  { month: "Jan", year: 3019, startDay: 98, firstDayOfMonth: 1, length: 30 }, // Jan 1–30 (98..127)
  { month: "Feb", year: 3019, startDay: 128, firstDayOfMonth: 1, length: 30 }, // Feb 1–30 (128..157)
  { month: "Mar", year: 3019, startDay: 158, firstDayOfMonth: 1, length: 26 }, // Mar 1–26 (158..183)
] as const;

const TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    day: 0,
    label: "Sep 23",
    title: "Flight from Bag End",
    shortTitle: "Bag End",
    locationId: "hobbiton",
    note: "Frodo leaves Hobbiton at dusk as Gandalf rides north from Isengard on Shadowfax.",
  },
  {
    day: 13,
    label: "Oct 6",
    title: "Weathertop Ambush",
    shortTitle: "Weathertop",
    battleId: "skirmish-weathertop",
    locationId: "weathertop",
    note: "Five Nazgûl strike on Amon Sûl; Strider repels them with firebrands while Frodo is wounded.",
  },
  {
    day: 92,
    label: "Dec 25",
    title: "Fellowship Departs Rivendell",
    shortTitle: "Rivendell",
    locationId: "rivendell",
    note: "The Nine Walkers set forth southward from Imladris at dusk.",
  },
  {
    day: 112,
    label: "Jan 15",
    title: "Bridge of Khazad-dûm",
    shortTitle: "Khazad-dûm",
    battleId: "battle-khazad-dum",
    locationId: "moria",
    note: "Gandalf faces Durin's Bane on the narrow stone span and falls into the abyss.",
  },
  {
    day: 153,
    label: "Feb 26",
    title: "Breaking of the Fellowship",
    shortTitle: "Amon Hen",
    battleId: "breaking-fellowship",
    locationId: "amon-hen",
    note: "Boromir falls defending the Hobbits at Amon Hen; the Company splits three ways.",
  },
  {
    day: 160,
    label: "Mar 3",
    title: "Helm's Deep & Fall of Isengard",
    shortTitle: "Helm's Deep",
    battleId: "battle-helms-deep",
    locationId: "helms-deep",
    note: "The Ents drown Orthanc as Théoden and the Three Hunters hold the Hornburg until dawn.",
  },
  {
    day: 164,
    label: "Mar 7",
    title: "Beacons & Muster",
    shortTitle: "Beacons",
    locationId: "minas-tirith",
    note: "Fire leaps across the seven peaks of the White Mountains to summon Rohan to Gondor's aid.",
  },
  {
    day: 167,
    label: "Mar 10",
    title: "The Dawnless Day",
    shortTitle: "Dawnless Day",
    locationId: "minas-morgul",
    note: "Dark fumes roll west from Mordor as the Witch-king marches out of Minas Morgul.",
  },
  {
    day: 172,
    label: "Mar 15",
    title: "Pelennor Fields",
    shortTitle: "Pelennor",
    battleId: "battle-pelennor",
    locationId: "minas-tirith",
    note: "Rohan's horns sound at dawn and Aragorn sails up the Anduin while Frodo crosses Gorgoroth.",
  },
  {
    day: 182,
    label: "Mar 25",
    title: "Morannon & Mount Doom",
    shortTitle: "Mount Doom",
    battleId: "battle-morannon",
    locationId: "mount-doom",
    note: "Aragorn holds the Black Gate as the One Ring plunges into Orodruin and the Shadow breaks.",
  },
];

const TIMELINE_BATTLE_PEAKS: Array<{
  battleId: string;
  name: string;
  coords: { x: number; y: number };
  peakDay: number;
  windowDays: number;
}> = [
  {
    battleId: "skirmish-weathertop",
    name: "Skirmish at Weathertop",
    coords: { x: 592, y: 332 },
    peakDay: 13,
    windowDays: 2.4,
  },
  {
    battleId: "battle-khazad-dum",
    name: "Bridge of Khazad-dûm",
    coords: { x: 774, y: 424 },
    peakDay: 112,
    windowDays: 2.2,
  },
  {
    battleId: "breaking-fellowship",
    name: "Ambush at Amon Hen",
    coords: { x: 955, y: 622 },
    peakDay: 153,
    windowDays: 2.2,
  },
  {
    battleId: "destruction-isengard",
    name: "Last March of the Ents",
    coords: { x: 742, y: 582 },
    peakDay: 159.5,
    windowDays: 2.2,
  },
  {
    battleId: "battle-helms-deep",
    name: "Battle of the Hornburg",
    coords: { x: 782, y: 655 },
    peakDay: 160.5,
    windowDays: 2.4,
  },
  {
    battleId: "fall-osgiliath",
    name: "Fall of Osgiliath",
    coords: { x: 1048, y: 746 },
    peakDay: 168.5,
    windowDays: 2.2,
  },
  {
    battleId: "battle-pelennor",
    name: "Battle of the Pelennor Fields",
    coords: { x: 1030, y: 754 },
    peakDay: 172,
    windowDays: 2.8,
  },
  {
    battleId: "battle-morannon",
    name: "Battle of the Morannon",
    coords: { x: 1098, y: 664 },
    peakDay: 182,
    windowDays: 2.5,
  },
];

const TIMELINE_TRACKS: TimelineTrack[] = [
  {
    id: "frodo-sam",
    name: "Frodo & Sam",
    shortLabel: "Ring-bearers",
    kind: "hobbits",
    kindLabel: "Hobbits",
    color: "#9e2a22",
    badge: "FS",
    keyframes: [
      {
        day: 0,
        coords: { x: 432, y: 344 },
        locationId: "hobbiton",
        status: "active",
        note: "Departing Bag End under cover of dusk.",
      },
      {
        day: 6,
        coords: { x: 518, y: 342 },
        locationId: "bree",
        status: "active",
        note: "Meeting Strider inside The Prancing Pony.",
      },
      {
        day: 13,
        coords: { x: 592, y: 332 },
        locationId: "weathertop",
        status: "active",
        note: "Wounded by the Witch-king on Amon Sûl.",
      },
      {
        day: 27,
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        status: "active",
        note: "Healed by Elrond; the Council gathers.",
      },
      {
        day: 92,
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        status: "active",
        note: "The Fellowship sets out south from Rivendell.",
      },
      {
        day: 112,
        coords: { x: 774, y: 424 },
        locationId: "moria",
        status: "active",
        note: "Crossing Khazad-dûm; Gandalf falls at the Bridge.",
      },
      {
        day: 114,
        coords: { x: 842, y: 446 },
        locationId: "lothlorien",
        status: "active",
        note: "Resting beneath the mallorns of Caras Galadhon.",
      },
      {
        day: 143,
        coords: { x: 842, y: 446 },
        locationId: "lothlorien",
        status: "active",
        note: "Paddling south down the Great River Anduin.",
      },
      {
        day: 153,
        coords: { x: 955, y: 622 },
        locationId: "amon-hen",
        status: "split",
        note: "Crossing Nen Hithoel alone toward Mordor.",
      },
      {
        day: 158,
        coords: { x: 1038, y: 644 },
        status: "split",
        note: "Guided by Gollum through the Dead Marshes.",
      },
      {
        day: 162,
        coords: { x: 1098, y: 664 },
        locationId: "black-gate",
        status: "split",
        note: "The Morannon is impassable; turning south to Ithilien.",
      },
      {
        day: 169,
        coords: { x: 1094, y: 752 },
        locationId: "minas-morgul",
        status: "split",
        note: "Climbing the Secret Stair above Morgul Vale.",
      },
      {
        day: 172,
        coords: { x: 1138, y: 734 },
        status: "split",
        note: "Escaping Cirith Ungol across the Plateau of Gorgoroth.",
      },
      {
        day: 182,
        coords: { x: 1185, y: 736 },
        locationId: "mount-doom",
        status: "triumph",
        note: "At Sammath Naur, the One Ring is unmade in fire.",
      },
      {
        day: 183,
        coords: { x: 1152, y: 716 },
        status: "triumph",
        note: "Borne away by Great Eagles above collapsing Mordor.",
      },
    ],
  },
  {
    id: "three-hunters",
    name: "Aragorn, Legolas & Gimli",
    shortLabel: "Three Hunters",
    kind: "men",
    kindLabel: "Men & Allies",
    color: "#2c5b7c",
    badge: "3H",
    keyframes: [
      {
        day: 0,
        coords: { x: 518, y: 342 },
        locationId: "bree",
        status: "active",
        note: "Strider waits along the East Road while Legolas & Gimli journey toward Imladris.",
      },
      {
        day: 6,
        coords: { x: 518, y: 342 },
        locationId: "bree",
        status: "active",
        note: "Strider takes the Hobbits into the Chetwood.",
      },
      {
        day: 13,
        coords: { x: 592, y: 332 },
        locationId: "weathertop",
        status: "active",
        note: "Driving back the Five with firebrands on Weathertop.",
      },
      {
        day: 27,
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        status: "active",
        note: "Narsil is reforged into Andúril for the King's heir.",
      },
      {
        day: 92,
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        status: "active",
        note: "Marching south beside the Ring-bearer.",
      },
      {
        day: 112,
        coords: { x: 774, y: 424 },
        locationId: "moria",
        status: "active",
        note: "Aragorn takes command at Dimrill Dale.",
      },
      {
        day: 114,
        coords: { x: 842, y: 446 },
        locationId: "lothlorien",
        status: "active",
        note: "Receiving Galadriel's gifts in Lórien.",
      },
      {
        day: 143,
        coords: { x: 842, y: 446 },
        locationId: "lothlorien",
        status: "active",
        note: "Sailing the Anduin past the Argonath.",
      },
      {
        day: 153,
        coords: { x: 955, y: 622 },
        locationId: "amon-hen",
        status: "split",
        note: "Honoring Boromir; swearing the chase across Rohan.",
      },
      {
        day: 158,
        coords: { x: 830, y: 582 },
        locationId: "fangorn",
        status: "split",
        note: "Meeting Gandalf the White at Fangorn's eaves.",
      },
      {
        day: 159,
        coords: { x: 856, y: 678 },
        locationId: "edoras",
        status: "split",
        note: "Riding with Théoden from Meduseld to the Hornburg.",
      },
      {
        day: 161,
        coords: { x: 782, y: 655 },
        locationId: "helms-deep",
        status: "split",
        note: "Holding the Deeping Wall until dawn breaks.",
      },
      {
        day: 162,
        coords: { x: 742, y: 582 },
        locationId: "isengard",
        status: "split",
        note: "Reuniting with Merry & Pippin amid drowned Isengard.",
      },
      {
        day: 165,
        coords: { x: 856, y: 678 },
        locationId: "edoras",
        status: "split",
        note: "Entering the Paths of the Dead beneath Dwimorberg.",
      },
      {
        day: 170,
        coords: { x: 964, y: 822 },
        status: "split",
        note: "Seizing the Corsair fleet at Pelargir with the Dead.",
      },
      {
        day: 172,
        coords: { x: 1018, y: 748 },
        locationId: "minas-tirith",
        status: "split",
        note: "Unfurling the White Tree banner on the Pelennor Fields.",
      },
      {
        day: 182,
        coords: { x: 1098, y: 664 },
        locationId: "black-gate",
        status: "triumph",
        note: "Holding the slag-hills at the Morannon: 'For Frodo.'",
      },
      {
        day: 183,
        coords: { x: 1118, y: 682 },
        status: "triumph",
        note: "Cheering beneath clear skies as Barad-dûr crumbles.",
      },
    ],
  },
  {
    id: "gandalf",
    name: "Gandalf",
    shortLabel: "Mithrandir",
    kind: "wizard",
    kindLabel: "Wizard",
    color: "#b68627",
    badge: "G",
    keyframes: [
      {
        day: 0,
        coords: { x: 842, y: 634 },
        locationId: "edoras",
        status: "active",
        note: "Riding Shadowfax northward across Rohan after escaping Orthanc.",
      },
      {
        day: 10,
        coords: { x: 592, y: 332 },
        locationId: "weathertop",
        status: "active",
        note: "Battling the Nazgûl through the night on Amon Sûl.",
      },
      {
        day: 25,
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        status: "active",
        note: "Awaiting Frodo at the Ford of Bruinen.",
      },
      {
        day: 92,
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        status: "active",
        note: "Guiding the Fellowship toward the Misty Mountains.",
      },
      {
        day: 112,
        coords: { x: 774, y: 424 },
        locationId: "moria",
        status: "fallen",
        statusTag: "Abyss",
        note: "Shattering the Bridge of Khazad-dûm against Durin's Bane.",
      },
      {
        day: 122,
        coords: { x: 774, y: 408 },
        status: "fallen",
        statusTag: "Abyss",
        note: "Pursuing the Balrog up the Endless Stair to Celebdil's peak.",
      },
      {
        day: 144,
        coords: { x: 842, y: 446 },
        locationId: "lothlorien",
        status: "active",
        note: "Returned as Gandalf the White; healed by Galadriel.",
      },
      {
        day: 158,
        coords: { x: 830, y: 582 },
        locationId: "fangorn",
        status: "active",
        note: "Appearing in dazzling white to the Three Hunters.",
      },
      {
        day: 159,
        coords: { x: 856, y: 678 },
        locationId: "edoras",
        status: "active",
        note: "Breaking Saruman's hold over King Théoden.",
      },
      {
        day: 161,
        coords: { x: 782, y: 655 },
        locationId: "helms-deep",
        status: "active",
        note: "Charging down the east ridge at first light.",
      },
      {
        day: 162,
        coords: { x: 742, y: 582 },
        locationId: "isengard",
        status: "active",
        note: "Casting Saruman from the Order and claiming the palantír.",
      },
      {
        day: 166,
        coords: { x: 1018, y: 748 },
        locationId: "minas-tirith",
        status: "active",
        note: "Galloping Shadowfax nonstop to rally Minas Tirith.",
      },
      {
        day: 172,
        coords: { x: 1018, y: 748 },
        locationId: "minas-tirith",
        status: "active",
        note: "Confronting the Witch-king at the shattered Great Gate.",
      },
      {
        day: 182,
        coords: { x: 1098, y: 664 },
        locationId: "black-gate",
        status: "triumph",
        note: "Standing beside Aragorn before flying with Eagles to Orodruin.",
      },
      {
        day: 183,
        coords: { x: 1152, y: 716 },
        status: "triumph",
        note: "Plucking Frodo & Sam from Mount Doom's fiery slopes.",
      },
    ],
  },
  {
    id: "merry-pippin",
    name: "Merry & Pippin",
    shortLabel: "Shire-folk",
    kind: "hobbits",
    kindLabel: "Hobbits",
    color: "#587236",
    badge: "MP",
    keyframes: [
      {
        day: 0,
        coords: { x: 432, y: 344 },
        locationId: "hobbiton",
        status: "active",
        note: "Uncovering Frodo's secret and joining the flight.",
      },
      {
        day: 6,
        coords: { x: 518, y: 342 },
        locationId: "bree",
        status: "active",
        note: "Surviving the raid at The Prancing Pony.",
      },
      {
        day: 13,
        coords: { x: 592, y: 332 },
        locationId: "weathertop",
        status: "active",
        note: "Hiding beneath the Watchtower ridge.",
      },
      {
        day: 27,
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        status: "active",
        note: "Claiming places among the Nine Walkers.",
      },
      {
        day: 92,
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        status: "active",
        note: "Departing south with the Fellowship.",
      },
      {
        day: 112,
        coords: { x: 774, y: 424 },
        locationId: "moria",
        status: "active",
        note: "Escaping the Orcs of Moria into sunlight.",
      },
      {
        day: 114,
        coords: { x: 842, y: 446 },
        locationId: "lothlorien",
        status: "active",
        note: "Resting in the Golden Wood.",
      },
      {
        day: 143,
        coords: { x: 842, y: 446 },
        locationId: "lothlorien",
        status: "active",
        note: "Rowing south down the Anduin.",
      },
      {
        day: 153,
        coords: { x: 955, y: 622 },
        locationId: "amon-hen",
        status: "captive",
        statusTag: "Captive",
        note: "Captured by Uruk-hai after Boromir's heroic last stand.",
      },
      {
        day: 156,
        coords: { x: 822, y: 572 },
        locationId: "fangorn",
        status: "split",
        note: "Slipping free in Éomer's raid; awakening Treebeard.",
      },
      {
        day: 160,
        coords: { x: 742, y: 582 },
        locationId: "isengard",
        status: "split",
        note: "Marching with the Ents to shatter Isengard.",
      },
      {
        day: 164,
        coords: { x: 856, y: 678 },
        locationId: "edoras",
        status: "split",
        note: "Pippin rides with Gandalf to Gondor; Merry swears to Théoden.",
      },
      {
        day: 172,
        coords: { x: 1018, y: 748 },
        locationId: "minas-tirith",
        status: "split",
        note: "Pippin rescues Faramir; Merry & Éowyn slay the Witch-king.",
      },
      {
        day: 182,
        coords: { x: 1098, y: 664 },
        locationId: "black-gate",
        status: "triumph",
        note: "Pippin fights for the Guard at the Morannon while Merry heals.",
      },
      {
        day: 183,
        coords: { x: 1098, y: 664 },
        locationId: "black-gate",
        status: "triumph",
        note: "Rejoicing as the Shadow passes from Middle-earth.",
      },
    ],
  },
];

const WESTERNESSE_MAX_DAY = 120;

const WESTERNESSE_MILESTONES: TimelineMilestone[] = [
  {
    day: 0,
    label: "S.A. 600–883",
    title: "Guild of Venturers at Rómenna",
    shortTitle: "Rómenna",
    locationId: "sunken-numenor",
    note: "Tar-Aldarion charts Middle-earth's western coasts from Rómenna and founds Vinyalondë on the Gwathló.",
  },
  {
    day: 20,
    label: "S.A. 1200–1695",
    title: "Harbors & Timber-Yards of Exile",
    shortTitle: "Lond Daer",
    locationId: "grey-havens",
    note: "White sails bind Rómenna to Mithlond, Lond Daer, and Pelargir as Sauron's shadow gathers across Eriador.",
  },
  {
    day: 36,
    label: "S.A. 1700",
    title: "Battle of the Gwathló",
    shortTitle: "Gwathló",
    battleId: "battle-gwathlo",
    locationId: "grey-havens",
    note: "Tar-Minastir's armada under Admiral Ciryatur breaks Sauron's Eriador army at Lond Daer and Tharbad.",
  },
  {
    day: 58,
    label: "S.A. 3261",
    title: "Ar-Pharazôn's Armada at Umbar",
    shortTitle: "Umbar",
    locationId: "sunken-numenor",
    note: "Silver-armored legions dazzle Umbar into bloodless surrender, yet bring Sauron captive to Armenelos.",
  },
  {
    day: 78,
    label: "S.A. 3265–3318",
    title: "Shadow on Armenelos & Nimloth's Fruit",
    shortTitle: "Armenelos",
    locationId: "sunken-numenor",
    note: "Sauron raises a smoking temple while Isildur rescues Nimloth's fruit and Amandil sails west in vain plea.",
  },
  {
    day: 96,
    label: "S.A. 3319",
    title: "The Great Armament Sails West",
    shortTitle: "Aman Approach",
    locationId: "sunken-numenor",
    note: "Ar-Pharazôn defies the Ban of the Valar as Elendil gathers nine ships of the Faithful in Rómenna.",
  },
  {
    day: 104,
    label: "S.A. 3319",
    title: "Akallabêth · The Downfall",
    shortTitle: "Akallabêth",
    locationId: "sunken-numenor",
    note: "Eru bends the world: the armada is swallowed, Westernesse sinks beneath Belegaer, and storm drives the Nine Ships east.",
  },
  {
    day: 118,
    label: "S.A. 3320",
    title: "Founding of Arnor & Gondor",
    shortTitle: "Realms in Exile",
    locationId: "osgiliath",
    note: "Elendil raises Annúminas and Amon Sûl in the North while Isildur and Anárion build Osgiliath and Minas Anor.",
  },
];

const WESTERNESSE_BATTLE_PEAKS: TimelineBattlePeak[] = [
  {
    battleId: "battle-gwathlo",
    name: "Battle of the Gwathló",
    coords: { x: 470, y: 632 },
    peakDay: 36,
    windowDays: 5.5,
  },
];

const WESTERNESSE_TRACKS: TimelineTrack[] = [
  {
    id: "aldarion-mariners",
    name: "Aldarion's Guild of Venturers",
    shortLabel: "Venturers",
    kind: "men",
    kindLabel: "Men",
    color: "#2b5b7a",
    badge: "AV",
    keyframes: [
      {
        day: 0,
        coords: { x: 202, y: 707 },
        locationId: "sunken-numenor",
        status: "active",
        note: "Tar-Aldarion launches swift white-sailed ships out of Rómenna's eastern bay.",
      },
      {
        day: 12,
        coords: { x: 278, y: 342 },
        locationId: "grey-havens",
        status: "active",
        note: "Meeting Círdan and High King Gil-galad at Mithlond in friendship.",
      },
      {
        day: 24,
        coords: { x: 470, y: 632 },
        status: "active",
        note: "Founding the great timber haven of Vinyalondë (Lond Daer) at the mouth of the Gwathló.",
      },
      {
        day: 46,
        coords: { x: 966, y: 814 },
        status: "active",
        note: "Númenórean keels establish the ancient harbor of Pelargir above the Ethir Anduin.",
      },
      {
        day: 72,
        coords: { x: 202, y: 707 },
        locationId: "sunken-numenor",
        status: "active",
        note: "Returning lore and warnings of eastern shadows back to Westernesse.",
      },
      {
        day: 104,
        coords: { x: 174, y: 706 },
        locationId: "sunken-numenor",
        status: "fallen",
        statusTag: "Submerged",
        note: "The Star-isle sinks beneath Belegaer, yet its sea-lore endures in the Realms in Exile.",
      },
      {
        day: 120,
        coords: { x: 278, y: 342 },
        locationId: "grey-havens",
        status: "triumph",
        note: "Círdan and Elendil preserve the ancient friendship of Lindon and Westernesse.",
      },
    ],
  },
  {
    id: "tar-minastir-fleet",
    name: "Tar-Minastir & Admiral Ciryatur",
    shortLabel: "Gwathló Fleet",
    kind: "men",
    kindLabel: "Men",
    color: "#2c6d75",
    badge: "TM",
    keyframes: [
      {
        day: 0,
        coords: { x: 208, y: 682 },
        locationId: "sunken-numenor",
        status: "active",
        note: "Tar-Minastir musters a great relief armada beneath Meneltarma at Gil-galad's call.",
      },
      {
        day: 22,
        coords: { x: 278, y: 342 },
        locationId: "grey-havens",
        status: "active",
        note: "A vanguard squadron breaks Sauron's siege along the River Lhûn.",
      },
      {
        day: 36,
        coords: { x: 470, y: 632 },
        status: "triumph",
        note: "Ciryatur lands the main army at Lond Daer, striking Sauron's flank along the Gwathló.",
      },
      {
        day: 44,
        coords: { x: 554, y: 522 },
        status: "triumph",
        statusTag: "Gwathló Won",
        note: "Sauron's host is shattered at Tharbad; Eriador rests in peace for a thousand years.",
      },
      {
        day: 68,
        coords: { x: 202, y: 707 },
        locationId: "sunken-numenor",
        status: "active",
        note: "Victorious fleets return to Rómenna as later kings turn from friendship to pride.",
      },
      {
        day: 104,
        coords: { x: 202, y: 707 },
        locationId: "sunken-numenor",
        status: "fallen",
        statusTag: "Sunken Isle",
        note: "The shipyards of Rómenna vanish beneath the Great Wave.",
      },
      {
        day: 120,
        coords: { x: 470, y: 632 },
        status: "active",
        note: "Ruined quays of Lond Daer and Tharbad mark Arnor's southern riverways.",
      },
    ],
  },
  {
    id: "ar-pharazon-armada",
    name: "Ar-Pharazôn & Captive Sauron",
    shortLabel: "Armada",
    kind: "shadow",
    kindLabel: "Shadow & Pride",
    color: "#8f241d",
    badge: "AP",
    keyframes: [
      {
        day: 0,
        coords: { x: 208, y: 682 },
        locationId: "sunken-numenor",
        status: "active",
        note: "King's Men turn proud in Armenelos, envying the immortality of the Eldar.",
      },
      {
        day: 46,
        coords: { x: 202, y: 707 },
        locationId: "sunken-numenor",
        status: "active",
        note: "Ar-Pharazôn's cobalt-and-gold warships muster in the East Bay to humble Sauron.",
      },
      {
        day: 58,
        coords: { x: 868, y: 1028 },
        status: "active",
        note: "Landing at Umbar: Sauron feigns submission and is carried captive to Westernesse.",
      },
      {
        day: 78,
        coords: { x: 208, y: 682 },
        locationId: "sunken-numenor",
        status: "active",
        statusTag: "Dark Temple",
        note: "Sauron poisons the court, fells Nimloth, and urges war upon Valinor.",
      },
      {
        day: 96,
        coords: { x: 48, y: 672 },
        status: "active",
        statusTag: "Ban Broken",
        note: "The Great Armament crosses the Sea toward the Undying Shores in S.A. 3319.",
      },
      {
        day: 104,
        coords: { x: 48, y: 672 },
        status: "fallen",
        statusTag: "Swallowed",
        note: "Eru opens the abyss: Ar-Pharazôn's armada vanishes and Sauron's fair shape perishes.",
      },
      {
        day: 120,
        coords: { x: 1236, y: 722 },
        locationId: "barad-dur",
        status: "split",
        statusTag: "Dark Spirit",
        note: "Sauron's bodiless spirit flees east back to Mordor to forge war anew.",
      },
    ],
  },
  {
    id: "elendil-four-ships",
    name: "Elendil's Four Ships (Arnor)",
    shortLabel: "Elendil (N.)",
    kind: "men",
    kindLabel: "Men",
    color: "#315382",
    badge: "EL",
    keyframes: [
      {
        day: 0,
        coords: { x: 130, y: 689 },
        locationId: "sunken-numenor",
        status: "active",
        note: "House of Andúnië guards Narsil, the Ring of Barahir, and the Seven Palantíri.",
      },
      {
        day: 78,
        coords: { x: 130, y: 689 },
        locationId: "sunken-numenor",
        status: "active",
        note: "Amandil sails west in secret hope, charging Elendil to preserve the Faithful.",
      },
      {
        day: 96,
        coords: { x: 202, y: 707 },
        locationId: "sunken-numenor",
        status: "active",
        note: "Elendil waits aboard four ships in Rómenna as storm clouds gather.",
      },
      {
        day: 104,
        coords: { x: 202, y: 707 },
        locationId: "sunken-numenor",
        status: "split",
        statusTag: "Tempest",
        note: "Great east-driven winds lift the Nine Ships clear of the drowning Star-isle.",
      },
      {
        day: 112,
        coords: { x: 278, y: 342 },
        locationId: "grey-havens",
        status: "active",
        note: "Cast ashore in Lindon, Elendil is welcomed by High King Gil-galad.",
      },
      {
        day: 116,
        coords: { x: 425, y: 278 },
        status: "triumph",
        note: "Founding Annúminas beside Lake Evendim and raising Elostirion in the Tower Hills.",
      },
      {
        day: 120,
        coords: { x: 592, y: 332 },
        locationId: "weathertop",
        status: "triumph",
        statusTag: "Arnor Founded",
        note: "Raising the watchtower of Amon Sûl to hold the North-kingdom under the Seven Stars.",
      },
    ],
  },
  {
    id: "isildur-anarion-ships",
    name: "Isildur & Anárion's Five Ships",
    shortLabel: "Sons (Gondor)",
    kind: "men",
    kindLabel: "Men",
    color: "#4d6b8a",
    badge: "IA",
    keyframes: [
      {
        day: 0,
        coords: { x: 208, y: 682 },
        locationId: "sunken-numenor",
        status: "active",
        note: "Young Isildur and Anárion walk beneath Nimloth's silver blossoms in Armenelos.",
      },
      {
        day: 78,
        coords: { x: 208, y: 682 },
        locationId: "sunken-numenor",
        status: "active",
        note: "Isildur braves Sauron's guards to rescue one white fruit before Nimloth burns.",
      },
      {
        day: 96,
        coords: { x: 202, y: 707 },
        locationId: "sunken-numenor",
        status: "active",
        note: "Bearing Nimloth's sapling and four seeing-stones aboard five ships at Rómenna.",
      },
      {
        day: 104,
        coords: { x: 202, y: 707 },
        locationId: "sunken-numenor",
        status: "split",
        statusTag: "Tempest",
        note: "Separated from Elendil in the Downfall gale, the brothers steer south toward Anduin.",
      },
      {
        day: 112,
        coords: { x: 966, y: 814 },
        status: "active",
        note: "Sailing up the Ethir Anduin past Pelargir into the white foothills of Ered Nimrais.",
      },
      {
        day: 116,
        coords: { x: 1048, y: 746 },
        locationId: "osgiliath",
        status: "triumph",
        note: "Raising the bridged Dome of Stars at Osgiliath as twin kings of Gondor.",
      },
      {
        day: 120,
        coords: { x: 1018, y: 748 },
        locationId: "minas-tirith",
        status: "triumph",
        statusTag: "Gondor Founded",
        note: "Planting Nimloth's sapling in Minas Anor while Isildur holds Minas Ithil.",
      },
    ],
  },
];

const WESTERNESSE_PLAYBACK_BANDS: ReadonlyArray<readonly [number, number]> = [
  [30, 2.4],
  [52, 1.8],
  [92, 2.0],
  [109, 1.1],
  [Infinity, 1.8],
];

const WESTERNESSE_HEADLINES: ReadonlyArray<readonly [number, string]> = [
  [
    30,
    "Tar-Aldarion's Guild of Venturers charts Middle-earth's coasts from Rómenna to Pelargir.",
  ],
  [
    52,
    "Tar-Minastir's armada breaks Sauron along the Gwathló and preserves Eriador for a thousand years.",
  ],
  [
    74,
    "At Umbar, Ar-Pharazôn humbles Sauron's hosts—yet brings the Dark Lord captive back to Armenelos.",
  ],
  [
    96,
    "Pride divides Númenor as Isildur saves Nimloth's sapling and Amandil sails west in vain.",
  ],
  [
    108,
    "Akallabêth! The world bends round, the Star-isle founders, and nine ships flee the storm.",
  ],
  [
    Infinity,
    "Elendil, Isildur, and Anárion raise Arnor and Gondor—keeping Westernesse alive in exile.",
  ],
];

const WESTERNESSE_DATE_BANDS: ReadonlyArray<readonly [number, string]> = [
  [18, "S.A. 600 – 883"],
  [32, "S.A. 1200 – 1695"],
  [50, "S.A. 1700"],
  [72, "S.A. 3261"],
  [92, "S.A. 3265 – 3318"],
  [109, "S.A. 3319"],
  [Infinity, "S.A. 3320"],
];

function formatWesternesseDate(day: number): string {
  const clamped = clamp(day, 0, WESTERNESSE_MAX_DAY);
  return (
    WESTERNESSE_DATE_BANDS.find(([maxDay]) => clamped < maxDay)?.[1] ??
    "S.A. 3320"
  );
}

const LAST_ALLIANCE_MAX_DAY = 120;

const LAST_ALLIANCE_MILESTONES: TimelineMilestone[] = [
  {
    day: 0,
    label: "S.A. 3429",
    title: "Fall of Minas Ithil",
    shortTitle: "Minas Ithil",
    locationId: "minas-morgul",
    note: "Sauron storms Minas Ithil and burns Isildur's White Tree; Anárion holds Osgiliath while Isildur rides north.",
  },
  {
    day: 10,
    label: "S.A. 3430",
    title: "The Last Alliance Formed",
    shortTitle: "Grey Havens",
    locationId: "grey-havens",
    note: "High King Gil-galad of Lindon and High King Elendil of Arnor swear the Last Alliance of Elves and Men.",
  },
  {
    day: 20,
    label: "S.A. 3431",
    title: "Muster at Amon Sûl",
    shortTitle: "Weathertop",
    locationId: "weathertop",
    note: "Elendil's Dúnedain await Gil-galad's Elven banners on Weathertop before marching east together.",
  },
  {
    day: 32,
    label: "S.A. 3431–34",
    title: "Three Years at Imladris",
    shortTitle: "Rivendell",
    locationId: "rivendell",
    note: "Hosted by Elrond and joined by Isildur, High Elves and Northern Men forge spears and armor for three years.",
  },
  {
    day: 55,
    label: "S.A. 3434",
    title: "Durin's Folk Sally from Moria",
    shortTitle: "Khazad-dûm",
    locationId: "moria",
    note: "Crossing the Misty Mountains, the host is joined by King Durin IV's Dwarves of Khazad-dûm.",
  },
  {
    day: 61,
    label: "S.A. 3434",
    title: "Lórien & Greenwood Join",
    shortTitle: "Lórien",
    locationId: "lothlorien",
    note: "Silvan Elves under King Amdír of Lórinand and King Oropher & Thranduil of Greenwood join the march south.",
  },
  {
    day: 70,
    label: "S.A. 3434",
    title: "Battle Plain of Dagorlad",
    shortTitle: "Dagorlad",
    battleId: "battle-last-alliance",
    locationId: "black-gate",
    note: "United with Anárion's Gondor legions, Elves, Men, and Dwarves shatter Sauron's host—though Amdír & Oropher fall.",
  },
  {
    day: 86,
    label: "S.A. 3434–40",
    title: "Seven-Year Siege of Barad-dûr",
    shortTitle: "Barad-dûr",
    locationId: "barad-dur",
    note: "The Alliance rings the Dark Tower for seven years; in S.A. 3440 Anárion is slain by a stone from the walls.",
  },
  {
    day: 118,
    label: "S.A. 3441",
    title: "Overthrow on Mount Doom",
    shortTitle: "Mount Doom",
    battleId: "battle-last-alliance",
    locationId: "mount-doom",
    note: "Gil-galad and Elendil fall throwing down Sauron; beside Elrond and Círdan, Isildur cuts the One Ring free.",
  },
];

const LAST_ALLIANCE_BATTLE_PEAKS: TimelineBattlePeak[] = [
  {
    battleId: "battle-last-alliance",
    name: "Battle of Dagorlad",
    coords: { x: 1084, y: 640 },
    peakDay: 70,
    windowDays: 5.5,
  },
];

const LAST_ALLIANCE_TRACKS: TimelineTrack[] = [
  {
    id: "high-elves",
    name: "High Elves of Lindon & Imladris",
    shortLabel: "High Elves",
    kind: "elves",
    kindLabel: "Elves",
    color: "#1a6d70",
    badge: "EL",
    keyframes: [
      {
        day: 0,
        coords: { x: 278, y: 342 },
        locationId: "grey-havens",
        status: "active",
        note: "Gil-galad & Círdan receive news that Sauron has struck Minas Ithil.",
      },
      {
        day: 10,
        coords: { x: 278, y: 342 },
        locationId: "grey-havens",
        status: "active",
        note: "High King Gil-galad musters the Noldor and Sindar at Mithlond.",
      },
      {
        day: 20,
        coords: { x: 592, y: 326 },
        locationId: "weathertop",
        status: "active",
        note: "Elven banners meet Elendil's Northern Men beneath Amon Sûl.",
      },
      {
        day: 30,
        coords: { x: 725, y: 326 },
        locationId: "rivendell",
        status: "active",
        note: "Hosted by Elrond & Glorfindel at Imladris to forge spears and armor.",
      },
      {
        day: 48,
        coords: { x: 725, y: 326 },
        locationId: "rivendell",
        status: "active",
        note: "Three years of preparation complete; High Elves march toward the passes.",
      },
      {
        day: 55,
        coords: { x: 774, y: 416 },
        locationId: "moria",
        status: "active",
        note: "Crossing the Misty Mountains beside Durin's Folk.",
      },
      {
        day: 61,
        coords: { x: 842, y: 438 },
        locationId: "lothlorien",
        status: "active",
        note: "Advancing through the Vales of Anduin toward Dagorlad.",
      },
      {
        day: 70,
        coords: { x: 1084, y: 632 },
        locationId: "black-gate",
        status: "active",
        note: "Gil-galad's silver spears anchor the Alliance van at Dagorlad.",
      },
      {
        day: 78,
        coords: { x: 1230, y: 714 },
        locationId: "barad-dur",
        status: "active",
        note: "Besieging Barad-dûr for seven years beside Elendil and Isildur.",
      },
      {
        day: 112,
        coords: { x: 1230, y: 714 },
        locationId: "barad-dur",
        status: "active",
        note: "Closing the ring of steel as Sauron is driven from his tower.",
      },
      {
        day: 118,
        coords: { x: 1185, y: 730 },
        locationId: "mount-doom",
        status: "fallen",
        statusTag: "King Falls",
        note: "Gil-galad falls grappling with Sauron; Elrond & Círdan stand beside Isildur.",
      },
      {
        day: 120,
        coords: { x: 1185, y: 730 },
        locationId: "mount-doom",
        status: "triumph",
        statusTag: "Ring Spared",
        note: "Elrond urges Isildur in vain to cast the One Ring into Orodruin.",
      },
    ],
  },
  {
    id: "silvan-elves",
    name: "Silvan Elves of Lórien & Greenwood",
    shortLabel: "Silvan Elves",
    kind: "elves",
    kindLabel: "Elves",
    color: "#2c855e",
    badge: "SE",
    keyframes: [
      {
        day: 0,
        coords: { x: 1020, y: 248 },
        status: "active",
        note: "King Oropher & Thranduil muster the Wood-elves in Greenwood the Great.",
      },
      {
        day: 28,
        coords: { x: 1002, y: 368 },
        status: "active",
        note: "Marching south beneath Greenwood's canopy toward Lórinand.",
      },
      {
        day: 48,
        coords: { x: 985, y: 458 },
        locationId: "dol-guldur",
        status: "active",
        note: "Descending from southern Greenwood to meet King Amdír's host.",
      },
      {
        day: 61,
        coords: { x: 862, y: 452 },
        locationId: "lothlorien",
        status: "active",
        note: "Silvan Elves of Lórinand (Amdír) & Greenwood (Oropher) join the march.",
      },
      {
        day: 70,
        coords: { x: 1094, y: 632 },
        locationId: "black-gate",
        status: "fallen",
        statusTag: "Kings Fall",
        note: "Amdír & Oropher fall charging at Dagorlad; Thranduil rallies the remnant.",
      },
      {
        day: 78,
        coords: { x: 1244, y: 718 },
        locationId: "barad-dur",
        status: "split",
        statusTag: "Thranduil",
        note: "Thranduil's Silvan bowmen hold the eastern siege lines around Barad-dûr.",
      },
      {
        day: 112,
        coords: { x: 1244, y: 718 },
        locationId: "barad-dur",
        status: "split",
        statusTag: "Thranduil",
        note: "Maintaining the eastern watch until Sauron sallies to Orodruin.",
      },
      {
        day: 120,
        coords: { x: 1196, y: 726 },
        locationId: "mount-doom",
        status: "triumph",
        note: "Sauron overthrown, Thranduil leads the surviving Silvan host homeward.",
      },
    ],
  },
  {
    id: "men-arnor",
    name: "Dúnedain of Arnor (Elendil)",
    shortLabel: "Men of Arnor",
    kind: "men",
    kindLabel: "Men",
    color: "#275282",
    badge: "MA",
    keyframes: [
      {
        day: 0,
        coords: { x: 425, y: 278 },
        status: "active",
        note: "High King Elendil rallies the Northern Dúnedain at Annúminas.",
      },
      {
        day: 10,
        coords: { x: 488, y: 312 },
        status: "active",
        note: "Marching eastward across Arnor toward the Weather Hills.",
      },
      {
        day: 20,
        coords: { x: 592, y: 338 },
        locationId: "weathertop",
        status: "active",
        note: "Elendil watches west from Amon Sûl until Gil-galad arrives.",
      },
      {
        day: 30,
        coords: { x: 725, y: 338 },
        locationId: "rivendell",
        status: "active",
        note: "Elendil bears Narsil into Imladris beside Isildur from the south.",
      },
      {
        day: 48,
        coords: { x: 725, y: 338 },
        locationId: "rivendell",
        status: "active",
        note: "Northern Dúnedain forge arms alongside the High Elves for three years.",
      },
      {
        day: 55,
        coords: { x: 766, y: 424 },
        locationId: "moria",
        status: "active",
        note: "Crossing the Misty Mountains as Durin's Folk march out of Moria.",
      },
      {
        day: 61,
        coords: { x: 834, y: 452 },
        locationId: "lothlorien",
        status: "active",
        note: "Advancing down the Anduin valley alongside Elven banners.",
      },
      {
        day: 70,
        coords: { x: 1076, y: 644 },
        locationId: "black-gate",
        status: "active",
        note: "Elendil's Northern Dúnedain break Sauron's lines upon Dagorlad.",
      },
      {
        day: 78,
        coords: { x: 1226, y: 728 },
        locationId: "barad-dur",
        status: "active",
        note: "Encircling Barad-dûr through seven bitter years of siege.",
      },
      {
        day: 112,
        coords: { x: 1226, y: 728 },
        locationId: "barad-dur",
        status: "active",
        note: "Narsil blazes as Sauron is driven down toward Mount Doom.",
      },
      {
        day: 118,
        coords: { x: 1180, y: 742 },
        locationId: "mount-doom",
        status: "fallen",
        statusTag: "King Falls",
        note: "High King Elendil falls overthrowing Sauron; Narsil shatters beneath him.",
      },
      {
        day: 120,
        coords: { x: 1180, y: 742 },
        locationId: "mount-doom",
        status: "triumph",
        statusTag: "Narsil",
        note: "Elendil's sacrifice breaks the Dark Lord's power at the end of the Age.",
      },
    ],
  },
  {
    id: "men-gondor",
    name: "Dúnedain of Gondor (Isildur & Anárion)",
    shortLabel: "Men of Gondor",
    kind: "men",
    kindLabel: "Men",
    color: "#4a4888",
    badge: "MG",
    keyframes: [
      {
        day: 0,
        coords: { x: 1048, y: 746 },
        locationId: "osgiliath",
        status: "active",
        note: "As Minas Ithil falls, Isildur sails north while Anárion holds Osgiliath.",
      },
      {
        day: 25,
        coords: { x: 1018, y: 748 },
        locationId: "minas-tirith",
        status: "active",
        note: "Anárion defends Minas Anor and drives Mordor's vanguard across Anduin.",
      },
      {
        day: 52,
        coords: { x: 1048, y: 734 },
        locationId: "osgiliath",
        status: "active",
        note: "Gondor's legions muster along the Anduin to join the northern kings.",
      },
      {
        day: 70,
        coords: { x: 1078, y: 656 },
        locationId: "black-gate",
        status: "active",
        note: "Anárion & Isildur unite Gondor's hosts with Elendil and Gil-galad at Dagorlad.",
      },
      {
        day: 78,
        coords: { x: 1236, y: 732 },
        locationId: "barad-dur",
        status: "active",
        note: "Gondor's Men hold the southern siege works before Barad-dûr.",
      },
      {
        day: 108,
        coords: { x: 1236, y: 732 },
        locationId: "barad-dur",
        status: "fallen",
        statusTag: "Anárion†",
        note: "In S.A. 3440 Anárion is slain by a stone cast from the Dark Tower.",
      },
      {
        day: 118,
        coords: { x: 1190, y: 742 },
        locationId: "mount-doom",
        status: "triumph",
        statusTag: "One Ring",
        note: "Isildur cuts the One Ring from Sauron's hand with Narsil's broken blade.",
      },
      {
        day: 120,
        coords: { x: 1190, y: 742 },
        locationId: "mount-doom",
        status: "triumph",
        statusTag: "One Ring",
        note: "Claiming the Ring as weregild for Elendil & Anárion, Isildur keeps it.",
      },
    ],
  },
  {
    id: "durins-folk",
    name: "Durin's Folk of Khazad-dûm",
    shortLabel: "Dwarves",
    kind: "dwarves",
    kindLabel: "Dwarves",
    color: "#8b531f",
    badge: "DW",
    keyframes: [
      {
        day: 0,
        coords: { x: 774, y: 424 },
        locationId: "moria",
        status: "active",
        note: "King Durin IV prepares the warriors of Khazad-dûm beneath the mountains.",
      },
      {
        day: 48,
        coords: { x: 774, y: 424 },
        locationId: "moria",
        status: "active",
        note: "Durin's Folk muster at the East Gate as the Alliance nears the passes.",
      },
      {
        day: 56,
        coords: { x: 782, y: 428 },
        locationId: "moria",
        status: "active",
        note: "Dwarves sally out of Moria to march beside High Elves and Men.",
      },
      {
        day: 61,
        coords: { x: 842, y: 454 },
        locationId: "lothlorien",
        status: "active",
        note: "Marching south down the Vales of Anduin toward Mordor.",
      },
      {
        day: 70,
        coords: { x: 1088, y: 648 },
        locationId: "black-gate",
        status: "active",
        note: "Moria's heavy axes shatter Orc and Troll vanguard lines at Dagorlad.",
      },
      {
        day: 78,
        coords: { x: 1244, y: 726 },
        locationId: "barad-dur",
        status: "active",
        note: "Durin's sappers and axemen press the seven-year siege of Barad-dûr.",
      },
      {
        day: 120,
        coords: { x: 1200, y: 734 },
        locationId: "mount-doom",
        status: "triumph",
        note: "Sauron cast down, Durin's Folk return in honor to Khazad-dûm.",
      },
    ],
  },
  {
    id: "sauron-host",
    name: "Sauron's Host (Mordor)",
    shortLabel: "Sauron's Host",
    kind: "shadow",
    kindLabel: "Shadow",
    color: "#8f241d",
    badge: "SH",
    keyframes: [
      {
        day: 0,
        coords: { x: 1236, y: 722 },
        locationId: "barad-dur",
        status: "active",
        note: "Sauron strikes first from Barad-dûr before the realms in exile can unite.",
      },
      {
        day: 8,
        coords: { x: 1094, y: 752 },
        locationId: "minas-morgul",
        status: "active",
        note: "Storming Minas Ithil and burning the White Tree in S.A. 3429.",
      },
      {
        day: 25,
        coords: { x: 1064, y: 744 },
        status: "active",
        note: "Raiding across the Anduin until Anárion holds Osgiliath.",
      },
      {
        day: 52,
        coords: { x: 1098, y: 664 },
        locationId: "black-gate",
        status: "active",
        note: "Orcs, Trolls, Easterlings, Haradrim & Nazgûl muster before Udûn.",
      },
      {
        day: 70,
        coords: { x: 1094, y: 646 },
        locationId: "black-gate",
        status: "split",
        statusTag: "Routed",
        note: "Broken on Dagorlad, Sauron's host retreats behind the Black Gate.",
      },
      {
        day: 78,
        coords: { x: 1236, y: 722 },
        locationId: "barad-dur",
        status: "captive",
        statusTag: "Besieged",
        note: "Pinned inside Barad-dûr through seven years of relentless siege.",
      },
      {
        day: 112,
        coords: { x: 1212, y: 730 },
        locationId: "barad-dur",
        status: "active",
        note: "Forced out at last, Sauron fights his way toward Orodruin.",
      },
      {
        day: 118,
        coords: { x: 1185, y: 736 },
        locationId: "mount-doom",
        status: "fallen",
        statusTag: "Overthrown",
        note: "Cast down by Gil-galad & Elendil as Isildur cuts the Ring from his hand.",
      },
      {
        day: 120,
        coords: { x: 1185, y: 736 },
        locationId: "mount-doom",
        status: "fallen",
        statusTag: "Defeated",
        note: "His form ruined, Sauron's spirit flees into the dark until the Third Age.",
      },
    ],
  },
];

const LAST_ALLIANCE_PLAYBACK_BANDS: ReadonlyArray<readonly [number, number]> = [
  [28, 3.2], // S.A. 3429–3431: Minas Ithil, alliance formation, Weathertop -> Rivendell
  [48, 8.0], // S.A. 3431–3434: Three-year stay & forging at Imladris
  [65, 2.6], // S.A. 3434: Moria, Lórien, Greenwood convergence
  [76, 1.5], // S.A. 3434: Battle of Dagorlad
  [112, 8.5], // S.A. 3434–3440: Seven-year Siege of Barad-dûr
  [Infinity, 1.2], // S.A. 3441: Duel on Mount Doom & Isildur takes the Ring
];

const LAST_ALLIANCE_HEADLINES: ReadonlyArray<readonly [number, string]> = [
  [
    10,
    "Sauron burns Minas Ithil while Anárion defends Osgiliath and Isildur sails north.",
  ],
  [
    20,
    "High King Gil-galad and High King Elendil form the Last Alliance of Elves and Men.",
  ],
  [30, "High Elves of Lindon join Elendil's Northern Dúnedain at Weathertop."],
  [
    50,
    "Hosted by Elrond at Imladris, Elves and Men forge spears and armor for three years.",
  ],
  [
    64,
    "Durin's Folk sally from Khazad-dûm as Silvan Elves march from Lórien and Greenwood.",
  ],
  [
    76,
    "Allied Elves, Men, and Dwarves shatter Sauron's host on the Battle Plain of Dagorlad.",
  ],
  [
    113,
    "For seven bitter years the Last Alliance besieges the Dark Tower of Barad-dûr.",
  ],
  [
    Infinity,
    "On Orodruin, Gil-galad and Elendil cast down Sauron and Isildur claims the One Ring.",
  ],
];

const LAST_ALLIANCE_DATE_BANDS: ReadonlyArray<readonly [number, string]> = [
  [10, "S.A. 3429"],
  [20, "S.A. 3430"],
  [30, "S.A. 3431"],
  [40, "S.A. 3432"],
  [50, "S.A. 3433"],
  [75, "S.A. 3434"],
  [82, "S.A. 3435"],
  [89, "S.A. 3436"],
  [96, "S.A. 3437"],
  [102, "S.A. 3438"],
  [108, "S.A. 3439"],
  [114, "S.A. 3440"],
  [Infinity, "S.A. 3441"],
];

function formatLastAllianceDate(day: number): string {
  const clamped = clamp(day, 0, LAST_ALLIANCE_MAX_DAY);
  return (
    LAST_ALLIANCE_DATE_BANDS.find(([maxDay]) => clamped < maxDay)?.[1] ??
    "S.A. 3441"
  );
}

const KINGS_PEACE_MAX_DAY = 120;

const KINGS_PEACE_MILESTONES: TimelineMilestone[] = [
  {
    day: 0,
    label: "May–Jul 3019",
    title: "Coronation of King Elessar",
    shortTitle: "Minas Tirith",
    locationId: "minas-tirith",
    note: "Aragorn is crowned beneath the newly bloomed White Tree, weds Arwen Undómiel, and frees Mordor's thralls to Lake Núrnen.",
  },
  {
    day: 20,
    label: "Aug 3019",
    title: "Oath Renewed at Edoras",
    shortTitle: "Edoras",
    locationId: "edoras",
    note: "After escorting King Théoden's bier home, King Elessar and King Éomer renew the Oath of Eorl in lasting peace.",
  },
  {
    day: 30,
    label: "Aug 3019",
    title: "Aglarond & Restored Isengard",
    shortTitle: "Isengard",
    locationId: "isengard",
    note: "Gimli becomes Lord of the Glittering Caves, and Elessar entrusts Orthanc's restored orchard to Treebeard.",
  },
  {
    day: 46,
    label: "Sep–Oct 3019",
    title: "Homeward via Rivendell & Bree",
    shortTitle: "Rivendell",
    locationId: "rivendell",
    note: "Gandalf and the Hobbits rest beside Bilbo in the Hall of Fire, while Galadriel & Celeborn cleanse Dol Guldur.",
  },
  {
    day: 64,
    label: "Nov 3019–20",
    title: "Scouring & Year of Plenty",
    shortTitle: "Hobbiton",
    locationId: "hobbiton",
    note: "After the Battle of Bywater, Samwise plants Galadriel's mallorn seed and Elessar decrees the Shire a Free Land.",
  },
  {
    day: 84,
    label: "Sep 29, 3021",
    title: "Sailing from the Grey Havens",
    shortTitle: "Grey Havens",
    locationId: "grey-havens",
    note: "Elrond, Galadriel, Gandalf, Bilbo, and Frodo sail into the West along the Straight Road, ending the Third Age.",
  },
  {
    day: 102,
    label: "F.A. 15–61",
    title: "Annúminas & Mithril Gates",
    shortTitle: "Reunited Realm",
    locationId: "erebor",
    note: "King Elessar rebuilds Annúminas and Osgiliath; Gimli's Dwarves forge new mithril gates and Legolas's Elves garden Ithilien.",
  },
  {
    day: 118,
    label: "F.A. 120",
    title: "End of Elessar's Reign",
    shortTitle: "Passing West",
    locationId: "grey-havens",
    note: "After 120 years of peace, Elessar passes the crown to Eldarion; Legolas builds a grey ship and sails West with Gimli.",
  },
];

const KINGS_PEACE_TRACKS: TimelineTrack[] = [
  {
    id: "elessar-arwen",
    name: "King Elessar & Arwen",
    shortLabel: "King Elessar",
    kind: "men",
    kindLabel: "Men",
    color: "#315382",
    badge: "KE",
    keyframes: [
      {
        day: 0,
        coords: { x: 1018, y: 748 },
        locationId: "minas-tirith",
        status: "triumph",
        note: "Crowned in Minas Tirith, Elessar weds Arwen, pardons foes, and frees Lake Núrnen's thralls.",
      },
      {
        day: 20,
        coords: { x: 856, y: 678 },
        locationId: "edoras",
        status: "triumph",
        note: "Escorting Théoden's funeral train; renewing the Oath of Eorl with Éomer.",
      },
      {
        day: 27,
        coords: { x: 782, y: 655 },
        locationId: "helms-deep",
        status: "triumph",
        note: "Confirming Gimli as Lord of the Glittering Caves of Aglarond.",
      },
      {
        day: 33,
        coords: { x: 742, y: 582 },
        locationId: "isengard",
        status: "triumph",
        note: "Granting the Treegarth of Orthanc to Treebeard before turning south.",
      },
      {
        day: 64,
        coords: { x: 1048, y: 746 },
        locationId: "osgiliath",
        status: "triumph",
        note: "Rebuilding Osgiliath's domes and granting Ithilien to Faramir & Éowyn.",
      },
      {
        day: 102,
        coords: { x: 425, y: 278 },
        status: "triumph",
        note: "Rebuilding Annúminas by Lake Evendim and protecting the Shire's borders.",
      },
      {
        day: 120,
        coords: { x: 1018, y: 748 },
        locationId: "minas-tirith",
        status: "triumph",
        statusTag: "120 Years",
        note: "Passing the Winged Crown peacefully to his son Eldarion in F.A. 120.",
      },
    ],
  },
  {
    id: "gandalf-peace",
    name: "Gandalf the White",
    shortLabel: "Mithrandir",
    kind: "wizard",
    kindLabel: "Wizard",
    color: "#b68627",
    badge: "G",
    keyframes: [
      {
        day: 0,
        coords: { x: 1012, y: 742 },
        locationId: "minas-tirith",
        status: "triumph",
        note: "Crowns King Elessar and finds the sapling of the White Tree on Mindolluin.",
      },
      {
        day: 20,
        coords: { x: 850, y: 672 },
        locationId: "edoras",
        status: "active",
        note: "Riding homeward beside Théoden's bier through Rohan.",
      },
      {
        day: 33,
        coords: { x: 736, y: 582 },
        locationId: "isengard",
        status: "active",
        note: "Parting from Treebeard and King Elessar at the restored Ring of Isengard.",
      },
      {
        day: 46,
        coords: { x: 725, y: 326 },
        locationId: "rivendell",
        status: "active",
        note: "Tarrying with Elrond and Bilbo before riding toward Bree.",
      },
      {
        day: 56,
        coords: { x: 492, y: 364 },
        locationId: "bree",
        status: "active",
        note: "Turning aside near Bree to speak long with Tom Bombadil.",
      },
      {
        day: 84,
        coords: { x: 278, y: 332 },
        locationId: "grey-havens",
        status: "triumph",
        statusTag: "Narya West",
        note: "Bearing Narya, the Ring of Fire, into the West with the Ring-bearers.",
      },
      {
        day: 120,
        coords: { x: 278, y: 332 },
        locationId: "grey-havens",
        status: "triumph",
        statusTag: "Undying Lands",
        note: "His errand in Middle-earth complete, Mithrandir passes beyond the Sea.",
      },
    ],
  },
  {
    id: "shire-return",
    name: "Frodo, Sam, Merry & Pippin",
    shortLabel: "Hobbits",
    kind: "hobbits",
    kindLabel: "Hobbits",
    color: "#587236",
    badge: "SH",
    keyframes: [
      {
        day: 0,
        coords: { x: 1026, y: 740 },
        locationId: "minas-tirith",
        status: "triumph",
        note: "Honored on Cormallen and at Elessar's coronation in Minas Tirith.",
      },
      {
        day: 20,
        coords: { x: 864, y: 672 },
        locationId: "edoras",
        status: "active",
        note: "Riding north beside Théoden's bier and Arwen's escort.",
      },
      {
        day: 33,
        coords: { x: 748, y: 576 },
        locationId: "isengard",
        status: "active",
        note: "Parting ways with Legolas, Gimli, and King Elessar at Orthanc.",
      },
      {
        day: 46,
        coords: { x: 725, y: 338 },
        locationId: "rivendell",
        status: "active",
        note: "Resting beside Bilbo in Rivendell's Hall of Fire in autumn T.A. 3019.",
      },
      {
        day: 55,
        coords: { x: 518, y: 342 },
        locationId: "bree",
        status: "active",
        note: "Telling amazed Barliman Butterbur that Strider is High King.",
      },
      {
        day: 64,
        coords: { x: 432, y: 344 },
        locationId: "hobbiton",
        status: "triumph",
        note: "Winning the Battle of Bywater and planting Galadriel's mallorn seed.",
      },
      {
        day: 84,
        coords: { x: 278, y: 348 },
        locationId: "grey-havens",
        status: "split",
        statusTag: "Frodo Sails",
        note: "Frodo & Bilbo sail West with Gandalf; Sam returns as Mayor for seven terms.",
      },
      {
        day: 112,
        coords: { x: 278, y: 348 },
        locationId: "grey-havens",
        status: "triumph",
        statusTag: "F.A. 61",
        note: "After long years in the Shire, Samwise follows across Belegaer.",
      },
      {
        day: 120,
        coords: { x: 432, y: 344 },
        locationId: "hobbiton",
        status: "triumph",
        note: "Merry and Pippin's lineage flourishes in the Free Land of the Shire.",
      },
    ],
  },
  {
    id: "elven-keepers",
    name: "Elrond, Galadriel & Celeborn",
    shortLabel: "High Elves",
    kind: "elves",
    kindLabel: "Elves",
    color: "#1a6d70",
    badge: "EL",
    keyframes: [
      {
        day: 0,
        coords: { x: 842, y: 446 },
        locationId: "lothlorien",
        status: "active",
        note: "Having repelled Mordor's assaults, Galadriel & Celeborn cross the Anduin.",
      },
      {
        day: 18,
        coords: { x: 985, y: 458 },
        locationId: "dol-guldur",
        status: "triumph",
        note: "Galadriel throws down Dol Guldur's walls; Mirkwood blooms as Eryn Lasgalen.",
      },
      {
        day: 46,
        coords: { x: 842, y: 446 },
        locationId: "lothlorien",
        status: "active",
        note: "As Nenya's power fades, Galadriel prepares to cross the mountains west.",
      },
      {
        day: 68,
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        status: "active",
        note: "Elrond, Galadriel, and Bilbo unite for the final journey to the Sea.",
      },
      {
        day: 84,
        coords: { x: 278, y: 340 },
        locationId: "grey-havens",
        status: "triumph",
        statusTag: "Sails West",
        note: "On Sep 29, T.A. 3021, Keepers of Vilya & Nenya sail from Mithlond with Círdan.",
      },
      {
        day: 120,
        coords: { x: 278, y: 340 },
        locationId: "grey-havens",
        status: "triumph",
        statusTag: "Third Age Ends",
        note: "Celeborn dwells awhile in East Lórien & Rivendell before taking the last ship.",
      },
    ],
  },
  {
    id: "legolas-ithilien",
    name: "Legolas & Elves of Ithilien",
    shortLabel: "Silvan Elves",
    kind: "elves",
    kindLabel: "Elves",
    color: "#2c855e",
    badge: "LE",
    keyframes: [
      {
        day: 0,
        coords: { x: 1024, y: 754 },
        locationId: "minas-tirith",
        status: "triumph",
        note: "Legolas lingers in Gondor beside Gimli after the War of the Ring.",
      },
      {
        day: 27,
        coords: { x: 782, y: 655 },
        locationId: "helms-deep",
        status: "active",
        note: "Visiting the Glittering Caves of Aglarond to keep his pledge to Gimli.",
      },
      {
        day: 33,
        coords: { x: 742, y: 582 },
        locationId: "isengard",
        status: "active",
        note: "Walking Fangorn Forest with Gimli before turning south to Ithilien.",
      },
      {
        day: 64,
        coords: { x: 1072, y: 742 },
        status: "triumph",
        statusTag: "Ithilien",
        note: "Leading Silvan Elves from Greenwood to make Ithilien the fairest garden of Gondor.",
      },
      {
        day: 108,
        coords: { x: 1072, y: 742 },
        status: "triumph",
        statusTag: "Ithilien",
        note: "Serving alongside Faramir and Éowyn through a century of Fourth Age peace.",
      },
      {
        day: 120,
        coords: { x: 278, y: 356 },
        locationId: "grey-havens",
        status: "triumph",
        statusTag: "F.A. 120",
        note: "After Elessar's passing, Legolas builds a grey ship and sails West with Gimli.",
      },
    ],
  },
  {
    id: "gimli-dwarves",
    name: "Gimli & Dwarves of Erebor",
    shortLabel: "Dwarves",
    kind: "dwarves",
    kindLabel: "Dwarves",
    color: "#8b531f",
    badge: "DW",
    keyframes: [
      {
        day: 0,
        coords: { x: 1010, y: 756 },
        locationId: "minas-tirith",
        status: "triumph",
        note: "Gimli stands in honor at King Elessar's coronation before the shattered Gate.",
      },
      {
        day: 27,
        coords: { x: 782, y: 662 },
        locationId: "helms-deep",
        status: "triumph",
        note: "Named Lord of the Glittering Caves of Aglarond.",
      },
      {
        day: 56,
        coords: { x: 1185, y: 215 },
        locationId: "erebor",
        status: "active",
        note: "Gathering master Dwarven smiths from the Lonely Mountain.",
      },
      {
        day: 96,
        coords: { x: 1018, y: 756 },
        locationId: "minas-tirith",
        status: "triumph",
        statusTag: "Mithril Gate",
        note: "Forging Minas Tirith's radiant new Great Gate of mithril and steel.",
      },
      {
        day: 120,
        coords: { x: 278, y: 364 },
        locationId: "grey-havens",
        status: "triumph",
        statusTag: "Elf-friend",
        note: "In F.A. 120, Gimli Elf-friend sails across the Sea alongside Legolas.",
      },
    ],
  },
];

const KINGS_PEACE_PLAYBACK_BANDS: ReadonlyArray<readonly [number, number]> = [
  [35, 2.2],
  [88, 2.4],
  [Infinity, 2.0],
];

const KINGS_PEACE_HEADLINES: ReadonlyArray<readonly [number, string]> = [
  [
    18,
    "King Elessar is crowned, weds Arwen, frees Mordor's thralls, and renews Rohan's oath.",
  ],
  [
    38,
    "Gimli claims Aglarond, Treebeard tends Isengard, and Galadriel purges Dol Guldur.",
  ],
  [
    60,
    "The Hobbits rest with Bilbo at Rivendell and return through Bree to a changed Shire.",
  ],
  [
    82,
    "Samwise replants the Shire under King Elessar's protection in the Year of Plenty.",
  ],
  [
    96,
    "On Sep 29, T.A. 3021, the Keepers of the Three and Ring-bearers sail from Grey Havens.",
  ],
  [
    Infinity,
    "Through 120 years of peace, Annúminas and Minas Tirith flourish before Legolas & Gimli sail West.",
  ],
];

const KINGS_PEACE_DATE_BANDS: ReadonlyArray<readonly [number, string]> = [
  [16, "May–Jul, T.A. 3019"],
  [36, "Aug, T.A. 3019"],
  [56, "Sep–Oct, T.A. 3019"],
  [76, "Nov T.A. 3019 – 3020"],
  [94, "Sep 29, T.A. 3021"],
  [114, "F.A. 15 – 61"],
  [Infinity, "F.A. 120"],
];

function formatKingsPeaceDate(day: number): string {
  const clamped = clamp(day, 0, KINGS_PEACE_MAX_DAY);
  return (
    KINGS_PEACE_DATE_BANDS.find(([maxDay]) => clamped < maxDay)?.[1] ??
    "F.A. 120"
  );
}

const WAR_PLAYBACK_RATE_BANDS: ReadonlyArray<
  readonly [maxDayExclusive: number, daysPerSec: number]
> = [
  [10, 1.05], // Sep 23 – Oct 3: Bag End -> Bree -> Weathertop approach
  [17, 0.65], // Oct 3 – Oct 10: Weathertop ambush
  [28, 1.15], // Oct 10 – Oct 21: Flight to the Ford -> Rivendell
  [90, 7.5], // Oct 21 – Dec 23: Stationary Council & autumn/winter stay at Rivendell
  [110, 1.35], // Dec 23 – Jan 13: Fellowship departs Rivendell toward Caradhras
  [118, 0.7], // Jan 13 – Jan 21: Moria, Bridge of Khazad-dûm -> Lothlórien
  [142, 3.5], // Jan 21 – Feb 15: Rest in Lothlórien & Celebdil duel
  [151, 1.0], // Feb 15 – Feb 24: Sailing down the Great River Anduin
  [181.5, 0.45], // Feb 24 – Mar 24: Breaking of Fellowship through Siege of Gondor
  [Infinity, 0.2], // Mar 25 – Mar 26: Morannon, Mount Doom, Golden Dawn & Eagle rescue
];

const WAR_HEADLINE_BANDS: ReadonlyArray<
  readonly [maxDayExclusive: number, text: string]
> = [
  [13, "Hobbits flee through the Shire & Bree while Nazgûl ride west."],
  [27, "Racing toward the Ford of Bruinen against the Morgul-poison."],
  [92, "Elrond's council convenes in Imladris as scouts range Eriador."],
  [112, "The Nine Walkers brave Caradhras and enter the dark of Moria."],
  [143, "Grieving Gandalf's fall, the Company rests in Lothlórien."],
  [153, "Sailing south down the Great River Anduin toward Rauros."],
  [160, "The Fellowship breaks: war erupts across Rohan & Fangorn."],
  [
    167,
    "Isengard falls and Gondor lights the warning beacons across the ridges.",
  ],
  [172, "The Dawnless Day covers the West as armies converge on Minas Tirith."],
  [
    182,
    "While Gondor wins Pelennor Fields, Frodo and Sam crawl across Gorgoroth.",
  ],
  [
    Infinity,
    "At the Black Gate and Mount Doom, the Third Age reaches its final hour.",
  ],
];

function formatWarOfTheRingDay(day: number): string {
  const whole = Math.round(clamp(day, TIMELINE_START_DAY, TIMELINE_MAX_DAY));
  for (const seg of TIMELINE_MONTH_SEGMENTS) {
    if (whole >= seg.startDay && whole < seg.startDay + seg.length) {
      const dom = seg.firstDayOfMonth + (whole - seg.startDay);
      return `${seg.month} ${dom}, T.A. ${seg.year}`;
    }
  }
  return "Mar 26, T.A. 3019";
}

interface JourneyStopSpec {
  title: string;
  shortTitle?: string;
  date: string;
  coords: Point;
  locationId?: string;
  chapter: string;
  note: string;
  status?: TimelinePartyStatus;
  statusTag?: string;
}

interface JourneyTimelineSpec {
  id: TimelineEraId;
  title: string;
  subtitle: string;
  span: string;
  travelers: string;
  summary: string;
  characterIds: string[];
  crestFaction: Faction;
  cartoucheLabel: string;
  trackId: TimelinePartyId;
  shortLabel: string;
  kind: TimelineMarkerKind;
  kindLabel: string;
  color: string;
  badge: string;
  stops: JourneyStopSpec[];
}

const JOURNEY_STEP_DAYS = 10;
const NEUTRAL_ATMOSPHERE = {
  shadowSpread: 0,
  dawnRadiance: 0,
  beaconWaveProgress: 0,
  eagleFlightProgress: 0,
};

function createJourneyTimeline(spec: JourneyTimelineSpec): TimelineEraConfig {
  const maxDay = Math.max(0, (spec.stops.length - 1) * JOURNEY_STEP_DAYS);
  const lastIdx = spec.stops.length - 1;
  return {
    id: spec.id,
    scope: "journey",
    title: spec.title,
    subtitle: spec.subtitle,
    span: spec.span,
    roleLabel: "Smaller Timeline",
    travelers: spec.travelers,
    summary: spec.summary,
    characterIds: spec.characterIds,
    crestFaction: spec.crestFaction,
    cartoucheLabel: spec.cartoucheLabel,
    maxDay,
    milestoneWindow: JOURNEY_STEP_DAYS / 2,
    partySectionTitle: "Travelers",
    overviewNote: spec.travelers,
    tracks: [
      {
        id: spec.trackId,
        name: spec.title,
        shortLabel: spec.shortLabel,
        kind: spec.kind,
        kindLabel: spec.kindLabel,
        color: spec.color,
        badge: spec.badge,
        keyframes: spec.stops.map((stop, idx) => ({
          day: idx * JOURNEY_STEP_DAYS,
          coords: stop.coords,
          locationId: stop.locationId,
          status: stop.status ?? (idx === lastIdx ? "triumph" : "active"),
          statusTag: stop.statusTag,
          note: stop.note,
        })),
      },
    ],
    milestones: spec.stops.map((stop, idx) => ({
      day: idx * JOURNEY_STEP_DAYS,
      label: stop.date,
      title: stop.title,
      shortTitle: stop.shortTitle,
      chapter: stop.chapter,
      locationId: stop.locationId,
      note: stop.note,
    })),
    battlePeaks: [],
    playbackBands: [[Infinity, 2.6]],
    headlineBands: [[Infinity, spec.summary]],
    formatDate: (day) => {
      const clamped = clamp(day, 0, maxDay);
      const idx = clamp(
        Math.ceil((clamped - JOURNEY_STEP_DAYS / 2) / JOURNEY_STEP_DAYS),
        0,
        lastIdx,
      );
      return spec.stops[idx]!.date;
    },
    evaluateAtmosphere: () => NEUTRAL_ATMOSPHERE,
  };
}

const SMALLER_TIMELINES: TimelineEraConfig[] = [
  createJourneyTimeline({
    id: "bilbo-thorin",
    title: "Bilbo & Thorin's Company",
    subtitle: "There and Back Again",
    span: "Apr – Nov T.A. 2941",
    travelers: "Bilbo Baggins, Gandalf & Thirteen Dwarves",
    summary:
      "The unexpected journey across Wilderland to reclaim the Lonely Mountain from Smaug the Dragon.",
    characterIds: [
      "bilbo",
      "gandalf",
      "thorin",
      "balin",
      "dwalin",
      "fili",
      "kili",
      "dori",
      "nori",
      "ori",
      "oin",
      "gloin",
      "bifur",
      "bofur",
      "bombur",
      "beorn",
    ],
    crestFaction: "dwarves",
    cartoucheLabel: "QUEST OF EREBOR · TA 2941",
    trackId: "bilbo-thorin",
    shortLabel: "Thorin's Co.",
    kind: "dwarves",
    kindLabel: "Company",
    color: "#8a5a2b",
    badge: "BT",
    stops: [
      {
        title: "Bag End, Hobbiton",
        shortTitle: "Bag End",
        date: "Apr 27, 2941",
        coords: { x: 432, y: 344 },
        locationId: "hobbiton",
        chapter: "An Unexpected Party",
        note: "Bilbo rushes down the lane without his pocket-handkerchief to catch up with Thorin's company.",
      },
      {
        title: "Rivendell",
        date: "Jun 2941",
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        chapter: "A Short Rest",
        note: "Elrond reads the hidden moon-letters on Thrór's map of the Lonely Mountain.",
      },
      {
        title: "High Pass & Goblin-town",
        shortTitle: "Goblin-town",
        date: "Jul 2941",
        coords: { x: 772, y: 316 },
        chapter: "Riddles in the Dark",
        note: "Separated in the Goblin tunnels beneath the Misty Mountains, Bilbo finds the One Ring.",
      },
      {
        title: "Mirkwood & Elvenking's Halls",
        shortTitle: "Elvenking's Halls",
        date: "Aug–Sep 2941",
        coords: { x: 1035, y: 276 },
        locationId: "woodland-realm",
        chapter: "Barrels Out of Bond",
        note: "Bilbo frees the Dwarves from giant spiders and floats them out of Thranduil's halls down the Forest River in wine barrels.",
      },
      {
        title: "Lake-town (Esgaroth)",
        shortTitle: "Lake-town",
        date: "Oct 2941",
        coords: { x: 1192, y: 252 },
        locationId: "laketown",
        chapter: "A Warm Welcome",
        note: "The King under the Mountain is welcomed by Long Lake before marching north to Erebor.",
      },
      {
        title: "Erebor (The Lonely Mountain)",
        shortTitle: "Erebor",
        date: "Oct – Nov 2941",
        coords: { x: 1185, y: 215 },
        locationId: "erebor",
        chapter: "The Clouds Burst",
        note: "Bilbo finds the Secret Door, converses with Smaug, and witnesses the Battle of Five Armies.",
      },
    ],
  }),
  createJourneyTimeline({
    id: "frodo-sam",
    title: "Frodo & Sam",
    subtitle: "The Quest of the Ring",
    span: "Sep T.A. 3018 – Mar T.A. 3019",
    travelers: "Frodo Baggins & Samwise Gamgee",
    summary:
      "The perilous pilgrimage from the green hills of Hobbiton into the fiery heart of Mount Doom.",
    characterIds: ["frodo", "samwise", "gollum"],
    crestFaction: "shire",
    cartoucheLabel: "QUEST OF THE RING · TA 3018–3019",
    trackId: "frodo-sam",
    shortLabel: "Ring-bearers",
    kind: "hobbits",
    kindLabel: "Hobbits",
    color: "#9e2a22",
    badge: "FS",
    stops: [
      {
        title: "Bag End, Hobbiton",
        shortTitle: "Bag End",
        date: "Sep 23, 3018",
        coords: { x: 432, y: 344 },
        locationId: "hobbiton",
        chapter: "A Long-expected Party",
        note: "Frodo departs the Shire at dusk with Sam, Merry, and Pippin to keep the Ring from Hobbiton.",
      },
      {
        title: "The Prancing Pony, Bree",
        shortTitle: "Bree",
        date: "Sep 29, 3018",
        coords: { x: 518, y: 342 },
        locationId: "bree",
        chapter: "At the Sign of the Prancing Pony",
        note: "Strider rescues the Hobbits from a midnight Nazgûl raid and leads them off the main road.",
      },
      {
        title: "Weathertop (Amon Sûl)",
        shortTitle: "Weathertop",
        date: "Oct 6, 3018",
        coords: { x: 592, y: 332 },
        locationId: "weathertop",
        chapter: "A Knife in the Dark",
        note: "The Witch-king wounds Frodo with a Morgul-blade on the ancient hilltop watchtower.",
      },
      {
        title: "Rivendell (Imladris)",
        shortTitle: "Rivendell",
        date: "Oct 20 – Dec 25, 3018",
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        chapter: "The Council of Elrond",
        note: "Healed by Elrond, Frodo claims the Quest and sets out south with eight companions.",
      },
      {
        title: "Mines of Moria",
        shortTitle: "Moria",
        date: "Jan 13–15, 3019",
        coords: { x: 774, y: 424 },
        locationId: "moria",
        chapter: "The Bridge of Khazad-dûm",
        note: "After three days in the dark deeps, the Fellowship loses Gandalf to the Balrog.",
      },
      {
        title: "Lothlórien",
        date: "Jan 17 – Feb 16, 3019",
        coords: { x: 842, y: 446 },
        locationId: "lothlorien",
        chapter: "The Mirror of Galadriel",
        note: "Galadriel grants Frodo the Phial holding the light of Eärendil's star.",
      },
      {
        title: "Amon Hen",
        date: "Feb 26, 3019",
        coords: { x: 955, y: 622 },
        locationId: "amon-hen",
        chapter: "The Breaking of the Fellowship",
        status: "split",
        note: "Frodo resolves to go to Mordor alone, though Sam swims after him into the Anduin.",
      },
      {
        title: "The Dead Marshes",
        shortTitle: "Dead Marshes",
        date: "Mar 1–2, 3019",
        coords: { x: 1038, y: 644 },
        chapter: "The Passage of the Marshes",
        status: "split",
        note: "Guided by Gollum, the two Hobbits thread pale corpse-candles across sunken battlegrounds.",
      },
      {
        title: "The Black Gate (Morannon)",
        shortTitle: "Black Gate",
        date: "Mar 5, 3019",
        coords: { x: 1098, y: 664 },
        locationId: "black-gate",
        chapter: "The Black Gate is Closed",
        status: "split",
        note: "Finding the Morannon impassable, Gollum urges them south along the Mountains of Shadow.",
      },
      {
        title: "Minas Morgul & Cirith Ungol",
        shortTitle: "Cirith Ungol",
        date: "Mar 10–14, 3019",
        coords: { x: 1094, y: 752 },
        locationId: "minas-morgul",
        chapter: "The Stairs of Cirith Ungol",
        status: "split",
        note: "They climb the hidden stair beside the Witch-king's marching army and survive Shelob's lair.",
      },
      {
        title: "Mount Doom (Orodruin)",
        shortTitle: "Mount Doom",
        date: "Mar 25, 3019",
        coords: { x: 1185, y: 736 },
        locationId: "mount-doom",
        chapter: "Mount Doom",
        note: "Sam bears Frodo up the ash slopes; at the Cracks of Doom, the One Ring is unmade.",
      },
    ],
  }),
  createJourneyTimeline({
    id: "three-hunters",
    title: "Aragorn, Legolas & Gimli",
    subtitle: "The Three Hunters",
    span: "Dec T.A. 3018 – Mar T.A. 3019",
    travelers: "Aragorn, Legolas & Gimli",
    summary:
      "From the Fellowship's departure in Rivendell through the breathless pursuit across Rohan to the crowning battles of Gondor.",
    characterIds: ["aragorn", "legolas", "gimli"],
    crestFaction: "gondor",
    cartoucheLabel: "THE THREE HUNTERS · TA 3018–3019",
    trackId: "three-hunters",
    shortLabel: "Three Hunters",
    kind: "men",
    kindLabel: "Men & Allies",
    color: "#2c5b7c",
    badge: "3H",
    stops: [
      {
        title: "Rivendell",
        date: "Dec 25, 3018",
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        chapter: "The Ring Goes South",
        note: "Aragorn sets forth carrying Narsil reforged as Andúril, Flame of the West.",
      },
      {
        title: "Khazad-dûm",
        date: "Jan 15, 3019",
        coords: { x: 774, y: 424 },
        locationId: "moria",
        chapter: "Lothlórien",
        note: "Aragorn takes leadership of the grieving Company as they emerge into Dimrill Dale.",
      },
      {
        title: "Amon Hen",
        date: "Feb 26, 3019",
        coords: { x: 955, y: 622 },
        locationId: "amon-hen",
        chapter: "The Departure of Boromir",
        status: "split",
        note: "After honoring fallen Boromir, the Three Hunters swear to pursue the Orcs west for Merry and Pippin.",
      },
      {
        title: "Fangorn Edge",
        shortTitle: "Fangorn",
        date: "Mar 1, 3019",
        coords: { x: 830, y: 582 },
        locationId: "fangorn",
        chapter: "The White Rider",
        status: "split",
        note: "In Fangorn's eaves, the hunters reunite with Gandalf reborn in dazzling white.",
      },
      {
        title: "Edoras",
        date: "Mar 2, 3019",
        coords: { x: 856, y: 678 },
        locationId: "edoras",
        chapter: "The King of the Golden Hall",
        status: "split",
        note: "Théoden is healed of Saruman's shadow and rides west with the men of Edoras.",
      },
      {
        title: "Helm's Deep",
        date: "Mar 3–4, 3019",
        coords: { x: 782, y: 655 },
        locationId: "helms-deep",
        chapter: "Helm's Deep",
        status: "split",
        note: "Aragorn, Legolas, and Gimli hold the Hornburg wall until the dawn charge breaks Saruman's army.",
      },
      {
        title: "Isengard",
        date: "Mar 5, 3019",
        coords: { x: 742, y: 582 },
        locationId: "isengard",
        chapter: "The Road to Isengard",
        status: "split",
        note: "They find Orthanc flooded and Merry and Pippin feasting amid the ruined gates.",
      },
      {
        title: "Pelargir & Anduin Fleet",
        shortTitle: "Pelargir",
        date: "Mar 13, 3019",
        coords: { x: 964, y: 822 },
        chapter: "The Last Debate",
        status: "split",
        note: "Emerging from the Paths of the Dead, Aragorn captures the Corsair ships to sail north.",
      },
      {
        title: "Minas Tirith",
        date: "Mar 15, 3019",
        coords: { x: 1018, y: 748 },
        locationId: "minas-tirith",
        chapter: "The Battle of the Pelennor Fields",
        status: "split",
        note: "Unfurling Arwen's banner of the White Tree, the Three Hunters turn the tide on the Pelennor.",
      },
      {
        title: "The Black Gate",
        shortTitle: "Black Gate",
        date: "Mar 25, 3019",
        coords: { x: 1098, y: 664 },
        locationId: "black-gate",
        chapter: "The Black Gate Opens",
        note: "Aragorn leads six thousand men to the Morannon to buy Frodo his final hour.",
      },
    ],
  }),
  createJourneyTimeline({
    id: "gandalf",
    title: "Gandalf",
    subtitle: "The Grey & White Rider",
    span: "T.A. 3018 – Mar T.A. 3019",
    travelers: "Gandalf (Mithrandir)",
    summary:
      "The wizard's tireless rides across Eriador, Moria's abyss, Rohan's muster, and Gondor's siege.",
    characterIds: ["gandalf"],
    crestFaction: "free-peoples",
    cartoucheLabel: "THE WHITE RIDER · TA 3018–3019",
    trackId: "gandalf",
    shortLabel: "Mithrandir",
    kind: "wizard",
    kindLabel: "Wizard",
    color: "#b68627",
    badge: "G",
    stops: [
      {
        title: "Hobbiton",
        date: "Apr 12, 3018",
        coords: { x: 432, y: 344 },
        locationId: "hobbiton",
        chapter: "The Shadow of the Past",
        note: "Gandalf casts Bilbo's ring into Bag End's hearth, revealing the fiery Black Speech script.",
      },
      {
        title: "Isengard",
        date: "Jul 10, 3018",
        coords: { x: 742, y: 582 },
        locationId: "isengard",
        chapter: "The Council of Elrond",
        note: "Betrayed and imprisoned atop Orthanc until Gwaihir the Eagle bears him free.",
      },
      {
        title: "Rivendell",
        date: "Oct 18, 3018",
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        chapter: "Many Meetings",
        note: "Awaits Frodo's arrival at the ford and counsels the Nine Walkers south.",
      },
      {
        title: "Bridge of Khazad-dûm",
        shortTitle: "Khazad-dûm",
        date: "Jan 15, 3019",
        coords: { x: 774, y: 424 },
        locationId: "moria",
        chapter: "The Bridge of Khazad-dûm",
        status: "fallen",
        statusTag: "Abyss",
        note: "Shatters the bridge beneath the Balrog and battles from deepest stone to Zirakzigil's peak.",
      },
      {
        title: "Lothlórien",
        date: "Feb 17, 3019",
        coords: { x: 842, y: 446 },
        locationId: "lothlorien",
        chapter: "The White Rider",
        note: "Borne from the mountaintop by Gwaihir, Gandalf is clothed in white by Galadriel.",
      },
      {
        title: "Edoras & Helm's Deep",
        shortTitle: "Helm's Deep",
        date: "Mar 2–4, 3019",
        coords: { x: 782, y: 655 },
        locationId: "helms-deep",
        chapter: "Helm's Deep",
        note: "Breaks Saruman's hold over Théoden and arrives at dawn to turn the Battle of the Hornburg.",
      },
      {
        title: "Minas Tirith",
        date: "Mar 9–15, 3019",
        coords: { x: 1018, y: 748 },
        locationId: "minas-tirith",
        chapter: "The Siege of Gondor",
        note: "Rides Shadowfax nonstop from Isengard, rallying Gondor's defenders against the Witch-king.",
      },
      {
        title: "The Black Gate",
        shortTitle: "Black Gate",
        date: "Mar 25, 3019",
        coords: { x: 1098, y: 664 },
        locationId: "black-gate",
        chapter: "The Field of Cormallen",
        note: "Stands beside Aragorn at the Morannon, then flies with Eagles to pluck Frodo and Sam from Gorgoroth.",
      },
    ],
  }),
  createJourneyTimeline({
    id: "merry-pippin",
    title: "Merry & Pippin",
    subtitle: "Across Rohan & Gondor",
    span: "Sep T.A. 3018 – Mar T.A. 3019",
    travelers: "Meriadoc Brandybuck & Peregrin Took",
    summary:
      "From stolen mushrooms in the Shire to waking the Ents of Fangorn and fighting at the great battles of Men.",
    characterIds: ["merry", "pippin"],
    crestFaction: "rohan",
    cartoucheLabel: "MERRY & PIPPIN · TA 3018–3019",
    trackId: "merry-pippin",
    shortLabel: "Shire-folk",
    kind: "hobbits",
    kindLabel: "Hobbits",
    color: "#587236",
    badge: "MP",
    stops: [
      {
        title: "Hobbiton",
        date: "Sep 23, 3018",
        coords: { x: 432, y: 344 },
        locationId: "hobbiton",
        chapter: "A Conspiracy Unmasked",
        note: "Merry and Pippin join Frodo's flight from the Shire after uncovering the Ring's secret.",
      },
      {
        title: "Rivendell",
        date: "Dec 25, 3018",
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        chapter: "The Ring Goes South",
        note: "Insisting on loyalty over wisdom, both young Hobbits win places in the Fellowship.",
      },
      {
        title: "Amon Hen",
        date: "Feb 26, 3019",
        coords: { x: 955, y: 622 },
        locationId: "amon-hen",
        chapter: "The Uruk-hai",
        status: "captive",
        statusTag: "Captive",
        note: "Captured by Uruk-hai after Boromir's heroic last stand and carried northwest across Rohan.",
      },
      {
        title: "Fangorn Forest",
        shortTitle: "Fangorn",
        date: "Feb 29, 3019",
        coords: { x: 822, y: 572 },
        locationId: "fangorn",
        chapter: "Treebeard",
        status: "split",
        note: "Escaping Éomer's ambush, they meet Treebeard and stir the Ents into war.",
      },
      {
        title: "Isengard",
        date: "Mar 3, 3019",
        coords: { x: 742, y: 582 },
        locationId: "isengard",
        chapter: "Flotsam and Jetsam",
        status: "split",
        note: "Witness the drowning of Orthanc and guard the shattered gates until Théoden arrives.",
      },
      {
        title: "Edoras",
        date: "Mar 7, 3019",
        coords: { x: 856, y: 678 },
        locationId: "edoras",
        chapter: "The Muster of Rohan",
        status: "split",
        note: "Pippin rides with Gandalf to Minas Tirith while Merry swears sword-service to Théoden.",
      },
      {
        title: "Minas Tirith",
        date: "Mar 15, 3019",
        coords: { x: 1018, y: 748 },
        locationId: "minas-tirith",
        chapter: "The Battle of the Pelennor Fields",
        note: "Pippin saves Faramir from Denethor's pyre; Merry helps Éowyn bring down the Witch-king.",
      },
    ],
  }),
];

export const TIMELINE_ERAS: TimelineEraConfig[] = [
  {
    id: "westernesse",
    scope: "era",
    title: "Rise & Exile of Westernesse",
    subtitle: "Star-Isle Voyages, Akallabêth & Nine Ships",
    span: "S.A. 600–3320",
    roleLabel: "Westernesse",
    travelers:
      "Aldarion, Tar-Minastir, Ar-Pharazôn, Elendil, Isildur & Anárion",
    summary:
      "From Rómenna's shipyards and victory on the Gwathló to Ar-Pharazôn's pride at Umbar, the Downfall beneath Belegaer, and Elendil's Nine Ships founding Arnor and Gondor.",
    characterIds: [
      "elendil",
      "isildur",
      "anarion",
      "gil-galad",
      "elrond",
      "sauron",
      "aragorn",
    ],
    crestFaction: "gondor",
    cartoucheLabel: "WESTERNESSE PROLOGUE · SA 600–3320",
    maxDay: WESTERNESSE_MAX_DAY,
    milestoneWindow: 4.5,
    partySectionTitle: "Fleets & Voyagers",
    overviewNote: "Belegaer & Exile Realms",
    tracks: WESTERNESSE_TRACKS,
    milestones: WESTERNESSE_MILESTONES,
    battlePeaks: WESTERNESSE_BATTLE_PEAKS,
    playbackBands: WESTERNESSE_PLAYBACK_BANDS,
    headlineBands: WESTERNESSE_HEADLINES,
    formatDate: formatWesternesseDate,
    evaluateAtmosphere: (day) => {
      let shadowSpread = 0;
      if (day >= 72 && day < 104) {
        shadowSpread = clamp((day - 72) / 18, 0.2, 0.65);
      } else if (day >= 104 && day < 108) {
        shadowSpread = clamp((1 - (day - 104) / 4) * 0.65, 0, 0.65);
      }
      const dawnRadiance = day >= 109 ? clamp((day - 109) / 10, 0, 0.55) : 0;
      return {
        shadowSpread,
        dawnRadiance,
        beaconWaveProgress: 0,
        eagleFlightProgress: 0,
      };
    },
  },
  {
    id: "last-alliance",
    scope: "era",
    title: "The Last Alliance",
    subtitle: "End of the Second Age",
    span: "S.A. 3429–3441",
    roleLabel: "Prologue",
    travelers:
      "Lindon, Imladris, Lórien, Greenwood, Arnor, Gondor & Durin's Folk",
    summary:
      "The great Second Age coalition of High and Silvan Elves, Northern and Southern Dúnedain, and Dwarves of Khazad-dûm uniting against Sauron's hosts of Mordor, Rhûn, and Harad.",
    characterIds: [
      "gil-galad",
      "elendil",
      "isildur",
      "anarion",
      "elrond",
      "galadriel",
      "celeborn",
      "thranduil",
      "sauron",
      "aragorn",
    ],
    crestFaction: "elves",
    cartoucheLabel: "SECOND AGE PROLOGUE · SA 3430–3441",
    maxDay: LAST_ALLIANCE_MAX_DAY,
    milestoneWindow: 3.5,
    partySectionTitle: "Allied & Shadow Hosts",
    overviewNote: "Elves, Men, Dwarves & Mordor",
    tracks: LAST_ALLIANCE_TRACKS,
    milestones: LAST_ALLIANCE_MILESTONES,
    battlePeaks: LAST_ALLIANCE_BATTLE_PEAKS,
    playbackBands: LAST_ALLIANCE_PLAYBACK_BANDS,
    headlineBands: LAST_ALLIANCE_HEADLINES,
    formatDate: formatLastAllianceDate,
    evaluateAtmosphere: (day) => {
      let shadowSpread = 0;
      if (day >= 68 && day < 116) {
        shadowSpread = clamp((day - 68) / 14, 0.25, 0.72);
      } else if (day >= 116 && day < 119) {
        shadowSpread = clamp((1 - (day - 116) / 3) * 0.72, 0, 0.72);
      }
      const dawnRadiance =
        day >= 117.5 ? clamp((day - 117.5) / 2.5, 0, 0.55) : 0;
      return {
        shadowSpread,
        dawnRadiance,
        beaconWaveProgress: 0,
        eagleFlightProgress: 0,
      };
    },
  },
  {
    id: "war-of-the-ring",
    scope: "era",
    title: "War of the Ring",
    subtitle: "Fellowship & Siege of Gondor",
    span: "T.A. 3018–3019",
    roleLabel: "Third Age",
    travelers: "Fellowship of the Ring, Rohan, Gondor & Mordor",
    summary:
      "The synchronized struggle from Bag End and Rivendell through Moria, Rohan, and the Pelennor Fields to the Black Gate and Mount Doom.",
    characterIds: [
      "frodo",
      "samwise",
      "aragorn",
      "gandalf",
      "legolas",
      "gimli",
      "boromir",
      "merry",
      "pippin",
      "theoden",
      "eowyn",
      "faramir",
      "eomer",
      "denethor",
      "treebeard",
      "saruman",
      "sauron",
      "durins-bane",
      "gollum",
    ],
    crestFaction: "free-peoples",
    cartoucheLabel: "THE THIRD AGE · TA 3018–3019",
    maxDay: TIMELINE_MAX_DAY,
    milestoneWindow: 1.8,
    partySectionTitle: "Fellowship Parties",
    overviewNote: "Active theater",
    tracks: TIMELINE_TRACKS,
    milestones: TIMELINE_MILESTONES,
    battlePeaks: TIMELINE_BATTLE_PEAKS,
    playbackBands: WAR_PLAYBACK_RATE_BANDS,
    headlineBands: WAR_HEADLINE_BANDS,
    formatDate: formatWarOfTheRingDay,
    evaluateAtmosphere: (day) => {
      let shadowSpread = 0;
      if (day >= 166.5 && day < 182) {
        shadowSpread = clamp((day - 166.5) / 10, 0, 1);
      } else if (day >= 182 && day < 182.35) {
        shadowSpread = clamp(1 - (day - 182) / 0.35, 0, 1);
      }
      return {
        shadowSpread,
        dawnRadiance: day >= 182 ? clamp((day - 182) / 0.85, 0, 1) : 0,
        beaconWaveProgress:
          day >= 163.8 && day <= 167.2 ? clamp((day - 163.8) / 2.2, 0, 1) : 0,
        eagleFlightProgress: day >= 182 ? clamp((day - 182) / 1.0, 0, 1) : 0,
      };
    },
  },
  {
    id: "kings-peace",
    scope: "era",
    title: "The King's Peace",
    subtitle: "Aftermath & Fourth Age",
    span: "T.A. 3019–F.A. 120",
    roleLabel: "Aftermath",
    travelers: "King Elessar, Arwen & the Fellowship",
    summary:
      "The return home after Sauron's fall, the crowning of King Elessar, and the century of peace across the Reunited Kingdom.",
    characterIds: [
      "aragorn",
      "arwen",
      "frodo",
      "samwise",
      "gandalf",
      "legolas",
      "gimli",
      "merry",
      "pippin",
      "bilbo",
      "elrond",
      "galadriel",
      "celeborn",
      "eowyn",
      "faramir",
      "eomer",
    ],
    crestFaction: "gondor",
    cartoucheLabel: "FOURTH AGE TRANSITION · TA 3019–FA 120",
    maxDay: KINGS_PEACE_MAX_DAY,
    milestoneWindow: 4.5,
    partySectionTitle: "Peoples & Voyagers",
    overviewNote: "All Free Peoples",
    tracks: KINGS_PEACE_TRACKS,
    milestones: KINGS_PEACE_MILESTONES,
    battlePeaks: [],
    playbackBands: KINGS_PEACE_PLAYBACK_BANDS,
    headlineBands: KINGS_PEACE_HEADLINES,
    formatDate: formatKingsPeaceDate,
    evaluateAtmosphere: (day) => ({
      shadowSpread: 0,
      dawnRadiance: clamp(0.45 + (day / KINGS_PEACE_MAX_DAY) * 0.45, 0, 0.9),
      beaconWaveProgress: 0,
      eagleFlightProgress: 0,
    }),
  },
  ...SMALLER_TIMELINES,
];

export const TIMELINE_ERA_BY_ID = new Map<TimelineEraId, TimelineEraConfig>(
  TIMELINE_ERAS.map((era) => [era.id, era]),
);

export function getTimelineEra(
  eraId: TimelineEraId = "war-of-the-ring",
): TimelineEraConfig {
  return (
    TIMELINE_ERA_BY_ID.get(eraId) ?? TIMELINE_ERA_BY_ID.get("war-of-the-ring")!
  );
}
