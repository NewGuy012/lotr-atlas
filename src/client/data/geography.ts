import type { Point } from "./types.ts";

export const MAP_WIDTH = 1600;
export const MAP_HEIGHT = 1100;

/** Main western landmass of Middle-earth (Forodwaith down through Haradwaith). */
export const MAIN_LANDMASS_PATH = [
  "M 1600 0 L 1600 1100 L 895 1100",
  "C 875 1055, 862 1012, 875 978",
  "C 892 948, 922 925, 920 886",
  "C 918 866, 938 855, 932 838",
  "C 886 854, 830 858, 770 842",
  "C 715 828, 672 795, 620 792",
  "C 582 790, 566 762, 576 734",
  "C 548 708, 495 688, 466 650",
  "C 442 618, 412 595, 374 568",
  "C 340 544, 336 508, 362 486",
  "C 342 454, 305 426, 268 416",
  "C 244 410, 232 392, 248 378",
  "C 276 362, 286 346, 272 332",
  "C 252 316, 224 306, 212 286",
  "C 202 268, 224 236, 240 202",
  "C 256 168, 244 134, 274 114",
  "C 312 90, 355 112, 398 118",
  "C 442 124, 488 94, 526 70",
  "C 562 46, 565 18, 560 0",
  "Z",
].join(" ");

export const ISLAND_PATHS = [
  "M 188 214 C 204 205, 220 218, 214 236 C 205 248, 182 238, 188 214 Z",
  "M 192 492 C 210 484, 224 498, 216 516 C 204 524, 186 510, 192 492 Z",
  "M 792 868 C 814 862, 834 878, 822 894 C 804 902, 782 886, 792 868 Z",
];

/** Concentric coastline wave lines along the western shore of Belegaer. */
export const COAST_RIPPLE_PATHS = [
  "M 205 152 C 188 205, 166 268, 198 320 C 228 352, 205 412, 250 452 C 308 492, 302 558, 354 598 C 404 635, 434 678, 528 730 C 542 786, 610 822, 695 846 C 768 874, 845 876, 895 865",
  "M 164 176 C 148 230, 134 295, 165 348 C 192 385, 174 440, 222 480 C 276 520, 272 586, 326 626 C 378 666, 405 708, 496 758 C 514 812, 588 852, 672 874 C 742 898, 825 908, 874 918",
];

export const INLAND_LAKES = [
  {
    name: "Lake Evendim",
    path: "M 412 246 C 428 236, 448 244, 444 266 C 438 282, 412 280, 406 264 Z",
  },
  {
    name: "Long Lake",
    path: "M 1184 242 C 1198 238, 1206 254, 1198 268 C 1188 274, 1178 260, 1184 242 Z",
  },
  {
    name: "Sea of Rhûn",
    path: "M 1340 448 C 1390 434, 1444 462, 1438 514 C 1432 556, 1378 574, 1342 548 C 1316 528, 1312 466, 1340 448 Z",
  },
  {
    name: "Sea of Núrnen",
    path: "M 1265 818 C 1308 806, 1350 820, 1346 846 C 1340 868, 1286 872, 1260 852 C 1246 842, 1248 824, 1265 818 Z",
  },
];

export const RIVER_PATHS: Array<{ name: string; path: string; width: number }> = [
  {
    name: "Anduin",
    width: 2.8,
    path: "M 852 192 C 858 265, 876 340, 868 415 C 864 465, 892 522, 924 574 C 948 612, 962 636, 982 678 C 1006 716, 1044 734, 1048 756 C 1046 792, 998 818, 956 838 C 940 845, 932 852, 932 862",
  },
  {
    name: "Brandywine",
    width: 2,
    path: "M 426 276 C 446 310, 466 340, 464 385 C 460 432, 412 478, 368 504",
  },
  {
    name: "Bruinen",
    width: 1.7,
    path: "M 758 312 C 736 326, 712 344, 678 372 C 636 402, 594 422, 558 450",
  },
  {
    name: "Greyflood",
    width: 2.1,
    path: "M 738 424 C 685 452, 622 480, 560 518 C 510 552, 482 595, 468 646",
  },
  {
    name: "Isen",
    width: 1.9,
    path: "M 744 584 C 724 622, 696 654, 646 680 C 602 702, 582 716, 574 736",
  },
  {
    name: "Entwash",
    width: 1.7,
    path: "M 824 574 C 862 608, 896 642, 950 662",
  },
  {
    name: "Celduin",
    width: 2,
    path: "M 1188 220 C 1196 270, 1236 332, 1282 384 C 1316 420, 1336 446, 1344 468",
  },
  {
    name: "Poros",
    width: 1.7,
    path: "M 1110 818 C 1074 824, 1025 832, 976 832",
  },
];

