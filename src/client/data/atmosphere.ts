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

export interface AmbientDriftEllipsoid {
  id: string;
  x: number;
  y: number;
  rx: number;
  ry: number;
  rotate?: number;
  kind: "ash-plume" | "mountain-wisp" | "mirkwood-haze" | "rauros-spray";
  phase: 0 | 1 | 2;
}

export interface AmbientMotePoint {
  id: string;
  x: number;
  y: number;
  r: number;
  kind: "doom-ember" | "orthanc-smoke" | "lorien-mote";
  phase: 0 | 1 | 2 | 3;
}

export const AMBIENT_DRIFT_LAYERS: readonly AmbientDriftEllipsoid[] = [
  { id: "doom-ash-plume", x: 1216, y: 730, rx: 42, ry: 15, rotate: -10, kind: "ash-plume", phase: 0 },
  { id: "hithaeglir-wisp-north", x: 778, y: 298, rx: 32, ry: 10, rotate: -6, kind: "mountain-wisp", phase: 0 },
  { id: "hithaeglir-wisp-caradhras", x: 774, y: 404, rx: 28, ry: 9, rotate: 4, kind: "mountain-wisp", phase: 1 },
  { id: "mirkwood-haze", x: 992, y: 432, rx: 46, ry: 22, rotate: -8, kind: "mirkwood-haze", phase: 2 },
  { id: "rauros-mist", x: 960, y: 637, rx: 6.5, ry: 3.6, kind: "rauros-spray", phase: 0 },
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
];
