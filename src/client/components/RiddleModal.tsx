import { useEffect, useRef, useState } from "react";
import {
  DURIN_INSCRIPTION,
  DURIN_SECRET_LORE,
  GOLLUM_RIDDLES,
  checkDurinAnswer,
  checkGollumRiddleAnswer,
} from "../data/riddles.ts";
import type { RiddlePuzzleId } from "../data/types.ts";

interface RiddleModalProps {
  open: boolean;
  puzzleId: RiddlePuzzleId;
  solvedPuzzles: ReadonlySet<RiddlePuzzleId>;
  onSwitchPuzzle: (id: RiddlePuzzleId) => void;
  onSolvePuzzle: (id: RiddlePuzzleId) => void;
  onCorrectAttempt?: () => void;
  onWrongAttempt: () => void;
  onClose: () => void;
}

export function RiddleModal({
  open,
  puzzleId,
  solvedPuzzles,
  onSwitchPuzzle,
  onSolvePuzzle,
  onCorrectAttempt,
  onWrongAttempt,
  onClose,
}: RiddleModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  // Doors of Durin state
  const [durinInput, setDurinInput] = useState("");
  const [durinReply, setDurinReply] = useState(
    "Trace the silver moon-letters carved into the western cliff of Khazad-dûm.",
  );
  const [showHint, setShowHint] = useState(false);

  // Riddles in the Dark state
  const [riddleIdx, setRiddleIdx] = useState(0);
  const [riddleInput, setRiddleInput] = useState("");
  const [riddleFeedback, setRiddleFeedback] = useState(
    "A thin hiss echoes across the cold black water: 'Ask us, or answer us, precious!'",
  );
  const [riddleResults, setRiddleResults] = useState<Array<"correct" | "wrong" | null>>(() =>
    GOLLUM_RIDDLES.map(() => null),
  );

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [open, onClose]);

  if (!open) return null;

  const durinSolved = solvedPuzzles.has("doors-of-durin");
  const gollumSolved = solvedPuzzles.has("riddles-in-the-dark");
  const currentRiddle = GOLLUM_RIDDLES[riddleIdx] ?? GOLLUM_RIDDLES[0]!;
  const correctCount = riddleResults.filter((r) => r === "correct").length;
  const answeredCount = riddleResults.filter((r) => r !== null).length;

  const handleDurinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = checkDurinAnswer(durinInput);
    setDurinReply(res.reply);
    if (res.solved) {
      onSolvePuzzle("doors-of-durin");
    } else {
      onWrongAttempt();
    }
  };

  const submitRiddleAnswer = (answer: string) => {
    const res = checkGollumRiddleAnswer(riddleIdx, answer);
    setRiddleFeedback(res.reaction);

    const nextResults = [...riddleResults];
    nextResults[riddleIdx] = res.correct ? "correct" : "wrong";
    setRiddleResults(nextResults);
    setRiddleInput("");

    if (res.correct) {
      const nextCorrect = nextResults.filter((r) => r === "correct").length;
      if (nextCorrect >= 3 && !gollumSolved) {
        onSolvePuzzle("riddles-in-the-dark");
      } else {
        onCorrectAttempt?.();
      }
      if (riddleIdx < GOLLUM_RIDDLES.length - 1) {
        setRiddleIdx((i) => Math.min(GOLLUM_RIDDLES.length - 1, i + 1));
      }
    } else {
      onWrongAttempt();
    }
  };

  const handleRestartRiddles = () => {
    setRiddleIdx(0);
    setRiddleInput("");
    setRiddleResults(GOLLUM_RIDDLES.map(() => null));
    setRiddleFeedback("Deep beneath Goblin-town, pale lantern eyes blink out of the dark.");
  };

  return (
    <div
      className="folio-lightbox-backdrop riddle-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`riddle-dialog parchment-panel ${puzzleId === "riddles-in-the-dark" ? "is-cavern" : "is-ithildin"}`}
        role="dialog"
        aria-modal="true"
        aria-label="Third Age Riddles & Secrets"
      >
        <div className="riddle-header">
          <div className="riddle-tabs" role="tablist" aria-label="Choose secret challenge">
            <button
              type="button"
              role="tab"
              aria-selected={puzzleId === "doors-of-durin"}
              className={`riddle-tab ${puzzleId === "doors-of-durin" ? "is-active" : ""}`}
              onClick={() => onSwitchPuzzle("doors-of-durin")}
            >
              Doors of Durin {durinSolved ? "✓" : ""}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={puzzleId === "riddles-in-the-dark"}
              className={`riddle-tab ${puzzleId === "riddles-in-the-dark" ? "is-active" : ""}`}
              onClick={() => onSwitchPuzzle("riddles-in-the-dark")}
            >
              Riddles in the Dark {gollumSolved ? "✓" : ""}
            </button>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="close-btn"
            onClick={onClose}
            aria-label="Close riddle dialog"
          >
            ×
          </button>
        </div>

        {puzzleId === "doors-of-durin" ? (
          <div className="riddle-body durin-body">
            <div className={`durin-arch-frame ${durinSolved ? "is-open" : ""}`}>
              <svg
                viewBox="0 0 280 205"
                className="durin-arch-svg"
                role="img"
                aria-label="The Doors of Durin engraved with silver ithildin runes"
              >
                <rect x="0" y="0" width="280" height="205" rx="8" fill="#131926" />
                <path
                  d="M 46 192 L 46 98 A 94 94 0 0 1 234 98 L 234 192 Z"
                  fill="#0b1019"
                  stroke="#93b4d7"
                  strokeWidth="1.6"
                  strokeOpacity="0.65"
                />

                {/* Twin glowing gate leaves that part when solved */}
                <g className="durin-door-left">
                  <path
                    d="M 52 190 L 52 100 A 88 88 0 0 1 140 12 L 140 190 Z"
                    fill="#1a2232"
                    stroke="#a8c9eb"
                    strokeWidth="1.2"
                  />
                  {/* Holly Tree Left */}
                  <path d="M 88 184 V 118 M 88 150 L 72 136 M 88 138 L 104 124" stroke="#b9d8f4" strokeWidth="1.4" fill="none" />
                  <circle cx="72" cy="134" r="10" fill="none" stroke="#9ec4e8" strokeWidth="1.1" strokeOpacity="0.7" />
                  <circle cx="104" cy="122" r="9" fill="none" stroke="#9ec4e8" strokeWidth="1.1" strokeOpacity="0.7" />
                </g>

                <g className="durin-door-right">
                  <path
                    d="M 140 12 A 88 88 0 0 1 228 100 L 228 190 L 140 190 Z"
                    fill="#1a2232"
                    stroke="#a8c9eb"
                    strokeWidth="1.2"
                  />
                  {/* Holly Tree Right */}
                  <path d="M 192 184 V 118 M 192 150 L 176 136 M 192 138 L 208 124" stroke="#b9d8f4" strokeWidth="1.4" fill="none" />
                  <circle cx="176" cy="134" r="9" fill="none" stroke="#9ec4e8" strokeWidth="1.1" strokeOpacity="0.7" />
                  <circle cx="208" cy="122" r="10" fill="none" stroke="#9ec4e8" strokeWidth="1.1" strokeOpacity="0.7" />
                </g>

                {/* Central Star of Fëanor, Crown of Durin, and Seven Stars */}
                <g className="durin-crest-emblem">
                  <path
                    d="M 140 48 L 144 62 L 158 66 L 144 70 L 140 84 L 136 70 L 122 66 L 136 62 Z"
                    fill="#d7ebff"
                    fillOpacity="0.88"
                  />
                  <path
                    d="M 122 102 L 128 90 L 140 96 L 152 90 L 158 102 Z"
                    fill="none"
                    stroke="#cfe5ff"
                    strokeWidth="1.4"
                  />
                  {[104, 116, 128, 140, 152, 164, 176].map((sx, idx) => (
                    <circle
                      key={sx}
                      cx={sx}
                      cy={88 - Math.abs(3 - idx) * 2.5}
                      r="1.8"
                      fill="#e5f3ff"
                    />
                  ))}
                  {/* Hammer and Anvil */}
                  <path d="M 131 118 H 149 L 145 126 H 135 Z" fill="#9ec4e8" />
                </g>
              </svg>
            </div>

            <div className="durin-inscription">
              <p className="durin-sindarin">{DURIN_INSCRIPTION.sindarin}</p>
              <p className="durin-translation">“{DURIN_INSCRIPTION.translation}”</p>
            </div>

            {!durinSolved ? (
              <form className="riddle-form" onSubmit={handleDurinSubmit}>
                <label className="sr-only" htmlFor="durin-word-input">
                  Speak the password to the Doors of Durin
                </label>
                <input
                  id="durin-word-input"
                  type="text"
                  value={durinInput}
                  onChange={(e) => setDurinInput(e.target.value)}
                  placeholder="Speak the password…"
                  className="riddle-text-input"
                  autoComplete="off"
                />
                <button type="submit" className="btn-primary">
                  Speak Word
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowHint((h) => !h)}
                >
                  {showHint ? "Hide Hint" : "Gandalf's Hint"}
                </button>
              </form>
            ) : (
              <div className="riddle-secret-card">
                <p className="drawer-eyebrow">{DURIN_SECRET_LORE.subtitle}</p>
                <h3>{DURIN_SECRET_LORE.title}</h3>
                <p>{DURIN_SECRET_LORE.summary}</p>
                <blockquote className="folio-quote">“{DURIN_SECRET_LORE.quote}”</blockquote>
              </div>
            )}

            <p className="riddle-feedback">{durinReply}</p>
            {showHint && !durinSolved && <p className="riddle-hint">{DURIN_INSCRIPTION.hint}</p>}
          </div>
        ) : (
          <div className="riddle-body cavern-body">
            <div className="cavern-eyes-banner">
              <svg viewBox="0 0 180 42" className="cavern-eyes-svg" aria-hidden="true">
                <ellipse cx="74" cy="21" rx="9" ry="5" fill="#d8ebcf" className="gollum-eye" />
                <ellipse cx="106" cy="21" rx="9" ry="5" fill="#d8ebcf" className="gollum-eye" />
                <circle cx="74" cy="21" r="2.2" fill="#172017" />
                <circle cx="106" cy="21" r="2.2" fill="#172017" />
              </svg>

              <div className="riddle-progress-pips" aria-label="Riddle progress">
                {GOLLUM_RIDDLES.map((r, idx) => (
                  <button
                    key={r.id}
                    type="button"
                    className={`riddle-pip ${idx === riddleIdx ? "is-current" : ""} ${riddleResults[idx] ? `is-${riddleResults[idx]}` : ""}`}
                    onClick={() => setRiddleIdx(idx)}
                    aria-label={`Riddle ${idx + 1}`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <blockquote className="riddle-verse">
              {currentRiddle.verse.map((line) => (
                <span key={line} className="riddle-verse-line">
                  {line}
                </span>
              ))}
            </blockquote>

            <div className="riddle-choice-pills" role="group" aria-label="Quick answer choices">
              {currentRiddle.choices.map((choice) => (
                <button
                  key={choice}
                  type="button"
                  className="riddle-choice-btn"
                  onClick={() => submitRiddleAnswer(choice)}
                >
                  {choice}
                </button>
              ))}
            </div>

            <form
              className="riddle-form"
              onSubmit={(e) => {
                e.preventDefault();
                submitRiddleAnswer(riddleInput);
              }}
            >
              <label className="sr-only" htmlFor="gollum-answer-input">
                Type your riddle answer
              </label>
              <input
                id="gollum-answer-input"
                type="text"
                value={riddleInput}
                onChange={(e) => setRiddleInput(e.target.value)}
                placeholder="Or type your answer…"
                className="riddle-text-input"
                autoComplete="off"
              />
              <button type="submit" className="btn-primary">
                Answer
              </button>
            </form>

            <p className="riddle-feedback">{riddleFeedback}</p>

            {(gollumSolved || answeredCount === GOLLUM_RIDDLES.length) && (
              <div className="riddle-secret-card">
                <p className="drawer-eyebrow">
                  Score: {correctCount} / {GOLLUM_RIDDLES.length}
                </p>
                <h3>
                  {gollumSolved || correctCount >= 3
                    ? "Signet of the Riddle-Master Unlocked!"
                    : "Gollum Blocks the Tunnel Exit"}
                </h3>
                <p>
                  {gollumSolved || correctCount >= 3
                    ? "You outwitted Gollum in the dark beneath the Misty Mountains and claimed safe passage toward the East Gate—with a mysterious golden ring tucked into your pocket."
                    : "Answer at least 3 of the 5 riddles rightly to slip past Gollum and earn the Ring-finder's Signet."}
                </p>
                <button type="button" className="btn-secondary" onClick={handleRestartRiddles}>
                  Play Riddles Again
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
