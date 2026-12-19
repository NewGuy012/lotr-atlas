import { TIMELINE_ERAS, getTimelineEra } from "../data/timeline.ts";
import type {
  Selection,
  TimelineEraId,
  TimelineMarkerKind,
  TimelinePartyId,
  TimelineSnapshot,
  TimelineSpeed,
} from "../data/types.ts";
import { findAdjacentTimelineMilestone } from "../lib/timeline.ts";
import { DrawerPicker } from "./DrawerPicker.tsx";
import {
  AgesHourglassIcon,
  CloseIcon,
  FactionCrest,
  RestartIcon,
  TIMELINE_MARKER_META,
  TimelineClockIcon,
  TimelineMarkerIcon,
} from "./Heraldry.tsx";
import {
  type DrawerResizeProps,
  PanelResizeHandle,
} from "./PanelResizeHandle.tsx";

interface TimelineBarProps {
  snapshot: TimelineSnapshot;
  activeEraId?: TimelineEraId;
  isPlaying: boolean;
  speed: TimelineSpeed;
  focusParty: TimelinePartyId | "all";
  defaultMenuOpen?: boolean;
  resize?: DrawerResizeProps;
  onSelectEra?: (eraId: TimelineEraId) => void;
  onTogglePlay: () => void;
  onRestart?: () => void;
  onSeekDay: (day: number) => void;
  onChangeSpeed: (speed: TimelineSpeed) => void;
  onFocusParty: (party: TimelinePartyId | "all") => void;
  onSelectEntity: (selection: Selection) => void;
  onClose: () => void;
}

const SPEEDS: TimelineSpeed[] = [0.5, 1, 2, 4];

