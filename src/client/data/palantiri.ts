import type { PalantirId, PalantirStone } from "./types.ts";

export const PALANTIRI: PalantirStone[] = [
  {
    id: "tower-hills",
    name: "Elendil's Stone",
    locationLabel: "Emyn Beraid (Tower Hills), Lindon",
    keeper: "Círdan & the High Elves of Lindon",
    status: "Unclouded · Aligned solely West toward Avallónë",
    coords: { x: 356, y: 344 },
    linkedIds: ["annuminas", "amon-sul"],
    visions: [
      "Far across the Sundering Seas, pale silver light glimmers along the white quays of Avallónë upon Tol Eressëa.",
      "Through mist over Belegaer, tall swan-prowed ships glide west along the Straight Road, beyond the bent circles of the world.",
      "Elendil once stood at this white tower looking homeward toward sunken Númenor; the Enemy never ensnared this western crystal.",
    ],
  },
  {
    id: "annuminas",
    name: "Stone of Annúminas",
    locationLabel: "Lake Evendim (Nenuial), Arnor",
    keeper: "High Kings of Arnor (lost in the Icebay T.A. 1975)",
    status: "Echoes of Arnor · Sunken beneath northern ice",
    coords: { x: 425, y: 278 },
    linkedIds: ["tower-hills", "amon-sul", "osgiliath"],
    visions: [
      "White marble terraces gleam beside Lake Evendim in Arnor's golden noon, before the North-kingdom fractured into three realms.",
      "Through cold winter sleet off Forochel, King Arvedui's ice-locked ship groans under snow-storms as the Lossoth shout warnings from the shore.",
      "Deep beneath green frozen waters, a faint starry spark still answers the ancient kindred stones of Gondor.",
    ],
  },
  {
    id: "amon-sul",
    name: "Master-Stone of Amon Sûl",
    locationLabel: "Weathertop (Weather Hills), Arnor",
    keeper: "Watchtower of Arnor (lost with Annúminas T.A. 1975)",
    status: "Chief northern crystal · Once tuned to Osgiliath",
    coords: { x: 592, y: 332 },
    linkedIds: ["tower-hills", "annuminas", "orthanc", "osgiliath"],
    visions: [
      "Across three hundred leagues of Eriador and Rohan, the high stone spire of Amon Sûl once traded swift counsel directly with the Dome of Stars.",
      "Flickering torchlight reveals five hooded shapes creeping through shattered masonry around a lonely fire in the western dell.",
      "Rangers of the North still sweep past the ruined watch-ring under cold starlight, keeping silent vigil over the Great East Road.",
    ],
  },
  {
    id: "orthanc",
    name: "Stone of Orthanc",
    locationLabel: "Tower of Orthanc, Isengard",
    keeper: "Saruman the White · Later claimed by Aragorn II",
    status: "Perilous · Entangled with the Dark Tower",
    coords: { x: 742, y: 582 },
    linkedIds: ["amon-sul", "osgiliath", "minas-anor", "minas-ithil"],
    perilous: true,
    visions: [
      "Black obsidian mirrors gleam inside Orthanc's pinnacle chamber as Saruman bends over ancient maps of Rohan and the Shire.",
      "Deep in Nan Curunír, floodwaters rise from the broken Isen while one small Hobbit lifts the heavy glass globe from sunken steps.",
      "With iron will and the Blade Reforged in hand, Aragorn Elessar wrests the Orthanc-stone free from Mordor's mastery.",
    ],
  },
  {
    id: "osgiliath",
    name: "Great Stone of Osgiliath",
    locationLabel: "Dome of Stars, Osgiliath",
    keeper: "Kings of Gondor (lost in the Anduin T.A. 1437)",
    status: "Master-Stone · Sunken beneath the Great River",
    coords: { x: 1048, y: 746 },
    linkedIds: ["annuminas", "amon-sul", "orthanc", "minas-anor", "minas-ithil"],
    visions: [
      "Beneath a painted sky dome studded with silver stars, the chief crystal of Middle-earth once overheard every whispered thought between all seven stones.",
      "Amid the Kin-strife's flames, the giant sphere plunges from the burning tower bridge into the rushing dark currents of the Anduin.",
      "Centuries later, shadowy barges and dark hosts cross the broken arches above where the sunken master-stone lies shrouded in silt.",
    ],
  },
  {
    id: "minas-anor",
    name: "The Anor-Stone",
    locationLabel: "Tower of Ecthelion, Minas Tirith",
    keeper: "Steward Denethor II · High King Elessar",
    status: "Guarded in the White Tower · Aged by contest with Mordor",
    coords: { x: 1018, y: 748 },
    linkedIds: ["orthanc", "osgiliath", "minas-ithil"],
    visions: [
      "High above seven white walls, Steward Denethor gazes tirelessly eastward into the secret chamber, his proud will bent by dark visions of Mordor's endless hosts.",
      "Silver mist parts over the southern river to reveal black Corsair sails turning swiftly north—yet the gaze hides who steers their oars.",
      "Under the Fourth Age dawn, only kings of true blood turn the crystal cleanly toward peaceful horizons without scorch or shadow.",
    ],
  },
  {
    id: "minas-ithil",
    name: "The Ithil-Stone",
    locationLabel: "Minas Morgul (formerly Minas Ithil) · Barad-dûr",
    keeper: "Seized by the Nazgûl (T.A. 2002) · Held in Barad-dûr",
    status: "Corrupted · Answers directly to Sauron",
    coords: { x: 1094, y: 752 },
    linkedIds: ["orthanc", "osgiliath", "minas-anor"],
    perilous: true,
    visions: [
      "Cold corpselight shimmers across the bridge of Morgul Vale where the moon-white tower once guarded the eastern borders of Gondor.",
      "Across Gorgoroth's choking soot, countless banners muster inside Udûn's iron bowl awaiting the Witch-king's signal.",
      "The stolen Ithil-stone burns at the dark summit of Barad-dûr, linking every unguarded crystal back to the Dark Lord's throne.",
    ],
  },
];

