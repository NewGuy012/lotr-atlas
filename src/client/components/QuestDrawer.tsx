import { useEffect, useRef } from "react";
import { getEntityIllustration } from "../data/illustrations.ts";
import {
  QUEST_CAMPAIGN_LIST,
  QUEST_CAMPAIGNS,
  QUEST_FLAG_LABELS,
  isChoiceAvailable,
} from "../data/quest.ts";
import type {
  QuestCampaignId,
  QuestCampaignMeta,
  QuestChoice,
  QuestFlag,
  QuestNode,
  QuestStats,
} from "../data/types.ts";
import { clamp } from "../lib/camera.ts";
import { FactionCrest, QuestScrollIcon } from "./Heraldry.tsx";

interface QuestDrawerProps {
  open: boolean;
  campaign?: QuestCampaignMeta;
  node: QuestNode;
  stats: QuestStats;
  flags: ReadonlySet<QuestFlag>;
  historyLength: number;
  unlockedEndings: ReadonlySet<string>;
  hoveredChoiceId: string | null;
  onSwitchCampaign?: (id: QuestCampaignId) => void;
  onHoverChoice: (choiceId: string | null) => void;
  onChoose: (choice: QuestChoice) => void;
  onRewind: () => void;
  onRestart: () => void;
  onClose: () => void;
}

function MeterBar({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "hope" | "stealth" | "shadow";
}) {
  const pct = clamp(Math.round(value), 0, 100);
  return (
    <div className={`quest-meter meter-${tone}`}>
      <div className="quest-meter-head">
        <span>{label}</span>
        <span>{pct}%</span>
      </div>
      <svg
        className="quest-meter-svg"
        viewBox="0 0 100 8"
        preserveAspectRatio="none"
        role="img"
        aria-label={`${label}: ${pct}%`}
      >
        <rect x="0" y="0" width="100" height="8" rx="4" className="meter-track" />
        <rect x="0" y="0" width={pct} height="8" rx="4" className={`meter-fill fill-${tone}`} />
      </svg>
    </div>
  );
}