export function TimelineBar({
  snapshot,
  activeEraId,
  isPlaying,
  speed,
  focusParty,
  defaultMenuOpen = false,
  resize,
  onSelectEra,
  onTogglePlay,
  onRestart,
  onSeekDay,
  onChangeSpeed,
  onFocusParty,
  onSelectEntity,
  onClose,
}: TimelineBarProps) {
  const era = getTimelineEra(activeEraId ?? snapshot.eraId);
  const milestone = snapshot.activeMilestone;
  const handleRestart = onRestart ?? (() => onSeekDay(0));
  const prevMilestone = findAdjacentTimelineMilestone(era, snapshot.day, -1);
  const nextMilestone = findAdjacentTimelineMilestone(era, snapshot.day, 1);
  const isSingleParty = snapshot.parties.length === 1;
  const activeHeaderIcon =
    era.scope === "era" ? (
      <AgesHourglassIcon size={13} />
    ) : (
      <TimelineMarkerIcon
        kind={era.tracks[0]!.kind}
        color={era.tracks[0]!.color}
        badge={era.tracks[0]!.badge}
        size={14}
      />
    );

  const legendKinds: Array<{ kind: TimelineMarkerKind; label: string }> = [];
  const seenKinds = new Set<TimelineMarkerKind>();
  for (const party of snapshot.parties) {
    if (!seenKinds.has(party.kind)) {
      seenKinds.add(party.kind);
      const label = Object.hasOwn(TIMELINE_MARKER_META, party.kind)
        ? TIMELINE_MARKER_META[party.kind].label
        : party.kindLabel;
      legendKinds.push({ kind: party.kind, label });
    }
  }

  return (
    <aside
      className="timeline-bar parchment-panel"
      aria-label={`${era.title} Timeline`}
    >
      {resize && (
        <PanelResizeHandle
          edge="left"
          panelLabel="Atlas Timeline panel"
          {...resize}
        />
      )}
      <div className="drawer-header timeline-drawer-header">
        <div className="timeline-header-top">
          <div className="detail-title-row timeline-title-meta">
            <span className="detail-crest" data-faction={era.crestFaction}>
              <TimelineClockIcon size={16} />
            </span>
            <div className="detail-title-text">
              <p className="drawer-eyebrow">
                {era.title} · {era.roleLabel}
              </p>
              <h2 className="drawer-title timeline-date-heading">
                {snapshot.dateLabel}
              </h2>
            </div>
          </div>

          <button
            type="button"
            className="close-btn"
            onClick={onClose}
            aria-label="Exit Atlas Timeline"
          >
            <CloseIcon size={12} />
          </button>
        </div>

        <DrawerPicker
          triggerAriaLabel={`Timeline: ${era.title} (${era.span})`}
          menuAriaLabel="Chronicle and smaller timelines"
          activeIcon={activeHeaderIcon}
          activeTitle={era.title}
          activeTrail={<span className="quest-campaign-era">{era.span}</span>}
          activeId={era.id}
          defaultOpen={defaultMenuOpen}
          onSelect={(id) => onSelectEra?.(id)}
          options={TIMELINE_ERAS.map((item) => {
            const isEra = item.scope === "era";
            const leadTrack = item.tracks[0]!;
            return {
              id: item.id,
              group: isEra ? "Era Timelines" : "Smaller Timelines",
              title: item.title,
              subtitle: `${item.span} · ${item.subtitle}`,
              icon: isEra ? (
                <FactionCrest faction={item.crestFaction} size={13} />
              ) : (
                <TimelineMarkerIcon
                  kind={leadTrack.kind}
                  color={leadTrack.color}
                  badge={leadTrack.badge}
                  size={14}
                />
              ),
              badge:
                item.id === era.id
                  ? "Active"
                  : isEra
                    ? item.roleLabel
                    : "Smaller",
              badgeClassName: `codex-badge ${item.id === era.id ? "badge-gold" : ""}`,
            };
          })}
        />
      </div>

      <div className="timeline-transport">
        <div className="timeline-playback-cluster">
          <button
            type="button"
            className="timeline-step-btn"
            disabled={!prevMilestone}
            onClick={() => prevMilestone && onSeekDay(prevMilestone.day)}
            title={
              prevMilestone
                ? `Previous stop: ${prevMilestone.title}`
                : "At first stop"
            }
            aria-label="Previous stop"
          >
            ‹
          </button>

          <button
            type="button"
            className="btn-primary transport-play"
            onClick={onTogglePlay}
          >
            {isPlaying
              ? "Pause"
              : snapshot.day >= era.maxDay - 0.1
                ? "Replay"
                : "Play"}
          </button>

          <button
            type="button"
            className="timeline-step-btn"
            disabled={!nextMilestone}
            onClick={() => nextMilestone && onSeekDay(nextMilestone.day)}
            title={
              nextMilestone
                ? `Next stop: ${nextMilestone.title}`
                : "At final stop"
            }
            aria-label="Next stop"
          >
            ›
          </button>

          <button
            type="button"
            className="timeline-restart-btn"
            onClick={handleRestart}
            title={`Replay ${era.title} timeline from start`}
            aria-label="Replay timeline from start"
          >
            <RestartIcon size={13} />
          </button>

          <div
            className="timeline-speed-group"
            role="group"
            aria-label="Playback speed"
          >
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                className={`timeline-speed-btn ${speed === s ? "is-active" : ""}`}
                aria-pressed={speed === s}
                onClick={() => onChangeSpeed(s)}
              >
                {s}×
              </button>
            ))}
          </div>
        </div>

        {milestone?.battleId ? (
          <button
            type="button"
            className="btn-secondary timeline-inspect-btn"
            onClick={() =>
              onSelectEntity({ kind: "battle", id: milestone.battleId! })
            }
          >
            Inspect Battle
          </button>
        ) : (
          milestone?.locationId && (
            <button
              type="button"
              className="btn-secondary timeline-inspect-btn"
              onClick={() =>
                onSelectEntity({ kind: "location", id: milestone.locationId! })
              }
            >
              Inspect Site
            </button>
          )
        )}
      </div>

      <div className="detail-body timeline-body">
        <div className="timeline-chronicle-card">
          {milestone?.chapter && (
            <p className="timeline-chapter">{milestone.chapter}</p>
          )}
          <p className="timeline-headline">{snapshot.headline}</p>

          <label className="sr-only" htmlFor="war-timeline-range">
            Chronicle timeline position
          </label>
          <input
            id="war-timeline-range"
            type="range"
            min={0}
            max={era.maxDay}
            step={era.maxDay > 150 ? 0.25 : 0.5}
            value={Number(snapshot.day.toFixed(2))}
            onChange={(e) => onSeekDay(Number(e.target.value))}
            className="timeline-range"
          />

          {!isPlaying && snapshot.day <= 0.01 && (
            <p className="timeline-ready-hint">
              Choose a timeline above and press Play to begin.
            </p>
          )}

          {onSelectEra &&
            era.id === "westernesse" &&
            snapshot.day >= era.maxDay - 3 && (
              <button
                type="button"
                className="btn-secondary timeline-next-era-btn"
                onClick={() => onSelectEra("last-alliance")}
              >
                Continue to The Last Alliance →
              </button>
            )}

          {onSelectEra &&
            era.id === "last-alliance" &&
            snapshot.day >= era.maxDay - 3 && (
              <button
                type="button"
                className="btn-secondary timeline-next-era-btn"
                onClick={() => onSelectEra("war-of-the-ring")}
              >
                Continue to War of the Ring →
              </button>
            )}

          {onSelectEra &&
            era.id === "war-of-the-ring" &&
            snapshot.dawnRadiance >= 0.65 && (
              <button
                type="button"
                className="btn-secondary timeline-next-era-btn"
                onClick={() => onSelectEra("kings-peace")}
              >
                Continue to Aftermath: King&apos;s Peace →
              </button>
            )}
        </div>

        <section
          className="timeline-section"
          aria-label={era.partySectionTitle}
        >
          <div className="timeline-section-head">
            <h3 className="timeline-section-heading">
              {era.partySectionTitle}
            </h3>
            {legendKinds.length > 1 && (
              <div className="timeline-legend-strip" aria-label="Marker legend">
                {legendKinds.map((entry) => (
                  <span key={entry.kind} className="timeline-legend-chip">
                    <TimelineMarkerIcon kind={entry.kind} size={13} />
                    <span>{entry.label}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div
            className={`timeline-party-grid ${isSingleParty ? "is-single" : ""}`}
            role="group"
            aria-label="Follow party"
          >
            {!isSingleParty && (
              <button
                type="button"
                className={`party-pill party-all ${focusParty === "all" ? "is-active" : ""}`}
                aria-pressed={focusParty === "all"}
                onClick={() => onFocusParty("all")}
                title={`Auto-frame all parties across ${era.title}`}
              >
                <span className="party-pill-head">
                  <span className="party-pill-name">All Middle-earth</span>
                  <span className="party-overview-sub">{era.overviewNote}</span>
                </span>
              </button>
            )}

            {snapshot.parties.map((p) => {
              const active = focusParty === p.id;
              const statusTag =
                p.statusTag ??
                (p.status === "fallen"
                  ? "Fallen"
                  : p.status === "captive"
                    ? "Captive"
                    : undefined);
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`party-pill ${active ? "is-active" : ""}`}
                  aria-pressed={active}
                  onClick={() =>
                    onFocusParty(!isSingleParty && active ? "all" : p.id)
                  }
                >
                  <span className="party-pill-head">
                    <TimelineMarkerIcon
                      kind={p.kind}
                      color={p.color}
                      badge={p.badge}
                      size={18}
                      className="party-pill-dot"
                    />
                    <span className="party-pill-name">{p.name}</span>
                    <span className={`party-kind-tag is-${p.kind}`}>
                      {p.kindLabel}
                    </span>
                    {statusTag && (
                      <span className="party-status-tag">{statusTag}</span>
                    )}
                  </span>
                  <span className="party-pill-note" title={p.note}>
                    {p.note}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section
          className="timeline-section"
          aria-label={
            era.scope === "journey" ? "Journey Stops" : "Key Chronicle Dates"
          }
        >
          <h3 className="timeline-section-heading">
            {era.scope === "journey" ? "Journey Stops" : "Key Chronicle Dates"}
          </h3>
          <div
            className="timeline-milestones"
            role="group"
            aria-label={
              era.scope === "journey"
                ? `${era.title} stops`
                : `Key ${era.title} dates`
            }
          >
            {era.milestones.map((m) => {
              const active = milestone === m;
              const passed = snapshot.day >= m.day;
              return (
                <button
                  key={`${m.day}-${m.label}`}
                  type="button"
                  className={`milestone-chip ${active ? "is-active" : ""} ${passed ? "is-passed" : ""}`}
                  onClick={() => onSeekDay(m.day)}
                  title={`${m.label}: ${m.title}`}
                >
                  <span className="milestone-marker" aria-hidden="true" />
                  <span className="milestone-date">{m.label}</span>
                  <span className="milestone-name">
                    {m.shortTitle ?? m.title}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </aside>
  );
}
