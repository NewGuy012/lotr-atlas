import { useEffect, useRef } from "react";
import { getChronicleIllustration } from "../data/illustrations.ts";
import {
  QUEST_CAMPAIGN_LIST,
  QUEST_CAMPAIGNS,
  QUEST_FLAG_LABELS,
  collectQuestEndings,
} from "../data/quest.ts";
import { isChoiceAvailable } from "../lib/quest.ts";
import type {
  Faction,
  QuestCampaignId,
  QuestCampaignMeta,
  QuestChoice,
  QuestFlag,
  QuestNode,
  QuestStats,
} from "../data/types.ts";
import { clamp } from "../lib/camera.ts";
import { DrawerPicker } from "./DrawerPicker.tsx";
import { CloseIcon, FactionCrest, QuestScrollIcon } from "./Heraldry.tsx";
import {
  type DrawerResizeProps,
  PanelResizeHandle,
} from "./PanelResizeHandle.tsx";

interface QuestDrawerProps {
  open: boolean;
  campaign?: QuestCampaignMeta;
  node: QuestNode;
  stats: QuestStats;
  flags: ReadonlySet<QuestFlag>;
  historyLength: number;
  unlockedEndings: ReadonlySet<string>;
  hoveredChoiceId: string | null;
  defaultMenuOpen?: boolean;
  resize?: DrawerResizeProps;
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
    <div className="quest-meter">
      <div className="quest-meter-head">
        <span className="quest-meter-label" title={label}>
          {label}
        </span>
        <span className="quest-meter-value">{pct}%</span>
      </div>
      <svg
        className="quest-meter-svg"
        viewBox="0 0 100 8"
        preserveAspectRatio="none"
        role="img"
        aria-label={`${label}: ${pct}%`}
      >
        <rect
          x="0"
          y="0"
          width="100"
          height="8"
          rx="4"
          className="meter-track"
        />
        <rect
          x="0"
          y="0"
          width={pct}
          height="8"
          rx="4"
          className={`meter-fill fill-${tone}`}
        />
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
  defaultMenuOpen = false,
  resize,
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
      ? getChronicleIllustration(node.illustrationKind, node.illustrationId)
      : undefined;

  const availableChoices = node.choices.filter((c) =>
    isChoiceAvailable(c, flags),
  );
  const activeFlags = Array.from(flags);
  const campaignEndings = collectQuestEndings(campaign.nodes);
  const campaignUnlockedCount = campaignEndings.filter((e) =>
    unlockedEndings.has(e.id),
  ).length;
  const endingFaction: Faction | undefined = node.ending
    ? node.ending.tone === "shadow"
      ? "shadow"
      : campaign.crestFaction === "shadow"
        ? node.ending.tone === "cautionary"
          ? "shadow"
          : "free-peoples"
        : campaign.crestFaction
    : undefined;