export const MORDOR_PLATEAU_PATH =
  "M 1102 672 L 1435 678 C 1452 752, 1446 838, 1425 882 L 1118 880 C 1094 824, 1090 732, 1102 672 Z";

export const DEAD_MARSHES_POINTS: Point[] = [
  { x: 1018, y: 632 },
  { x: 1034, y: 642 },
  { x: 1048, y: 636 },
  { x: 1026, y: 656 },
  { x: 1044, y: 660 },
  { x: 1060, y: 650 },
];

interface RidgeSegment {
  points: Point[];
  scale?: number;
  step?: number;
}

const MOUNTAIN_RIDGES: RidgeSegment[] = [
  // Ered Luin (Blue Mountains)
  { points: [{ x: 306, y: 158 }, { x: 320, y: 245 }, { x: 326, y: 318 }], scale: 0.9, step: 20 },
  { points: [{ x: 304, y: 382 }, { x: 324, y: 444 }, { x: 344, y: 472 }], scale: 0.85, step: 20 },
  // Hithaeglir (Misty Mountains)
  {
    points: [
      { x: 794, y: 162 },
      { x: 782, y: 238 },
      { x: 768, y: 325 },
      { x: 778, y: 416 },
      { x: 764, y: 495 },
      { x: 742, y: 572 },
    ],
    scale: 1.12,
    step: 21,
  },
  // Ered Mithrin (Grey Mountains)
  { points: [{ x: 822, y: 162 }, { x: 960, y: 156 }, { x: 1138, y: 152 }], scale: 0.92, step: 22 },
  // Iron Hills & Lonely Mountain
  { points: [{ x: 1295, y: 208 }, { x: 1365, y: 214 }], scale: 0.85, step: 22 },
  { points: [{ x: 1185, y: 214 }, { x: 1185, y: 214 }], scale: 1.28, step: 30 },
  // Ered Nimrais (White Mountains)
  {
    points: [
      { x: 632, y: 716 },
      { x: 732, y: 696 },
      { x: 842, y: 702 },
      { x: 942, y: 722 },
      { x: 1008, y: 744 },
    ],
    scale: 1.05,
    step: 22,
  },
  // Ered Lithui (Ash Mountains - North Mordor)
  { points: [{ x: 1106, y: 668 }, { x: 1265, y: 672 }, { x: 1445, y: 676 }], scale: 0.98, step: 22 },
  // Ephel Dúath (Mountains of Shadow - West & South Mordor)
  {
    points: [
      { x: 1098, y: 676 },
      { x: 1096, y: 760 },
      { x: 1108, y: 845 },
      { x: 1126, y: 884 },
      { x: 1295, y: 886 },
      { x: 1425, y: 882 },
    ],
    scale: 0.96,
    step: 22,
  },
];

export interface MountainGlyph {
  x: number;
  y: number;
  scale: number;
}

/** Expand mountain ridge polylines into evenly spaced hand-inked peak glyphs. */
export const MOUNTAIN_GLYPHS: MountainGlyph[] = MOUNTAIN_RIDGES.flatMap((ridge) => {
  const step = ridge.step ?? 22;
  const baseScale = ridge.scale ?? 1;
  const glyphs: MountainGlyph[] = [];
  if (ridge.points.length === 1) {
    const p = ridge.points[0]!;
    return [{ x: p.x, y: p.y, scale: baseScale }];
  }
  for (let i = 0; i < ridge.points.length - 1; i++) {
    const a = ridge.points[i]!;
    const b = ridge.points[i + 1]!;
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const count = Math.max(1, Math.round(dist / step));
    for (let j = 0; j <= count; j++) {
      if (i > 0 && j === 0) continue;
      const t = j / count;
      const jitter = ((i * 7 + j * 13) % 5) - 2;
      glyphs.push({
        x: a.x + (b.x - a.x) * t + jitter,
        y: a.y + (b.y - a.y) * t + (jitter % 2),
        scale: baseScale * (0.9 + ((i + j) % 3) * 0.1),
      });
    }
  }
  return glyphs;
});

