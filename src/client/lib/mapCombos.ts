import { normalizeSearchText } from "./codexSearch.ts";
import type { MapComboId } from "../data/types.ts";

export interface MapComboSpec {
  id: MapComboId;
  title: string;
  toastTitle: string;
  toastMessage: string;
  tone: "gold" | "crimson" | "moon";
  hint: string;
}

export const MAP_COMBOS: readonly MapComboSpec[] = [
  {
    id: "ring-bombadil",
    title: "Bombadil's Ring Immunity",
    toastTitle: "Master of Wood, Water & Hill!",
    toastMessage: "Old Tom Bombadil sees you plain as day—the One Ring has no power inside the Old Forest.",
    tone: "gold",
    hint: "Wear the One Ring (R) and move your pointer into Tom Bombadil's Old Forest glade.",
  },
  {
    id: "ring-bruinen",
    title: "Flood of the Bruinen Repel",
    toastTitle: "The River Rises Against the Nine!",
    toastMessage: "Elrond's white-maned flood sweeps through the Ford and hurls pursuing Nazgûl backward!",
    tone: "moon",
    hint: "Trigger the Ford of Bruinen easter egg while Nazgûl pursue you in One Ring mode (R).",
  },
  {
    id: "ring-second-breakfast",
    title: "Put It Out, You Fools!",
    toastTitle: "Put It Out, You Fools!",
    toastMessage: "Cooking tomatoes and sausages on Weathertop while wearing the Ring summons all Five Nazgûl!",
    tone: "crimson",
    hint: "Light the Weathertop Second Breakfast campfire while wearing the One Ring (R).",
  },
  {
    id: "ring-bag-end",
    title: "111th Birthday Vanishing",
    toastTitle: "A Rather Dramatic Departure!",
    toastMessage: "I suppose you think that was terribly clever—you vanished right off the Party Field at Bag End!",
    tone: "gold",
    hint: "Slip on the One Ring (R) while zoomed in near Hobbiton.",
  },
  {
    id: "ring-seat-of-seeing",
    title: "Fool! Take It Off!",
    toastTitle: "Fool! Take It Off!",
    toastMessage: "Upon the Seat of Seeing, the Lidless Eye leaps straight across Mordor onto your gaze!",
    tone: "crimson",
    hint: "Aim the Seat of Seeing (S) east toward Barad-dûr—especially while wearing the One Ring (R).",
  },
  {
    id: "ring-horn-gondor",
    title: "Great Horn Staggers Wraiths",
    toastTitle: "Elendil's Heir! The Great Horn Rings!",
    toastMessage: "The Horn of Gondor shakes Parth Galen and drives back closing Ringwraiths!",
    tone: "gold",
    hint: "Sound the Horn of Gondor (H) while Nazgûl are pursuing you in One Ring mode (R).",
  },
  {
    id: "black-arrow-smaug",
    title: "Black Arrow Slays Dragon-Smoke",
    toastTitle: "Arrow! Black Arrow!",
    toastMessage: "Bard's last heirloom pierces the golden hollow under Smaug's breast—Erebor's flames go dark!",
    tone: "gold",
    hint: "Fire the Black Arrow from Lake-town while Erebor's dragon smoke easter egg is blazing.",
  },
  {
    id: "moon-erebor-keyhole",
    title: "Durin's Day Lunar Notch",
    toastTitle: "Last Light of Durin's Day!",
    toastMessage: "Moon-Letters illuminate the hidden keyhole high upon Erebor's western shoulder.",
    tone: "moon",
    hint: "Open the Thrush's Keyhole puzzle while Moon-Letters (M) is shining.",
  },
  {
    id: "phial-cirith-ungol",
    title: "Starlight Breaks the Watchers",
    toastTitle: "Aiya Eärendil Elenion Ancalima!",
    toastMessage: "Galadriel's starlight drives Shelob back into Torech Ungol and illuminates the Two Watchers!",
    tone: "moon",
    hint: "Sweep the Phial of Galadriel (L) over Cirith Ungol or open the Two Watchers with the Phial active.",
  },
  {
    id: "dimholt-oathbreakers",
    title: "Heir of Isildur Summons the Dead",
    toastTitle: "The Dead Keep Their Oath!",
    toastMessage: "The Door of the Dimholt swings wide and the Shadow Host marches forth to Pelargir!",
    tone: "moon",
    hint: "Unlock the Door of the Dimholt riddle to launch the Oathbreakers' Summons.",
  },
  {
    id: "eagles-mordor-meme",
    title: "Eagles vs. Mordor Airspace",
    toastTitle: "One Does Not Simply Fly Eagles Into Mordor!",
    toastMessage: "Nazgûl Fell Beasts and the Lidless Eye intercept any Eagle flight crossing Ephel Dúath before the Ring's fall!",
    tone: "crimson",
    hint: "Dispatch a custom Great Eagle flight (E) directly into Mordor.",
  },
  {
    id: "beacons-dark-sky",
    title: "Blazing Through the Storm",
    toastTitle: "Hope Kindles Through the Gloom!",
    toastMessage: "The seven Beacons of Gondor pierce right through the dark skies of Middle-earth!",
    tone: "gold",
    hint: "Light the Beacons of Gondor (B) while Dawnless Day or Hornburg Storm is active.",
  },
];

