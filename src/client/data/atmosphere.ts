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
    toastMessage: "Warm soot-haze and drifting ash roll westward from Mount Doom.",
    toastTone: "crimson",
  },
  {
    id: "caradhras-snow",
    label: "Snows of Caradhras",
    shortLabel: "Snow",
    subtitle: "Mountain frost & drift",
    toastTitle: "Snows of Caradhras",
    toastMessage: "Silver frost and mountain snow drift across the Redhorn Pass.",
    toastTone: "moon",
  },
  {
    id: "helms-deep-storm",
    label: "Hornburg Storm",
    shortLabel: "Storm",
    subtitle: "Rain squalls & distant flash",
    toastTitle: "Storm of the Hornburg",
    toastMessage: "Night rain and sweeping squalls gather over the White Mountains.",
    toastTone: "moon",
  },
  {
    id: "lorien-starlight",
    label: "Starlight of Lórien",
    shortLabel: "Starlight",
    subtitle: "Mallorn gold & twilight",
    toastTitle: "Starlight of Lórien",
    toastMessage: "Soft Elven starlight and golden motes shimmer over Middle-earth.",
    toastTone: "gold",
  },
];

export const ATMOSPHERE_BY_ID = new Map<MapAtmosphere, AtmospherePresetSpec>(
  ATMOSPHERE_PRESETS.map((preset) => [preset.id, preset]),
);

export const ATMOSPHERE_IDS = new Set<string>(ATMOSPHERE_PRESETS.map((p) => p.id));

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
  id: string;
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
  id: string;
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
    | "laketown-lantern";
  phase: 0 | 1 | 2 | 3;
}

interface AmbientSeaGlint {
  id: string;
  x: number;
  y: number;
  phase: 0 | 1 | 2 | 3;
}

export const AMBIENT_DRIFT_LAYERS: readonly AmbientDriftEllipsoid[] = [
  { id: "doom-ash-plume", x: 1216, y: 730, rx: 42, ry: 15, rotate: -10, kind: "ash-plume", phase: 0 },
  { id: "hithaeglir-wisp-north", x: 778, y: 298, rx: 32, ry: 10, rotate: -6, kind: "mountain-wisp", phase: 0 },
  { id: "hithaeglir-wisp-caradhras", x: 774, y: 404, rx: 28, ry: 9, rotate: 4, kind: "mountain-wisp", phase: 1 },
  { id: "mirkwood-haze", x: 992, y: 432, rx: 46, ry: 22, rotate: -8, kind: "mirkwood-haze", phase: 2 },
  { id: "rauros-mist", x: 960, y: 637, rx: 6.5, ry: 3.6, kind: "rauros-spray", phase: 0 },
  { id: "dol-guldur-wisp", x: 985, y: 458, rx: 26, ry: 12, rotate: -12, kind: "shadow-wisp", phase: 1 },
  { id: "barrow-downs-fog", x: 522, y: 388, rx: 34, ry: 13, rotate: 6, kind: "barrow-fog", phase: 2 },
  { id: "forodwaith-frost-drift", x: 420, y: 76, rx: 48, ry: 12, rotate: -4, kind: "frost-drift", phase: 0 },
  { id: "harad-heat-haze", x: 1185, y: 978, rx: 52, ry: 16, rotate: 4, kind: "desert-haze", phase: 1 },
];

export const AMBIENT_REGIONAL_MOTES: readonly AmbientMotePoint[] = [
  { id: "doom-ember-1", x: 1181, y: 730, r: 1.5, kind: "doom-ember", phase: 0 },
  { id: "doom-ember-2", x: 1188, y: 727, r: 1.2, kind: "doom-ember", phase: 1 },
  { id: "doom-ember-3", x: 1184, y: 724, r: 1.6, kind: "doom-ember", phase: 2 },
  { id: "doom-ember-4", x: 1191, y: 732, r: 1.3, kind: "doom-ember", phase: 3 },
  { id: "orthanc-smoke-1", x: 741, y: 575, r: 2.6, kind: "orthanc-smoke", phase: 0 },
  { id: "orthanc-smoke-2", x: 744, y: 570, r: 3.4, kind: "orthanc-smoke", phase: 1 },
  { id: "orthanc-smoke-3", x: 747, y: 564, r: 4.1, kind: "orthanc-smoke", phase: 2 },
  { id: "lorien-mote-1", x: 830, y: 438, r: 1.5, kind: "lorien-mote", phase: 0 },
  { id: "lorien-mote-2", x: 846, y: 434, r: 1.3, kind: "lorien-mote", phase: 1 },
  { id: "lorien-mote-3", x: 854, y: 448, r: 1.6, kind: "lorien-mote", phase: 2 },
  { id: "lorien-mote-4", x: 836, y: 454, r: 1.3, kind: "lorien-mote", phase: 3 },
  { id: "barad-dur-ember-1", x: 1236, y: 707, r: 1.4, kind: "barad-ember", phase: 0 },
  { id: "barad-dur-ember-2", x: 1233, y: 711, r: 1.2, kind: "barad-ember", phase: 2 },
  { id: "rivendell-mist-1", x: 716, y: 326, r: 1.4, kind: "rivendell-mist", phase: 0 },
  { id: "rivendell-mist-2", x: 731, y: 323, r: 1.2, kind: "rivendell-mist", phase: 1 },
  { id: "rivendell-mist-3", x: 721, y: 338, r: 1.3, kind: "rivendell-mist", phase: 3 },
  { id: "frost-glint-1", x: 360, y: 74, r: 1.4, kind: "frost-glint", phase: 0 },
  { id: "frost-glint-2", x: 472, y: 68, r: 1.2, kind: "frost-glint", phase: 2 },
  { id: "frost-glint-3", x: 510, y: 96, r: 1.5, kind: "frost-glint", phase: 3 },
  { id: "laketown-lantern-1", x: 1189, y: 250, r: 1.2, kind: "laketown-lantern", phase: 0 },
  { id: "laketown-lantern-2", x: 1196, y: 255, r: 1.1, kind: "laketown-lantern", phase: 2 },
];

export const AMBIENT_SEA_GLINTS: readonly AmbientSeaGlint[] = [
  { id: "belegaer-north", x: 96, y: 310, phase: 0 },
  { id: "belegaer-mid", x: 148, y: 435, phase: 1 },
  { id: "belegaer-west", x: 215, y: 585, phase: 2 },
  { id: "belegaer-south", x: 320, y: 745, phase: 3 },
  { id: "belfalas-glint", x: 635, y: 892, phase: 1 },
];
