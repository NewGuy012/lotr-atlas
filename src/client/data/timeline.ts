import type { TimelineMilestone, TimelineTrack } from "./types.ts";

/**
 * Shire-calendar day offsets from Sep 23, T.A. 3018 (Day 0) through Mar 26, T.A. 3019 (Day 183).
 * Months use 30 days each (matching Appendix D & lore.ts dates including Feb 29, 3019).
 */
export const TIMELINE_START_DAY = 0;
export const TIMELINE_MAX_DAY = 183;

export const TIMELINE_MONTH_SEGMENTS = [
  { month: "Sep", year: 3018, startDay: 0, firstDayOfMonth: 23, length: 8 }, // Sep 23–30 (0..7)
  { month: "Oct", year: 3018, startDay: 8, firstDayOfMonth: 1, length: 30 }, // Oct 1–30 (8..37)
  { month: "Nov", year: 3018, startDay: 38, firstDayOfMonth: 1, length: 30 }, // Nov 1–30 (38..67)
  { month: "Dec", year: 3018, startDay: 68, firstDayOfMonth: 1, length: 30 }, // Dec 1–30 (68..97)
  { month: "Jan", year: 3019, startDay: 98, firstDayOfMonth: 1, length: 30 }, // Jan 1–30 (98..127)
  { month: "Feb", year: 3019, startDay: 128, firstDayOfMonth: 1, length: 30 }, // Feb 1–30 (128..157)
  { month: "Mar", year: 3019, startDay: 158, firstDayOfMonth: 1, length: 26 }, // Mar 1–26 (158..183)
] as const;

export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    day: 0,
    label: "Sep 23",
    title: "Flight from Bag End",
    shortTitle: "Bag End",
    kind: "milestone",
    locationId: "hobbiton",
    note: "Frodo leaves Hobbiton at dusk as Gandalf rides north from Isengard on Shadowfax.",
  },
  {
    day: 13,
    label: "Oct 6",
    title: "Weathertop Ambush",
    shortTitle: "Weathertop",
    kind: "battle",
    battleId: "skirmish-weathertop",
    locationId: "weathertop",
    note: "Five Nazgûl strike on Amon Sûl; Strider repels them with firebrands while Frodo is wounded.",
  },
  {
    day: 92,
    label: "Dec 25",
    title: "Fellowship Departs Rivendell",
    shortTitle: "Rivendell",
    kind: "milestone",
    locationId: "rivendell",
    note: "The Nine Walkers set forth southward from Imladris at dusk.",
  },
  {
    day: 112,
    label: "Jan 15",
    title: "Bridge of Khazad-dûm",
    shortTitle: "Khazad-dûm",
    kind: "milestone",
    locationId: "moria",
    note: "Gandalf faces Durin's Bane on the narrow stone span and falls into the abyss.",
  },
  {
    day: 153,
    label: "Feb 26",
    title: "Breaking of the Fellowship",
    shortTitle: "Amon Hen",
    kind: "battle",
    battleId: "breaking-fellowship",
    locationId: "amon-hen",
    note: "Boromir falls defending the Hobbits at Amon Hen; the Company splits three ways.",
  },
  {
    day: 160,
    label: "Mar 3",
    title: "Helm's Deep & Fall of Isengard",
    shortTitle: "Helm's Deep",
    kind: "battle",
    battleId: "battle-helms-deep",
    locationId: "helms-deep",
    note: "The Ents drown Orthanc as Théoden and the Three Hunters hold the Hornburg until dawn.",
  },
  {
    day: 164,
    label: "Mar 7",
    title: "Beacons & Muster",
    shortTitle: "Beacons",
    kind: "beacons",
    locationId: "minas-tirith",
    note: "Fire leaps across the seven peaks of the White Mountains to summon Rohan to Gondor's aid.",
  },
  {
    day: 167,
    label: "Mar 10",
    title: "The Dawnless Day",
    shortTitle: "Dawnless Day",
    kind: "shadow",
    locationId: "minas-morgul",
    note: "Dark fumes roll west from Mordor as the Witch-king marches out of Minas Morgul.",
  },
  {
    day: 172,
    label: "Mar 15",
    title: "Pelennor Fields",
    shortTitle: "Pelennor",
    kind: "battle",
    battleId: "battle-pelennor",
    locationId: "minas-tirith",
    note: "Rohan's horns sound at dawn and Aragorn sails up the Anduin while Frodo crosses Gorgoroth.",
  },
  {
    day: 182,
    label: "Mar 25",
    title: "Morannon & Mount Doom",
    shortTitle: "Mount Doom",
    kind: "dawn",
    battleId: "battle-morannon",
    locationId: "mount-doom",
    note: "Aragorn holds the Black Gate as the One Ring plunges into Orodruin and the Shadow breaks.",
  },
];

