import type { QuestNode } from "../types.ts";

export const THE_NINE_SHIPS_NODES: QuestNode[] = [
  {
    id: "ships-andunie",
    act: "Act I · Sunset Cliffs of Andustar",
    title: "Council of Andúnië",
    locationId: "andunie",
    coords: { x: 130, y: 689 },
    illustrationKind: "numenor",
    illustrationId: "andunie-haven",
    prose:
      "Black smoke stains the eastern horizon from Armenelos as Ar-Pharazôn gathers the Great Armament to assail Valinor. In the quiet sea-halls of Andúnië, your father Amandil resolves to sail west in one last desperate plea to the Valar—leaving you, Elendil, master of the Faithful.",
    quote:
      "Go not westward with the King, my son; keep ships in Rómenna and watch the sky above Meneltarma.",
    choices: [
      {
        id: "ships-seek-amandil",
        label: "Take Amandil's Blessing & Ascend Meneltarma Before Dusk",
        hint: "Canonical Resolve · +10 Faith, +5 Vigilance, -5 Grip (Unlocks Amandil's Counsel)",
        targetCoords: { x: 174, y: 676 },
        targetLabel: "Meneltarma",
        delta: { hope: 10, stealth: 5, shadow: -5 },
        setFlags: ["amandilBlessing"],
        nextNodeId: "ships-meneltarma",
      },
      {
        id: "ships-sneak-armenelos",
        label: "Ride Directly Into Shadowed Armenelos Under Moonless Cover",
        hint: "Bold Gambit · +10 Vigilance, +10 Sauron's Grip toward the White Tree",
        targetCoords: { x: 208, y: 682 },
        targetLabel: "Armenelos",
        delta: { stealth: 10, shadow: 10 },
        nextNodeId: "ships-armenelos",
      },
      {
        id: "ships-appease-king",
        label: "Bow to the King's Decree & Join the Southern Fleet at Umbar",
        hint: "Cautionary Ending · Forsake the Faithful to command Númenor's southern colony",
        targetCoords: { x: 868, y: 1028 },
        targetLabel: "Umbar",
        delta: { hope: -25, shadow: 25 },
        nextNodeId: "ships-ending-black-numenor",
      },
    ],
  },
  {
    id: "ships-meneltarma",
    act: "Act I · The Pillar of Heaven",
    title: "The Hallow of Meneltarma",
    locationId: "meneltarma",
    coords: { x: 174, y: 676 },
    illustrationKind: "numenor",
    illustrationId: "meneltarma-hallow",
    prose:
      "Three Great Eagles wheel high above the silent green summit while storm-clouds bank westward like dark banners. Beneath the Hallow wait trusted messengers from Eldalondë and the guarded chest holding the seven Palantíri gifted long ago by the Eldar.",
    quote:
      "No temple stood upon that mount, yet the breath of the West still lingered among its stones.",
    choices: [
      {
        id: "ships-guard-palantiri",
        label: "Bear the Seven Palantíri East to Armenelos Before the Storm",
        hint: "Unlocks Seven Stones Secured (+10 Faith, -5 Sauron's Grip)",
        targetCoords: { x: 208, y: 682 },
        targetLabel: "Armenelos",
        delta: { hope: 10, shadow: -5 },
        setFlags: ["palantiriSecured"],
        nextNodeId: "ships-armenelos",
      },
      {
        id: "ships-gather-eldalonde",
        label: "Send Riders Through Eldalondë & Muster Ships in Rómenna Bay",
        hint: "Unlocks Faithful Rallied (+10 Vigilance) · Skips Armenelos",
        targetCoords: { x: 202, y: 707 },
        targetLabel: "Rómenna",
        delta: { stealth: 10 },
        setFlags: ["faithfulRallied"],
        nextNodeId: "ships-romenna",
      },
    ],
  },
  {
    id: "ships-armenelos",
    act: "Act II · Court of the White Tree",
    title: "Streets of Armenelos",
    locationId: "armenelos",
    coords: { x: 208, y: 682 },
    illustrationKind: "numenor",
    illustrationId: "armenelos-meneltarma",
    prose:
      "Armenelos trembles beneath torches and brass trumpets. Sauron's guards ring the King's Court around the waning White Tree Nimloth, while loyal mariners whisper that Queen Tar-Míriel still weeps alone inside the high western tower.",
    quote:
      "If Nimloth perishes beneath the axe, let not its white fire vanish from the world of Men.",
    choices: [
      {
        id: "ships-rescue-nimloth",
        label:
          "Send Isildur Disguised Into the Court to Rescue Nimloth's Fruit",
        hint: "Canonical Feat · Unlocks Nimloth's Fruit (+10 Faith, +5 Vigilance, +5 Grip)",
        targetCoords: { x: 202, y: 707 },
        targetLabel: "Rómenna",
        delta: { hope: 10, stealth: 5, shadow: 5 },
        setFlags: ["nimlothFruit"],
        nextNodeId: "ships-romenna",
      },
      {
        id: "ships-rally-faithful",
        label: "Signal the Loyal Houses Through Hidden Streets Toward Rómenna",
        hint: "Unlocks Faithful Rallied (+5 Faith, +10 Vigilance)",
        targetCoords: { x: 202, y: 707 },
        targetLabel: "Rómenna",
        delta: { hope: 5, stealth: 10 },
        setFlags: ["faithfulRallied"],
        nextNodeId: "ships-romenna",
      },
    ],
  },
  {
    id: "ships-romenna",
    act: "Act II · East Bay Shipyards",
    title: "Harbor of Rómenna",
    locationId: "romenna",
    coords: { x: 202, y: 707 },
    illustrationKind: "numenor",
    illustrationId: "romenna-east-bay",
    prose:
      "Beneath twin stone lighthouses, nine tall ships creak at the breakwaters of Rómenna—stocked with grain, steel, Narsil, the Ring of Barahir, and the heirlooms of Andúnië. Outside the East Bay, Ar-Pharazôn's gilded war-galleys unfurl silver-and-gold sails beneath gathering shadow for the forbidden West.",
    quote:
      "Nine ships rode in the East Bay, ready to weigh anchor when the eagles' shadow crossed the stars.",
    choices: [
      {
        id: "ships-challenge-ban",
        label:
          "Send a White Messenger-Prow to Turn Ar-Pharazôn Back Before the Ban",
        hint: "Requires Amandil's Counsel · With Faith ≥85 & Grip ≤25: Secret Golden Ending!",
        targetCoords: { x: 174, y: 706 },
        targetLabel: "Star-Isle",
        delta: { hope: 5 },
        requiresFlag: "amandilBlessing",
        outcome: {
          minHope: 85,
          maxShadow: 25,
          successNodeId: "ships-ending-ban-heeded",
          fallbackNodeId: "ships-armament",
        },
      },
      {
        id: "ships-load-nine-ships",
        label: "Embark the Faithful in Silence & Watch the Western Horizon",
        hint: "Canonical Preparation (+5 Faith, +10 Vigilance, -5 Sauron's Grip)",
        targetCoords: { x: 147, y: 724 },
        targetLabel: "Eldalondë",
        delta: { hope: 5, stealth: 10, shadow: -5 },
        nextNodeId: "ships-armament",
      },
    ],
  },
  {
    id: "ships-armament",
    act: "Act III · The Great Armament",
    title: "Shadow Over Belegaer",
    locationId: "eldalonde",
    coords: { x: 147, y: 724 },
    illustrationKind: "numenor",
    illustrationId: "shadow-great-armament",
    prose:
      "The sky turns brass and iron-violet as Ar-Pharazôn's vast armada blots out the setting sun off Andustar. Lightning spears down around the smoking cliffs while thunder rumbles far beneath the keel of the Star-Isle—a final heartbeat remains before the sea breaks.",
    quote:
      "Like an island of masts and scarlet shields, the Great Armament darkened the western sea.",
    choices: [
      {
        id: "ships-rescue-miriel",
        label:
          "Turn Back One Boat to Snatch Queen Tar-Míriel From the Rising Surge",
        hint: "Requires Nimloth's Fruit · With Vigilance ≥75 & Grip ≤25: What-If Victory!",
        targetCoords: { x: 174, y: 676 },
        targetLabel: "Meneltarma",
        delta: { hope: 5, stealth: 5 },
        requiresFlag: "nimlothFruit",
        outcome: {
          minStealth: 75,
          maxShadow: 25,
          successNodeId: "ships-ending-miriel-saved",
          fallbackNodeId: "ships-akallabeth",
        },
      },
      {
        id: "ships-cast-off-dark",
        label:
          "Cut the Moorings Now & Ride the Rising East Gale Out of Rómenna",
        hint: "Decisive Flight (+10 Vigilance, -5 Sauron's Grip)",
        targetCoords: { x: 174, y: 706 },
        targetLabel: "Akallabêth",
        delta: { stealth: 10, shadow: -5 },
        nextNodeId: "ships-akallabeth",
      },
      {
        id: "ships-linger-harbor",
        label: "Delay Casting Off to Salvage Vaults of Silver from Armenelos",
        hint: "Dangerous Greed (-20 Faith, -20 Vigilance, +25 Sauron's Grip)",
        targetCoords: { x: 174, y: 706 },
        targetLabel: "Akallabêth",
        delta: { hope: -20, stealth: -20, shadow: 25 },
        nextNodeId: "ships-akallabeth",
      },
    ],
  },
  {
    id: "ships-akallabeth",
    act: "Act III · The Bending of the World",
    title: "Akallabêth",
    locationId: "sunken-numenor",
    coords: { x: 174, y: 706 },
    illustrationKind: "numenor",
    illustrationId: "akallabeth-downfall",
    prose:
      "The world cracks open! A fathomless chasm swallows the Great Armament as a wall of green-black water taller than Meneltarma surges across the Five-Pointed Star-Isle. Your tall masts shudder like reeds on the crest of a howling tempest tearing eastward.",
    quote:
      "Out of the west rolled a wall of dark water, and Westernesse vanished into memory beneath the waves.",
    choices: [
      {
        id: "ships-ride-east-tempest",
        label:
          "Bind the Nine Ships With White Lanterns & Ride the Tempest Eastward",
        hint: "Faith ≥55 & Grip ≤45 · Cross Belegaer intact or sink in the abyss",
        targetCoords: { x: 278, y: 342 },
        targetLabel: "Mithlond",
        delta: { hope: 5 },
        outcome: {
          minHope: 55,
          maxShadow: 45,
          successNodeId: "ships-exile-voyage",
          fallbackNodeId: "ships-ending-swallowed-sea",
        },
      },
    ],
  },
  {
    id: "ships-exile-voyage",
    act: "Act IV · Shores of Middle-earth",
    title: "Arrival at Mithlond",
    locationId: "grey-havens",
    coords: { x: 278, y: 342 },
    illustrationKind: "numenor",
    illustrationId: "nine-ships-faithful",
    prose:
      "Out of storm and darkness break the white quays of Mithlond. Four ships ride beside you beneath Lindon's hills while Isildur and Anárion signal from five storm-driven keels bound toward the southern mouths of Anduin—Middle-earth lies open before the Exiles.",
    quote:
      "Out of the Great Sea to Middle-earth I am come. In this place will I abide, and my heirs.",
    choices: [
      {
        id: "ships-divide-kingdoms",
        label:
          "Raise Arnor in the North While Your Sons Found Gondor in the South",
        hint: "Canonical Outcome · Establishes both Realms in Exile (+10 Faith, -5 Grip)",
        targetCoords: { x: 1018, y: 748 },
        targetLabel: "Minas Anor",
        delta: { hope: 10, shadow: -5 },
        nextNodeId: "ships-ending-canon",
      },
      {
        id: "ships-anchor-lindon",
        label:
          "Recall Isildur & Anárion North to Raise One Undivided Realm in Eriador",
        hint: "Alternate Lore · Concentrates all Dúnedain power beside Gil-galad",
        targetCoords: { x: 425, y: 278 },
        targetLabel: "Annúminas",
        delta: { hope: -5, stealth: 10 },
        nextNodeId: "ships-ending-united-north",
      },
    ],
  },

  // ── The Nine Ships Endings (6 Distinct Outcomes) ──
  {
    id: "ships-ending-canon",
    act: "Epilogue · S.A. 3320",
    title: "Seven Stars & One White Tree",
    locationId: "minas-tirith",
    coords: { x: 1018, y: 748 },
    illustrationKind: "numenor",
    illustrationId: "nine-ships-faithful",
    prose:
      "As High King Elendil raises Annúminas and Amon Sûl beside Gil-galad's Lindon, Isildur and Anárion build Osgiliath, Minas Anor, and Minas Ithil upon the Anduin. From Nimloth's sapling and the Seven Palantíri endures the hope of Men across three thousand years.",
    choices: [],
    ending: {
      id: "ships-ending-canon",
      title: "Seven Stars & One White Tree",
      subtitle: "Canonical Founding · Arnor & Gondor, S.A. 3320",
      tone: "golden",
      badge: "Canon Ending",
      epilogue:
        "Across thirty-nine generations of kings, stewards, and rangers, the bloodline and heirlooms rescued aboard the Nine Ships endured until King Elessar reunited the Crown.",
      quote:
        "Tall ships and tall kings, three times three; what brought they from the foundered land over the flowing sea?",
    },
  },
  {
    id: "ships-ending-ban-heeded",
    act: "Epilogue · Secret Golden Chronicle",
    title: "The Unbroken Star-Isle",
    locationId: "sunken-numenor",
    coords: { x: 174, y: 706 },
    illustrationKind: "numenor",
    illustrationId: "armenelos-meneltarma",
    prose:
      "Bearing Amandil's plea and the gleaming Palantíri, your white vessel halts the royal flagship before Tol Eressëa's sight-line. Shaken by lightning from Meneltarma, Númenor's captains cast down Sauron's chains—sparing the Star-Isle from the Sundering Seas.",
    choices: [],
    ending: {
      id: "ships-ending-ban-heeded",
      title: "The Unbroken Star-Isle",
      subtitle: "The Ban Kept · Westernesse Repents",
      tone: "golden",
      badge: "Secret Golden Ending",
      epilogue:
        "Elenna remains unbowed above Belegaer, Armenelos blooms anew under the Faithful, and the fleets of Westernesse sail east solely in friendship beside the Eldar.",
      quote:
        "Wise is the king who turns from pride while the West still shines clear.",
    },
  },
  {
    id: "ships-ending-miriel-saved",
    act: "Epilogue · Alternate Victory",
    title: "Crown of the Faithful Queen",
    locationId: "osgiliath",
    coords: { x: 1048, y: 746 },
    illustrationKind: "location",
    illustrationId: "osgiliath",
    prose:
      "With swift oars and Nimloth's glowing fruit, your mariners lift rightful Queen Tar-Míriel from Meneltarma's lower steps moments before the wave breaks. Reaching the Anduin beside Elendil and his sons, she blesses the Dome of Stars with an unbroken royal crown.",
    choices: [],
    ending: {
      id: "ships-ending-miriel-saved",
      title: "Crown of the Faithful Queen",
      subtitle: "Tar-Míriel Reaches Gondor in Exile",
      tone: "golden",
      badge: "What-If Victory",
      epilogue:
        "United behind the lawful Queen of Númenor, Arnor and Gondor stand taller than in any remembered chronicle when Sauron returns in the East.",
      quote: "Not all the glory of Armenelos sank beneath the salt tide.",
    },
  },
  {
    id: "ships-ending-united-north",
    act: "Epilogue · Northern Bastion",
    title: "The Unsplit Realm of Lindon",
    locationId: "grey-havens",
    coords: { x: 278, y: 342 },
    illustrationKind: "location",
    illustrationId: "grey-havens",
    prose:
      "Heeding your summons, Isildur and Anárion steer north to reunite all nine ships at Mithlond. Together with Gil-galad you forge one mighty northern kingdom from the Blue Mountains to the Misty Mountains—yet the Anduin valley lies open and unfortified to Sauron.",
    choices: [],
    ending: {
      id: "ships-ending-united-north",
      title: "The Unsplit Realm of Lindon",
      subtitle: "All Nine Ships Anchored in Eriador",
      tone: "bittersweet",
      badge: "Alternate Lore",
      epilogue:
        "Annúminas and Fornost shine with unmatched strength across the North, even as southern Middle-earth falls without Minas Tirith or Osgiliath to hold the Great River.",
      quote:
        "A northern shield is mighty—yet wide are the southern plains left without watchtowers.",
    },
  },
  {
    id: "ships-ending-black-numenor",
    act: "Epilogue · Haven of Shadow",
    title: "Lords of the Haven of Umbar",
    coords: { x: 868, y: 1028 },
    illustrationKind: "numenor",
    illustrationId: "umbar-landing",
    prose:
      "Refusing Amandil's exile, you steer south to join the King's Men garrisoning Umbar's great fortress bay. When Westernesse sinks far to the northwest, your iron fleet survives untouched—yet severed forever from the Elves, Nimloth, and the Seven Stars.",
    choices: [],
    ending: {
      id: "ships-ending-black-numenor",
      title: "Lords of the Haven of Umbar",
      subtitle: "The Faithful Forsaken · Black Númenórean Rule",
      tone: "cautionary",
      badge: "Cautionary Ending",
      epilogue:
        "Proud black-sailed fleets rule the southern seas from Umbar for centuries, bitter foes to Gondor and bound at last to the shadow of Barad-dûr.",
      quote:
        "Power bought by forsaking the West turns swiftly to dark dominion.",
    },
  },
  {
    id: "ships-ending-swallowed-sea",
    act: "Epilogue · Abyss of Belegaer",
    title: "Beneath the Sundering Seas",
    locationId: "sunken-numenor",
    coords: { x: 174, y: 706 },
    illustrationKind: "numenor",
    illustrationId: "akallabeth-downfall",
    prose:
      "Weighed down by lingering greed and fractured command inside Rómenna's harbor, the Nine Ships are caught squarely inside the roaring whirlpool as Belegaer opens. White sails vanish beside golden hulls into the foam, leaving Middle-earth without Dúnedain kings.",
    choices: [],
    ending: {
      id: "ships-ending-swallowed-sea",
      title: "Beneath the Sundering Seas",
      subtitle: "The Nine Ships Lost · No Realms in Exile",
      tone: "shadow",
      badge: "Shadow Ending",
      epilogue:
        "With Elendil, Narsil, and the Palantíri drowned in the abyss, Gil-galad stands alone when Sauron's spirit gathers darkness again east of the Anduin.",
      quote:
        "Even the Faithful may founder if pride delays the hour of departure.",
    },
  },
];
