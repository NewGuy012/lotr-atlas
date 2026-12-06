import { TIMELINE_MAX_DAY, TIMELINE_MILESTONES } from "../data/timeline.ts";
import type { Selection, TimelinePartyId, TimelineSnapshot, TimelineSpeed } from "../data/types.ts";

interface TimelineBarProps {
  snapshot: TimelineSnapshot;
  isPlaying: boolean;
  speed: TimelineSpeed;
  focusParty: TimelinePartyId | "all";
  onTogglePlay: () => void;
  onSeekDay: (day: number) => void;
  onChangeSpeed: (speed: TimelineSpeed) => void;
  onFocusParty: (party: TimelinePartyId | "all") => void;
  onSelectEntity: (selection: Selection) => void;
  onStartAftermathRoute?: () => void;
  onClose: () => void;
}

const SPEEDS: TimelineSpeed[] = [1, 2, 4];

export function TimelineBar({
  snapshot,
  isPlaying,
  speed,
  focusParty,
  onTogglePlay,
  onSeekDay,
  onChangeSpeed,
  onFocusParty,
  onSelectEntity,
  onStartAftermathRoute,
  onClose,
}: TimelineBarProps) {
  const milestone = snapshot.activeMilestone;

  return (
    <section
      className="timeline-bar parchment-panel"
      aria-label="Synchronized War of the Ring Timeline"
    >
      <div className="timeline-inner">
        <div className="timeline-top-row">
          <div className="timeline-title-meta">
            <span className="timeline-era-pill">War of the Ring</span>
            <h2 className="timeline-date-heading">{snapshot.dateLabel}</h2>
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

            {snapshot.dawnRadiance >= 0.65 && onStartAftermathRoute && (
              <button
                type="button"
                className="btn-secondary timeline-inspect-btn"
                onClick={onStartAftermathRoute}
              >
                Aftermath: King&apos;s Peace
              </button>
            )}

            <button
              type="button"
              className="close-btn"
              onClick={onClose}
              aria-label="Exit War of the Ring Timeline"
            >
              ×
            </button>
          </div>
        </div>

        <div className="timeline-chronicle-card">
          <p className="timeline-headline" title={snapshot.headline}>
            {snapshot.headline}
          </p>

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

          <div className="timeline-milestones" role="group" aria-label="Key War of the Ring dates">
            {TIMELINE_MILESTONES.map((m) => {
              const active = Math.abs(snapshot.day - m.day) <= 1.8;
              const passed = snapshot.day >= m.day;
              return (
                <button
                  key={m.day}
                  type="button"
                  className={`milestone-chip ${active ? "is-active" : ""} ${passed ? "is-passed" : ""} kind-${m.kind}`}
                  onClick={() => onSeekDay(m.day)}
                  title={`${m.label}: ${m.title}`}
                >
                  <span className="milestone-date">{m.label}</span>
                  <span className="milestone-name">{m.shortTitle ?? m.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="timeline-party-grid" role="group" aria-label="Follow Fellowship party">
          <button
            type="button"
            className={`party-pill party-all ${focusParty === "all" ? "is-active" : ""}`}
            aria-pressed={focusParty === "all"}
            onClick={() => onFocusParty("all")}
            title="Show all Fellowship parties across Middle-earth"
          >
            <span className="party-pill-head">
              <span className="party-pill-name">All Middle-earth</span>
            </span>
            <span className="party-overview-sub">Full theater</span>
          </button>

          {snapshot.parties.map((p) => {
            const active = focusParty === p.id;
            return (
              <button
                key={p.id}
                type="button"
                className={`party-pill party-${p.id} ${active ? "is-active" : ""} status-${p.status}`}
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
      </div>
    </section>
  );
}
