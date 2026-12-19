import type {
  EntityKind,
  RedBookActionKind,
  RedBookChapterId,
  RedBookStampId,
} from "./types.ts";

interface RedBookChapterSpec {
  id: RedBookChapterId;
  roman: string;
  title: string;
  subtitle: string;
  illustrationKind: EntityKind;
  illustrationId: string;
}

export interface RedBookStampSpec {
  id: RedBookStampId;
  chapterId: RedBookChapterId;
  title: string;
  sealLabel: string;
  tone: "gold" | "crimson" | "moon" | "emerald";
  description: string;
  hint: string;
  target: number;
  actionKind: RedBookActionKind;
  actionLabel: string;
  replayLabel: string;
}

export interface RedBookRankSpec {
  minStamps: number;
  title: string;
  note: string;
}

export const RED_BOOK_CHAPTERS: RedBookChapterSpec[] = [
  {
    id: "ages",
    roman: "I",
    title: "Across the Ages",
    subtitle: "From the Last Alliance to the King's Peace",
    illustrationKind: "location",
    illustrationId: "hobbiton",
  },
  {
    id: "war-table",
    roman: "II",
    title: "War Table & Shadow",
    subtitle: "Command both Free Peoples and Barad-dûr",
    illustrationKind: "battle",
    illustrationId: "battle-pelennor",
  },
  {
    id: "lore-quests",
    roman: "III",
    title: "Lore, Quests & Seeing-Stones",
    subtitle: "Branching fates, ancient riddles & Palantíri",
    illustrationKind: "location",
    illustrationId: "rivendell",
  },
  {
    id: "living-map",
    roman: "IV",
    title: "Living Map & Skies",
    subtitle: "Beacons, moonlit lenses, skies & hidden wonders",
    illustrationKind: "location",
    illustrationId: "mount-doom",
  },
];

