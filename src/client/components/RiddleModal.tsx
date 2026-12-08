import { useRef, useState } from "react";
import {
  CIRITH_UNGOL_LORE,
  DIMHOLT_DOOR_LORE,
  DURIN_INSCRIPTION,
  DURIN_SECRET_LORE,
  EREBOR_KEYHOLE_LORE,
  GOLLUM_RIDDLES,
  checkCirithUngolAnswer,
  checkDimholtAnswer,
  checkDurinAnswer,
  checkEreborKeyholeAnswer,
  checkGollumRiddleAnswer,
} from "../data/riddles.ts";
import type { RiddlePuzzleId } from "../data/types.ts";
import { useModalEscape } from "../hooks/useModalEscape.ts";
import { DrawerPicker } from "./DrawerPicker.tsx";
import {
  DwarfDelvingIcon,
  DurinRuneIcon,
  OathbreakersIcon,
  PhialStarIcon,
  QuestScrollIcon,
} from "./Heraldry.tsx";
import { ModalDialog } from "./ModalDialog.tsx";

interface RiddleModalProps {
  open: boolean;
  puzzleId: RiddlePuzzleId;
  solvedPuzzles: ReadonlySet<RiddlePuzzleId>;
  isMoonMode?: boolean;
  isPhialMode?: boolean;
  defaultMenuOpen?: boolean;
  onSwitchPuzzle: (id: RiddlePuzzleId) => void;
  onSolvePuzzle: (id: RiddlePuzzleId) => void;
  onSummonOathbreakers?: () => void;
  onClose: () => void;
}

const SUN_PHASES = ["High Sun", "Waning Afternoon", "Last Light (Autumn)"] as const;
const MOON_PHASES = ["Full Moon", "Dark Tide", "New Crescent"] as const;

