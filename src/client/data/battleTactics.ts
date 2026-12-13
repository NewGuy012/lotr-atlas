import type { BattleTactic } from "./types.ts";

export const BATTLE_TACTICS: BattleTactic[] = [
  {
    battleId: "battle-gwathlo",
    focusCoords: { x: 495, y: 535 },
    focusScale: 1.65,
    phases: [
      {
        step: 1,
        title: "Tar-Minastir's Armada Enters the Gwathló",
        summary:
          "While one Númenórean squadron reinforces Gil-galad at Mithlond, Admiral Ciryatur sails the main fleet up the Greyflood estuary to disembark at Lond Daer.",
        maneuvers: [
          {
            id: "gw-1-fleet",
            label: "Ciryatur's Armada",
            side: "free",
            kind: "fleet",
            path: "M 358 684 C 402 674, 434 658, 468 634",
          },
          {
            id: "gw-1-mithlond",
            label: "Lindon Relief Wing",
            side: "ally",
            kind: "advance",
            path: "M 278 342 C 330 374, 386 410, 442 442",
          },
          {
            id: "gw-1-sauron",
            label: "Sauron Falls Back South",
            side: "shadow",
            kind: "advance",
            path: "M 548 408 C 556 442, 558 474, 558 502",
          },
        ],
      },
      {
        step: 2,
        title: "Pincer Across Minhiriath & the Greyflood",
        summary:
          "Ciryatur's steel-bow legions surge northeast from Lond Daer along the Gwathló behind Sauron's retreating columns while Gil-galad presses down from Eriador.",
        maneuvers: [
          {
            id: "gw-2-ciryatur",
            label: "Ciryatur Advances Upriver",
            side: "free",
            kind: "advance",
            path: "M 470 632 C 492 590, 520 548, 552 514",
          },
          {
            id: "gw-2-gilgalad",
            label: "Gil-galad's Northern Pressure",
            side: "ally",
            kind: "flank",
            path: "M 462 452 C 500 472, 528 488, 552 502",
          },
        ],
      },
      {
        step: 3,
        title: "Sauron's Host Shattered at Tharbad",
        summary:
          "Trapped at the crossings of Tharbad, Sauron's army is broken by Númenórean steel bows and Elven spears; Sauron barely escapes southeast toward Mordor with a remnant guard.",
        maneuvers: [
          {
            id: "gw-3-break",
            label: "Pincer Closes at Tharbad",
            side: "free",
            kind: "siege",
            path: "M 544 516 L 560 506",
          },
          {
            id: "gw-3-flight",
            label: "Sauron's Flight Toward Mordor",
            side: "shadow",
            kind: "flank",
            path: "M 564 510 C 608 548, 658 586, 706 616",
          },
        ],
      },
    ],
  },
  {
    battleId: "battle-last-alliance",
    focusCoords: { x: 1126, y: 682 },
    focusScale: 1.9,
    phases: [
      {
        step: 1,
        title: "Breaking Sauron's Host on Dagorlad",
        summary:
          "High Elves of Lindon and Imladris, Dúnedain of Arnor and Gondor, Durin's Folk, and Silvan Elves of Lórien and Greenwood clash with Orcs, Trolls, Easterlings, and Haradrim before Udûn.",
        maneuvers: [
          {
            id: "la-1-main",
            label: "Gil-galad & Elendil Advance",
            side: "free",
            kind: "advance",
            path: "M 1038 616 C 1054 624, 1068 630, 1082 638",
          },
          {
            id: "la-1-silvan",
            label: "Silvan & Moria Flank",
            side: "ally",
            kind: "flank",
            path: "M 1052 596 C 1066 610, 1078 622, 1086 634",
          },
          {
            id: "la-1-shadow",
            label: "Sauron's Vanguard Sortie",
            side: "shadow",
            kind: "advance",
            path: "M 1106 656 C 1098 650, 1092 645, 1086 640",
          },
        ],
      },
      {
        step: 2,
        title: "Forcing Udûn & Seven-Year Siege of Barad-dûr",
        summary:
          "Though Kings Oropher and Amdír fall on Dagorlad, the Alliance forces the passes of Mordor and rings Barad-dûr for seven years, where Anárion falls in S.A. 3440.",
        maneuvers: [
          {
            id: "la-2-breach",
            label: "Pass of Udûn Forced",
            side: "free",
            kind: "siege",
            path: "M 1088 644 C 1104 662, 1138 684, 1218 714",
          },
          {
            id: "la-2-gondor",
            label: "Anárion's Southern Encirclement",
            side: "ally",
            kind: "flank",
            path: "M 1074 714 C 1126 720, 1178 724, 1226 722",
          },
        ],
      },
      {
        step: 3,
        title: "Final Combat on the Slopes of Orodruin",
        summary:
          "Sauron breaks forth to Mount Doom; Gil-galad and Elendil overthrow him at the cost of their lives, and Isildur cuts the One Ring free beside Elrond and Círdan.",
        maneuvers: [
          {
            id: "la-3-sauron",
            label: "Sauron's Break-Out",
            side: "shadow",
            kind: "advance",
            path: "M 1232 722 C 1218 727, 1204 731, 1190 735",
          },
          {
            id: "la-3-kings",
            label: "Gil-galad & Elendil Confrontation",
            side: "free",
            kind: "hold",
            path: "M 1170 736 L 1183 736",
          },
        ],
      },
    ],
  },
  {
    battleId: "battle-azanulbizar",
    focusCoords: { x: 800, y: 428 },
    focusScale: 2.35,
    phases: [
      {
        step: 1,
        title: "Azog's Sortie From the East Gate",
        summary:
          "Orc legions surge out of Khazad-dûm down the winter slopes of Dimrill Dale, driving Thráin's vanguard back into the pines.",
        maneuvers: [
          {
            id: "az-1-orc",
            label: "Azog's East Gate Thrust",
            side: "shadow",
            kind: "advance",
            path: "M 776 420 C 787 418, 796 420, 807 423",
          },
          {
            id: "az-1-flank",
            label: "Mountain Slopes Raid",
            side: "shadow",
            kind: "flank",
            path: "M 780 412 C 792 411, 803 414, 812 419",
          },
          {
            id: "az-1-hold",
            label: "Thráin's Vanguard Line",
            side: "free",
            kind: "hold",
            path: "M 815 432 L 809 424",
          },
        ],
      },
      {
        step: 2,
        title: "Oakenshield & the Iron Hills Rally",
        summary:
          "Thorin holds the shattered center with a limb of oak while Dáin Ironfoot charges up the southern vale with fresh Dwarven mail.",
        maneuvers: [
          {
            id: "az-2-thorin",
            label: "Thorin's Shield Wall",
            side: "free",
            kind: "hold",
            path: "M 816 424 L 802 424",
          },
          {
            id: "az-2-dain",
            label: "Dáin's Iron Hills Charge",
            side: "ally",
            kind: "flank",
            path: "M 834 452 C 822 442, 811 434, 798 429",
          },
          {
            id: "az-2-press",
            label: "Orc Guard Pressure",
            side: "shadow",
            kind: "advance",
            path: "M 784 424 L 797 424",
          },
        ],
      },
      {
        step: 3,
        title: "Dáin Slays Azog Before the Threshold",
        summary:
          "Dáin cuts down Azog upon the stone steps of Moria; the broken Orc remnant flees back beneath the shadow of the mountain.",
        maneuvers: [
          {
            id: "az-3-strike",
            label: "Strike at the Steps",
            side: "ally",
            kind: "advance",
            path: "M 808 430 C 799 427, 792 425, 784 424",
          },
          {
            id: "az-3-rout",
            label: "Orc Rout Into Khazad-dûm",
            side: "shadow",
            kind: "advance",
            path: "M 792 420 L 776 422",
          },
        ],
      },
    ],
  },
  {
    battleId: "battle-five-armies",
    focusCoords: { x: 1188, y: 224 },
    focusScale: 2.35,
    phases: [
      {
        step: 1,
        title: "Bolg Sweeps Around the Mountain Spurs",
        summary:
          "Goblins and Wargs descend from the northern crags, forcing Elves and Men of Dale to fortify the twin southern spurs of Erebor.",
        maneuvers: [
          {
            id: "bfa-1-west",
            label: "Goblin Western Wing",
            side: "shadow",
            kind: "flank",
            path: "M 1164 178 C 1170 194, 1176 206, 1180 218",
          },
          {
            id: "bfa-1-east",
            label: "Ravenhill Assault",
            side: "shadow",
            kind: "flank",
            path: "M 1218 182 C 1212 198, 1204 210, 1197 220",
          },
          {
            id: "bfa-1-elves",
            label: "Woodland Elves Hold Spur",
            side: "ally",
            kind: "hold",
            path: "M 1178 238 L 1172 227",
          },
          {
            id: "bfa-1-dale",
            label: "Bard's Men Anchor Dale",
            side: "free",
            kind: "hold",
            path: "M 1196 240 L 1203 229",
          },
        ],
      },
      {
        step: 2,
        title: "Thorin's Sally From the Front Gate",
        summary:
          "Throwing down the gate-wall, Thorin's thirteen charge like thunder into Bolg's center while Dáin's mattocks drive from the east.",
        maneuvers: [
          {
            id: "bfa-2-thorin",
            label: "Thorin's Gate Sally",
            side: "free",
            kind: "advance",
            path: "M 1185 216 C 1186 223, 1187 230, 1188 238",
          },
          {
            id: "bfa-2-dain",
            label: "Dáin's Phalanx Push",
            side: "ally",
            kind: "flank",
            path: "M 1220 222 C 1212 224, 1204 226, 1195 228",
          },
          {
            id: "bfa-2-bolg",
            label: "Bolg's Bodyguard Encirclement",
            side: "shadow",
            kind: "siege",
            path: "M 1180 232 C 1184 241, 1192 241, 1196 232",
          },
        ],
      },
      {
        step: 3,
        title: "Great Eagles & Beorn Shatter the Host",
        summary:
          "Eagles stoop from the western peaks to clear Ravenhill as Beorn breaks Bolg's guard, routing the Goblin army north.",
        maneuvers: [
          {
            id: "bfa-3-eagles",
            label: "Eagles Clear the Crags",
            side: "ally",
            kind: "flank",
            path: "M 1144 196 C 1160 202, 1172 211, 1184 220",
          },
          {
            id: "bfa-3-beorn",
            label: "Beorn Breaks the Guard",
            side: "free",
            kind: "advance",
            path: "M 1164 236 C 1174 232, 1182 230, 1190 228",
          },
          {
            id: "bfa-3-rout",
            label: "Goblin Flight North",
            side: "shadow",
            kind: "advance",
            path: "M 1195 214 C 1204 200, 1214 188, 1224 176",
          },
        ],
      },
    ],
  },
  {
    battleId: "skirmish-weathertop",
    focusCoords: { x: 592, y: 332 },
    focusScale: 2.4,
    phases: [
      {
        step: 1,
        title: "Shadow Creeps Up the Weather Hills",
        summary:
          "Below the ruined crown of Amon Sûl, Aragorn lights a watch-fire in the western dell as five Nazgûl ascend from the East Road.",
        maneuvers: [
          {
            id: "wt-1-camp",
            label: "Western Dell Watchfire",
            side: "free",
            kind: "hold",
            path: "M 584 340 L 591 333",
          },
          {
            id: "wt-1-creep",
            label: "Nazgûl Night Ascent",
            side: "shadow",
            kind: "advance",
            path: "M 622 320 C 612 323, 604 327, 597 330",
          },
        ],
      },
      {
        step: 2,
        title: "Five Ringwraiths Close the Circle",
        summary:
          "Closing from north and south in the dark, the Witch-king lunges past the flames and strikes Frodo with a cursed Morgul-blade.",
        maneuvers: [
          {
            id: "wt-2-north",
            label: "Northern Ridge Pincer",
            side: "shadow",
            kind: "siege",
            path: "M 588 310 C 590 318, 591 324, 592 329",
          },
          {
            id: "wt-2-south",
            label: "Witch-king's Thrust",
            side: "shadow",
            kind: "siege",
            path: "M 614 344 C 606 341, 599 338, 594 335",
          },
        ],
      },
      {
        step: 3,
        title: "Strider's Firebrands Drive Off the Nine",
        summary:
          "Leaping forward with blazing brands in both hands, Aragorn scatters the Nazgûl down the hillside and speeds the Hobbits east.",
        maneuvers: [
          {
            id: "wt-3-brands",
            label: "Blazing Firebrand Counter",
            side: "free",
            kind: "advance",
            path: "M 590 334 C 596 330, 603 326, 611 324",
          },
          {
            id: "wt-3-retreat",
            label: "Nazgûl Withdrawal",
            side: "shadow",
            kind: "advance",
            path: "M 597 336 C 607 340, 617 346, 626 352",
          },
          {
            id: "wt-3-flight",
            label: "Flight Toward Bruinen",
            side: "ally",
            kind: "flank",
            path: "M 594 330 C 610 326, 626 322, 642 320",
          },
        ],
      },
    ],
  },
  {
    battleId: "battle-khazad-dum",
    focusCoords: { x: 774, y: 424 },
    focusScale: 2.45,
    phases: [
      {
        step: 1,
        title: "Drums in the Deep & Flight From Mazarbul",
        summary:
          "Orc hordes and a cave-troll burst into the Chamber of Mazarbul; the Fellowship fights eastward down the Second Hall toward the chasm.",
        maneuvers: [
          {
            id: "kd-1-goblins",
            label: "Moria Goblin Pursuit",
            side: "shadow",
            kind: "advance",
            path: "M 756 422 C 763 422, 769 423, 775 424",
          },
          {
            id: "kd-1-balrog",
            label: "Durin's Bane Awakes",
            side: "shadow",
            kind: "siege",
            path: "M 758 412 C 765 415, 771 419, 776 422",
          },
          {
            id: "kd-1-fellowship",
            label: "Company's Eastern Retreat",
            side: "free",
            kind: "advance",
            path: "M 768 424 C 775 424, 782 424, 789 424",
          },
        ],
      },
      {
        step: 2,
        title: "The Flame of Anor Upon the Bridge",
        summary:
          "Gandalf turns alone upon the narrow stone arch above the abyss, crossing Glamdring and staff against the Balrog's blade and whip.",
        maneuvers: [
          {
            id: "kd-2-stand",
            label: "Gandalf Holds the Span",
            side: "free",
            kind: "hold",
            path: "M 784 424 L 775 424",
          },
          {
            id: "kd-2-flame",
            label: "Balrog Bridge Assault",
            side: "shadow",
            kind: "advance",
            path: "M 766 424 L 774 424",
          },
          {
            id: "kd-2-escape",
            label: "Fellowship Covers the Gate",
            side: "ally",
            kind: "flank",
            path: "M 782 424 C 788 424, 793 424, 798 425",
          },
        ],
      },
      {
        step: 3,
        title: "Shattered Bridge & Dimrill Dale",
        summary:
          "Gandalf strikes the span apart with his staff; he plunges into the abyss with Durin's Bane as the weeping Company breaks into sunlight.",
        maneuvers: [
          {
            id: "kd-3-abyss",
            label: "Plunge Into the Abyss",
            side: "shadow",
            kind: "siege",
            path: "M 774 424 C 774 419, 774 414, 774 408",
          },
          {
            id: "kd-3-dale",
            label: "Breakout to Dimrill Dale",
            side: "free",
            kind: "advance",
            path: "M 788 424 C 799 426, 814 432, 836 444",
          },
        ],
      },
    ],
  },
  {
    battleId: "breaking-fellowship",
    focusCoords: { x: 956, y: 622 },
    focusScale: 2.35,
    phases: [
      {
        step: 1,
        title: "Uruk-hai Raid Across Parth Galen",
        summary:
          "Saruman's Uruk-hai and Mordor Orcs sweep down the wooded western shore of Nen Hithoel to hunt the Ring-bearer.",
        maneuvers: [
          {
            id: "bf-1-north",
            label: "Isengard Uruk Raiders",
            side: "shadow",
            kind: "advance",
            path: "M 926 604 C 936 610, 944 615, 951 619",
          },
          {
            id: "bf-1-south",
            label: "Mordor Trackers Flank",
            side: "shadow",
            kind: "flank",
            path: "M 932 636 C 940 630, 946 626, 952 624",
          },
        ],
      },
      {
        step: 2,
        title: "Horn of Gondor & Boat Across the Lake",
        summary:
          "Boromir holds the wooded ridge for Merry and Pippin while Frodo and Sam paddle unseen across Nen Hithoel toward Emyn Muil.",
        maneuvers: [
          {
            id: "bf-2-boromir",
            label: "Boromir's Last Stand",
            side: "free",
            kind: "hold",
            path: "M 951 622 L 941 618",
          },
          {
            id: "bf-2-boats",
            label: "Frodo & Sam Slip East",
            side: "ally",
            kind: "fleet",
            path: "M 955 624 C 961 624, 968 625, 976 627",
          },
        ],
      },
      {
        step: 3,
        title: "Three Hunters Pursue Across Rohan",
        summary:
          "Raiders haul the two Hobbits northwest toward Isengard while Aragorn, Legolas, and Gimli race in pursuit.",
        maneuvers: [
          {
            id: "bf-3-captors",
            label: "Uglúk's Flight to Isengard",
            side: "shadow",
            kind: "advance",
            path: "M 950 618 C 930 606, 908 595, 884 586",
          },
          {
            id: "bf-3-hunters",
            label: "Three Hunters Pursuit",
            side: "free",
            kind: "advance",
            path: "M 952 625 C 933 614, 912 604, 892 596",
          },
        ],
      },
    ],
  },
  {
    battleId: "battle-helms-deep",
    focusCoords: { x: 782, y: 655 },
    focusScale: 2.35,
    phases: [
      {
        step: 1,
        title: "Night Assault on the Deeping Wall",
        summary:
          "Ten thousand Uruk-hai storm up the Coomb under driving stormclouds as Théoden's defenders hold the Hornburg ramparts.",
        maneuvers: [
          {
            id: "hd-1-siege",
            label: "Uruk-hai Coomb Assault",
            side: "shadow",
            kind: "siege",
            path: "M 756 632 C 765 639, 772 646, 778 652",
          },
          {
            id: "hd-1-ram",
            label: "Gate & Causeway Push",
            side: "shadow",
            kind: "advance",
            path: "M 762 666 C 769 662, 774 659, 779 656",
          },
          {
            id: "hd-1-wall",
            label: "Deeping Wall Defense",
            side: "free",
            kind: "hold",
            path: "M 786 654 L 779 655",
          },
        ],
      },
      {
        step: 2,
        title: "Blasting-Fire Breaches the Culvert",
        summary:
          "Saruman's blasting-fire tears open the wall; Aragorn and Gimli buy time for the defenders to pull back into the Keep and Caves.",
        maneuvers: [
          {
            id: "hd-2-breach",
            label: "Culvert Breach",
            side: "shadow",
            kind: "advance",
            path: "M 772 654 C 779 655, 785 656, 791 658",
          },
          {
            id: "hd-2-keep",
            label: "Hornburg Keep Rally",
            side: "free",
            kind: "hold",
            path: "M 784 657 L 794 666",
          },
        ],
      },
      {
        step: 3,
        title: "Dawn Cavalry Charge & Huorn Forest Trap",
        summary:
          "Théoden rides out at sunrise while Gandalf and Erkenbrand thunder down the east ridge, herding the shattered host into waiting Huorns.",
        maneuvers: [
          {
            id: "hd-3-sally",
            label: "Théoden's Dawn Sally",
            side: "free",
            kind: "advance",
            path: "M 784 655 C 776 651, 768 647, 760 643",
          },
          {
            id: "hd-3-gandalf",
            label: "Gandalf & Erkenbrand Charge",
            side: "ally",
            kind: "flank",
            path: "M 816 636 C 804 642, 794 648, 784 653",
          },
          {
            id: "hd-3-huorns",
            label: "Huorn Wood Seals the Coomb",
            side: "ally",
            kind: "siege",
            path: "M 750 644 C 756 649, 762 655, 764 662",
          },
        ],
      },
    ],
  },
  {
    battleId: "destruction-isengard",
    focusCoords: { x: 752, y: 582 },
    focusScale: 2.25,
    phases: [
      {
        step: 1,
        title: "The Last March Out of Fangorn",
        summary:
          "Roused at Derndingle, Treebeard leads the Ents and Huorns westward across Nan Curunír under starlight.",
        maneuvers: [
          {
            id: "is-1-march",
            label: "Ents March From Fangorn",
            side: "free",
            kind: "advance",
            path: "M 806 574 C 786 576, 768 579, 752 581",
          },
          {
            id: "is-1-ring",
            label: "Saruman's Ring Garrison",
            side: "shadow",
            kind: "hold",
            path: "M 756 592 L 744 584",
          },
        ],
      },
      {
        step: 2,
        title: "Ringwall Torn Stone From Stone",
        summary:
          "Huorns encircle the valley while Ents wrench open Isengard's iron gates and shatter the southern stone ring around Orthanc.",
        maneuvers: [
          {
            id: "is-2-gate",
            label: "Breach of the South Gate",
            side: "free",
            kind: "siege",
            path: "M 754 580 L 745 582",
          },
          {
            id: "is-2-wall",
            label: "West Ring Encirclement",
            side: "free",
            kind: "flank",
            path: "M 734 594 C 736 588, 738 585, 741 583",
          },
        ],
      },
      {
        step: 3,
        title: "Dams Broken — The Isen Drowns Orthanc",
        summary:
          "Ents smash Saruman's northern sluices, loosing the River Isen to extinguish the subterranean furnaces and trap the wizard in stone.",
        maneuvers: [
          {
            id: "is-3-flood",
            label: "Isen Sluices Released",
            side: "ally",
            kind: "fleet",
            path: "M 744 556 C 744 565, 744 574, 743 580",
          },
          {
            id: "is-3-outflow",
            label: "Floodwaters Surge South",
            side: "ally",
            kind: "fleet",
            path: "M 742 586 C 736 597, 728 609, 720 620",
          },
        ],
      },
    ],
  },
  {
    battleId: "fall-osgiliath",
    focusCoords: { x: 1048, y: 746 },
    focusScale: 2.35,
    phases: [
      {
        step: 1,
        title: "Morgul Legions Mass East of the Ruin",
        summary:
          "Beneath the Dawnless Day, Gothmog marches out of Morgul Vale while Faramir's garrison braces behind the western wall.",
        maneuvers: [
          {
            id: "os-1-morgul",
            label: "Morgul Advance From East",
            side: "shadow",
            kind: "advance",
            path: "M 1086 750 C 1074 748, 1064 747, 1054 746",
          },
          {
            id: "os-1-hold",
            label: "Faramir's West Bank Watch",
            side: "free",
            kind: "hold",
            path: "M 1042 746 L 1046 746",
          },
        ],
      },
      {
        step: 2,
        title: "Shadow Rafts Cross the Anduin",
        summary:
          "Secret boats and pontoon bridges breach the river north and south of the shattered dome, flanking the Gondorian defenders.",
        maneuvers: [
          {
            id: "os-2-north",
            label: "Northern Ferry Breach",
            side: "shadow",
            kind: "fleet",
            path: "M 1056 734 C 1050 738, 1044 742, 1039 746",
          },
          {
            id: "os-2-south",
            label: "Southern Raft Flank",
            side: "shadow",
            kind: "flank",
            path: "M 1056 758 C 1050 754, 1044 751, 1039 748",
          },
        ],
      },
      {
        step: 3,
        title: "Fighting Retreat Across the Pelennor Causeway",
        summary:
          "Outnumbered under Nazgûl terror, Faramir leads a rearguard withdrawal west until Prince Imrahil's cavalry rides out to shield the gate.",
        maneuvers: [
          {
            id: "os-3-retreat",
            label: "Faramir's Rearguard Retreat",
            side: "free",
            kind: "advance",
            path: "M 1042 747 C 1035 748, 1029 748, 1022 748",
          },
          {
            id: "os-3-imrahil",
            label: "Swan-Knights Sortie",
            side: "ally",
            kind: "flank",
            path: "M 1018 742 C 1024 743, 1029 744, 1034 746",
          },
        ],
      },
    ],
  },
  {
    battleId: "battle-pelennor",
    focusCoords: { x: 1024, y: 756 },
    focusScale: 2.15,
    phases: [
      {
        step: 1,
        title: "Siege Encirclement & Grond at the Gate",
        summary:
          "Mordor's siege engines, Haradrim Mûmakil, and Easterlings ring Minas Tirith from east and south, shattering the Great Gate at midnight.",
        maneuvers: [
          {
            id: "pel-1-east",
            label: "Morgul Siege Trains",
            side: "shadow",
            kind: "siege",
            path: "M 1052 748 C 1042 748, 1032 748, 1023 748",
          },
          {
            id: "pel-1-south",
            label: "Haradrim Southern Ring",
            side: "shadow",
            kind: "advance",
            path: "M 1046 774 C 1036 768, 1028 762, 1022 754",
          },
          {
            id: "pel-1-citadel",
            label: "White City Walls",
            side: "free",
            kind: "hold",
            path: "M 1014 748 L 1019 748",
          },
        ],
      },
      {
        step: 2,
        title: "Horns of Rohan — Dawn Across the Pelennor",
        summary:
          "Guided past enemy outposts through Drúadan Forest, Théoden's six thousand Riders burst across the Rammas Echor into the northern siege flank.",
        maneuvers: [
          {
            id: "pel-2-rohan",
            label: "Ride of the Rohirrim",
            side: "free",
            kind: "flank",
            path: "M 976 720 C 994 726, 1012 732, 1028 740",
          },
          {
            id: "pel-2-sweep",
            label: "Sweep Toward the Witch-king",
            side: "free",
            kind: "advance",
            path: "M 1028 740 C 1036 747, 1039 755, 1037 764",
          },
          {
            id: "pel-2-mumakil",
            label: "Gothmog & Haradrim Reserves",
            side: "shadow",
            kind: "flank",
            path: "M 1046 762 L 1038 760",
          },
        ],
      },
      {
        step: 3,
        title: "The Black Fleet Turns White at Harlond",
        summary:
          "Aragorn lands up the Anduin with captured Corsair ships bearing the White Tree standard, crushing Mordor between Harlond, Rohan, and Imrahil.",
        maneuvers: [
          {
            id: "pel-3-fleet",
            label: "Aragorn's Anduin Fleet",
            side: "ally",
            kind: "fleet",
            path: "M 1004 804 C 1016 794, 1026 784, 1032 770",
          },
          {
            id: "pel-3-imrahil",
            label: "Gondor Citadel Sally",
            side: "free",
            kind: "advance",
            path: "M 1020 750 C 1026 754, 1031 758, 1035 762",
          },
        ],
      },
    ],
  },
  {
    battleId: "battle-morannon",
    focusCoords: { x: 1104, y: 668 },
    focusScale: 2.35,
    phases: [
      {
        step: 1,
        title: "Host of the West Advances to the Teeth",
        summary:
          "Six thousand captains and soldiers march up to the iron Black Gate to draw Sauron's gaze north away from Mount Doom.",
        maneuvers: [
          {
            id: "mor-1-march",
            label: "West Host March",
            side: "free",
            kind: "advance",
            path: "M 1068 672 C 1078 669, 1086 667, 1094 665",
          },
          {
            id: "mor-1-hills",
            label: "Twin Slag-Hill Rings",
            side: "free",
            kind: "hold",
            path: "M 1093 660 L 1099 665",
          },
        ],
      },
      {
        step: 2,
        title: "Surrounded Ten-to-One Before Udûn",
        summary:
          "Out of Cirith Gorgor and the slag-slopes swarm tenfold legions of Orcs, Easterlings, and Olog-hai to seal every line of retreat.",
        maneuvers: [
          {
            id: "mor-2-gate",
            label: "Udûn Gate Avalanche",
            side: "shadow",
            kind: "siege",
            path: "M 1126 672 C 1116 670, 1108 668, 1102 666",
          },
          {
            id: "mor-2-north",
            label: "Ash Ridge Flank",
            side: "shadow",
            kind: "flank",
            path: "M 1114 646 C 1109 652, 1104 657, 1100 661",
          },
          {
            id: "mor-2-south",
            label: "Morgai Jaw Envelopment",
            side: "shadow",
            kind: "flank",
            path: "M 1112 686 C 1108 678, 1104 672, 1101 668",
          },
        ],
      },
      {
        step: 3,
        title: "Eagles Descend & the Shadow Unravels",
        summary:
          "Gwaihir and the Great Eagles swoop down against the Nazgûl—and in that hour the One Ring falls into Orodruin, shattering Sauron's host.",
        maneuvers: [
          {
            id: "mor-3-eagles",
            label: "Great Eagles Strike Nazgûl",
            side: "ally",
            kind: "flank",
            path: "M 1080 642 C 1088 649, 1095 656, 1100 662",
          },
          {
            id: "mor-3-collapse",
            label: "Mordor Army Scatter",
            side: "shadow",
            kind: "advance",
            path: "M 1104 666 C 1116 672, 1128 678, 1140 684",
          },
        ],
      },
    ],
  },
];

export const BATTLE_TACTICS_BY_ID = new Map(BATTLE_TACTICS.map((t) => [t.battleId, t]));

/** Extracts a clean anchor coordinate along an SVG path for maneuver callout placement. */
export function getManeuverAnchor(path: string): { x: number; y: number } {
  const nums = path.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  if (nums.length >= 4) {
    const x1 = nums[0]!;
    const y1 = nums[1]!;
    const x2 = nums[nums.length - 2]!;
    const y2 = nums[nums.length - 1]!;
    return {
      x: Math.round(((x1 + x2) / 2) * 10) / 10,
      y: Math.round(((y1 + y2) / 2) * 10) / 10,
    };
  }
  return { x: 800, y: 550 };
}
