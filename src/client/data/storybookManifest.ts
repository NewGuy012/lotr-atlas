import type { Selection, StorybookEraId, StorybookVolumeId } from "./types.ts";

export interface StorybookVolumeMeta {
  id: StorybookVolumeId;
  era: StorybookEraId;
  title: string;
  spreadCount: number;
}

/** Lightweight storybook manifest kept outside the lazy illuminated spreads chunk. */
export const STORYBOOK_VOLUME_META: readonly StorybookVolumeMeta[] = [
  {
    id: "two-trees-silmarils",
    era: "first-age",
    title: "The Two Trees & the Silmarils",
    spreadCount: 6,
  },
  {
    id: "beren-luthien",
    era: "first-age",
    title: "Beren & Lúthien",
    spreadCount: 6,
  },
  {
    id: "children-of-hurin",
    era: "first-age",
    title: "The Children of Húrin",
    spreadCount: 6,
  },
  {
    id: "fall-of-gondolin",
    era: "first-age",
    title: "The Fall of Gondolin",
    spreadCount: 6,
  },
  {
    id: "voyage-of-earendil",
    era: "first-age",
    title: "The Voyage of Eärendil",
    spreadCount: 6,
  },
  {
    id: "rings-of-power-eregion",
    era: "second-age",
    title: "The Rings of Power & Fall of Eregion",
    spreadCount: 6,
  },
  {
    id: "akallabeth-numenor",
    era: "second-age",
    title: "Akallabêth · Downfall of Númenor",
    spreadCount: 6,
  },
  {
    id: "last-alliance-chronicle",
    era: "second-age",
    title: "The Realms in Exile & Last Alliance",
    spreadCount: 6,
  },
];

export const STORYBOOK_VOLUME_COUNT = STORYBOOK_VOLUME_META.length;

export const STORYBOOK_VOLUME_META_BY_ID = new Map<
  StorybookVolumeId,
  StorybookVolumeMeta
>(STORYBOOK_VOLUME_META.map((v) => [v.id, v]));

export interface StorybookDetailLinkSpec {
  volumeId: StorybookVolumeId;
  label: string;
  hint: string;
}

