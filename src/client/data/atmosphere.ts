import type { AtlasToast, MapAtmosphere } from "./types.ts";

interface AtmospherePresetSpec {
  id: MapAtmosphere;
  label: string;
  shortLabel: string;
  subtitle: string;
  toastTitle: string;
  toastMessage: string;
  toastTone: AtlasToast["tone"];
}

export const ATMOSPHERE_PRESETS: AtmospherePresetSpec[] = [
  {
    id: "clear",
    label: "Clear Skies",
    shortLabel: "Clear",
    subtitle: "Crisp daylight parchment",
    toastTitle: "Clear Skies",
    toastMessage: "The clouds part over Middle-earth.",
    toastTone: "gold",
  },
  {
    id: "dawnless-day",
    label: "Dawnless Day",
    shortLabel: "Ash",
    subtitle: "Orodruin ash & gloom",
    toastTitle: "The Dawnless Day",
    toastMessage:
      "Warm soot-haze and drifting ash roll westward from Mount Doom.",
    toastTone: "crimson",
  },
  {
    id: "caradhras-snow",
    label: "Snows of Caradhras",
    shortLabel: "Snow",
    subtitle: "Mountain frost & drift",
    toastTitle: "Snows of Caradhras",
    toastMessage:
      "Silver frost and mountain snow drift across the Redhorn Pass.",
    toastTone: "moon",
  },
  {
    id: "helms-deep-storm",
    label: "Hornburg Storm",
    shortLabel: "Storm",
    subtitle: "Rain squalls & distant flash",
    toastTitle: "Storm of the Hornburg",
    toastMessage:
      "Night rain and sweeping squalls gather over the White Mountains.",
    toastTone: "moon",
  },
  {
    id: "lorien-starlight",
    label: "Starlight of Lórien",
    shortLabel: "Starlight",
    subtitle: "Mallorn gold & twilight",
    toastTitle: "Starlight of Lórien",
    toastMessage:
      "Soft Elven starlight and golden motes shimmer over Middle-earth.",
    toastTone: "gold",
  },
];

export const ATMOSPHERE_BY_ID = new Map<MapAtmosphere, AtmospherePresetSpec>(
  ATMOSPHERE_PRESETS.map((preset) => [preset.id, preset]),
);

export const ATMOSPHERE_IDS = new Set<string>(
  ATMOSPHERE_PRESETS.map((p) => p.id),
);

interface AtmosphereMote {
  x: number;
  y: number;
  r: number;
  delay: 0 | 1 | 2 | 3;
  variant: "a" | "b" | "c";
}

export const ATMOSPHERE_MOTES: readonly AtmosphereMote[] = [
  { x: 110, y: 120, r: 2.3, delay: 0, variant: "a" },
  { x: 245, y: 270, r: 1.8, delay: 1, variant: "b" },
  { x: 380, y: 150, r: 2.6, delay: 2, variant: "c" },
  { x: 520, y: 340, r: 2.0, delay: 3, variant: "a" },
  { x: 675, y: 185, r: 2.5, delay: 1, variant: "b" },
  { x: 815, y: 295, r: 1.9, delay: 0, variant: "c" },
  { x: 960, y: 140, r: 2.7, delay: 2, variant: "a" },
  { x: 1120, y: 260, r: 2.1, delay: 3, variant: "b" },
  { x: 1290, y: 165, r: 2.4, delay: 0, variant: "c" },
  { x: 1455, y: 310, r: 1.9, delay: 1, variant: "a" },
  { x: 175, y: 580, r: 2.4, delay: 2, variant: "b" },
  { x: 350, y: 745, r: 1.8, delay: 0, variant: "c" },
  { x: 540, y: 630, r: 2.6, delay: 3, variant: "a" },
  { x: 710, y: 820, r: 2.0, delay: 1, variant: "b" },
  { x: 885, y: 590, r: 2.5, delay: 2, variant: "c" },
  { x: 1045, y: 775, r: 1.9, delay: 0, variant: "a" },
  { x: 1220, y: 615, r: 2.6, delay: 3, variant: "b" },
  { x: 1410, y: 830, r: 2.2, delay: 1, variant: "c" },
  { x: 260, y: 940, r: 2.1, delay: 2, variant: "a" },
  { x: 640, y: 965, r: 2.4, delay: 0, variant: "b" },
  { x: 1140, y: 950, r: 2.0, delay: 3, variant: "c" },
];

interface AmbientDriftEllipsoid {
  x: number;
  y: number;
  rx: number;
  ry: number;
  rotate?: number;
  kind:
    | "ash-plume"
    | "mountain-wisp"
    | "mirkwood-haze"
    | "rauros-spray"
    | "shadow-wisp"
    | "barrow-fog"
    | "frost-drift"
    | "desert-haze";
  phase: 0 | 1 | 2;
}

