import type { AgeChronicle } from "./types.ts";

export const AGES_CHRONICLE: AgeChronicle[] = [
  {
    id: "second-age",
    eraSpan: "S.A. 1600 – 3441",
    title: "End of the Second Age · The Last Alliance",
    subtitle: "The Forging of the Rings & Fall of Sauron at Orodruin",
    roleLabel: "Prologue",
    summary:
      "After Sauron forged the One Ring in Mount Doom and Númenor fell beneath the Sea, Elendil and his sons founded Arnor and Gondor while Gil-galad gathered the Elves of Lindon. In S.A. 3434, the Last Alliance of Elves and Men marched from Mithlond and Imladris across the Misty Mountains, broke Sauron's host on the plain of Dagorlad, and besieged Barad-dûr for seven bitter years.",
    transitionNote:
      "Though Gil-galad and Elendil perished on the slopes of Orodruin, Isildur cut the One Ring from Sauron's hand with the broken hilt of Narsil—yet spared it from the fire, setting in motion the long shadow and final reckoning of the Third Age.",
    routeId: "route-last-alliance",
    actionKind: "route",
    actionLabel: "Follow Last Alliance Route",
    highlightLocationIds: ["grey-havens", "weathertop", "rivendell", "barad-dur", "mount-doom"],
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
    roleLabel: "Epilogue",
    summary:
      "Crowned beneath the newly bloomed White Tree, King Elessar Telcontar wedded Arwen Undómiel and united Gondor and Arnor in a century of renewal. Osgiliath and Annúminas rose from ruin, Minas Morgul was unmade, Mirkwood bloomed anew as Eryn Lasgalen, and Gimli's Dwarves forged new gates of mithril and steel for Minas Tirith.",
    transitionNote:
      "As the Elves passed over Sea and the Shire flourished under Samwise's mallorn tree, the elder magic faded gently into memory—passing the stewardship of Middle-earth into the hands of Men.",
    routeId: "route-kings-peace",
    actionKind: "route",
    actionLabel: "Follow King's Peace Route",
    highlightLocationIds: ["minas-tirith", "hobbiton", "helms-deep", "grey-havens"],
    illustrationKind: "location",
    illustrationId: "minas-tirith",
  },
];
