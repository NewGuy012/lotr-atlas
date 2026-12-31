import type { Selection, StorybookVolumeId } from "./types.ts";

export interface StorybookVolumeMeta {
  id: StorybookVolumeId;
  title: string;
  spreadCount: number;
}

/** Lightweight storybook manifest kept outside the lazy illuminated spreads chunk. */
export const STORYBOOK_VOLUME_META: readonly StorybookVolumeMeta[] = [
  {
    id: "two-trees-silmarils",
    title: "The Two Trees & the Silmarils",
    spreadCount: 6,
  },
  { id: "beren-luthien", title: "Beren & Lúthien", spreadCount: 6 },
  { id: "children-of-hurin", title: "The Children of Húrin", spreadCount: 6 },
  { id: "fall-of-gondolin", title: "The Fall of Gondolin", spreadCount: 6 },
  { id: "voyage-of-earendil", title: "The Voyage of Eärendil", spreadCount: 6 },
  {
    id: "akallabeth-numenor",
    title: "Akallabêth · Downfall of Númenor",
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
      volumeId: "beren-luthien",
      label: "Tol-in-Gaurhoth & the First Age",
      hint: "Vol. II · Beren & Lúthien",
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
      volumeId: "fall-of-gondolin",
      label: "Glorfindel & Gondolin's Exiles",
      hint: "Vol. IV · Gondolin",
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
      hint: "Vol. VI · Westernesse",
    },
  ],
  [
    "location:meneltarma",
    {
      volumeId: "akallabeth-numenor",
      label: "Meneltarma & the Downfall",
      hint: "Vol. VI · Akallabêth",
    },
  ],
  [
    "location:armenelos",
    {
      volumeId: "akallabeth-numenor",
      label: "Armenelos & the White Tree",
      hint: "Vol. VI · Akallabêth",
    },
  ],
  [
    "location:romenna",
    {
      volumeId: "akallabeth-numenor",
      label: "Rómenna & the Nine Ships",
      hint: "Vol. VI · Akallabêth",
    },
  ],
  [
    "location:andunie",
    {
      volumeId: "akallabeth-numenor",
      label: "Andúnië & the Faithful",
      hint: "Vol. VI · Akallabêth",
    },
  ],
  [
    "location:eldalonde",
    {
      volumeId: "akallabeth-numenor",
      label: "Gifts of Elenna & Eldalondë",
      hint: "Vol. VI · Akallabêth",
    },
  ],
  [
    "character:elendil",
    {
      volumeId: "akallabeth-numenor",
      label: "Akallabêth Illustrated Tale",
      hint: "Vol. VI · Nine Ships",
    },
  ],
  [
    "character:isildur",
    {
      volumeId: "akallabeth-numenor",
      label: "Nimloth & the Downfall",
      hint: "Vol. VI · Akallabêth",
    },
  ],
  [
    "location:minas-tirith",
    {
      volumeId: "akallabeth-numenor",
      label: "Armenelos & the White Tree",
      hint: "Vol. VI · Akallabêth",
    },
  ],
  [
    "location:osgiliath",
    {
      volumeId: "akallabeth-numenor",
      label: "Exile Capital & the Nine Ships",
      hint: "Vol. VI · Akallabêth",
    },
  ],
  [
    "location:weathertop",
    {
      volumeId: "akallabeth-numenor",
      label: "Elendil & the Northern Stones",
      hint: "Vol. VI · Akallabêth",
    },
  ],
  [
    "location:isengard",
    {
      volumeId: "akallabeth-numenor",
      label: "Númenórean Craft & Palantíri",
      hint: "Vol. VI · Akallabêth",
    },
  ],
  [
    "battle:battle-gwathlo",
    {
      volumeId: "akallabeth-numenor",
      label: "Númenor at Its Zenith",
      hint: "Vol. VI · Akallabêth",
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
