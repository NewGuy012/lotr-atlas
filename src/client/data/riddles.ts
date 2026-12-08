import { normalizeSearchText } from "../lib/codexSearch.ts";
import type { RiddlePuzzleId } from "./types.ts";

interface RiddleQuestion {
  id: string;
  verse: string[];
  acceptedAnswers: string[];
  choices: string[];
  gollumWin: string;
  gollumMiss: string;
}

export type PasswordPuzzleId = Exclude<RiddlePuzzleId, "riddles-in-the-dark">;

export interface RiddlePuzzleMetaSpec {
  id: RiddlePuzzleId;
  title: string;
  subtitle: string;
  dockSubtitle: string;
  lockedLabel: string;
  solvedLabel: string;
}

export const RIDDLE_PUZZLE_LIST: readonly RiddlePuzzleMetaSpec[] = [
  {
    id: "doors-of-durin",
    title: "Doors of Durin",
    subtitle: "West-gate of Moria",
    dockSubtitle: "Moria",
    lockedLabel: "Locked",
    solvedLabel: "Opened",
  },
  {
    id: "riddles-in-the-dark",
    title: "Riddles in the Dark",
    subtitle: "High Pass · Gollum",
    dockSubtitle: "Gollum",
    lockedLabel: "5 Riddles",
    solvedLabel: "Won",
  },
  {
    id: "erebor-keyhole",
    title: "Thrush's Keyhole",
    subtitle: "Back Door of Erebor",
    dockSubtitle: "Erebor Back Door",
    lockedLabel: "Locked",
    solvedLabel: "Opened",
  },
  {
    id: "dimholt-door",
    title: "Door of the Dimholt",
    subtitle: "Paths of the Dead",
    dockSubtitle: "Paths of the Dead",
    lockedLabel: "Shut",
    solvedLabel: "Unsealed",
  },
  {
    id: "cirith-ungol-watchers",
    title: "Two Watchers",
    subtitle: "Tower of Cirith Ungol",
    dockSubtitle: "Cirith Ungol",
    lockedLabel: "Guarded",
    solvedLabel: "Passed",
  },
];

export interface PasswordRiddleSpec {
  id: PasswordPuzzleId;
  inputId: string;
  inputLabel: string;
  placeholder: string;
  submitLabel: string;
  hintButtonLabel: string;
  initialReply: string;
  emptyReply: string;
  solvedReply: string;
  missReply: string;
  acceptedAnswers: readonly string[];
  partialReplies?: ReadonlyArray<{ answers: readonly string[]; reply: string }>;
  quickChoices?: readonly string[];
  inscription?: string;
  hint: string;
  secret: {
    title: string;
    subtitle: string;
    summary: string;
    quote: string;
  };
}

export const DURIN_INSCRIPTION = {
  sindarin: "Ennyn Durin Aran Moria · Pedo mellon a minno",
  translation: "The Doors of Durin, Lord of Moria. Speak, friend, and enter.",
  hint: "Look closely at the riddle itself: Gandalf realized 'Speak, friend' means say the Elvish (Sindarin) word for 'friend'...",
};

export const DURIN_SECRET_LORE = {
  title: "The West-gate & Chamber of Mazarbul",
  subtitle: "Secret Vault of Khazad-dûm Unlocked",
  summary:
    "Wrought in the Second Age by Narvi the Dwarf and Celebrimbor of Eregion, these doors answered no battering ram or spell of force—only an open word of friendship spoken in the Grey-elven tongue. Beyond the dark Mirrormere stairs wait Balin's tomb and the hidden mithril veins of Caradhras.",
  quote: "I have written it in the Book of Mazarbul... We cannot get out. Drums, drums in the deep.",
};

