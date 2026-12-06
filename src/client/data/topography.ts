import type { Point } from "./types.ts";

export interface BiomeWash {
  id: string;
  path: string;
  fill: string;
  opacity: number;
}

/** Soft mineral-tint terrain washes clipped to the continent coastline. */
export const BIOME_WASHES: BiomeWash[] = [
  // Forodwaith northern frost & ice shelf
  {
    id: "forodwaith-frost",
    path: "M 240 0 L 1590 0 L 1590 120 C 1340 132, 1080 126, 860 124 C 690 122, 540 138, 390 134 C 310 132, 240 116, 240 0 Z",
    fill: "#d9e0dc",
    opacity: 0.45,
  },
  // The Shire & Bree-land fertile green-gold valleys
  {
    id: "shire-pastures",
    path: "M 362 300 C 406 284, 474 290, 538 314 C 558 346, 544 398, 490 418 C 430 436, 374 412, 356 362 Z",
    fill: "#b2bf7e",
    opacity: 0.34,
  },
  // Dunland & Enedwaith moors
  {
    id: "enedwaith-moors",
    path: "M 480 510 C 564 494, 668 500, 720 554 C 728 606, 688 666, 616 690 C 546 706, 484 654, 466 588 Z",
    fill: "#b9a47e",
    opacity: 0.28,
  },
  // Rohan grasslands (Westemnet, Eastemnet, The Wold)
  {
    id: "rohan-steppe",
    path: "M 754 532 C 836 520, 920 536, 948 594 C 966 646, 942 696, 864 698 C 788 698, 742 664, 738 604 Z",
    fill: "#c5bd7c",
    opacity: 0.34,
  },
  // The Brown Lands & Dagorlad scoured plains
  {
    id: "brown-lands-dagorlad",
    path: "M 924 494 C 1004 484, 1110 512, 1138 584 C 1148 634, 1094 666, 1020 658 C 962 650, 932 598, 924 494 Z",
    fill: "#998764",
    opacity: 0.3,
  },
  // Gondor coastal plains & vales (Anfalas, Lebennin, Pelennor)
  {
    id: "gondor-vales",
    path: "M 588 738 C 708 712, 876 716, 1034 756 C 1044 804, 976 854, 868 854 C 742 856, 612 818, 560 778 Z",
    fill: "#b2bc82",
    opacity: 0.28,
  },
  // Mordor volcanic ash & soot basin
  {
    id: "mordor-basin",
    path: "M 1096 668 C 1220 662, 1348 666, 1456 676 C 1482 752, 1474 844, 1446 894 C 1338 900, 1222 898, 1112 892 C 1086 828, 1086 736, 1096 668 Z",
    fill: "#6b5442",
    opacity: 0.38,
  },
  // Plateau of Gorgoroth inner volcanic ash shelf
  {
    id: "gorgoroth-ash",
    path: "M 1114 682 C 1200 680, 1286 684, 1356 692 C 1384 726, 1378 784, 1334 806 C 1260 810, 1184 808, 1126 802 C 1106 768, 1104 714, 1114 682 Z",
    fill: "#4a372a",
    opacity: 0.32,
  },
  // Nûrn greener volcanic-soil basin
  {
    id: "nurn-basin",
    path: "M 1172 806 C 1252 798, 1358 802, 1412 832 C 1418 864, 1372 882, 1278 880 C 1196 878, 1154 846, 1172 806 Z",
    fill: "#858458",
    opacity: 0.28,
  },
  // South Gondor & Near Harad arid sand desert
  {
    id: "harad-sands",
    path: "M 910 886 C 1040 874, 1280 886, 1590 894 L 1590 1096 L 888 1096 C 896 1018, 916 948, 910 886 Z",
    fill: "#cfa86e",
    opacity: 0.35,
  },
  // Rhûn eastern tawny steppes
  {
    id: "rhun-steppe",
    path: "M 1218 282 C 1338 256, 1492 276, 1586 334 L 1586 646 C 1468 656, 1316 636, 1246 576 C 1192 522, 1184 366, 1218 282 Z",
    fill: "#c5ac7a",
    opacity: 0.26,
  },
];

