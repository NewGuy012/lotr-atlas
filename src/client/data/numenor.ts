import type {
  LineageMilestone,
  NumenorHeirloom,
  NumenorLandmark,
  Selection,
} from "./types.ts";

export const NUMENOR_LANDMARKS: NumenorLandmark[] = [
  {
    id: "meneltarma",
    name: "Meneltarma",
    eyebrow: "Heart of Elenna · Pillar of Heaven",
    title: "Meneltarma · The Open-Air Hallow",
    note: "Sacred flat-topped mountain in Númenor's center where the Three Prayers rose beneath circling Eagles of Manwë.",
    coords: { x: 174, y: 676 },
    illustrationId: "meneltarma-hallow",
  },
  {
    id: "armenelos",
    name: "Armenelos",
    eyebrow: "Capital of Westernesse · Arandor",
    title: "Armenelos & the White Tree Nimloth",
    note: "The Golden City beneath Meneltarma, famed for Nimloth's silver blossoms and later darkened by Sauron's smoking temple.",
    coords: { x: 208, y: 682 },
    illustrationId: "armenelos-meneltarma",
  },
  {
    id: "romenna",
    name: "Rómenna",
    eyebrow: "East Bay of Númenor · Star-Isle",
    title: "Rómenna & the East Bay of Númenor",
    note: "Great eastern shipyard of the Guild of Venturers where Elendil launched the Nine Ships through the tempest.",
    coords: { x: 202, y: 707 },
    illustrationId: "romenna-east-bay",
    eggId: "romennaBay",
  },
  {
    id: "andunie",
    name: "Andúnië",
    eyebrow: "Sunset Cliffs · Seat of the Faithful",
    title: "Andúnië · Western Haven of the Faithful",
    note: "Western port of Amandil and Elendil, keepers of the Ring of Barahir, Narsil, and the seven Palantíri.",
    coords: { x: 130, y: 689 },
    illustrationId: "andunie-haven",
  },
  {
    id: "eldalonde",
    name: "Eldalondë",
    eyebrow: "Bay of Eldanna · Nísimaldar",
    title: "Eldalondë the Green · Haven of the Eldar",
    note: "Fragrant western haven where white ships from Tol Eressëa brought Nimloth and the mallorn-seedlings.",
    coords: { x: 147, y: 724 },
    illustrationId: "eldalonde-haven",
  },
];

export const NUMENOR_LANDMARK_BY_ID = new Map(
  NUMENOR_LANDMARKS.map((lm) => [lm.id, lm]),
);

export function isNumenorLocationId(id: string): boolean {
  return id === "sunken-numenor" || NUMENOR_LANDMARK_BY_ID.has(id);
}

export const NUMENOREAN_HEIRLOOMS: NumenorHeirloom[] = [
  {
    id: "ring-of-barahir",
    name: "Ring of Barahir",
    origin:
      "First Age Elven-craft passed from Elros through the Lords of Andúnië.",
    thirdAgeFate:
      "Saved by Arvedui in Forochel and given by Elrond to Aragorn at age twenty.",
    link: { kind: "character", id: "aragorn" },
  },
  {
    id: "narsil-anduril",
    name: "Narsil → Andúril",
    origin:
      "Telchar's blade borne by High King Elendil when he cast down Sauron on Orodruin.",
    thirdAgeFate:
      "Shattered beside Elendil, kept in Imladris, and reforged as the Flame of the West.",
    link: { kind: "character", id: "aragorn" },
  },
  {
    id: "sceptre-annuminas",
    name: "Sceptre of Annúminas",
    origin:
      "Silver rod of the Lords of Andúnië and royal emblem of the Kings of Arnor.",
    thirdAgeFate:
      "Held in trust by Elrond after Arthedain's fall until King Elessar claimed it.",
    link: { kind: "location", id: "weathertop" },
  },
  {
    id: "seven-palantiri",
    name: "Seven Palantíri",
    origin:
      "Seeing-stones wrought by Fëanor and gifted to the Faithful of Andúnië.",
    thirdAgeFate:
      "Divided between Arnor and Gondor; Orthanc, Minas Tirith, and Tower Hills endured.",
    link: { kind: "location", id: "isengard" },
  },
  {
    id: "white-tree",
    name: "The White Tree",
    origin:
      "Seedling of Nimloth rescued by Isildur in Armenelos before Sauron's fire.",
    thirdAgeFate:
      "Planted in Minas Anor; its fourth sapling bloomed anew for King Elessar.",
    link: { kind: "location", id: "minas-tirith" },
  },
];