export function QuestDrawer({
  open,
  campaign = QUEST_CAMPAIGNS["ring-goes-south"],
  node,
  stats,
  flags,
  historyLength,
  unlockedEndings,
  hoveredChoiceId,
  onSwitchCampaign,
  onHoverChoice,
  onChoose,
  onRewind,
  onRestart,
  onClose,
}: QuestDrawerProps) {
  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [campaign.id, node.id]);

  if (!open) return null;

  const illustration =
    node.illustrationKind && node.illustrationId
      ? getEntityIllustration(node.illustrationKind, node.illustrationId)
      : undefined;

  const availableChoices = node.choices.filter((c) => isChoiceAvailable(c, flags));
  const activeFlags = Array.from(flags);
  const campaignEndings = campaign.nodes.filter((n) => Boolean(n.ending)).map((n) => n.ending!);
  const campaignUnlockedCount = campaignEndings.filter((e) => unlockedEndings.has(e.id)).length;

  return (
    <aside className="quest-drawer parchment-panel" aria-label="Choose Your Path Quest">
      <div className="drawer-header detail-header">
        <div className="detail-title-row">
          <span
            className="detail-crest"
            data-faction={node.ending?.tone === "shadow" ? "shadow" : "free-peoples"}
          >
            <QuestScrollIcon size={20} />
          </span>
          <div>
            <p className="drawer-eyebrow">{node.act}</p>
            <h2 className="drawer-title">{node.title}</h2>
            <p className="detail-subtitle">
              Endings Discovered: {campaignUnlockedCount} / {campaignEndings.length}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="close-btn"
          onClick={onClose}
          aria-label="Close Choose Your Path quest"
        >
          ×
        </button>
      </div>

      <div className="quest-toolbar">
        <div className="quest-campaign-switcher" role="tablist" aria-label="Choose quest campaign">
          {QUEST_CAMPAIGN_LIST.map((item) => {
            const selected = item.id === campaign.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={`quest-campaign-pill ${selected ? "is-active" : ""}`}
                onClick={() => onSwitchCampaign?.(item.id)}
              >
                <span>{item.title}</span>
                <span className="quest-campaign-year">{item.subtitle}</span>
              </button>
            );
          })}
        </div>

        <div className="quest-meters-grid">
          <MeterBar label={campaign.meterLabels.hope} value={stats.hope} tone="hope" />
          <MeterBar label={campaign.meterLabels.stealth} value={stats.stealth} tone="stealth" />
          <MeterBar label={campaign.meterLabels.shadow} value={stats.shadow} tone="shadow" />
        </div>

        {activeFlags.length > 0 && (
          <div className="quest-flags-row" aria-label="Boons and fortunes earned">
            {activeFlags.map((flag) => (
              <span key={flag} className="quest-flag-badge">
                {QUEST_FLAG_LABELS[flag]}
              </span>
            ))}
          </div>
        )}
      </div>

      <div ref={bodyRef} className="detail-body quest-body">
        {illustration && (
          <figure className={`folio-plate is-${illustration.framing}`}>
            <img
              src={illustration.src}
              alt={illustration.alt}
              className="folio-plate-img"
              loading="lazy"
              decoding="async"
            />
            <figcaption className="folio-plate-caption">{illustration.caption}</figcaption>
          </figure>
        )}

        <p className="folio-prose drop-cap">{node.prose}</p>

        {node.quote && <blockquote className="folio-quote">“{node.quote}”</blockquote>}

        {node.ending ? (
          <div className={`quest-ending-card tone-${node.ending.tone}`}>
            <div className="quest-ending-seal">
              <FactionCrest
                faction={node.ending.tone === "shadow" ? "shadow" : "gondor"}
                size={24}
              />
              <div>
                <p className="quest-ending-badge">{node.ending.badge}</p>
                <h3 className="quest-ending-title">{node.ending.title}</h3>
                <p className="quest-ending-sub">{node.ending.subtitle}</p>
              </div>
            </div>

            <p className="folio-prose">{node.ending.epilogue}</p>
            <blockquote className="folio-quote">“{node.ending.quote}”</blockquote>

            <div className="quest-endings-chronicle">
              <h4>
                Chronicle of Possible Fates ({campaignUnlockedCount}/{campaignEndings.length})
              </h4>
              <div className="quest-endings-grid">
                {campaignEndings.map((end) => {
                  const unlocked = unlockedEndings.has(end.id);
                  const current = end.id === node.ending!.id;
                  return (
                    <div
                      key={end.id}
                      className={`ending-tile ${unlocked ? "is-unlocked" : "is-locked"} ${current ? "is-current" : ""}`}
                    >
                      <span className="ending-tile-title">
                        {unlocked ? end.title : "Uncharted Fate"}
                      </span>
                      <span className="ending-tile-badge">
                        {unlocked ? end.badge : "Explore another path"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <section className="quest-choices-section" aria-label="Quest decisions">
            <h3>Choose Your Path (or click a glowing beacon on the map)</h3>
            <div className="quest-choices-list">
              {availableChoices.map((choice, idx) => (
                <button
                  key={choice.id}
                  type="button"
                  className={`quest-choice-card ${hoveredChoiceId === choice.id ? "is-hovered" : ""}`}
                  onMouseEnter={() => onHoverChoice(choice.id)}
                  onMouseLeave={() => onHoverChoice(null)}
                  onClick={() => onChoose(choice)}
                >
                  <span className="quest-choice-num">{idx + 1}</span>
                  <span className="quest-choice-copy">
                    <span className="quest-choice-label">{choice.label}</span>
                    <span className="quest-choice-hint">{choice.hint}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        <div className="quest-footer-actions">
          <button
            type="button"
            className="btn-secondary"
            disabled={historyLength === 0}
            onClick={onRewind}
          >
            ‹ Rewind Step
          </button>
          <button type="button" className="btn-primary" onClick={onRestart}>
            Begin Quest Anew
          </button>
        </div>
      </div>
    </aside>
  );
}