  return (
    <aside
      className="quest-drawer parchment-panel"
      aria-label="Choose Your Path Quest"
    >
      {resize && (
        <PanelResizeHandle
          edge="left"
          panelLabel="Choose Your Path quest panel"
          {...resize}
        />
      )}
      <div className="drawer-header quest-drawer-header">
        <div className="quest-header-top">
          <div className="quest-header-brand">
            <span
              className="detail-crest quest-header-crest"
              data-faction={
                node.ending?.tone === "shadow"
                  ? "shadow"
                  : campaign.crestFaction
              }
            >
              <QuestScrollIcon size={14} />
            </span>
            <h2 className="drawer-title quest-drawer-title">
              Choose Your Path
            </h2>
            <span
              className="quest-fates-pill"
              aria-label={`Endings discovered: ${campaignUnlockedCount} of ${campaignEndings.length}`}
            >
              {campaignUnlockedCount} / {campaignEndings.length} fates
            </span>
          </div>

          <button
            type="button"
            className="close-btn quest-close-btn"
            onClick={onClose}
            aria-label="Close Choose Your Path quest"
          >
            <CloseIcon size={11} />
          </button>
        </div>

        <DrawerPicker
          triggerAriaLabel={`Quest campaign: ${campaign.title} (${campaign.subtitle})`}
          menuAriaLabel="Quest campaigns"
          activeIcon={
            <FactionCrest faction={campaign.crestFaction} size={13} />
          }
          activeTitle={campaign.title}
          activeTrail={
            <span className="quest-campaign-era">{campaign.subtitle}</span>
          }
          activeId={campaign.id}
          defaultOpen={defaultMenuOpen}
          onSelect={(id) => onSwitchCampaign?.(id)}
          options={QUEST_CAMPAIGN_LIST.map((item) => {
            const itemEndings = collectQuestEndings(item.nodes);
            const itemUnlocked = itemEndings.filter((e) =>
              unlockedEndings.has(e.id),
            ).length;
            return {
              id: item.id,
              title: item.title,
              subtitle: `${item.subtitle} · ${itemUnlocked} / ${itemEndings.length} endings`,
              icon: <FactionCrest faction={item.crestFaction} size={13} />,
              badge: item.id === campaign.id ? "Active" : "Switch",
            };
          })}
        />
      </div>

      <div className="quest-status-strip">
        <div className="quest-meters-grid">
          <MeterBar
            label={campaign.meterLabels.hope}
            value={stats.hope}
            tone="hope"
          />
          <MeterBar
            label={campaign.meterLabels.stealth}
            value={stats.stealth}
            tone="stealth"
          />
          <MeterBar
            label={campaign.meterLabels.shadow}
            value={stats.shadow}
            tone="shadow"
          />
        </div>
      </div>

      <div ref={bodyRef} className="detail-body quest-body">
        <header className="quest-scene-header">
          <p className="drawer-eyebrow quest-scene-act">{node.act}</p>
          <h3 className="quest-scene-title">{node.title}</h3>
        </header>

        {activeFlags.length > 0 && (
          <div
            className="quest-flags-row"
            aria-label="Boons and fortunes earned"
          >
            {activeFlags.map((flag) => (
              <span key={flag} className="quest-flag-badge">
                {QUEST_FLAG_LABELS[flag]}
              </span>
            ))}
          </div>
        )}

        {illustration && (
          <figure
            className={`folio-plate is-${illustration.framing} quest-plate`}
          >
            <img
              src={illustration.src}
              alt={illustration.alt}
              className="folio-plate-img"
              loading="lazy"
              decoding="async"
            />
            <figcaption className="folio-plate-caption">
              {illustration.caption}
            </figcaption>
          </figure>
        )}

        <p className="folio-prose drop-cap">{node.prose}</p>

        {node.quote && (
          <blockquote className="folio-quote">“{node.quote}”</blockquote>
        )}

        {node.ending ? (
          <div className={`quest-ending-card tone-${node.ending.tone}`}>
            <div className="quest-ending-seal">
              <FactionCrest faction={endingFaction!} size={24} />
              <div>
                <p className="quest-ending-badge">{node.ending.badge}</p>
                <h4 className="quest-ending-title">{node.ending.title}</h4>
                <p className="quest-ending-sub">{node.ending.subtitle}</p>
              </div>
            </div>

            <p className="folio-prose">{node.ending.epilogue}</p>
            <blockquote className="folio-quote">
              “{node.ending.quote}”
            </blockquote>

            <div className="quest-endings-chronicle">
              <h5>
                Chronicle of Possible Fates ({campaignUnlockedCount}/
                {campaignEndings.length})
              </h5>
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
          <section aria-label="Quest decisions">
            <div className="quest-choices-head">
              <h4>Next Step</h4>
              <span className="quest-choices-tip">or click a map beacon</span>
            </div>
            <div className="quest-choices-list">
              {availableChoices.map((choice, idx) => (
                <button
                  key={choice.id}
                  type="button"
                  className={`quest-choice-card ${hoveredChoiceId === choice.id ? "is-hovered" : ""}`}
                  onMouseEnter={() => onHoverChoice(choice.id)}
                  onMouseLeave={() => onHoverChoice(null)}
                  onFocus={() => onHoverChoice(choice.id)}
                  onBlur={() => onHoverChoice(null)}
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