export interface ElevationContour {
  path: string;
  tier: 1 | 2 | 3 | 4;
  fill: string;
  fillOpacity: number;
  strokeOpacity: number;
}

/**
 * Organic, river-indented stepped hypsometric elevation contours defining
 * Middle-earth's highlands, mountain massifs, saddles, plateaus, and passes.
 */
export const ELEVATION_CONTOURS: ElevationContour[] = [
  // ── Ered Luin (Blue Mountains - indented along Lune tributaries) ──
  {
    tier: 1,
    path: "M 288 134 C 310 130, 326 154, 336 184 C 344 206, 330 228, 338 256 C 344 282, 338 308, 326 326 C 308 332, 294 316, 292 288 C 296 254, 280 228, 286 196 C 292 172, 282 148, 288 134 Z",
    fill: "#9f7f56",
    fillOpacity: 0.13,
    strokeOpacity: 0.24,
  },
  {
    tier: 2,
    path: "M 296 148 C 314 148, 324 176, 328 212 C 330 248, 332 286, 324 314 C 310 318, 300 296, 300 264 C 302 228, 292 186, 296 148 Z",
    fill: "#85633d",
    fillOpacity: 0.15,
    strokeOpacity: 0.26,
  },
  {
    tier: 1,
    path: "M 282 372 C 304 364, 322 384, 334 410 C 348 434, 362 456, 356 476 C 340 488, 318 468, 300 442 C 284 418, 272 392, 282 372 Z",
    fill: "#9f7f56",
    fillOpacity: 0.13,
    strokeOpacity: 0.22,
  },

  // ── Eriador Uplands (Evendim Hills, North Downs, Weather Hills, Barrow-downs, Shire Green Hills) ──
  {
    tier: 1,
    path: "M 366 202 C 386 188, 412 192, 428 208 C 436 226, 420 240, 398 244 C 378 246, 362 224, 366 202 Z",
    fill: "#a88b62",
    fillOpacity: 0.12,
    strokeOpacity: 0.22,
  },
  {
    tier: 1,
    path: "M 472 246 C 498 234, 534 234, 566 248 C 580 260, 568 274, 542 272 C 516 270, 488 274, 472 260 Z",
    fill: "#a88b62",
    fillOpacity: 0.12,
    strokeOpacity: 0.21,
  },
  {
    tier: 1,
    path: "M 574 264 C 594 258, 608 282, 608 312 C 608 334, 594 344, 580 334 C 572 316, 566 286, 574 264 Z",
    fill: "#9f7f56",
    fillOpacity: 0.14,
    strokeOpacity: 0.24,
  },
  {
    tier: 1,
    path: "M 492 368 C 514 358, 542 366, 568 380 C 582 394, 566 406, 540 402 C 518 398, 496 392, 492 368 Z",
    fill: "#a88b62",
    fillOpacity: 0.12,
    strokeOpacity: 0.2,
  },
  {
    tier: 1,
    path: "M 384 346 C 404 340, 424 350, 434 366 C 424 378, 396 376, 382 362 Z",
    fill: "#999e6b",
    fillOpacity: 0.12,
    strokeOpacity: 0.18,
  },

  // ── Angmar, Mount Gundabad & Ered Mithrin (carved around Langwell & Forest River) ──
  {
    tier: 1,
    path: "M 616 148 C 652 126, 704 124, 754 134 C 786 138, 822 142, 858 140 C 942 134, 1036 132, 1134 138 C 1184 142, 1222 146, 1226 164 C 1210 180, 1152 178, 1084 176 C 986 176, 898 178, 836 182 C 804 170, 774 174, 748 182 C 708 174, 654 182, 616 164 Z",
    fill: "#9f7f56",
    fillOpacity: 0.13,
    strokeOpacity: 0.22,
  },
  {
    tier: 2,
    path: "M 632 152 C 668 134, 718 134, 764 144 C 798 150, 844 148, 898 146 C 986 144, 1078 142, 1156 150 C 1164 162, 1110 166, 1024 166 C 928 166, 848 168, 794 174 C 756 160, 710 156, 668 162 C 646 164, 634 160, 632 152 Z",
    fill: "#85633d",
    fillOpacity: 0.15,
    strokeOpacity: 0.25,
  },

  // ── Hithaeglir (Misty Mountains) — 4 Undulating River-Carved Strata ──
  {
    tier: 1,
    path: "M 762 162 C 808 158, 820 208, 808 262 C 802 292, 816 322, 804 352 C 794 378, 812 406, 806 438 C 800 472, 796 508, 778 544 C 768 568, 756 592, 732 590 C 712 584, 720 548, 728 518 C 736 488, 706 462, 716 426 C 724 398, 742 368, 742 332 C 742 302, 722 274, 738 242 C 750 214, 748 182, 762 162 Z",
    fill: "#a5865d",
    fillOpacity: 0.14,
    strokeOpacity: 0.22,
  },
  {
    tier: 2,
    path: "M 772 168 C 804 170, 808 218, 798 272 C 794 302, 802 336, 794 366 C 788 394, 798 424, 792 456 C 786 488, 778 524, 762 562 C 748 580, 730 572, 734 544 C 740 508, 746 474, 744 434 C 742 396, 752 356, 754 316 C 756 276, 756 218, 772 168 Z",
    fill: "#8f6d45",
    fillOpacity: 0.15,
    strokeOpacity: 0.24,
  },
  {
    tier: 3,
    path: "M 782 174 C 798 182, 798 232, 788 286 C 784 318, 790 356, 784 392 C 782 426, 784 468, 772 512 C 764 538, 756 562, 744 562 C 738 552, 744 518, 752 480 C 758 438, 760 392, 760 344 C 764 294, 768 226, 782 174 Z",
    fill: "#755533",
    fillOpacity: 0.16,
    strokeOpacity: 0.26,
  },
  {
    tier: 4,
    path: "M 766 398 C 784 394, 792 418, 786 444 C 778 464, 760 458, 762 426 Z",
    fill: "#5e4124",
    fillOpacity: 0.16,
    strokeOpacity: 0.25,
  },

  // ── Erebor (Lonely Mountain) & Iron Hills ──
  {
    tier: 1,
    path: "M 1152 214 C 1166 190, 1188 184, 1208 194 C 1220 208, 1214 228, 1192 232 C 1170 236, 1154 228, 1152 214 Z",
    fill: "#a5865d",
    fillOpacity: 0.15,
    strokeOpacity: 0.24,
  },
  {
    tier: 2,
    path: "M 1166 212 C 1176 194, 1196 194, 1204 214 C 1198 226, 1172 226, 1166 212 Z",
    fill: "#7c5b37",
    fillOpacity: 0.17,
    strokeOpacity: 0.28,
  },
  {
    tier: 1,
    path: "M 1268 208 C 1296 186, 1344 178, 1384 194 C 1408 206, 1412 226, 1388 232 C 1354 234, 1308 230, 1272 224 Z",
    fill: "#9f7f56",
    fillOpacity: 0.14,
    strokeOpacity: 0.24,
  },
  {
    tier: 2,
    path: "M 1286 208 C 1312 190, 1356 188, 1384 204 C 1396 214, 1384 224, 1354 222 C 1326 220, 1302 222, 1286 208 Z",
    fill: "#85633d",
    fillOpacity: 0.15,
    strokeOpacity: 0.26,
  },

  // ── Emyn Duir (Mountains of Mirkwood), The Wold & Emyn Muil ──
  {
    tier: 1,
    path: "M 1004 396 C 1026 380, 1060 382, 1076 400 C 1078 418, 1044 424, 1018 418 C 1004 414, 998 406, 1004 396 Z",
    fill: "#8c6d45",
    fillOpacity: 0.15,
    strokeOpacity: 0.22,
  },
  {
    tier: 1,
    path: "M 858 548 C 886 534, 916 544, 922 568 C 912 586, 874 584, 856 566 Z",
    fill: "#a88b62",
    fillOpacity: 0.13,
    strokeOpacity: 0.2,
  },
  {
    tier: 1,
    path: "M 920 584 C 946 572, 982 578, 1000 604 C 1008 628, 992 648, 968 644 C 944 642, 924 624, 920 584 Z",
    fill: "#96764d",
    fillOpacity: 0.16,
    strokeOpacity: 0.26,
  },
  {
    tier: 2,
    path: "M 928 594 C 950 586, 982 592, 992 616 C 990 634, 964 636, 940 628 C 930 618, 926 604, 928 594 Z",
    fill: "#7c5b37",
    fillOpacity: 0.16,
    strokeOpacity: 0.24,
  },

  // ── Ered Nimrais (White Mountains) & Gondor Southern Spurs ──
  {
    tier: 1,
    path: "M 578 724 C 632 694, 706 678, 788 678 C 864 680, 944 692, 1004 718 C 1028 730, 1032 748, 1018 756 C 974 762, 926 750, 868 746 C 804 742, 744 742, 682 746 C 636 750, 594 754, 578 736 Z",
    fill: "#a5865d",
    fillOpacity: 0.15,
    strokeOpacity: 0.23,
  },
  {
    tier: 2,
    path: "M 596 724 C 654 696, 732 684, 816 686 C 892 690, 960 706, 1006 730 C 1018 742, 1010 752, 988 748 C 932 740, 868 734, 798 730 C 734 728, 668 738, 616 736 C 598 734, 592 730, 596 724 Z",
    fill: "#8f6d45",
    fillOpacity: 0.16,
    strokeOpacity: 0.26,
  },
  {
    tier: 3,
    path: "M 624 720 C 682 698, 756 690, 838 694 C 906 700, 968 718, 998 738 C 986 744, 932 732, 866 724 C 796 718, 728 720, 664 728 C 636 730, 618 726, 624 720 Z",
    fill: "#755533",
    fillOpacity: 0.17,
    strokeOpacity: 0.28,
  },
  {
    tier: 1,
    path: "M 664 764 C 688 748, 724 748, 742 766 C 736 784, 692 786, 668 776 Z",
    fill: "#9f7f56",
    fillOpacity: 0.13,
    strokeOpacity: 0.22,
  },
  {
    tier: 1,
    path: "M 740 802 C 760 790, 788 798, 788 820 C 778 836, 748 832, 740 816 Z",
    fill: "#9f7f56",
    fillOpacity: 0.13,
    strokeOpacity: 0.22,
  },

  // ── Mordor Mountain Rampart (organic curved corners), Udûn & Orodruin Cone ──
  {
    tier: 1,
    path: "M 1084 676 C 1088 654, 1118 650, 1168 652 C 1258 654, 1368 658, 1456 666 C 1474 674, 1472 706, 1466 756 C 1460 818, 1458 872, 1436 894 C 1396 904, 1284 902, 1164 898 C 1122 896, 1102 884, 1094 846 C 1082 786, 1078 720, 1084 676 Z",
    fill: "#7f6346",
    fillOpacity: 0.12,
    strokeOpacity: 0.22,
  },
  {
    tier: 2,
    path: "M 1094 680 C 1098 662, 1128 660, 1184 662 C 1272 664, 1372 668, 1444 676 C 1456 688, 1454 736, 1448 796 C 1442 848, 1438 878, 1416 888 C 1364 894, 1264 892, 1162 888 C 1128 886, 1112 874, 1104 838 C 1092 784, 1090 724, 1094 680 Z",
    fill: "#664d36",
    fillOpacity: 0.14,
    strokeOpacity: 0.26,
  },
  // Udûn caldera valley
  {
    tier: 2,
    path: "M 1104 674 C 1134 670, 1152 684, 1146 702 C 1134 714, 1106 708, 1102 692 Z",
    fill: "#533d29",
    fillOpacity: 0.18,
    strokeOpacity: 0.28,
  },
  // Mount Doom (Orodruin) concentric volcanic crater rings
  {
    tier: 2,
    path: "M 1148 736 C 1158 710, 1208 710, 1220 736 C 1212 764, 1158 764, 1148 736 Z",
    fill: "#5e3d28",
    fillOpacity: 0.22,
    strokeOpacity: 0.3,
  },
  {
    tier: 3,
    path: "M 1164 736 C 1170 720, 1198 720, 1206 736 C 1200 752, 1170 752, 1164 736 Z",
    fill: "#4a2a1a",
    fillOpacity: 0.24,
    strokeOpacity: 0.34,
  },

  // ── Eastern Rhûn Hills & Southern Harad Uplands ──
  {
    tier: 1,
    path: "M 1454 484 C 1488 474, 1524 516, 1522 578 C 1508 602, 1472 578, 1458 532 Z",
    fill: "#9f7f56",
    fillOpacity: 0.13,
    strokeOpacity: 0.22,
  },
  {
    tier: 1,
    path: "M 1148 914 C 1212 900, 1308 904, 1356 928 C 1348 952, 1232 954, 1158 938 Z",
    fill: "#9f7f56",
    fillOpacity: 0.13,
    strokeOpacity: 0.2,
  },
];

