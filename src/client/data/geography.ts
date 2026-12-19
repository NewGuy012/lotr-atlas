import type { Point } from "./types.ts";

export const MAP_WIDTH = 1600;
export const MAP_HEIGHT = 1100;

export const MAIN_LANDMASS_PATH = [
  "M 1600 0 L 1600 1100 L 892 1100",
  "C 886 1068, 882 1036, 895 1004",
  "L 904 994 L 896 986",
  "C 914 958, 926 930, 922 898",
  "C 920 882, 942 872, 948 860",
  "L 936 854 L 932 864 L 920 854 L 912 860",
  "C 894 848, 868 846, 844 842",
  "C 820 838, 796 842, 782 856",
  "C 772 864, 756 858, 750 842",
  "C 742 824, 722 816, 692 812",
  "C 656 808, 628 792, 594 794",
  "C 562 796, 536 786, 512 778",
  "C 496 772, 498 758, 520 752",
  "C 548 746, 566 742, 574 734",
  "C 558 716, 532 696, 508 676",
  "C 488 660, 474 654, 468 646",
  "C 456 630, 442 612, 418 594",
  "C 392 574, 364 562, 344 544",
  "C 332 532, 336 516, 354 508",
  "C 364 504, 372 498, 366 490",
  "C 348 476, 326 456, 294 440",
  "C 268 426, 238 416, 224 398",
  "C 214 384, 224 372, 240 364",
  "C 256 356, 272 350, 282 344",
  "C 284 338, 266 334, 246 332",
  "C 228 330, 220 322, 228 308",
  "C 242 292, 230 278, 214 268",
  "C 202 258, 212 238, 226 222",
  "C 238 206, 236 186, 246 168",
  "C 254 152, 250 132, 268 118",
  "C 288 102, 316 94, 344 102",
  "C 362 108, 386 122, 416 124",
  "C 452 126, 488 112, 508 92",
  "C 526 74, 514 56, 536 42",
  "C 554 30, 566 16, 560 0",
  "Z",
].join(" ");

export const ISLAND_PATHS = [
  "M 164 190 C 174 185, 182 195, 178 206 C 170 212, 160 202, 164 190 Z",
  "M 186 218 C 202 208, 218 220, 212 238 C 202 248, 180 238, 186 218 Z",
  "M 188 492 C 206 482, 222 496, 214 514 C 202 524, 182 510, 188 492 Z",
  "M 476 776 C 484 772, 492 780, 486 788 C 478 790, 472 782, 476 776 Z",
  "M 792 874 C 814 862, 842 872, 836 892 C 828 906, 796 902, 788 886 Z",
  "M 1024 704 C 1028 708, 1028 716, 1024 720 C 1020 716, 1020 708, 1024 704 Z",
  "M 959 622 C 962 624, 962 628, 959 630 C 956 628, 956 624, 959 622 Z",
];

export const COAST_RIPPLE_PATHS = [
  "M 544 10 C 520 34, 502 68, 474 96 C 434 128, 378 124, 336 112 C 296 104, 260 120, 240 156 C 222 192, 200 242, 206 286 C 212 314, 246 322, 266 336 C 248 354, 212 368, 212 396 C 214 426, 268 446, 314 472 C 350 492, 326 528, 350 558 C 384 590, 434 624, 464 662 C 492 696, 534 724, 554 742 C 514 750, 488 764, 502 784 C 528 804, 588 808, 636 812 C 686 816, 728 832, 746 858 C 762 878, 796 862, 822 854 C 864 852, 902 868, 932 874 C 912 910, 908 954, 886 998 C 874 1034, 876 1066, 882 1094",
  "M 522 12 C 498 42, 478 78, 446 104 C 402 134, 344 128, 304 120 C 266 114, 232 136, 216 176 C 198 220, 174 268, 184 316 C 194 352, 184 402, 214 438 C 254 472, 294 504, 316 544 C 344 592, 404 632, 444 684 C 480 726, 476 768, 496 798 C 528 824, 594 824, 650 832 C 698 838, 736 866, 764 888 C 804 892, 856 878, 898 886 C 888 928, 884 974, 864 1020 C 856 1048, 858 1074, 864 1096",
  "M 498 16 C 470 50, 446 88, 408 114 C 362 140, 306 136, 268 134 C 228 136, 198 166, 184 210 C 166 262, 146 312, 162 362 C 178 408, 164 456, 206 492 C 252 528, 268 576, 306 618 C 350 666, 396 700, 448 746 C 472 786, 488 826, 542 842 C 602 858, 668 854, 728 888 C 776 914, 834 904, 876 912 C 882 956, 862 1006, 844 1058 C 840 1072, 839 1084, 840 1096",
  "M 176 218 C 196 196, 232 212, 222 246 C 206 262, 168 246, 176 218 Z",
  "M 780 874 C 810 850, 856 866, 846 898 C 832 918, 784 912, 776 888 Z",
];

