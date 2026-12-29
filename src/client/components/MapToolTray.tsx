import { HISTORIC_EAGLE_ARCS } from "../data/mapWonders.ts";
import type { DwarvenDelving, Point, RingOfPowerNode } from "../data/types.ts";
import {
  type DividerMeasurement,
  type DividerWaypoint,
  measureDividerPath,
} from "../lib/dividers.ts";
import type { EagleFlightArcSpec } from "../lib/eagleRelay.ts";
import type { SeatTrayState } from "../lib/seatOfSeeing.ts";
import {
  BrassDividersIcon,
  DwarfDelvingIcon,
  EagleWingIcon,
  RingWardsIcon,
  SeatOfSeeingIcon,
} from "./Heraldry.tsx";

interface MapToolTrayProps {
  dividersActive: boolean;
  dividerWaypoints: readonly DividerWaypoint[];
  dividerMeasurement?: DividerMeasurement | null;
  onUndoDivider: () => void;
  onClearDividers: () => void;
  onCloseDividers: () => void;
  seatState?: SeatTrayState | null;
  onCloseSeatOfSeeing: () => void;
  showEagles: boolean;
  eagleCustomMode: boolean;
  customEagleOrigin: Point | null;
  onToggleEagleCustomMode: () => void;
  onLaunchEagleArc: (arc: EagleFlightArcSpec) => void;
  onCloseEagles: () => void;
  selectedDelving: DwarvenDelving | null;
  onCloseDelving: () => void;
  selectedRing: RingOfPowerNode | null;
  onCloseRing: () => void;
}