/**
 * Pen-and-ink slope hachures along cliffs, escarpments, downs, and river gorges.
 */
export const ESCARPMENT_HACHURES: string[] = [
  // Emyn Muil steep western and eastern gorge walls
  "M 936 592 l -7 6 M 940 600 l -8 5 M 944 608 l -8 4 M 946 618 l -7 3",
  "M 976 596 l 8 5 M 980 606 l 8 4 M 984 616 l 8 4 M 982 626 l 8 5",
  // Falls of Rauros & Sarn Gebir whitewater & cliff ticks
  "M 956 638 h 14 M 958 642 h 12 M 960 646 h 9",
  // Weather Hills & Barrow-downs ridge brows
  "M 588 278 l 7 3 M 591 288 l 7 3 M 593 298 l 7 3 M 595 310 l 7 3",
  "M 508 378 l 2 6 M 520 382 l 2 6 M 534 386 l 2 6 M 548 390 l 2 6",
  // Udûn & Carach Angren inner crater rim
  "M 1112 698 l 4 6 M 1122 702 l 3 6 M 1132 700 l 2 6 M 1142 694 l -2 6",
  // Plateau of Gorgoroth escarpment edge & Morgai ridge
  "M 1126 734 l 8 1 M 1126 746 l 8 1 M 1127 758 l 8 1 M 1127 770 l 8 1 M 1126 782 l 8 1",
  "M 1152 802 l 2 7 M 1176 804 l 2 7 M 1204 804 l 2 7 M 1236 805 l 2 7 M 1272 805 l 2 7 M 1308 803 l 2 7",
  // Mount Mindolluin steep prow behind Minas Tirith
  "M 1004 742 l 7 3 M 1006 748 l 7 3 M 1002 754 l 7 3",
  // Ered Nimrais southern cliffs & Gorge of the Isen
  "M 660 720 l 3 7 M 692 714 l 3 7 M 728 708 l 3 7 M 768 706 l 3 7 M 812 710 l 3 7 M 860 714 l 3 7 M 912 722 l 3 7",
  "M 730 604 l -6 4 M 722 618 l -6 4 M 712 630 l -6 4",
  // Ras Morthil (Andrast) sea cliffs
  "M 514 756 l -5 4 M 508 764 l -6 2 M 508 772 l -5 -3 M 522 778 l -4 -5",
];