/** Submerged five-pointed Star-isle of Númenor centered around `EASTER_EGG_COORDS.sunkenNumenor`. */
export const SUNKEN_NUMENOR_OUTLINE = {
  coastPath: [
    "M 175 646",
    "C 179 650, 182 656, 184 662 L 182 668",
    "C 186 672, 187 677, 190 680",
    "C 195 682, 203 680, 211 677",
    "C 217 675, 223 674, 228 677",
    "C 232 679, 231 684, 226 687 L 220 688",
    "C 215 692, 209 694, 201 697",
    "C 194 699, 190 702, 190 706",
    "C 191 711, 198 714, 207 717",
    "C 215 720, 220 726, 222 733 L 225 742",
    "C 225 748, 222 753, 217 753 L 211 749 L 204 755",
    "C 199 753, 194 748, 189 742",
    "C 184 736, 180 733, 176 734",
    "C 172 733, 168 737, 162 740",
    "C 156 746, 151 753, 143 759",
    "C 138 762, 133 761, 131 756 L 132 750 L 126 743",
    "C 127 737, 133 732, 141 728",
    "C 149 723, 154 719, 154 714",
    "C 153 709, 145 706, 136 704",
    "C 127 702, 119 698, 116 692",
    "C 115 686, 120 682, 127 681 L 136 680",
    "C 142 682, 147 683, 152 681",
    "C 158 677, 161 671, 164 664 L 167 657",
    "C 169 651, 171 645, 175 646 Z",
  ].join(" "),
  ripplePath: [
    "M 176 639",
    "C 183 644, 188 656, 190 666",
    "C 192 673, 196 675, 202 674",
    "C 213 672, 223 670, 232 674",
    "C 238 677, 238 685, 230 690",
    "C 221 696, 207 699, 198 705",
    "C 204 712, 217 716, 225 726",
    "C 231 735, 230 750, 221 757",
    "C 213 761, 203 758, 194 751",
    "C 186 745, 181 740, 176 740",
    "C 169 740, 162 749, 152 758",
    "C 143 766, 132 769, 125 763",
    "C 120 756, 121 742, 129 732",
    "C 137 723, 147 719, 146 713",
    "C 138 710, 125 708, 115 701",
    "C 108 694, 108 684, 118 678",
    "C 129 673, 141 677, 150 675",
    "C 157 669, 160 656, 164 647",
    "C 167 640, 172 637, 176 639 Z",
  ].join(" "),
  meneltarmaPath:
    "M 174 695 C 179 696, 183 699, 184 704 C 185 709, 181 714, 175 716 C 170 717, 165 713, 164 708 C 163 703, 168 696, 174 695 Z",
  islets: [
    { x: 111, y: 695, r: 1.2 },
    { x: 114, y: 701, r: 0.9 },
  ],
} as const;

export const INLAND_LAKES = [
  {
    name: "Lake Evendim",
    path: "M 412 246 C 428 234, 448 242, 445 266 C 440 284, 412 282, 404 264 C 402 254, 406 250, 412 246 Z",
    ripplePath:
      "M 416 253 C 428 246, 440 252, 438 265 C 434 275, 416 274, 411 263 Z",
  },
  {
    name: "Nen Hithoel",
    path: "M 956 606 C 966 606, 970 620, 965 636 C 958 638, 951 634, 952 620 C 952 612, 953 607, 956 606 Z",
    ripplePath:
      "M 957 611 C 963 612, 965 620, 962 630 C 958 632, 954 629, 955 620 Z",
  },
  {
    name: "Long Lake",
    path: "M 1184 240 C 1196 236, 1205 250, 1198 266 C 1189 274, 1179 262, 1184 240 Z",
    ripplePath:
      "M 1187 245 C 1194 243, 1200 251, 1195 261 C 1190 266, 1184 259, 1187 245 Z",
  },
  {
    name: "Sea of Rhûn",
    path: "M 1344 446 C 1368 438, 1396 446, 1416 442 C 1442 456, 1448 492, 1438 522 C 1428 552, 1398 568, 1368 560 C 1348 554, 1324 538, 1318 512 C 1312 486, 1326 456, 1344 446 Z",
    ripplePath:
      "M 1352 458 C 1378 450, 1412 458, 1424 482 C 1432 508, 1418 542, 1384 548 C 1354 550, 1328 528, 1330 498 C 1332 478, 1340 464, 1352 458 Z",
  },
  {
    name: "Sea of Núrnen",
    path: "M 1264 818 C 1304 806, 1350 818, 1348 844 C 1344 868, 1288 874, 1260 854 C 1246 842, 1248 824, 1264 818 Z",
    ripplePath:
      "M 1274 826 C 1304 818, 1338 826, 1336 842 C 1332 858, 1290 862, 1270 848 C 1260 840, 1262 830, 1274 826 Z",
  },
];

