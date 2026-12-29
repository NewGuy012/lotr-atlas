import { useRef } from "react";
import { PALANTIR_BY_ID } from "../data/palantiri.ts";
import { getPalantirVision } from "../lib/palantiri.ts";
import type { PalantirId } from "../data/types.ts";
import { useModalEscape } from "../hooks/useModalEscape.ts";
import { CloseIcon, NumenorStarIcon } from "./Heraldry.tsx";
import { ModalDialog } from "./ModalDialog.tsx";

interface PalantirModalProps {
  open: boolean;
  stoneId: PalantirId | null;
  visionIndex: number;
  isRingMode: boolean;
  onGazeDeeper: () => void;
  onSelectStone: (id: PalantirId) => void;
  onSelectSunkenNumenor?: () => void;
  onClose: () => void;
}

export function PalantirModal({
  open,
  stoneId,
  visionIndex,
  isRingMode,
  onGazeDeeper,
  onSelectStone,
  onSelectSunkenNumenor,
  onClose,
}: PalantirModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const stone = open && stoneId ? PALANTIR_BY_ID.get(stoneId) : undefined;

  useModalEscape(open && Boolean(stone), onClose, closeBtnRef);

  if (!open || !stone) return null;

  const vision = getPalantirVision(stone.id, visionIndex, isRingMode);

  return (
    <ModalDialog
      label={`${stone.name} Seeing-Stone`}
      dialogClassName={`palantir-dialog ${vision.isEyeEncounter ? "is-eye-locked" : ""}`}
      onClose={onClose}
    >
      <div className="palantir-header">
        <div>
          <p className="palantir-eyebrow">
            {vision.isEyeEncounter
              ? "The Lidless Eye Answers!"
              : stone.perilous
                ? "Perilous Seeing-Stone · Seven Stars"
                : "Palantír of the Dúnedain"}
          </p>
          <h2 className="palantir-title">{stone.name}</h2>
          <p className="palantir-subtitle">{stone.locationLabel}</p>
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          className="close-btn palantir-close-btn"
          onClick={onClose}
          aria-label="Close Palantír Seeing-Stone viewer"
        >
          <CloseIcon size={12} />
        </button>
      </div>

      <div className="palantir-body">
        <div className="palantir-orb-stage">
          <svg
            viewBox="0 0 220 220"
            className="palantir-orb-svg"
            role="img"
            aria-label={
              vision.isEyeEncounter
                ? "Fiery Eye of Sauron glaring inside the Seeing-Stone"
                : `Swirling silver mist inside the ${stone.name}`
            }
          >
            <defs>
              <radialGradient id="palantir-orb-mist" cx="38%" cy="34%" r="64%">
                <stop offset="0%" stopColor="#6a89c9" stopOpacity="0.92" />
                <stop offset="35%" stopColor="#26335e" stopOpacity="0.96" />
                <stop offset="78%" stopColor="#0f1529" />
                <stop offset="100%" stopColor="#060812" />
              </radialGradient>
              <radialGradient id="palantir-orb-eye" cx="50%" cy="50%" r="58%">
                <stop offset="0%" stopColor="#ffb84d" stopOpacity="0.96" />
                <stop offset="32%" stopColor="#b82414" stopOpacity="0.95" />
                <stop offset="72%" stopColor="#260604" />
                <stop offset="100%" stopColor="#080202" />
              </radialGradient>
            </defs>

            <circle
              cx="110"
              cy="110"
              r="98"
              fill="none"
              stroke={vision.isEyeEncounter ? "#d95026" : "#809cd4"}
              strokeOpacity="0.4"
              strokeWidth="1.2"
              strokeDasharray="4 6"
              className="palantir-outer-ring"
            />
            <circle
              cx="110"
              cy="110"
              r="88"
              fill="none"
              stroke={vision.isEyeEncounter ? "#ff8a3d" : "#a7c3f7"}
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />

            <circle
              cx="110"
              cy="110"
              r="78"
              fill={
                vision.isEyeEncounter
                  ? "url(#palantir-orb-eye)"
                  : "url(#palantir-orb-mist)"
              }
              stroke={vision.isEyeEncounter ? "#ff6830" : "#b4ceff"}
              strokeWidth="2.2"
            />

            {vision.isEyeEncounter ? (
              <g className="palantir-eye-gaze">
                <ellipse
                  cx="110"
                  cy="110"
                  rx="46"
                  ry="24"
                  fill="#ff922b"
                  fillOpacity="0.28"
                  className="eye-corona-pulse"
                />
                <path
                  d="M 62 110 C 84 82, 136 82, 158 110 C 136 138, 84 138, 62 110 Z"
                  fill="#ff9b30"
                  stroke="#360803"
                  strokeWidth="2.2"
                />
                <ellipse cx="110" cy="110" rx="6.5" ry="20" fill="#140302" />
              </g>
            ) : (
              <g className="palantir-swirl-group">
                <path
                  d="M 56 108 C 76 74, 138 72, 162 108"
                  fill="none"
                  stroke="#c2d9ff"
                  strokeOpacity="0.52"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M 62 124 C 92 148, 136 144, 158 116"
                  fill="none"
                  stroke="#98baf5"
                  strokeOpacity="0.46"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <circle
                  cx="110"
                  cy="110"
                  r="32"
                  fill="none"
                  stroke="#dbeaff"
                  strokeOpacity="0.28"
                  strokeDasharray="3 5"
                />
                <circle
                  cx="110"
                  cy="110"
                  r="7"
                  fill="#e5f1ff"
                  fillOpacity="0.72"
                />
              </g>
            )}

            <ellipse
              cx="84"
              cy="74"
              rx="18"
              ry="8"
              transform="rotate(-28 84 74)"
              fill="#ffffff"
              fillOpacity="0.18"
            />
          </svg>
        </div>

        <dl className="palantir-meta">
          <div>
            <dt>Keeper</dt>
            <dd>{stone.keeper}</dd>
          </div>
          <div>
            <dt>Condition</dt>
            <dd>{stone.status}</dd>
          </div>
        </dl>

        <div
          className={`palantir-vision-box ${vision.isEyeEncounter ? "is-peril" : ""}`}
        >
          <div className="palantir-vision-head">
            <span>
              {vision.isEyeEncounter
                ? "Barad-dûr Connection"
                : `Crystal Vision ${vision.step} / ${vision.totalSteps}`}
            </span>
            {isRingMode && (
              <span className="palantir-ring-warn">One Ring Worn (R)</span>
            )}
          </div>
          <p className="palantir-vision-text">{vision.text}</p>
        </div>

        <div className="palantir-actions-row">
          <button
            type="button"
            className="btn-primary palantir-gaze-btn"
            onClick={
              vision.isEyeEncounter && isRingMode ? onClose : onGazeDeeper
            }
          >
            {vision.isEyeEncounter ? "Wrench Gaze Away" : "Gaze Deeper"}
          </button>
          <span className="palantir-hint-note">
            {isRingMode
              ? "Press R to slip off the One Ring"
              : "Tip: Press R for One Ring twist while peering"}
          </span>
        </div>

        <section
          className="palantir-network-links"
          aria-label="Peer through connected stones"
        >
          <h3>Peer Through Network</h3>
          <div className="palantir-link-chips">
            {stone.linkedIds.map((linkedId) => {
              const target = PALANTIR_BY_ID.get(linkedId);
              if (!target) return null;
              return (
                <button
                  key={target.id}
                  type="button"
                  className={`palantir-link-chip ${target.perilous ? "is-perilous" : ""}`}
                  onClick={() => onSelectStone(target.id)}
                >
                  <span>{target.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {onSelectSunkenNumenor && (
          <button
            type="button"
            className="palantir-numenor-btn"
            onClick={() => {
              onClose();
              onSelectSunkenNumenor();
            }}
          >
            <NumenorStarIcon size={13} />
            <span>
              Seven Stones rescued from sunken Númenor · Inspect Star-Isle →
            </span>
          </button>
        )}
      </div>
    </ModalDialog>
  );
}
