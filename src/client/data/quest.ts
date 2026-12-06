import type {
  QuestChoice,
  QuestFlag,
  QuestNode,
  QuestStats,
} from "./types.ts";

export const QUEST_START_NODE_ID = "council-rivendell";

export const INITIAL_QUEST_STATS: QuestStats = {
  hope: 65,
  stealth: 60,
  shadow: 15,
};

export const QUEST_FLAG_LABELS: Record<QuestFlag, string> = {
  hasPhial: "Phial of Galadriel",
  sparedGollum: "Gollum's Oath",
  gandalfSurvived: "Gandalf Unfallen",
  oathbreakers: "Army of the Dead",
  keptFellowship: "Fellowship United",
};

export function clampQuestStats(stats: QuestStats): QuestStats {
  const clampPct = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
  return {
    hope: clampPct(stats.hope),
    stealth: clampPct(stats.stealth),
    shadow: clampPct(stats.shadow),
  };
}

export function isChoiceAvailable(choice: QuestChoice, flags: ReadonlySet<QuestFlag>): boolean {
  if (choice.requiresFlag && !flags.has(choice.requiresFlag)) return false;
  if (choice.forbidFlag && flags.has(choice.forbidFlag)) return false;
  return true;
}

export function resolveQuestChoice(
  choice: QuestChoice,
  currentStats: QuestStats,
  currentFlags: ReadonlySet<QuestFlag>,
): { nextNodeId: string; nextStats: QuestStats; nextFlags: Set<QuestFlag> } {
  const nextStats = clampQuestStats({
    hope: currentStats.hope + (choice.delta.hope ?? 0),
    stealth: currentStats.stealth + (choice.delta.stealth ?? 0),
    shadow: currentStats.shadow + (choice.delta.shadow ?? 0),
  });
  const nextFlags = new Set(currentFlags);
  if (choice.setFlags) {
    for (const f of choice.setFlags) nextFlags.add(f);
  }

  let nextNodeId = choice.nextNodeId ?? QUEST_START_NODE_ID;
  if (choice.outcome) {
    const check = choice.outcome;
    const passes =
      (!check.requiresFlag || nextFlags.has(check.requiresFlag)) &&
      (check.minHope === undefined || nextStats.hope >= check.minHope) &&
      (check.minStealth === undefined || nextStats.stealth >= check.minStealth) &&
      (check.maxShadow === undefined || nextStats.shadow <= check.maxShadow);
    nextNodeId = passes ? check.successNodeId : check.fallbackNodeId;
  }

  return { nextNodeId, nextStats, nextFlags };
}

