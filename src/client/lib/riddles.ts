import {
  GOLLUM_RIDDLES,
  PASSWORD_RIDDLE_SPECS,
  type PasswordPuzzleId,
} from "../data/riddles.ts";
import { normalizeSearchText } from "./codexSearch.ts";

function normalizeAnswer(raw: string): string {
  return normalizeSearchText(raw.slice(0, 120))
    .replace(/[^a-z\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function checkPasswordRiddle(
  id: PasswordPuzzleId,
  raw: string,
): { solved: boolean; reply: string } {
  const spec = Object.hasOwn(PASSWORD_RIDDLE_SPECS, id)
    ? PASSWORD_RIDDLE_SPECS[id]
    : undefined;
  if (!spec) return { solved: false, reply: "" };
  const ans = normalizeAnswer(raw);
  if (!ans) return { solved: false, reply: spec.emptyReply };
  if (spec.acceptedAnswers.includes(ans))
    return { solved: true, reply: spec.solvedReply };
  const partial = spec.partialReplies?.find((p) => p.answers.includes(ans));
  if (partial) return { solved: false, reply: partial.reply };
  return { solved: false, reply: spec.missReply };
}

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
