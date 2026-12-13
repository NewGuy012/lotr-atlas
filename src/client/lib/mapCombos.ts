import { normalizeSearchText } from "./codexSearch.ts";
import type { MapComboId } from "../data/types.ts";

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
    toastMessage: "Old Tom Bombadil sees you plain as day—the One Ring has no power inside the Old Forest.",
    tone: "gold",
  },
  {
    id: "ring-bruinen",
    toastTitle: "The River Rises Against the Nine!",
    toastMessage: "Elrond's white-maned flood sweeps through the Ford and hurls pursuing Nazgûl backward!",
    tone: "moon",
  },
  {
    id: "ring-second-breakfast",
    toastTitle: "Put It Out, You Fools!",
    toastMessage: "Cooking tomatoes and sausages on Weathertop while wearing the Ring summons all Five Nazgûl!",
    tone: "crimson",
  },
  {
    id: "ring-bag-end",
    toastTitle: "A Rather Dramatic Departure!",
    toastMessage: "I suppose you think that was terribly clever—you vanished right off the Party Field at Bag End!",
    tone: "gold",
  },
  {
    id: "ring-seat-of-seeing",
    toastTitle: "Fool! Take It Off!",
    toastMessage: "Upon the Seat of Seeing, the Lidless Eye leaps straight across Mordor onto your gaze!",
    tone: "crimson",
  },
  {
    id: "ring-horn-gondor",
    toastTitle: "Elendil's Heir! The Great Horn Rings!",
    toastMessage: "The Horn of Gondor shakes Parth Galen and drives back closing Ringwraiths!",
    tone: "gold",
  },
  {
    id: "black-arrow-smaug",
    toastTitle: "Arrow! Black Arrow!",
    toastMessage: "Bard's last heirloom pierces the golden hollow under Smaug's breast—Erebor's flames go dark!",
    tone: "gold",
  },
  {
    id: "moon-erebor-keyhole",
    toastTitle: "Last Light of Durin's Day!",
    toastMessage: "Moon-Letters illuminate the hidden keyhole high upon Erebor's western shoulder.",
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
    toastMessage: "Galadriel's starlight drives Shelob back into Torech Ungol and illuminates the Two Watchers!",
    tone: "moon",
  },
  {
    id: "dimholt-oathbreakers",
    toastTitle: "The Dead Keep Their Oath!",
    toastMessage: "The Door of the Dimholt swings wide and the Shadow Host marches forth to Pelargir!",
    tone: "moon",
  },
  {
    id: "eagles-mordor-meme",
    toastTitle: "One Does Not Simply Fly Eagles Into Mordor!",
    toastMessage: "Nazgûl Fell Beasts and the Lidless Eye intercept any Eagle flight crossing Ephel Dúath before the Ring's fall!",
    tone: "crimson",
  },
  {
    id: "beacons-dark-sky",
    toastTitle: "Hope Kindles Through the Gloom!",
    toastMessage: "The seven Beacons of Gondor pierce right through the dark skies of Middle-earth!",
    tone: "gold",
  },
];

export const MAP_COMBO_IDS = new Set<string>(MAP_COMBOS.map((c) => c.id));
export const MAP_COMBO_BY_ID = new Map<MapComboId, MapComboSpec>(MAP_COMBOS.map((c) => [c.id, c]));

interface SearchMemeMatch {
  id: string;
  title: string;
  message: string;
  tone: "gold" | "crimson" | "moon";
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
      message: "Its black gates are guarded by more than Orcs—try Brass Dividers (V) or Eagles (E) toward Orodruin!",
      tone: "crimson",
    },
  },
  {
    patterns: ["po-ta-toes", "potatoes", "boil em", "mash em", /\bstew\b/],
    match: {
      id: "meme-potatoes",
      title: "PO-TA-TOES! Boil 'Em, Mash 'Em, Stick 'Em in a Stew!",
      message: "Samwise's campfire simmers over rabbit stew in the quiet woods of Ithilien.",
      tone: "gold",
    },
  },
  {
    patterns: ["second breakfast", "elevenses", "tomatoes", "sausages", "nice crispy bacon"],
    match: {
      id: "meme-breakfast",
      title: "What About Second Breakfast?",
      message: "Pippin and Merry light a tiny fire in the western dell beneath Amon Sûl.",
      tone: "gold",
    },
  },
  {
    patterns: ["fly you fools", "fly, you fools"],
    match: {
      id: "meme-fly",
      title: "Fly, You Fools!",
      message: "Gandalf faces Durin's Bane at the Bridge of Khazad-dûm—while Gwaihir wheels overhead.",
      tone: "moon",
    },
  },
  {
    patterns: ["you shall not pass", "you cannot pass"],
    match: {
      id: "meme-pass",
      title: "You Cannot Pass!",
      message: "Gandalf stands against Durin's Bane on the Bridge of Khazad-dûm, Servant of the Secret Fire.",
      tone: "crimson",
    },
  },
  {
    patterns: ["fool of a took"],
    match: {
      id: "meme-took",
      title: "Fool of a Took!",
      message: "Throw yourself in next time and rid us of your stupidity! Drums echo from the deep in Moria.",
      tone: "crimson",
    },
  },
  {
    patterns: ["taking the hobbits to isengard", "hobbits to isengard"],
    match: {
      id: "meme-isengard",
      title: "They're Taking the Hobbits to Isengard!",
      message: "Tell me, where is Gandalf? Legolas spots Saruman's Uruk-hai racing west across Rohan.",
      tone: "gold",
    },
  },
  {
    patterns: ["and my axe"],
    match: {
      id: "meme-axe",
      title: "And My Axe!",
      message: "Gimli, son of Glóin, pledges Durin's Folk at the Council of Elrond.",
      tone: "gold",
    },
  },
  {
    patterns: ["mellon"],
    match: {
      id: "meme-mellon",
      title: "Pedo Mellon a Minno!",
      message: "Silver ithildin flares beside the West-gate of Khazad-dûm.",
      tone: "moon",
    },
  },
  {
    patterns: ["my precious", "preciousss"],
    match: {
      id: "meme-precious",
      title: "My Precioussss...",
      message: "Pale eyes blink in the darkness beneath the High Pass of the Misty Mountains.",
      tone: "crimson",
    },
  },
];

/** Matches classic Tolkien lore phrases & fan memes typed in the search field. */
export function matchSearchMeme(rawQuery: string): SearchMemeMatch | null {
  const norm = normalizeSearchText(rawQuery.trim().slice(0, 120));
  if (norm.length < 4) return null;
  for (const rule of SEARCH_MEME_RULES) {
    if (rule.patterns.some((p) => (typeof p === "string" ? norm.includes(p) : p.test(norm)))) {
      return rule.match;
    }
  }
  return null;
}
