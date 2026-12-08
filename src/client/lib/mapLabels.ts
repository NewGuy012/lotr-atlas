import {
  BEACON_STATIONS,
  MAP_HEIGHT,
  MAP_WIDTH,
  MOON_INSCRIPTIONS,
  MOON_SECRET_PATHS,
  REGION_LABELS,
} from "../data/geography.ts";
import { BATTLES, LOCATIONS } from "../data/lore.ts";
import {
  CORSAIR_FLEET_COORDS,
  DWARVEN_DELVINGS,
  EREGION_FORGE_COORDS,
  GREAT_HORNS,
  OATHBREAKERS_STATIONS,
  RINGS_OF_POWER,
} from "../data/mapWonders.ts";
import { PALANTIRI } from "../data/palantiri.ts";
import { DETAIL_LABELS } from "../data/topography.ts";
import type { BattleTactic, Point, Selection, TimelineSnapshot } from "../data/types.ts";
import { getManeuverAnchor } from "../data/battleTactics.ts";
import { clamp } from "./camera.ts";

export type LabelSide =
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

export type TextAnchor = "start" | "middle" | "end";

export type FontKind = "display" | "body";

export interface LabelOffset {
  x: number;
  y: number;
  anchor: TextAnchor;
}

export interface LabelBox {
  id: string;
  corners: readonly [Point, Point, Point, Point];
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export const ALWAYS_LABELED_LOCATION_IDS: ReadonlySet<string> = new Set([
  "grey-havens",
  "hobbiton",
  "rivendell",
  "moria",
  "lothlorien",
  "erebor",
  "isengard",
  "helms-deep",
  "edoras",
  "minas-tirith",
  "black-gate",
  "mount-doom",
  "barad-dur",
]);

export const LOCATION_LABEL_SIDE: Record<string, LabelSide> = {
  "grey-havens": "left",
  hobbiton: "bottom",
  bree: "top",
  weathertop: "bottom-right",
  rivendell: "top",
  moria: "top-left",
  lothlorien: "right",
  erebor: "top",
  laketown: "bottom",
  "dol-guldur": "bottom",
  fangorn: "right",
  isengard: "left",
  argonath: "left",
  "amon-hen": "right",
  "helms-deep": "left",
  edoras: "bottom",
  "minas-tirith": "left",
  osgiliath: "top",
  "minas-morgul": "bottom-right",
  "black-gate": "top-right",
  "mount-doom": "top-left",
  "barad-dur": "right",
};

/**
 * Per-battle pin diamond offsets (in unscaled pin-space units) chosen so battle icons
 * sit beside their theater without colliding with nearby city pins or labels.
 */
export const BATTLE_PIN_OFFSETS: Record<string, Point> = {
  "battle-last-alliance": { x: 0, y: 2 },
  "battle-azanulbizar": { x: 13, y: -10 },
  "battle-five-armies": { x: 15, y: 6 },
  "skirmish-weathertop": { x: 13, y: -12 },
  "breaking-fellowship": { x: 0, y: 15 },
  "battle-helms-deep": { x: 10, y: 14 },
  "destruction-isengard": { x: 13, y: -12 },
  "fall-osgiliath": { x: 10, y: 16 },
  "battle-pelennor": { x: -2, y: 14 },
  "battle-morannon": { x: -14, y: 11 },
};

const DEFAULT_BATTLE_OFFSET: Point = { x: 13, y: -12 };

const PALANTIR_PREFERRED_SIDE: Record<string, LabelSide> = {
  "tower-hills": "bottom",
  annuminas: "top",
  "amon-sul": "bottom",
  orthanc: "top",
  osgiliath: "bottom",
  "minas-anor": "bottom-left",
  "minas-ithil": "top-right",
};

const RING_PREFERRED_SIDE: Record<string, LabelSide> = {
  vilya: "bottom",
  nenya: "left",
  narya: "right",
  "thror-ring": "top",
  "heath-rings": "top",
  "witch-king-ring": "top",
  "khamul-ring": "bottom",
  "one-ring": "bottom",
};

const OATH_PREFERRED_SIDE: Record<string, LabelSide> = {
  dunharrow: "top",
  dimholt: "bottom-left",
  erech: "left",
  morthond: "bottom",
  pelargir: "right",
  harlond: "bottom-right",
};

const HORN_PREFERRED_SIDE: Record<string, LabelSide> = {
  "horn-gondor": "top-right",
  "horn-helm": "top",
  "horn-rohirrim": "top-left",
  "horn-mark": "top",
  "horn-buckland": "bottom-right",
};

const DELVING_PREFERRED_SIDE: Record<string, LabelSide> = {
  "thorins-halls": "right",
  "belegost-nogrod": "bottom",
  "khazad-dum": "bottom-left",
  "mount-gundabad": "bottom",
  "grey-mountains": "bottom",
  erebor: "bottom-left",
  "iron-hills": "bottom",
  aglarond: "top",
};

export function getLocationLabelSide(locationId: string): LabelSide {
  return Object.hasOwn(LOCATION_LABEL_SIDE, locationId)
    ? LOCATION_LABEL_SIDE[locationId]!
    : "bottom";
}

export function getBattlePinOffset(battleId: string): Point {
  return Object.hasOwn(BATTLE_PIN_OFFSETS, battleId)
    ? BATTLE_PIN_OFFSETS[battleId]!
    : DEFAULT_BATTLE_OFFSET;
}

export function getPinLabelOffset(side: LabelSide, radiusOffset: number): LabelOffset {
  switch (side) {
    case "top":
      return { x: 0, y: -radiusOffset, anchor: "middle" };
    case "bottom":
      return { x: 0, y: radiusOffset + 5, anchor: "middle" };
    case "left":
      return { x: -radiusOffset - 2, y: 3.5, anchor: "end" };
    case "right":
      return { x: radiusOffset + 2, y: 3.5, anchor: "start" };
    case "top-left":
      return { x: -radiusOffset * 0.45, y: -radiusOffset + 1, anchor: "end" };
    case "top-right":
      return { x: radiusOffset * 0.45, y: -radiusOffset + 1, anchor: "start" };
    case "bottom-left":
      return { x: -radiusOffset * 0.45, y: radiusOffset + 5, anchor: "end" };
    case "bottom-right":
      return { x: radiusOffset * 0.45, y: radiusOffset + 5, anchor: "start" };
  }
}

/**
 * Calibrated conservative glyph bounding box estimator for Cinzel ("display") and
 * EB Garamond ("body") SVG text, including letter-spacing and stroke halo padding.
 */
export function estimateSvgTextSize(
  text: string,
  fontSize: number,
  fontKind: FontKind,
  letterSpacingEm = 0.04,
  strokePad = 1.8,
): { width: number; height: number } {
  let units = 0;
  for (const ch of text) {
    if (ch === " ") {
      units += fontKind === "display" ? 0.38 : 0.3;
    } else if ("MWmw".includes(ch)) {
      units += fontKind === "display" ? 1.15 : 0.86;
    } else if ("Iilj1.,'·()⚔✦".includes(ch)) {
      units += fontKind === "display" ? 0.48 : 0.36;
    } else if (ch === ch.toUpperCase() && ch !== ch.toLowerCase()) {
      units += fontKind === "display" ? 0.9 : 0.72;
    } else {
      units += fontKind === "display" ? 0.78 : 0.56;
    }
  }
  const spacing = Math.max(0, text.length - 1) * letterSpacingEm * fontSize;
  const width = units * fontSize + spacing + strokePad * 2;
  const height = fontSize * (fontKind === "display" ? 1.04 : 0.98) + strokePad * 2;
  return { width, height };
}

export function createLabelBox(
  id: string,
  anchorX: number,
  baselineY: number,
  width: number,
  height: number,
  anchor: TextAnchor,
  rotateDeg = 0,
  pivotX = anchorX,
  pivotY = baselineY,
): LabelBox {
  const left =
    anchor === "middle" ? anchorX - width / 2 : anchor === "start" ? anchorX : anchorX - width;
  const top = baselineY - height * 0.76;

  if (rotateDeg === 0) {
    const right = left + width;
    const bottom = top + height;
    return {
      id,
      corners: [
        { x: left, y: top },
        { x: right, y: top },
        { x: right, y: bottom },
        { x: left, y: bottom },
      ],
      minX: left,
      maxX: right,
      minY: top,
      maxY: bottom,
    };
  }

  const rad = (rotateDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const rot = (px: number, py: number): Point => ({
    x: pivotX + (px - pivotX) * cos - (py - pivotY) * sin,
    y: pivotY + (px - pivotX) * sin + (py - pivotY) * cos,
  });
  const c0 = rot(left, top);
  const c1 = rot(left + width, top);
  const c2 = rot(left + width, top + height);
  const c3 = rot(left, top + height);
  return {
    id,
    corners: [c0, c1, c2, c3],
    minX: Math.min(c0.x, c1.x, c2.x, c3.x),
    maxX: Math.max(c0.x, c1.x, c2.x, c3.x),
    minY: Math.min(c0.y, c1.y, c2.y, c3.y),
    maxY: Math.max(c0.y, c1.y, c2.y, c3.y),
  };
}

export function createObstacleBox(
  id: string,
  cx: number,
  cy: number,
  halfW: number,
  halfH: number,
): LabelBox {
  const left = cx - halfW;
  const right = cx + halfW;
  const top = cy - halfH;
  const bottom = cy + halfH;
  return {
    id,
    corners: [
      { x: left, y: top },
      { x: right, y: top },
      { x: right, y: bottom },
      { x: left, y: bottom },
    ],
    minX: left,
    maxX: right,
    minY: top,
    maxY: bottom,
  };
}

export function boxesOverlap(a: LabelBox, b: LabelBox): boolean {
  if (a.maxX <= b.minX || b.maxX <= a.minX || a.maxY <= b.minY || b.maxY <= a.minY) {
    return false;
  }
  const polys = [a.corners, b.corners] as const;
  for (const poly of polys) {
    for (let i = 0; i < 4; i++) {
      const p1 = poly[i]!;
      const p2 = poly[(i + 1) % 4]!;
      const ax = -(p2.y - p1.y);
      const ay = p2.x - p1.x;
      let minA = Infinity;
      let maxA = -Infinity;
      for (const p of a.corners) {
        const proj = p.x * ax + p.y * ay;
        if (proj < minA) minA = proj;
        if (proj > maxA) maxA = proj;
      }
      let minB = Infinity;
      let maxB = -Infinity;
      for (const p of b.corners) {
        const proj = p.x * ax + p.y * ay;
        if (proj < minB) minB = proj;
        if (proj > maxB) maxB = proj;
      }
      if (maxA <= minB || maxB <= minA) return false;
    }
  }
  return true;
}

export function isBoxInsideMapBorder(box: LabelBox, margin = 26): boolean {
  return (
    box.minX >= margin &&
    box.maxX <= MAP_WIDTH - margin &&
    box.minY >= margin &&
    box.maxY <= MAP_HEIGHT - margin
  );
}

const ALL_SIDES: readonly LabelSide[] = [
  "top",
  "bottom",
  "right",
  "left",
  "top-right",
  "top-left",
  "bottom-right",
  "bottom-left",
];

/**
 * Lightweight greedy OBB placer that guarantees zero text overlaps across map labels
 * and dynamic overlay pins.
 */
export class MapLabelPlacer {
  private readonly placed: LabelBox[] = [];

  constructor(initialBoxes?: readonly LabelBox[]) {
    if (initialBoxes) {
      for (const box of initialBoxes) this.placed.push(box);
    }
  }

  addObstacle(box: LabelBox): void {
    this.placed.push(box);
  }

  hasCollision(box: LabelBox, ignoreIds?: ReadonlySet<string>): boolean {
    for (const existing of this.placed) {
      if (ignoreIds?.has(existing.id)) continue;
      if (boxesOverlap(box, existing)) return true;
    }
    return false;
  }

  tryPlaceFixed(box: LabelBox, ignoreIds?: ReadonlySet<string>): boolean {
    if (!isBoxInsideMapBorder(box)) return false;
    if (this.hasCollision(box, ignoreIds)) return false;
    this.placed.push(box);
    return true;
  }

  placeFixedUnchecked(box: LabelBox): void {
    this.placed.push(box);
  }

  placePinLabel(opts: {
    id: string;
    text: string;
    pinX: number;
    pinY: number;
    pinScale: number;
    fontSize: number;
    fontKind?: FontKind;
    letterSpacingEm?: number;
    strokePad?: number;
    baseRadius: number;
    preferredSide?: LabelSide;
    extraRadii?: readonly number[];
    ignoreObstacleIds?: ReadonlySet<string>;
    allowFallback?: boolean;
  }): LabelOffset | null {
    const {
      id,
      text,
      pinX,
      pinY,
      pinScale,
      fontSize,
      fontKind = "display",
      letterSpacingEm = 0.04,
      strokePad = 1.6,
      baseRadius,
      preferredSide = "top",
      extraRadii = [0, 10, 20],
      ignoreObstacleIds,
      allowFallback = false,
    } = opts;

    const { width, height } = estimateSvgTextSize(
      text,
      fontSize * pinScale,
      fontKind,
      letterSpacingEm,
      strokePad * pinScale,
    );

    const sides: LabelSide[] = [preferredSide];
    for (const s of ALL_SIDES) {
      if (s !== preferredSide) sides.push(s);
    }

    for (const deltaR of extraRadii) {
      for (const side of sides) {
        const off = getPinLabelOffset(side, baseRadius + deltaR);
        const box = createLabelBox(
          id,
          pinX + off.x * pinScale,
          pinY + off.y * pinScale,
          width,
          height,
          off.anchor,
        );
        if (isBoxInsideMapBorder(box) && !this.hasCollision(box, ignoreObstacleIds)) {
          this.placed.push(box);
          return off;
        }
      }
    }

    if (!allowFallback) return null;

    const fallback = getPinLabelOffset(preferredSide, baseRadius);
    const fallbackBox = createLabelBox(
      id,
      pinX + fallback.x * pinScale,
      pinY + fallback.y * pinScale,
      width,
      height,
      fallback.anchor,
    );
    this.placed.push(fallbackBox);
    return fallback;
  }

  getBoxes(): readonly LabelBox[] {
    return this.placed;
  }
}

export function createBaseObstacles(): LabelBox[] {
  return [
    createObstacleBox("ui:cartouche", 275 + 128, 918 + 37, 130, 39),
    createObstacleBox("ui:compass", 152, 910, 72, 72),
    createObstacleBox("ui:scalebar", 267 + 136, 1012 + 3, 144, 20),
  ];
}

export function getDetailLabelStyle(
  kind: "mountain" | "water" | "region" | "landmark",
  tier: "overview" | "medium" | "close",
): { fontSize: number; fontKind: FontKind; letterSpacingEm: number } {
  const fontSize =
    tier === "close"
      ? 7.5
      : tier === "medium"
        ? 8.8
        : kind === "mountain"
          ? 8.6
          : kind === "water"
            ? 9.8
            : kind === "region"
              ? 10.2
              : 7.8;
  const fontKind: FontKind = kind === "mountain" || kind === "landmark" ? "display" : "body";
  const letterSpacingEm =
    kind === "mountain" ? 0.14 : kind === "water" ? 0.06 : kind === "region" ? 0.08 : 0.06;
  return { fontSize, fontKind, letterSpacingEm };
}

export interface TimelinePartyLabelInput {
  id: string;
  shortLabel: string;
  x: number;
  y: number;
  preferredSide: LabelSide;
}

export interface QuestChoiceLabelInput {
  id: string;
  targetLabel: string;
  x: number;
  y: number;
}

export interface MapLabelLayoutInput {
  scale: number;
  pinScale: number;
  showTopography: boolean;
  showBattles: boolean;
  isMoon: boolean;
  isWards: boolean;
  showPalantiri: boolean;
  effectiveLitBeacons: number;
  oathbreakersStage: number;
  showHorns: boolean;
  showDelvings: boolean;
  selection: Selection;
  hoveredPinId: string | null;
  activeRouteLocationId?: string;
  questLocationId?: string;
  timelineSnapshot?: TimelineSnapshot | null;
  timelinePartyInputs?: readonly TimelinePartyLabelInput[];
  questChoiceInputs?: readonly QuestChoiceLabelInput[];
  battleTacticOverlay?: { tactic: BattleTactic; phaseIndex: number } | null;
}

export interface MapLabelLayout {
  locationLabels: ReadonlyMap<string, LabelOffset>;
  battleLabels: ReadonlyMap<string, LabelOffset>;
  visibleDetailKeys: ReadonlySet<string>;
  visibleMoonPathIds: ReadonlySet<string>;
  visibleMoonInscriptionIds: ReadonlySet<string>;
  beaconLabels: ReadonlyMap<string, LabelOffset>;
  palantirLabels: ReadonlyMap<string, LabelOffset>;
  ringLabels: ReadonlyMap<string, LabelOffset>;
  forgeLabel: LabelOffset | null;
  oathLabels: ReadonlyMap<string, LabelOffset>;
  bannerLabel: LabelOffset | null;
  hornLabels: ReadonlyMap<string, LabelOffset>;
  delvingLabels: ReadonlyMap<string, LabelOffset>;
  timelinePartyLabels: ReadonlyMap<string, LabelOffset>;
  timelineFlareLabels: ReadonlyMap<string, LabelOffset>;
  questChoiceLabels: ReadonlyMap<string, LabelOffset>;
  tacticLabels: ReadonlyMap<string, LabelOffset>;
  occupiedBoxes: readonly LabelBox[];
}

function getPreferredSide(table: Record<string, LabelSide>, id: string, fallback: LabelSide): LabelSide {
  return Object.hasOwn(table, id) ? table[id]! : fallback;
}

/**
 * Computes a collision-free placement plan for every visible map label and active overlay.
 * Base region labels and well-spaced location/detail labels hold their canonical spots,
 * while dense overlays and extreme zoom-out scales automatically adapt without overlaps.
 */
export function resolveMapLabelLayout(input: MapLabelLayoutInput): MapLabelLayout {
  const {
    scale,
    pinScale,
    showTopography,
    showBattles,
    isMoon,
    isWards,
    showPalantiri,
    effectiveLitBeacons,
    oathbreakersStage,
    showHorns,
    showDelvings,
    selection,
    hoveredPinId,
    activeRouteLocationId,
    questLocationId,
    timelineSnapshot,
    timelinePartyInputs = [],
    questChoiceInputs = [],
    battleTacticOverlay,
  } = input;

  const placer = new MapLabelPlacer(createBaseObstacles());

  // 1. Reserve pin circles and battle pin diamonds as obstacles
  for (const loc of LOCATIONS) {
    const r = (loc.kind === "capital" ? 10.5 : 8.5) * pinScale;
    placer.addObstacle(createObstacleBox(`pin:${loc.id}`, loc.coords.x, loc.coords.y, r, r));
  }
  if (showBattles) {
    for (const battle of BATTLES) {
      const off = getBattlePinOffset(battle.id);
      const bx = battle.coords.x + off.x * pinScale;
      const by = battle.coords.y + off.y * pinScale;
      const r = 9.5 * pinScale * 0.9;
      placer.addObstacle(createObstacleBox(`bpin:${battle.id}`, bx, by, r, r));
    }
  }

  // 2. Reserve always-visible REGION_LABELS (already tuned to never overlap base pins/labels)
  for (const r of REGION_LABELS) {
    const { width, height } = estimateSvgTextSize(
      r.text,
      r.size,
      r.sea ? "body" : "display",
      r.sea ? 0.16 : 0.2,
      1.8,
    );
    placer.placeFixedUnchecked(
      createLabelBox(`region:${r.text}`, r.x, r.y, width, height, "middle", r.rotate ?? 0),
    );
  }

  const locationLabels = new Map<string, LabelOffset>();
  const battleLabels = new Map<string, LabelOffset>();
  const beaconLabels = new Map<string, LabelOffset>();
  const palantirLabels = new Map<string, LabelOffset>();
  const ringLabels = new Map<string, LabelOffset>();
  const oathLabels = new Map<string, LabelOffset>();
  const hornLabels = new Map<string, LabelOffset>();
  const delvingLabels = new Map<string, LabelOffset>();
  const timelinePartyLabels = new Map<string, LabelOffset>();
  const timelineFlareLabels = new Map<string, LabelOffset>();
  const questChoiceLabels = new Map<string, LabelOffset>();
  const tacticLabels = new Map<string, LabelOffset>();
  const visibleMoonPathIds = new Set<string>();
  const visibleMoonInscriptionIds = new Set<string>();
  const visibleDetailKeys = new Set<string>();

  const isSelectedLocation = (id: string) =>
    (selection?.kind === "location" && selection.id === id) ||
    activeRouteLocationId === id ||
    questLocationId === id;

  // 3. Highest text priority: hovered/selected battle label & hovered/selected location labels
  if (showBattles) {
    for (const battle of BATTLES) {
      const selected = selection?.kind === "battle" && selection.id === battle.id;
      const hovered = hoveredPinId === battle.id;
      if (!selected && !hovered) continue;
      const pinOff = getBattlePinOffset(battle.id);
      const bx = battle.coords.x + pinOff.x * pinScale;
      const by = battle.coords.y + pinOff.y * pinScale;
      const placed = placer.placePinLabel({
        id: `blbl:${battle.id}`,
        text: battle.name,
        pinX: bx,
        pinY: by,
        pinScale: pinScale * 0.9,
        fontSize: 9.8,
        letterSpacingEm: 0.04,
        strokePad: 1.8,
        baseRadius: 14,
        preferredSide: "top",
        extraRadii: [0, 8, 16],
        ignoreObstacleIds: new Set([`bpin:${battle.id}`]),
        allowFallback: true,
      });
      if (placed) battleLabels.set(battle.id, placed);
    }
  }

  // Place selected/hovered locations first, then remaining visible locations
  const orderedLocations = [
    ...LOCATIONS.filter((l) => isSelectedLocation(l.id) || hoveredPinId === l.id),
    ...LOCATIONS.filter((l) => !isSelectedLocation(l.id) && hoveredPinId !== l.id),
  ];

  for (const loc of orderedLocations) {
    const prioritized = isSelectedLocation(loc.id) || hoveredPinId === loc.id;
    const shouldShow =
      prioritized || ALWAYS_LABELED_LOCATION_IDS.has(loc.id) || scale >= 1.15;
    if (!shouldShow) continue;
    const placed = placer.placePinLabel({
      id: `loc:${loc.id}`,
      text: loc.name,
      pinX: loc.coords.x,
      pinY: loc.coords.y,
      pinScale,
      fontSize: 10.5,
      letterSpacingEm: 0.04,
      strokePad: 2.0,
      baseRadius: loc.kind === "capital" ? 15 : 13,
      preferredSide: getLocationLabelSide(loc.id),
      extraRadii: prioritized ? [0, 8, 16] : [0, 8],
      ignoreObstacleIds: new Set([`pin:${loc.id}`]),
      allowFallback: prioritized,
    });
    if (placed) locationLabels.set(loc.id, placed);
  }

  // 4. Active Overlay Labels (Timeline, Quest, Battle Tactics, Palantiri, Beacons, Wards, Wonders, Moon)
  if (timelineSnapshot) {
    for (const flare of timelineSnapshot.battleFlares) {
      const placed = placer.placePinLabel({
        id: `flare:${flare.battleId}`,
        text: `⚔ ${flare.name}`,
        pinX: flare.coords.x,
        pinY: flare.coords.y,
        pinScale,
        fontSize: 9,
        letterSpacingEm: 0.04,
        strokePad: 1.6,
        baseRadius: 22,
        preferredSide: "top",
        extraRadii: [0, 10, 20],
        allowFallback: false,
      });
      if (placed) timelineFlareLabels.set(flare.battleId, placed);
    }

    for (const party of timelinePartyInputs) {
      const placed = placer.placePinLabel({
        id: `party:${party.id}`,
        text: party.shortLabel,
        pinX: party.x,
        pinY: party.y,
        pinScale,
        fontSize: 9,
        letterSpacingEm: 0.04,
        strokePad: 1.6,
        baseRadius: 15,
        preferredSide: party.preferredSide,
        extraRadii: [0, 9, 18],
        allowFallback: false,
      });
      if (placed) timelinePartyLabels.set(party.id, placed);
    }
  }

  for (const qc of questChoiceInputs) {
    const placed = placer.placePinLabel({
      id: `quest:${qc.id}`,
      text: qc.targetLabel,
      pinX: qc.x,
      pinY: qc.y,
      pinScale,
      fontSize: 9.2,
      letterSpacingEm: 0.04,
      strokePad: 1.6,
      baseRadius: 13,
      preferredSide: "top",
      extraRadii: [0, 9, 18],
      allowFallback: false,
    });
    if (placed) questChoiceLabels.set(qc.id, placed);
  }

  if (battleTacticOverlay) {
    const { tactic, phaseIndex } = battleTacticOverlay;
    const phase = tactic.phases[clamp(phaseIndex, 0, tactic.phases.length - 1)];
    if (phase) {
      phase.maneuvers.forEach((maneuver, idx) => {
        const anchor = getManeuverAnchor(maneuver.path);
        const placed = placer.placePinLabel({
          id: `tactic:${maneuver.id}`,
          text: maneuver.label,
          pinX: anchor.x,
          pinY: anchor.y,
          pinScale,
          fontSize: 7.8,
          letterSpacingEm: 0.04,
          strokePad: 1.5,
          baseRadius: 9,
          preferredSide: idx % 2 === 0 ? "top" : "bottom",
          extraRadii: [0, 8, 16],
          allowFallback: false,
        });
        if (placed) tacticLabels.set(maneuver.id, placed);
      });
    }
  }

  if (showPalantiri) {
    for (const stone of PALANTIRI) {
      const placed = placer.placePinLabel({
        id: `palantir:${stone.id}`,
        text: stone.name,
        pinX: stone.coords.x,
        pinY: stone.coords.y,
        pinScale,
        fontSize: 9,
        letterSpacingEm: 0.04,
        strokePad: 1.6,
        baseRadius: 15,
        preferredSide: getPreferredSide(PALANTIR_PREFERRED_SIDE, stone.id, "top"),
        extraRadii: [0, 9, 18, 28],
        allowFallback: false,
      });
      if (placed) palantirLabels.set(stone.id, placed);
    }
  }

  if (effectiveLitBeacons > 0) {
    const count = Math.min(effectiveLitBeacons, BEACON_STATIONS.length);
    for (let idx = 0; idx < count; idx++) {
      const pt = BEACON_STATIONS[idx]!;
      const placed = placer.placePinLabel({
        id: `beacon:${pt.name}`,
        text: pt.name,
        pinX: pt.x,
        pinY: pt.y,
        pinScale: 1,
        fontSize: 8.5,
        letterSpacingEm: 0.04,
        strokePad: 1.5,
        baseRadius: 10,
        preferredSide: idx % 2 === 0 ? "top-right" : "bottom-left",
        extraRadii: [0, 8, 16, 24],
        allowFallback: false,
      });
      if (placed) beaconLabels.set(pt.name, placed);
    }
  }

  let forgeLabel: LabelOffset | null = null;
  if (isWards) {
    forgeLabel = placer.placePinLabel({
      id: "ward:forge",
      text: "Eregion Forges",
      pinX: EREGION_FORGE_COORDS.x,
      pinY: EREGION_FORGE_COORDS.y,
      pinScale,
      fontSize: 8.4,
      letterSpacingEm: 0.04,
      strokePad: 1.5,
      baseRadius: 14,
      preferredSide: "bottom",
      extraRadii: [0, 9, 18],
      allowFallback: false,
    });
    for (const ring of RINGS_OF_POWER) {
      const placed = placer.placePinLabel({
        id: `ward:${ring.id}`,
        text: ring.name,
        pinX: ring.coords.x,
        pinY: ring.coords.y,
        pinScale,
        fontSize: 8.4,
        letterSpacingEm: 0.04,
        strokePad: 1.5,
        baseRadius: 14,
        preferredSide: getPreferredSide(RING_PREFERRED_SIDE, ring.id, "top"),
        extraRadii: [0, 9, 18, 28],
        allowFallback: false,
      });
      if (placed) ringLabels.set(ring.id, placed);
    }
  }

  let bannerLabel: LabelOffset | null = null;
  if (oathbreakersStage > 0) {
    for (let idx = 0; idx < Math.min(oathbreakersStage, OATHBREAKERS_STATIONS.length); idx++) {
      const station = OATHBREAKERS_STATIONS[idx]!;
      const placed = placer.placePinLabel({
        id: `oath:${station.id}`,
        text: station.name,
        pinX: station.coords.x,
        pinY: station.coords.y,
        pinScale,
        fontSize: 8.4,
        letterSpacingEm: 0.04,
        strokePad: 1.5,
        baseRadius: 14.5,
        preferredSide: getPreferredSide(OATH_PREFERRED_SIDE, station.id, "top"),
        extraRadii: [0, 9, 18, 28],
        allowFallback: false,
      });
      if (placed) oathLabels.set(station.id, placed);
    }
    if (oathbreakersStage >= 6) {
      bannerLabel = placer.placePinLabel({
        id: "oath:banner",
        text: "Banner of Elendil",
        pinX: CORSAIR_FLEET_COORDS.x,
        pinY: CORSAIR_FLEET_COORDS.y,
        pinScale,
        fontSize: 8.4,
        letterSpacingEm: 0.04,
        strokePad: 1.5,
        baseRadius: 15,
        preferredSide: "bottom-right",
        extraRadii: [0, 9, 18],
        allowFallback: false,
      });
    }
  }

  if (showHorns) {
    for (const horn of GREAT_HORNS) {
      const placed = placer.placePinLabel({
        id: `horn:${horn.id}`,
        text: horn.name,
        pinX: horn.coords.x,
        pinY: horn.coords.y,
        pinScale,
        fontSize: 8.4,
        letterSpacingEm: 0.04,
        strokePad: 1.5,
        baseRadius: 14.5,
        preferredSide: getPreferredSide(HORN_PREFERRED_SIDE, horn.id, "top"),
        extraRadii: [0, 9, 18, 28],
        allowFallback: false,
      });
      if (placed) hornLabels.set(horn.id, placed);
    }
  }

  if (showDelvings) {
    for (const delving of DWARVEN_DELVINGS) {
      const placed = placer.placePinLabel({
        id: `delving:${delving.id}`,
        text: delving.name,
        pinX: delving.coords.x,
        pinY: delving.coords.y,
        pinScale,
        fontSize: 8.4,
        letterSpacingEm: 0.04,
        strokePad: 1.5,
        baseRadius: 14.5,
        preferredSide: getPreferredSide(DELVING_PREFERRED_SIDE, delving.id, "top"),
        extraRadii: [0, 9, 18, 28],
        allowFallback: false,
      });
      if (placed) delvingLabels.set(delving.id, placed);
    }
  }

  if (isMoon) {
    for (const pass of MOON_SECRET_PATHS) {
      const { width, height } = estimateSvgTextSize(pass.name, 9.2, "body", 0.04, 1.5);
      const box = createLabelBox(`moonPath:${pass.id}`, pass.labelX, pass.labelY, width, height, "middle");
      if (placer.tryPlaceFixed(box)) visibleMoonPathIds.add(pass.id);
    }
    for (const insc of MOON_INSCRIPTIONS) {
      const { width, height } = estimateSvgTextSize(`✦ ${insc.text}`, 8.6, "body", 0.04, 1.5);
      const box = createLabelBox(
        `moonInsc:${insc.id}`,
        insc.x,
        insc.y,
        width,
        height,
        "middle",
        insc.rotate ?? 0,
      );
      if (placer.tryPlaceFixed(box)) visibleMoonInscriptionIds.add(insc.id);
    }
  }

  // 5. Background DETAIL_LABELS (overview -> medium -> close)
  if (showTopography) {
    for (const lbl of DETAIL_LABELS) {
      if (lbl.tier === "medium" && scale < 1.02) continue;
      if (lbl.tier === "close" && scale < 1.48) continue;
      const style = getDetailLabelStyle(lbl.kind, lbl.tier);
      const { width, height } = estimateSvgTextSize(
        lbl.text,
        style.fontSize,
        style.fontKind,
        style.letterSpacingEm,
        1.5,
      );
      const box = createLabelBox(
        `detail:${lbl.text}`,
        lbl.x,
        lbl.y,
        width,
        height,
        "middle",
        lbl.rotate ?? 0,
      );
      if (placer.tryPlaceFixed(box)) {
        visibleDetailKeys.add(lbl.text);
      }
    }
  }

  return {
    locationLabels,
    battleLabels,
    visibleDetailKeys,
    visibleMoonPathIds,
    visibleMoonInscriptionIds,
    beaconLabels,
    palantirLabels,
    ringLabels,
    forgeLabel,
    oathLabels,
    bannerLabel,
    hornLabels,
    delvingLabels,
    timelinePartyLabels,
    timelineFlareLabels,
    questChoiceLabels,
    tacticLabels,
    occupiedBoxes: placer.getBoxes(),
  };
}

/**
 * Resolves non-overlapping label offsets for animated moving units (e.g. Ringwraiths,
 * Phial creatures & shrines) against both static map labels and each other.
 */
export function resolveDynamicUnitLabels(
  units: ReadonlyArray<{
    id: string;
    text: string;
    x: number;
    y: number;
    scale: number;
    fontSize: number;
    baseRadius: number;
    preferredSide?: LabelSide;
  }>,
  occupiedBoxes?: readonly LabelBox[],
): Map<string, LabelOffset> {
  const placer = new MapLabelPlacer(occupiedBoxes);
  const result = new Map<string, LabelOffset>();
  for (const unit of units) {
    const placed = placer.placePinLabel({
      id: `dyn:${unit.id}`,
      text: unit.text,
      pinX: unit.x,
      pinY: unit.y,
      pinScale: unit.scale,
      fontSize: unit.fontSize,
      letterSpacingEm: 0.04,
      strokePad: 1.5,
      baseRadius: unit.baseRadius,
      preferredSide: unit.preferredSide ?? "top",
      extraRadii: [0, 8, 16],
      allowFallback: false,
    });
    if (placed) result.set(unit.id, placed);
  }
  return result;
}
