import type { QuestCampaignId, QuestStats } from "./types.ts";

export interface QuestCampaignSummary {
  id: QuestCampaignId;
  title: string;
  subtitle: string;
  startNodeId: string;
  initialStats: QuestStats;
}

/** Lightweight quest manifest kept outside the lazy branching campaign node chunks. */
export const QUEST_CAMPAIGN_SUMMARIES: readonly QuestCampaignSummary[] = [
  {
    id: "ring-goes-south",
    title: "The Ring Goes South",
    subtitle: "T.A. 3018",
    startNodeId: "council-rivendell",
    initialStats: { hope: 65, stealth: 60, shadow: 15 },
  },
  {
    id: "three-hunters",
    title: "The Three Hunters",
    subtitle: "T.A. 3019",
    startNodeId: "hunters-amon-hen",
    initialStats: { hope: 60, stealth: 65, shadow: 20 },
  },
  {
    id: "there-and-back-again",
    title: "There & Back Again",
    subtitle: "T.A. 2941",
    startNodeId: "hobbit-bag-end",
    initialStats: { hope: 55, stealth: 60, shadow: 10 },
  },
  {
    id: "the-nine-ships",
    title: "The Nine Ships",
    subtitle: "S.A. 3319",
    startNodeId: "ships-andunie",
    initialStats: { hope: 60, stealth: 60, shadow: 25 },
  },
  {
    id: "last-alliance",
    title: "The Last Alliance",
    subtitle: "S.A. 3434",
    startNodeId: "alliance-grey-havens",
    initialStats: { hope: 60, stealth: 60, shadow: 25 },
  },
  {
    id: "eye-of-barad-dur",
    title: "Eye of Barad-dûr",
    subtitle: "T.A. 3018",
    startNodeId: "shadow-minas-morgul",
    initialStats: { hope: 65, stealth: 60, shadow: 20 },
  },
];

export const QUEST_CAMPAIGN_SUMMARY_BY_ID: Readonly<
  Record<QuestCampaignId, QuestCampaignSummary>
> = {
  "ring-goes-south": QUEST_CAMPAIGN_SUMMARIES[0]!,
  "three-hunters": QUEST_CAMPAIGN_SUMMARIES[1]!,
  "there-and-back-again": QUEST_CAMPAIGN_SUMMARIES[2]!,
  "the-nine-ships": QUEST_CAMPAIGN_SUMMARIES[3]!,
  "last-alliance": QUEST_CAMPAIGN_SUMMARIES[4]!,
  "eye-of-barad-dur": QUEST_CAMPAIGN_SUMMARIES[5]!,
};

export const VALID_QUEST_ENDING_IDS: ReadonlySet<string> = new Set([
  "ending-canon",
  "ending-white-council",
  "ending-mercy",
  "ending-ring-lord",
  "ending-sundered-seas",
  "ending-shadow",
  "hunters-ending-canon",
  "hunters-ending-high-king",
  "hunters-ending-oath-of-eorl",
  "hunters-ending-shadow-rohan",
  "hunters-ending-corsair-tide",
  "hunters-ending-hornburg-fallen",
  "hobbit-ending-canon",
  "hobbit-ending-golden-accord",
  "hobbit-ending-dragon-king",
  "hobbit-ending-smaug-scourge",
  "hobbit-ending-elven-dungeons",
  "hobbit-ending-shire-hearth",
  "ships-ending-canon",
  "ships-ending-ban-heeded",
  "ships-ending-miriel-saved",
  "ships-ending-united-north",
  "ships-ending-black-numenor",
  "ships-ending-swallowed-sea",
  "alliance-ending-canon",
  "alliance-ending-golden-age",
  "alliance-ending-unmade-early",
  "alliance-ending-gladden-crown",
  "alliance-ending-sundered-west",
  "alliance-ending-dagorlad-broken",
  "shadow-ending-canon-fall",
  "shadow-ending-second-darkness",
  "shadow-ending-iron-dominion",
  "shadow-ending-witch-king-reign",
  "shadow-ending-saruman-usurper",
  "shadow-ending-pelennor-broken",
]);

export const QUEST_CAMPAIGN_COUNT = QUEST_CAMPAIGN_SUMMARIES.length;
export const QUEST_ENDING_COUNT = VALID_QUEST_ENDING_IDS.size;
