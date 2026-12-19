import { EASTER_EGG_COORDS, SECRET_PUZZLE_COORDS } from "../data/geography.ts";
import { LOCATION_BY_ID } from "../data/lore.ts";
import type { EasterEggId, MapComboId, Point } from "../data/types.ts";
import { normalizeSearchText } from "./codexSearch.ts";
import type { WonderSoundCue } from "./sound.ts";

interface MapComboSpec {
  id: MapComboId;
  toastTitle: string;
  toastMessage: string;
  tone: "gold" | "crimson" | "moon";
}

export const MAP_COMBOS: readonly MapComboSpec[] = [
  {
    id: "ring-bombadil",
    toastTitle: "Master of Wood, Water & Hill!",
    toastMessage:
      "Old Tom Bombadil sees you plain as day—the One Ring has no power inside the Old Forest.",
    tone: "gold",
  },
  {
    id: "ring-bruinen",
    toastTitle: "The River Rises Against the Nine!",
    toastMessage:
      "Elrond's white-maned flood sweeps through the Ford and hurls pursuing Nazgûl backward!",
    tone: "moon",
  },
  {
    id: "ring-second-breakfast",
    toastTitle: "Put It Out, You Fools!",
    toastMessage:
      "Cooking tomatoes and sausages on Weathertop while wearing the Ring summons all Five Nazgûl!",
    tone: "crimson",
  },
  {
    id: "ring-bag-end",
    toastTitle: "A Rather Dramatic Departure!",
    toastMessage:
      "I suppose you think that was terribly clever—you vanished right off the Party Field at Bag End!",
    tone: "gold",
  },
  {
    id: "ring-seat-of-seeing",
    toastTitle: "Fool! Take It Off!",
    toastMessage:
      "Upon the Seat of Seeing, the Lidless Eye leaps straight across Mordor onto your gaze!",
    tone: "crimson",
  },
  {
    id: "ring-horn-gondor",
    toastTitle: "Elendil's Heir! The Great Horn Rings!",
    toastMessage:
      "The Horn of Gondor shakes Parth Galen and drives back closing Ringwraiths!",
    tone: "gold",
  },
  {
    id: "black-arrow-smaug",
    toastTitle: "Arrow! Black Arrow!",
    toastMessage:
      "Bard's last heirloom pierces the golden hollow under Smaug's breast—Erebor's flames go dark!",
    tone: "gold",
  },
  {
    id: "moon-erebor-keyhole",
    toastTitle: "Last Light of Durin's Day!",
    toastMessage:
      "Moon-Letters illuminate the hidden keyhole high upon Erebor's western shoulder.",
    tone: "moon",
  },
  {
    id: "moon-sunken-numenor",
    toastTitle: "Akallabêth · Star of Elenna!",
    toastMessage:
      "Moonlight over Belegaer wakes the sunken five-pointed Star-isle beneath the Sundering Seas.",
    tone: "moon",
  },
  {
    id: "moon-stone-trolls",
    toastTitle: "Mutton Yesterday, Mutton Today!",
    toastMessage:
      "By pale moonlight, three bickering trolls crouch around glowing embers beside the East Road.",
    tone: "moon",
  },
  {
    id: "phial-cirith-ungol",
    toastTitle: "Aiya Eärendil Elenion Ancalima!",
    toastMessage:
      "Galadriel's starlight drives Shelob back into Torech Ungol and illuminates the Two Watchers!",
    tone: "moon",
  },
  {
    id: "dimholt-oathbreakers",
    toastTitle: "The Dead Keep Their Oath!",
    toastMessage:
      "The Door of the Dimholt swings wide and the Shadow Host marches forth to Pelargir!",
    tone: "moon",
  },
  {
    id: "eagles-mordor-meme",
    toastTitle: "One Does Not Simply Fly Eagles Into Mordor!",
    toastMessage:
      "Nazgûl Fell Beasts and the Lidless Eye intercept any Eagle flight crossing Ephel Dúath before the Ring's fall!",
    tone: "crimson",
  },
  {
    id: "beacons-dark-sky",
    toastTitle: "Hope Kindles Through the Gloom!",
    toastMessage:
      "The seven Beacons of Gondor pierce right through the dark skies of Middle-earth!",
    tone: "gold",
  },
  {
    id: "moon-blue-wizards",
    toastTitle: "Secret Lore of the East · Ithryn Luin",
    toastMessage:
      "Under silver Moon-Letters, forgotten sigils of Alatar and Pallando shimmer across the furthest steppes of Rhûn.",
    tone: "moon",
  },
  {
    id: "moon-tol-morwen",
    toastTitle: "The Stone of the Hapless Above the Tide",
    toastMessage:
      "Moonlight over Belegaer illuminates First Age runes carved upon Tol Morwen for Túrin, Níniel, and Morwen.",
    tone: "moon",
  },
  {
    id: "ring-carn-dum",
    toastTitle: "Cold Shadow of the Witch-king!",
    toastMessage:
      "Wearing the Ring awakens Angmar's ancient malice—a freezing crimson glare answers from ruined Carn Dûm!",
    tone: "crimson",
  },
  {
    id: "entwives-song",
    toastTitle: "In the Willow-meads of Tasarinan!",
    toastMessage:
      "Ents of Fangorn and the lost gardens of the Brown Lands answer across the Anduin—remembering spring together.",
    tone: "gold",
  },
  {
    id: "swan-meets-corsairs",
    toastTitle: "White Swan Against the Black Fleet!",
    toastMessage:
      "Dol Amroth's silver swan-prows ride into the Bay of Belfalas to contest the Corsairs of Umbar!",
    tone: "gold",
  },
  {
    id: "caradhras-blizzard",
    toastTitle: "Redhorn Gate Choked in Snow!",
    toastMessage:
      "Caradhras unleashes its full winter wrath amid the falling mountain snows—none shall cross the high pass tonight!",
    tone: "moon",
  },
  {
    id: "barrow-bombadil",
    toastTitle: "Get Out, You Old Wight! Vanish in the Sunlight!",
    toastMessage:
      "Tom Bombadil's merry song reaches the Barrow-downs—chill barrow-fog scatters and Westernesse steel gleams clear!",
    tone: "gold",
  },
];