export const RED_BOOK_STAMPS: RedBookStampSpec[] = [
  {
    id: "last-alliance",
    chapterId: "ages",
    title: "Oath of the Last Alliance",
    sealLabel: "S.A.",
    tone: "moon",
    description:
      "Trace the Second Age march of Gil-galad and Elendil to Orodruin.",
    hint: "Open Timeline → The Last Alliance (or Lore Codex → Ages).",
    target: 1,
    actionKind: "timeline-last-alliance",
    actionLabel: "Open Timeline",
    replayLabel: "Replay Timeline",
  },
  {
    id: "third-age-wayfarer",
    chapterId: "ages",
    title: "Wayfarer of Middle-earth",
    sealLabel: "V",
    tone: "emerald",
    description:
      "Inspect 5 cities, strongholds, or landmarks across the Third Age map.",
    hint: "Click pins on the map or browse Cities in the Lore Codex.",
    target: 5,
    actionKind: "codex-locations",
    actionLabel: "Browse Realms",
    replayLabel: "Browse Realms",
  },
  {
    id: "fourth-age-dawn",
    chapterId: "ages",
    title: "The King's Peace",
    sealLabel: "F.A.",
    tone: "gold",
    description: "Follow King Elessar's Peace into the dawn of the Fourth Age.",
    hint: "Open Timeline → The King's Peace (or Lore Codex → Ages).",
    target: 1,
    actionKind: "timeline-kings-peace",
    actionLabel: "Open Timeline",
    replayLabel: "Replay Timeline",
  },
  {
    id: "free-captain",
    chapterId: "war-table",
    title: "Captain of the West",
    sealLabel: "FREE",
    tone: "gold",
    description:
      "Claim victory commanding the Free Peoples in any War-Table battle.",
    hint: "Launch any battle from Modes → Battle and win as Free Peoples.",
    target: 1,
    actionKind: "battle-free",
    actionLabel: "Open War Table",
    replayLabel: "Replay Battle",
  },
  {
    id: "shadow-commander",
    chapterId: "war-table",
    title: "Servant of Barad-dûr",
    sealLabel: "EYE",
    tone: "crimson",
    description: "Claim victory commanding The Shadow in any War-Table battle.",
    hint: "Switch Command Side to The Shadow inside any battle briefing and win.",
    target: 1,
    actionKind: "battle-shadow",
    actionLabel: "Command Shadow",
    replayLabel: "Replay Shadow",
  },
  {
    id: "war-master",
    chapterId: "war-table",
    title: "Master of the War Table",
    sealLabel: "III",
    tone: "crimson",
    description:
      "Win 3 distinct battles across Middle-earth under either banner.",
    hint: "Conquer 3 different War-Table battlefields.",
    target: 3,
    actionKind: "battle-free",
    actionLabel: "Choose Battle",
    replayLabel: "Open War Table",
  },
  {
    id: "fate-chronicler",
    chapterId: "lore-quests",
    title: "Chronicler of Fates",
    sealLabel: "FATE",
    tone: "gold",
    description: "Reach any canon or alternate ending in Choose Your Path.",
    hint: "Play any Choose Your Path campaign to a canon or alternate ending.",
    target: 1,
    actionKind: "quest",
    actionLabel: "Play Quest",
    replayLabel: "Revisit Quest",
  },
  {
    id: "riddle-master",
    chapterId: "lore-quests",
    title: "Riddle-Master",
    sealLabel: "RUNE",
    tone: "moon",
    description:
      "Unlock a hidden door or solve any riddle across Middle-earth.",
    hint: "Open the top header's Riddles menu (or click a glowing rune on the map) and solve a riddle.",
    target: 1,
    actionKind: "riddle",
    actionLabel: "Open Riddles",
    replayLabel: "Revisit Riddles",
  },
  {
    id: "palantir-seer",
    chapterId: "lore-quests",
    title: "Keeper of the Stones",
    sealLabel: "ORB",
    tone: "moon",
    description:
      "Peer into 3 different Palantíri Seeing-stones across Arnor and Gondor.",
    hint: "Press P (or open Wonders → Palantíri Network in the top header) and gaze into 3 stones.",
    target: 3,
    actionKind: "palantiri",
    actionLabel: "Reveal Stones",
    replayLabel: "Gaze Again",
  },
  {
    id: "beacons-lit",
    chapterId: "living-map",
    title: "The Beacons Are Lit",
    sealLabel: "FIRE",
    tone: "gold",
    description: "Kindle the seven warning beacons along the White Mountains.",
    hint: "Press B or click a mountain beacon station between Minas Tirith and Rohan.",
    target: 1,
    actionKind: "beacons",
    actionLabel: "Light Beacons",
    replayLabel: "Relight Beacons",
  },
  {
    id: "sky-watcher",
    chapterId: "living-map",
    title: "Watcher of Skies & Lenses",
    sealLabel: "SKY",
    tone: "moon",
    description:
      "Experience both a secret Map Lens (M/R/L/W) and an Atmospheric Preset.",
    hint: "Toggle Moon-Letters, One Ring, Phial, or Rings & Wards, and choose a sky preset in the top-right gear menu.",
    target: 2,
    actionKind: "sky-lens",
    actionLabel: "Moon Lens",
    replayLabel: "Moon Lens",
  },
  {
    id: "wonder-seeker",
    chapterId: "living-map",
    title: "Seeker of Hidden Wonders",
    sealLabel: "★",
    tone: "emerald",
    description:
      "Uncover 3 hidden map easter eggs (Bag End smoke, White Ship, Eagles, etc.).",
    hint: "Click mysterious map details: Compass Rose, Grey Havens ship, Mount Doom, Lórien leaves, Isen flood, Erebor gate, Morgul crystal, Eagles, or Bag End chimney.",
    target: 3,
    actionKind: "easter-egg-hint",
    actionLabel: "Inspect Map",
    replayLabel: "Inspect Map",
  },
];

export const RED_BOOK_RANKS: RedBookRankSpec[] = [
  {
    minStamps: 0,
    title: "Shire Chronicler",
    note: "Blank parchment awaits in Bag End — begin your journey across Middle-earth.",
  },
  {
    minStamps: 3,
    title: "Bree-land Wayfarer",
    note: "Your ink marks the Crossroads and wild roads beyond the Shire.",
  },
  {
    minStamps: 6,
    title: "Dúnedain Lore-Seeker",
    note: "Both battlefields and ancient annals lie recorded beneath your seal.",
  },
  {
    minStamps: 9,
    title: "Scribe of Imladris",
    note: "Elrond's Hall of Fire could scarcely wish for a fuller Third Age chronicle.",
  },
  {
    minStamps: 12,
    title: "Keeper of the Red Book",
    note: "Every seal of Westmarch is stamped — from the Last Alliance to the Grey Havens.",
  },
];