interface ForestZone {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  density: number;
  seed: number;
}

const FOREST_ZONES: ForestZone[] = [
  // Old Forest
  { cx: 484, cy: 368, rx: 24, ry: 22, density: 14, seed: 3 },
  // Trollshaws
  { cx: 662, cy: 326, rx: 32, ry: 20, density: 16, seed: 7 },
  // Lothlórien
  { cx: 842, cy: 446, rx: 28, ry: 22, density: 16, seed: 11 },
  // Fangorn Forest
  { cx: 816, cy: 572, rx: 36, ry: 34, density: 26, seed: 17 },
  // Mirkwood (North & South)
  { cx: 1035, cy: 268, rx: 72, ry: 55, density: 58, seed: 23 },
  { cx: 1020, cy: 378, rx: 58, ry: 68, density: 54, seed: 31 },
  { cx: 994, cy: 454, rx: 34, ry: 24, density: 18, seed: 41 },
  // Ithilien
  { cx: 1072, cy: 734, rx: 14, ry: 42, density: 16, seed: 53 },
];

export interface TreeGlyph {
  x: number;
  y: number;
  scale: number;
}

/** Deterministic golden-angle phyllotaxis scattering for crisp forest canopy clusters. */
export const FOREST_TREES: TreeGlyph[] = FOREST_ZONES.flatMap((zone) => {
  const trees: TreeGlyph[] = [];
  const goldenAngle = 2.3999632;
  for (let i = 0; i < zone.density; i++) {
    const r = Math.sqrt((i + 0.5) / zone.density);
    const theta = i * goldenAngle + zone.seed;
    trees.push({
      x: Math.round((zone.cx + Math.cos(theta) * zone.rx * r) * 10) / 10,
      y: Math.round((zone.cy + Math.sin(theta) * zone.ry * r) * 10) / 10,
      scale: 0.78 + ((i + zone.seed) % 4) * 0.1,
    });
  }
  return trees;
});

/** The seven Beacons of Gondor along the Ered Nimrais ridge. */
export const BEACON_POINTS: Point[] = [
  { x: 1002, y: 738 },
  { x: 978, y: 728 },
  { x: 952, y: 720 },
  { x: 928, y: 712 },
  { x: 904, y: 703 },
  { x: 882, y: 694 },
  { x: 866, y: 686 },
];

export interface MapRegionLabel {
  text: string;
  x: number;
  y: number;
  size: number;
  rotate?: number;
  sea?: boolean;
}

export const REGION_LABELS: MapRegionLabel[] = [
  { text: "BELEGAER", x: 128, y: 585, size: 22, rotate: -72, sea: true },
  { text: "The Great Sea", x: 162, y: 605, size: 13, rotate: -72, sea: true },
  { text: "FORODWAITH", x: 430, y: 74, size: 14 },
  { text: "LINDON", x: 282, y: 240, size: 14 },
  { text: "THE SHIRE", x: 422, y: 318, size: 12 },
  { text: "ERIADOR", x: 560, y: 425, size: 20 },
  { text: "ENEDWAITH", x: 552, y: 598, size: 14 },
  { text: "RHOVANION", x: 1068, y: 334, size: 20 },
  { text: "Mirkwood", x: 1030, y: 300, size: 14 },
  { text: "ROHAN", x: 848, y: 638, size: 18 },
  { text: "GONDOR", x: 878, y: 782, size: 20 },
  { text: "MORDOR", x: 1265, y: 785, size: 22 },
  { text: "HARADWAITH", x: 1075, y: 985, size: 18 },
  { text: "RHÛN", x: 1385, y: 382, size: 17 },
];
