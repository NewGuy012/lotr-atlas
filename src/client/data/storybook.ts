import type { StorybookVolume, StorybookVolumeId } from "./types.ts";

export const STORYBOOK_VOLUMES: StorybookVolume[] = [
  {
    id: "two-trees-silmarils",
    era: "first-age",
    roman: "I",
    title: "The Two Trees & the Silmarils",
    subtitle: "Light of Aman, the Oath of Fëanor & the Grinding Ice",
    eraLabel: "Years of the Trees",
    palette: "valinor-gold",
    coverIllustrationKind: "storybook",
    coverIllustrationId: "valinor-two-trees",
    epigraph:
      "Before Sun or Moon sailed the sky, all the bliss of Arda flowed in silver and gold from Ezellohar.",
    spreads: [
      {
        id: "valinor-two-trees",
        roman: "I",
        eyebrow: "Chapter I · Ezellohar",
        title: "Telperion & Laurelin of Valinor",
        locationLine: "The Green Mound Outside Valmar · Aman",
        illustrationKind: "storybook",
        illustrationId: "valinor-two-trees",
        paragraphs: [
          "In the spring of Arda, before mortal Men awoke or stars shone over Middle-earth's east, Yavanna sang two radiant trees out of the mound of Ezellohar. Telperion, the elder, bore dark leaves lined with silver and shed luminous dew from its white blossoms; Laurelin poured warm golden rain from leaf-edges rimmed in living fire.",
          "Hour by hour their lights waxed and waned in measured harmony, mingling at dawn and dusk in a gentle twilight of silver-gold over the white domes of Valmar. Beside the wells of Varda, the Eldar walked in peace beneath unblemished heaven.",
        ],
        quote:
          "Seven hours the glory of each tree waxed to full, and seven hours it waned, and twice each day their lights mingled in quiet wonder.",
        echoLinks: [
          {
            label: "Galadriel of Valinor",
            selection: { kind: "character", id: "galadriel" },
          },
          {
            label: "Golden Mallorn of Lórien",
            selection: { kind: "location", id: "lothlorien" },
          },
        ],
      },
      {
        id: "feanor-silmarils",
        roman: "II",
        eyebrow: "Chapter II · Tirion Upon Túna",
        title: "Fëanor Captures the Unmarred Light",
        locationLine: "Workshops of the Noldor · Tirion",
        illustrationKind: "storybook",
        illustrationId: "feanor-silmarils",
        paragraphs: [
          "Greatest in skill of all the Children of Ilúvatar was Fëanor son of Finwë. Brooding lest the splendor of Valinor should ever fade, he gathered the mingled radiance of Telperion and Laurelin in secret and wrought three great jewels of crystal-hard Silima.",
          "No hammer could shatter the Silmarils, and within their hearts burned an imperishable inner fire that shone even in deepest darkness. Yet pride crept close behind craft: as Fëanor hoarded his treasures behind locked doors, Melkor whispered venom through the halls of Tirion.",
        ],
        quote:
          "Like the crystal of diamonds they appeared, and yet were stronger than adamant, with the living light of the Two Trees set as a heart of fire within.",
      },
      {
        id: "darkening-valinor",
        roman: "III",
        eyebrow: "Chapter III · The Unlight",
        title: "Morgoth & Ungoliant Slay the Trees",
        locationLine: "Ezellohar & Formenos · End of the Bliss",
        illustrationKind: "storybook",
        illustrationId: "darkening-valinor",
        paragraphs: [
          "Seeking vengeance and light-hunger alike, Melkor crept down from Avathar allied with Ungoliant, an ancient spider-spirit shrouded in sucking Unlight. On a high festival day when all Valmar danced, Melkor drove his black spear deep into both Trees while Ungoliant drank their wells dry and swelled to monstrous shadow.",
          "Across Aman fell a breathless dark that blinded even the Valar. In that night Melkor slew King Finwë before the gates of Formenos, plundered the Silmarils, and fled across the northern sea toward Angband—winning forever the name Morgoth, Dark Enemy of the World.",
        ],
        quote:
          "The Light failed; but the Darkness that followed was more than loss of light: it was an emptiness that pierced the eye and entered the mind.",
        echoLinks: [
          {
            label: "Shelob, Spawn of Ungoliant",
            selection: { kind: "character", id: "shelob" },
          },
          {
            label: "Sauron, Lieutenant of Morgoth",
            selection: { kind: "character", id: "sauron" },
          },
        ],
      },
      {
        id: "oath-burning-ships",
        roman: "IV",
        eyebrow: "Chapter IV · Alqualondë & Losgar",
        title: "The Oath & the Burning at Losgar",
        locationLine: "Shores of Eldamar & the Firth of Drengist",
        illustrationKind: "storybook",
        illustrationId: "oath-burning-ships",
        paragraphs: [
          "Defying the Valar's counsel, Fëanor and his seven sons swore a terrible Oath in the name of Ilúvatar to pursue with vengeance any being—Vala, Elf, or mortal—who withheld a Silmaril from their house. To cross the sea, the Noldor seized the swan-ships of the Teleri at Alqualondë in the first Kinslaying.",
          "Once Fëanor's host reached Middle-earth at Losgar, he set the white ships ablaze rather than return them for Fingolfin's waiting vanguard. Their red pillar of fire burned high into the northern night, a bitter beacon of betrayal.",
        ],
        quote:
          "Vengeance they vowed against foe and friend alike, and the smoke of the white swan-ships blackened the sky over Losgar.",
        echoLinks: [
          {
            label: "Círdan's Havens of Mithlond",
            selection: { kind: "location", id: "grey-havens" },
          },
        ],
      },
      {
        id: "crossing-helcaraxe",
        roman: "V",
        eyebrow: "Chapter V · The Grinding Ice",
        title: "Fingolfin Crosses the Helcaraxë",
        locationLine: "The Northern Strait Between Aman & Beleriand",
        illustrationKind: "storybook",
        illustrationId: "crossing-helcaraxe",
        paragraphs: [
          "Seeing the distant flames across the water, Fingolfin and his people—among them young Galadriel and Turgon—chose endurance over turning back. With no ships left, they marched north into the howling mist and jagged blue-white ice-hills of the Helcaraxë.",
          "For grim seasons they fought frost, plunging chasms, and bitter wind. Many perished beneath the shifting floes, yet the survivors tempered their courage into steel and stepped onto Middle-earth's cold shores just as the sky began to stir with a new wonder.",
        ],
        quote:
          "Few deeds of the Eldar were greater or more sorrowful than that passage across the Grinding Ice without sail or oar.",
        echoLinks: [
          {
            label: "Galadriel of the Noldor",
            selection: { kind: "character", id: "galadriel" },
          },
          {
            label: "Gil-galad, High King",
            selection: { kind: "character", id: "gil-galad" },
          },
        ],
      },
      {
        id: "sun-moon-rising",
        roman: "VI",
        eyebrow: "Chapter VI · First Sunrise",
        title: "Isil & Anar Awaken the First Age",
        locationLine: "Above the Pelóri & the Lands of Beleriand",
        illustrationKind: "storybook",
        illustrationId: "sun-moon-rising",
        paragraphs: [
          "From the last silver flower of Telperion and last golden fruit of Laurelin, the Valar shaped two bright vessels steered by Tilion and Arien across the upper airs. First rose Isil the Moon in pale wonder; soon after climbed Anar the Sun, turning eastern clouds to living flame.",
          "At the very first rising of the Sun, Fingolfin's banners unfurled before Mithrim with silver trumpets ringing, and far away in Hildórien mortal Men opened their eyes to daylight. Thus began the First Age of the Sun and the long War of the Jewels.",
        ],
        quote:
          "Arien turned westward with golden fire, and at the trumpet-sound of the Sun's first dawn the First Age of Middle-earth began.",
        echoLinks: [
          {
            label: "Celeborn of Doriath",
            selection: { kind: "character", id: "celeborn" },
          },
        ],
      },
    ],
  },
  {
    id: "beren-luthien",
    era: "first-age",
    roman: "II",
    title: "Beren & Lúthien",
    subtitle: "The Song in Neldoreth, the Iron Crown & the Return from Mandos",
    eraLabel: "First Age · F.A. 465–503",
    palette: "doriath-emerald",
    coverIllustrationKind: "storybook",
    coverIllustrationId: "beren-neldoreth",
    epigraph:
      "Yet Lúthien chose mortality and a sweet wandering shadow rather than endless years without Beren.",
    spreads: [
      {
        id: "beren-neldoreth",
        roman: "I",
        eyebrow: "Chapter I · Forest of Neldoreth",
        title: "Meeting Beneath the Hemlock Blossoms",
        locationLine: "Hidden Kingdom of Doriath · Beleriand",
        illustrationKind: "storybook",
        illustrationId: "beren-neldoreth",
        paragraphs: [
          "Hunted from ruined Dorthonion after the Battle of Sudden Flame, Beren son of Barahir wandered south over the Mountains of Terror and pierced the enchanted Girdle of Melian. Alone beneath ancient beech trees, he stumbled upon a green glade shimmering with white hemlock flowers.",
          "There Lúthien Tinúviel, daughter of King Thingol and Melian the Maia, danced in a robe woven of twilight blue and golden stars. Her song loosed the winter from Beren's limbs; though she vanished at first sight, his heart named her Tinúviel—Nightingale—and sought her through every season.",
        ],
        quote:
          "Light of leaf and linden flower, she danced where the silver river sang, and Beren forgot every wound of the northern dark.",
        echoLinks: [
          {
            label: "Aragorn (Weathertop Song)",
            selection: { kind: "character", id: "aragorn" },
          },
          {
            label: "Arwen Undómiel",
            selection: { kind: "character", id: "arwen" },
          },
        ],
      },
      {
        id: "thingol-menegroth",
        roman: "II",
        eyebrow: "Chapter II · The Thousand Caves",
        title: "King Thingol's Impossible Bride-Price",
        locationLine: "Menegroth Beneath the Esgalduin",
        illustrationKind: "storybook",
        illustrationId: "thingol-menegroth",
        paragraphs: [
          "When Beren was led through the lantern-lit stone-carved trees of Menegroth, proud King Thingol scorned a ragged mortal who dared ask for the fairest daughter of Elves and Maiar. Blind to Melian's quiet warning, Thingol named a price he deemed certain death.",
          "'Bring me a Silmaril from Morgoth's Iron Crown,' the King demanded, 'and then you may wed Lúthien.' Beren smiled before the silent court, swore he would hold a Silmaril in his hand before seeing Menegroth again, and set off northward with only the Ring of Barahir.",
        ],
        quote:
          "Little do Elves deem the price of mortal oaths: for a Silmaril from Morgoth's crown Beren laughed and took the road alone.",
        echoLinks: [
          {
            label: "Thranduil, Kin of Doriath",
            selection: { kind: "character", id: "thranduil" },
          },
          { label: "Ring of Barahir (Lineage)", openCodexTab: "lineage" },
        ],
      },
      {
        id: "tol-in-gaurhoth",
        roman: "III",
        eyebrow: "Chapter III · Isle of Werewolves",
        title: "Huan & Lúthien Break Sauron's Tower",
        locationLine: "Tol-in-Gaurhoth · Pass of Sirion",
        illustrationKind: "storybook",
        illustrationId: "tol-in-gaurhoth",
        paragraphs: [
          "King Finrod Felagund kept his oath to Barahir's kin, marching with Beren until Sauron captured them and cast them into the dark dungeons of Tol-in-Gaurhoth. Finrod gave his life wrestling a werewolf in the dark to save Beren—leaving his friend helpless and alone.",
          "Guided by Huan, the great hound of Valinor who could speak thrice before death, Lúthien rode to the broken bridge of the Isle. Though Sauron took the form of the mightiest werewolf ever bred, Huan pinned him by the throat until Sauron yielded the keys of the tower and fled in bat-shadow.",
        ],
        quote:
          "No wizardry could withstand Huan's jaws nor Lúthien's song; the stones of Sauron's watchtower crumbled into the Sirion.",
        echoLinks: [
          {
            label: "Sauron of Mordor",
            selection: { kind: "character", id: "sauron" },
          },
        ],
      },
      {
        id: "gates-of-angband",
        roman: "IV",
        eyebrow: "Chapter IV · Thangorodrim",
        title: "Before the Iron Gates & Carcharoth",
        locationLine: "The Black Chasm of Angband",
        illustrationKind: "storybook",
        illustrationId: "gates-of-angband",
        paragraphs: [
          "Cloaked as a giant bat and a grim wolf-skin, Lúthien and Beren crept across the ash-wastes under the smoking peaks of Thangorodrim. At the great iron doors barred even to armies stood Carcharoth, the red-eyed wolf bred by Morgoth on living flesh.",
          "As Carcharoth barred their path, Lúthien threw back her dark disguise and lifted a corner of her enchanted cloak before his eyes. Soft shadow fell upon the beast like slumber, and the two lovers slipped unchallenged down the winding black stairs to the deepest hall.",
        ],
        quote:
          "Before the dread hound of Angband stood no army of Noldor—only a mortal ranger and an Elven-maid armed with song and shadow.",
      },
      {
        id: "silmaril-iron-crown",
        roman: "V",
        eyebrow: "Chapter V · The Iron Crown",
        title: "The Singing Sleep & the Jewel Freed",
        locationLine: "Throne Hall of Morgoth · Deep Angband",
        illustrationKind: "storybook",
        illustrationId: "silmaril-iron-crown",
        paragraphs: [
          "Exposed before Morgoth's throne, Lúthien wove a voice so fair and perilous that the Dark Lord's sight dimmed and his whole court tumbled down in heavy slumber. His mighty Iron Crown crashed to the floor, burning with all three captured Silmarils.",
          "Drawing the Dwarven knife Angrist, Beren pried one Silmaril loose—and its radiance cut through the dark like dawn. Greedy to take all three, he touched a second jewel only for the blade to snap, waking Angband; though Carcharoth bit off Beren's hand at the gate, Huan rescued them as Eagles bore them home.",
        ],
        quote:
          "Morgoth slid from his black throne as a mountain slips in avalanche, while the white fire of one Silmaril blazed in Beren's lifted hand.",
        echoLinks: [
          {
            label: "Great Eagles of Thorondor",
            selection: { kind: "character", id: "great-eagles" },
          },
        ],
      },
      {
        id: "mandos-tol-galen",
        roman: "VI",
        eyebrow: "Chapter VI · Tol Galen",
        title: "Lúthien's Song & the Isle of the Living",
        locationLine: "Ossiriand · The Green Isle of Tol Galen",
        illustrationKind: "storybook",
        illustrationId: "mandos-tol-galen",
        paragraphs: [
          "Though Beren died in Lúthien's arms after Huan and Beren slew maddened Carcharoth, Lúthien's spirit passed to the grey Halls of Mandos. There she sang the sorrow of Elves and Men in twin harmony so piercing that Mandos, alone among all ages, yielded to pity.",
          "Restored together to Middle-earth as mortals, Beren and Lúthien dwelt on the green river-isle of Tol Galen. Their granddaughter Elwing wedded Eärendil, weaving Lúthien's starlit blood through Elrond and Arwen down to King Elessar at the dawn of the Fourth Age.",
        ],
        quote:
          "Mandos was moved to tears, and two lives were given back to the green earth beside the singing waters of Adurant.",
        echoLinks: [
          {
            label: "Elrond Half-elven",
            selection: { kind: "character", id: "elrond" },
          },
          {
            label: "Arwen & Aragorn",
            selection: { kind: "character", id: "arwen" },
          },
        ],
      },
    ],
  },
  {
    id: "children-of-hurin",
    era: "first-age",
    roman: "III",
    title: "The Children of Húrin",
    subtitle:
      "The Curse of Morgoth, the Black Sword & the Dragon of Nargothrond",
    eraLabel: "First Age · F.A. 472–501",
    palette: "hurin-crimson",
    coverIllustrationKind: "storybook",
    coverIllustrationId: "hurin-serech",
    epigraph:
      "Day shall come again—Aure entuluva!—cried Húrin seventy times beside the red reeds of Serech.",
    spreads: [
      {
        id: "hurin-serech",
        roman: "I",
        eyebrow: "Chapter I · Nirnaeth Arnoediad",
        title: "Húrin's Last Stand at the Fen of Serech",
        locationLine: "Crossings of the Rivil · Northern Beleriand",
        illustrationKind: "storybook",
        illustrationId: "hurin-serech",
        paragraphs: [
          "When the Fifth Battle dissolved in treachery and fire, Húrin Thalion and his brother Huor held the Fen of Serech so King Turgon might retreat unseen toward Gondolin. Standing back-to-back with the last men of Dor-lómin, Húrin wielded an Orc-captain's two-handed axe until the shaft smoked.",
          "Each time a foe fell, Húrin shouted 'Aure entuluva!—Day shall come again!' Seventy times he hewed before Gothmog's Trolls pinned him alive in chains. Dragged to Thangorodrim, Húrin defied Morgoth to his face—earning a dark curse laid upon his wife Morwen and young children.",
        ],
        quote:
          "Seventy times Húrin cried Aure entuluva, until his great axe withered in Troll-blood and Morgoth bound him in iron upon the mountain.",
      },
      {
        id: "turin-doriath",
        roman: "II",
        eyebrow: "Chapter II · Fostering in Doriath",
        title: "Túrin, Beleg & the Dragon-Helm",
        locationLine: "Borders of Doriath & Menegroth",
        illustrationKind: "storybook",
        illustrationId: "turin-doriath",
        paragraphs: [
          "Sent south by his mother Morwen to escape Easterling bondage, eight-year-old Túrin grew up in Thingol's care, proud, swift to wrath, and guarded by the Dragon-helm of Dor-lómin. On the northern marches he formed an unbreakable brotherhood with Beleg Cúthalion, Strongbow of Doriath.",
          "Yet pride and false counsel haunted the youth. After a bitter quarrel in Menegroth caused a counselor's death, Túrin fled Doriath before Thingol's pardon could reach him—choosing exile in the wilds rather than mercy.",
        ],
        quote:
          "None drew bow in Beleriand truer than Beleg Strongbow, and none stood closer beside the dark fate of Húrin's son.",
      },
      {
        id: "beleg-amon-rudh",
        roman: "III",
        eyebrow: "Chapter III · The House of Ransom",
        title: "Outlaws Upon Amon Rûdh",
        locationLine: "The Bald Hill Between Sirion & Narog",
        illustrationKind: "storybook",
        illustrationId: "beleg-amon-rudh",
        paragraphs: [
          "Gathering a band of desperate outlaws, Túrin claimed the hidden caves of Amon Rûdh beneath the red winter heather. Through snowy passes Beleg sought him out, bearing the Dragon-helm, healing lembas, and the black meteor-iron sword Anglachel.",
          "For one bright season the Two Captains turned Amon Rûdh into a thorn in Angband's side—until betrayal by the Petty-dwarf Mîm led Orcs up the secret stair. Searching the dark camp to free his captured friend, Túrin mistook Beleg's shadow for an enemy and slew his dearest brother by his own hand.",
        ],
        quote:
          "Black was the blade Anglachel, and black the night when Túrin saw by lightning-flash the face of Beleg whom he had slain.",
      },
      {
        id: "nargothrond-bridge",
        roman: "IV",
        eyebrow: "Chapter IV · The Black Sword",
        title: "Glaurung at the Bridge of Nargothrond",
        locationLine: "Gates of Nargothrond · River Narog",
        illustrationKind: "storybook",
        illustrationId: "nargothrond-bridge",
        paragraphs: [
          "Reforging Anglachel as Gurthang, 'Iron of Death,' Túrin rose to lead the hidden Elven fortress of Nargothrond. Rejecting secrecy, he persuaded King Orodreth to raise a great stone bridge over the Narog and march openly against Angband—an opening Morgoth eagerly answered.",
          "Across the broken plain swept Glaurung, Father of Dragons, crashing over that fatal bridge in smoke and fire. Caught in the dragon's golden gaze upon the threshold, Túrin stood frozen while Nargothrond burned behind him and captives—among them Finduilas—were dragged northward.",
        ],
        quote:
          "Over the prideful bridge of Nargothrond crept Glaurung in flame, and stone walls crumbled before the cold malice of his eyes.",
        echoLinks: [
          {
            label: "Smaug, Kin of Fire-drakes",
            selection: { kind: "character", id: "smaug" },
          },
        ],
      },
      {
        id: "glaurung-cabed-en-aras",
        roman: "V",
        eyebrow: "Chapter V · Cabed-en-Aras",
        title: "Slaying of Glaurung at the Deer's Leap",
        locationLine: "Gorge of the River Teiglin · Brethil",
        illustrationKind: "storybook",
        illustrationId: "glaurung-cabed-en-aras",
        paragraphs: [
          "Years later in Brethil, calling himself Turambar—Master of Doom—Túrin wedded a maiden found nameless in the woods, Níniel, not knowing she was his own sister Nienor stripped of memory by dragon-spell. When Glaurung crept south to burn Brethil, Túrin crawled under the sheer gorge of Cabed-en-Aras.",
          "As the great belly passed overhead, Túrin drove Gurthang upward to the hilt. With his dying breath Glaurung lifted his spell, revealing the truth of blood and marriage; shattered beyond speech, Nienor leaped into the boiling Teiglin, and Túrin fell upon Gurthang's waiting point.",
        ],
        quote:
          "Hail Gurthang! No lord nor loyalty have I known save thee; take me swiftly now, who am swift in the dark.",
      },
      {
        id: "stone-of-the-hapless",
        roman: "VI",
        eyebrow: "Chapter VI · Cabed Naeramarth",
        title: "The Stone Upon the Teiglin",
        locationLine: "Gorge of Horrible Dread · Brethil",
        illustrationKind: "storybook",
        illustrationId: "stone-of-the-hapless",
        paragraphs: [
          "Over Túrin's grave beside the rushing Teiglin, the Woodmen raised a tall grey standing stone bearing the names of Túrin and Nienor. Later, released at last from twenty-eight years of captivity upon Thangorodrim, grey-haired Húrin wandered to that lonely ridge at sunset.",
          "There Morwen found him beside the stone before passing gently into twilight as the sun sank beyond the forest. Though seas later swallowed Beleriand, legend told that the Mound of Tol Morwen alone lingered above the waves—a silent witness to sorrow and unyielding courage.",
        ],
        quote:
          "The sun went down, and Morwen sighed and clasped his hand, and so the long vigil of the House of Húrin came to rest.",
      },
    ],
  },
  {
    id: "fall-of-gondolin",
    era: "first-age",
    roman: "IV",
    title: "The Fall of Gondolin",
    subtitle: "The Hidden City of Tumladen, Tuor's Warning & the Eagle's Cleft",
    eraLabel: "First Age · F.A. 495–510",
    palette: "gondolin-ivory",
    coverIllustrationKind: "storybook",
    coverIllustrationId: "gondolin-tumladen",
    epigraph:
      "Seven names had that guarded city, yet fairest of all was Gondolin, the Hidden Rock of Turgon.",
    spreads: [
      {
        id: "tuor-vinyamar",
        roman: "I",
        eyebrow: "Chapter I · Shores of Nevrast",
        title: "Tuor & the Vision of Ulmo at Vinyamar",
        locationLine: "Ruined Sea-Halls of Turgon · West Coast",
        illustrationKind: "storybook",
        illustrationId: "tuor-vinyamar",
        paragraphs: [
          "Led westward by flying swans to the deserted marble halls of Vinyamar, mortal Tuor son of Huor found a shield emblazoned with a white swan-wing, a hauberk, and an Elven sword left centuries before by King Turgon. As storm waves thundered against the cliff wall, Ulmo Lord of Waters rose in majesty from the surf.",
          "Ulmo clad Tuor in a sea-grey mantle and laid a dire errand upon him: walk inland with the Elf Voronwë and warn Turgon that Gondolin's long secrecy was running dry, and only flight down the Sirion could save his people.",
        ],
        quote:
          "Take the shield of the Swan-wing and go forth, for doom gathers against the Hidden City beneath the northern mountains.",
      },
      {
        id: "gondolin-tumladen",
        roman: "II",
        eyebrow: "Chapter II · The Guarded Vale",
        title: "The White City in the Ring of Mountains",
        locationLine: "Valley of Tumladen · Amon Gwareth",
        illustrationKind: "storybook",
        illustrationId: "gondolin-tumladen",
        paragraphs: [
          "Passing the Seven Gates carved deep into the Encircling Mountains, Tuor emerged into the green bowl of Tumladen and beheld Gondolin shining upon Amon Gwareth. Alabaster walls, pearl-white towers, and golden-and-silver statues of the Two Trees gleamed under open sky.",
          "Turgon welcomed Huor's son as kin, yet trusted too fiercely in stone walls and high peaks to abandon his city. There Tuor wedded Princess Idril Celebrindal—and their son Eärendil was born in light even as betrayal festered within.",
        ],
        quote:
          "Fairer was Gondolin than all cities of Middle-earth east of the Sea, shining like ivory in a cup of emerald hills.",
        echoLinks: [
          {
            label: "Elrond, Grandson of Turgon",
            selection: { kind: "character", id: "elrond" },
          },
          {
            label: "Gandalf & Glamdring",
            selection: { kind: "character", id: "gandalf" },
          },
        ],
      },
      {
        id: "gondolin-assault",
        roman: "III",
        eyebrow: "Chapter III · Gates of Summer",
        title: "Morgoth's Iron Host Breaches the Peaks",
        locationLine: "Northern Cliffs of Gondolin · F.A. 510",
        illustrationKind: "storybook",
        illustrationId: "gondolin-assault",
        paragraphs: [
          "Captured while mining beyond the forbidden hills, Turgon's dark-hearted nephew Maeglin bought his life from Morgoth by revealing Gondolin's hidden mountain ways. On the night of the festival of the Gates of Summer, fire-drakes, armored serpents of bronze, and Balrogs poured over the snowy northern crags.",
          "No dawn broke cleanly over Tumladen; only crimson dragon-fire lit the white streets. Yet Idril's foresight had already hollowed a secret tunnel beneath the hill, and around Tuor's axe the Houses of the Gondothlim rallied.",
        ],
        quote:
          "On the night of summer song the northern sky turned red with dragon-fire, and iron beasts crawled down the unguarded snows.",
        echoLinks: [
          {
            label: "Thorin & Orcrist",
            selection: { kind: "character", id: "thorin" },
          },
          {
            label: "Bilbo & Sting",
            selection: { kind: "character", id: "bilbo" },
          },
        ],
      },
      {
        id: "ecthelion-fountain",
        roman: "IV",
        eyebrow: "Chapter IV · Square of the King",
        title: "Ecthelion & Gothmog at the Fountain",
        locationLine: "King's Square · Heart of Gondolin",
        illustrationKind: "storybook",
        illustrationId: "ecthelion-fountain",
        paragraphs: [
          "As Turgon's White Tower crashed in ruin, Gothmog, High Captain of Angband and Lord of Balrogs, cornered the wounded remnant in the King's Square beside the silver Fountain. None could stand against Gothmog's black axe and whip of fire until Ecthelion of the Fountain stepped forward.",
          "With his sword-arm broken, Ecthelion drove the silver spike of his helm deep into the Balrog's breast and locked him in his grasp. Together Elf-lord and fire-demon plunged into the deep basin of the Fountain, quenching both flame and hero in silver waters.",
        ],
        quote:
          "Deep in the silver waters of the King's Fountain the Lord of Balrogs met his end, and Ecthelion's name remained a battle-cry for ages.",
        echoLinks: [
          {
            label: "Durin's Bane (Balrog)",
            selection: { kind: "character", id: "durins-bane" },
          },
        ],
      },
      {
        id: "glorfindel-eagle-cleft",
        roman: "V",
        eyebrow: "Chapter V · Cirith Thoronath",
        title: "Glorfindel's Sacrifice at Eagle's Cleft",
        locationLine: "High Pass of the Encircling Mountains",
        illustrationKind: "storybook",
        illustrationId: "glorfindel-eagle-cleft",
        paragraphs: [
          "Escaping through Idril's secret tunnel with young Eärendil, Tuor led a weary column of survivors along a dizzy knife-edge ledge high in the Encircling Mountains—Cirith Thoronath, the Cleft of Eagles. Suddenly Orcs ambushed their rear, backed by a winged Balrog.",
          "Gold-haired Glorfindel turned alone on the narrow rock to buy their passage. Wrestling the demon along the precipice while Thorondor's Great Eagles swooped upon the Orcs, Glorfindel plunged into the abyss—later reborn by the Valar to stand once more in Rivendell.",
        ],
        quote:
          "Upon that high stone shelf Glorfindel stood between shadow and flight, and Thorondor himself lifted his broken body from the chasm.",
        echoLinks: [
          {
            label: "Great Eagles of the Crags",
            selection: { kind: "character", id: "great-eagles" },
          },
          {
            label: "Rivendell (Imladris)",
            selection: { kind: "location", id: "rivendell" },
          },
        ],
      },
      {
        id: "sirion-refuge",
        roman: "VI",
        eyebrow: "Chapter VI · Mouths of Sirion",
        title: "Exiles Gather by the Western Sea",
        locationLine: "Arvernien & the Havens of Sirion",
        illustrationKind: "storybook",
        illustrationId: "sirion-refuge",
        paragraphs: [
          "Down the long valley of the Sirion fled the exiles of Gondolin, joining Elwing and the survivors of shattered Doriath beside the willows and salt marshes of the southern coast. There Círdan's mariners built white river-keels and looked toward the western horizon.",
          "From Gondolin's ashes came the blades Glamdring, Orcrist, and Sting—rescued to gleam again in the Third Age—while young Eärendil and Elwing grew up beside the tide, preparing a voyage that would save two kindreds.",
        ],
        quote:
          "All that remained of Doriath and Gondolin mingled by the willow-mouths of Sirion, where the sound of the Sea whispered of hope.",
        echoLinks: [
          {
            label: "Grey Havens of Círdan",
            selection: { kind: "location", id: "grey-havens" },
          },
          {
            label: "Minas Tirith, Gondolin's Echo",
            selection: { kind: "location", id: "minas-tirith" },
          },
        ],
      },
    ],
  },
  {
    id: "voyage-of-earendil",
    era: "first-age",
    roman: "V",
    title: "The Voyage of Eärendil",
    subtitle:
      "Vingilot, the Shadowy Seas, the War of Wrath & the Star Gil-Estel",
    eraLabel: "End of the First Age · F.A. 525–587",
    palette: "earendil-starlight",
    coverIllustrationKind: "storybook",
    coverIllustrationId: "earendil-valinor",
    epigraph:
      "A ship then new they built for him of mithril and of elven-glass, with shining prow and silver oars.",
    spreads: [
      {
        id: "vingilot-shipyard",
        roman: "I",
        eyebrow: "Chapter I · Arvernien",
        title: "Building of Vingilot, the Foam-Flower",
        locationLine: "Shipyards of Círdan · Mouths of Sirion",
        illustrationKind: "storybook",
        illustrationId: "vingilot-shipyard",
        paragraphs: [
          "Eärendil the Mariner, son of Tuor and Idril, wedded Elwing of Doriath, and to them were born twin sons: Elros and Elrond. Yet Morgoth held all Middle-earth in iron dread, and Eärendil's heart burned to cross the forbidden Western Sea and plead before the Valar for Elves and Men alike.",
          "With Círdan the Shipwright beside him in Arvernien, Eärendil fashioned Vingilot, 'Foam-flower,' the fairest vessel ever launched on Belegaer—her hull white birch-timber, her oars silver, and her sails woven bright against storm and twilight.",
        ],
        quote:
          "She was white as the foam upon winter reefs, and Eärendil steered her out beyond the charted capes of the world.",
        echoLinks: [
          {
            label: "Elrond, Son of Eärendil",
            selection: { kind: "character", id: "elrond" },
          },
          {
            label: "Grey Havens of Mithlond",
            selection: { kind: "location", id: "grey-havens" },
          },
        ],
      },
      {
        id: "elwing-white-bird",
        roman: "II",
        eyebrow: "Chapter II · The White Bird",
        title: "Elwing Bears the Silmaril Over Ocean",
        locationLine: "Open Belegaer · West of Sirion",
        illustrationKind: "storybook",
        illustrationId: "elwing-white-bird",
        paragraphs: [
          "While Eärendil wandered wide on northern seas, the remaining sons of Fëanor descended on the Havens of Sirion demanding the Silmaril of Beren and Lúthien. Rather than yield the jewel, Elwing leaped with it from the sea-cliffs into the foaming dark.",
          "Ulmo lifted her from death and clothed her in the likeness of a great white sea-bird with the Silmaril blazing upon her breast. Far out at sea she descended weary upon Vingilot's mast—and in Eärendil's arms returned to her own shape with the star-jewel between them.",
        ],
        quote:
          "Like a white feather blown out of storm she fell upon Vingilot's deck, and upon her breast burned the jewel of Lúthien.",
      },
      {
        id: "shadowy-seas",
        roman: "III",
        eyebrow: "Chapter III · The Enchanted Isles",
        title: "Piercing the Shadowy Seas",
        locationLine: "The Hidden Approaches to Aman",
        illustrationKind: "storybook",
        illustrationId: "shadowy-seas",
        paragraphs: [
          "Binding the Silmaril upon his brow as a living beacon, Eärendil turned Vingilot straight into the Shadowy Seas that had snared every previous mariner in endless mist and sleep. Ghosts of drowned reefs and towering indigo fog-walls closed round their prow.",
          "Yet the light of the unmarred Silmaril parted the enchantments like a silver spear. Through blinding darkness Vingilot sliced eastward-to-west until at last the white surf of Tol Eressëa and the shining pass of Calacirya gleamed upon the bow.",
        ],
        quote:
          "By the power of the jewel upon his brow, Vingilot passed the Shadowy Seas and saw the silver beaches of the Undying Lands.",
      },
      {
        id: "earendil-valinor",
        roman: "IV",
        eyebrow: "Chapter IV · Eldamar",
        title: "Ambassador of the Two Kindreds",
        locationLine: "Shore of Eldamar & Valimar · Aman",
        illustrationKind: "storybook",
        illustrationId: "earendil-valinor",
        paragraphs: [
          "Stepping alone onto the pearl-strewn strand of Eldamar lest his mortal companions suffer the doom of Valinor, Eärendil stood radiant in dust of silver and jewel-light. Though no mortal foot was suffered to tread Aman and return, Eärendil spoke not for himself.",
          "In Valimar he knelt and pleaded pardon for the Noldor and mercy for shattered Men beneath Morgoth's heel. Hearing the twin voice of Elves and Men united in one herald, the Valar answered—and granted Eärendil's sons Elros and Elrond the famous Choice of the Half-elven.",
        ],
        quote:
          "I come for the two kindreds, and I ask for pity upon Middle-earth that lies dark beneath the Iron Crown.",
        echoLinks: [
          { label: "Elros & Elrond (Lineage)", openCodexTab: "lineage" },
        ],
      },
      {
        id: "war-of-wrath-ancalagon",
        roman: "V",
        eyebrow: "Chapter V · War of Wrath",
        title: "Vingilot & Ancalagon the Black",
        locationLine: "The Ruined Skies Above Thangorodrim",
        illustrationKind: "storybook",
        illustrationId: "war-of-wrath-ancalagon",
        paragraphs: [
          "Under Eönwë's white banner, the Host of Valinor marched over Beleriand in a war that shook the bones of the earth. Out of Angband's pits Morgoth unleashed his final terror: a thunder of winged fire-dragons led by Ancalagon the Black, so vast his wings blotted out the noon sun.",
          "Then through lightning and ash descended Vingilot, hallowed to sail the heavens, flanked by Thorondor and all the Great Eagles. For a full day and night they battled in the storm until Eärendil smote Ancalagon from the sky—shattering the three towers of Thangorodrim in his fall.",
        ],
        quote:
          "Before sunrise Eärendil slew Ancalagon the Black, and he fell upon Thangorodrim and broke its smoking peaks in ruin.",
        echoLinks: [
          {
            label: "Great Eagles of Thorondor",
            selection: { kind: "character", id: "great-eagles" },
          },
        ],
      },
      {
        id: "gil-estel-star",
        roman: "VI",
        eyebrow: "Chapter VI · Star of High Hope",
        title: "Gil-Estel & the Light Carried into Darkness",
        locationLine: "Heavens Above Beleriand & the Sea",
        illustrationKind: "storybook",
        illustrationId: "gil-estel-star",
        paragraphs: [
          "With Morgoth cast beyond the Doors of Night, Beleriand sank beneath the ocean—yet Vingilot sailed on across the firmament as the brightest star of evening and morning, named by Elves and Men alike Gil-Estel, the Star of High Hope.",
          "Its unbroken ray guided the Edain across the sea to the Star-isle of Númenor, and three thousand years later Galadriel captured that very starlight in a crystal phial for Frodo and Samwise to lift in Shelob's dark lair.",
        ],
        quote:
          "Aiya Eärendil Elenion Ancalima! Hail Eärendil, brightest of stars—never forgotten while light answers darkness.",
        echoLinks: [
          {
            label: "Frodo & the Phial of Galadriel",
            selection: { kind: "character", id: "frodo" },
          },
          {
            label: "Lady Galadriel",
            selection: { kind: "character", id: "galadriel" },
          },
        ],
      },
    ],
  },
  {
    id: "rings-of-power-eregion",
    era: "second-age",
    roman: "VI",
    title: "The Rings of Power & Fall of Eregion",
    subtitle: "Ost-in-Edhil, Annatar's Deceit, the One Ring & the Gwathló",
    eraLabel: "Second Age · S.A. 1–1700",
    palette: "eregion-amber",
    coverIllustrationKind: "storybook",
    coverIllustrationId: "forging-one-ring",
    epigraph:
      "Three Rings for the Elven-kings under the sky; One Ring to rule them all, and in the darkness bind them.",
    spreads: [
      {
        id: "ost-in-edhil-doors",
        roman: "I",
        yearTag: "S.A. 750",
        eyebrow: "Chapter I · Friendship of Hollin & Khazad-dûm",
        title: "Ost-in-Edhil & the Doors of Durin",
        locationLine: "Eregion & West-gate of Moria · S.A. 750",
        illustrationKind: "storybook",
        illustrationId: "ost-in-edhil-doors",
        paragraphs: [
          "While Gil-galad ruled Lindon beside Círdan's Grey Havens, the Noldor jewel-smiths led by Celebrimbor settled Eregion beside the Misty Mountains, drawn by the wonder of mithril delved inside Khazad-dûm.",
          "In a golden age of friendship unequaled before or since, Celebrimbor and the Dwarf-craftsman Narvi raised the silver-inlaid Doors of Durin—open at a single word of welcome between Elves and Dwarves.",
        ],
        quote:
          "Never was there greater friendship between Elves and Dwarves than when the holly-trees blossomed before Durin's Door.",
        echoLinks: [
          {
            label: "Moria (Khazad-dûm)",
            selection: { kind: "location", id: "moria" },
          },
          {
            label: "Grey Havens (Lindon)",
            selection: { kind: "location", id: "grey-havens" },
          },
        ],
      },
      {
        id: "annatar-celebrimbor-forges",
        roman: "II",
        yearTag: "S.A. 1500",
        eyebrow: "Chapter II · The Lord of Gifts",
        title: "Annatar & the Forges of the Mírdain",
        locationLine: "House of the Mírdain, Eregion · S.A. 1200–1500",
        illustrationKind: "storybook",
        illustrationId: "annatar-celebrimbor-forges",
        paragraphs: [
          "Turned away from Lindon by Gil-galad and Elrond, a fair-seeming emissary calling himself Annatar—'Lord of Gifts'—won welcome among the ambitious smiths of Eregion, promising lore to heal Middle-earth and ward off time's decay.",
          "Beneath his subtle counsel in the vaulted halls of the Mírdain, Celebrimbor and his brotherhood wrought the Seven and the Nine Rings of Power—unaware that their radiant teacher was Sauron in fair disguise.",
        ],
        quote:
          "Fair seemed Annatar in the halls of Eregion, yet every spell woven at his anvil concealed a chain of dominion.",
        echoLinks: [
          {
            label: "Sauron the Deceiver",
            selection: { kind: "character", id: "sauron" },
          },
          {
            label: "Lady Galadriel",
            selection: { kind: "character", id: "galadriel" },
          },
        ],
      },
      {
        id: "forging-one-ring",
        roman: "III",
        yearTag: "S.A. 1600",
        eyebrow: "Chapter III · The Secret Fire of Orodruin",
        title: "The Three Rings & Forging of the One",
        locationLine: "Eregion & Sammath Naur · S.A. 1590–1600",
        illustrationKind: "storybook",
        illustrationId: "forging-one-ring",
        paragraphs: [
          "Alone and untouched by Annatar's hand, Celebrimbor forged the Three Elven Rings—Narya, Nenya, and Vilya—made not for war or conquest, but for preservation, healing, and memory.",
          "Ten years later, inside the molten fissures of Mount Doom, Sauron poured the greater part of his native malice into the One Ring. The instant he slipped it on and spoke its binding verse, the Elves heard his thought and tore off the Three in horror.",
        ],
        quote:
          "As soon as Sauron set the One Ring upon his finger, the Elves were aware of him and perceived his dark design.",
        echoLinks: [
          {
            label: "Mount Doom (Orodruin)",
            selection: { kind: "location", id: "mount-doom" },
          },
          {
            label: "Barad-dûr",
            selection: { kind: "location", id: "barad-dur" },
          },
        ],
      },
      {
        id: "sack-of-eregion",
        roman: "IV",
        yearTag: "S.A. 1697",
        eyebrow: "Chapter IV · War of the Elves & Sauron",
        title: "Sack of Eregion & Fall of Celebrimbor",
        locationLine: "Ost-in-Edhil · S.A. 1693–1697",
        illustrationKind: "storybook",
        illustrationId: "sack-of-eregion",
        paragraphs: [
          "Enraged that the Three were hidden beyond his grasp—sent away to Galadriel, Gil-galad, and Círdan—Sauron marched out of Mordor with overwhelming armies and laid waste to Eriador.",
          "Celebrimbor stood himself upon the steps of the House of the Mírdain before Ost-in-Edhil fell in fire; though Sauron seized the Nine and the Seven, Celebrimbor endured torment to the death without ever betraying where the Three lay hidden.",
        ],
        quote:
          "Ost-in-Edhil fell to ash and silence, yet the Three Rings escaped the Dark Lord's grasp forever.",
        echoLinks: [
          {
            label: "High King Gil-galad",
            selection: { kind: "character", id: "gil-galad" },
          },
          {
            label: "Lothlórien (Nenya)",
            selection: { kind: "location", id: "lothlorien" },
          },
        ],
      },
      {
        id: "imladris-refuge",
        roman: "V",
        yearTag: "S.A. 1697",
        eyebrow: "Chapter V · The Hidden Valley",
        title: "Elrond Raises the Refuge of Imladris",
        locationLine: "Gorge of the Bruinen · S.A. 1697",
        illustrationKind: "location",
        illustrationId: "rivendell",
        paragraphs: [
          "Sent east by Gil-galad to aid Eregion too late to save its walls, Elrond gathered the remnant of the Noldor—aided by a fierce sally of Durin's Folk out of Moria's gates—and withdrew northward into a steep pine-and-waterfall cleft.",
          "There Elrond founded Imladris, Rivendell, the Last Homely House East of the Sea, holding out against Sauron's siege until help crossed the Great Sea from Westernesse.",
        ],
        quote:
          "Out of the ruin of Eregion was born Rivendell, a sanctuary of lore and healing that endured until the end of the Third Age.",
        echoLinks: [
          {
            label: "Rivendell (Imladris)",
            selection: { kind: "location", id: "rivendell" },
          },
          {
            label: "Lord Elrond",
            selection: { kind: "character", id: "elrond" },
          },
        ],
      },
      {
        id: "gwathlo-relief",
        roman: "VI",
        yearTag: "S.A. 1700",
        eyebrow: "Chapter VI · Sails Out of the West",
        title: "Tar-Minastir's Fleet & Battle of the Gwathló",
        locationLine: "Lond Daer & River Gwathló · S.A. 1700",
        illustrationKind: "battle",
        illustrationId: "battle-gwathlo",
        paragraphs: [
          "At Gil-galad's urgent summons, King Tar-Minastir of Númenor dispatched a mighty relief armada under Admiral Ciryatur. Part broke Sauron's siege at the Grey Havens while the main fleet sailed up the Gwathló to strike his southern flank.",
          "Caught between Númenor's gleaming silver-and-gold legions and Gil-galad's High Elves at Tharbad, Sauron's host was shattered. Barely escaping back to Mordor with a bodyguard, he swore undying hatred against the Men of Westernesse.",
        ],
        quote:
          "On the banks of the Gwathló the tall ships of Westernesse broke Sauron's power and won Eriador a millennium of peace.",
        echoLinks: [
          {
            label: "Battle of the Gwathló",
            selection: { kind: "battle", id: "battle-gwathlo" },
          },
          {
            label: "Rómenna Shipyards",
            selection: { kind: "location", id: "romenna" },
          },
        ],
      },
    ],
  },
  {
    id: "akallabeth-numenor",
    era: "second-age",
    roman: "VII",
    title: "Akallabêth · Downfall of Númenor",
    subtitle: "The Star-Isle, the Shadow of Pride & the Nine Ships in Exile",
    eraLabel: "Second Age · S.A. 32–3320",
    palette: "numenor-sea",
    coverIllustrationKind: "numenor",
    coverIllustrationId: "akallabeth-downfall",
    epigraph:
      "Tall ships and tall kings, three times three; what brought they from the foundered land over the flowing sea?",
    spreads: [
      {
        id: "armenelos-meneltarma",
        roman: "I",
        yearTag: "S.A. 32",
        eyebrow: "Chapter I · Gift of Elenna",
        title: "Armenelos & the White Tree Nimloth",
        locationLine: "Heart of the Star-Isle · Belegaer",
        illustrationKind: "numenor",
        illustrationId: "armenelos-meneltarma",
        paragraphs: [
          "Raised out of Belegaer for the Edain who stood beside the Elves in the War of Wrath, Númenor shone like a five-pointed star between Valinor and Middle-earth. Elrond's twin brother Elros chose mortal life to reign as Tar-Minyatur, first King of Westernesse.",
          "Beneath flat-topped Meneltarma—where the Three Prayers rose beneath open sky—stood white-and-gold Armenelos, graced by Nimloth the Fair, seedling of the White Tree gifted from Tol Eressëa.",
        ],
        quote:
          "Beyond the western mist stood Meneltarma, Pillar of Heaven, and in Armenelos bloomed Nimloth beneath sunlit domes.",
        echoLinks: [
          {
            label: "Armenelos the Golden",
            selection: { kind: "location", id: "armenelos" },
          },
          {
            label: "Hallow of Meneltarma",
            selection: { kind: "location", id: "meneltarma" },
          },
          {
            label: "Minas Tirith & the White Tree",
            selection: { kind: "location", id: "minas-tirith" },
          },
        ],
      },
      {
        id: "romenna-east-bay",
        roman: "II",
        yearTag: "S.A. 600",
        eyebrow: "Chapter II · Rómenna Shipyard",
        title: "The Sea-Kings Sail Eastward",
        locationLine: "East Bay of Númenor · Guild of Venturers",
        illustrationKind: "numenor",
        illustrationId: "romenna-east-bay",
        paragraphs: [
          "Though the Ban of the Valar forbade mortal fleets from sailing westward beyond sight of Avallónë, Númenor's mariners turned eager prows toward Middle-earth. From the stone breakwaters and timber drydocks of Rómenna, Aldarion's Guild of Venturers forged vessels unmatched in any age.",
          "For centuries they brought timber, grain, and seacraft to the shores of Lindon and Gondor's coasts, aiding Gil-galad when Sauron's shadow first gathered across Eriador.",
        ],
        quote:
          "Out of Rómenna's eastern bay rode white-winged keels, binding Westernesse in friendship to the Elves of Mithlond.",
        echoLinks: [
          {
            label: "Rómenna Shipyards",
            selection: { kind: "location", id: "romenna" },
          },
          {
            label: "High King Gil-galad",
            selection: { kind: "character", id: "gil-galad" },
          },
        ],
      },
      {
        id: "umbar-landing",
        roman: "III",
        yearTag: "S.A. 3261",
        eyebrow: "Chapter III · Height of Pride",
        title: "Ar-Pharazôn's Armada at Umbar",
        locationLine: "Bay of Umbar · S.A. 3261",
        illustrationKind: "numenor",
        illustrationId: "umbar-landing",
        paragraphs: [
          "Yet as generations grew proud, kings envied the undying Elves and coveted rule over mortal shores. Hearing Sauron boast himself King of Men, Ar-Pharazôn the Golden assembled an armada whose silver-and-gold starred sails choked the Bay of Umbar.",
          "So dazzling shone the burnished silver-and-gold armor and steel bows of Númenor that Sauron's armies melted away without a blow. Feigning surrender, Sauron bowed in chains—and climbed aboard Ar-Pharazôn's flagship as a captive soon to become poisoner of the throne.",
        ],
        quote:
          "Mighty came the legions of Westernesse to Umbar; yet taking Sauron back to Armenelos sowed their swift ruin.",
        echoLinks: [
          {
            label: "Battle of the Gwathló",
            selection: { kind: "battle", id: "battle-gwathlo" },
          },
        ],
      },
      {
        id: "shadow-great-armament",
        roman: "IV",
        yearTag: "S.A. 3318",
        eyebrow: "Chapter IV · The Temple & the Ban",
        title: "The Great Armament Sails Westward",
        locationLine: "Armenelos & the Western Sea · S.A. 3319",
        illustrationKind: "numenor",
        illustrationId: "shadow-great-armament",
        paragraphs: [
          "In Armenelos, Sauron turned fear of death into worship of the Dark: a smoking temple rose over the city, Nimloth was felled after Isildur stole one lone sapling at peril of his life, and Amandil's Faithful were hunted into Rómenna's shadows.",
          "At last Sauron whispered that whoever conquered Valinor would win everlasting life. Blind with pride, aging Ar-Pharazôn launched the gilded Great Armament westward across forbidden waters toward the Undying Shores.",
        ],
        quote:
          "Like a floating city of gilded sails and gleaming prows, the Great Armament darkened the western horizon to assault the Deathless.",
        echoLinks: [
          {
            label: "Isildur, Savior of Nimloth",
            selection: { kind: "character", id: "isildur" },
          },
          {
            label: "Andúnië of the Faithful",
            selection: { kind: "location", id: "andunie" },
          },
        ],
      },
      {
        id: "akallabeth-downfall",
        roman: "V",
        yearTag: "S.A. 3319",
        eyebrow: "Chapter V · The Bending of the World",
        title: "Akallabêth · The Star-Isle Sinks",
        locationLine: "Belegaer · S.A. 3319",
        illustrationKind: "numenor",
        illustrationId: "akallabeth-downfall",
        paragraphs: [
          "As Ar-Pharazôn set foot upon Aman, the Valar laid down their guardianship and called upon Eru Ilúvatar. In one dreadful instant the world was bent round: a yawning chasm opened in Belegaer, swallowing the entire armada and burying the king under falling hills.",
          "A green-black wave taller than Meneltarma thundered over Armenelos, drowning the Five-Pointed Star-Isle beneath the sea. Aman passed beyond mortal reach along the Straight Road, and Sauron lost forever his power to wear a fair shape.",
        ],
        quote:
          "Out of the west rolled a wall of water higher than Meneltarma, and the Star-Isle vanished beneath the Sundering Seas.",
        echoLinks: [
          {
            label: "Sunken Númenor",
            selection: { kind: "location", id: "sunken-numenor" },
          },
          {
            label: "Sauron's Fallen Form",
            selection: { kind: "character", id: "sauron" },
          },
        ],
      },
      {
        id: "nine-ships-faithful",
        roman: "VI",
        yearTag: "S.A. 3320",
        eyebrow: "Chapter VI · The Nine Ships",
        title: "Elendil Bears the Heirlooms to Exile",
        locationLine: "Storm-Tossed Belegaer to Middle-earth",
        illustrationKind: "numenor",
        illustrationId: "nine-ships-faithful",
        paragraphs: [
          "Forewarned by Amandil, Elendil and his sons Isildur and Anárion rode out the tempest eastward from Rómenna aboard nine tall ships bearing Nimloth's white sapling, the seven Palantíri, the Ring of Barahir, and Elendil's blade Narsil.",
          "Cast ashore upon Middle-earth, they raised Arnor and Gondor and united with Gil-galad in the Last Alliance—carrying the light of Eärendil and fallen Westernesse across three thousand years until Aragorn II Elessar claimed the reunited crown.",
        ],
        quote:
          "Seven stars and seven stones and one white tree: out of sunken Westernesse came the kings who stood against the Shadow.",
        echoLinks: [
          {
            label: "High King Elendil",
            selection: { kind: "character", id: "elendil" },
          },
          { label: "Trace Lineage to Aragorn", openCodexTab: "lineage" },
        ],
      },
    ],
  },
  {
    id: "last-alliance-chronicle",
    era: "second-age",
    roman: "VIII",
    title: "The Realms in Exile & Last Alliance",
    subtitle: "The Nine Nazgûl, Arnor & Gondor, Dagorlad & Mount Doom",
    eraLabel: "Second Age · S.A. 2251–3441",
    palette: "alliance-ember",
    coverIllustrationKind: "storybook",
    coverIllustrationId: "oath-last-alliance",
    epigraph:
      "Never since the Elder Days was there a host so fair and mighty as the Last Alliance of Elves and Men.",
    spreads: [
      {
        id: "rise-of-the-nine",
        roman: "I",
        yearTag: "S.A. 2251",
        eyebrow: "Chapter I · The Dark Years",
        title: "The Nine Nazgûl & Barad-dûr's Shadow",
        locationLine: "Mordor & Shadowed Middle-earth · S.A. 2251",
        illustrationKind: "storybook",
        illustrationId: "rise-of-the-nine",
        paragraphs: [
          "During the long Dark Years after Eregion's fall, Sauron distributed the captured Nine Rings to proud kings, sorcerers, and warriors of Men. For a season they won wealth and unending years—until one by one their mortal forms faded permanently into the Unseen.",
          "In S.A. 2251 the Nazgûl—the Ringwraiths—first rode forth as Sauron's chiefest terrors beneath the rising iron spires of Barad-dûr, casting dread over eastern and southern Middle-earth.",
        ],
        quote:
          "Nine mortal kings accepted rings of gold and glory, and passed forever into the shadows beneath the Dark Tower.",
        echoLinks: [
          {
            label: "Barad-dûr",
            selection: { kind: "location", id: "barad-dur" },
          },
          {
            label: "Minas Morgul",
            selection: { kind: "location", id: "minas-morgul" },
          },
        ],
      },
      {
        id: "founding-arnor-gondor",
        roman: "II",
        yearTag: "S.A. 3320",
        eyebrow: "Chapter II · Seven Stars & One White Tree",
        title: "Exiles Raise Arnor & Gondor",
        locationLine: "Annúminas, Amon Sûl & Osgiliath · S.A. 3320",
        illustrationKind: "storybook",
        illustrationId: "founding-arnor-gondor",
        paragraphs: [
          "Cast ashore by the Downfall tempest, High King Elendil raised Arnor in the North—building Annúminas beside Lake Evendim, Elostirion in the Tower Hills, and the watchtower of Amon Sûl—while setting three Palantíri to keep watch across Eriador.",
          "Far to the south along the Anduin, Isildur and Anárion built the bridged Dome of Stars at Osgiliath, guarded by Minas Anor in the west and Minas Ithil in the east, where Nimloth's rescued sapling bloomed anew.",
        ],
        quote:
          "Out of the Great Sea came the Exiles of Westernesse, raising white towers from Lake Evendim to the crossings of Anduin.",
        echoLinks: [
          {
            label: "Osgiliath",
            selection: { kind: "location", id: "osgiliath" },
          },
          {
            label: "Weathertop (Amon Sûl)",
            selection: { kind: "location", id: "weathertop" },
          },
          {
            label: "Minas Tirith",
            selection: { kind: "location", id: "minas-tirith" },
          },
        ],
      },
      {
        id: "oath-last-alliance",
        roman: "III",
        yearTag: "S.A. 3430",
        eyebrow: "Chapter III · The Last Alliance",
        title: "Fall of Minas Ithil & Oath of the Kings",
        locationLine: "Amon Sûl & Rivendell · S.A. 3429–3430",
        illustrationKind: "storybook",
        illustrationId: "oath-last-alliance",
        paragraphs: [
          "Returning in bodiless malice to Mordor, Sauron struck first in S.A. 3429—seizing Minas Ithil and burning Isildur's White Tree, though Isildur escaped with a seedling while Anárion held the Anduin crossings at Osgiliath.",
          "In S.A. 3430 High King Gil-galad of Lindon and High King Elendil of Arnor and Gondor forged the Last Alliance of Elves and Men, mustering at Amon Sûl and Imladris before crossing the Misty Mountains beside Durin's Folk and the Silvan hosts.",
        ],
        quote:
          "Banner answered banner from Mithlond to the Anduin, as Gil-galad and Elendil clasped hands against the rising Dark.",
        echoLinks: [
          {
            label: "High King Elendil",
            selection: { kind: "character", id: "elendil" },
          },
          {
            label: "High King Gil-galad",
            selection: { kind: "character", id: "gil-galad" },
          },
        ],
      },
      {
        id: "dagorlad-battle-plain",
        roman: "IV",
        yearTag: "S.A. 3434",
        eyebrow: "Chapter IV · Before the Black Gate",
        title: "The Battle Plain of Dagorlad",
        locationLine: "Dagorlad & the Dead Marshes · S.A. 3434",
        illustrationKind: "battle",
        illustrationId: "battle-last-alliance",
        paragraphs: [
          "Upon the stony plain of Dagorlad before the Morannon, the gleaming hosts of the Last Alliance—High Elves, Silvan Elves, Dúnedain of Arnor and Gondor, and Dwarves of Khazad-dûm—clashed with Sauron's vast army of Orcs, Trolls, Easterlings, and Haradrim.",
          "Though King Oropher of Greenwood and King Amdír of Lórien fell in the bitter fighting—their dead remembered centuries later beneath the Dead Marshes—the Alliance broke Mordor's line and forced the Black Gate.",
        ],
        quote:
          "Bright flashed Aiglos and Narsil across Dagorlad, till the hosts of Mordor broke before the gates of the Black Land.",
        echoLinks: [
          {
            label: "Battle of the Last Alliance",
            selection: { kind: "battle", id: "battle-last-alliance" },
          },
          {
            label: "The Black Gate",
            selection: { kind: "location", id: "black-gate" },
          },
        ],
      },
      {
        id: "siege-mount-doom",
        roman: "V",
        yearTag: "S.A. 3441",
        eyebrow: "Chapter V · Seven Years Before Barad-dûr",
        title: "Overthrow of Sauron on Orodruin",
        locationLine: "Slopes of Mount Doom · S.A. 3434–3441",
        illustrationKind: "quest",
        illustrationId: "gil-galad-elendil",
        paragraphs: [
          "For seven harrowing years the Alliance ringed Barad-dûr; in the sixth year a stone cast from the Dark Tower slew Anárion. At last, pressed to extremity, Sauron himself came forth in iron mail to break the siege upon the slopes of Mount Doom.",
          "There High King Gil-galad with Aiglos and High King Elendil with Narsil wrestled Sauron to the ground. Both great kings perished in the heat of the Dark Lord's hand and Narsil shattered beneath Elendil, yet Sauron himself was thrown down.",
        ],
        quote:
          "Gil-galad and Elendil gave their lives upon Orodruin's ash, casting the Dark Lord down from the height of his power.",
        echoLinks: [
          {
            label: "Prince Anárion",
            selection: { kind: "character", id: "anarion" },
          },
          {
            label: "Mount Doom",
            selection: { kind: "location", id: "mount-doom" },
          },
        ],
      },
      {
        id: "isildur-choice-sammath-naur",
        roman: "VI",
        yearTag: "S.A. 3441",
        eyebrow: "Chapter VI · Closing of the Second Age",
        title: "Isildur Claims the One Ring",
        locationLine: "Sammath Naur, Mount Doom · S.A. 3441",
        illustrationKind: "quest",
        illustrationId: "isildur-sammath-naur",
        paragraphs: [
          "Seizing the broken hilt-shard of his father's sword Narsil, Isildur cut the Ruling Ring from Sauron's hand, banishing the Dark Lord's spirit into the east and ending the Second Age of Middle-earth.",
          "Beside the glowing chasm of Sammath Naur, Elrond and Círdan urged Isildur to cast the Ring into the fire forever—yet enchanted by its gleaming beauty, he claimed it as weregild for his father and brother, setting in motion the long shadow of the Third Age.",
        ],
        quote:
          "So ended the Second Age in victory and sorrow alike—for the Ring survived, awaiting its reckoning three thousand years ahead.",
        echoLinks: [
          {
            label: "High King Isildur",
            selection: { kind: "character", id: "isildur" },
          },
          {
            label: "Gladden Fields",
            selection: { kind: "location", id: "gladden-fields" },
          },
          { label: "Trace Royal Lineage", openCodexTab: "lineage" },
        ],
      },
    ],
  },
];

export const STORYBOOK_VOLUME_BY_ID = new Map<
  StorybookVolumeId,
  StorybookVolume
>(STORYBOOK_VOLUMES.map((volume) => [volume.id, volume]));