export function RiddleModal({
  open,
  puzzleId,
  solvedPuzzles,
  isMoonMode = false,
  isPhialMode = false,
  defaultMenuOpen = false,
  onSwitchPuzzle,
  onSolvePuzzle,
  onSummonOathbreakers,
  onClose,
}: RiddleModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const [durinInput, setDurinInput] = useState("");
  const [durinReply, setDurinReply] = useState(
    "Trace the silver moon-letters carved into the western cliff of Khazad-dûm.",
  );
  const [showHint, setShowHint] = useState(false);

  const [riddleIdx, setRiddleIdx] = useState(0);
  const [riddleInput, setRiddleInput] = useState("");
  const [riddleFeedback, setRiddleFeedback] = useState(
    "A thin hiss echoes across the cold black water: 'Ask us, or answer us, precious!'",
  );
  const [riddleResults, setRiddleResults] = useState<Array<"correct" | "wrong" | null>>(() =>
    GOLLUM_RIDDLES.map(() => null),
  );

  const [ereborSunStep, setEreborSunStep] = useState(0);
  const [ereborMoonStep, setEreborMoonStep] = useState(0);
  const [ereborInput, setEreborInput] = useState("");
  const [ereborReply, setEreborReply] = useState(
    "Wait beside the grey stone where the thrush knocks at the waning of autumn.",
  );

  const [dimholtInput, setDimholtInput] = useState("");
  const [dimholtReply, setDimholtReply] = useState(
    "Chill darkness hangs beneath the standing stones of the Dimholt.",
  );

  const [watchersInput, setWatchersInput] = useState("");
  const [watchersReply, setWatchersReply] = useState(
    "Twin three-headed stone Watchers bar the high cleft with unseen dread.",
  );

  useModalEscape(open, onClose, closeBtnRef);

  if (!open) return null;

  const durinSolved = solvedPuzzles.has("doors-of-durin");
  const gollumSolved = solvedPuzzles.has("riddles-in-the-dark");
  const ereborSolved = solvedPuzzles.has("erebor-keyhole");
  const dimholtSolved = solvedPuzzles.has("dimholt-door");
  const watchersSolved = solvedPuzzles.has("cirith-ungol-watchers");

  const currentRiddle = GOLLUM_RIDDLES[riddleIdx] ?? GOLLUM_RIDDLES[0]!;
  const correctCount = riddleResults.filter((r) => r === "correct").length;
  const answeredCount = riddleResults.filter((r) => r !== null).length;

  const puzzleMeta: Array<{
    id: RiddlePuzzleId;
    title: string;
    subtitle: string;
    solved: boolean;
    icon: React.ReactNode;
  }> = [
    {
      id: "doors-of-durin",
      title: "Doors of Durin",
      subtitle: "West-gate of Moria",
      solved: durinSolved,
      icon: <DurinRuneIcon size={15} />,
    },
    {
      id: "riddles-in-the-dark",
      title: "Riddles in the Dark",
      subtitle: "High Pass · Gollum",
      solved: gollumSolved,
      icon: <QuestScrollIcon size={15} />,
    },
    {
      id: "erebor-keyhole",
      title: "Thrush's Keyhole",
      subtitle: "Back Door of Erebor",
      solved: ereborSolved,
      icon: <DwarfDelvingIcon size={15} />,
    },
    {
      id: "dimholt-door",
      title: "Door of the Dimholt",
      subtitle: "Paths of the Dead",
      solved: dimholtSolved,
      icon: <OathbreakersIcon size={15} />,
    },
    {
      id: "cirith-ungol-watchers",
      title: "Two Watchers",
      subtitle: "Tower of Cirith Ungol",
      solved: watchersSolved,
      icon: <PhialStarIcon size={15} />,
    },
  ];

  const activeMeta = puzzleMeta.find((p) => p.id === puzzleId) ?? puzzleMeta[0]!;

  const handleDurinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = checkDurinAnswer(durinInput);
    setDurinReply(res.reply);
    if (res.solved) onSolvePuzzle("doors-of-durin");
  };

  const submitRiddleAnswer = (answer: string) => {
    if (!answer.trim()) return;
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
      }
      if (riddleIdx < GOLLUM_RIDDLES.length - 1) {
        setRiddleIdx((i) => Math.min(GOLLUM_RIDDLES.length - 1, i + 1));
      }
    }
  };

  const handleRestartRiddles = () => {
    setRiddleIdx(0);
    setRiddleInput("");
    setRiddleResults(GOLLUM_RIDDLES.map(() => null));
    setRiddleFeedback("Deep beneath Goblin-town, pale lantern eyes blink out of the dark.");
  };

  const advanceEreborDial = (kind: "sun" | "moon") => {
    const nextSun = kind === "sun" ? (ereborSunStep + 1) % 3 : ereborSunStep;
    const nextMoon = kind === "moon" ? (ereborMoonStep + 1) % 3 : ereborMoonStep;
    if (kind === "sun") setEreborSunStep(nextSun);
    else setEreborMoonStep(nextMoon);

    if (nextSun === 2 && nextMoon === 2) {
      setEreborReply(
        "The Last Light of Autumn meets the New Crescent! A needle of sunset strikes the keyhole!",
      );
      if (!ereborSolved) onSolvePuzzle("erebor-keyhole");
    } else {
      setEreborReply(
        `Sky dial: ${SUN_PHASES[nextSun]} & ${MOON_PHASES[nextMoon]} — await Durin's Day when both align.`,
      );
    }
  };

  const handleEreborSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = checkEreborKeyholeAnswer(ereborInput);
    setEreborReply(res.reply);
    if (res.solved) {
      setEreborSunStep(2);
      setEreborMoonStep(2);
      onSolvePuzzle("erebor-keyhole");
    }
  };

  const handleDimholtSubmit = (raw: string) => {
    const res = checkDimholtAnswer(raw);
    setDimholtReply(res.reply);
    if (res.solved) onSolvePuzzle("dimholt-door");
  };

  const handleWatchersSubmit = (raw: string) => {
    const res = checkCirithUngolAnswer(raw);
    setWatchersReply(res.reply);
    if (res.solved) onSolvePuzzle("cirith-ungol-watchers");
  };

  const dialogThemeClass =
    puzzleId === "riddles-in-the-dark"
      ? "is-cavern"
      : puzzleId === "dimholt-door"
        ? "is-dimholt"
        : puzzleId === "cirith-ungol-watchers"
          ? "is-watchers"
          : "is-ithildin";

  return (
    <ModalDialog
      label="Third Age Riddles & Secrets"
      dialogClassName={`riddle-dialog ${dialogThemeClass}`}
      onClose={onClose}
    >
      <div className="riddle-header">
        <div className="riddle-picker-wrap">
          <DrawerPicker
            triggerAriaLabel={`Switch puzzle (${activeMeta.title})`}
            menuAriaLabel="Riddles and hidden doors"
            activeIcon={activeMeta.icon}
            activeTitle={activeMeta.title}
            activeTrail={
              <span className="riddle-picker-count">
                {solvedPuzzles.size}/{puzzleMeta.length}
              </span>
            }
            options={puzzleMeta.map((p) => ({
              id: p.id,
              title: p.title,
              subtitle: p.subtitle,
              icon: p.icon,
              badge: p.solved ? "Solved ✓" : "Locked",
              badgeClassName: `codex-badge ${p.solved ? "badge-gold" : ""}`,
            }))}
            activeId={puzzleId}
            defaultOpen={defaultMenuOpen}
            onSelect={onSwitchPuzzle}
          />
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

      {puzzleId === "doors-of-durin" && (
        <div className="riddle-body">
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
              <g className="durin-door-left">
                <path
                  d="M 52 190 L 52 100 A 88 88 0 0 1 140 12 L 140 190 Z"
                  fill="#1a2232"
                  stroke="#a8c9eb"
                  strokeWidth="1.2"
                />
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
                <path d="M 192 184 V 118 M 192 150 L 176 136 M 192 138 L 208 124" stroke="#b9d8f4" strokeWidth="1.4" fill="none" />
                <circle cx="176" cy="134" r="9" fill="none" stroke="#9ec4e8" strokeWidth="1.1" strokeOpacity="0.7" />
                <circle cx="208" cy="122" r="10" fill="none" stroke="#9ec4e8" strokeWidth="1.1" strokeOpacity="0.7" />
              </g>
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
                  <circle key={sx} cx={sx} cy={88 - Math.abs(3 - idx) * 2.5} r="1.8" fill="#e5f3ff" />
                ))}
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
      )}

      {puzzleId === "riddles-in-the-dark" && (
        <div className="riddle-body">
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

      {puzzleId === "erebor-keyhole" && (
        <div className="riddle-body">
          {isMoonMode && (
            <p className="riddle-combo-banner">
              ☾ Moon-Letters Active: Thrór&apos;s silver runes glow clearly across the stone!
            </p>
          )}
          <div className={`durin-arch-frame ${ereborSolved ? "is-open" : ""}`}>
            <svg viewBox="0 0 280 140" className="durin-arch-svg" role="img" aria-label="Back Door of Erebor and Durin's Day dial">
              <rect x="0" y="0" width="280" height="140" rx="8" fill="#141a26" />
              <path d="M 30 132 L 72 34 L 208 34 L 250 132 Z" fill="#232c3d" stroke="#7da3c9" strokeWidth="1.3" />
              <circle cx={42 + ereborSunStep * 36} cy={38 - ereborSunStep * 5} r="10" fill={ereborSunStep === 2 ? "#ff984d" : "#ffd875"} />
              <path
                d={`M ${234 - ereborMoonStep * 30} 26 A 9 9 0 1 0 ${242 - ereborMoonStep * 30} 38 A 7 7 0 1 1 ${234 - ereborMoonStep * 30} 26 Z`}
                fill="#dbeeff"
              />
              {(ereborSolved || (ereborSunStep === 2 && ereborMoonStep === 2)) && (
                <line x1="114" y1="28" x2="140" y2="88" stroke="#ffb35c" strokeWidth="2.4" />
              )}
              <circle cx="140" cy="88" r="5" fill={ereborSolved ? "#ffe485" : "#0b1019"} stroke="#a8cbeb" strokeWidth="1.2" />
              <path d="M 137 92 L 143 92 L 145 106 H 135 Z" fill={ereborSolved ? "#ffe485" : "#0b1019"} />
            </svg>
          </div>

          <blockquote className="riddle-verse">
            <span className="riddle-verse-line">{EREBOR_KEYHOLE_LORE.inscription}</span>
          </blockquote>

          {!ereborSolved ? (
            <>
              <div className="riddle-choice-pills">
                <button type="button" className="riddle-choice-btn" onClick={() => advanceEreborDial("sun")}>
                  Autumn Sun: {SUN_PHASES[ereborSunStep]}
                </button>
                <button type="button" className="riddle-choice-btn" onClick={() => advanceEreborDial("moon")}>
                  Western Sky: {MOON_PHASES[ereborMoonStep]}
                </button>
              </div>
              <form className="riddle-form" onSubmit={handleEreborSubmit}>
                <label className="sr-only" htmlFor="erebor-answer-input">
                  Name the day of the hidden door
                </label>
                <input
                  id="erebor-answer-input"
                  type="text"
                  value={ereborInput}
                  onChange={(e) => setEreborInput(e.target.value)}
                  placeholder="Or name the secret day…"
                  className="riddle-text-input"
                  autoComplete="off"
                />
                <button type="submit" className="btn-primary">
                  Insert Key
                </button>
                <button type="button" className="btn-secondary" onClick={() => setShowHint((h) => !h)}>
                  {showHint ? "Hide Hint" : "Elrond's Hint"}
                </button>
              </form>
            </>
          ) : (
            <div className="riddle-secret-card">
              <p className="drawer-eyebrow">{EREBOR_KEYHOLE_LORE.secretSubtitle}</p>
              <h3>{EREBOR_KEYHOLE_LORE.secretTitle}</h3>
              <p>{EREBOR_KEYHOLE_LORE.secretSummary}</p>
              <blockquote className="folio-quote">“{EREBOR_KEYHOLE_LORE.quote}”</blockquote>
            </div>
          )}

          <p className="riddle-feedback">{ereborReply}</p>
          {showHint && !ereborSolved && <p className="riddle-hint">{EREBOR_KEYHOLE_LORE.hint}</p>}
        </div>
      )}

      {puzzleId === "dimholt-door" && (
        <div className="riddle-body">
          <div className={`durin-arch-frame ${dimholtSolved ? "is-open" : ""}`}>
            <svg viewBox="0 0 280 136" className="durin-arch-svg" role="img" aria-label="Dark portal of the Paths of the Dead">
              <rect x="0" y="0" width="280" height="136" rx="8" fill="#0d1716" />
              <path d="M 80 128 L 88 52 L 140 24 L 192 52 L 200 128 Z" fill="#070d0c" stroke="#62dec0" strokeWidth="1.5" />
              <path d="M 140 42 L 140 112" stroke={dimholtSolved ? "#8bffdf" : "#3a7064"} strokeWidth="2.4" />
              <path d="M 122 58 L 158 58" stroke={dimholtSolved ? "#8bffdf" : "#3a7064"} strokeWidth="2" />
            </svg>
          </div>

          <blockquote className="riddle-verse">
            <span className="riddle-verse-line">{DIMHOLT_DOOR_LORE.inscription}</span>
          </blockquote>

          {!dimholtSolved ? (
            <>
              <div className="riddle-choice-pills">
                {["Andúril", "Heir of Isildur", "Helm Hammerhand", "Denethor II"].map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    className="riddle-choice-btn"
                    onClick={() => handleDimholtSubmit(choice)}
                  >
                    {choice}
                  </button>
                ))}
              </div>
              <form
                className="riddle-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleDimholtSubmit(dimholtInput);
                }}
              >
                <label className="sr-only" htmlFor="dimholt-answer-input">
                  Claim authority at the Door of the Dimholt
                </label>
                <input
                  id="dimholt-answer-input"
                  type="text"
                  value={dimholtInput}
                  onChange={(e) => setDimholtInput(e.target.value)}
                  placeholder="Speak your lineage or blade…"
                  className="riddle-text-input"
                  autoComplete="off"
                />
                <button type="submit" className="btn-primary">
                  Command the Dead
                </button>
                <button type="button" className="btn-secondary" onClick={() => setShowHint((h) => !h)}>
                  {showHint ? "Hide Hint" : "Lore Hint"}
                </button>
              </form>
            </>
          ) : (
            <div className="riddle-secret-card">
              <p className="drawer-eyebrow">{DIMHOLT_DOOR_LORE.secretSubtitle}</p>
              <h3>{DIMHOLT_DOOR_LORE.secretTitle}</h3>
              <p>{DIMHOLT_DOOR_LORE.secretSummary}</p>
              <blockquote className="folio-quote">“{DIMHOLT_DOOR_LORE.quote}”</blockquote>
              {onSummonOathbreakers && (
                <button type="button" className="btn-primary" onClick={onSummonOathbreakers}>
                  Summon the Oathbreakers on Map →
                </button>
              )}
            </div>
          )}

          <p className="riddle-feedback">{dimholtReply}</p>
          {showHint && !dimholtSolved && <p className="riddle-hint">{DIMHOLT_DOOR_LORE.hint}</p>}
        </div>
      )}

      {puzzleId === "cirith-ungol-watchers" && (
        <div className="riddle-body">
          {isPhialMode && (
            <p className="riddle-combo-banner">
              ✦ Phial of Galadriel Active: Eärendil&apos;s starlight weakens the Two Watchers&apos; dread!
            </p>
          )}
          <div className={`durin-arch-frame ${watchersSolved ? "is-open" : ""}`}>
            <svg viewBox="0 0 280 136" className="durin-arch-svg" role="img" aria-label="The Two Watchers of Cirith Ungol">
              <rect x="0" y="0" width="280" height="136" rx="8" fill="#18111e" />
              <path d="M 74 128 L 82 54 L 106 54 L 114 128 Z" fill="#2c2433" stroke="#996873" strokeWidth="1.2" />
              <path d="M 166 128 L 174 54 L 198 54 L 206 128 Z" fill="#2c2433" stroke="#996873" strokeWidth="1.2" />
              <circle cx="96" cy="70" r="3" fill={watchersSolved ? "#d8f0ff" : "#ff4d36"} />
              <circle cx="184" cy="70" r="3" fill={watchersSolved ? "#d8f0ff" : "#ff4d36"} />
              <path
                d="M 114 90 Q 140 82 166 90"
                fill="none"
                stroke={watchersSolved ? "#bfe3ff" : "#e3422b"}
                strokeWidth="2"
                strokeDasharray={watchersSolved ? "none" : "4 3"}
              />
            </svg>
          </div>

          <blockquote className="riddle-verse">
            <span className="riddle-verse-line">{CIRITH_UNGOL_LORE.inscription}</span>
          </blockquote>

          {!watchersSolved ? (
            <>
              <div className="riddle-choice-pills">
                {["A Elbereth Gilthoniel", "Phial of Starlight", "Barrow-blade", "Cloak of Lórien"].map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    className="riddle-choice-btn"
                    onClick={() => handleWatchersSubmit(choice)}
                  >
                    {choice}
                  </button>
                ))}
              </div>
              <form
                className="riddle-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleWatchersSubmit(watchersInput);
                }}
              >
                <label className="sr-only" htmlFor="watchers-answer-input">
                  Invoke the light to break the Two Watchers ward
                </label>
                <input
                  id="watchers-answer-input"
                  type="text"
                  value={watchersInput}
                  onChange={(e) => setWatchersInput(e.target.value)}
                  placeholder="Speak the Elven star-cry…"
                  className="riddle-text-input"
                  autoComplete="off"
                />
                <button type="submit" className="btn-primary">
                  Raise Light
                </button>
                <button type="button" className="btn-secondary" onClick={() => setShowHint((h) => !h)}>
                  {showHint ? "Hide Hint" : "Sam's Hint"}
                </button>
              </form>
            </>
          ) : (
            <div className="riddle-secret-card">
              <p className="drawer-eyebrow">{CIRITH_UNGOL_LORE.secretSubtitle}</p>
              <h3>{CIRITH_UNGOL_LORE.secretTitle}</h3>
              <p>{CIRITH_UNGOL_LORE.secretSummary}</p>
              <blockquote className="folio-quote">“{CIRITH_UNGOL_LORE.quote}”</blockquote>
            </div>
          )}

          <p className="riddle-feedback">{watchersReply}</p>
          {showHint && !watchersSolved && <p className="riddle-hint">{CIRITH_UNGOL_LORE.hint}</p>}
        </div>
      )}
    </ModalDialog>
  );
}
