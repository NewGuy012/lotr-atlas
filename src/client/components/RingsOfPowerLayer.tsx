import { EREGION_FORGE_COORDS, REALM_WARD_FIELDS, RINGS_OF_POWER } from "../data/mapWonders.ts";
import type { RingOfPowerNode } from "../data/types.ts";

interface RingsOfPowerLayerProps {
  pinScale: number;
  selectedRingId: string | null;
  onSelectRing?: (ring: RingOfPowerNode) => void;
}

export function RingsOfPowerLayer({
  pinScale,
  selectedRingId,
  onSelectRing,
}: RingsOfPowerLayerProps) {
  return (
    <g className="rings-wards-layer">
      <defs>
        <radialGradient id="ward-elven-dome" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#bce7ff" stopOpacity="0.4" />
          <stop offset="62%" stopColor="#6eb4e8" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#3568a8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ward-shadow-dome" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#d93e24" stopOpacity="0.34" />
          <stop offset="62%" stopColor="#7a160c" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#260402" stopOpacity="0" />
        </radialGradient>
      </defs>

      {REALM_WARD_FIELDS.map((field) => {
        const isElven = field.side === "elven";
        return (
          <g key={field.id} pointerEvents="none">
            <circle
              cx={field.coords.x}
              cy={field.coords.y}
              r={field.radius}
              fill={isElven ? "url(#ward-elven-dome)" : "url(#ward-shadow-dome)"}
              stroke={isElven ? "#96d4ff" : "#e35c3b"}
              strokeOpacity={isElven ? 0.72 : 0.62}
              strokeWidth={1.3 * pinScale}
              strokeDasharray={isElven ? `${5 * pinScale} ${3.5 * pinScale}` : `${3 * pinScale} ${4 * pinScale}`}
              className="ward-sanctuary-ring"
            />
          </g>
        );
      })}

      {/* Curved forging strands radiating from Eregion (Ost-in-Edhil) */}
      {RINGS_OF_POWER.map((ring) => {
        const dx = ring.coords.x - EREGION_FORGE_COORDS.x;
        const dy = ring.coords.y - EREGION_FORGE_COORDS.y;
        const dist = Math.hypot(dx, dy) || 1;
        const bend = Math.min(46, dist * 0.16);
        const cx = (EREGION_FORGE_COORDS.x + ring.coords.x) / 2 - (dy / dist) * bend;
        const cy = (EREGION_FORGE_COORDS.y + ring.coords.y) / 2 + (dx / dist) * bend;
        const d = `M ${EREGION_FORGE_COORDS.x} ${EREGION_FORGE_COORDS.y} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ring.coords.x} ${ring.coords.y}`;
        const stroke =
          ring.kind === "three"
            ? "#9fd4ff"
            : ring.kind === "seven"
              ? "#e09f4c"
              : ring.kind === "nine"
                ? "#d45348"
                : "#ffd35c";

        return (
          <path
            key={`forge-${ring.id}`}
            d={d}
            fill="none"
            stroke={stroke}
            strokeOpacity="0.62"
            strokeWidth={1.6 * pinScale}
            strokeDasharray={`${5 * pinScale} ${4 * pinScale}`}
            className="palantir-ley-line"
            pointerEvents="none"
          />
        );
      })}

      {/* Eregion origin anvil */}
      <g
        transform={`translate(${EREGION_FORGE_COORDS.x} ${EREGION_FORGE_COORDS.y}) scale(${pinScale})`}
        pointerEvents="none"
      >
        <circle r="11" fill="#2a1d12" fillOpacity="0.82" stroke="#f0c365" strokeWidth="1.4" />
        <text y="3" textAnchor="middle" className="ward-forge-glyph">
          ⚒
        </text>
        <text y="-13" textAnchor="middle" className="ward-pin-label">
          Eregion Forges
        </text>
      </g>

      {RINGS_OF_POWER.map((ring) => {
        const selected = selectedRingId === ring.id;
        const fill =
          ring.kind === "three"
            ? "#1e4268"
            : ring.kind === "seven"
              ? "#5e3814"
              : ring.kind === "nine"
                ? "#521412"
                : "#4a3208";
        const rim =
          ring.kind === "three"
            ? "#b4e0ff"
            : ring.kind === "seven"
              ? "#f5be6b"
              : ring.kind === "nine"
                ? "#ff7a61"
                : "#ffe778";

        return (
          <g
            key={ring.id}
            transform={`translate(${ring.coords.x} ${ring.coords.y}) scale(${pinScale})`}
            className={`ward-ring-pin ${selected ? "is-selected" : ""}`}
            role="button"
            tabIndex={0}
            aria-label={`${ring.name} (${ring.bearer})`}
            onClick={(e) => {
              e.stopPropagation();
              onSelectRing?.(ring);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectRing?.(ring);
              }
            }}
          >
            {selected && <circle r="15" fill="none" stroke={rim} strokeWidth="1.8" className="pin-pulse-ring" />}
            <circle r="9.5" fill={fill} stroke={rim} strokeWidth={selected ? 2.1 : 1.5} />
            <circle r="4.5" fill="none" stroke={rim} strokeWidth="1.9" />
            <text y="-12.5" textAnchor="middle" className="ward-pin-label">
              {ring.name}
            </text>
          </g>
        );
      })}
    </g>
  );
}
