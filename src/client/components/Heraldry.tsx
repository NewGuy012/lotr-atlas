import type { ReactNode } from "react";
import type {
  Faction,
  LocationKind,
  RedBookStampId,
  RiddlePuzzleId,
  TimelineMarkerKind,
} from "../data/types.ts";
import { createSvgTriggerProps } from "../lib/svgTrigger.ts";

const staticSvgTrigger = createSvgTriggerProps();

export function FactionCrest({
  faction,
  size = 20,
}: {
  faction: Faction;
  size?: number;
}) {
  return (
    <Icon size={size} viewBox="0 0 24 24">
      {faction === "gondor" && (
        <>
          <path
            d="M12 20V8M12 13c-3 0-5-2-5-4M12 13c3 0 5-2 5-4M12 10c-2-1-3-3-3-4M12 10c2-1 3-3 3-4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="12" cy="4" r="1.2" fill="currentColor" />
          <circle cx="7.5" cy="5.5" r="0.9" fill="currentColor" />
          <circle cx="16.5" cy="5.5" r="0.9" fill="currentColor" />
        </>
      )}
      {faction === "rohan" && (
        <path
          d="M5 17c2-4 5-7 8-8l2-3 2 2-1 3c2 1 3 3 2 6h-2l-1-3-3 1-2 2H5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}
      {faction === "elves" && (
        <>
          <path
            d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
        </>
      )}
      {faction === "dwarves" && (
        <>
          <path
            d="M5 11l3-5 4 3 4-3 3 5v6H5v-6Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M8 14h8"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      )}
      {faction === "shire" && (
        <>
          <circle
            cx="12"
            cy="12"
            r="7.5"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" />
          <path
            d="M12 4.5v2M12 17.5v2"
            stroke="currentColor"
            strokeWidth="1.2"
          />
        </>
      )}
      {faction === "free-peoples" && (
        <>
          <circle
            cx="12"
            cy="12"
            r="6.5"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M12 3v3M12 18v3M3 12h3M18 12h3"
            stroke="currentColor"
            strokeWidth="1.3"
          />
        </>
      )}
      {faction === "shadow" && (
        <>
          <path
            d="M3 12s3.8-5.5 9-5.5S21 12 21 12s-3.8 5.5-9 5.5S3 12 3 12Z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <ellipse cx="12" cy="12" rx="1.6" ry="4" fill="currentColor" />
        </>
      )}
    </Icon>
  );
}

export function LocationGlyph({ kind }: { kind: LocationKind }) {
  switch (kind) {
    case "capital":
      return (
        <path
          d="M-4 4V-1l2-2V-5l2-2 2 2v2l2 2v5h-8Z"
          fill="currentColor"
          stroke="var(--ink-dark, #24180f)"
          strokeWidth="0.9"
        />
      );
    case "fortress":
      return (
        <path
          d="M-4.5 4V-3h2v1.6h1.5V-3h2v1.6h1.5V-3h2V4h-9Z"
          fill="currentColor"
          stroke="var(--ink-dark, #24180f)"
          strokeWidth="0.9"
        />
      );
    case "haven":
      return (
        <path
          d="M0 -5.5L2 -1.2 6 0 2 1.2 0 5.5-2 1.2-6 0-2-1.2Z"
          fill="currentColor"
          stroke="var(--ink-dark, #24180f)"
          strokeWidth="0.8"
        />
      );
    case "ruin":
      return (
        <path
          d="M-4 4V-2l2.5-1.5V1l2.5-3.5L4 0v4h-8Z"
          fill="currentColor"
          stroke="var(--ink-dark, #24180f)"
          strokeWidth="0.9"
        />
      );
    case "landmark":
      return (
        <path
          d="M0 -5.5L5.2 4H-5.2L0 -5.5Z"
          fill="currentColor"
          stroke="var(--ink-dark, #24180f)"
          strokeWidth="0.9"
        />
      );
    case "settlement":
    default:
      return (
        <circle
          cx="0"
          cy="0"
          r="3.8"
          fill="currentColor"
          stroke="var(--ink-dark, #24180f)"
          strokeWidth="1"
        />
      );
  }
}

function Icon({
  size,
  viewBox = "0 0 20 20",
  className,
  children,
}: {
  size: number;
  viewBox?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export function BattleSwordsIcon({ size = 16 }: { size?: number }) {
  return (
    <Icon size={size}>
      <path
        d="M4 16L15 5M12.5 4.5l3 0v3M16 16L5 5M7.5 4.5h-3v3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
}

export function TerrainContourIcon({ size = 16 }: { size?: number }) {
  return (
    <Icon size={size}>
      <path
        d="M2.5 15.5L7.5 7l3.2 4.6L13.5 8l4 7.5H2.5Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M5.5 12.5c2.2-1.2 4-.2 6-.6 1.5-.3 2.7.2 3.8.8"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeOpacity="0.8"
        strokeLinecap="round"
      />
    </Icon>
  );
}

export function QuestScrollIcon({ size = 16 }: { size?: number }) {
  return (
    <Icon size={size}>
      <path
        d="M5 4.5h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6.5A2.5 2.5 0 0 1 4 15V6.5a2 2 0 0 1 1-2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M7.5 8.5h5M7.5 11.5h5M7.5 14.5h3"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </Icon>
  );
}

export function TimelineClockIcon({ size = 16 }: { size?: number }) {
  return (
    <Icon size={size}>
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M10 6v4.2l2.8 1.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </Icon>
  );
}

export function MoonCrescentIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <path
        d="M13.8 14.8A6.5 6.5 0 0 1 8.5 3.6a6.8 6.8 0 1 0 7.9 9.8 6.4 6.4 0 0 1-2.6 1.4Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="14.5" cy="5.5" r="1" fill="currentColor" />
    </Icon>
  );
}

export function OneRingIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <circle cx="10" cy="10" r="6" stroke="currentColor" strokeWidth="2.1" />
      <circle
        cx="10"
        cy="10"
        r="3.6"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeDasharray="2 1.8"
      />
    </Icon>
  );
}

export function BeaconFlameIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <path
        d="M10 3.2c1.8 2.4 3.8 4.4 3.8 7.3a3.8 3.8 0 1 1-7.6 0c0-1.9 1-3.3 2-4.6.4 1.3 1.2 1.9 1.8 2.1-.5-1.5-.3-3.2 0-4.8Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 16.5h7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </Icon>
  );
}