export function MapToolTray({
  dividersActive,
  dividerWaypoints,
  dividerMeasurement: providedDividerMeasurement,
  onUndoDivider,
  onClearDividers,
  onCloseDividers,
  seatState = null,
  onCloseSeatOfSeeing,
  showEagles,
  eagleCustomMode,
  customEagleOrigin,
  onToggleEagleCustomMode,
  onLaunchEagleArc,
  onCloseEagles,
  selectedDelving,
  onCloseDelving,
  selectedRing,
  onCloseRing,
}: MapToolTrayProps) {
  const showAnything =
    dividersActive ||
    Boolean(seatState) ||
    showEagles ||
    Boolean(selectedDelving) ||
    Boolean(selectedRing);
  if (!showAnything) return null;

  const measurement = dividersActive
    ? (providedDividerMeasurement ?? measureDividerPath(dividerWaypoints))
    : null;

  return (
    <div
      className="map-tool-tray"
      role="region"
      aria-label="Active cartographic tool details"
    >
      {dividersActive && measurement && (
        <section
          className="tool-tray-card is-dividers"
          role="status"
          aria-live="polite"
        >
          <div className="tool-tray-head">
            <span className="tool-tray-title">
              <BrassDividersIcon size={14} />
              <span>
                Brass Dividers · {dividerWaypoints.length}{" "}
                {dividerWaypoints.length === 1 ? "Point" : "Points"}
              </span>
            </span>
            <div className="tool-tray-actions">
              {dividerWaypoints.length > 0 && (
                <>
                  <button
                    type="button"
                    className="tool-tray-btn"
                    onClick={onUndoDivider}
                  >
                    Undo
                  </button>
                  <button
                    type="button"
                    className="tool-tray-btn"
                    onClick={onClearDividers}
                  >
                    Clear
                  </button>
                </>
              )}
              <button
                type="button"
                className="tool-tray-btn is-primary"
                onClick={onCloseDividers}
              >
                Done
              </button>
            </div>
          </div>

          {dividerWaypoints.length < 2 ? (
            <p className="tool-tray-note">{measurement.advisoryNote}</p>
          ) : (
            <>
              <div className="tool-tray-stats">
                <span>
                  <strong>{Math.round(measurement.totalMiles)}</strong> mi
                </span>
                <span>
                  <strong>{Math.round(measurement.totalLeagues)}</strong>{" "}
                  leagues
                </span>
                <span>
                  Hobbit: <strong>{measurement.hobbitDays.toFixed(1)}d</strong>{" "}
                  ({measurement.secondBreakfasts} breakfasts)
                </span>
                <span>
                  Shadowfax:{" "}
                  <strong>{measurement.shadowfaxDays.toFixed(1)}d</strong>
                </span>
                <span>
                  Eagle: <strong>{measurement.eagleHours.toFixed(1)}h</strong>
                </span>
              </div>
              <p className="tool-tray-note">
                <strong>{measurement.advisoryTitle}:</strong>{" "}
                {measurement.advisoryNote}
              </p>
            </>
          )}
        </section>
      )}

      {seatState && (
        <section
          className={`tool-tray-card ${seatState.isLookingAtBaradDur ? "is-peril" : ""}`}
          role="status"
          aria-live="polite"
        >
          <div className="tool-tray-head">
            <span className="tool-tray-title">
              <SeatOfSeeingIcon size={14} />
              <span>
                Seat of Seeing · {seatState.sector.compass} (
                {seatState.sector.title})
              </span>
            </span>
            <button
              type="button"
              className="tool-tray-btn"
              aria-label="Hide Seat of Seeing"
              onClick={onCloseSeatOfSeeing}
            >
              Hide
            </button>
          </div>
          <p className="tool-tray-note">
            {seatState.isLookingAtBaradDur
              ? "The Eye of Barad-dûr leaps across Mordor onto Amon Hen—Fool! Take it off!"
              : seatState.sector.vision}
          </p>
        </section>
      )}

      {showEagles && (
        <section className="tool-tray-card">
          <div className="tool-tray-head">
            <span className="tool-tray-title">
              <EagleWingIcon size={14} />
              <span>Windlord Dispatch · Great Eagles</span>
            </span>
            <div className="tool-tray-actions">
              <button
                type="button"
                className={`tool-tray-btn ${eagleCustomMode ? "is-primary" : ""}`}
                aria-pressed={eagleCustomMode}
                onClick={onToggleEagleCustomMode}
              >
                {eagleCustomMode
                  ? customEagleOrigin
                    ? "Click Destination…"
                    : "Click Origin…"
                  : "Custom A → B"}
              </button>
              <button
                type="button"
                className="tool-tray-btn"
                aria-label="Hide Great Eagles"
                onClick={onCloseEagles}
              >
                Hide
              </button>
            </div>
          </div>
          <div className="tool-tray-chips">
            {HISTORIC_EAGLE_ARCS.map((arc) => (
              <button
                key={arc.id}
                type="button"
                className="tool-tray-chip"
                title={arc.subtitle}
                onClick={() => onLaunchEagleArc(arc)}
              >
                {arc.label}
              </button>
            ))}
          </div>
        </section>
      )}

      {selectedDelving && (
        <section className="tool-tray-card">
          <div className="tool-tray-head">
            <span className="tool-tray-title">
              <DwarfDelvingIcon size={14} />
              <span>
                {selectedDelving.name} · {selectedDelving.kindred}
              </span>
            </span>
            <button
              type="button"
              className="tool-tray-btn"
              aria-label={`Dismiss ${selectedDelving.name}`}
              onClick={onCloseDelving}
            >
              Dismiss
            </button>
          </div>
          <p className="tool-tray-note">
            <strong>{selectedDelving.status}:</strong>{" "}
            {selectedDelving.treasure}
          </p>
        </section>
      )}

      {selectedRing && (
        <section className="tool-tray-card">
          <div className="tool-tray-head">
            <span className="tool-tray-title">
              <RingWardsIcon size={14} />
              <span>
                {selectedRing.name} · {selectedRing.bearer}
              </span>
            </span>
            <button
              type="button"
              className="tool-tray-btn"
              aria-label={`Dismiss ${selectedRing.name}`}
              onClick={onCloseRing}
            >
              Dismiss
            </button>
          </div>
          <p className="tool-tray-note">{selectedRing.fate}</p>
        </section>
      )}
    </div>
  );
}