export const MAP_COMBO_IDS = new Set<string>(MAP_COMBOS.map((c) => c.id));
export const MAP_COMBO_BY_ID = new Map<MapComboId, MapComboSpec>(
  MAP_COMBOS.map((c) => [c.id, c]),
);

export interface SearchMemeMatch {
  id: string;
  title: string;
  message: string;
  tone: "gold" | "crimson" | "moon";
  eyebrow?: string;
  actionLabel: string;
  focusPoint: Point;
  focusScale?: number;
  triggerEgg?: EasterEggId;
  triggerBeacons?: boolean;
  pulseColor?: string;
  tremor?: boolean;
  soundCue?: WonderSoundCue;
}

const SEARCH_MEME_RULES: ReadonlyArray<{
  patterns: readonly (string | RegExp)[];
  match: SearchMemeMatch;
}> = [
  {
    patterns: ["one does not simply", "walk into mordor"],
    match: {
      id: "meme-mordor",
      title: "One Does Not Simply Walk Into Mordor",
      message:
        "Its black gates are guarded by more than Orcs—try Brass Dividers (V) or Eagles (E) toward Orodruin!",
      tone: "crimson",
      actionLabel: "Stir Mount Doom",
      focusPoint: LOCATION_BY_ID.get("mount-doom")!.coords,
      focusScale: 1.45,
      triggerEgg: "volcano",
      pulseColor: "#ff6b3d",
      soundCue: "barad-dur-gaze",
    },
  },
  {
    patterns: ["po-ta-toes", "potatoes", "boil em", "mash em", /\bstew\b/],
    match: {
      id: "meme-potatoes",
      title: "PO-TA-TOES! Boil 'Em, Mash 'Em, Stick 'Em in a Stew!",
      message:
        "Samwise's campfire simmers over rabbit stew in the quiet woods of Ithilien.",
      tone: "gold",
      actionLabel: "Tend Ithilien Stew",
      focusPoint: EASTER_EGG_COORDS.ithilienStew,
      focusScale: 1.55,
      triggerEgg: "potatoes",
      pulseColor: "#ffd878",
    },
  },
  {
    patterns: [
      "second breakfast",
      "elevenses",
      "tomatoes",
      "sausages",
      "nice crispy bacon",
    ],
    match: {
      id: "meme-breakfast",
      title: "What About Second Breakfast?",
      message:
        "Pippin and Merry light a tiny fire in the western dell beneath Amon Sûl.",
      tone: "gold",
      actionLabel: "Light Weathertop Campfire",
      focusPoint: EASTER_EGG_COORDS.weathertopCampfire,
      focusScale: 1.55,
      triggerEgg: "secondBreakfast",
      pulseColor: "#ff9b42",
    },
  },
  {
    patterns: ["fly you fools", "fly, you fools"],
    match: {
      id: "meme-fly",
      title: "Fly, You Fools!",
      message:
        "Gandalf faces Durin's Bane at the Bridge of Khazad-dûm—while Gwaihir wheels overhead.",
      tone: "moon",
      actionLabel: "Summon the Great Eagles",
      focusPoint: EASTER_EGG_COORDS.eaglesEyrie,
      focusScale: 1.48,
      triggerEgg: "eagles",
      pulseColor: "#cde8ff",
      soundCue: "eagle-launch",
    },
  },
  {
    patterns: ["you shall not pass", "you cannot pass"],
    match: {
      id: "meme-pass",
      title: "You Cannot Pass!",
      message:
        "Gandalf stands against Durin's Bane on the Bridge of Khazad-dûm, Servant of the Secret Fire.",
      tone: "crimson",
      actionLabel: "Stand at Khazad-dûm",
      focusPoint: LOCATION_BY_ID.get("moria")!.coords,
      focusScale: 1.55,
      pulseColor: "#ff5c38",
      tremor: true,
      soundCue: "drums-deep",
    },
  },
  {
    patterns: ["fool of a took"],
    match: {
      id: "meme-took",
      title: "Fool of a Took!",
      message:
        "Throw yourself in next time and rid us of your stupidity! Drums echo from the deep in Moria.",
      tone: "crimson",
      actionLabel: "Hear Drums in the Deep",
      focusPoint: LOCATION_BY_ID.get("moria")!.coords,
      focusScale: 1.55,
      pulseColor: "#ff482b",
      tremor: true,
      soundCue: "drums-deep",
    },
  },
  {
    patterns: ["hobbits to isengard"],
    match: {
      id: "meme-isengard",
      title: "They're Taking the Hobbits to Isengard!",
      message:
        "Tell me, where is Gandalf? Legolas spots Saruman's Uruk-hai racing west across Rohan.",
      tone: "gold",
      actionLabel: "Rouse Fangorn Edge",
      focusPoint: { x: 782, y: 564 },
      focusScale: 1.48,
      triggerEgg: "fangornEnts",
      pulseColor: "#f3c75a",
      soundCue: "ent-rumble",
    },
  },
  {
    patterns: ["and my axe"],
    match: {
      id: "meme-axe",
      title: "And My Axe!",
      message:
        "Gimli, son of Glóin, pledges Durin's Folk at the Council of Elrond.",
      tone: "gold",
      actionLabel: "View Council at Rivendell",
      focusPoint: LOCATION_BY_ID.get("rivendell")!.coords,
      focusScale: 1.52,
      pulseColor: "#f2c45e",
      soundCue: "confirm",
    },
  },
  {
    patterns: ["mellon"],
    match: {
      id: "meme-mellon",
      title: "Pedo Mellon a Minno!",
      message: "Silver ithildin flares beside the West-gate of Khazad-dûm.",
      tone: "moon",
      actionLabel: "Illuminate Moria West-gate",
      focusPoint: SECRET_PUZZLE_COORDS.doorsOfDurin,
      focusScale: 1.62,
      pulseColor: "#9fd6ff",
      soundCue: "numenor-chime",
    },
  },
  {
    patterns: ["my precious", "preciousss"],
    match: {
      id: "meme-precious",
      title: "My Precioussss...",
      message:
        "Pale eyes blink in the darkness beneath the High Pass of the Misty Mountains.",
      tone: "crimson",
      actionLabel: "Peer Beneath High Pass",
      focusPoint: SECRET_PUZZLE_COORDS.highPassRiddles,
      focusScale: 1.6,
      pulseColor: "#f0c75a",
      soundCue: "mirkwood-wink",
    },
  },
  {
    patterns: ["entwives", "entwife", "fimbrethil"],
    match: {
      id: "lore-entwives",
      eyebrow: "Red Book Scribe's Note",
      title: "Where Have the Entwives Gone?",
      message:
        "Treebeard still searches the Brown Lands and Fangorn's quiet eaves, hoping one day to hear Fimbrethil's song.",
      tone: "gold",
      actionLabel: "Stir Fangorn Ents",
      focusPoint: EASTER_EGG_COORDS.fangornEnts,
      focusScale: 1.5,
      triggerEgg: "fangornEnts",
      pulseColor: "#8cd668",
      soundCue: "ent-rumble",
    },
  },
  {
    patterns: ["blue wizard", "alatar", "pallando", "ithryn luin"],
    match: {
      id: "lore-blue-wizards",
      eyebrow: "Red Book Scribe's Note",
      title: "Ithryn Luin · The Blue Wizards",
      message:
        "Alatar and Pallando passed far into the East beyond Rhûn; what lore they wrought there never reached Westmarch.",
      tone: "moon",
      actionLabel: "Seek Staves Beyond Rhûn",
      focusPoint: EASTER_EGG_COORDS.blueWizards,
      focusScale: 1.38,
      triggerEgg: "blueWizards",
      pulseColor: "#7bbcff",
      soundCue: "numenor-chime",
    },
  },
  {
    patterns: ["gondolin", "nargothrond", "angband", "ossiriand"],
    match: {
      id: "lore-beleriand",
      eyebrow: "Red Book Scribe's Note",
      title: "Kingdoms Beneath the Waves",
      message:
        "Ancient Beleriand sank beneath Belegaer at the First Age's end—only western Lindon and sunken starlight endure.",
      tone: "moon",
      actionLabel: "Gaze Into Belegaer",
      focusPoint: EASTER_EGG_COORDS.sunkenNumenor,
      focusScale: 1.38,
      triggerEgg: "numenor",
      pulseColor: "#bdeaff",
      soundCue: "numenor-chime",
    },
  },
  {
    patterns: ["silmaril", "feanor"],
    match: {
      id: "lore-silmarils",
      eyebrow: "Red Book Scribe's Note",
      title: "The Three Jewels of Fëanor",
      message:
        "One rides the evening sky with Eärendil, one lies deep in earth's fire, and one rests beneath the Sundering Seas.",
      tone: "moon",
      actionLabel: "Look Beyond Mithlond",
      focusPoint: EASTER_EGG_COORDS.whiteShip,
      focusScale: 1.45,
      triggerEgg: "ship",
      pulseColor: "#dcebff",
      soundCue: "numenor-chime",
    },
  },
  {
    patterns: ["bill the pony", "bill pony"],
    match: {
      id: "lore-bill-pony",
      eyebrow: "Red Book Scribe's Note",
      title: "Bill the Pony Knows the Way Home",
      message:
        "Bought in Bree from Bill Ferny and freed before Moria's dark gate, brave Bill trotted all the way back to Butterbur's stable!",
      tone: "gold",
      actionLabel: "Ring at Prancing Pony",
      focusPoint: EASTER_EGG_COORDS.prancingPony,
      focusScale: 1.58,
      triggerEgg: "prancingPony",
      pulseColor: "#ffd278",
      soundCue: "tavern-bell",
    },
  },
  {
    patterns: [
      "ash nazg",
      "one ring to rule them all",
      "durbatuluk",
      "gimbatul",
    ],
    match: {
      id: "lore-black-speech",
      eyebrow: "Red Book Scribe's Note",
      title: "The Black Speech of Mordor",
      message:
        "Here in Elrond's house none dare utter that tongue aloud—even the shadow of Orodruin trembles at its echo.",
      tone: "crimson",
      actionLabel: "Look Toward Orodruin",
      focusPoint: LOCATION_BY_ID.get("mount-doom")!.coords,
      focusScale: 1.48,
      triggerEgg: "volcano",
      pulseColor: "#ff5c38",
      tremor: true,
      soundCue: "barad-dur-gaze",
    },
  },
  {
    patterns: ["gondor calls for aid", "beacons are lit", "beacons of gondor"],
    match: {
      id: "meme-beacons",
      title: "Gondor Calls for Aid!",
      message:
        "And Rohan will answer! Flame leaps peak-to-peak along the White Mountains from Amon Dîn to Halifirien.",
      tone: "gold",
      actionLabel: "Light the Beacons",
      focusPoint: { x: 1002, y: 738 },
      focusScale: 1.62,
      triggerBeacons: true,
    },
  },
  {
    patterns: ["shadowfax", "meaning of haste"],
    match: {
      id: "meme-shadowfax",
      title: "Show Us the Meaning of Haste!",
      message:
        "Lord of all horses, Shadowfax streaks like silver lightning across the green plains of Rohan.",
      tone: "gold",
      actionLabel: "Ride Across Rohan",
      focusPoint: EASTER_EGG_COORDS.shadowfaxRohan,
      focusScale: 1.5,
      triggerEgg: "shadowfaxRohan",
      pulseColor: "#eef6ff",
      soundCue: "horse-gallop",
    },
  },
  {
    patterns: ["oliphaunt", "counts as one"],
    match: {
      id: "meme-oliphaunt",
      title: "That Still Only Counts as One!",
      message:
        "Grey as a mouse, big as a house—a towering Haradrim Mûmakil lumbers north along the sun-baked Harad Road.",
      tone: "crimson",
      actionLabel: "Spot Harad Oliphaunts",
      focusPoint: EASTER_EGG_COORDS.haradOliphaunts,
      focusScale: 1.46,
      triggerEgg: "haradOliphaunts",
      pulseColor: "#ff8c52",
      soundCue: "oliphaunt-horn",
    },
  },
  {
    patterns: ["nobody tosses a dwarf", "toss me"],
    match: {
      id: "meme-dwarf-toss",
      title: "Nobody Tosses a Dwarf!",
      message:
        "Don't tell the Elf—Gimli leaps from the postern stair beside Aragorn to hold the causeway of Helm's Deep!",
      tone: "gold",
      actionLabel: "Stand at Hornburg",
      focusPoint: LOCATION_BY_ID.get("helms-deep")!.coords,
      focusScale: 1.55,
      pulseColor: "#ffd878",
      tremor: true,
      soundCue: "stone-crack",
    },
  },
  {
    patterns: ["for frodo"],
    match: {
      id: "meme-for-frodo",
      title: "For Frodo.",
      message:
        "Aragorn turns back toward his outnumbered captains before the Black Gate and charges into Sauron's host.",
      tone: "gold",
      actionLabel: "Charge the Black Gate",
      focusPoint: LOCATION_BY_ID.get("black-gate")!.coords,
      focusScale: 1.55,
      pulseColor: "#ffd878",
      soundCue: "battle-horn",
    },
  },
];

/** Matches classic Tolkien lore phrases & fan memes typed in the search field. */
export function matchSearchMeme(rawQuery: string): SearchMemeMatch | null {
  const norm = normalizeSearchText(rawQuery.trim().slice(0, 120));
  if (norm.length < 4) return null;
  for (const rule of SEARCH_MEME_RULES) {
    if (
      rule.patterns.some((p) =>
        typeof p === "string" ? norm.includes(p) : p.test(norm),
      )
    ) {
      return rule.match;
    }
  }
  return null;
}
