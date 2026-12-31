import {
  BEACON_STATIONS,
  MAP_HEIGHT,
  MAP_WIDTH,
  MOON_INSCRIPTIONS,
  MOON_SECRET_PATHS,
  REGION_LABELS,
} from "../data/geography.ts";
import { BATTLES, LOCATIONS } from "../data/lore.ts";
import { NUMENOR_LANDMARKS } from "../data/numenor.ts";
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
import type {
  BattleTactic,
  Point,
  Selection,
  TimelineSnapshot,
} from "../data/types.ts";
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

type TextAnchor = "start" | "middle" | "end";

type FontKind = "display" | "body";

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

const BASE_MAP_LOCATIONS = LOCATIONS.filter((loc) => !loc.parentLocationId);

const LOCATION_LABEL_SIDE: Record<string, LabelSide> = {
  "sunken-numenor": "bottom",
  "grey-havens": "top",
  hobbiton: "bottom",
  "old-forest": "bottom-left",
  bree: "top",
  weathertop: "bottom-right",
  rivendell: "top",
  "mount-gundabad": "top",
  carrock: "top-right",
  "gladden-fields": "top-right",
  moria: "top-left",
  lothlorien: "right",
  "woodland-realm": "top-left",
  erebor: "top",
  laketown: "bottom",
  "iron-hills": "bottom",
  "dol-guldur": "bottom",
  rhosgobel: "right",
  fangorn: "right",
  isengard: "left",
  argonath: "left",
  "amon-hen": "right",
  "helms-deep": "left",
  edoras: "bottom",
  "minas-tirith": "left",
  osgiliath: "top",
  "minas-morgul": "bottom-right",
  "cirith-ungol": "top-right",
  "black-gate": "top-right",
  "mount-doom": "top-left",
  "barad-dur": "right",
};