export interface WetlandCluster {
  name: string;
  points: Point[];
}

/** Traditional cartographic marsh reeds and water pools across Middle-earth fens. */
export const WETLAND_CLUSTERS: WetlandCluster[] = [
  {
    name: "Midgewater Marshes",
    points: [
      { x: 544, y: 334 },
      { x: 556, y: 330 },
      { x: 562, y: 340 },
      { x: 550, y: 344 },
    ],
  },
  {
    name: "Swanfleet (Nîn-in-Eilph)",
    points: [
      { x: 654, y: 462 },
      { x: 668, y: 470 },
      { x: 682, y: 462 },
      { x: 672, y: 478 },
      { x: 692, y: 472 },
    ],
  },
  {
    name: "Gladden Fields",
    points: [
      { x: 846, y: 364 },
      { x: 858, y: 372 },
      { x: 850, y: 380 },
      { x: 864, y: 362 },
    ],
  },
  {
    name: "Nindalf (Wetwang)",
    points: [
      { x: 966, y: 652 },
      { x: 978, y: 660 },
      { x: 988, y: 652 },
      { x: 974, y: 668 },
      { x: 992, y: 664 },
    ],
  },
];

/** Desert dunes, northern tundra drift, and volcanic fissures for surface terrain texture. */
export const TERRAIN_TEXTURES = {
  desertDunes: [
    "M 964 1022 C 984 1012, 1006 1028, 1028 1018",
    "M 1118 1044 C 1142 1034, 1168 1052, 1192 1040",
    "M 1244 1006 C 1270 996, 1296 1012, 1322 1000",
    "M 1368 1036 C 1396 1024, 1422 1042, 1450 1030",
    "M 1012 946 C 1034 938, 1056 952, 1078 944",
    "M 1212 968 C 1236 960, 1260 974, 1284 964",
    "M 1410 962 C 1436 952, 1462 968, 1488 958",
  ],
  frostDrift: [
    "M 596 42 C 624 36, 652 46, 680 40",
    "M 762 66 C 794 58, 826 70, 858 62",
    "M 964 52 C 998 44, 1034 56, 1068 48",
    "M 1164 68 C 1196 60, 1228 72, 1260 64",
    "M 1336 44 C 1368 38, 1400 48, 1432 42",
    "M 340 58 C 364 52, 388 60, 412 54",
  ],
  volcanicFissures: [
    "M 1172 722 L 1162 710 M 1196 722 L 1208 712 M 1198 748 L 1212 758 M 1170 748 L 1156 756",
    "M 1054 544 L 1066 540 M 1024 568 L 1038 564 M 1084 612 L 1098 616 M 1066 602 L 1078 598",
  ],
};

