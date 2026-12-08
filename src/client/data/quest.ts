import { clamp } from "../lib/camera.ts";
import { EYE_OF_BARAD_DUR_NODES } from "./quests/eyeOfBaradDur.ts";
import { LAST_ALLIANCE_NODES } from "./quests/lastAlliance.ts";
import { RING_GOES_SOUTH_NODES } from "./quests/ringGoesSouth.ts";
import { HOBBIT_QUEST_NODES } from "./quests/thereAndBackAgain.ts";
import { THREE_HUNTERS_NODES } from "./quests/threeHunters.ts";
import type {
  QuestCampaignId,
  QuestCampaignMeta,
  QuestChoice,
  QuestFlag,
  QuestNode,
  QuestStats,
} from "./types.ts";

export const QUEST_START_NODE_ID = "council-rivendell";
const HOBBIT_QUEST_START_NODE_ID = "hobbit-bag-end";
const THREE_HUNTERS_START_NODE_ID = "hunters-amon-hen";
const LAST_ALLIANCE_START_NODE_ID = "alliance-grey-havens";
const EYE_OF_BARAD_DUR_START_NODE_ID = "shadow-minas-morgul";

export const INITIAL_QUEST_STATS: QuestStats = {
  hope: 65,
  stealth: 60,
  shadow: 15,
};

const INITIAL_HOBBIT_QUEST_STATS: QuestStats = {
  hope: 55,
  stealth: 60,
  shadow: 10,
};

const INITIAL_THREE_HUNTERS_STATS: QuestStats = {
  hope: 60,
  stealth: 65,
  shadow: 20,
};

const INITIAL_LAST_ALLIANCE_STATS: QuestStats = {
  hope: 60,
  stealth: 60,
  shadow: 25,
};

const INITIAL_EYE_OF_BARAD_DUR_STATS: QuestStats = {
  hope: 65,
  stealth: 60,
  shadow: 20,
};

export const QUEST_FLAG_LABELS: Record<QuestFlag, string> = {
  hasPhial: "Phial of Galadriel",
  sparedGollum: "Gollum's Oath",
  gandalfSurvived: "Gandalf Unfallen",
  keptFellowship: "Fellowship United",
  hasMoonLetters: "Moon-Letters Read",
  hasSting: "Elven-Blade Sting",
  hasOneRing: "Mysterious Gold Ring",
  hasArkenstone: "The Arkenstone",
  lakeAlliance: "Accord of Long Lake",
  smaugWeakness: "Smaug's Bare Hollow",
  savedByEagles: "Eagles & Beorn",
  gandalfWhite: "Gandalf the White",
  rohanUnbroken: "Oath of the Mark",
  palantirChallenge: "Orthanc-stone Mastery",
  oathbreakersBound: "Oath of the Dead",
  corsairFleet: "Black Ships Seized",
  durinAlliance: "Durin's Folk Allied",
  silvanAccord: "Silvan Vanguard Disciplined",
  elrondCounsel: "Wisdom of Imladris",
  narsilUnbroken: "Narsil Unbroken",
  anarionSpared: "Anárion's Shield",
  orthancPact: "Isengard Bound",
  morgulWound: "Morgul-Blade's Shard",
  palantirDeceit: "Ithil-Stone Snare",
  northernFront: "Dol Guldur & Erebor",
  orodruinGuard: "Sammath Naur Watched",
};

function clampQuestStats(stats: QuestStats): QuestStats {
  return {
    hope: clamp(Math.round(stats.hope), 0, 100),
    stealth: clamp(Math.round(stats.stealth), 0, 100),
    shadow: clamp(Math.round(stats.shadow), 0, 100),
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
  fallbackStartNodeId = QUEST_START_NODE_ID,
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

  let nextNodeId = choice.nextNodeId ?? fallbackStartNodeId;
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

export const QUEST_CAMPAIGNS: Record<QuestCampaignId, QuestCampaignMeta> = {
  "ring-goes-south": {
    id: "ring-goes-south",
    title: "The Ring Goes South",
    subtitle: "T.A. 3018",
    crestFaction: "free-peoples",
    startNodeId: QUEST_START_NODE_ID,
    initialStats: INITIAL_QUEST_STATS,
    meterLabels: {
      hope: "Hope",
      stealth: "Stealth",
      shadow: "Shadow's Gaze",
    },
    nodes: RING_GOES_SOUTH_NODES,
  },
  "three-hunters": {
    id: "three-hunters",
    title: "The Three Hunters",
    subtitle: "T.A. 3019",
    crestFaction: "rohan",
    startNodeId: THREE_HUNTERS_START_NODE_ID,
    initialStats: INITIAL_THREE_HUNTERS_STATS,
    meterLabels: {
      hope: "Valor",
      stealth: "Swiftness",
      shadow: "Saruman's Grip",
    },
    nodes: THREE_HUNTERS_NODES,
  },
  "there-and-back-again": {
    id: "there-and-back-again",
    title: "There & Back Again",
    subtitle: "T.A. 2941",
    crestFaction: "shire",
    startNodeId: HOBBIT_QUEST_START_NODE_ID,
    initialStats: INITIAL_HOBBIT_QUEST_STATS,
    meterLabels: {
      hope: "Courage",
      stealth: "Burglary",
      shadow: "Dragon's Wrath",
    },
    nodes: HOBBIT_QUEST_NODES,
  },
  "last-alliance": {
    id: "last-alliance",
    title: "The Last Alliance",
    subtitle: "S.A. 3434",
    crestFaction: "elves",
    startNodeId: LAST_ALLIANCE_START_NODE_ID,
    initialStats: INITIAL_LAST_ALLIANCE_STATS,
    meterLabels: {
      hope: "Unity",
      stealth: "Strategy",
      shadow: "Sauron's Might",
    },
    nodes: LAST_ALLIANCE_NODES,
  },
  "eye-of-barad-dur": {
    id: "eye-of-barad-dur",
    title: "Eye of Barad-dûr",
    subtitle: "T.A. 3018",
    crestFaction: "shadow",
    startNodeId: EYE_OF_BARAD_DUR_START_NODE_ID,
    initialStats: INITIAL_EYE_OF_BARAD_DUR_STATS,
    meterLabels: {
      hope: "Dominion",
      stealth: "Subtlety",
      shadow: "West's Defiance",
    },
    nodes: EYE_OF_BARAD_DUR_NODES,
  },
};

export const QUEST_CAMPAIGN_LIST: QuestCampaignMeta[] = [
  QUEST_CAMPAIGNS["ring-goes-south"],
  QUEST_CAMPAIGNS["three-hunters"],
  QUEST_CAMPAIGNS["there-and-back-again"],
  QUEST_CAMPAIGNS["last-alliance"],
  QUEST_CAMPAIGNS["eye-of-barad-dur"],
];

const ALL_QUEST_NODES: QuestNode[] = QUEST_CAMPAIGN_LIST.flatMap((c) => c.nodes);
export const ALL_QUEST_NODE_BY_ID = new Map(ALL_QUEST_NODES.map((n) => [n.id, n]));
export const ALL_QUEST_ENDINGS = ALL_QUEST_NODES.filter((n) => Boolean(n.ending)).map(
  (n) => n.ending!,
);