interface AmbientMotePoint {
  x: number;
  y: number;
  r: number;
  kind:
    | "doom-ember"
    | "orthanc-smoke"
    | "lorien-mote"
    | "barad-ember"
    | "rivendell-mist"
    | "frost-glint"
    | "laketown-lantern"
    | "forge-spark"
    | "firefly"
    | "spider-eye";
  phase: 0 | 1 | 2 | 3;
}

interface AmbientSeaGlint {
  x: number;
  y: number;
  phase: 0 | 1 | 2 | 3;
}

interface AmbientSeabirdOrbit {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  dur: number;
  delay: number;
}

interface AmbientWindStreak {
  x: number;
  y: number;
  len: number;
  angleDeg: number;
  tone: "sand" | "steppe" | "grass";
  dur: number;
  delay: number;
}

export const AMBIENT_DRIFT_LAYERS: readonly AmbientDriftEllipsoid[] = [
  { x: 1216, y: 730, rx: 42, ry: 15, rotate: -10, kind: "ash-plume", phase: 0 },
  {
    x: 778,
    y: 298,
    rx: 32,
    ry: 10,
    rotate: -6,
    kind: "mountain-wisp",
    phase: 0,
  },
  { x: 774, y: 404, rx: 28, ry: 9, rotate: 4, kind: "mountain-wisp", phase: 1 },
  {
    x: 992,
    y: 432,
    rx: 46,
    ry: 22,
    rotate: -8,
    kind: "mirkwood-haze",
    phase: 2,
  },
  { x: 960, y: 637, rx: 6.5, ry: 3.6, kind: "rauros-spray", phase: 0 },
  {
    x: 985,
    y: 458,
    rx: 26,
    ry: 12,
    rotate: -12,
    kind: "shadow-wisp",
    phase: 1,
  },
  { x: 522, y: 388, rx: 34, ry: 13, rotate: 6, kind: "barrow-fog", phase: 2 },
  { x: 420, y: 76, rx: 48, ry: 12, rotate: -4, kind: "frost-drift", phase: 0 },
  { x: 1185, y: 978, rx: 52, ry: 16, rotate: 4, kind: "desert-haze", phase: 1 },
  { x: 672, y: 118, rx: 40, ry: 11, rotate: -6, kind: "frost-drift", phase: 1 },
  { x: 982, y: 142, rx: 44, ry: 11, rotate: 2, kind: "frost-drift", phase: 2 },
  {
    x: 1222,
    y: 128,
    rx: 46,
    ry: 12,
    rotate: -3,
    kind: "frost-drift",
    phase: 0,
  },
  {
    x: 1038,
    y: 958,
    rx: 56,
    ry: 18,
    rotate: -6,
    kind: "desert-haze",
    phase: 0,
  },
  {
    x: 1356,
    y: 1004,
    rx: 58,
    ry: 18,
    rotate: 5,
    kind: "desert-haze",
    phase: 2,
  },
  {
    x: 1462,
    y: 410,
    rx: 46,
    ry: 15,
    rotate: -8,
    kind: "desert-haze",
    phase: 1,
  },
  {
    x: 778,
    y: 382,
    rx: 28,
    ry: 10,
    rotate: -5,
    kind: "mountain-wisp",
    phase: 1,
  },
  { x: 425, y: 258, rx: 24, ry: 9, rotate: 4, kind: "barrow-fog", phase: 0 },
  { x: 554, y: 518, rx: 28, ry: 10, rotate: -8, kind: "barrow-fog", phase: 1 },
  { x: 672, y: 468, rx: 24, ry: 9, rotate: 5, kind: "barrow-fog", phase: 2 },
];

