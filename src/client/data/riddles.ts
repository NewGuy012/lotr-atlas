export interface RiddleQuestion {
  id: string;
  verse: string[];
  acceptedAnswers: string[];
  choices: string[];
  gollumWin: string;
  gollumMiss: string;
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
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .replace(/\s+/g, " ");
}

export function checkDurinAnswer(raw: string): { solved: boolean; reply: string } {
  const ans = normalizeAnswer(raw);
  if (!ans) {
    return {
      solved: false,
      reply: "Silence hangs over the dark pool beneath the Holly-trees. Speak a word aloud.",
    };
  }
  if (ans === "mellon" || ans === "pedo mellon a minno") {
    return {
      solved: true,
      reply:
        "The ithildin starlight blazes across the cliff! Silently, the twin doors of Durin swing wide into Khazad-dûm.",
    };
  }
  if (ans === "friend" || ans === "elvish friend" || ans === "a friend") {
    return {
      solved: false,
      reply:
        "Gandalf taps his staff: 'Too literal! Think not of Westron—what is the Sindarin word for friend inscribed above the arch?'",
    };
  }
  if (ans === "open" || ans === "enter" || ans === "speak") {
    return {
      solved: false,
      reply:
        "Nothing stirs. Celebrimbor's doors yield to friendship, not command.",
    };
  }
  return {
    solved: false,
    reply:
      "The stone wall remains seamless under the pale moon. Study the second line of the inscription once more.",
  };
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