/** Pin diamond offsets (unscaled pin-space) keeping battle pins clear of city labels. */
const BATTLE_PIN_OFFSETS: Record<string, Point> = {
  "battle-gwathlo": { x: 0, y: 0 },
  "battle-last-alliance": { x: 0, y: 2 },
  "battle-azanulbizar": { x: 13, y: -10 },
  "battle-five-armies": { x: 15, y: 6 },
  "skirmish-weathertop": { x: 13, y: -12 },
  "battle-khazad-dum": { x: 0, y: 15 },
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

const NUMENOR_LANDMARK_SIDE: Record<string, LabelSide> = {
  meneltarma: "top",
  armenelos: "top-right",
  romenna: "right",
  andunie: "top-left",
  eldalonde: "left",
};

export function getBattlePinOffset(battleId: string): Point {
  return Object.hasOwn(BATTLE_PIN_OFFSETS, battleId)
    ? BATTLE_PIN_OFFSETS[battleId]!
    : DEFAULT_BATTLE_OFFSET;
}

function getPinLabelOffset(side: LabelSide, radiusOffset: number): LabelOffset {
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

function estimateSvgTextSize(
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
  const height =
    fontSize * (fontKind === "display" ? 1.04 : 0.98) + strokePad * 2;
  return { width, height };
}

function createAxisBox(
  id: string,
  left: number,
  top: number,
  width: number,
  height: number,
): LabelBox {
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

function createLabelBox(
  id: string,
  anchorX: number,
  baselineY: number,
  width: number,
  height: number,
  anchor: TextAnchor,
  rotateDeg = 0,
): LabelBox {
  const left =
    anchor === "middle"
      ? anchorX - width / 2
      : anchor === "start"
        ? anchorX
        : anchorX - width;
  const top = baselineY - height * 0.76;

  if (rotateDeg === 0) return createAxisBox(id, left, top, width, height);

  const rad = (rotateDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const rot = (px: number, py: number): Point => ({
    x: anchorX + (px - anchorX) * cos - (py - baselineY) * sin,
    y: baselineY + (px - anchorX) * sin + (py - baselineY) * cos,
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

export function boxesOverlap(a: LabelBox, b: LabelBox): boolean {
  if (
    a.maxX <= b.minX ||
    b.maxX <= a.minX ||
    a.maxY <= b.minY ||
    b.maxY <= a.minY
  ) {
    return false;
  }
  // Axis-aligned rectangles are decided strictly by their AABB overlap above.
  if (a.corners[0].y === a.corners[1].y && b.corners[0].y === b.corners[1].y) {
    return true;
  }
  const polys = [a.corners, b.corners] as const;
  for (const poly of polys) {
    // Opposite rectangle edges are parallel, so only 2 orthogonal axes per box need projection.
    for (let i = 0; i < 2; i++) {
      const p1 = poly[i]!;
      const p2 = poly[i + 1]!;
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

function createObstacleBox(
  id: string,
  cx: number,
  cy: number,
  halfW: number,
  halfH: number,
): LabelBox {
  return createAxisBox(id, cx - halfW, cy - halfH, halfW * 2, halfH * 2);
}

function isBoxInsideMapBorder(box: LabelBox, margin = 26): boolean {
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

/** Greedy OBB placer ensuring zero text overlaps across map labels and overlay pins. */
class MapLabelPlacer {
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
        if (
          isBoxInsideMapBorder(box) &&
          !this.hasCollision(box, ignoreObstacleIds)
        ) {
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

function createBaseObstacles(): LabelBox[] {
  return [
    createObstacleBox("ui:cartouche", 275 + 128, 918 + 37, 130, 39),
    createObstacleBox("ui:compass", 152, 910, 72, 72),
    createObstacleBox("ui:scalebar", 267 + 136, 1012 + 3, 144, 20),
  ];
}

function getDetailLabelStyle(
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
  const fontKind: FontKind =
    kind === "mountain" || kind === "landmark" ? "display" : "body";
  const letterSpacingEm =
    kind === "mountain"
      ? 0.14
      : kind === "water"
        ? 0.06
        : kind === "region"
          ? 0.08
          : 0.06;
  return { fontSize, fontKind, letterSpacingEm };
}

interface TimelinePartyLabelInput {
  id: string;
  shortLabel: string;
  x: number;
  y: number;
  preferredSide: LabelSide;
}

interface QuestChoiceLabelInput {
  id: string;
  targetLabel: string;
  x: number;
  y: number;
}

interface MapLabelLayoutInput {
  scale: number;
  pinScale: number;
  showTopography: boolean;
  showBattles: boolean;
  isMoon: boolean;
  isWards: boolean;
  showNumenorLandmarks?: boolean;
  showPalantiri: boolean;
  effectiveLitBeacons: number;
  oathbreakersStage: number;
  showHorns: boolean;
  showDelvings: boolean;
  selection: Selection;
  hoveredPinId: string | null;
  questLocationId?: string;
  timelineSnapshot?: TimelineSnapshot | null;
  timelinePartyInputs?: readonly TimelinePartyLabelInput[];
  questChoiceInputs?: readonly QuestChoiceLabelInput[];
  battleTacticOverlay?: { tactic: BattleTactic; phaseIndex: number } | null;
}

interface MapLabelLayout {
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
  numenorLandmarkLabels: ReadonlyMap<string, LabelOffset>;
  timelinePartyLabels: ReadonlyMap<string, LabelOffset>;
  timelineFlareLabels: ReadonlyMap<string, LabelOffset>;
  questChoiceLabels: ReadonlyMap<string, LabelOffset>;
  tacticLabels: ReadonlyMap<string, LabelOffset>;
  occupiedBoxes: readonly LabelBox[];
}

function getPreferredSide(
  table: Record<string, LabelSide>,
  id: string,
  fallback: LabelSide,
): LabelSide {
  return Object.hasOwn(table, id) ? table[id]! : fallback;
}

function placePinSeries<T>(
  placer: MapLabelPlacer,
  items: readonly T[],
  out: Map<string, LabelOffset>,
  cfg: {
    getKey: (item: T) => string;
    idPrefix: string;
    getText: (item: T) => string;
    getPoint: (item: T) => Point;
    pinScale: number | ((item: T) => number);
    fontSize: number | ((item: T) => number);
    strokePad?: number;
    baseRadius: number | ((item: T) => number);
    getPreferredSide?: (item: T, idx: number) => LabelSide;
    extraRadii?: readonly number[];
  },
): void {
  items.forEach((item, idx) => {
    const pt = cfg.getPoint(item);
    const key = cfg.getKey(item);
    const placed = placer.placePinLabel({
      id: `${cfg.idPrefix}:${key}`,
      text: cfg.getText(item),
      pinX: pt.x,
      pinY: pt.y,
      pinScale:
        typeof cfg.pinScale === "function" ? cfg.pinScale(item) : cfg.pinScale,
      fontSize:
        typeof cfg.fontSize === "function" ? cfg.fontSize(item) : cfg.fontSize,
      letterSpacingEm: 0.04,
      strokePad: cfg.strokePad ?? 1.5,
      baseRadius:
        typeof cfg.baseRadius === "function"
          ? cfg.baseRadius(item)
          : cfg.baseRadius,
      preferredSide: cfg.getPreferredSide
        ? cfg.getPreferredSide(item, idx)
        : "top",
      extraRadii: cfg.extraRadii ?? [0, 9, 18, 28],
      allowFallback: false,
    });
    if (placed) out.set(key, placed);
  });
}

/** Computes a collision-free placement plan for visible map labels and active overlays. */
export function resolveMapLabelLayout(
  input: MapLabelLayoutInput,
): MapLabelLayout {
  const {
    scale,
    pinScale,
    showTopography,
    showBattles,
    isMoon,
    isWards,
    showNumenorLandmarks = false,
    showPalantiri,
    effectiveLitBeacons,
    oathbreakersStage,
    showHorns,
    showDelvings,
    selection,
    hoveredPinId,
    questLocationId,
    timelineSnapshot,
    timelinePartyInputs = [],
    questChoiceInputs = [],
    battleTacticOverlay,
  } = input;

  const placer = new MapLabelPlacer(createBaseObstacles());

  // 1. Reserve pin circles and battle pin diamonds as obstacles
  for (const loc of BASE_MAP_LOCATIONS) {
    const r = (loc.kind === "capital" ? 10.5 : 8.5) * pinScale;
    placer.addObstacle(
      createObstacleBox(`pin:${loc.id}`, loc.coords.x, loc.coords.y, r, r),
    );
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
      createLabelBox(
        `region:${r.text}`,
        r.x,
        r.y,
        width,
        height,
        "middle",
        r.rotate ?? 0,
      ),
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
  const numenorLandmarkLabels = new Map<string, LabelOffset>();
  const timelinePartyLabels = new Map<string, LabelOffset>();
  const timelineFlareLabels = new Map<string, LabelOffset>();
  const questChoiceLabels = new Map<string, LabelOffset>();
  const tacticLabels = new Map<string, LabelOffset>();
  const visibleMoonPathIds = new Set<string>();
  const visibleMoonInscriptionIds = new Set<string>();
  const visibleDetailKeys = new Set<string>();

  const isSelectedLocation = (id: string) =>
    (selection?.kind === "location" && selection.id === id) ||
    questLocationId === id;

  // 3. Highest text priority: hovered/selected battle label & hovered/selected location labels
  if (showBattles) {
    for (const battle of BATTLES) {
      const selected =
        selection?.kind === "battle" && selection.id === battle.id;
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

  if (showNumenorLandmarks) {
    for (const lm of NUMENOR_LANDMARKS) {
      const r = 5.5 * pinScale;
      placer.addObstacle(
        createObstacleBox(
          `numenor-lm-pin:${lm.id}`,
          lm.coords.x,
          lm.coords.y,
          r,
          r,
        ),
      );
    }
  }

  // Place selected/hovered locations first, then remaining visible locations
  const orderedLocations = [
    ...BASE_MAP_LOCATIONS.filter(
      (l) => isSelectedLocation(l.id) || hoveredPinId === l.id,
    ),
    ...BASE_MAP_LOCATIONS.filter(
      (l) => !isSelectedLocation(l.id) && hoveredPinId !== l.id,
    ),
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
      preferredSide: getPreferredSide(LOCATION_LABEL_SIDE, loc.id, "bottom"),
      extraRadii: prioritized ? [0, 8, 16, 26] : [0, 8],
      ignoreObstacleIds: new Set([`pin:${loc.id}`]),
      allowFallback: prioritized,
    });
    if (placed) locationLabels.set(loc.id, placed);
  }

  if (showNumenorLandmarks) {
    const orderedLandmarks = [
      ...NUMENOR_LANDMARKS.filter(
        (lm) => isSelectedLocation(lm.id) || hoveredPinId === lm.id,
      ),
      ...NUMENOR_LANDMARKS.filter(
        (lm) => !isSelectedLocation(lm.id) && hoveredPinId !== lm.id,
      ),
    ];
    placePinSeries(placer, orderedLandmarks, numenorLandmarkLabels, {
      getKey: (lm) => lm.id,
      idPrefix: "numenor-lm",
      getText: (lm) => lm.name,
      getPoint: (lm) => lm.coords,
      pinScale: pinScale * 0.86,
      fontSize: 9.0,
      strokePad: 1.4,
      baseRadius: 9,
      getPreferredSide: (lm) =>
        getPreferredSide(NUMENOR_LANDMARK_SIDE, lm.id, "top"),
      extraRadii: [0, 6, 12],
    });
  }

  // 4. Active Overlay Labels
  if (timelineSnapshot) {
    placePinSeries(placer, timelineSnapshot.battleFlares, timelineFlareLabels, {
      getKey: (f) => f.battleId,
      idPrefix: "flare",
      getText: (f) => `⚔ ${f.name}`,
      getPoint: (f) => f.coords,
      pinScale,
      fontSize: 9,
      strokePad: 1.6,
      baseRadius: 22,
      extraRadii: [0, 10, 20],
    });
    placePinSeries(placer, timelinePartyInputs, timelinePartyLabels, {
      getKey: (p) => p.id,
      idPrefix: "party",
      getText: (p) => p.shortLabel,
      getPoint: (p) => p,
      pinScale,
      fontSize: 9,
      strokePad: 1.6,
      baseRadius: 15,
      getPreferredSide: (p) => p.preferredSide,
      extraRadii: [0, 9, 18],
    });
  }

  placePinSeries(placer, questChoiceInputs, questChoiceLabels, {
    getKey: (q) => q.id,
    idPrefix: "quest",
    getText: (q) => q.targetLabel,
    getPoint: (q) => q,
    pinScale,
    fontSize: 9.2,
    strokePad: 1.6,
    baseRadius: 13,
    extraRadii: [0, 9, 18],
  });

  if (battleTacticOverlay) {
    const { tactic, phaseIndex } = battleTacticOverlay;
    const phase = tactic.phases[clamp(phaseIndex, 0, tactic.phases.length - 1)];
    if (phase) {
      placePinSeries(placer, phase.maneuvers, tacticLabels, {
        getKey: (m) => m.id,
        idPrefix: "tactic",
        getText: (m) => m.label,
        getPoint: (m) => getManeuverAnchor(m.path),
        pinScale,
        fontSize: 7.8,
        baseRadius: 9,
        getPreferredSide: (_, idx) => (idx % 2 === 0 ? "top" : "bottom"),
        extraRadii: [0, 8, 16],
      });
    }
  }

  if (showPalantiri) {
    placePinSeries(placer, PALANTIRI, palantirLabels, {
      getKey: (s) => s.id,
      idPrefix: "palantir",
      getText: (s) => s.name,
      getPoint: (s) => s.coords,
      pinScale,
      fontSize: 9,
      strokePad: 1.6,
      baseRadius: 15,
      getPreferredSide: (s) =>
        getPreferredSide(PALANTIR_PREFERRED_SIDE, s.id, "top"),
    });
  }

  if (effectiveLitBeacons > 0) {
    placePinSeries(
      placer,
      BEACON_STATIONS.slice(
        0,
        Math.min(effectiveLitBeacons, BEACON_STATIONS.length),
      ),
      beaconLabels,
      {
        getKey: (b) => b.name,
        idPrefix: "beacon",
        getText: (b) => b.name,
        getPoint: (b) => b,
        pinScale: 1,
        fontSize: 8.5,
        baseRadius: 10,
        getPreferredSide: (_, idx) =>
          idx % 2 === 0 ? "top-right" : "bottom-left",
        extraRadii: [0, 8, 16, 24],
      },
    );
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
    placePinSeries(placer, RINGS_OF_POWER, ringLabels, {
      getKey: (r) => r.id,
      idPrefix: "ward",
      getText: (r) => r.name,
      getPoint: (r) => r.coords,
      pinScale,
      fontSize: 8.4,
      baseRadius: 14,
      getPreferredSide: (r) =>
        getPreferredSide(RING_PREFERRED_SIDE, r.id, "top"),
    });
  }

  let bannerLabel: LabelOffset | null = null;
  if (oathbreakersStage > 0) {
    placePinSeries(
      placer,
      OATHBREAKERS_STATIONS.slice(
        0,
        Math.min(oathbreakersStage, OATHBREAKERS_STATIONS.length),
      ),
      oathLabels,
      {
        getKey: (s) => s.id,
        idPrefix: "oath",
        getText: (s) => s.name,
        getPoint: (s) => s.coords,
        pinScale,
        fontSize: 8.4,
        baseRadius: 14.5,
        getPreferredSide: (s) =>
          getPreferredSide(OATH_PREFERRED_SIDE, s.id, "top"),
      },
    );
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
    placePinSeries(placer, GREAT_HORNS, hornLabels, {
      getKey: (h) => h.id,
      idPrefix: "horn",
      getText: (h) => h.name,
      getPoint: (h) => h.coords,
      pinScale,
      fontSize: 8.4,
      baseRadius: 14.5,
      getPreferredSide: (h) =>
        getPreferredSide(HORN_PREFERRED_SIDE, h.id, "top"),
    });
  }

  if (showDelvings) {
    placePinSeries(placer, DWARVEN_DELVINGS, delvingLabels, {
      getKey: (d) => d.id,
      idPrefix: "delving",
      getText: (d) => d.name,
      getPoint: (d) => d.coords,
      pinScale,
      fontSize: 8.4,
      baseRadius: 14.5,
      getPreferredSide: (d) =>
        getPreferredSide(DELVING_PREFERRED_SIDE, d.id, "top"),
    });
  }

  if (isMoon) {
    for (const pass of MOON_SECRET_PATHS) {
      const { width, height } = estimateSvgTextSize(
        pass.name,
        9.2,
        "body",
        0.04,
        1.5,
      );
      const box = createLabelBox(
        `moonPath:${pass.id}`,
        pass.labelX,
        pass.labelY,
        width,
        height,
        "middle",
      );
      if (placer.tryPlaceFixed(box)) visibleMoonPathIds.add(pass.id);
    }
    for (const insc of MOON_INSCRIPTIONS) {
      const { width, height } = estimateSvgTextSize(
        `✦ ${insc.text}`,
        8.6,
        "body",
        0.04,
        1.5,
      );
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
    numenorLandmarkLabels,
    timelinePartyLabels,
    timelineFlareLabels,
    questChoiceLabels,
    tacticLabels,
    occupiedBoxes: placer.getBoxes(),
  };
}

/** Resolves non-overlapping label offsets for animated moving units and shrines. */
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
  placePinSeries(placer, units, result, {
    getKey: (u) => u.id,
    idPrefix: "dyn",
    getText: (u) => u.text,
    getPoint: (u) => u,
    pinScale: (u) => u.scale,
    fontSize: (u) => u.fontSize,
    baseRadius: (u) => u.baseRadius,
    getPreferredSide: (u) => u.preferredSide ?? "top",
    extraRadii: [0, 8, 16],
  });
  return result;
}
