import type { QuestChoice, QuestFlag, QuestStats } from "../data/types.ts";
import { clamp } from "./math.ts";

function clampQuestStats(stats: QuestStats): QuestStats {
  return {
    hope: clamp(Math.round(stats.hope), 0, 100),
    stealth: clamp(Math.round(stats.stealth), 0, 100),
    shadow: clamp(Math.round(stats.shadow), 0, 100),
  };
}

export function isChoiceAvailable(
  choice: QuestChoice,
  flags: ReadonlySet<QuestFlag>,
): boolean {
  if (choice.requiresFlag && !flags.has(choice.requiresFlag)) return false;
  if (choice.forbidFlag && flags.has(choice.forbidFlag)) return false;
  return true;
}

export function resolveQuestChoice(
  choice: QuestChoice,
  currentStats: QuestStats,
  currentFlags: ReadonlySet<QuestFlag>,
  fallbackStartNodeId = "council-rivendell",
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
      (check.minStealth === undefined ||
        nextStats.stealth >= check.minStealth) &&
      (check.maxShadow === undefined || nextStats.shadow <= check.maxShadow);
    nextNodeId = passes ? check.successNodeId : check.fallbackNodeId;
  }

  return { nextNodeId, nextStats, nextFlags };
}
