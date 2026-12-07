import type { AgeChronicle } from "./types.ts";

export const AGES_CHRONICLE: AgeChronicle[] = [
  {
    id: "second-age",
    eraSpan: "S.A. 1600 – 3441",
    title: "End of the Second Age · The Last Alliance",
    subtitle: "The Forging of the Rings & Fall of Sauron at Orodruin",
    roleLabel: "Prologue",
    summary:
      "After Sauron forged the One Ring in Mount Doom and Númenor fell beneath the Sea, Elendil and his sons Isildur and Anárion founded Arnor and Gondor while High King Gil-galad and Círdan gathered the Elves of Lindon. In S.A. 3434, the Last Alliance—High Elves of Lindon and Imladris, Northern and Southern Dúnedain, Durin's Folk of Khazad-dûm, and Silvan Elves of Lórinand and Greenwood—broke Sauron's host of Orcs, Trolls, Easterlings, and Haradrim at Dagorlad and besieged Barad-dûr for seven bitter years.",
    transitionNote:
      "Though Gil-galad, Elendil, Anárion, Amdír, and Oropher perished in the war, Isildur cut the One Ring from Sauron's hand with the broken hilt of Narsil beside Elrond and Círdan—yet spared it from the fire, setting in motion the long shadow and final reckoning of the Third Age.",
    parties: [
      {
        realm: "High Elves of Lindon",
        leaders: "High King Gil-galad & Círdan",
        role: "Noldor and Sindar of Mithlond & Eriador who anchored the Alliance vanguard.",
      },
      {
        realm: "Elves of Imladris",
        leaders: "Elrond & Glorfindel",
        role: "Hosted the three-year muster; Elrond served as Gil-galad's herald to Orodruin.",
      },
      {
        realm: "Dúnedain of Arnor",
        leaders: "High King Elendil the Tall",
        role: "Northern Exiles marching from Annúminas and Amon Sûl beside Gil-galad.",
      },
      {
        realm: "Dúnedain of Gondor",
        leaders: "Isildur & Anárion",
        role: "Held Osgiliath and Minas Anor after Minas Ithil fell, then joined the siege of Mordor.",
      },
      {
        realm: "Silvan Elves of Lórien & Greenwood",
        leaders: "King Amdír, King Oropher & Thranduil",
        role: "Wood-elven hosts of Lórinand and Greenwood the Great; both kings fell at Dagorlad.",
      },
      {
        realm: "Dwarves of Khazad-dûm",
        leaders: "Durin's Folk (Durin IV)",
        role: "Sallied from Moria to fight alongside Elves and Men against Sauron's armies.",
      },
      {
        realm: "Forces of Mordor",
        leaders: "Sauron & the Nine Nazgûl",
        role: "Orcs, Trolls, Easterlings, Haradrim, and Black Númenóreans arrayed against the West.",
        side: "shadow",
      },
    ],
    routeId: "route-last-alliance",
    timelineEraId: "last-alliance",
    actionKind: "timeline",
    actionLabel: "Open Last Alliance Timeline",
    highlightLocationIds: [
      "grey-havens",
      "weathertop",
      "rivendell",
      "moria",
      "lothlorien",
      "black-gate",
      "barad-dur",
      "mount-doom",
    ],
    illustrationKind: "location",
    illustrationId: "mount-doom",
  },
  {
    id: "third-age",
    eraSpan: "T.A. 1 – 3021",
    title: "The Third Age · Twilight & the War of the Ring",
    subtitle: "From Isildur's Bane to the Departure from the Grey Havens",
    roleLabel: "Core Atlas",
    summary:
      "For three millennia the Three Rings preserved fading Elven havens while Arnor splintered in the north and Gondor stood watch over Mordor. Across the Watchful Peace, the Quest of Erebor, and the War of the Ring, forgotten Hobbits and scattered Free Peoples carried the burden that kings and wizards could not take by force.",
    transitionNote:
      "On March 25, T.A. 3019, the One Ring perished in Sammath Naur and Barad-dûr fell forever. Two years later, on September 29, T.A. 3021, the Keepers of the Three and the Ring-bearers sailed west from Mithlond, closing the Third Age.",
    timelineEraId: "war-of-the-ring",
    actionKind: "timeline",
    actionLabel: "Open War Timeline",
    highlightLocationIds: ["hobbiton", "moria", "edoras", "minas-tirith"],
    illustrationKind: "battle",
    illustrationId: "battle-pelennor",
  },
  {
    id: "fourth-age",
    eraSpan: "F.A. 1 – 120+",
    title: "Dawn of the Fourth Age · The King's Peace",
    subtitle: "The Reunited Kingdom & the Age of Men",
    roleLabel: "Aftermath",
    summary:
      "Crowned beneath the newly bloomed White Tree, King Elessar Telcontar wedded Arwen Undómiel and united Gondor and Arnor in a century of renewal. Osgiliath and Annúminas rose from ruin, Minas Morgul was unmade, Mirkwood bloomed anew as Eryn Lasgalen, and Gimli's Dwarves forged new gates of mithril and steel for Minas Tirith.",
    transitionNote:
      "As the Elves passed over Sea and the Shire flourished under Samwise's mallorn tree, the elder magic faded gently into memory—passing the stewardship of Middle-earth into the hands of Men.",
    parties: [
      {
        realm: "Reunited Kingdom (Men)",
        leaders: "King Elessar, Arwen, Éomer, Faramir & Éowyn",
        role: "Rebuilt Osgiliath & Annúminas, renewed Rohan's oath, freed Mordor's thralls, and guarded Ithilien.",
      },
      {
        realm: "The Shire (Hobbits)",
        leaders: "Frodo, Samwise, Merry & Pippin",
        role: "Scoured the Shire at Bywater; Samwise replanted Bag End with Galadriel's mallorn seed.",
      },
      {
        realm: "Keepers & Silvan Elves",
        leaders: "Elrond, Galadriel, Celeborn & Legolas",
        role: "Galadriel razed Dol Guldur; Keepers sailed West in T.A. 3021 while Legolas gardened Ithilien.",
      },
      {
        realm: "Dwarves of Aglarond & Erebor",
        leaders: "Gimli Elf-friend & Durin's Folk",
        role: "Forged Minas Tirith's gates of mithril and steel before Gimli sailed West with Legolas in F.A. 120.",
      },
      {
        realm: "Istari (Wizard)",
        leaders: "Gandalf the White",
        role: "Crowned King Elessar and sailed West from the Grey Havens bearing Narya, Ring of Fire.",
      },
    ],
    routeId: "route-kings-peace",
    timelineEraId: "kings-peace",
    actionKind: "timeline",
    actionLabel: "Open King's Peace Timeline",
    highlightLocationIds: ["minas-tirith", "hobbiton", "helms-deep", "grey-havens"],
    illustrationKind: "location",
    illustrationId: "minas-tirith",
  },
];
