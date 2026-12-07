import type { AtlasToast, MapAtmosphere } from "./types.ts";

export interface AtmospherePresetSpec {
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

export interface AtmosphereMote {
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