interface RiverPath {
  name: string;
  path: string;
  width: number;
  tributary?: boolean;
  ambientCurrent?: "silver" | "morgul";
}

export const RIVER_PATHS: RiverPath[] = [
  {
    name: "Anduin",
    width: 2.9,
    path: "M 852 192 C 858 262, 874 336, 868 412 C 864 464, 892 522, 926 574 C 942 596, 952 604, 956 610 M 962 636 C 974 662, 996 686, 1022 710 C 1040 726, 1048 738, 1048 756 C 1044 790, 998 814, 958 836 C 944 844, 936 852, 932 862",
  },
  {
    name: "Ethir Anduin Delta",
    width: 1.4,
    tributary: true,
    path: "M 956 838 C 942 844, 926 848, 916 858 M 950 842 C 944 850, 942 856, 942 862",
  },
  {
    name: "Langwell",
    width: 1.2,
    tributary: true,
    path: "M 812 170 C 826 178, 840 186, 852 192",
  },
  {
    name: "Greylin",
    width: 1.2,
    tributary: true,
    path: "M 874 166 C 864 176, 858 184, 852 192",
  },
  {
    name: "Gladden River",
    width: 1.3,
    tributary: true,
    path: "M 800 358 C 822 362, 846 368, 869 374",
  },
  {
    name: "Celebrant & Nimrodel",
    width: 1.4,
    tributary: true,
    ambientCurrent: "silver",
    path: "M 792 426 C 816 434, 836 444, 870 456 M 816 458 C 832 454, 844 450, 854 450",
  },
  {
    name: "Limlight",
    width: 1.3,
    tributary: true,
    path: "M 804 510 C 834 514, 862 518, 888 524",
  },
  {
    name: "Entwash",
    width: 1.7,
    path: "M 820 572 C 858 606, 898 642, 979 664",
  },
  {
    name: "Poros",
    width: 1.6,
    path: "M 1110 818 C 1074 824, 1022 832, 970 834",
  },
  {
    name: "Lhûn (Lune)",
    width: 1.9,
    path: "M 358 182 C 344 234, 326 292, 280 342",
  },
  {
    name: "Little Lune",
    width: 1.2,
    tributary: true,
    path: "M 326 238 C 319 265, 311 290, 304.4 311.2",
  },
  {
    name: "Baranduin (Brandywine)",
    width: 2.0,
    path: "M 426 278 C 446 312, 466 340, 462 384 C 456 432, 412 476, 366 504",
  },
  {
    name: "The Water & Withywindle",
    width: 1.15,
    tributary: true,
    path: "M 404 328 C 418 338, 434 344, 463 348 M 498 370 C 482 372, 470 370, 462 366",
  },
  {
    name: "Mitheithel (Hoarwell)",
    width: 1.6,
    tributary: true,
    path: "M 754 218 C 722 254, 686 292, 652 332 C 638 364, 634 402, 622 436",
  },
  {
    name: "Bruinen (Loudwater)",
    width: 1.6,
    path: "M 758 312 C 736 326, 712 344, 678 374 C 654 398, 638 416, 622 436",
  },
  {
    name: "Sirannon & Glanduin",
    width: 1.3,
    tributary: true,
    path: "M 762 426 C 728 446, 694 466, 654 468 C 636 468, 622 464, 610 458",
  },
  {
    name: "Gwathló (Greyflood)",
    width: 2.2,
    path: "M 622 436 C 594 468, 574 494, 554 518 C 510 554, 482 596, 468 646",
  },
  {
    name: "Isen (Angren)",
    width: 1.9,
    path: "M 744 584 C 724 622, 696 654, 646 680 C 602 702, 582 716, 574 736",
  },
  {
    name: "Adorn",
    width: 1.2,
    tributary: true,
    path: "M 730 680 C 706 676, 688 672, 668 666",
  },
  {
    name: "Lefnui",
    width: 1.3,
    tributary: true,
    path: "M 648 722 C 630 746, 612 768, 598 794",
  },
  {
    name: "Morthond & Ringló",
    width: 1.4,
    tributary: true,
    path: "M 756 710 C 756 752, 756 790, 758 830 M 816 716 C 800 756, 778 794, 758 830",
  },
  {
    name: "Gilrain & Serni",
    width: 1.3,
    tributary: true,
    path: "M 868 728 C 874 768, 874 804, 864 842 M 902 752 C 892 782, 880 806, 868 824",
  },
  {
    name: "Erui & Sirith",
    width: 1.3,
    tributary: true,
    path: "M 962 742 C 958 772, 956 798, 958 824 M 982 744 C 976 768, 968 784, 960 796",
  },
  {
    name: "Forest River",
    width: 1.4,
    tributary: true,
    path: "M 946 196 C 1010 218, 1084 234, 1184 248",
  },
  {
    name: "Enchanted River",
    width: 1.15,
    tributary: true,
    path: "M 1022 296 C 1030 272, 1044 250, 1064 232",
  },
  {
    name: "Celduin (River Running)",
    width: 2.0,
    path: "M 1188 220 C 1196 270, 1236 332, 1282 384 C 1316 420, 1336 444, 1344 466",
  },
  {
    name: "Carnen (Redwater)",
    width: 1.5,
    tributary: true,
    path: "M 1326 218 C 1322 272, 1312 332, 1288 390",
  },
  {
    name: "Morgulduin",
    width: 1.15,
    tributary: true,
    ambientCurrent: "morgul",
    path: "M 1094 752 C 1078 752, 1062 752, 1048 752",
  },
  {
    name: "Nûrn Streams",
    width: 1.1,
    tributary: true,
    path: "M 1226 876 C 1244 862, 1256 854, 1266 848 M 1368 872 C 1354 858, 1344 852, 1336 848",
  },
  {
    name: "Harnen",
    width: 1.6,
    path: "M 1140 962 C 1068 972, 986 982, 902 994",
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
  { x: 1024, y: 622 },
  { x: 1054, y: 626 },
  { x: 1038, y: 672 },
];

type MountainVariant = "alpine" | "broad" | "spire" | "hill" | "volcano";

interface RidgeSegment {
  points: Point[];
  scale?: number;
  step?: number;
  variant?: MountainVariant;
  flankRows?: boolean;
}

const MOUNTAIN_RIDGES: RidgeSegment[] = [
  {
    points: [
      { x: 304, y: 146 },
      { x: 316, y: 215 },
      { x: 324, y: 278 },
      { x: 326, y: 318 },
    ],
    scale: 0.95,
    step: 17,
    variant: "alpine",
    flankRows: true,
  },
  {
    points: [
      { x: 312, y: 366 },
      { x: 332, y: 426 },
      { x: 354, y: 460 },
    ],
    scale: 0.9,
    step: 17,
    variant: "alpine",
    flankRows: true,
  },
  {
    points: [
      { x: 350, y: 336 },
      { x: 364, y: 354 },
    ],
    scale: 0.68,
    step: 15,
    variant: "hill",
  },
  {
    points: [
      { x: 378, y: 212 },
      { x: 400, y: 236 },
      { x: 416, y: 210 },
    ],
    scale: 0.72,
    step: 16,
    variant: "hill",
  },
  {
    points: [
      { x: 486, y: 256 },
      { x: 522, y: 248 },
      { x: 562, y: 258 },
    ],
    scale: 0.7,
    step: 17,
    variant: "hill",
  },
  {
    points: [
      { x: 500, y: 376 },
      { x: 526, y: 382 },
      { x: 566, y: 392 },
    ],
    scale: 0.68,
    step: 17,
    variant: "hill",
  },
  {
    points: [
      { x: 584, y: 274 },
      { x: 589, y: 302 },
      { x: 592, y: 328 },
    ],
    scale: 0.74,
    step: 16,
    variant: "hill",
  },
  {
    points: [
      { x: 632, y: 156 },
      { x: 676, y: 140 },
      { x: 734, y: 146 },
      { x: 784, y: 160 },
    ],
    scale: 0.92,
    step: 18,
    variant: "spire",
    flankRows: true,
  },
  { points: [{ x: 794, y: 162 }], scale: 1.35, variant: "alpine" },
  {
    points: [
      { x: 794, y: 174 },
      { x: 784, y: 236 },
      { x: 774, y: 304 },
      { x: 774, y: 352 },
      { x: 778, y: 416 },
      { x: 766, y: 488 },
      { x: 744, y: 566 },
    ],
    scale: 1.18,
    step: 17,
    variant: "alpine",
    flankRows: true,
  },
  {
    points: [
      { x: 702, y: 224 },
      { x: 734, y: 242 },
    ],
    scale: 0.74,
    step: 17,
    variant: "hill",
  },
  {
    points: [
      { x: 716, y: 404 },
      { x: 736, y: 448 },
    ],
    scale: 0.72,
    step: 18,
    variant: "hill",
  },
  {
    points: [
      { x: 816, y: 162 },
      { x: 938, y: 156 },
      { x: 1054, y: 152 },
      { x: 1142, y: 150 },
    ],
    scale: 0.98,
    step: 18,
    variant: "broad",
    flankRows: true,
  },
  {
    points: [
      { x: 1152, y: 164 },
      { x: 1206, y: 156 },
    ],
    scale: 0.8,
    step: 18,
    variant: "spire",
  },
  { points: [{ x: 1185, y: 212 }], scale: 1.38, variant: "alpine" },
  {
    points: [
      { x: 1284, y: 208 },
      { x: 1342, y: 198 },
      { x: 1392, y: 218 },
    ],
    scale: 0.88,
    step: 17,
    variant: "hill",
    flankRows: true,
  },
  {
    points: [
      { x: 1018, y: 396 },
      { x: 1046, y: 408 },
      { x: 1068, y: 400 },
    ],
    scale: 0.72,
    step: 16,
    variant: "hill",
  },
  {
    points: [
      { x: 932, y: 592 },
      { x: 946, y: 616 },
    ],
    scale: 0.74,
    step: 15,
    variant: "hill",
  },
  {
    points: [
      { x: 976, y: 594 },
      { x: 988, y: 626 },
    ],
    scale: 0.76,
    step: 15,
    variant: "hill",
  },
  {
    points: [
      { x: 600, y: 726 },
      { x: 658, y: 710 },
      { x: 734, y: 696 },
      { x: 836, y: 702 },
      { x: 938, y: 720 },
      { x: 1006, y: 742 },
    ],
    scale: 1.12,
    step: 17,
    variant: "alpine",
    flankRows: true,
  },
  {
    points: [
      { x: 678, y: 766 },
      { x: 722, y: 760 },
    ],
    scale: 0.7,
    step: 16,
    variant: "hill",
  },
  {
    points: [
      { x: 752, y: 806 },
      { x: 774, y: 818 },
    ],
    scale: 0.66,
    step: 16,
    variant: "hill",
  },
  {
    points: [
      { x: 1108, y: 664 },
      { x: 1265, y: 668 },
      { x: 1445, y: 674 },
    ],
    scale: 1.04,
    step: 18,
    variant: "spire",
    flankRows: true,
  },
  {
    points: [
      { x: 1100, y: 676 },
      { x: 1098, y: 736 },
      { x: 1098, y: 774 },
      { x: 1110, y: 846 },
      { x: 1126, y: 884 },
      { x: 1295, y: 886 },
      { x: 1425, y: 882 },
    ],
    scale: 1.02,
    step: 18,
    variant: "spire",
    flankRows: true,
  },
  {
    points: [
      { x: 1122, y: 696 },
      { x: 1148, y: 696 },
    ],
    scale: 0.78,
    step: 15,
    variant: "spire",
  },
  {
    points: [
      { x: 1122, y: 732 },
      { x: 1124, y: 794 },
    ],
    scale: 0.76,
    step: 18,
    variant: "hill",
  },
  { points: [{ x: 1185, y: 736 }], scale: 1.4, variant: "volcano" },
  {
    points: [
      { x: 1468, y: 492 },
      { x: 1492, y: 534 },
      { x: 1506, y: 576 },
    ],
    scale: 0.82,
    step: 18,
    variant: "hill",
  },
  {
    points: [
      { x: 1168, y: 924 },
      { x: 1244, y: 936 },
      { x: 1326, y: 928 },
    ],
    scale: 0.82,
    step: 20,
    variant: "hill",
  },
];

interface MountainGlyph {
  x: number;
  y: number;
  scale: number;
  variant: MountainVariant;
}

const PEAK_CYCLE: MountainVariant[] = ["alpine", "broad", "spire", "alpine"];

/** Expand mountain ridge polylines into multi-tiered hand-inked peak & foothill glyphs. */
export const MOUNTAIN_GLYPHS: MountainGlyph[] = MOUNTAIN_RIDGES.flatMap(
  (ridge, rIdx) => {
    const step = ridge.step ?? 20;
    const baseScale = ridge.scale ?? 1;
    const glyphs: MountainGlyph[] = [];

    if (ridge.points.length === 1) {
      const p = ridge.points[0]!;
      return [
        {
          x: p.x,
          y: p.y,
          scale: baseScale,
          variant: ridge.variant ?? "alpine",
        },
      ];
    }

    for (let i = 0; i < ridge.points.length - 1; i++) {
      const a = ridge.points[i]!;
      const b = ridge.points[i + 1]!;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const count = Math.max(1, Math.round(dist / step));
      const nx = dist > 0 ? -dy / dist : 0;
      const ny = dist > 0 ? dx / dist : 0;

      for (let j = 0; j <= count; j++) {
        if (i > 0 && j === 0) continue;
        const t = j / count;
        const hash = (rIdx * 17 + i * 7 + j * 13) % 11;
        const jitter = (hash % 5) - 2;
        const px = a.x + dx * t + jitter;
        const py = a.y + dy * t + (jitter % 2);
        const variant =
          ridge.variant === "hill"
            ? "hill"
            : ridge.variant === "volcano"
              ? "volcano"
              : PEAK_CYCLE[(rIdx + i + j) % PEAK_CYCLE.length]!;

        glyphs.push({
          x: Math.round(px * 10) / 10,
          y: Math.round(py * 10) / 10,
          scale: baseScale * (0.88 + (hash % 4) * 0.08),
          variant,
        });

        // Add offset flanking foothills on major ranges for rich 3D massif width
        if (ridge.flankRows && j % 2 === 1) {
          const side = hash % 2 === 0 ? 1 : -1;
          const offset = (9 + (hash % 4)) * side;
          glyphs.push({
            x: Math.round((px + nx * offset) * 10) / 10,
            y: Math.round((py + ny * offset) * 10) / 10,
            scale: baseScale * 0.68,
            variant: hash % 3 === 0 ? "hill" : "broad",
          });
        }
      }
    }
    return glyphs;
  },
);

type TreeVariant = "oak" | "pine" | "mirk" | "mallorn";

interface ForestZone {
  name: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  density: number;
  seed: number;
  tint: string;
  variant: TreeVariant;
}

export const FOREST_ZONES: ForestZone[] = [
  {
    name: "Woody End",
    cx: 444,
    cy: 360,
    rx: 16,
    ry: 11,
    density: 7,
    seed: 2,
    tint: "#899c5d",
    variant: "oak",
  },
  {
    name: "Old Forest",
    cx: 484,
    cy: 368,
    rx: 22,
    ry: 20,
    density: 15,
    seed: 3,
    tint: "#7a9054",
    variant: "oak",
  },
  {
    name: "Chetwood",
    cx: 536,
    cy: 326,
    rx: 18,
    ry: 12,
    density: 9,
    seed: 5,
    tint: "#7d9258",
    variant: "oak",
  },
  {
    name: "Eryn Vorn",
    cx: 374,
    cy: 520,
    rx: 22,
    ry: 18,
    density: 14,
    seed: 9,
    tint: "#6f8650",
    variant: "pine",
  },
  {
    name: "Trollshaws",
    cx: 662,
    cy: 314,
    rx: 32,
    ry: 18,
    density: 18,
    seed: 7,
    tint: "#6f8554",
    variant: "pine",
  },
  {
    name: "Lothlórien",
    cx: 842,
    cy: 446,
    rx: 28,
    ry: 22,
    density: 18,
    seed: 11,
    tint: "#c5a957",
    variant: "mallorn",
  },
  {
    name: "Fangorn",
    cx: 816,
    cy: 572,
    rx: 36,
    ry: 34,
    density: 30,
    seed: 17,
    tint: "#667d4a",
    variant: "oak",
  },
  {
    name: "Northern Mirkwood",
    cx: 1028,
    cy: 234,
    rx: 78,
    ry: 38,
    density: 48,
    seed: 23,
    tint: "#5a6d4b",
    variant: "pine",
  },
  {
    name: "Heart of Mirkwood",
    cx: 1014,
    cy: 314,
    rx: 72,
    ry: 34,
    density: 44,
    seed: 29,
    tint: "#4e6042",
    variant: "mirk",
  },
  {
    name: "Southern Mirkwood",
    cx: 998,
    cy: 392,
    rx: 46,
    ry: 48,
    density: 40,
    seed: 31,
    tint: "#49593e",
    variant: "mirk",
  },
  {
    name: "Narrows of Mirkwood",
    cx: 992,
    cy: 454,
    rx: 30,
    ry: 22,
    density: 16,
    seed: 41,
    tint: "#515f43",
    variant: "mirk",
  },
  {
    name: "Firien Wood",
    cx: 916,
    cy: 700,
    rx: 18,
    ry: 10,
    density: 8,
    seed: 47,
    tint: "#718752",
    variant: "pine",
  },
  {
    name: "Drúadan Forest",
    cx: 984,
    cy: 726,
    rx: 18,
    ry: 12,
    density: 10,
    seed: 51,
    tint: "#6b824d",
    variant: "oak",
  },
  {
    name: "Ithilien",
    cx: 1072,
    cy: 742,
    rx: 15,
    ry: 46,
    density: 20,
    seed: 53,
    tint: "#7b9358",
    variant: "oak",
  },
];

interface TreeGlyph {
  x: number;
  y: number;
  scale: number;
  variant: TreeVariant;
}

/** Deterministic golden-angle phyllotaxis scattering for organic woodland canopies. */
export const FOREST_TREES: TreeGlyph[] = FOREST_ZONES.flatMap((zone) => {
  const trees: TreeGlyph[] = [];
  const goldenAngle = 2.3999632;
  for (let i = 0; i < zone.density; i++) {
    const r = Math.sqrt((i + 0.5) / zone.density);
    const theta = i * goldenAngle + zone.seed;
    const x = Math.round((zone.cx + Math.cos(theta) * zone.rx * r) * 10) / 10;
    const y = Math.round((zone.cy + Math.sin(theta) * zone.ry * r) * 10) / 10;
    // Keep Old Forest Road corridor & East Bight clearing open inside Mirkwood
    if (
      zone.name === "Northern Mirkwood" &&
      y > 266 &&
      y < 276 &&
      x > 955 &&
      x < 1095
    )
      continue;
    if (zone.name === "Southern Mirkwood" && x > 1022 && y > 382 && y < 416)
      continue;
    trees.push({
      x,
      y,
      scale: 0.74 + ((i + zone.seed) % 4) * 0.1,
      variant: zone.variant,
    });
  }
  return trees;
});

interface BeaconStation extends Point {
  name: string;
}

/** The seven Beacons of Gondor along the Ered Nimrais ridge. */
export const BEACON_STATIONS: BeaconStation[] = [
  { name: "Amon Dîn", x: 1002, y: 738 },
  { name: "Eilenach", x: 978, y: 728 },
  { name: "Nardol", x: 952, y: 720 },
  { name: "Erelas", x: 928, y: 712 },
  { name: "Min-Rimmon", x: 904, y: 703 },
  { name: "Calenhad", x: 882, y: 694 },
  { name: "Halifirien", x: 866, y: 686 },
];

interface MoonSecretPath {
  id: string;
  name: string;
  path: string;
  labelX: number;
  labelY: number;
}

/** Hidden mountain passes, subterranean roads, and the Straight Road revealed by Moon-Letters mode. */
export const MOON_SECRET_PATHS: MoonSecretPath[] = [
  {
    id: "straight-road",
    name: "The Straight Road",
    path: "M 278 342 C 216 336, 148 318, 62 288",
    labelX: 118,
    labelY: 292,
  },
  {
    id: "durin-underway",
    name: "Under-way of Khazad-dûm",
    path: "M 754 426 C 766 424, 780 424, 796 424",
    labelX: 758,
    labelY: 456,
  },
  {
    id: "paths-of-the-dead",
    name: "Paths of the Dead",
    path: "M 856 678 C 844 714, 838 744, 854 770 C 884 794, 926 812, 964 822",
    labelX: 854,
    labelY: 804,
  },
  {
    id: "cirith-ungol",
    name: "Secret Stair of Cirith Ungol",
    path: "M 1094 752 C 1106 738, 1122 732, 1140 735 C 1158 737, 1172 737, 1185 736",
    labelX: 1214,
    labelY: 702,
  },
  {
    id: "erebor-back-door",
    name: "Back Door of Erebor",
    path: "M 1164 220 C 1172 214, 1178 214, 1185 215",
    labelX: 1122,
    labelY: 230,
  },
];

interface MoonInscription {
  id: string;
  text: string;
  x: number;
  y: number;
  rotate?: number;
}

export const MOON_INSCRIPTIONS: MoonInscription[] = [
  { id: "durin", text: "Pedo mellon a minno", x: 614, y: 458 },
  {
    id: "erebor",
    text: "Stand by the grey stone when the thrush knocks",
    x: 1185,
    y: 168,
  },
  { id: "dwimorberg", text: "The way is shut · Keep the Dead", x: 842, y: 718 },
  { id: "elbereth", text: "A Elbereth Gilthoniel", x: 96, y: 386, rotate: -10 },
];

interface NazgulPatrol {
  id: string;
  label: string;
  x: number;
  y: number;
}

/** Ringwraith sightings revealed in the Wraith-World (One Ring mode). */
export const NAZGUL_POINTS: NazgulPatrol[] = [
  { id: "nazgul-shire", label: "Black Rider", x: 468, y: 350 },
  { id: "nazgul-weathertop", label: "Witch-king", x: 598, y: 326 },
  { id: "nazgul-bruinen", label: "Ford of Bruinen", x: 696, y: 344 },
  { id: "nazgul-marshes", label: "Fell Beast", x: 1034, y: 636 },
  { id: "nazgul-morgul", label: "Morgul-lord", x: 1094, y: 744 },
  { id: "nazgul-pelennor", label: "Shadow on the Wing", x: 1038, y: 766 },
  { id: "nazgul-dol-guldur", label: "Khamûl", x: 988, y: 452 },
];

export const STARFIELD_POINTS: Array<Point & { r: number; delay: number }> = [
  { x: 74, y: 92, r: 1.4, delay: 0 },
  { x: 138, y: 146, r: 1.1, delay: 1 },
  { x: 96, y: 238, r: 1.7, delay: 2 },
  { x: 192, y: 118, r: 1.2, delay: 3 },
  { x: 64, y: 388, r: 1.5, delay: 1 },
  { x: 122, y: 468, r: 1.2, delay: 2 },
  { x: 86, y: 554, r: 1.6, delay: 0 },
  { x: 158, y: 694, r: 1.3, delay: 3 },
  { x: 92, y: 792, r: 1.5, delay: 2 },
  { x: 224, y: 742, r: 1.1, delay: 1 },
  { x: 340, y: 848, r: 1.4, delay: 0 },
  { x: 492, y: 862, r: 1.3, delay: 2 },
  { x: 658, y: 924, r: 1.6, delay: 1 },
  { x: 786, y: 964, r: 1.2, delay: 3 },
  { x: 604, y: 48, r: 1.3, delay: 1 },
  { x: 942, y: 54, r: 1.4, delay: 2 },
  { x: 1286, y: 58, r: 1.5, delay: 0 },
];

export const ARGONATH_COORDS: Point = { x: 943, y: 594 };

export const SECRET_PUZZLE_COORDS = {
  doorsOfDurin: { x: 754, y: 426 },
  highPassRiddles: { x: 774, y: 314 },
  ereborKeyhole: { x: 1164, y: 218 },
  dimholtDoor: { x: 848, y: 696 },
  cirithUngolWatchers: { x: 1114, y: 738 },
} as const;

export const EASTER_EGG_COORDS = {
  whiteShip: { x: 256, y: 344 },
  bagEndSmoke: { x: 432, y: 329 },
  eaglesEyrie: { x: 806, y: 288 },
  morgulBeam: { x: 1109, y: 756 },
  lothlorienLeaves: { x: 827, y: 454 },
  isengardFlood: { x: 752, y: 595 },
  ereborSmoke: { x: 1170, y: 226 },
  bruinenFord: { x: 696, y: 356 },
  barrelRiver: { x: 1126, y: 238 },
  deadMarshesLights: { x: 1038, y: 646 },
  mirrormereStars: { x: 804, y: 428 },
  gladdenGlint: { x: 856, y: 370 },
  bombadilWillow: { x: 484, y: 368 },
  raurosBoat: { x: 963, y: 640 },
  blackArrow: { x: 1208, y: 248 },
  whiteTree: { x: 1018, y: 766 },
  forochelAurora: { x: 432, y: 92 },
  wosesDrums: { x: 984, y: 724 },
  moriaWatcher: { x: 744, y: 436 },
  dunlandCrebain: { x: 662, y: 546 },
  weathertopCampfire: { x: 582, y: 344 },
  ithilienStew: { x: 1072, y: 768 },
  sunkenNumenor: { x: 174, y: 706 },
  romennaBay: { x: 202, y: 707 },
  prancingPony: { x: 534, y: 356 },
  beornTracks: { x: 892, y: 274 },
  stoneTrolls: { x: 656, y: 318 },
  fangornEnts: { x: 806, y: 554 },
  mirkwoodFeast: { x: 1024, y: 316 },
  blueWizards: { x: 1482, y: 454 },
  dorwinionBarge: { x: 1368, y: 534 },
  haradOliphaunts: { x: 1126, y: 984 },
  corsairsUmbar: { x: 856, y: 952 },
  dolAmrothSwan: { x: 716, y: 856 },
  nurnenFields: { x: 1304, y: 834 },
  carnDumCrown: { x: 668, y: 122 },
  witheredHeathDrake: { x: 1218, y: 126 },
  annuminasStar: { x: 425, y: 260 },
  tharbadBridge: { x: 554, y: 522 },
  tolMorwen: { x: 202, y: 504 },
  entwivesGardens: { x: 1036, y: 520 },
  shadowfaxRohan: { x: 868, y: 626 },
  caradhrasStorm: { x: 778, y: 382 },
  barrowDowns: { x: 538, y: 392 },
} as const;

interface MapRegionLabel {
  text: string;
  x: number;
  y: number;
  size: number;
  rotate?: number;
  sea?: boolean;
}

export const REGION_LABELS: MapRegionLabel[] = [
  { text: "BELEGAER", x: 118, y: 585, size: 22, rotate: -72, sea: true },
  { text: "The Great Sea", x: 152, y: 605, size: 13, rotate: -72, sea: true },
  { text: "FORODWAITH", x: 430, y: 64, size: 14 },
  { text: "LINDON", x: 236, y: 286, size: 13 },
  { text: "THE SHIRE", x: 444, y: 312, size: 11.5 },
  { text: "ERIADOR", x: 506, y: 438, size: 20 },
  { text: "ENEDWAITH", x: 552, y: 604, size: 14 },
  { text: "RHOVANION", x: 1156, y: 336, size: 19 },
  { text: "Mirkwood", x: 1020, y: 272, size: 14 },
  { text: "ROHAN", x: 848, y: 650, size: 18 },
  { text: "GONDOR", x: 878, y: 782, size: 20 },
  { text: "MORDOR", x: 1276, y: 798, size: 22 },
  { text: "HARADWAITH", x: 1075, y: 1018, size: 18 },
  { text: "RHÛN", x: 1412, y: 382, size: 17 },
];

export function isInsideMordor(pt: Point): boolean {
  return pt.x >= 1096 && pt.x <= 1455 && pt.y >= 660 && pt.y <= 890;
}