export function DurinRuneIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <path
        d="M5 16V9a5 5 0 0 1 10 0v7M3.5 16h13"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M10 6.2l1 2.2 2.2.8-2.2.8-1 2.2-1-2.2-2.2-.8 2.2-.8 1-2.2Z"
        fill="currentColor"
      />
    </Icon>
  );
}

export function TacticsArrowIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <path
        d="M3.5 15.5C6.5 9.5 10.5 6.5 16 5.5M12.5 3.5L16.5 5.5L14 9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="4.5" cy="15" r="1.7" fill="currentColor" />
    </Icon>
  );
}

export function PalantirOrbIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <circle cx="10" cy="9" r="5.8" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M6.8 8.2C7.8 6.5 11.4 6.4 13 8.5M7.5 11.2C9.2 12.2 11.5 12 12.8 10.6"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M5.5 16.6h9M7.2 14.8l1.2 1.8M12.8 14.8l-1.2 1.8"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </Icon>
  );
}

export function AtlasToolsIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <circle
        cx="10"
        cy="10"
        r="6.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeOpacity="0.85"
      />
      <path
        d="M10 2.5L11.5 8.5L17.5 10L11.5 11.5L10 17.5L8.5 11.5L2.5 10L8.5 8.5L10 2.5Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="10" r="1.4" fill="currentColor" />
    </Icon>
  );
}

export function BrassDividersIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <circle
        cx="10"
        cy="4.4"
        r="1.8"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M10 6.2L5.2 16.8M10 6.2L14.8 16.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M7.2 12.2a4.6 4.6 0 0 0 5.6 0"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </Icon>
  );
}

export function PhialStarIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <path
        d="M8.5 3.6h3v2.1l3.2 4.1a4.7 4.7 0 0 1-9.4 0l3.2-4.1V3.6Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M10 8.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8.8-1.9Z"
        fill="currentColor"
      />
    </Icon>
  );
}

export function RingWardsIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <circle
        cx="10"
        cy="7.2"
        r="3.4"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <circle
        cx="7.2"
        cy="12.2"
        r="3.4"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <circle
        cx="12.8"
        cy="12.2"
        r="3.4"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </Icon>
  );
}