export const MAP_COMBO_IDS = new Set<string>(MAP_COMBOS.map((c) => c.id));
export const MAP_COMBO_BY_ID = new Map<MapComboId, MapComboSpec>(MAP_COMBOS.map((c) => [c.id, c]));

export interface SearchMemeMatch {
  id: string;
  title: string;
  message: string;
  tone: "gold" | "crimson" | "moon";
  focusCoords?: { x: number; y: number };
  triggerEgg?: "potatoes" | "secondBreakfast" | "eagles" | "morgul";
  openRiddle?: "doors-of-durin" | "riddles-in-the-dark";
}

const SEARCH_MEME_RULES: ReadonlyArray<{
  patterns: readonly string[];
  match: SearchMemeMatch;
}> = [
  {
    patterns: ["one does not simply", "walk into mordor"],
    match: {
      id: "meme-mordor",
      title: "One Does Not Simply Walk Into Mordor",
      message: "Its black gates are guarded by more than Orcs—try Brass Dividers (V) or Eagles (E) toward Orodruin!",
      tone: "crimson",
      focusCoords: { x: 1098, y: 664 },
    },
  },
  {
    patterns: ["po-ta-toes", "potatoes", "boil em", "mash em", "stew"],
    match: {
      id: "meme-potatoes",
      title: "PO-TA-TOES! Boil 'Em, Mash 'Em, Stick 'Em in a Stew!",
      message: "Samwise's campfire simmers over rabbit stew in the quiet woods of Ithilien.",
      tone: "gold",
      focusCoords: { x: 1072, y: 768 },
      triggerEgg: "potatoes",
    },
  },
  {
    patterns: ["second breakfast", "elevenses", "tomatoes", "sausages", "nice crispy bacon"],
    match: {
      id: "meme-breakfast",
      title: "What About Second Breakfast?",
      message: "Pippin and Merry light a tiny fire in the western dell beneath Amon Sûl.",
      tone: "gold",
      focusCoords: { x: 582, y: 344 },
      triggerEgg: "secondBreakfast",
    },
  },
  {
    patterns: ["fly you fools", "fly, you fools"],
    match: {
      id: "meme-fly",
      title: "Fly, You Fools!",
      message: "Gandalf faces Durin's Bane at the Bridge of Khazad-dûm—while Gwaihir wheels overhead.",
      tone: "moon",
      focusCoords: { x: 774, y: 424 },
      triggerEgg: "eagles",
    },
  },
  {
    patterns: ["fool of a took"],
    match: {
      id: "meme-took",
      title: "Fool of a Took!",
      message: "Throw yourself in next time and rid us of your stupidity! Drums echo from the deep in Moria.",
      tone: "crimson",
      focusCoords: { x: 774, y: 424 },
    },
  },
  {
    patterns: ["taking the hobbits to isengard", "hobbits to isengard"],
    match: {
      id: "meme-isengard",
      title: "They're Taking the Hobbits to Isengard!",
      message: "Tell me, where is Gandalf? Legolas spots Saruman's Uruk-hai racing west across Rohan.",
      tone: "gold",
      focusCoords: { x: 742, y: 582 },
    },
  },
  {
    patterns: ["and my axe"],
    match: {
      id: "meme-axe",
      title: "And My Axe!",
      message: "Gimli, son of Glóin, pledges Durin's Folk at the Council of Elrond.",
      tone: "gold",
      focusCoords: { x: 725, y: 332 },
    },
  },
  {
    patterns: ["mellon"],
    match: {
      id: "meme-mellon",
      title: "Pedo Mellon a Minno!",
      message: "Silver ithildin flares beside the West-gate of Khazad-dûm.",
      tone: "moon",
      focusCoords: { x: 754, y: 426 },
      openRiddle: "doors-of-durin",
    },
  },
  {
    patterns: ["my precious", "preciousss"],
    match: {
      id: "meme-precious",
      title: "My Precioussss...",
      message: "Pale eyes blink in the darkness beneath the High Pass of the Misty Mountains.",
      tone: "crimson",
      focusCoords: { x: 774, y: 314 },
      openRiddle: "riddles-in-the-dark",
    },
  },
];

/** Matches classic Tolkien lore phrases & fan memes typed in the search field. */
export function matchSearchMeme(rawQuery: string): SearchMemeMatch | null {
  const norm = normalizeSearchText(rawQuery).trim();
  if (norm.length < 5) return null;
  for (const rule of SEARCH_MEME_RULES) {
    if (rule.patterns.some((p) => norm.includes(p))) {
      return rule.match;
    }
  }
  return null;
}