export const TIMELINE_BATTLE_PEAKS: Array<{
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

export const TIMELINE_TRACKS: TimelineTrack[] = [
  {
    id: "frodo-sam",
    name: "Frodo & Sam",
    shortLabel: "Ring-bearers",
    color: "#9e2a22",
    badge: "FS",
    keyframes: [
      { day: 0, coords: { x: 432, y: 344 }, locationId: "hobbiton", status: "active", note: "Departing Bag End under cover of dusk." },
      { day: 6, coords: { x: 518, y: 342 }, locationId: "bree", status: "active", note: "Meeting Strider inside The Prancing Pony." },
      { day: 13, coords: { x: 592, y: 332 }, locationId: "weathertop", status: "active", note: "Wounded by the Witch-king on Amon Sûl." },
      { day: 27, coords: { x: 725, y: 332 }, locationId: "rivendell", status: "active", note: "Healed by Elrond; the Council gathers." },
      { day: 92, coords: { x: 725, y: 332 }, locationId: "rivendell", status: "active", note: "The Fellowship sets out south from Rivendell." },
      { day: 112, coords: { x: 774, y: 424 }, locationId: "moria", status: "active", note: "Crossing Khazad-dûm; Gandalf falls at the Bridge." },
      { day: 114, coords: { x: 842, y: 446 }, locationId: "lothlorien", status: "active", note: "Resting beneath the mallorns of Caras Galadhon." },
      { day: 143, coords: { x: 842, y: 446 }, locationId: "lothlorien", status: "active", note: "Paddling south down the Great River Anduin." },
      { day: 153, coords: { x: 955, y: 622 }, locationId: "amon-hen", status: "split", note: "Crossing Nen Hithoel alone toward Mordor." },
      { day: 158, coords: { x: 1038, y: 644 }, status: "split", note: "Guided by Gollum through the Dead Marshes." },
      { day: 162, coords: { x: 1098, y: 664 }, locationId: "black-gate", status: "split", note: "The Morannon is impassable; turning south to Ithilien." },
      { day: 169, coords: { x: 1094, y: 752 }, locationId: "minas-morgul", status: "split", note: "Climbing the Secret Stair above Morgul Vale." },
      { day: 172, coords: { x: 1138, y: 734 }, status: "split", note: "Escaping Cirith Ungol across the Plateau of Gorgoroth." },
      { day: 182, coords: { x: 1185, y: 736 }, locationId: "mount-doom", status: "triumph", note: "At Sammath Naur, the One Ring is unmade in fire." },
      { day: 183, coords: { x: 1152, y: 716 }, status: "triumph", note: "Borne away by Great Eagles above collapsing Mordor." },
    ],
  },
  {
    id: "three-hunters",
    name: "Aragorn, Legolas & Gimli",
    shortLabel: "Three Hunters",
    color: "#2c5b7c",
    badge: "3H",
    keyframes: [
      { day: 0, coords: { x: 518, y: 342 }, locationId: "bree", status: "active", note: "Strider waits along the East Road while Legolas & Gimli journey toward Imladris." },
      { day: 6, coords: { x: 518, y: 342 }, locationId: "bree", status: "active", note: "Strider takes the Hobbits into the Chetwood." },
      { day: 13, coords: { x: 592, y: 332 }, locationId: "weathertop", status: "active", note: "Driving back the Five with firebrands on Weathertop." },
      { day: 27, coords: { x: 725, y: 332 }, locationId: "rivendell", status: "active", note: "Narsil is reforged into Andúril for the King's heir." },
      { day: 92, coords: { x: 725, y: 332 }, locationId: "rivendell", status: "active", note: "Marching south beside the Ring-bearer." },
      { day: 112, coords: { x: 774, y: 424 }, locationId: "moria", status: "active", note: "Aragorn takes command at Dimrill Dale." },
      { day: 114, coords: { x: 842, y: 446 }, locationId: "lothlorien", status: "active", note: "Receiving Galadriel's gifts in Lórien." },
      { day: 143, coords: { x: 842, y: 446 }, locationId: "lothlorien", status: "active", note: "Sailing the Anduin past the Argonath." },
      { day: 153, coords: { x: 955, y: 622 }, locationId: "amon-hen", status: "split", note: "Honoring Boromir; swearing the chase across Rohan." },
      { day: 158, coords: { x: 830, y: 582 }, locationId: "fangorn", status: "split", note: "Meeting Gandalf the White at Fangorn's eaves." },
      { day: 159, coords: { x: 856, y: 678 }, locationId: "edoras", status: "split", note: "Riding with Théoden from Meduseld to the Hornburg." },
      { day: 161, coords: { x: 782, y: 655 }, locationId: "helms-deep", status: "split", note: "Holding the Deeping Wall until dawn breaks." },
      { day: 162, coords: { x: 742, y: 582 }, locationId: "isengard", status: "split", note: "Reuniting with Merry & Pippin amid drowned Isengard." },
      { day: 165, coords: { x: 856, y: 678 }, locationId: "edoras", status: "split", note: "Entering the Paths of the Dead beneath Dwimorberg." },
      { day: 170, coords: { x: 964, y: 822 }, status: "split", note: "Seizing the Corsair fleet at Pelargir with the Dead." },
      { day: 172, coords: { x: 1018, y: 748 }, locationId: "minas-tirith", status: "split", note: "Unfurling the White Tree banner on the Pelennor Fields." },
      { day: 182, coords: { x: 1098, y: 664 }, locationId: "black-gate", status: "triumph", note: "Holding the slag-hills at the Morannon: 'For Frodo.'" },
      { day: 183, coords: { x: 1118, y: 682 }, status: "triumph", note: "Cheering beneath clear skies as Barad-dûr crumbles." },
    ],
  },
  {
    id: "gandalf",
    name: "Gandalf",
    shortLabel: "Mithrandir",
    color: "#b68627",
    badge: "G",
    keyframes: [
      { day: 0, coords: { x: 842, y: 634 }, locationId: "edoras", status: "active", note: "Riding Shadowfax northward across Rohan after escaping Orthanc." },
      { day: 10, coords: { x: 592, y: 332 }, locationId: "weathertop", status: "active", note: "Battling the Nazgûl through the night on Amon Sûl." },
      { day: 25, coords: { x: 725, y: 332 }, locationId: "rivendell", status: "active", note: "Awaiting Frodo at the Ford of Bruinen." },
      { day: 92, coords: { x: 725, y: 332 }, locationId: "rivendell", status: "active", note: "Guiding the Fellowship toward the Misty Mountains." },
      { day: 112, coords: { x: 774, y: 424 }, locationId: "moria", status: "fallen", note: "Shattering the Bridge of Khazad-dûm against Durin's Bane." },
      { day: 122, coords: { x: 774, y: 408 }, status: "fallen", note: "Pursuing the Balrog up the Endless Stair to Celebdil's peak." },
      { day: 144, coords: { x: 842, y: 446 }, locationId: "lothlorien", status: "active", note: "Returned as Gandalf the White; healed by Galadriel." },
      { day: 158, coords: { x: 830, y: 582 }, locationId: "fangorn", status: "active", note: "Appearing in dazzling white to the Three Hunters." },
      { day: 159, coords: { x: 856, y: 678 }, locationId: "edoras", status: "active", note: "Breaking Saruman's hold over King Théoden." },
      { day: 161, coords: { x: 782, y: 655 }, locationId: "helms-deep", status: "active", note: "Charging down the east ridge at first light." },
      { day: 162, coords: { x: 742, y: 582 }, locationId: "isengard", status: "active", note: "Casting Saruman from the Order and claiming the palantír." },
      { day: 166, coords: { x: 1018, y: 748 }, locationId: "minas-tirith", status: "active", note: "Galloping Shadowfax nonstop to rally Minas Tirith." },
      { day: 172, coords: { x: 1018, y: 748 }, locationId: "minas-tirith", status: "active", note: "Confronting the Witch-king at the shattered Great Gate." },
      { day: 182, coords: { x: 1098, y: 664 }, locationId: "black-gate", status: "triumph", note: "Standing beside Aragorn before flying with Eagles to Orodruin." },
      { day: 183, coords: { x: 1152, y: 716 }, status: "triumph", note: "Plucking Frodo & Sam from Mount Doom's fiery slopes." },
    ],
  },
  {
    id: "merry-pippin",
    name: "Merry & Pippin",
    shortLabel: "Shire-folk",
    color: "#587236",
    badge: "MP",
    keyframes: [
      { day: 0, coords: { x: 432, y: 344 }, locationId: "hobbiton", status: "active", note: "Uncovering Frodo's secret and joining the flight." },
      { day: 6, coords: { x: 518, y: 342 }, locationId: "bree", status: "active", note: "Surviving the raid at The Prancing Pony." },
      { day: 13, coords: { x: 592, y: 332 }, locationId: "weathertop", status: "active", note: "Hiding beneath the Watchtower ridge." },
      { day: 27, coords: { x: 725, y: 332 }, locationId: "rivendell", status: "active", note: "Claiming places among the Nine Walkers." },
      { day: 92, coords: { x: 725, y: 332 }, locationId: "rivendell", status: "active", note: "Departing south with the Fellowship." },
      { day: 112, coords: { x: 774, y: 424 }, locationId: "moria", status: "active", note: "Escaping the Orcs of Moria into sunlight." },
      { day: 114, coords: { x: 842, y: 446 }, locationId: "lothlorien", status: "active", note: "Resting in the Golden Wood." },
      { day: 143, coords: { x: 842, y: 446 }, locationId: "lothlorien", status: "active", note: "Rowing south down the Anduin." },
      { day: 153, coords: { x: 955, y: 622 }, locationId: "amon-hen", status: "captive", note: "Captured by Uruk-hai after Boromir's heroic last stand." },
      { day: 156, coords: { x: 822, y: 572 }, locationId: "fangorn", status: "split", note: "Slipping free in Éomer's raid; awakening Treebeard." },
      { day: 160, coords: { x: 742, y: 582 }, locationId: "isengard", status: "split", note: "Marching with the Ents to shatter Isengard." },
      { day: 164, coords: { x: 856, y: 678 }, locationId: "edoras", status: "split", note: "Pippin rides with Gandalf to Gondor; Merry swears to Théoden." },
      { day: 172, coords: { x: 1018, y: 748 }, locationId: "minas-tirith", status: "split", note: "Pippin rescues Faramir; Merry & Éowyn slay the Witch-king." },
      { day: 182, coords: { x: 1098, y: 664 }, locationId: "black-gate", status: "triumph", note: "Pippin fights for the Guard at the Morannon while Merry heals." },
      { day: 183, coords: { x: 1098, y: 664 }, locationId: "black-gate", status: "triumph", note: "Rejoicing as the Shadow passes from Middle-earth." },
    ],
  },
];
