interface RiddleQuestion {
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
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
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

export const EREBOR_KEYHOLE_LORE = {
  inscription: "Stand by the grey stone when the thrush knocks, and the setting sun with the last light of Durin's Day will shine upon the key-hole.",
  hint: "Durin's Day arrives on the last New Moon of autumn when Sun and Crescent Moon stand in the western sky at once—align both dials to 'Last Light' (step 3) and 'New Crescent' (step 3), or speak 'Durin's Day'.",
  secretTitle: "The Secret Stair & Hall of Thrór",
  secretSubtitle: "Back Door of Erebor Unsealed",
  secretSummary:
    "As the thrush taps its snail-shell beside the grey stone, a needle-thin beam of setting autumn sun pierces the hidden keyhole five feet above the bay—opening the narrow Dwarven stair straight into Smaug's sleeping hall.",
  quote: "The last light of Durin's Day! Shine upon the key-hole!",
};

export function checkEreborKeyholeAnswer(raw: string): { solved: boolean; reply: string } {
  const ans = normalizeAnswer(raw);
  if (!ans) {
    return { solved: false, reply: "The blank cliff face reveals neither seam nor keyhole yet." };
  }
  if (
    ans === "durins day" ||
    ans === "durin" ||
    ans === "thrush" ||
    ans === "the thrush" ||
    ans === "keyhole" ||
    ans === "last light"
  ) {
    return {
      solved: true,
      reply:
        "A red ray of setting sun strikes the rock—cracks flash open and the heavy stone swings inward without a sound!",
    };
  }
  return {
    solved: false,
    reply:
      "The stone wall stays stubbornly shut. Try aligning the Autumn Sun & Crescent Moon dials above—or name the feast day inscribed by Thrór.",
  };
}

export const DIMHOLT_DOOR_LORE = {
  inscription: "The way is shut. It was made by those who are Dead, and the Dead keep it, until the time comes. The way is shut.",
  hint: "Only the true Heir of Isildur—bearing the Flame of the West reforged from Narsil's shards—may command the Stone of Erech.",
  secretTitle: "The Paths of the Dead",
  secretSubtitle: "Oath of the Sleepless Dead Claimed",
  secretSummary:
    "Beneath the haunted pine-woods of Dwimorberg, Aragorn Elessar steps past Baldor's bones and summons the Oathbreakers from the dark caverns to the Stone of Erech—turning Gondor's darkest peril into triumph at Pelargir.",
  quote: "Hear now the words of the Heir of Isildur! Your oath is at hand.",
};

export function checkDimholtAnswer(raw: string): { solved: boolean; reply: string } {
  const ans = normalizeAnswer(raw);
  if (!ans) {
    return {
      solved: false,
      reply: "Cold mountain wind hisses from the dark portal: 'Who dares tread the Dimholt?'",
    };
  }
  if (
    ans === "anduril" ||
    ans === "narsil" ||
    ans === "isildur" ||
    ans === "heir of isildur" ||
    ans === "elessar" ||
    ans === "aragorn"
  ) {
    return {
      solved: true,
      reply:
        "Blue-white steel answers the dark! Pale spectral banners stir behind the standing stones—the Dead obey Isildur's Heir!",
    };
  }
  return {
    solved: false,
    reply:
      "A chill dread pushes you back from the threshold. Speak the name of the Reforged Blade or the High King's line.",
  };
}

export const CIRITH_UNGOL_LORE = {
  inscription: "Twin stone Watchers sit crowned upon the cleft—silent, sleepless, barring all flesh from the high pass of Torech Ungol.",
  hint: "A mortal blade cannot shatter their invisible barrier—invoke the high Elven star-light of Varda / Eärendil.",
  secretTitle: "Ward of the Two Watchers Broken",
  secretSubtitle: "High Cleft of Cirith Ungol Passed",
  secretSummary:
    "Holding aloft the Phial of Galadriel with the sacred Elven cry 'A Elbereth Gilthoniel!', Samwise breaks the unseen malice of the Watchers and passes beyond the iron gate beneath the moon.",
  quote: "Aiya Eärendil elenion ancalima! The stone heads shudder and yield.",
};

export function checkCirithUngolAnswer(raw: string): { solved: boolean; reply: string } {
  const ans = normalizeAnswer(raw);
  if (!ans) {
    return {
      solved: false,
      reply: "An unseen wall of cold dread hangs between the two stone-carved Watchers.",
    };
  }
  if (
    ans === "elbereth" ||
    ans === "gilthoniel" ||
    ans === "a elbereth gilthoniel" ||
    ans === "earendil" ||
    ans === "phial" ||
    ans === "starlight" ||
    ans === "galadriel"
  ) {
    return {
      solved: true,
      reply:
        "Clear white starlight flares between the three-headed stones! Their hidden ward snaps and the high stair opens.",
    };
  }
  return {
    solved: false,
    reply:
      "Red eyes glint inside the stone arches—sheer force cannot pass. Call upon Elbereth or the Phial's starlight!",
  };
}