export function SeatOfSeeingIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <circle
        cx="10"
        cy="10"
        r="6.4"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeDasharray="2.5 2"
      />
      <path
        d="M10 10L15.4 5.2M10 10L16 12.2"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <circle cx="10" cy="10" r="2.1" fill="currentColor" />
    </Icon>
  );
}

export function OathbreakersIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <path
        d="M10 3.2l2 3.1 2-.9-.9 3.6H6.9l-.9-3.6 2 .9 2-3.1Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M5.5 16.5c1.3-2.5 3.1-3.8 4.5-3.8s3.2 1.3 4.5 3.8M10 9v3.7"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </Icon>
  );
}

export function WarHornIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <path
        d="M4.2 13.8c2.4 0 5.4-1.3 7.8-4.1l3.6-4.2 1.4 3.4c-3.1 3.7-7 6.8-12.1 6.8l-.7-1.9Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M15.4 12.2a3.5 3.5 0 0 1-1.5 2.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </Icon>
  );
}

export function DwarfDelvingIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <path
        d="M4.5 16V8.5L10 4l5.5 4.5V16H4.5Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M7.8 16v-4.2L10 10l2.2 1.8V16"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
    </Icon>
  );
}

export function EagleWingIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <path
        d="M3 12.4c2.4-3.8 5.2-4.6 7-1.6 1.8-3 4.6-2.2 7 1.6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.4 6.6c1.5-1.6 2.8-1.8 3.6-.5.8-1.3 2.1-1.1 3.6.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </Icon>
  );
}

export function ArgonathMapGlyph({ x, y }: { x: number; y: number }) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      pointerEvents="none"
      className="argonath-map-glyph"
    >
      <path
        d="M -6.5 4 L -6.5 -6 L -4.2 -8 L -2 -6 L -2 4 Z M 2 4 L 2 -6 L 4.2 -8 L 6.5 -6 L 6.5 4 Z"
        fill="#b89b6d"
        fillOpacity="0.72"
        stroke="#432b18"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <path
        d="M -3.5 -5 L -1 -7.2 M 3.5 -5 L 1 -7.2"
        stroke="#432b18"
        strokeWidth="0.75"
        strokeLinecap="round"
      />
    </g>
  );
}

export function ChevronDownIcon({
  size = 12,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <Icon size={size} viewBox="0 0 16 16" className={className}>
      <path
        d="M4 6l4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
}

export function CloseIcon({ size = 12 }: { size?: number }) {
  return (
    <Icon size={size} viewBox="0 0 16 16">
      <path
        d="M4 4l8 8M12 4l-8 8"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </Icon>
  );
}

export function SettingsGearIcon({
  size = 16,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <Icon size={size} className={className}>
      <circle cx="10" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="10" cy="10" r="5" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M10 2.3V4.3M10 15.7V17.7M2.3 10H4.3M15.7 10H17.7M4.55 4.55L5.97 5.97M14.03 14.03L15.45 15.45M15.45 4.55L14.03 5.97M5.97 14.03L4.55 15.45"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </Icon>
  );
}

export function CompendiumBookIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <path
        d="M10 5.4C8.2 4.3 5.6 4 3 4.6v10.6c2.6-.6 5.2-.3 7 .8 1.8-1.1 4.4-1.4 7-.8V4.6c-2.6-.6-5.2-.3-7 .8Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M10 5.4V16"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </Icon>
  );
}

export function ModesIcon({ size = 14 }: { size?: number }) {
  return (
    <Icon size={size}>
      <rect
        x="3.2"
        y="3.2"
        width="5.4"
        height="5.4"
        rx="1.2"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <rect
        x="11.4"
        y="3.2"
        width="5.4"
        height="5.4"
        rx="1.2"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <rect
        x="3.2"
        y="11.4"
        width="5.4"
        height="5.4"
        rx="1.2"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <rect
        x="11.4"
        y="11.4"
        width="5.4"
        height="5.4"
        rx="1.2"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </Icon>
  );
}

export function AgesHourglassIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <path
        d="M5.5 3.5h9M5.5 16.5h9M6.5 3.5c0 3.2 3.5 4.7 3.5 6.5s-3.5 3.3-3.5 6.5M13.5 3.5c0 3.2-3.5 4.7-3.5 6.5s3.5 3.3 3.5 6.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
}