export const AMBIENT_REGIONAL_MOTES: readonly AmbientMotePoint[] = [
  { x: 1181, y: 730, r: 1.5, kind: "doom-ember", phase: 0 },
  { x: 1188, y: 727, r: 1.2, kind: "doom-ember", phase: 1 },
  { x: 1184, y: 724, r: 1.6, kind: "doom-ember", phase: 2 },
  { x: 1191, y: 732, r: 1.3, kind: "doom-ember", phase: 3 },
  { x: 741, y: 575, r: 2.6, kind: "orthanc-smoke", phase: 0 },
  { x: 744, y: 570, r: 3.4, kind: "orthanc-smoke", phase: 1 },
  { x: 747, y: 564, r: 4.1, kind: "orthanc-smoke", phase: 2 },
  { x: 830, y: 438, r: 1.5, kind: "lorien-mote", phase: 0 },
  { x: 846, y: 434, r: 1.3, kind: "lorien-mote", phase: 1 },
  { x: 854, y: 448, r: 1.6, kind: "lorien-mote", phase: 2 },
  { x: 836, y: 454, r: 1.3, kind: "lorien-mote", phase: 3 },
  { x: 1236, y: 707, r: 1.4, kind: "barad-ember", phase: 0 },
  { x: 1233, y: 711, r: 1.2, kind: "barad-ember", phase: 2 },
  { x: 716, y: 326, r: 1.4, kind: "rivendell-mist", phase: 0 },
  { x: 731, y: 323, r: 1.2, kind: "rivendell-mist", phase: 1 },
  { x: 721, y: 338, r: 1.3, kind: "rivendell-mist", phase: 3 },
  { x: 360, y: 74, r: 1.4, kind: "frost-glint", phase: 0 },
  { x: 472, y: 68, r: 1.2, kind: "frost-glint", phase: 2 },
  { x: 510, y: 96, r: 1.5, kind: "frost-glint", phase: 3 },
  { x: 1189, y: 250, r: 1.2, kind: "laketown-lantern", phase: 0 },
  { x: 1196, y: 255, r: 1.1, kind: "laketown-lantern", phase: 2 },
  { x: 664, y: 124, r: 1.3, kind: "frost-glint", phase: 1 },
  { x: 960, y: 146, r: 1.4, kind: "frost-glint", phase: 2 },
  { x: 1208, y: 132, r: 1.5, kind: "frost-glint", phase: 0 },
  { x: 1342, y: 198, r: 1.4, kind: "forge-spark", phase: 0 },
  { x: 1350, y: 204, r: 1.2, kind: "forge-spark", phase: 2 },
  { x: 314, y: 268, r: 1.3, kind: "forge-spark", phase: 1 },
  { x: 320, y: 274, r: 1.1, kind: "forge-spark", phase: 3 },
  { x: 478, y: 374, r: 1.4, kind: "firefly", phase: 0 },
  { x: 492, y: 386, r: 1.2, kind: "firefly", phase: 2 },
  { x: 814, y: 564, r: 1.4, kind: "firefly", phase: 1 },
  { x: 826, y: 580, r: 1.2, kind: "firefly", phase: 3 },
  { x: 1070, y: 734, r: 1.3, kind: "firefly", phase: 0 },
  { x: 1076, y: 758, r: 1.4, kind: "firefly", phase: 2 },
  { x: 1038, y: 324, r: 1.1, kind: "spider-eye", phase: 0 },
  { x: 1004, y: 304, r: 1.0, kind: "spider-eye", phase: 2 },
];

export const AMBIENT_SEA_GLINTS: readonly AmbientSeaGlint[] = [
  { x: 96, y: 310, phase: 0 },
  { x: 148, y: 435, phase: 1 },
  { x: 215, y: 585, phase: 2 },
  { x: 320, y: 745, phase: 3 },
  { x: 635, y: 892, phase: 1 },
  { x: 748, y: 890, phase: 0 },
  { x: 892, y: 924, phase: 2 },
  { x: 112, y: 186, phase: 3 },
  { x: 1384, y: 492, phase: 1 },
  { x: 1296, y: 842, phase: 2 },
];

export const AMBIENT_SEABIRDS: readonly AmbientSeabirdOrbit[] = [
  { cx: 214, cy: 368, rx: 18, ry: 9, dur: 19, delay: 0 },
  { cx: 146, cy: 520, rx: 22, ry: 11, dur: 23, delay: -6.4 },
  { cx: 272, cy: 716, rx: 19, ry: 10, dur: 21, delay: -11.2 },
  { cx: 696, cy: 874, rx: 24, ry: 10, dur: 18, delay: -4.1 },
  { cx: 834, cy: 902, rx: 20, ry: 9, dur: 22, delay: -9.5 },
];

export const AMBIENT_WIND_STREAKS: readonly AmbientWindStreak[] = [
  { x: 1020, y: 996, len: 26, angleDeg: -8, tone: "sand", dur: 11.4, delay: 0 },
  {
    x: 1272,
    y: 988,
    len: 28,
    angleDeg: -5,
    tone: "sand",
    dur: 13.2,
    delay: -4.8,
  },
  {
    x: 1438,
    y: 362,
    len: 24,
    angleDeg: -10,
    tone: "steppe",
    dur: 12.1,
    delay: -2.4,
  },
  {
    x: 1330,
    y: 616,
    len: 22,
    angleDeg: -7,
    tone: "steppe",
    dur: 10.8,
    delay: -6.2,
  },
  {
    x: 842,
    y: 618,
    len: 24,
    angleDeg: -6,
    tone: "grass",
    dur: 9.8,
    delay: -1.5,
  },
  {
    x: 586,
    y: 584,
    len: 22,
    angleDeg: -9,
    tone: "steppe",
    dur: 11.7,
    delay: -5.1,
  },
  {
    x: 422,
    y: 364,
    len: 18,
    angleDeg: -5,
    tone: "grass",
    dur: 10.6,
    delay: -3.3,
  },
];