function normalizeAnswer(raw: string): string {
  return normalizeSearchText(raw.slice(0, 120))
    .replace(/[^a-z\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export const PASSWORD_RIDDLE_SPECS: Record<PasswordPuzzleId, PasswordRiddleSpec> = {
  "doors-of-durin": {
    id: "doors-of-durin",
    inputId: "durin-word-input",
    inputLabel: "Speak the password to the Doors of Durin",
    placeholder: "Speak the password…",
    submitLabel: "Speak Word",
    hintButtonLabel: "Gandalf's Hint",
    initialReply: "Trace the silver moon-letters carved into the western cliff of Khazad-dûm.",
    emptyReply: "Silence hangs over the dark pool beneath the Holly-trees. Speak a word aloud.",
    solvedReply:
      "The ithildin starlight blazes across the cliff! Silently, the twin doors of Durin swing wide into Khazad-dûm.",
    missReply:
      "The stone wall remains seamless under the pale moon. Study the second line of the inscription once more.",
    acceptedAnswers: ["mellon", "pedo mellon a minno"],
    partialReplies: [
      {
        answers: ["friend", "elvish friend", "a friend"],
        reply:
          "Gandalf taps his staff: 'Too literal! Think not of Westron—what is the Sindarin word for friend inscribed above the arch?'",
      },
      {
        answers: ["open", "enter", "speak"],
        reply: "Nothing stirs. Celebrimbor's doors yield to friendship, not command.",
      },
    ],
    hint: DURIN_INSCRIPTION.hint,
    secret: DURIN_SECRET_LORE,
  },
  "erebor-keyhole": {
    id: "erebor-keyhole",
    inputId: "erebor-answer-input",
    inputLabel: "Name the day of the hidden door",
    placeholder: "Or name the secret day…",
    submitLabel: "Insert Key",
    hintButtonLabel: "Elrond's Hint",
    initialReply: "Wait beside the grey stone where the thrush knocks at the waning of autumn.",
    emptyReply: "The blank cliff face reveals neither seam nor keyhole yet.",
    solvedReply:
      "A red ray of setting sun strikes the rock—cracks flash open and the heavy stone swings inward without a sound!",
    missReply:
      "The stone wall stays stubbornly shut. Try aligning the Autumn Sun & Crescent Moon dials above—or name the feast day inscribed by Thrór.",
    acceptedAnswers: ["durins day", "durin", "thrush", "the thrush", "keyhole", "last light"],
    inscription:
      "Stand by the grey stone when the thrush knocks, and the setting sun with the last light of Durin's Day will shine upon the key-hole.",
    hint: "Durin's Day arrives on the last New Moon of autumn when Sun and Crescent Moon stand in the western sky at once—align both dials to 'Last Light' (step 3) and 'New Crescent' (step 3), or speak 'Durin's Day'.",
    secret: {
      title: "The Secret Stair & Hall of Thrór",
      subtitle: "Back Door of Erebor Unsealed",
      summary:
        "As the thrush taps its snail-shell beside the grey stone, a needle-thin beam of setting autumn sun pierces the hidden keyhole five feet above the bay—opening the narrow Dwarven stair straight into Smaug's sleeping hall.",
      quote: "The last light of Durin's Day! Shine upon the key-hole!",
    },
  },
  "dimholt-door": {
    id: "dimholt-door",
    inputId: "dimholt-answer-input",
    inputLabel: "Claim authority at the Door of the Dimholt",
    placeholder: "Speak your lineage or blade…",
    submitLabel: "Command the Dead",
    hintButtonLabel: "Lore Hint",
    initialReply: "Chill darkness hangs beneath the standing stones of the Dimholt.",
    emptyReply: "Cold mountain wind hisses from the dark portal: 'Who dares tread the Dimholt?'",
    solvedReply:
      "Blue-white steel answers the dark! Pale spectral banners stir behind the standing stones—the Dead obey Isildur's Heir!",
    missReply:
      "A chill dread pushes you back from the threshold. Speak the name of the Reforged Blade or the High King's line.",
    acceptedAnswers: ["anduril", "narsil", "isildur", "heir of isildur", "elessar", "aragorn"],
    quickChoices: ["Andúril", "Heir of Isildur", "Helm Hammerhand", "Denethor II"],
    inscription:
      "The way is shut. It was made by those who are Dead, and the Dead keep it, until the time comes. The way is shut.",
    hint: "Only the true Heir of Isildur—bearing the Flame of the West reforged from Narsil's shards—may command the Stone of Erech.",
    secret: {
      title: "The Paths of the Dead",
      subtitle: "Oath of the Sleepless Dead Claimed",
      summary:
        "Beneath the haunted pine-woods of Dwimorberg, Aragorn Elessar steps past Baldor's bones and summons the Oathbreakers from the dark caverns to the Stone of Erech—turning Gondor's darkest peril into triumph at Pelargir.",
      quote: "Hear now the words of the Heir of Isildur! Your oath is at hand.",
    },
  },
  "cirith-ungol-watchers": {
    id: "cirith-ungol-watchers",
    inputId: "watchers-answer-input",
    inputLabel: "Invoke the light to break the Two Watchers ward",
    placeholder: "Speak the Elven star-cry…",
    submitLabel: "Raise Light",
    hintButtonLabel: "Sam's Hint",
    initialReply: "Twin three-headed stone Watchers bar the high cleft with unseen dread.",
    emptyReply: "An unseen wall of cold dread hangs between the two stone-carved Watchers.",
    solvedReply:
      "Clear white starlight flares between the three-headed stones! Their hidden ward snaps and the high stair opens.",
    missReply:
      "Red eyes glint inside the stone arches—sheer force cannot pass. Call upon Elbereth or the Phial's starlight!",
    acceptedAnswers: [
      "elbereth",
      "gilthoniel",
      "a elbereth gilthoniel",
      "earendil",
      "phial",
      "phial of starlight",
      "starlight",
      "galadriel",
    ],
    quickChoices: ["A Elbereth Gilthoniel", "Phial of Starlight", "Barrow-blade", "Cloak of Lórien"],
    inscription:
      "Twin stone Watchers sit crowned upon the cleft—silent, sleepless, barring all flesh from the high pass of Torech Ungol.",
    hint: "A mortal blade cannot shatter their invisible barrier—invoke the high Elven star-light of Varda / Eärendil.",
    secret: {
      title: "Ward of the Two Watchers Broken",
      subtitle: "High Cleft of Cirith Ungol Passed",
      summary:
        "Holding aloft the Phial of Galadriel with the sacred Elven cry 'A Elbereth Gilthoniel!', Samwise breaks the unseen malice of the Watchers and passes beyond the iron gate beneath the moon.",
      quote: "Aiya Eärendil elenion ancalima! The stone heads shudder and yield.",
    },
  },
};

export function checkPasswordRiddle(
  id: PasswordPuzzleId,
  raw: string,
): { solved: boolean; reply: string } {
  const spec = PASSWORD_RIDDLE_SPECS[id];
  const ans = normalizeAnswer(raw);
  if (!ans) return { solved: false, reply: spec.emptyReply };
  if (spec.acceptedAnswers.includes(ans)) return { solved: true, reply: spec.solvedReply };
  const partial = spec.partialReplies?.find((p) => p.answers.includes(ans));
  if (partial) return { solved: false, reply: partial.reply };
  return { solved: false, reply: spec.missReply };
}

export function checkDurinAnswer(raw: string): { solved: boolean; reply: string } {
  return checkPasswordRiddle("doors-of-durin", raw);
}

export const GOLLUM_RIDDLES: RiddleQuestion[] = [
  {
    id: "mountain",
    verse: [
      "What has roots as nobody sees,",
      "Is taller than trees,",
      "Up, up it goes,",
      "And yet never grows?",
    ],
    acceptedAnswers: ["mountain", "mountains", "a mountain"],
    choices: ["Mountain", "Cloud", "Tower", "Mallorn"],
    gollumWin: "Sss! Easy! Easy guess, precious—we knew that one!",
    gollumMiss: "Wrong, tricksy hobbit! Look at the stone walls rising above us—no!",
  },
  {
    id: "wind",
    verse: [
      "Voiceless it cries,",
      "Wingless flutters,",
      "Toothless bites,",
      "Mouthless mutters.",
    ],
    acceptedAnswers: ["wind", "the wind"],
    choices: ["Shadow", "Wind", "Fire", "River"],
    gollumWin: "Yes, yes, the wind! Shut your mouth—next one will catch you!",
    gollumMiss: "Gollum, gollum! Not that! What howls unseen over the High Pass?",
  },
  {
    id: "dark",
    verse: [
      "It cannot be seen, cannot be felt,",
      "Cannot be heard, cannot be smelt.",
      "It lies behind stars and under hills,",
      "And empty holes it fills.",
    ],
    acceptedAnswers: ["dark", "darkness", "the dark"],
    choices: ["Silence", "Mist", "Darkness", "Void"],
    gollumWin: "Dark! Yes, all around us in the tunnels, precious...",
    gollumMiss: "No, no! Look around this black cavern—even deeper than mist!",
  },
  {
    id: "fish",
    verse: [
      "Alive without breath,",
      "As cold as death;",
      "Never thirsty, ever drinking,",
      "All in mail never clinking.",
    ],
    acceptedAnswers: ["fish", "a fish", "fishes"],
    choices: ["Serpent", "Fish", "Stone", "Stream"],
    gollumWin: "Juicy sweet! Give it to us raw and wriggling—yes!",
    gollumMiss: "Gollum! It swims in the black subterranean lake, foolish thing!",
  },
  {
    id: "time",
    verse: [
      "This thing all things devours:",
      "Birds, beasts, trees, flowers;",
      "Gnaws iron, bites steel;",
      "Grinds hard stones to meal.",
    ],
    acceptedAnswers: ["time"],
    choices: ["Fire", "Winter", "Rust", "Time"],
    gollumWin: "Curse it! Time! How did you slip past us with the Precious?!",
    gollumMiss: "Give us our birthday present! Nothing outlasts it—think!",
  },
];

export function checkGollumRiddleAnswer(
  index: number,
  raw: string,
): { correct: boolean; reaction: string } {
  const riddle = GOLLUM_RIDDLES[index];
  if (!riddle) return { correct: false, reaction: "" };
  const ans = normalizeAnswer(raw);
  const correct = riddle.acceptedAnswers.includes(ans);
  return {
    correct,
    reaction: correct ? riddle.gollumWin : riddle.gollumMiss,
  };
}

export function checkEreborKeyholeAnswer(raw: string): { solved: boolean; reply: string } {
  return checkPasswordRiddle("erebor-keyhole", raw);
}

export function checkDimholtAnswer(raw: string): { solved: boolean; reply: string } {
  return checkPasswordRiddle("dimholt-door", raw);
}

export function checkCirithUngolAnswer(raw: string): { solved: boolean; reply: string } {
  return checkPasswordRiddle("cirith-ungol-watchers", raw);
}