export function NumenorStarIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <polygon
        points="10,2.2 12,7.3 17.5,7.6 13.1,11.1 14.6,16.5 10,13.4 5.4,16.5 6.9,11.1 2.5,7.6 8,7.3"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="10" r="1.4" fill="currentColor" />
    </Icon>
  );
}

export function AtmosphereIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <path
        d="M5.5 13.5h8.2a2.8 2.8 0 0 0 .3-5.6A4.2 4.2 0 0 0 6 7.4a3 3 0 0 0-.5 6.1Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M7 16.2l-.7 1.4M10 16.2l-.7 1.4M13 16.2l-.7 1.4"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </Icon>
  );
}

export function RedBookSealIcon({ size = 15 }: { size?: number }) {
  return (
    <Icon size={size}>
      <path
        d="M5 3.6h9.6a1.4 1.4 0 0 1 1.4 1.4v10a1.4 1.4 0 0 1-1.4 1.4H5a1.5 1.5 0 0 1-1.5-1.5V5.1A1.5 1.5 0 0 1 5 3.6Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M6.8 3.6v12.8" stroke="currentColor" strokeWidth="1.2" />
      <circle
        cx="11.4"
        cy="10"
        r="2.2"
        fill="currentColor"
        fillOpacity="0.24"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </Icon>
  );
}

export function StorybookIcon({ size = 16 }: { size?: number }) {
  return (
    <Icon size={size}>
      <path
        d="M10 7.2c-1.8-1-4.3-1.3-6.6-.6v9.2c2.3-.7 4.8-.4 6.6.7 1.8-1.1 4.3-1.4 6.6-.7V6.6c-2.3-.7-4.8-.4-6.6.6Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M10 7.2v9.3"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M5.2 9.4h2.6M5.2 11.9h2.2M12.2 9.4h2.6"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M10 2.1l.65 1.45 1.45.65-1.45.65L10 6.3l-.65-1.45-1.45-.65 1.45-.65L10 2.1Z"
        fill="currentColor"
      />
    </Icon>
  );
}

export function StampSigilIcon({
  stampId,
  size = 18,
}: {
  stampId: RedBookStampId;
  size?: number;
}) {
  switch (stampId) {
    case "last-alliance":
    case "fourth-age-dawn":
      return <AgesHourglassIcon size={size} />;
    case "third-age-wayfarer":
      return <CompendiumBookIcon size={size} />;
    case "free-captain":
    case "war-master":
      return <BattleSwordsIcon size={size} />;
    case "shadow-commander":
      return <FactionCrest faction="shadow" size={size} />;
    case "fate-chronicler":
      return <QuestScrollIcon size={size} />;
    case "riddle-master":
      return <DurinRuneIcon size={size} />;
    case "palantir-seer":
      return <PalantirOrbIcon size={size} />;
    case "beacons-lit":
      return <BeaconFlameIcon size={size} />;
    case "sky-watcher":
      return <AtmosphereIcon size={size} />;
    case "wonder-seeker":
      return <AtlasToolsIcon size={size} />;
  }
}