export interface RoadPath {
  name: string;
  path: string;
}

/** Ancient highways, forest paths, and mountain passes across Middle-earth. */
export const ROAD_PATHS: RoadPath[] = [
  {
    name: "Great East Road",
    path: "M 278 342 C 338 342, 386 344, 432 344 C 464 344, 492 343, 518 342 C 554 340, 574 335, 592 332 C 628 330, 654 328, 725 332 C 746 326, 760 320, 774 316 C 814 310, 844 304, 868 296",
  },
  {
    name: "Old Forest Road",
    path: "M 868 296 C 918 286, 976 276, 1034 274 C 1076 274, 1112 280, 1146 286",
  },
  {
    name: "The Greenway (North-South Road)",
    path: "M 516 266 C 517 298, 518 320, 518 342 C 522 396, 536 458, 554 518 C 588 562, 646 588, 706 610 C 722 616, 734 612, 742 582",
  },
  {
    name: "Great West Road of Rohan & Gondor",
    path: "M 706 610 C 744 624, 782 642, 856 678 C 906 692, 956 714, 1018 748 L 1048 746",
  },
  {
    name: "Harad Road",
    path: "M 1048 746 C 1054 786, 1038 812, 1018 828 C 1006 868, 1018 934, 1054 1020",
  },
  {
    name: "Sauron's Road (Mordor)",
    path: "M 1098 664 C 1116 686, 1146 704, 1185 736 L 1236 722 M 1094 752 C 1128 746, 1156 742, 1185 736",
  },
];