const STORYBOOK_DETAIL_LINKS = new Map<string, StorybookDetailLinkSpec>([
  [
    "character:galadriel",
    {
      volumeId: "two-trees-silmarils",
      label: "Two Trees & Helcaraxë",
      hint: "Vol. I · Silmarils",
    },
  ],
  [
    "character:celeborn",
    {
      volumeId: "two-trees-silmarils",
      label: "Elder Days of Aman & Doriath",
      hint: "Vol. I · Two Trees",
    },
  ],
  [
    "character:shelob",
    {
      volumeId: "two-trees-silmarils",
      label: "Ungoliant & the Unlight",
      hint: "Vol. I · Two Trees",
    },
  ],
  [
    "location:lothlorien",
    {
      volumeId: "two-trees-silmarils",
      label: "Memory of Laurelin's Gold",
      hint: "Vol. I · Two Trees",
    },
  ],
  [
    "character:aragorn",
    {
      volumeId: "beren-luthien",
      label: "Tale of Beren & Lúthien",
      hint: "Vol. II · First Age",
    },
  ],
  [
    "character:arwen",
    {
      volumeId: "beren-luthien",
      label: "Lúthien Tinúviel & the Evenstar",
      hint: "Vol. II · First Age",
    },
  ],
  [
    "character:thranduil",
    {
      volumeId: "beren-luthien",
      label: "Menegroth & Doriath's Caves",
      hint: "Vol. II · Beren & Lúthien",
    },
  ],
  [
    "character:sauron",
    {
      volumeId: "rings-of-power-eregion",
      label: "Annatar & the Forging of the One",
      hint: "Vol. VI · Second Age",
    },
  ],
  [
    "character:gil-galad",
    {
      volumeId: "rings-of-power-eregion",
      label: "War of the Elves & Sauron",
      hint: "Vol. VI · Second Age",
    },
  ],
  [
    "location:moria",
    {
      volumeId: "rings-of-power-eregion",
      label: "Khazad-dûm & the Doors of Durin",
      hint: "Vol. VI · Eregion",
    },
  ],
  [
    "character:smaug",
    {
      volumeId: "children-of-hurin",
      label: "Glaurung, Father of Dragons",
      hint: "Vol. III · Children of Húrin",
    },
  ],
  [
    "character:gandalf",
    {
      volumeId: "fall-of-gondolin",
      label: "Glamdring & the Fall of Gondolin",
      hint: "Vol. IV · First Age",
    },
  ],
  [
    "character:thorin",
    {
      volumeId: "fall-of-gondolin",
      label: "Orcrist, Blade of Gondolin",
      hint: "Vol. IV · First Age",
    },
  ],
  [
    "character:bilbo",
    {
      volumeId: "fall-of-gondolin",
      label: "Sting & Gondolin's Fall",
      hint: "Vol. IV · First Age",
    },
  ],
  [
    "character:great-eagles",
    {
      volumeId: "fall-of-gondolin",
      label: "Thorondor at Eagle's Cleft",
      hint: "Vol. IV · Gondolin",
    },
  ],
  [
    "character:durins-bane",
    {
      volumeId: "fall-of-gondolin",
      label: "Balrogs of the Elder Days",
      hint: "Vol. IV · Gondolin",
    },
  ],
  [
    "location:rivendell",
    {
      volumeId: "rings-of-power-eregion",
      label: "Elrond Founds Imladris",
      hint: "Vol. VI · S.A. 1697",
    },
  ],
  [
    "character:elrond",
    {
      volumeId: "voyage-of-earendil",
      label: "Voyage of His Father Eärendil",
      hint: "Vol. V · Gil-Estel",
    },
  ],
  [
    "character:frodo",
    {
      volumeId: "voyage-of-earendil",
      label: "Starlight of Eärendil's Phial",
      hint: "Vol. V · Gil-Estel",
    },
  ],
  [
    "location:grey-havens",
    {
      volumeId: "voyage-of-earendil",
      label: "Círdan & the Ship Vingilot",
      hint: "Vol. V · Eärendil",
    },
  ],
  [
    "location:sunken-numenor",
    {
      volumeId: "akallabeth-numenor",
      label: "Read Akallabêth Tale",
      hint: "Vol. VII · Westernesse",
    },
  ],
  [
    "location:meneltarma",
    {
      volumeId: "akallabeth-numenor",
      label: "Meneltarma & the Downfall",
      hint: "Vol. VII · Akallabêth",
    },
  ],
  [
    "location:armenelos",
    {
      volumeId: "akallabeth-numenor",
      label: "Armenelos & the White Tree",
      hint: "Vol. VII · Akallabêth",
    },
  ],
  [
    "location:romenna",
    {
      volumeId: "akallabeth-numenor",
      label: "Rómenna & the Nine Ships",
      hint: "Vol. VII · Akallabêth",
    },
  ],
  [
    "location:andunie",
    {
      volumeId: "akallabeth-numenor",
      label: "Andúnië & the Faithful",
      hint: "Vol. VII · Akallabêth",
    },
  ],
  [
    "location:eldalonde",
    {
      volumeId: "akallabeth-numenor",
      label: "Gifts of Elenna & Eldalondë",
      hint: "Vol. VII · Akallabêth",
    },
  ],
  [
    "character:elendil",
    {
      volumeId: "last-alliance-chronicle",
      label: "Exiles & the Last Alliance",
      hint: "Vol. VIII · Second Age",
    },
  ],
  [
    "character:isildur",
    {
      volumeId: "last-alliance-chronicle",
      label: "Orodruin & the One Ring",
      hint: "Vol. VIII · Last Alliance",
    },
  ],
  [
    "character:anarion",
    {
      volumeId: "last-alliance-chronicle",
      label: "Founding of Gondor & Siege",
      hint: "Vol. VIII · Last Alliance",
    },
  ],
  [
    "location:minas-tirith",
    {
      volumeId: "akallabeth-numenor",
      label: "Armenelos & the White Tree",
      hint: "Vol. VII · Akallabêth",
    },
  ],
  [
    "location:osgiliath",
    {
      volumeId: "last-alliance-chronicle",
      label: "Dome of Stars & Exile Capital",
      hint: "Vol. VIII · S.A. 3320",
    },
  ],
  [
    "location:weathertop",
    {
      volumeId: "last-alliance-chronicle",
      label: "Amon Sûl & the Last Alliance",
      hint: "Vol. VIII · Second Age",
    },
  ],
  [
    "location:isengard",
    {
      volumeId: "last-alliance-chronicle",
      label: "Realms in Exile & Palantíri",
      hint: "Vol. VIII · Second Age",
    },
  ],
  [
    "location:barad-dur",
    {
      volumeId: "last-alliance-chronicle",
      label: "Dark Years & Seven-Year Siege",
      hint: "Vol. VIII · Second Age",
    },
  ],
  [
    "location:mount-doom",
    {
      volumeId: "last-alliance-chronicle",
      label: "Overthrow on Orodruin",
      hint: "Vol. VIII · S.A. 3441",
    },
  ],
  [
    "location:black-gate",
    {
      volumeId: "last-alliance-chronicle",
      label: "Battle Plain of Dagorlad",
      hint: "Vol. VIII · S.A. 3434",
    },
  ],
  [
    "location:minas-morgul",
    {
      volumeId: "last-alliance-chronicle",
      label: "Fall of Minas Ithil",
      hint: "Vol. VIII · S.A. 3429",
    },
  ],
  [
    "battle:battle-gwathlo",
    {
      volumeId: "rings-of-power-eregion",
      label: "Battle of the Gwathló",
      hint: "Vol. VI · S.A. 1700",
    },
  ],
  [
    "battle:battle-last-alliance",
    {
      volumeId: "last-alliance-chronicle",
      label: "War of the Last Alliance",
      hint: "Vol. VIII · S.A. 3434",
    },
  ],
]);

export function getStorybookDetailLink(
  selection: Selection,
): StorybookDetailLinkSpec | null {
  if (!selection) return null;
  return (
    STORYBOOK_DETAIL_LINKS.get(`${selection.kind}:${selection.id}`) ?? null
  );
}