export const ROYAL_LINEAGE: LineageMilestone[] = [
  {
    id: "elros-elrond",
    branch: "root",
    name: "Elros Tar-Minyatur ↔ Elrond Half-elven",
    epithet: "Twin Sons of Eärendil & Elwing · Parting of the Half-elven",
    dates: "S.A. 32 – 442",
    realm: "Númenor & Lindon",
    summary:
      "Elros ruled Númenor for 410 years as first King of Westernesse; from his fourth descendant Silmariën sprang the Lords of Andúnië, while his twin brother Elrond remained among the Eldar and founded Rivendell.",
    bridgeNote:
      "Every King of Arnor and Gondor—and at last Aragorn—descended from Elros, while Elrond guarded their northern heirs and heirlooms through the entire Third Age.",
    illustrationKind: "character",
    illustrationId: "elrond",
    links: [
      {
        label: "Elrond Half-elven",
        selection: { kind: "character", id: "elrond" },
      },
      { label: "Rivendell", selection: { kind: "location", id: "rivendell" } },
    ],
  },
  {
    id: "amandil-elendil",
    branch: "trunk",
    name: "Amandil & High King Elendil the Tall",
    epithet: "Last Lord of Andúnië & First High King in Exile",
    dates: "S.A. 3119 – 3441",
    realm: "Andúnië → Arnor & Gondor",
    summary:
      "Amandil sailed west in a desperate plea to Valinor and never returned, entrusting the Faithful to his son Elendil. After escaping the Downfall, Elendil forged the Last Alliance with Gil-galad and perished slaying Sauron beside Mount Doom.",
    bridgeNote:
      "His sword Narsil and the Star of Elendil became the tokens by which Aragorn proved his bloodright thirty-nine generations later.",
    illustrationKind: "character",
    illustrationId: "elendil",
    links: [
      {
        label: "High King Elendil",
        selection: { kind: "character", id: "elendil" },
      },
      {
        label: "Sunken Númenor",
        selection: { kind: "location", id: "sunken-numenor" },
      },
      {
        label: "Andúnië",
        selection: { kind: "location", id: "andunie" },
      },
      {
        label: "Rómenna",
        selection: { kind: "location", id: "romenna" },
      },
      {
        label: "Weathertop (Amon Sûl)",
        selection: { kind: "location", id: "weathertop" },
      },
      {
        label: "Grey Havens",
        selection: { kind: "location", id: "grey-havens" },
      },
    ],
  },
  {
    id: "isildur",
    branch: "arnor",
    name: "Isildur, High King & Heir of Elendil",
    epithet: "Savior of Nimloth & Taker of the One Ring",
    dates: "S.A. 3209 – T.A. 2",
    realm: "Gondor → Arnor",
    summary:
      "Co-founder of Osgiliath who cut the One Ring from Sauron's hand with Narsil's broken blade, yet kept it as weregild for Elendil and Anárion before marching north to claim Arnor's throne.",
    bridgeNote:
      "Ambush at the Gladden Fields cost Isildur his life and hid the Ring for two and a half millennia, while Ohtar carried Narsil's shards safely to Imladris.",
    illustrationKind: "character",
    illustrationId: "isildur",
    links: [
      {
        label: "High King Isildur",
        selection: { kind: "character", id: "isildur" },
      },
      {
        label: "Armenelos",
        selection: { kind: "location", id: "armenelos" },
      },
      {
        label: "Gladden Fields",
        selection: { kind: "location", id: "gladden-fields" },
      },
      {
        label: "The Argonath",
        selection: { kind: "location", id: "argonath" },
      },
    ],
  },
  {
    id: "valandil-sundered-north",
    branch: "arnor",
    name: "Valandil & the Sundered Realms of Arnor",
    epithet: "High Kings at Annúminas · Arthedain, Cardolan & Rhudaur",
    dates: "T.A. 2 – 1974",
    realm: "Arnor (Eriador)",
    summary:
      "Too young to march in the Last Alliance, Isildur's fourth son Valandil grew up in Rivendell and became third High King of Arnor. In T.A. 861 the North-kingdom fractured into three rival realms—leaving only Arthedain to preserve the unbroken elder line.",
    bridgeNote:
      "Though Annúminas emptied and Amon Sûl burned under Angmar's Witch-king, Arthedain's kings kept the Dúnedain watch alive across Eriador.",
    links: [
      {
        label: "Weathertop",
        selection: { kind: "location", id: "weathertop" },
      },
    ],
  },
  {
    id: "arvedui-firiel",
    branch: "arnor",
    name: "King Arvedui & Princess Fíriel",
    epithet: "Last King of Arthedain · Union of Isildur & Anárion's Lines",
    dates: "T.A. 1964 – 1975",
    realm: "Arthedain & Gondor",
    summary:
      "Arvedui wedded Fíriel, daughter of King Ondoher of Gondor, binding the lines of both sons of Elendil. When Angmar overran Fornost, Arvedui perished in the Icebay of Forochel along with two Palantíri, though his Ring of Barahir survived.",
    bridgeNote:
      "Through Fíriel, Aragorn inherited the rightful claim to both Gondor and Arnor—a dual birthright Gondor's council had denied Arvedui a thousand years before.",
    links: [
      {
        label: "Grey Havens",
        selection: { kind: "location", id: "grey-havens" },
      },
    ],
  },
  {
    id: "aranarth-rangers",
    branch: "arnor",
    name: "Aranarth & the Sixteen Chieftains",
    epithet: "Rangers of the North · Guardians in the Wild",
    dates: "T.A. 1975 – 2933",
    realm: "Eriador & Rivendell",
    summary:
      "Arvedui's son Aranarth refused a crown over ruins, becoming first Chieftain of the Dúnedain while Elrond fostered each heir in Rivendell and guarded the Ring of Barahir, Narsil's shards, and the Sceptre of Annúminas.",
    bridgeNote:
      "For nearly a thousand years, Rangers guarded the Shire and Bree in secret—earning suspicion as wanderers while preserving the King's blood.",
    links: [
      { label: "Rivendell", selection: { kind: "location", id: "rivendell" } },
      { label: "Bree", selection: { kind: "location", id: "bree" } },
    ],
  },
  {
    id: "arathorn-gilraen",
    branch: "arnor",
    name: "Arathorn II & Gilraen the Fair",
    epithet: "Fifteenth Chieftain · Parents of Aragorn",
    dates: "T.A. 2930 – 2933",
    realm: "Rivendell & Trollshaws",
    summary:
      "Arathorn II wedded Gilraen of the Dúnedain against grim omens, and fell three years later pierced through the eye by an Orc-arrow while riding with Elrond's twin sons Elladan and Elrohir.",
    bridgeNote:
      "Gilraen brought two-year-old Aragorn to Rivendell, where Elrond hid his name as Estel ('Hope') from the Enemy until his twentieth year.",
    links: [
      { label: "Rivendell", selection: { kind: "location", id: "rivendell" } },
    ],
  },
  {
    id: "anarion",
    branch: "gondor",
    name: "Anárion, Co-Founder of Gondor",
    epithet: "Builder of Minas Anor · Defender of Osgiliath",
    dates: "S.A. 3219 – 3440",
    realm: "Gondor",
    summary:
      "Younger son of Elendil who raised the Tower of the Sun (Minas Anor) beneath Mount Mindolluin and held the Anduin crossings against Sauron until the Last Alliance arrived—falling to a stone cast from Barad-dûr during the siege.",
    bridgeNote:
      "While Isildur's sons ruled the North, Anárion's line held Gondor's throne for more than two millennia.",
    illustrationKind: "character",
    illustrationId: "anarion",
    links: [
      { label: "Anárion", selection: { kind: "character", id: "anarion" } },
      { label: "Osgiliath", selection: { kind: "location", id: "osgiliath" } },
      {
        label: "Minas Tirith",
        selection: { kind: "location", id: "minas-tirith" },
      },
    ],
  },
  {
    id: "meneldil-ship-kings",
    branch: "gondor",
    name: "Meneldil to the Ship-Kings",
    epithet: "Gondor's Zenith, the Argonath & the Kin-strife",
    dates: "T.A. 2 – 1636",
    realm: "Gondor (Pelargir to Rhûn)",
    summary:
      "Instructed by Isildur before his northern journey, Anárion's son Meneldil ushered in Gondor's age of power. The Ship-Kings fortified Umbar and raised the Argonath (T.A. 1340), though the bloody Kin-strife and Great Plague later scarred Osgiliath and dimmed the South-kingdom.",
    bridgeNote:
      "The loss of Osgiliath's master palantír and the emptying of the ancient capital forced Gondor's seat inward to Minas Anor—soon renamed Minas Tirith.",
    links: [
      {
        label: "The Argonath",
        selection: { kind: "location", id: "argonath" },
      },
      { label: "Osgiliath", selection: { kind: "location", id: "osgiliath" } },
    ],
  },
  {
    id: "earnur",
    branch: "gondor",
    name: "King Eärnur, Last of Anárion's Kings",
    epithet: "Vanished Beyond the Gates of Minas Morgul",
    dates: "T.A. 2043 – 2050",
    realm: "Gondor",
    summary:
      "After helping break Angmar at Fornost, Eärnur took Gondor's throne only to be goaded by the Witch-king's taunts. Riding recklessly with a small escort to Minas Morgul in T.A. 2050, he passed its gates and was never seen again.",
    bridgeNote:
      "With Eärnur childless and no undisputed heir present in Minas Tirith, Gondor refused northern claims and entrusted power to the Stewards.",
    links: [
      {
        label: "Minas Morgul",
        selection: { kind: "location", id: "minas-morgul" },
      },
    ],
  },
  {
    id: "ruling-stewards",
    branch: "gondor",
    name: "Mardil Voronwë & the 26 Ruling Stewards",
    epithet: "House of Húrin · Keepers of the White Rod",
    dates: "T.A. 2050 – 3019",
    realm: "Minas Tirith",
    summary:
      "Mardil the Steadfast swore to rule Gondor 'until the King returns.' Twenty-six Ruling Stewards guarded the Anduin across a thousand years—forging the oath with Rohan under Cirion, holding Ithilien, and watching Minas Tirith alone endure the gathering storm.",
    bridgeNote:
      "Though pride led later ages to forget the North, the Stewards' empty throne stood beneath the White Tree waiting for a king of pure Númenórean line.",
    links: [
      {
        label: "Minas Tirith",
        selection: { kind: "location", id: "minas-tirith" },
      },
    ],
  },
  {
    id: "denethor-faramir",
    branch: "gondor",
    name: "Denethor II & Faramir, Last of the Ruling Stewards",
    epithet: "Pride Broken by the Stone · Wisdom Yielded to the King",
    dates: "T.A. 2984 – 3019",
    realm: "Minas Tirith",
    summary:
      "Denethor II held Mordor at bay with austere brilliance until Sauron twisted his visions through the Anor-stone, driving him to refuse a northern Ranger's claim. After the Pelennor, his surviving son Faramir gladly surrendered the White Rod and hailed the returning King.",
    bridgeNote:
      "Faramir's willing surrender healed the millennium-long divide between the Stewards of Gondor and the Northern Heirs of Isildur.",
    illustrationKind: "character",
    illustrationId: "denethor",
    links: [
      {
        label: "Denethor II",
        selection: { kind: "character", id: "denethor" },
      },
      { label: "Faramir", selection: { kind: "character", id: "faramir" } },
    ],
  },
  {
    id: "aragorn-arwen",
    branch: "reunited",
    name: "King Aragorn II Elessar & Queen Arwen Undómiel",
    epithet:
      "39th Heir of Isildur · Reunion of the Twin Houses in the Fourth Age",
    dates: "T.A. 3019 – F.A. 120",
    realm: "Reunited Kingdom of Gondor & Arnor",
    summary:
      "Having wielded Andúril, mastered the Orthanc-stone, summoned the Oathbreakers at Erech, and defied Barad-dûr at the Black Gate, Aragorn claimed the Winged Crown beneath a newly found White Tree sapling. On Midsummer's Day he wedded Arwen Undómiel—reuniting the mortal line of Elros with the house of Elrond.",
    bridgeNote:
      "From fallen Númenor through thirty-nine generations of exile, the Blood of Westernesse endured to usher in the King's Peace and the Age of Men.",
    illustrationKind: "character",
    illustrationId: "aragorn",
    links: [
      {
        label: "Aragorn II Elessar",
        selection: { kind: "character", id: "aragorn" },
      },
      {
        label: "Arwen Undómiel",
        selection: { kind: "character", id: "arwen" },
      },
      {
        label: "Minas Tirith",
        selection: { kind: "location", id: "minas-tirith" },
      },
    ],
  },
];

