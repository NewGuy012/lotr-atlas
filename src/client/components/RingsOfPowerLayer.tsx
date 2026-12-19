import {
  EREGION_FORGE_COORDS,
  REALM_WARD_FIELDS,
  RINGS_OF_POWER,
} from "../data/mapWonders.ts";
import type { RingOfPowerNode } from "../data/types.ts";
import { buildCurvedArcPath } from "../lib/camera.ts";
import type { LabelOffset } from "../lib/mapLabels.ts";
import { createSvgTriggerProps } from "../lib/svgTrigger.ts";

export const RING_STYLE_BY_KIND: Record<
  RingOfPowerNode["kind"],
  { strand: string; fill: string; rim: string }
> = {
  three: { strand: "#9fd4ff", fill: "#1e4268", rim: "#b4e0ff" },
  seven: { strand: "#e09f4c", fill: "#5e3814", rim: "#f5be6b" },
  nine: { strand: "#d45348", fill: "#521412", rim: "#ff7a61" },
  one: { strand: "#ffd35c", fill: "#4a3208", rim: "#ffe778" },
};

const FORGE_STRANDS = RINGS_OF_POWER.map((ring) => ({
  id: ring.id,
  path: buildCurvedArcPath(EREGION_FORGE_COORDS, ring.coords, 0.16, 46),
  stroke: RING_STYLE_BY_KIND[ring.kind].strand,
}));

interface RingsOfPowerLayerProps {
  pinScale: number;
  selectedRingId: string | null;
  forgeLabel?: LabelOffset | null;
  ringLabels?: ReadonlyMap<string, LabelOffset>;
  suppressTriggers?: boolean;
  shouldIgnoreClick?: () => boolean;
  onSelectRing?: (ring: RingOfPowerNode) => void;
}

export function RingsOfPowerLayer({
  pinScale,
  selectedRingId,
  forgeLabel,
  ringLabels,
  suppressTriggers = false,
  shouldIgnoreClick,
  onSelectRing,
}: RingsOfPowerLayerProps) {
  const triggerProps = createSvgTriggerProps(
    shouldIgnoreClick,
    suppressTriggers,
  );

  return (
    <g
      className="rings-wards-layer"
      pointerEvents={suppressTriggers ? "none" : undefined}
    >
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
              fill={
                isElven ? "url(#ward-elven-dome)" : "url(#ward-shadow-dome)"
              }
              stroke={isElven ? "#96d4ff" : "#e35c3b"}
              strokeOpacity={isElven ? 0.72 : 0.62}
              strokeWidth={1.3 * pinScale}
              strokeDasharray={
                isElven
                  ? `${5 * pinScale} ${3.5 * pinScale}`
                  : `${3 * pinScale} ${4 * pinScale}`
              }
            />
          </g>
        );
      })}

      {FORGE_STRANDS.map((strand) => (
        <path
          key={`forge-${strand.id}`}
          d={strand.path}
          fill="none"
          stroke={strand.stroke}
          strokeOpacity="0.62"
          strokeWidth={1.6 * pinScale}
          strokeDasharray={`${5 * pinScale} ${4 * pinScale}`}
          className="palantir-ley-line"
          pointerEvents="none"
        />
      ))}

      <g
        transform={`translate(${EREGION_FORGE_COORDS.x} ${EREGION_FORGE_COORDS.y}) scale(${pinScale})`}
        pointerEvents="none"
      >
        <circle
          r="11"
          fill="#2a1d12"
          fillOpacity="0.82"
          stroke="#f0c365"
          strokeWidth="1.4"
        />
        <text y="3" textAnchor="middle" className="ward-forge-glyph">
          ⚒
        </text>
        {forgeLabel && (
          <text
            x={forgeLabel.x}
            y={forgeLabel.y}
            textAnchor={forgeLabel.anchor}
            className="ward-pin-label"
          >
            Eregion Forges
          </text>
        )}
      </g>

      {RINGS_OF_POWER.map((ring) => {
        const selected = selectedRingId === ring.id;
        const { fill, rim } = RING_STYLE_BY_KIND[ring.kind];
        const ringLabel = ringLabels?.get(ring.id);

        return (
          <g
            key={ring.id}
            transform={`translate(${ring.coords.x} ${ring.coords.y}) scale(${pinScale})`}
            className={`ward-ring-pin ${selected ? "is-selected" : ""}`}
            {...triggerProps(`${ring.name} (${ring.bearer})`, () =>
              onSelectRing?.(ring),
            )}
          >
            <circle
              r="9.5"
              fill={fill}
              stroke={rim}
              strokeWidth={selected ? 2.1 : 1.5}
            />
            <circle r="4.5" fill="none" stroke={rim} strokeWidth="1.9" />
            {ringLabel && (
              <text
                x={ringLabel.x}
                y={ringLabel.y}
                textAnchor={ringLabel.anchor}
                className="ward-pin-label"
              >
                {ring.name}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}