export interface TopographicLabel {
  text: string;
  x: number;
  y: number;
  kind: "mountain" | "water" | "region" | "landmark";
  tier: "overview" | "medium" | "close";
  rotate?: number;
}

/**
 * Curated cartographic labels revealed progressively with zoom so the overview
 * stays crisp while zoomed exploration rewards with deep geographic detail.
 */
export const DETAIL_LABELS: TopographicLabel[] = [
  // ── Overview-visible classic range & sea names ──
  { text: "Icebay of Forochel", x: 432, y: 102, kind: "water", tier: "overview" },
  { text: "Gulf of Lhûn", x: 236, y: 376, kind: "water", tier: "overview" },
  { text: "Bay of Belfalas", x: 760, y: 924, kind: "water", tier: "overview" },
  { text: "Sea of Rhûn", x: 1380, y: 504, kind: "water", tier: "overview" },
  { text: "Sea of Núrnen", x: 1300, y: 846, kind: "water", tier: "overview" },
  { text: "ERED LUIN", x: 288, y: 198, kind: "mountain", tier: "overview", rotate: -84 },
  { text: "HITHAEGLIR · MISTY MOUNTAINS", x: 816, y: 256, kind: "mountain", tier: "overview", rotate: 82 },
  { text: "ERED MITHRIN (Grey Mountains)", x: 966, y: 134, kind: "mountain", tier: "overview" },
  { text: "ERED NIMRAIS (White Mountains)", x: 816, y: 746, kind: "mountain", tier: "overview", rotate: 5 },
  { text: "ERED LITHUI (Ash Mountains)", x: 1280, y: 646, kind: "mountain", tier: "overview" },
  { text: "EPHEL DÚATH", x: 1078, y: 828, kind: "mountain", tier: "overview", rotate: 84 },
  { text: "IRON HILLS", x: 1340, y: 180, kind: "mountain", tier: "overview" },
  { text: "The Lost Realm of Arnor", x: 526, y: 204, kind: "region", tier: "overview" },
  { text: "Plateau of Gorgoroth", x: 1268, y: 756, kind: "region", tier: "overview" },
  { text: "South Gondor", x: 968, y: 924, kind: "region", tier: "overview" },

  // ── Medium zoom (camera.scale >= 1.02): key valleys, lakes, rivers, uplands ──
  { text: "Arthedain", x: 472, y: 294, kind: "region", tier: "medium" },
  { text: "Cardolan", x: 546, y: 468, kind: "region", tier: "medium" },
  { text: "Minhiriath", x: 432, y: 520, kind: "region", tier: "medium", rotate: -32 },
  { text: "Rhudaur", x: 642, y: 284, kind: "region", tier: "medium" },
  { text: "Angmar", x: 694, y: 122, kind: "region", tier: "medium" },
  { text: "Carn Dûm", x: 646, y: 132, kind: "landmark", tier: "medium" },
  { text: "Mt. Gundabad", x: 804, y: 144, kind: "landmark", tier: "medium" },
  { text: "Lake Evendim", x: 425, y: 234, kind: "water", tier: "medium" },
  { text: "Emyn Uial", x: 386, y: 192, kind: "mountain", tier: "medium" },
  { text: "North Downs", x: 524, y: 234, kind: "mountain", tier: "medium" },
  { text: "Weather Hills", x: 604, y: 274, kind: "mountain", tier: "medium", rotate: 76 },
  { text: "Barrow-downs", x: 552, y: 406, kind: "mountain", tier: "medium" },
  { text: "Trollshaws", x: 662, y: 294, kind: "region", tier: "medium" },
  { text: "Eregion (Hollin)", x: 710, y: 466, kind: "region", tier: "medium" },
  { text: "Dunland", x: 662, y: 546, kind: "region", tier: "medium", rotate: -78 },
  { text: "Withered Heath", x: 1184, y: 140, kind: "region", tier: "medium" },
  { text: "Long Lake", x: 1218, y: 256, kind: "water", tier: "medium" },
  { text: "Celduin (River Running)", x: 1288, y: 376, kind: "water", tier: "medium", rotate: 50 },
  { text: "Carnen (Redwater)", x: 1344, y: 298, kind: "water", tier: "medium", rotate: 82 },
  { text: "The Wold", x: 892, y: 558, kind: "region", tier: "medium" },
  { text: "The Brown Lands", x: 1020, y: 540, kind: "region", tier: "medium" },
  { text: "Emyn Muil", x: 1004, y: 598, kind: "mountain", tier: "medium" },
  { text: "Dead Marshes", x: 1044, y: 620, kind: "water", tier: "medium" },
  { text: "Dagorlad", x: 1102, y: 636, kind: "region", tier: "medium" },
  { text: "Westfold", x: 774, y: 630, kind: "region", tier: "medium" },
  { text: "Eastemnet", x: 904, y: 594, kind: "region", tier: "medium" },
  { text: "Anfalas", x: 646, y: 788, kind: "region", tier: "medium" },
  { text: "Lebennin", x: 912, y: 816, kind: "region", tier: "medium" },
  { text: "Ithilien", x: 1068, y: 800, kind: "region", tier: "medium", rotate: -86 },
  { text: "Nûrn", x: 1222, y: 838, kind: "region", tier: "medium" },
  { text: "Lithlad", x: 1378, y: 722, kind: "region", tier: "medium" },
  { text: "Andrast", x: 534, y: 772, kind: "region", tier: "medium" },
  { text: "Tolfalas", x: 814, y: 916, kind: "landmark", tier: "medium" },
  { text: "Anduin (The Great River)", x: 894, y: 492, kind: "water", tier: "medium", rotate: 58 },

  // ── Close zoom (camera.scale >= 1.48): fine creeks, minor ruins, passes & landmarks ──
  { text: "Himling", x: 196, y: 254, kind: "landmark", tier: "close" },
  { text: "Tower Hills", x: 356, y: 326, kind: "mountain", tier: "close" },
  { text: "River Lhûn", x: 328, y: 266, kind: "water", tier: "close", rotate: -70 },
  { text: "Baranduin", x: 432, y: 434, kind: "water", tier: "close", rotate: -48 },
  { text: "Old Forest", x: 472, y: 396, kind: "region", tier: "close" },
  { text: "Fornost", x: 514, y: 276, kind: "landmark", tier: "close" },
  { text: "Midgewater Marshes", x: 552, y: 356, kind: "water", tier: "close" },
  { text: "Gwathló (Greyflood)", x: 532, y: 552, kind: "water", tier: "close", rotate: -44 },
  { text: "Tharbad", x: 554, y: 510, kind: "landmark", tier: "close" },
  { text: "Lond Daer", x: 446, y: 652, kind: "landmark", tier: "close" },
  { text: "Eryn Vorn", x: 374, y: 544, kind: "region", tier: "close" },
  { text: "Swanfleet", x: 676, y: 486, kind: "water", tier: "close" },
  { text: "Bruinen", x: 696, y: 376, kind: "water", tier: "close", rotate: -38 },
  { text: "Mitheithel", x: 668, y: 368, kind: "water", tier: "close", rotate: -65 },
  { text: "High Pass", x: 774, y: 304, kind: "landmark", tier: "close" },
  { text: "Carrock", x: 874, y: 260, kind: "landmark", tier: "close" },
  { text: "Old Ford", x: 882, y: 304, kind: "landmark", tier: "close" },
  { text: "Gladden Fields", x: 834, y: 382, kind: "water", tier: "close" },
  { text: "Forest River", x: 1054, y: 214, kind: "water", tier: "close", rotate: 10 },
  { text: "East Bight", x: 1056, y: 368, kind: "region", tier: "close" },
  { text: "Emyn Duir", x: 1044, y: 424, kind: "mountain", tier: "close" },
  { text: "Dimrill Dale", x: 814, y: 434, kind: "region", tier: "close" },
  { text: "Gap of Rohan", x: 716, y: 604, kind: "landmark", tier: "close" },
  { text: "Fords of Isen", x: 692, y: 644, kind: "landmark", tier: "close" },
  { text: "Entwash", x: 882, y: 626, kind: "water", tier: "close", rotate: 34 },
  { text: "Nen Hithoel", x: 932, y: 632, kind: "water", tier: "close" },
  { text: "Falls of Rauros", x: 984, y: 644, kind: "water", tier: "close" },
  { text: "Nindalf (Wetwang)", x: 980, y: 678, kind: "water", tier: "close" },
  { text: "Cair Andros", x: 1048, y: 708, kind: "landmark", tier: "close" },
  { text: "Drúadan Forest", x: 988, y: 702, kind: "region", tier: "close" },
  { text: "Pinnath Gelin", x: 702, y: 748, kind: "mountain", tier: "close" },
  { text: "Dol Amroth", x: 740, y: 842, kind: "landmark", tier: "close" },
  { text: "Pelargir", x: 966, y: 814, kind: "landmark", tier: "close" },
  { text: "Ethir Anduin", x: 912, y: 874, kind: "water", tier: "close" },
  { text: "Crossings of Poros", x: 1018, y: 842, kind: "landmark", tier: "close" },
  { text: "Udûn", x: 1126, y: 688, kind: "region", tier: "close" },
  { text: "River Harnen", x: 1020, y: 974, kind: "water", tier: "close", rotate: -6 },
];