export function RestartIcon({ size = 14 }: { size?: number }) {
  return (
    <Icon size={size}>
      <path
        d="M15 12a5.4 5.4 0 1 1-5-7.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M9.5 2.7l2.3 1.9-2.3 1.9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
}

export function MaximizeIcon({
  size = 14,
  maximized = false,
}: {
  size?: number;
  maximized?: boolean;
}) {
  return (
    <Icon size={size}>
      {maximized ? (
        <path
          d="M15.6 8H12V4.4M12 8l4.2-4.2M4.4 12H8v3.6M8 12l-4.2 4.2"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M12.4 3.8h3.8v3.8M16.2 3.8l-4.6 4.6M7.6 16.2H3.8v-3.8M3.8 16.2l4.6-4.6"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </Icon>
  );
}

export function CompassRose({
  x,
  y,
  spinning = false,
  onActivate,
}: {
  x: number;
  y: number;
  spinning?: boolean;
  onActivate?: () => void;
}) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      className={`compass-rose ${onActivate ? "is-interactive" : ""} ${spinning ? "is-spinning" : ""}`}
      pointerEvents={onActivate ? undefined : "none"}
      {...(onActivate
        ? staticSvgTrigger(
            "Spin Compass Rose for an Unexpected Journey",
            onActivate,
          )
        : {})}
    >
      <circle r="58" fill="transparent" />
      <circle
        r="54"
        fill="none"
        stroke="#5b3f28"
        strokeWidth="1.15"
        strokeOpacity="0.58"
      />
      <circle
        r="50"
        fill="none"
        stroke="#5b3f28"
        strokeWidth="1.8"
        strokeDasharray="1 5.5"
        strokeOpacity="0.45"
      />
      <circle
        r="44"
        fill="none"
        stroke="#5b3f28"
        strokeWidth="0.7"
        strokeDasharray="2 3"
        strokeOpacity="0.5"
      />
      <circle
        r="20"
        fill="none"
        stroke="#8b6914"
        strokeWidth="0.7"
        strokeOpacity="0.48"
      />
      <g className="compass-needle">
        <path
          d="M0 -46 L7 -9 L46 0 L7 9 L0 46 L-7 9 L-46 0 L-7 -9 Z"
          fill="#d7bc8a"
          fillOpacity="0.55"
          stroke="#4a3220"
          strokeWidth="1"
        />
        <path
          d="M0 -46 L7 -9 L0 0 Z M46 0 L9 7 L0 0 Z M0 46 L-7 9 L0 0 Z M-46 0 L-9 -7 L0 0 Z"
          fill="#5b3f28"
          fillOpacity="0.72"
        />
        <path
          d="M24 -24 L5 -2 L0 0 L2 -5 Z M24 24 L2 5 L0 0 L5 2 Z M-24 24 L-5 2 L0 0 L-2 5 Z M-24 -24 L-2 -5 L0 0 L-5 -2 Z"
          fill="#8b6914"
          fillOpacity="0.75"
        />
        <circle r="4" fill="#8b261d" stroke="#4a3220" strokeWidth="1" />
      </g>
      <text y="-58" textAnchor="middle" className="compass-cardinal">
        N
      </text>
      <text y="68" textAnchor="middle" className="compass-cardinal">
        S
      </text>
      <text x="64" y="4" textAnchor="middle" className="compass-cardinal">
        E
      </text>
      <text x="-64" y="4" textAnchor="middle" className="compass-cardinal">
        W
      </text>
    </g>
  );
}

export const TIMELINE_MARKER_META: Record<
  TimelineMarkerKind,
  { label: string; color: string }
> = {
  elves: { label: "Elves", color: "#1a6d70" },
  men: { label: "Men", color: "#275282" },
  dwarves: { label: "Dwarves", color: "#8b531f" },
  hobbits: { label: "Hobbits", color: "#587236" },
  wizard: { label: "Wizard", color: "#b68627" },
  shadow: { label: "Shadow", color: "#8f241d" },
};

/** Shared SVG marker silhouette & crest glyph for map tokens, party cards, and legends. */
export function TimelineMarkerBadge({
  kind,
  fill,
  badge,
}: {
  kind: TimelineMarkerKind;
  fill: string;
  badge?: string;
}) {
  switch (kind) {
    case "elves":
      return (
        <g>
          <path
            d="M 0 -11.5 L 10.5 0 L 0 11.5 L -10.5 0 Z"
            fill={fill}
            stroke="#eef9f6"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M 0 -6 L 1.7 -1.7 L 6 0 L 1.7 1.7 L 0 6 L -1.7 1.7 L -6 0 L -1.7 -1.7 Z"
            fill="#fff9ea"
          />
        </g>
      );
    case "men":
      return (
        <g>
          <path
            d="M -8.8 -9.4 H 8.8 V 0.2 C 8.8 6.4 0 11.4 0 11.4 C 0 11.4 -8.8 6.4 -8.8 0.2 Z"
            fill={fill}
            stroke="#fbf2dd"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M -4.8 2.8 L -5.4 -2.4 L -2.1 0.2 L 0 -4.1 L 2.1 0.2 L 5.4 -2.4 L 4.8 2.8 Z"
            fill="#fff8e7"
          />
          <path
            d="M -4.6 4.8 H 4.6"
            stroke="#fff8e7"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>
      );
    case "dwarves":
      return (
        <g>
          <path
            d="M -5 -9.5 H 5 L 9.5 -5 V 5 L 5 9.5 H -5 L -9.5 5 V -5 Z"
            fill={fill}
            stroke="#fbf2dd"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M -4.8 1.2 L -2.5 -4 L 0 -1.4 L 2.5 -4 L 4.8 1.2 V 4.4 H -4.8 Z"
            fill="#fff8e7"
          />
        </g>
      );
    case "shadow":
      return (
        <g>
          <path
            d="M 0 -11.5 L 4.4 -4.4 L 11.5 0 L 4.4 4.4 L 0 11.5 L -4.4 4.4 L -11.5 0 L -4.4 -4.4 Z"
            fill={fill}
            stroke="#ffd29d"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M -5.4 0 Q 0 -3.6 5.4 0 Q 0 3.6 -5.4 0 Z"
            fill="none"
            stroke="#fff2d6"
            strokeWidth="1.25"
          />
          <ellipse cx="0" cy="0" rx="1.15" ry="2.5" fill="#fff2d6" />
        </g>
      );
    case "wizard":
      return (
        <g>
          <path
            d="M 0 -12.2 V -9.6 M 0 9.6 V 12.2 M -12.2 0 H -9.6 M 9.6 0 H 12.2"
            stroke="#fff6d6"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle
            cx="0"
            cy="0"
            r="9.5"
            fill={fill}
            stroke="#fbf2dd"
            strokeWidth="1.8"
          />
          {badge ? (
            <text y="3.2" textAnchor="middle" className="timeline-token-badge">
              {badge}
            </text>
          ) : (
            <circle cx="0" cy="0" r="2.6" fill="#fff8e7" />
          )}
        </g>
      );
    case "hobbits":
    default:
      return (
        <g>
          <circle
            cx="0"
            cy="0"
            r="9.5"
            fill={fill}
            stroke="#fbf2dd"
            strokeWidth="1.8"
          />
          <circle
            cx="0"
            cy="0"
            r="7"
            fill="none"
            stroke="#fff8e7"
            strokeOpacity="0.34"
            strokeWidth="0.8"
          />
          {badge ? (
            <text y="3.2" textAnchor="middle" className="timeline-token-badge">
              {badge}
            </text>
          ) : (
            <circle cx="0" cy="0" r="2.4" fill="#fff8e7" />
          )}
        </g>
      );
  }
}

export function TimelineMarkerIcon({
  kind,
  color,
  badge,
  size = 18,
  className,
}: {
  kind: TimelineMarkerKind;
  color?: string;
  badge?: string;
  size?: number;
  className?: string;
}) {
  const meta = Object.hasOwn(TIMELINE_MARKER_META, kind)
    ? TIMELINE_MARKER_META[kind]
    : TIMELINE_MARKER_META.hobbits;
  return (
    <svg
      width={size}
      height={size}
      viewBox="-14 -14 28 28"
      aria-hidden="true"
      className={className}
    >
      <TimelineMarkerBadge
        kind={kind}
        fill={color ?? meta.color}
        badge={badge}
      />
    </svg>
  );
}

export function RiddlePuzzleIcon({
  puzzleId,
  size = 15,
}: {
  puzzleId: RiddlePuzzleId;
  size?: number;
}) {
  switch (puzzleId) {
    case "doors-of-durin":
      return <DurinRuneIcon size={size} />;
    case "riddles-in-the-dark":
      return <QuestScrollIcon size={size} />;
    case "erebor-keyhole":
      return <DwarfDelvingIcon size={size} />;
    case "dimholt-door":
      return <OathbreakersIcon size={size} />;
    case "cirith-ungol-watchers":
      return <PhialStarIcon size={size} />;
  }
}

export function SoundIcon({
  size = 15,
  enabled,
}: {
  size?: number;
  enabled: boolean;
}) {
  return (
    <Icon size={size}>
      <path
        d="M3.5 8.2h2.8l3.7-3.2v10l-3.7-3.2H3.5a.8.8 0 0 1-.8-.8V9a.8.8 0 0 1 .8-.8Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {enabled ? (
        <path
          d="M12.6 7.4a3.6 3.6 0 0 1 0 5.2M14.8 5.4a6.4 6.4 0 0 1 0 9.2"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M12.6 7.6l4.2 4.8M16.8 7.6l-4.2 4.8"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      )}
    </Icon>
  );
}