export const QUEST_NODES: QuestNode[] = [
  {
    id: "council-rivendell",
    act: "Act I · The Ring Goes South",
    title: "The Council of Elrond",
    locationId: "rivendell",
    coords: { x: 725, y: 332 },
    illustrationKind: "location",
    illustrationId: "rivendell",
    prose:
      "Autumn gold drifts through the gorge of Imladris as the Nine Walkers gather beside Elrond's fire. Before you lies the road south—every pass shadowed by spies of Saruman and Mordor. Which way shall the Fellowship turn first?",
    quote: "The Ring cannot stay here, nor can any ship bear it beyond the circles of the world.",
    choices: [
      {
        id: "take-caradhras",
        label: "Ascend the Redhorn Gate (Caradhras)",
        hint: "High mountain pass · Avoids Orc tunnels, risks winter storm",
        targetCoords: { x: 776, y: 404 },
        targetLabel: "Caradhras",
        delta: { hope: 5, stealth: -5, shadow: 5 },
        nextNodeId: "caradhras-pass",
      },
      {
        id: "enter-moria",
        label: "Strike Straight for the Gates of Moria",
        hint: "Subterranean shortcut · High stealth, dread of Durin's Bane",
        targetCoords: { x: 774, y: 424 },
        targetLabel: "Khazad-dûm",
        delta: { hope: -5, stealth: 10, shadow: 10 },
        nextNodeId: "moria-gates",
      },
      {
        id: "take-gap-of-rohan",
        label: "Skirt West Through the Gap of Rohan",
        hint: "Open plains · Keeps Gandalf safe, invites Saruman's gaze",
        targetCoords: { x: 716, y: 604 },
        targetLabel: "Gap of Rohan",
        delta: { hope: 5, stealth: -10, shadow: 15 },
        setFlags: ["gandalfSurvived"],
        nextNodeId: "gap-of-rohan",
      },
      {
        id: "sail-grey-havens",
        label: "Flee West to Círdan's Ships at Mithlond",
        hint: "Alternate lore gamble · Seek shelter beyond Belegaer",
        targetCoords: { x: 278, y: 342 },
        targetLabel: "Grey Havens",
        delta: { hope: -15, stealth: 5, shadow: 20 },
        nextNodeId: "grey-havens-counsel",
      },
    ],
  },
  {
    id: "grey-havens-counsel",
    act: "Act I · The Western Shores",
    title: "Quays of the Grey Havens",
    locationId: "grey-havens",
    coords: { x: 278, y: 342 },
    illustrationKind: "character",
    illustrationId: "gandalf",
    prose:
      "Salt wind sweeps the Gulf of Lhûn as Círdan the Shipwright meets you upon the white pier. He shakes his head gravely: 'They who dwell beyond the Sea will not receive the Ring, for it belongs to the Doom of Middle-earth.' Yet a swift swan-ship stands moored at the quay.",
    quote: "White shores lie beyond, yet darkness rises behind you in Eriador.",
    choices: [
      {
        id: "board-white-ship",
        label: "Board the Swan-Ship and Sail Into the West",
        hint: "Abandon the lands of Men and Elves to Sauron",
        targetCoords: { x: 140, y: 332 },
        targetLabel: "Belegaer",
        delta: { hope: -30, shadow: 25 },
        nextNodeId: "ending-sundered-seas",
      },
      {
        id: "turn-east-with-rangers",
        label: "Heed Círdan's Counsel — Ride East to the Gap of Rohan",
        hint: "Rejoin the war with Dúnedain guides and Gandalf intact",
        targetCoords: { x: 716, y: 604 },
        targetLabel: "Gap of Rohan",
        delta: { hope: 10, shadow: 5 },
        setFlags: ["gandalfSurvived"],
        nextNodeId: "gap-of-rohan",
      },
    ],
  },
  {
    id: "caradhras-pass",
    act: "Act I · The Cruel Peak",
    title: "Blizzard on Caradhras",
    coords: { x: 776, y: 404 },
    illustrationKind: "character",
    illustrationId: "aragorn",
    prose:
      "Screaming sleet drives down from the Redhorn until snow rises higher than the Hobbits' heads. Boromir and Aragorn brace against boulders as dark voices ride the gale—Saruman's malice or the mountain itself bars the crest.",
    quote: "Caradhras has not forgiven us. We must go down, and choose another road.",
    choices: [
      {
        id: "retreat-to-moria",
        label: "Retreat Beneath the Mountain — To the Doors of Durin",
        hint: "Follow the canonical descent into Khazad-dûm",
        targetCoords: { x: 774, y: 424 },
        targetLabel: "Moria",
        delta: { hope: -5, stealth: 5 },
        nextNodeId: "moria-gates",
      },
      {
        id: "march-to-gap",
        label: "Descend Eregion and Risk the Gap of Rohan",
        hint: "Preserve Gandalf from the Balrog, though Orthanc watches",
        targetCoords: { x: 716, y: 604 },
        targetLabel: "Gap of Rohan",
        delta: { hope: 5, stealth: -15, shadow: 10 },
        setFlags: ["gandalfSurvived"],
        nextNodeId: "gap-of-rohan",
      },
    ],
  },
  {
    id: "moria-gates",
    act: "Act I · The Dark of Moria",
    title: "Beneath the Doors of Durin",
    locationId: "moria",
    coords: { x: 774, y: 424 },
    illustrationKind: "location",
    illustrationId: "moria",
    prose:
      "Moonlight silver-etches the holly trees of Hollin as the western doors swing shut behind you. Ahead lie forty miles of black pillars, cracked stairways, and echoes that seem to listen in the deep.",
    quote: "Speak, friend, and enter.",
    choices: [
      {
        id: "creep-quietly-moria",
        label: "Keep Utter Silence Through the Second Hall",
        hint: "Preserves stealth toward the narrow Bridge",
        targetCoords: { x: 788, y: 424 },
        targetLabel: "Bridge of Khazad-dûm",
        delta: { stealth: 10, shadow: 5 },
        nextNodeId: "moria-bridge",
      },
      {
        id: "moria-chamber-stand",
        label: "Tarry in the Chamber of Mazarbul by Torchlight",
        hint: "Learn Balin's fate, risking Orc drums in the deep",
        targetCoords: { x: 794, y: 424 },
        targetLabel: "Dimrill Dale",
        delta: { stealth: -15, shadow: 15 },
        nextNodeId: "moria-drums",
      },
    ],
  },
  {
    id: "moria-drums",
    act: "Act I · Drums in the Deep",
    title: "The Chamber of Mazarbul",
    locationId: "moria",
    coords: { x: 784, y: 424 },
    illustrationKind: "battle",
    illustrationId: "battle-azanulbizar",
    prose:
      "Booming drums shake dust from the tombs: *Doom, doom!* Cave-trolls batter the oak doors, and behind the Goblin horde rolls a vast shadow wreathed in flame—Durin's Bane has awakened.",
    quote: "They have a cave-troll! Lead on to the Bridge!",
    choices: [
      {
        id: "gandalf-holds-bridge",
        label: "Run for Dimrill Dale While Gandalf Holds the Bridge",
        hint: "Canon sacrifice · Gandalf falls, the Company escapes",
        targetCoords: { x: 842, y: 446 },
        targetLabel: "Lothlórien",
        delta: { hope: -15, stealth: 5, shadow: 10 },
        nextNodeId: "lothlorien-haven",
      },
      {
        id: "stand-together-vs-balrog",
        label: "Stand Shoulder-to-Shoulder Beside Mithrandir",
        hint: "High Hope test (≥60) · Fight together or perish in flame",
        targetCoords: { x: 842, y: 446 },
        targetLabel: "East Gate",
        delta: { hope: -15, shadow: 20 },
        outcome: {
          minHope: 55,
          successNodeId: "lothlorien-haven",
          fallbackNodeId: "ending-shadow",
        },
      },
    ],
  },
  {
    id: "moria-bridge",
    act: "Act I · The Flame of Anor",
    title: "Bridge of Khazad-dûm",
    locationId: "moria",
    coords: { x: 788, y: 424 },
    illustrationKind: "location",
    illustrationId: "moria",
    prose:
      "Even in silence the nameless shadow senses the Secret Fire. Upon the narrow arch of stone above the chasm, the Balrog unfurls wings of smoke and lifts a blade of white fire.",
    quote: "You cannot pass! I am a servant of the Secret Fire, wielder of the flame of Anor.",
    choices: [
      {
        id: "shatter-bridge-canon",
        label: "Let Gandalf Shatter the Bridge and Plunge with the Foe",
        hint: "Canon path · Grief tempers the Fellowship's resolve",
        targetCoords: { x: 842, y: 446 },
        targetLabel: "Lothlórien",
        delta: { hope: 5, stealth: 10 },
        nextNodeId: "lothlorien-haven",
      },
      {
        id: "collapse-arch-early",
        label: "Topple the Chasm Pillar Early with Dwarven Craft",
        hint: "Saves Gandalf the Grey, though noise alerts Moria's Orcs",
        targetCoords: { x: 842, y: 446 },
        targetLabel: "Lothlórien",
        delta: { hope: 10, stealth: -10, shadow: 10 },
        setFlags: ["gandalfSurvived"],
        nextNodeId: "lothlorien-haven",
      },
    ],
  },
  {
    id: "gap-of-rohan",
    act: "Act I · Shadow of Orthanc",
    title: "The Gap of Rohan",
    coords: { x: 716, y: 604 },
    illustrationKind: "battle",
    illustrationId: "destruction-isengard",
    prose:
      "South of Dunland, black crows wheel across the sky—crebain spying for Isengard. Yet Gandalf stands unfallen at your side, his keen eyes scanning the ancient pines of Fangorn Forest to the east.",
    quote: "Orthanc lies uncomfortably near, yet not all trees bow to Saruman.",
    choices: [
      {
        id: "slip-into-fangorn",
        label: "Slip Secretly Into Fangorn Forest",
        hint: "Avoid Uruk patrols and seek the ancient Ents",
        targetCoords: { x: 822, y: 572 },
        targetLabel: "Fangorn",
        delta: { hope: 10, stealth: 10 },
        nextNodeId: "fangorn-council",
      },
      {
        id: "challenge-isen-scouts",
        label: "Strike Saruman's Scouts Along the Isen Fords",
        hint: "Bold raid · Raises Shadow's attention",
        targetCoords: { x: 742, y: 582 },
        targetLabel: "Isengard",
        delta: { stealth: -15, shadow: 20 },
        nextNodeId: "isengard-skirmish",
      },
    ],
  },
  {
    id: "isengard-skirmish",
    act: "Act I · Gates of Nan Curunír",
    title: "Skirmish Before Isengard",
    locationId: "isengard",
    coords: { x: 742, y: 582 },
    illustrationKind: "battle",
    illustrationId: "destruction-isengard",
    prose:
      "A vanguard of white-handed Uruk-hai intercepts the Company beneath the shadow of Orthanc's obsidian spire. Iron horns echo across the valley!",
    quote: "A wizard should know better!",
    choices: [
      {
        id: "gandalf-breaks-sortie",
        label: "Gandalf Commands the Pass While Aragorn Clears the Way",
        hint: "Honest steel keeps Shadow at bay",
        targetCoords: { x: 822, y: 572 },
        targetLabel: "Fangorn",
        delta: { hope: 10, shadow: 10 },
        nextNodeId: "fangorn-council",
      },
      {
        id: "slip-ring-on-briefly",
        label: "Slip the Ring Onto Your Finger to Vanish",
        hint: "Quick escape, but Sauron's Eye snaps toward you",
        targetCoords: { x: 822, y: 572 },
        targetLabel: "Fangorn",
        delta: { hope: -15, stealth: 5, shadow: 30 },
        nextNodeId: "fangorn-council",
      },
    ],
  },
  {
    id: "fangorn-council",
    act: "Act II · Shepherds of the Trees",
    title: "Wellinghall in Fangorn",
    locationId: "fangorn",
    coords: { x: 822, y: 572 },
    illustrationKind: "character",
    illustrationId: "gandalf",
    prose:
      "Deep beneath mossy canopies, Treebeard regards Gandalf and the Hobbits with slow, amber eyes. Here the Company can rally the Ents early—or turn north up the Anduin to seek Galadriel's blessing.",
    quote: "Side? I am on nobody's side, because nobody is on my side, little orc.",
    choices: [
      {
        id: "rouse-entmoot-early",
        label: "Rouse the Ents & March Southeast Together to Amon Hen",
        hint: "Neutralizes Isengard early and keeps the Company united",
        targetCoords: { x: 955, y: 622 },
        targetLabel: "Amon Hen",
        delta: { hope: 15, shadow: -5 },
        setFlags: ["keptFellowship"],
        nextNodeId: "amon-hen",
      },
      {
        id: "visit-lorien-from-fangorn",
        label: "Journey North to Lothlórien for Elven Counsel",
        hint: "Seek the Mirror & Phial of Galadriel",
        targetCoords: { x: 842, y: 446 },
        targetLabel: "Lothlórien",
        delta: { hope: 10, stealth: 5 },
        nextNodeId: "lothlorien-haven",
      },
    ],
  },
  {
    id: "lothlorien-haven",
    act: "Act II · The Golden Wood",
    title: "The Mirror of Galadriel",
    locationId: "lothlorien",
    coords: { x: 842, y: 446 },
    illustrationKind: "character",
    illustrationId: "legolas",
    prose:
      "Golden mallorn leaves shelter Caras Galadhon from time itself. Beside a silver basin filled from the mountain stream, Lady Galadriel offers a glimpse of things that were, things that are, and things that yet may be.",
    quote: "May it be a light to you in dark places, when all other lights go out.",
    choices: [
      {
        id: "gaze-mirror-receive-phial",
        label: "Look Into the Mirror and Accept the Star-Phial",
        hint: "Unlocks Phial of Galadriel for the darkest paths ahead",
        targetCoords: { x: 955, y: 622 },
        targetLabel: "Amon Hen",
        delta: { hope: 15, stealth: 5 },
        setFlags: ["hasPhial"],
        nextNodeId: "amon-hen",
      },
      {
        id: "embark-anduin-immediately",
        label: "Decline the Mirror and Launch the Boats on the Anduin",
        hint: "Avoids peering toward the Eye; faster departure",
        targetCoords: { x: 955, y: 622 },
        targetLabel: "Amon Hen",
        delta: { stealth: 10, shadow: 5 },
        nextNodeId: "amon-hen",
      },
    ],
  },
  {
    id: "amon-hen",
    act: "Act II · The Breaking",
    title: "Crossroads at Amon Hen",
    locationId: "amon-hen",
    coords: { x: 955, y: 622 },
    illustrationKind: "battle",
    illustrationId: "breaking-fellowship",
    prose:
      "Above the roar of the Falls of Rauros, the Company must decide the fate of Middle-earth. To the east stretch the jagged crags toward Mordor; to the southwest beckon the seven white walls of Minas Tirith.",
    quote: "The road to Mordor lies east—or shall we turn the Ring's might toward Gondor?",
    choices: [
      {
        id: "slip-east-with-sam",
        label: "Row East with Sam Alone Toward Emyn Muil",
        hint: "Canon path · Maximum stealth while Aragorn draws the enemy",
        targetCoords: { x: 1038, y: 644 },
        targetLabel: "Emyn Muil",
        delta: { hope: 5, stealth: 15 },
        nextNodeId: "emyn-muil",
      },
      {
        id: "heed-boromir-minas-tirith",
        label: "Heed Boromir — Carry the Ring to Minas Tirith",
        hint: "Alternate path · Rally Gondor directly, perilous temptation",
        targetCoords: { x: 1018, y: 748 },
        targetLabel: "Minas Tirith",
        delta: { hope: -10, stealth: -20, shadow: 20 },
        nextNodeId: "minas-tirith-hall",
      },
      {
        id: "march-united-east",
        label: "Keep the Fellowship United Under Gandalf's Lead",
        hint: "Requires Gandalf Unfallen · March openly to challenge the Gate",
        targetCoords: { x: 1098, y: 664 },
        targetLabel: "Black Gate",
        delta: { hope: 10, stealth: -10, shadow: 10 },
        requiresFlag: "gandalfSurvived",
        setFlags: ["keptFellowship"],
        nextNodeId: "black-gate-feint",
      },
    ],
  },
  {
    id: "minas-tirith-hall",
    act: "Act III · The White City",
    title: "The Hall of Steward Denethor",
    locationId: "minas-tirith",
    coords: { x: 1018, y: 748 },
    illustrationKind: "location",
    illustrationId: "minas-tirith",
    prose:
      "Morgul clouds already darken Pelennor as you ascend the seven circles of Minas Tirith. In the cold stone hall beneath the Tower of Ecthelion, Steward Denethor's grey eyes fasten hungrily upon the chain around your neck.",
    quote: "How should a mere halfling govern what the Lords of Gondor have bled to hold?",
    choices: [
      {
        id: "claim-ring-on-throne",
        label: "Unveil the One Ring to Command Gondor's Legions",
        hint: "Break the siege in fiery splendor—and doom the West to a new tyrant",
        targetCoords: { x: 1018, y: 748 },
        targetLabel: "White Throne",
        delta: { hope: -35, shadow: 35 },
        nextNodeId: "ending-ring-lord",
      },
      {
        id: "flee-with-faramir",
        label: "Refuse Denethor — Slip East with Faramir's Rangers",
        hint: "Escape across the Anduin toward Ithilien and the secret stair",
        targetCoords: { x: 1094, y: 752 },
        targetLabel: "Ithilien",
        delta: { hope: 10, stealth: 10, shadow: 5 },
        nextNodeId: "ithilien-crossroads",
      },
      {
        id: "march-gondor-to-morannon",
        label: "Ride Beside Aragorn & Éomer to the Black Gate",
        hint: "Desperate gamble to punch through the Morannon",
        targetCoords: { x: 1098, y: 664 },
        targetLabel: "Morannon",
        delta: { hope: 5, stealth: -20, shadow: 20 },
        nextNodeId: "black-gate-feint",
      },
    ],
  },
  {
    id: "emyn-muil",
    act: "Act III · The Dead Marshes",
    title: "Crags of Emyn Muil",
    coords: { x: 1038, y: 644 },
    illustrationKind: "character",
    illustrationId: "frodo",
    prose:
      "Gray jagged ridges trap you in endless stone mazes until a thin, rasping creature creeps down the rockface behind you—Gollum, drawn by the Precious. Sam reaches for his rope and blade.",
    quote: "Many that live deserve death. And some that die deserve life. Can you give it to them?",
    choices: [
      {
        id: "spare-and-bind-gollum",
        label: "Show Pity — Bind Gollum to Guide You Through the Marshes",
        hint: "Unlocks Gollum's Oath and the hidden route via Ithilien",
        targetCoords: { x: 1094, y: 752 },
        targetLabel: "Ithilien",
        delta: { hope: 10, stealth: 15, shadow: -5 },
        setFlags: ["sparedGollum"],
        nextNodeId: "ithilien-crossroads",
      },
      {
        id: "drive-gollum-away",
        label: "Drive Gollum Away and Brave the Marshes Alone",
        hint: "Leads straight to the fortified northern Black Gate",
        targetCoords: { x: 1098, y: 664 },
        targetLabel: "Black Gate",
        delta: { hope: -10, stealth: -10, shadow: 15 },
        nextNodeId: "black-gate-approach",
      },
    ],
  },
  {
    id: "black-gate-approach",
    act: "Act III · The Towers of the Teeth",
    title: "Before the Black Gate",
    locationId: "black-gate",
    coords: { x: 1098, y: 664 },
    illustrationKind: "battle",
    illustrationId: "battle-morannon",
    prose:
      "Between two jagged cliffs of black slag stretches the iron wall of the Morannon. Thousands of Easterlings and Haradrim march across the ash-plain beneath the watchful Towers of the Teeth. No bird flies across unchallenged.",
    quote: "The Black Gate is closed. Another way must be found.",
    choices: [
      {
        id: "turn-south-to-ungol",
        label: "Creep South Under Shadow of Ephel Dúath",
        hint: "Long detour toward the high pass above Minas Morgul",
        targetCoords: { x: 1124, y: 742 },
        targetLabel: "Cirith Ungol",
        delta: { stealth: 5, shadow: 10 },
        nextNodeId: "cirith-ungol",
      },
      {
        id: "ring-sneak-morannon",
        label: "Put On the Ring and Dash Through the Opening Gate",
        hint: "Shadow check (≤45) · Extreme peril under Sauron's own porch",
        targetCoords: { x: 1124, y: 742 },
        targetLabel: "Udûn",
        delta: { stealth: 10, shadow: 35 },
        outcome: {
          maxShadow: 45,
          successNodeId: "cirith-ungol",
          fallbackNodeId: "ending-shadow",
        },
      },
    ],
  },
  {
    id: "ithilien-crossroads",
    act: "Act III · Morgul Vale",
    title: "Crossroads of the Fallen King",
    locationId: "minas-morgul",
    coords: { x: 1094, y: 752 },
    illustrationKind: "location",
    illustrationId: "minas-tirith",
    prose:
      "In a silent twilight glade before the glowing green towers of Minas Morgul, an ancient stone king wears a crown of golden stonecrop. Above the deadly bridge winds an almost invisible cleft in the cliffs.",
    quote: "Look! The king has got a crown again!",
    choices: [
      {
        id: "climb-cirith-ungol",
        label: "Ascend the Secret Stair of Cirith Ungol",
        hint: "Bypass the Witch-king's legions through the mountain pass",
        targetCoords: { x: 1124, y: 742 },
        targetLabel: "Cirith Ungol",
        delta: { stealth: 10, shadow: 5 },
        nextNodeId: "cirith-ungol",
      },
      {
        id: "join-western-feint",
        label: "Meet Aragorn's Captains Before the Black Gate",
        hint: "Risk open war at the Morannon to draw the Eye",
        targetCoords: { x: 1098, y: 664 },
        targetLabel: "Black Gate",
        delta: { hope: 10, stealth: -15, shadow: 15 },
        nextNodeId: "black-gate-feint",
      },
    ],
  },
  {
    id: "black-gate-feint",
    act: "Act IV · The Last Debate",
    title: "Stand at the Morannon",
    locationId: "black-gate",
    coords: { x: 1098, y: 664 },
    illustrationKind: "character",
    illustrationId: "aragorn",
    prose:
      "Outnumbered ten to one on the twin slag-hills, Aragorn's banners snap in the bitter wind from Gorgoroth. Every eye in Barad-dûr pivots northward toward the steel of the West—giving the Ring-bearers one razor-thin hour.",
    quote: "For Frodo.",
    choices: [
      {
        id: "hold-hills-for-ringbearer",
        label: "Hold the Twin Hills While the Ring Reaches Orodruin",
        hint: "Hope check (≥65) · Slip to Mount Doom beneath the distraction",
        targetCoords: { x: 1185, y: 736 },
        targetLabel: "Mount Doom",
        delta: { hope: 15, shadow: 10 },
        outcome: {
          minHope: 65,
          successNodeId: "mount-doom-brink",
          fallbackNodeId: "ending-shadow",
        },
      },
      {
        id: "white-council-assault",
        label: "Unleash Gandalf & the Eagles in Full Storm of the Gate",
        hint: "Requires Gandalf Unfallen · Victory of the White Council",
        targetCoords: { x: 1185, y: 736 },
        targetLabel: "Orodruin",
        delta: { hope: 10, shadow: 20 },
        requiresFlag: "gandalfSurvived",
        nextNodeId: "ending-white-council",
      },
    ],
  },
  {
    id: "cirith-ungol",
    act: "Act IV · Torech Ungol",
    title: "Shelob's Lair",
    coords: { x: 1124, y: 742 },
    illustrationKind: "character",
    illustrationId: "frodo",
    prose:
      "A stifling stench fills the high mountain tunnel where webs as thick as cables hang across the blackness. From a sunken vault, eight clustered eyes gleam with ancient, unquenchable hunger.",
    quote: "Aiya Eärendil Elenion Ancalima!",
    choices: [
      {
        id: "raise-phial-of-galadriel",
        label: "Lift High the Phial of Galadriel in Elvish Praise",
        hint: "Requires Phial · Blinds Shelob and lifts the Hobbits' hearts",
        targetCoords: { x: 1185, y: 736 },
        targetLabel: "Mount Doom",
        delta: { hope: 15, stealth: 10, shadow: -10 },
        requiresFlag: "hasPhial",
        nextNodeId: "mount-doom-brink",
      },
      {
        id: "hew-webs-with-sting",
        label: "Slash Through the Webs with Sting & Barrow-blade",
        hint: "Costly battle in darkness, yet wins the road to Gorgoroth",
        targetCoords: { x: 1185, y: 736 },
        targetLabel: "Mount Doom",
        delta: { hope: -5, stealth: -5, shadow: 15 },
        nextNodeId: "mount-doom-brink",
      },
    ],
  },
  {
    id: "mount-doom-brink",
    act: "Act IV · Sammath Naur",
    title: "The Cracks of Doom",
    locationId: "mount-doom",
    coords: { x: 1185, y: 736 },
    illustrationKind: "location",
    illustrationId: "mount-doom",
    prose:
      "At last you stand upon the narrow stone tongue hanging above the molten heart of Orodruin. The air roars with volcanic heat, and the Ring burns like white iron against your skin—its voice whispering with absolute promise.",
    quote: "I am glad you are here with me. Here at the end of all things, Sam.",
    choices: [
      {
        id: "invoke-pity-and-starlight",
        label: "Hold Fast to Bilbo's Pity & the Starlight of Eärendil",
        hint: "Requires Phial · With Gollum's Oath & High Hope, unlocks Secret Golden Ending",
        targetCoords: { x: 1185, y: 736 },
        targetLabel: "Sammath Naur",
        delta: { hope: 10 },
        requiresFlag: "hasPhial",
        outcome: {
          requiresFlag: "sparedGollum",
          minHope: 70,
          maxShadow: 55,
          successNodeId: "ending-mercy",
          fallbackNodeId: "ending-canon",
        },
      },
      {
        id: "cast-fate-at-cracks",
        label: "Struggle at the Precipice Until Destiny Plays Its Hand",
        hint: "Shadow check (≤75) · Leads to the canonical unmaking",
        targetCoords: { x: 1185, y: 736 },
        targetLabel: "Cracks of Doom",
        delta: { shadow: 5 },
        outcome: {
          maxShadow: 75,
          successNodeId: "ending-canon",
          fallbackNodeId: "ending-shadow",
        },
      },
      {
        id: "strike-beside-gandalf",
        label: "Stand Firm with Gandalf the Grey at the Rim of Fire",
        hint: "Requires Gandalf Unfallen · Alternate White Council triumph",
        targetCoords: { x: 1185, y: 736 },
        targetLabel: "Orodruin",
        delta: { hope: 10 },
        requiresFlag: "gandalfSurvived",
        nextNodeId: "ending-white-council",
      },
      {
        id: "claim-ring-at-mount-doom",
        label: "Place the Ring Upon Your Finger and Declare Yourself Lord",
        hint: "Yield completely at the source of Sauron's power",
        targetCoords: { x: 1236, y: 722 },
        targetLabel: "Barad-dûr",
        delta: { hope: -40, shadow: 40 },
        nextNodeId: "ending-shadow",
      },
    ],
  },

  // ── Terminal Endings (6 Distinct Outcomes) ──
  {
    id: "ending-canon",
    act: "Epilogue · The Fourth Age",
    title: "Return of the King",
    locationId: "minas-tirith",
    coords: { x: 1018, y: 748 },
    illustrationKind: "location",
    illustrationId: "minas-tirith",
    prose:
      "At the brink of the Cracks of Doom, even as the Ring's weight overwhelms mortal will, fate's long-woven threads draw tight. The One Ring tumbles into the roaring magma, Barad-dûr shatters in thunder, and the Great Eagles sweep down to bear the Ring-bearers from the ash.",
    choices: [],
    ending: {
      id: "ending-canon",
      title: "Return of the King",
      subtitle: "Canonical Triumph · March 25, T.A. 3019",
      tone: "golden",
      badge: "Canon Ending",
      epilogue:
        "Aragorn II Elessar is crowned beneath the newly blossomed White Tree of Minas Tirith. The Shire is restored by Samwise's mallorn seed, and the Red Book of Westmarch preserves your deeds forever.",
      quote: "The Eagles are coming! Well, I'm back.",
    },
  },
  {
    id: "ending-white-council",
    act: "Epilogue · Alternate Canon",
    title: "The White Council Triumphant",
    locationId: "rivendell",
    coords: { x: 725, y: 332 },
    illustrationKind: "character",
    illustrationId: "gandalf",
    prose:
      "Because Gandalf the Grey escaped the abyss of Khazad-dûm unbroken, wisdom guided the Fellowship across every storm. By coordinated swiftness between Rohan, Gondor, and Orodruin, the Ring is unmade before Sauron's full host can crush Minas Tirith.",
    choices: [],
    ending: {
      id: "ending-white-council",
      title: "The White Council Triumphant",
      subtitle: "Gandalf Unfallen · Alternate Canon",
      tone: "golden",
      badge: "What-If Victory",
      epilogue:
        "Théoden and Boromir live to see the Fourth Age dawn over rebuilt Osgiliath, and the Grey Pilgrim walks beside King Elessar under silver stars before taking ship at Mithlond.",
      quote: "Many paths lay dark before us, yet wisdom kept the light unbroken.",
    },
  },
  {
    id: "ending-mercy",
    act: "Epilogue · Secret Golden Chronicle",
    title: "The Pity of Bilbo",
    locationId: "hobbiton",
    coords: { x: 432, y: 344 },
    illustrationKind: "location",
    illustrationId: "hobbiton",
    prose:
      "Every thread of mercy held true: you spared Gollum in the wilds, carried Galadriel's star-glass through Shelob's dark, and walked into Sammath Naur with unclouded hope. In the blaze of Eärendil's starlight, the Ring perishes while Frodo's heart stays whole.",
    choices: [],
    ending: {
      id: "ending-mercy",
      title: "The Pity of Bilbo",
      subtitle: "Mercy, Starlight & Unbroken Hope",
      tone: "golden",
      badge: "Secret Golden Ending",
      epilogue:
        "No lingering shadow haunts Bag End when golden spring returns to the Shire. Beneath the Party Tree, four Hobbits lift their pints beneath the quiet smile of Gandalf.",
      quote: "The pity of Bilbo may rule the fate of many.",
    },
  },
  {
    id: "ending-ring-lord",
    act: "Epilogue · Alternate Lore",
    title: "Ring-Lord of the White City",
    locationId: "minas-tirith",
    coords: { x: 1018, y: 748 },
    illustrationKind: "character",
    illustrationId: "sauron",
    prose:
      "Answering Gondor's desperate need, you bend the One Ring to your own will atop the Citadel. Mordor's legions break in terror before the White Gates—yet Elrond and Galadriel weep in the North, knowing only the crown has changed heads.",
    choices: [],
    ending: {
      id: "ending-ring-lord",
      title: "Ring-Lord of the White City",
      subtitle: "The Warning of Boromir & Gandalf",
      tone: "cautionary",
      badge: "Cautionary Ending",
      epilogue:
        "Peace falls across Pelennor—cold, iron-ordered, and silent. Even the White Tree turns stony grey as the new Ring-lord gazes east toward conquered Gorgoroth.",
      quote: "Do not tempt me! Through me it would wield a power too great and terrible to imagine.",
    },
  },
  {
    id: "ending-sundered-seas",
    act: "Epilogue · Alternate Lore",
    title: "Beyond the Sundered Seas",
    locationId: "grey-havens",
    coords: { x: 278, y: 342 },
    illustrationKind: "location",
    illustrationId: "rivendell",
    prose:
      "Your swan-ship glides beyond the mists of Belegaer—yet the Straight Road bars passage to any vessel bearing the Master-Ring. Drifting between shadowed shores, you watch distant beacons flare across falling Eriador as Sauron's unopposed armies march west.",
    choices: [],
    ending: {
      id: "ending-sundered-seas",
      title: "Beyond the Sundered Seas",
      subtitle: "The Gamble Rejected at Elrond's Council",
      tone: "cautionary",
      badge: "Lore What-If",
      epilogue:
        "Even the Elves of Lindon cannot shelter Middle-earth from a storm delayed rather than unmade. At last you turn the prow back toward burning shores to face what was left undone.",
      quote: "They who dwell beyond the Sea would not receive it, for good or ill.",
    },
  },
  {
    id: "ending-shadow",
    act: "Epilogue · The Second Darkness",
    title: "Shadow Over Orodruin",
    locationId: "barad-dur",
    coords: { x: 1236, y: 722 },
    illustrationKind: "character",
    illustrationId: "sauron",
    prose:
      "A piercing shriek splits the ash clouds as the Nazgûl plummet like falling stars. Beneath the Lidless Eye, stealth fails and the One Ring returns to its Master's blackened hand.",
    choices: [],
    ending: {
      id: "ending-shadow",
      title: "Shadow Over Orodruin",
      subtitle: "The Eye Reclaims Its Own",
      tone: "shadow",
      badge: "Shadow Ending",
      epilogue:
        "Minas Tirith falls beneath twilight, the Golden Wood fades into ash, and the Third Age ends in endless night. Yet the Red Book awaits another brave traveler to rewrite the chronicle.",
      quote: "One Ring to rule them all, and in the darkness bind them.",
    },
  },
];

export const QUEST_NODE_BY_ID = new Map(QUEST_NODES.map((n) => [n.id, n]));
export const QUEST_ENDINGS = QUEST_NODES.filter((n) => Boolean(n.ending)).map((n) => n.ending!);