interface LineageDetailLinkSpec {
  label: string;
  hint: string;
}

const LINEAGE_DETAIL_LINKS = new Map<string, LineageDetailLinkSpec>([
  [
    "location:sunken-numenor",
    { label: "Trace Royal Lineage", hint: "Elros to Elessar" },
  ],
  [
    "location:meneltarma",
    { label: "Kings Beneath Meneltarma", hint: "Elros to Elessar" },
  ],
  [
    "location:armenelos",
    { label: "Royal House of Armenelos", hint: "Elros to Elessar" },
  ],
  [
    "location:romenna",
    { label: "Voyage of the Nine Ships", hint: "Lineage of Kings" },
  ],
  [
    "location:andunie",
    { label: "Lords of Andúnië & Faithful", hint: "Silmariën to Aragorn" },
  ],
  [
    "location:eldalonde",
    { label: "Nimloth & Gifts of the Eldar", hint: "Lineage of Kings" },
  ],
  [
    "character:aragorn",
    { label: "Trace Lineage from Númenor", hint: "Elros to Elessar" },
  ],
  [
    "character:elendil",
    { label: "Nine Ships & High Kingship", hint: "Lineage of Kings" },
  ],
  [
    "character:isildur",
    { label: "Northern Line & White Tree", hint: "Lineage of Kings" },
  ],
  [
    "character:anarion",
    { label: "Southern Line & Gondor", hint: "Lineage of Kings" },
  ],
  [
    "character:elrond",
    { label: "Twin Choice & Royal Line", hint: "Elros & Elrond" },
  ],
  [
    "character:arwen",
    { label: "Reunion of the Half-elven", hint: "Lineage of Kings" },
  ],
  [
    "character:denethor",
    { label: "Kings & Ruling Stewards", hint: "Lineage of Gondor" },
  ],
  [
    "character:faramir",
    { label: "Númenórean Blood & Stewards", hint: "Lineage of Gondor" },
  ],
  [
    "location:argonath",
    { label: "Heirs of Elendil & Anárion", hint: "Lineage of Kings" },
  ],
  [
    "location:gladden-fields",
    { label: "Fall of Isildur & Northern Line", hint: "Lineage of Kings" },
  ],
]);

export function getLineageDetailLink(
  selection: Selection,
): LineageDetailLinkSpec | null {
  if (!selection) return null;
  return LINEAGE_DETAIL_LINKS.get(`${selection.kind}:${selection.id}`) ?? null;
}