export const PALANTIR_BY_ID = new Map(PALANTIRI.map((stone) => [stone.id, stone]));

export interface PalantirVisionResult {
  text: string;
  isEyeEncounter: boolean;
  step: number;
  totalSteps: number;
}

/**
 * Resolves the crystal vision for a given Seeing-stone.
 * Gazing while wearing the One Ring, or pushing deep into a perilous stone (Orthanc / Ithil),
 * triggers a direct confrontation with the Lidless Eye of Barad-dûr.
 */
export function getPalantirVision(
  stoneId: PalantirId,
  visionIndex: number,
  isRingMode: boolean,
): PalantirVisionResult {
  const stone = PALANTIR_BY_ID.get(stoneId) ?? PALANTIRI[0]!;
  const totalSteps = stone.perilous ? stone.visions.length + 1 : stone.visions.length;
  const normalized = ((visionIndex % totalSteps) + totalSteps) % totalSteps;

  if (isRingMode || (stone.perilous && normalized >= stone.visions.length)) {
    const ringWarning = isRingMode
      ? "The golden band upon your finger flares inside the crystal! Through swirling smoke, the Lidless Eye of Barad-dûr snaps straight onto your gaze—'I see you!'—burning across every stone in Middle-earth."
      : "The grey mist cracks open in sudden flame! You peer too deep into a stone bound to Barad-dûr, and the Lidless Eye—rimmed with molten fire—wrenches your thoughts toward the Dark Tower!";
    return {
      text: ringWarning,
      isEyeEncounter: true,
      step: normalized + 1,
      totalSteps,
    };
  }

  return {
    text: stone.visions[normalized] ?? stone.visions[0]!,
    isEyeEncounter: false,
    step: normalized + 1,
    totalSteps,
  };
}
