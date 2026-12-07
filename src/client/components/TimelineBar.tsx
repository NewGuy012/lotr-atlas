import { TIMELINE_MAX_DAY, TIMELINE_MILESTONES } from "../data/timeline.ts";
import type { Selection, TimelinePartyId, TimelineSnapshot, TimelineSpeed } from "../data/types.ts";
import { RestartIcon, TimelineClockIcon } from "./Heraldry.tsx";

interface TimelineBarProps {
  snapshot: TimelineSnapshot;
  isPlaying: boolean;
  speed: TimelineSpeed;
  focusParty: TimelinePartyId | "all";
  onTogglePlay: () => void;
  onRestart?: () => void;
  onSeekDay: (day: number) => void;
  onChangeSpeed: (speed: TimelineSpeed) => void;
  onFocusParty: (party: TimelinePartyId | "all") => void;
  onSelectEntity: (selection: Selection) => void;
  onStartPrologueRoute?: () => void;
  onStartAftermathRoute?: () => void;
  onClose: () => void;
}

const SPEEDS: TimelineSpeed[] = [0.5, 1, 2, 4];

export function TimelineBar({
  snapshot,
  isPlaying,
  speed,
  focusParty,
  onTogglePlay,
  onRestart,
  onSeekDay,
  onChangeSpeed,
  onFocusParty,
  onSelectEntity,
  onStartPrologueRoute,
  onStartAftermathRoute,
  onClose,
}: TimelineBarProps) {
  const milestone = snapshot.activeMilestone;
  const handleRestart = onRestart ?? (() => onSeekDay(0));

  return (
    <aside
      className="timeline-bar parchment-panel"
      aria-label="Synchronized War of the Ring Timeline"
    >
      <div className="drawer-header detail-header timeline-top-row">
        <div className="detail-title-row timeline-title-meta">
          <span className="detail-crest" data-faction="free-peoples">
            <TimelineClockIcon size={16} />
          </span>
          <div className="detail-title-text">
            <p className="drawer-eyebrow">War of the Ring</p>
            <h2 className="drawer-title timeline-date-heading">{snapshot.dateLabel}</h2>
          </div>
        </div>

        <button
          type="button"
          className="close-btn"
          onClick={onClose}
          aria-label="Exit War of the Ring Timeline"
        >
          ×
        </button>
      </div>

      <div className="timeline-transport">
        <div className="timeline-playback-cluster">
          <button
            type="button"
            className="btn-primary transport-play"
            onClick={onTogglePlay}
          >
            {isPlaying ? "Pause" : snapshot.day >= TIMELINE_MAX_DAY - 0.1 ? "Replay" : "Play"}
          </button>

          <button
            type="button"
            className="timeline-restart-btn"
            onClick={handleRestart}
            title="Replay timeline from Sep 23 (Day 0)"
            aria-label="Replay timeline from start"
          >
            <RestartIcon size={13} />
          </button>

          <div className="timeline-speed-group" role="group" aria-label="Playback speed">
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

        {milestone?.battleId && (
          <button
            type="button"
            className="btn-secondary timeline-inspect-btn"
            onClick={() => onSelectEntity({ kind: "battle", id: milestone.battleId! })}
          >
            Inspect Battle
          </button>
        )}
      </div>

      {(onStartPrologueRoute || onStartAftermathRoute) && (
        <div className="timeline-era-row" role="group" aria-label="Prologue and aftermath chronicles">
          {onStartPrologueRoute && (
            <button
              type="button"
              className={`btn-secondary timeline-inspect-btn ${snapshot.day <= 18 ? "is-highlighted" : ""}`}
              onClick={onStartPrologueRoute}
            >
              Prologue: Last Alliance
            </button>
          )}

          {onStartAftermathRoute && (
            <button
              type="button"
              className={`btn-secondary timeline-inspect-btn ${snapshot.dawnRadiance >= 0.65 ? "is-highlighted" : ""}`}
              onClick={onStartAftermathRoute}
            >
              Aftermath: King&apos;s Peace
            </button>
          )}
        </div>
      )}

      <div className="detail-body timeline-body">
        <div className="timeline-chronicle-card">
          <p className="timeline-headline">{snapshot.headline}</p>

          <label className="sr-only" htmlFor="war-timeline-range">
            Chronicle calendar date
          </label>
          <input
            id="war-timeline-range"
            type="range"
            min={0}
            max={TIMELINE_MAX_DAY}
            step={0.25}
            value={Number(snapshot.day.toFixed(2))}
            onChange={(e) => onSeekDay(Number(e.target.value))}
            className="timeline-range"
          />
        </div>

        <section className="timeline-section" aria-label="Fellowship Parties">
          <h3 className="timeline-section-heading">Fellowship Parties</h3>
          <div className="timeline-party-grid" role="group" aria-label="Follow Fellowship party">
            <button
              type="button"
              className={`party-pill party-all ${focusParty === "all" ? "is-active" : ""}`}
              aria-pressed={focusParty === "all"}
              onClick={() => onFocusParty("all")}
              title="Auto-frame all Fellowship parties across the active theater"
            >
              <span className="party-pill-head">
                <span className="party-pill-name">All Middle-earth</span>
                <span className="party-overview-sub">Active theater</span>
              </span>
            </button>

            {snapshot.parties.map((p) => {
              const active = focusParty === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`party-pill ${active ? "is-active" : ""}`}
                  aria-pressed={active}
                  onClick={() => onFocusParty(active ? "all" : p.id)}
                >
                  <span className="party-pill-head">
                    <svg className="party-pill-dot" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                      <circle cx="5" cy="5" r="4.2" fill={p.color} stroke="#2a1a0e" strokeWidth="1" />
                    </svg>
                    <span className="party-pill-name">{p.name}</span>
                    {p.status === "fallen" && <span className="party-status-tag">Abyss</span>}
                    {p.status === "captive" && <span className="party-status-tag">Captive</span>}
                  </span>
                  <span className="party-pill-note" title={p.note}>{p.note}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="timeline-section" aria-label="Key Chronicle Dates">
          <h3 className="timeline-section-heading">Key Chronicle Dates</h3>
          <div className="timeline-milestones" role="group" aria-label="Key War of the Ring dates">
            {TIMELINE_MILESTONES.map((m) => {
              const active = Math.abs(snapshot.day - m.day) <= 1.8;
              const passed = snapshot.day >= m.day;
              return (
                <button
                  key={m.day}
                  type="button"
                  className={`milestone-chip ${active ? "is-active" : ""} ${passed ? "is-passed" : ""}`}
                  onClick={() => onSeekDay(m.day)}
                  title={`${m.label}: ${m.title}`}
                >
                  <span className="milestone-marker" aria-hidden="true" />
                  <span className="milestone-date">{m.label}</span>
                  <span className="milestone-name">{m.shortTitle ?? m.title}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </aside>
  );
}
