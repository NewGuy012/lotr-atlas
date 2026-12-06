import { LOCATION_BY_ID } from "../data/lore.ts";
import type { JourneyRoute } from "../data/types.ts";

interface RoutePlayerProps {
  route: JourneyRoute;
  currentStep: number;
  isPlaying: boolean;
  followCamera: boolean;
  onTogglePlay: () => void;
  onStepTo: (index: number) => void;
  onToggleFollow: () => void;
  onInspectLocation: (locationId: string) => void;
  onClose: () => void;
}

export function RoutePlayer({
  route,
  currentStep,
  isPlaying,
  followCamera,
  onTogglePlay,
  onStepTo,
  onToggleFollow,
  onInspectLocation,
  onClose,
}: RoutePlayerProps) {
  const maxStep = route.stops.length - 1;
  const stop = route.stops[currentStep] ?? route.stops[0]!;
  const linkedLoc = stop.locationId ? LOCATION_BY_ID.get(stop.locationId) : undefined;

  return (
    <section className="route-player parchment-panel" aria-label={`Route player: ${route.name}`}>
      <div className="route-player-top">
        <div className="route-heading">
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <circle cx="7" cy="7" r="5.5" fill={route.color} stroke="#2a1a0e" strokeWidth="1.2" />
          </svg>
          <div>
            <h2 className="route-title">{route.name}</h2>
            <p className="route-subtitle">
              {route.travelers} · {route.era}
            </p>
          </div>
        </div>

        <div className="route-top-controls">
          <button
            type="button"
            className={`chip-btn ${followCamera ? "is-active" : ""}`}
            onClick={onToggleFollow}
            aria-pressed={followCamera}
          >
            Camera Follow
          </button>
          <button
            type="button"
            className="close-btn"
            onClick={onClose}
            aria-label="Exit route mode"
          >
            ×
          </button>
        </div>
      </div>

      <div className="route-stop-card">
        <div className="route-stop-meta">
          <span className="stop-counter">
            Stop {currentStep + 1} / {route.stops.length}
          </span>
          <span className="stop-date">{stop.date}</span>
          <span className="stop-chapter">{stop.chapter}</span>
        </div>
        <div className="route-stop-main">
          <div>
            <h3 className="stop-title">{stop.title}</h3>
            <p className="stop-note">{stop.note}</p>
          </div>
          {linkedLoc && (
            <button
              type="button"
              className="btn-secondary route-inspect-btn"
              onClick={() => onInspectLocation(linkedLoc.id)}
            >
              Inspect {linkedLoc.name}
            </button>
          )}
        </div>
      </div>

      <div className="route-transport">
        <div className="transport-buttons">
          <button
            type="button"
            className="transport-btn"
            disabled={currentStep <= 0}
            onClick={() => onStepTo(Math.max(0, currentStep - 1))}
            aria-label="Previous stop"
          >
            ‹ Prev
          </button>
          <button
            type="button"
            className="btn-primary transport-play"
            onClick={onTogglePlay}
          >
            {isPlaying ? "Pause" : currentStep >= maxStep ? "Replay" : "Play"}
          </button>
          <button
            type="button"
            className="transport-btn"
            disabled={currentStep >= maxStep}
            onClick={() => onStepTo(Math.min(maxStep, currentStep + 1))}
            aria-label="Next stop"
          >
            Next ›
          </button>
        </div>

        <div className="stop-beads" role="group" aria-label="Journey waypoints">
          {route.stops.map((s, idx) => (
            <button
              key={`${s.title}-${idx}`}
              type="button"
              className={`stop-bead ${idx === currentStep ? "is-current" : ""} ${idx < currentStep ? "is-visited" : ""}`}
              onClick={() => onStepTo(idx)}
              title={`${idx + 1}. ${s.title}`}
              aria-label={`Jump to stop ${idx + 1}: ${s.title}`}
            >
              <span>{idx + 1}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
