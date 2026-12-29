import { useEffect, useRef, useState } from "react";
import { getChronicleIllustration } from "../data/illustrations.ts";
import { RED_BOOK_CHAPTERS } from "../data/journal.ts";
import { BATTLES, LOCATIONS } from "../data/lore.ts";
import { PALANTIRI } from "../data/palantiri.ts";
import { ALL_QUEST_ENDINGS } from "../data/quest.ts";
import { TIMELINE_ERAS } from "../data/timeline.ts";
import type { RedBookActionKind } from "../data/types.ts";
import { useModalEscape } from "../hooks/useModalEscape.ts";
import {
  EASTER_EGG_IDS,
  RIDDLE_PUZZLE_IDS,
  type RedBookEvaluation,
} from "../lib/journal.ts";
import { MAP_COMBOS } from "../data/mapCombos.ts";
import { CloseIcon, RedBookSealIcon, StampSigilIcon } from "./Heraldry.tsx";
import { ModalDialog } from "./ModalDialog.tsx";

interface RedBookModalProps {
  open: boolean;
  evaluation: RedBookEvaluation;
  onPerformAction: (action: RedBookActionKind) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export function RedBookModal({
  open,
  evaluation,
  onPerformAction,
  onResetProgress,
  onClose,
}: RedBookModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    if (!open) setConfirmingReset(false);
  }, [open]);

  useModalEscape(open, onClose, closeBtnRef);

  if (!open) return null;

  const { earnedCount, totalCount, rank, nextRank, tallies, stamps } =
    evaluation;

  const summaryStats = [
    { label: "Realms", value: `${tallies.realmsVisited}/${LOCATIONS.length}` },
    {
      label: "Timelines",
      value: `${tallies.routesFollowed}/${TIMELINE_ERAS.length}`,
    },
    { label: "Free Wins", value: `${tallies.freeWins}/${BATTLES.length}` },
    { label: "Shadow Wins", value: `${tallies.shadowWins}/${BATTLES.length}` },
    {
      label: "Fates",
      value: `${tallies.endingsUnlocked}/${ALL_QUEST_ENDINGS.length}`,
    },
    {
      label: "Palantíri",
      value: `${tallies.palantiriGazed}/${PALANTIRI.length}`,
    },
    {
      label: "Riddles",
      value: `${tallies.riddlesSolved}/${RIDDLE_PUZZLE_IDS.length}`,
    },
    {
      label: "Wonders",
      value: `${tallies.eggsDiscovered}/${EASTER_EGG_IDS.length}`,
    },
    {
      label: "Combos",
      value: `${tallies.combosDiscovered}/${MAP_COMBOS.length}`,
    },
  ];

  return (
    <ModalDialog
      label="Red Book of Westmarch Stamp Journal"
      dialogClassName="red-book-dialog"
      onClose={onClose}
    >
      <header className="red-book-header">
        <div className="red-book-title-row">
          <span className="red-book-crest" aria-hidden="true">
            <RedBookSealIcon size={20} />
          </span>
          <div className="red-book-title-stack">
            <p className="drawer-eyebrow">
              Red Book of Westmarch · {rank.title}
            </p>
            <h2 className="red-book-title">Collector&apos;s Stamp Journal</h2>
            <p className="red-book-subtitle">{rank.note}</p>
          </div>
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          className="close-btn"
          onClick={onClose}
          aria-label="Close Red Book Stamp Journal"
        >
          <CloseIcon size={12} />
        </button>
      </header>

      <div className="red-book-overview">
        <div className="red-book-rank-bar">
          <div className="red-book-rank-labels">
            <strong>
              {earnedCount} / {totalCount} Seals Stamped
            </strong>
            <span>
              {nextRank
                ? `${nextRank.minStamps - earnedCount} more to ${nextRank.title}`
                : "Every Westmarch Seal Earned"}
            </span>
          </div>
          <progress
            className="red-book-progress"
            value={earnedCount}
            max={totalCount}
            aria-label="Red Book stamp completion"
          />
        </div>

        <dl
          className="red-book-tally-grid"
          aria-label="Atlas exploration totals"
        >
          {summaryStats.map((stat) => (
            <div key={stat.label} className="red-book-tally-item">
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="red-book-body">
        {RED_BOOK_CHAPTERS.map((chapter) => {
          const plate = getChronicleIllustration(
            chapter.illustrationKind,
            chapter.illustrationId,
          );
          const chapterStamps = stamps.filter(
            (s) => s.spec.chapterId === chapter.id,
          );
          const chapterEarned = chapterStamps.filter((s) => s.earned).length;

          return (
            <section
              key={chapter.id}
              className="red-book-chapter"
              aria-labelledby={`red-book-ch-${chapter.id}`}
            >
              <div className="red-book-chapter-banner">
                {plate && (
                  <img
                    src={plate.src}
                    alt={plate.alt}
                    className="red-book-chapter-img"
                    loading="lazy"
                    decoding="async"
                  />
                )}
                <div className="red-book-chapter-scrim" aria-hidden="true" />
                <div className="red-book-chapter-meta">
                  <div>
                    <p className="red-book-chapter-eyebrow">
                      Chapter {chapter.roman}
                    </p>
                    <h3
                      id={`red-book-ch-${chapter.id}`}
                      className="red-book-chapter-title"
                    >
                      {chapter.title}
                    </h3>
                    <p className="red-book-chapter-sub">{chapter.subtitle}</p>
                  </div>
                  <span className="red-book-chapter-count">
                    {chapterEarned}/{chapterStamps.length} Sealed
                  </span>
                </div>
              </div>

              <div className="red-book-stamps-grid">
                {chapterStamps.map(({ spec, current, target, earned }) => (
                  <article
                    key={spec.id}
                    className={`red-book-stamp-card tone-${spec.tone} ${earned ? "is-earned" : "is-locked"}`}
                  >
                    <div className="stamp-card-top">
                      <div
                        className={`wax-seal tone-${spec.tone} ${earned ? "is-earned" : ""}`}
                        aria-hidden="true"
                      >
                        <StampSigilIcon stampId={spec.id} size={18} />
                        <span className="wax-seal-tag">{spec.sealLabel}</span>
                      </div>

                      <div className="stamp-card-heading">
                        <div className="stamp-title-row">
                          <h4 className="stamp-card-title">{spec.title}</h4>
                          <span
                            className={`stamp-status-pill ${earned ? "is-earned" : ""}`}
                          >
                            {earned ? "Sealed ✓" : `${current}/${target}`}
                          </span>
                        </div>
                        <p className="stamp-card-desc">{spec.description}</p>
                      </div>
                    </div>

                    <div
                      className={`stamp-card-foot ${earned ? "is-earned" : ""}`}
                    >
                      {!earned && (
                        <p className="stamp-card-hint">{spec.hint}</p>
                      )}
                      <button
                        type="button"
                        className="btn-secondary stamp-action-btn"
                        onClick={() => onPerformAction(spec.actionKind)}
                      >
                        {earned ? spec.replayLabel : spec.actionLabel} →
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <footer className="red-book-footer">
        <span className="red-book-footer-note">
          Progress saves automatically in this browser.
        </span>

        {confirmingReset ? (
          <div className="red-book-reset-confirm">
            <span className="red-book-reset-warn">
              Clear all seals, riddles &amp; endings?
            </span>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setConfirmingReset(false);
                onResetProgress();
              }}
            >
              Confirm Reset
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setConfirmingReset(false)}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setConfirmingReset(true)}
          >
            Reset Journal
          </button>
        )}
      </footer>
    </ModalDialog>
  );
}
