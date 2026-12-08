import type {
  Battle,
  Character,
  Faction,
  JourneyRoute,
  Location,
  Selection,
} from "./types.ts";

export const FACTION_META: Record<Faction, { label: string; color: string }> = {
  shire: { label: "The Shire", color: "#587236" },
  elves: { label: "Eldar", color: "#2d6a6b" },
  dwarves: { label: "Durin's Folk", color: "#8a5a2b" },
  rohan: { label: "Rohan", color: "#4d6b38" },
  gondor: { label: "Gondor", color: "#3b5670" },
  "free-peoples": { label: "Free Peoples", color: "#8b6914" },
  shadow: { label: "The Shadow", color: "#8a231c" },
};

export const LOCATIONS: Location[] = [
  {
    id: "grey-havens",
    name: "Grey Havens",
    sindarinName: "Mithlond",
    region: "Lindon",
    faction: "elves",
    kind: "haven",
    coords: { x: 278, y: 342 },
    ruler: "Círdan the Shipwright",
    founded: "S.A. 1",
    summary:
      "Ancient Elven port at the head of the Gulf of Lune, where white ships sail along the Straight Road out of the circles of the world.",
    secondAgeOrigin:
      "Founded by High King Gil-galad and Círdan at the dawn of the Second Age as the last western realm of the High Elves in Eriador. From Mithlond's quays, Gil-galad marched east in S.A. 3430 beside Elendil to form the Last Alliance against Sauron.",
    thirdAgeSignificance:
      "Círdan sheltered the Ring of Fire, Narya, before entrusting it to Gandalf. At the close of the Third Age, Elrond, Galadriel, Gandalf, Bilbo, and Frodo departed from these quays.",
    aftermath:
      "On September 29, T.A. 3021, the Three Rings' keepers and Ring-bearers sailed west from Mithlond, closing the Third Age. Decades later, Samwise followed across Belegaer; and after King Elessar's peaceful passing in F.A. 120, Legolas and Gimli took ship together into the West.",
    quote: "White shores, and beyond, a far green country under a swift sunrise.",
    highlights: ["Tower Hills palantír", "Quays of Círdan", "Departure of the Ring-bearers"],
  },
  {
    id: "hobbiton",
    name: "Hobbiton",
    sindarinName: "The Shire",
    region: "Westfarthing, The Shire",
    faction: "shire",
    kind: "settlement",
    coords: { x: 432, y: 344 },
    ruler: "Thain & Mayor of Michel Delving",
    founded: "T.A. 1601",
    summary:
      "Pastoral village of grassy hills, stone bridges, and comfortable smials clustered below the Oak-crowned Hill and Bag End.",
    thirdAgeSignificance:
      "Home of both Bilbo and Frodo Baggins, and Samwise Gamgee. The Quest of Erebor and the Quest of Mount Doom alike began at the green round door of Bag End.",
    aftermath:
      "Returning in autumn T.A. 3019, Frodo, Sam, Merry, and Pippin roused the Shire-folk to break Saruman's ruffians at the Battle of Bywater. Samwise planted Galadriel's silver nut on the Party Field, ushering in the wondrous Year of Plenty (1420), while King Elessar proclaimed the Shire a Free Land under his protection and forbade Men to cross its borders.",
    quote: "In a hole in the ground there lived a hobbit.",
    highlights: ["Bag End", "The Party Tree", "The Green Dragon Inn"],
  },
  {
    id: "bree",
    name: "Bree",
    region: "Bree-land",
    faction: "free-peoples",
    kind: "settlement",
    coords: { x: 518, y: 342 },
    ruler: "Self-governed township",
    founded: "Early Third Age",
    summary:
      "Stockaded town nestled against Bree-hill where Men and Hobbits lived side by side at the crossroads of the Great East Road and the Greenway.",
    thirdAgeSignificance:
      "Inside The Prancing Pony, Frodo accidentally drew the Ring onto his finger, and Aragorn—known here as Strider—stepped out of the shadows to guide the Hobbits toward Rivendell.",
    aftermath:
      "When peace returned to Eriador, Barliman Butterbur marveled to learn that Strider had become High King of Gondor and Arnor. Under King Elessar's rule, the Great East Road and Greenway were repaired and traveled safely once more between the Shire and rebuilt Annúminas.",
    quote: "All that is gold does not glitter, not all those who wander are lost.",
    highlights: ["The Prancing Pony", "East-West Crossroads", "Meeting of Strider"],
  },
  {
    id: "weathertop",
    name: "Weathertop",
    sindarinName: "Amon Sûl",
    region: "Weather Hills, Arnor",
    faction: "gondor",
    kind: "ruin",
    coords: { x: 592, y: 332 },
    ruler: "Formerly High Kingdom of Arnor",
    founded: "S.A. 3320",
    summary:
      "Windswept ring of shattered white masonry crowning the southernmost peak of the Weather Hills.",
    secondAgeOrigin:
      "Raised by Elendil after the Downfall of Númenor (S.A. 3320) as Arnor's chief watchtower and northern seat of a palantír. Here Elendil watched westward and awaited Gil-galad before the Last Alliance marched east.",
    thirdAgeSignificance:
      "Once held the chief northern palantír before falling to Angmar. In October TA 3018, five Nazgûl ambushed Aragorn and the Hobbits here, wounding Frodo with a Morgul-blade.",
    quote: "Out of the shadows stepped five tall figures, black-cloaked and merciless.",
    highlights: ["Broken Watchtower", "Gandalf's Rune-stone", "Morgul-blade Ambush"],
  },
  {
    id: "rivendell",
    name: "Rivendell",
    sindarinName: "Imladris",
    region: "Eastern Eriador",
    faction: "elves",
    kind: "haven",
    coords: { x: 725, y: 332 },
    ruler: "Lord Elrond Half-elven",
    founded: "S.A. 1697",
    summary:
      "The Last Homely House East of the Sea, hidden inside a steep pine-and-waterfall gorge beside the Bruinen river.",
    secondAgeOrigin:
      "Established by Elrond in S.A. 1697 as a refuge for the survivors of Eregion when Sauron overran Eriador after forging the One Ring. Two millennia later, the hosts of Gil-galad and Elendil halted here for three years to forge weapons before crossing the Misty Mountains in the War of the Last Alliance.",
    thirdAgeSignificance:
      "Healed Frodo from his Morgul wound, reforged Narsil into Andúril, and hosted the Council of Elrond where the Nine Walkers of the Fellowship were chosen.",
    aftermath:
      "After Sauron's defeat, Arwen rode south from Imladris to wed King Elessar at Minas Tirith. Following Elrond's departure over Sea in T.A. 3021, his sons Elladan and Elrohir remained awhile in Rivendell alongside Celeborn.",
    quote: "Here is the heart of Elvendom on earth, and a refuge from the darkening world.",
    highlights: ["Hall of Fire", "Council of Elrond", "Reforging of Andúril"],
  },
  {
    id: "moria",
    name: "Khazad-dûm (Moria)",
    sindarinName: "Hadhodrond",
    region: "Misty Mountains",
    faction: "dwarves",
    kind: "ruin",
    coords: { x: 774, y: 424 },
    ruler: "Formerly Durin's Folk; later Durin's Bane",
    founded: "First Age",
    summary:
      "Colossal subterranean realm of pillared halls, mithril shafts, and abyssal bridges carved deep beneath Caradhras, Celebdil, and Fanuidhol.",
    secondAgeOrigin:
      "During Khazad-dûm's golden Second Age, Durin's Folk forged deep friendship with the Elven-smiths of Eregion, carving the West-gate with ithildin script. When Sauron assaulted Eregion, Durin's warriors sallied to cover Elrond's retreat, and Dwarves of Moria later fought alongside the Last Alliance.",
    thirdAgeSignificance:
      "Abandoned after awakening a Balrog in TA 1980. Balin's colony perished here in TA 2994. During the Fellowship's desperate crossing, Gandalf fell fighting Durin's Bane on the Bridge of Khazad-dûm.",
    aftermath:
      "With Durin's Bane slain and Sauron defeated, the shadow beneath the mountains lifted at last. Later in the Fourth Age, Durin VII the Last led Durin's Folk back to reclaim and restore Khazad-dûm's ancient halls in peace.",
    quote: "You cannot pass! I am a servant of the Secret Fire, wielder of the flame of Anor.",
    highlights: ["Doors of Durin", "Chamber of Mazarbul", "Bridge of Khazad-dûm"],
  },
  {
    id: "lothlorien",
    name: "Lothlórien",
    sindarinName: "Laurelindórenan",
    region: "Vales of Anduin",
    faction: "elves",
    kind: "haven",
    coords: { x: 842, y: 446 },
    ruler: "Lady Galadriel & Lord Celeborn",
    founded: "Second Age",
    summary:
      "Golden woodland of towering mallorn trees untouched by decay, centered upon the terraced city of Caras Galadhon.",
    secondAgeOrigin:
      "Ruled in the Second Age by King Amdír, whose Sylvan Elves crossed the Anduin to join the Last Alliance at Dagorlad, where Amdír fell in battle before Galadriel and Celeborn later became guardians of the wood.",
    thirdAgeSignificance:
      "Protected by Nenya, Ring of Adamant. Grieving Gandalf's fall, the Fellowship rested here, looked into Galadriel's Mirror, and received Elven cloaks, lembas, and phial-light.",
    aftermath:
      "With Nenya's power faded after the Ring's destruction, the timeless spring of Caras Galadhon slowly waned. Galadriel sailed West in T.A. 3021, and Celeborn later dwelt in East Lórien and Rivendell before taking ship, leaving the Golden Wood silent.",
    quote: "Even the smallest person can change the course of the future.",
    highlights: ["Caras Galadhon", "Mirror of Galadriel", "Gift of the Phial"],
  },
  {
    id: "erebor",
    name: "Erebor (Lonely Mountain)",
    region: "Northern Rhovanion",
    faction: "dwarves",
    kind: "fortress",
    coords: { x: 1185, y: 215 },
    ruler: "King Dáin II Ironfoot (later Thorin III)",
    founded: "T.A. 1999",
    summary:
      "Solitary snow-crowned peak rising above the plains of Dale, hollowed into the greatest Dwarven Kingdom under the Mountain.",
    thirdAgeSignificance:
      "Reclaimed from Smaug by Thorin Oakenshield and Bilbo Baggins in TA 2941. During the War of the Ring, King Dáin and King Brand held the northern front against Easterling armies.",
    aftermath:
      "Following the victory at Dale, King Thorin III Stonehelm and King Bard II lived in enduring peace and alliance with King Elessar. From Erebor, Gimli led Dwarves south to Aglarond and forged Minas Tirith's new gates of mithril and steel.",
    quote: "Far over the misty mountains cold, to dungeons deep and caverns old.",
    highlights: ["Front Gate", "Throne of Thrór", "Arkenstone Vaults"],
  },
  {
    id: "laketown",
    name: "Lake-town",
    sindarinName: "Esgaroth",
    region: "Long Lake, Rhovanion",
    faction: "free-peoples",
    kind: "settlement",
    coords: { x: 1192, y: 252 },
    ruler: "Master of Lake-town (later Bard I)",
    founded: "Third Age",
    summary:
      "Timber-built trading town raised on great wooden pilings over the cold waters of Long Lake beneath the shadow of Erebor.",
    thirdAgeSignificance:
      "Destroyed in fire when Smaug attacked after Thorin's company awoke him, only for Bard the Bowman to slay the dragon with the Black Arrow.",
    aftermath:
      "After the War of the Ring ended, Esgaroth and Dale flourished anew in the long Fourth Age peace, trading freely with Erebor, Eryn Lasgalen, and King Elessar's Reunited Kingdom.",
    quote: "Arrow! Black arrow! I have saved you to the last.",
    highlights: ["Great Timber Bridge", "Fall of Smaug", "Trade of the Celduin"],
  },
  {
    id: "dol-guldur",
    name: "Dol Guldur",
    region: "Southern Mirkwood",
    faction: "shadow",
    kind: "fortress",
    coords: { x: 985, y: 458 },
    ruler: "Sauron (as the Necromancer); later Khamûl",
    founded: "c. T.A. 1050",
    summary:
      "Dread fortress atop the barren Hill of Sorcery, shrouding southern Greenwood the Great in web and shadow.",
    thirdAgeSignificance:
      "Sauron's secret seat before returning openly to Mordor. Driven out by the White Council in TA 2941, its garrison later assaulted Lórien until Galadriel threw down its walls.",
    aftermath:
      "After Barad-dûr fell, Celeborn and Galadriel purged the Hill of Sorcery, cleansing Mirkwood of shadow. Renamed Eryn Lasgalen—the Wood of Greenleaves—the forest was shared in peace by Thranduil, Celeborn, and the Beornings.",
    quote: "A shadow grew in the heart of Greenwood, and its name became Mirkwood.",
    highlights: ["Pits of the Necromancer", "White Council Assault", "Razing by Galadriel"],
  },
  {
    id: "fangorn",
    name: "Fangorn Forest",
    sindarinName: "Tauron-galen",
    region: "Southeastern Misty Mountains",
    faction: "free-peoples",
    kind: "landmark",
    coords: { x: 822, y: 572 },
    ruler: "Treebeard (Fangorn)",
    founded: "Before the First Age",
    summary:
      "Primordial tangle of ancient boughs and shadowed dells, last home of the Ents—the shepherds of the trees.",
    thirdAgeSignificance:
      "Merry and Pippin escaped Orc captors into Fangorn and roused the Entmoot to march on Isengard, while the Three Hunters encountered Gandalf the White reborn.",
    aftermath:
      "In the peace that followed Sauron's fall, King Elessar confirmed the Ents' freedom over Fangorn and gave Treebeard wardenship of Nan Curunír, honoring the ancient forest's borders forever.",
    quote: "There is no curse in Elvish, Entish, or the tongues of Men for this treachery.",
    highlights: ["Wellinghall", "Entmoot at Derndingle", "Return of Gandalf the White"],
  },
  {
    id: "isengard",
    name: "Isengard",
    sindarinName: "Angrenost",
    region: "Nan Curunír",
    faction: "shadow",
    kind: "fortress",
    coords: { x: 742, y: 582 },
    ruler: "Saruman the White",
    founded: "Second Age",
    summary:
      "Mile-wide ringwall enclosing the unbreakable obsidian spire of Orthanc at the southern feet of the Misty Mountains.",
    secondAgeOrigin:
      "Built in the closing years of the Second Age by Númenórean exiles of Gondor to guard the Gap of Rohan, housing one of the seven Seeing-stones brought across the Sea from Westernesse.",
    thirdAgeSignificance:
      "Turned into a blackened forge of Uruk-hai legions by Saruman's treason, until the Ents broke the dams of the Isen and drowned its pits.",
    aftermath:
      "Cleared of Saruman's blackened rubble, the ring of Isengard became the Treegarth of Orthanc—a blossoming orchard tended by Treebeard—while King Elessar locked Orthanc's spire as a silent watch-tower of the Reunited Kingdom.",
    quote: "A wizard should know better! My business is with Isengard tonight.",
    highlights: ["Tower of Orthanc", "Caverns of Uruk-hai", "Flooding by the Ents"],
  },
  {
    id: "argonath",
    name: "The Argonath",
    sindarinName: "Gates of the Kings",
    region: "Nen Hithoel, River Anduin",
    faction: "gondor",
    kind: "landmark",
    coords: { x: 943, y: 594 },
    ruler: "Ancient Ward of Gondor",
    founded: "T.A. 1340",
    summary:
      "Twin colossal stone statues of Isildur and Anárion carved into the sheer cliffs framing the northern narrows of Nen Hithoel.",
    secondAgeOrigin:
      "Raised in memory of High King Elendil's sons who forged Gondor out of fallen Númenor and stood together against Mordor in the Last Alliance.",
    thirdAgeSignificance:
      "Hewn by order of King Rómendacil II to mark Gondor's northern frontier; the Fellowship passed beneath their uplifted stone palms in February T.A. 3019 on their way to Parth Galen.",
    aftermath:
      "Under High King Elessar Telcontar, the Pillars of the Kings once again guarded the central river highway of the Reunited Kingdom in peace.",
    quote: "Long have I desired to look upon the likenesses of Isildur and Anárion, my sires of old.",
    highlights: ["Pillars of the Kings", "Narrows of Nen Hithoel", "Northern Frontier of Gondor"],
  },
  {
    id: "amon-hen",
    name: "Amon Hen",
    sindarinName: "Hill of Sight",
    region: "Parth Galen, Emyn Muil",
    faction: "gondor",
    kind: "landmark",
    coords: { x: 955, y: 622 },
    ruler: "Border Watch of Gondor",
    founded: "Second Age",
    summary:
      "High stone Seat of Seeing overlooking Nen Hithoel above the roaring Falls of Rauros.",
    secondAgeOrigin:
      "Erected as a border watch of the early Realms in Exile along the Anduin approaches, where Gondor watched the eastern plains toward Dagorlad.",
    thirdAgeSignificance:
      "Site of the Breaking of the Fellowship: Boromir fell defending Merry and Pippin from Saruman's Uruk-hai, while Frodo and Sam slipped eastward across the lake.",
    quote: "I would have followed you, my brother... my captain... my king.",
    highlights: ["Seat of Seeing", "Parth Galen", "Falls of Rauros"],
  },
  {
    id: "helms-deep",
    name: "Helm's Deep (Hornburg)",
    sindarinName: "Súthburg",
    region: "Westfold, Rohan",
    faction: "rohan",
    kind: "fortress",
    coords: { x: 782, y: 655 },
    ruler: "King Théoden of Rohan",
    founded: "Second Age",
    summary:
      "Gorge fortress anchored by the towering Hornburg, the Deeping Wall, and the Glittering Caves of Aglarond.",
    secondAgeOrigin:
      "Carved by Númenórean stonemasons of Gondor under the White Mountains as Aglarond, guarding the western marches centuries before Eorl the Young was granted Calenardhon.",
    thirdAgeSignificance:
      "Withstood the night-long siege of Saruman's ten-thousand-strong Uruk-hai host until Gandalf and Éomer charged down the east ridge with the dawn.",
    aftermath:
      "After the war, Gimli became Lord of the Glittering Caves of Aglarond, bringing Dwarves from Erebor to guard its crystal caverns and work fine stone and steel for Rohan and Gondor in peacetime.",
    quote: "Look to my coming on the first light of the fifth day. At dawn, look to the east.",
    highlights: ["The Deeping Wall", "Horn of Helm Hammerhand", "Glittering Caves"],
  },
  {
    id: "edoras",
    name: "Edoras",
    region: "King's Lands, Rohan",
    faction: "rohan",
    kind: "capital",
    coords: { x: 856, y: 678 },
    ruler: "King Théoden (later Éomer)",
    founded: "T.A. 2569",
    summary:
      "Hill-fort capital of the Riddermark encircled by turf walls and crowned by the golden thatched hall of Meduseld.",
    thirdAgeSignificance:
      "Freed from Saruman's creeping poison by Gandalf; from here the Rohirrim mustered to Helm's Deep and rode south when the Beacons of Gondor flared.",
    aftermath:
      "In August T.A. 3019, King Elessar escorted King Théoden's funeral train back to Edoras's green barrows. Beside Meduseld, King Éomer and Elessar renewed the Oath of Eorl, securing generations of peace between Rohan and Gondor.",
    quote: "Where now the horse and the rider? Where is the horn that was blowing?",
    highlights: ["Meduseld, Golden Hall", "Barrows of the Kings", "Muster of Rohan"],
  },
  {
    id: "minas-tirith",
    name: "Minas Tirith",
    sindarinName: "Minas Anor",
    region: "Anórien, Gondor",
    faction: "gondor",
    kind: "capital",
    coords: { x: 1018, y: 748 },
    ruler: "Steward Denethor II; King Elessar",
    founded: "S.A. 3320",
    summary:
      "Seven-tiered White City carved into Mount Mindolluin, pierced by a great prow of stone rising to the Citadel and the White Tree.",
    secondAgeOrigin:
      "Built in S.A. 3320 as Minas Anor, the Tower of the Sun, by Anárion son of Elendil when Gondor was founded; here Isildur planted a sapling of the White Tree before marching against Mordor.",
    thirdAgeSignificance:
      "Survived the Witch-king's siege and witnessed the Battle of the Pelennor Fields before Aragorn was crowned King Elessar beneath the newly bloomed White Tree.",
    aftermath:
      "At Midsummer T.A. 3019, King Elessar wedded Arwen Undómiel in the White City, beginning a 120-year reign of peace. Gimli's Dwarves forged new gates of mithril and steel, Legolas's Elves filled the streets with gardens, and Elessar passed the winged crown peacefully to his son Eldarion in F.A. 120.",
    quote: "The White City stood seven-walled against the tide of night.",
    highlights: ["Court of the Fountain", "Tower of Ecthelion", "Great Gate"],
  },
  {
    id: "osgiliath",
    name: "Osgiliath",
    region: "Ithilien Border, Gondor",
    faction: "gondor",
    kind: "ruin",
    coords: { x: 1048, y: 746 },
    ruler: "Contested Garrison of Gondor",
    founded: "S.A. 3320",
    summary:
      "Shattered former capital of Gondor straddling the River Anduin along shattered marble domes and broken stone bridges.",
    secondAgeOrigin:
      "Founded jointly by Isildur and Anárion in S.A. 3320 as Gondor's great twin-ruled capital; within its Dome of Stars rested the master palantír of the South-kingdom.",
    thirdAgeSignificance:
      "Faramir's rangers held the western shore heroically until overwhelmed by Sauron's river assault, opening the siege road toward Minas Tirith.",
    aftermath:
      "In the peaceful Fourth Age, King Elessar and Prince Faramir rebuilt Osgiliath's marble domes and great river-bridge across the Anduin, uniting Minas Tirith with the restored gardens of Ithilien.",
    quote: "Not if I found it on the highway would I take it.",
    highlights: ["Dome of Stars", "Broken Great Bridge", "Faramir's Defense"],
  },
  {
    id: "minas-morgul",
    name: "Minas Morgul",
    sindarinName: "Minas Ithil",
    region: "Morgul Vale, Ephel Dúath",
    faction: "shadow",
    kind: "fortress",
    coords: { x: 1094, y: 752 },
    ruler: "The Witch-king of Angmar",
    founded: "S.A. 3320 (fell T.A. 2002)",
    summary:
      "Once the moon-white Tower of the Rising Moon, twisted into a pale corpse-lit citadel guarding the high pass of Cirith Ungol.",
    secondAgeOrigin:
      "Built by Isildur in S.A. 3320 as Minas Ithil, the Tower of the Moon, overlooking the Shadow Mountains until Sauron burned his White Tree in S.A. 3429, sparking the War of the Last Alliance.",
    thirdAgeSignificance:
      "As Frodo, Sam, and Gollum climbed the Secret Stair above the vale, a terrible green beam pierced the sky and the Witch-king rode forth to war.",
    aftermath:
      "After Sauron's fall, King Elessar commanded that Minas Morgul be utterly dismantled and its valley cleansed so no dread lingered. Faramir and Éowyn ruled peaceful Ithilien from Emyn Arnen while Legolas's Elves restored the woods.",
    quote: "A pale light shone from it, not the light of the moon, but a dead corpselight.",
    highlights: ["Morgul Bridge", "The Secret Stair", "March of the Witch-king"],
  },
  {
    id: "black-gate",
    name: "The Black Gate (Morannon)",
    sindarinName: "Morannon",
    region: "Udûn, Mordor",
    faction: "shadow",
    kind: "fortress",
    coords: { x: 1098, y: 664 },
    ruler: "Mouth of Sauron & Towers of the Teeth",
    founded: "Built by Gondor; seized by Mordor",
    summary:
      "Colossal iron barrier spanning the rocky cleft of Cirith Gorgor between the Towers of the Teeth, Narchost and Carchost.",
    secondAgeOrigin:
      "Before the cleft lay the Battle Plain of Dagorlad, where in S.A. 3434 the Last Alliance—High Elves of Lindon and Imladris, Silvan Elves of Lórinand and Greenwood, Dúnedain of Arnor and Gondor, and Durin's Folk of Khazad-dûm—shattered Sauron's host of Orcs, Trolls, Haradrim, and Easterlings to force the passes of Udûn.",
    thirdAgeSignificance:
      "Barred Frodo's northern entry into Mordor. Days later, Aragorn led the Host of the West here in a desperate feint to draw Sauron's Eye away from Mount Doom.",
    aftermath:
      "When the One Ring perished, the Morannon and the Towers of the Teeth fell in ruin. King Elessar pardoned the Easterlings and Haradrim who surrendered, made peace with their nations, and granted Mordor's freed thralls the lands around Lake Núrnen.",
    quote: "For Frodo.",
    highlights: ["Towers of the Teeth", "Parley with the Mouth of Sauron", "Last Stand of the West"],
  },
  {
    id: "mount-doom",
    name: "Mount Doom",
    sindarinName: "Orodruin / Amon Amarth",
    region: "Plateau of Gorgoroth, Mordor",
    faction: "shadow",
    kind: "landmark",
    coords: { x: 1185, y: 736 },
    ruler: "Ungoverned Forge of Sauron",
    founded: "First Age",
    summary:
      "Volcanic cone brooding over ash-choked Gorgoroth, housing the Sammath Naur—the Cracks of Doom where the One Ring was forged.",
    secondAgeOrigin:
      "Around S.A. 1600, Sauron forged the One Ring in secret within Sammath Naur. At the climax of the Last Alliance in S.A. 3441, Gil-galad and Elendil overthrew Sauron on its slopes and Isildur cut the Ring from his hand, refusing to cast it into the fire.",
    thirdAgeSignificance:
      "Destination of the entire Quest of the Ring. Here Frodo claimed the Ring and Gollum plunged into the fire, unmaking Sauron's power forever.",
    quote: "I am glad you are here with me. Here at the end of all things, Sam.",
    highlights: ["Sammath Naur", "Road of Sauron", "Unmaking of the One Ring"],
  },
  {
    id: "barad-dur",
    name: "Barad-dûr",
    sindarinName: "Lugbúrz",
    region: "Gorgoroth, Mordor",
    faction: "shadow",
    kind: "fortress",
    coords: { x: 1236, y: 722 },
    ruler: "Sauron the Dark Lord",
    founded: "S.A. 1000 (rebuilt T.A. 2951)",
    summary:
      "Immeasurable fortress of iron and black stone anchored on foundations woven with the power of the One Ring.",
    secondAgeOrigin:
      "Raised by Sauron with the One Ring between S.A. 1000 and 1600, and besieged for seven years by the Last Alliance (S.A. 3434–3441) until leveled to its indestructible Ring-wrought foundations.",
    thirdAgeSignificance:
      "Seat of the Lidless Eye surveying all Middle-earth. When the One Ring perished in Orodruin on March 25, TA 3019, the Dark Tower collapsed into ruin.",
    aftermath:
      "Shattered to its foundations, the Dark Tower was never rebuilt. While ash-choked Gorgoroth lay silent, King Elessar released Sauron's captives in southern Mordor and gave them the fertile fields of Núrn in peace.",
    quote: "One Ring to rule them all, One Ring to find them.",
    highlights: ["Window of the Eye", "Causeway over the Chasm", "Collapse of T.A. 3019"],
  },
];

export const CHARACTERS: Character[] = [
  {
    id: "frodo",
    name: "Frodo Baggins",
    title: "Ring-bearer & Elf-friend",
    race: "Hobbit",
    faction: "shire",
    homeLocationId: "hobbiton",
    eraActive: "T.A. 2968 – 3021",
    summary:
      "Heir of Bag End who inherited Bilbo's magic ring and volunteered at the Council of Elrond to carry the burden to Mount Doom.",
    thirdAgeRole:
      "Bore the One Ring across the length of Middle-earth despite the Morgul wound, Shelob's sting, and the crushing malice of Sauron's Eye.",
    aftermath:
      "After helping liberate the Shire without drawing a blade, Frodo served briefly as Deputy Mayor and completed his chronicle in the Red Book. Still weary from his Morgul and Shelob wounds, he bequeathed Bag End to Sam and sailed from the Grey Havens on September 29, T.A. 3021 to find healing in the West.",
    quote: "I will take the Ring, though I do not know the way.",
    locationIds: ["hobbiton", "bree", "weathertop", "rivendell", "moria", "lothlorien", "argonath", "amon-hen", "black-gate", "minas-morgul", "mount-doom", "grey-havens"],
    battleIds: ["skirmish-weathertop", "battle-khazad-dum", "breaking-fellowship"],
    routeId: "route-frodo-sam",
  },
  {
    id: "samwise",
    name: "Samwise Gamgee",
    title: "The Brave · Mayor of the Shire",
    race: "Hobbit",
    faction: "shire",
    homeLocationId: "hobbiton",
    eraActive: "T.A. 2980 – F.A. 61",
    summary:
      "Gardener of Bag End whose steadfast loyalty, hope, and courage carried Frodo up the slopes of Mount Doom when strength failed.",
    thirdAgeRole:
      "Defeated Shelob at Cirith Ungol, rescued Frodo from the tower, and restored the Shire after the War of the Ring using Galadriel's gift.",
    aftermath:
      "Sowing Galadriel's enchanted soil and silver mallorn nut across the scarred Shire, Samwise brought forth the wondrous Year of Plenty (1420), wedded Rosie Cotton, raised thirteen children at Bag End, and served seven terms as Mayor. Late in life, after Rosie's passing, he left the Red Book to his daughter Elanor and sailed West as the last Ring-bearer.",
    quote: "I can't carry it for you, but I can carry you!",
    locationIds: ["hobbiton", "bree", "weathertop", "rivendell", "moria", "lothlorien", "amon-hen", "minas-morgul", "mount-doom", "grey-havens"],
    battleIds: ["skirmish-weathertop", "battle-khazad-dum", "breaking-fellowship"],
    routeId: "route-frodo-sam",
  },
  {
    id: "aragorn",
    name: "Aragorn II Elessar",
    title: "Heir of Isildur · High King of Gondor & Arnor",
    race: "Man (Dúnedain)",
    faction: "gondor",
    homeLocationId: "rivendell",
    eraActive: "T.A. 2931 – F.A. 120",
    summary:
      "Sixteenth Chieftain of the Dúnedain who walked the wilds as Strider before claiming Andúril and uniting the Free Peoples.",
    secondAgeOrigin:
      "Thirty-ninth heir in unbroken line from Elendil and Isildur—who led the Dúnedain out of fallen Númenor and cast down Sauron in the War of the Last Alliance—Aragorn inherited both Narsil's shards and the unfinished oath of the Second Age.",
    thirdAgeRole:
      "Guided the Hobbits to Rivendell, led the Fellowship after Moria, rallied Rohan at Helm's Deep, summoned the Dead, and challenged Sauron at the Black Gate.",
    aftermath:
      "Crowned King Elessar Telcontar on May 1, T.A. 3019 beneath a newly found White Tree, he wedded Arwen Undómiel at Midsummer and ruled the Reunited Kingdom of Gondor and Arnor in peace for 120 years. He pardoned defeated foes, forged treaties with Harad and Rhûn, freed Mordor's thralls to Lake Núrnen, rebuilt Annúminas and Osgiliath, and protected the Shire's freedom—before willingly laying down his life in F.A. 120 to pass the winged crown to his son Eldarion.",
    quote: "A day may come when the courage of men fails... but it is not this day.",
    locationIds: ["bree", "weathertop", "rivendell", "moria", "lothlorien", "argonath", "amon-hen", "helms-deep", "edoras", "minas-tirith", "black-gate"],
    battleIds: ["skirmish-weathertop", "battle-khazad-dum", "breaking-fellowship", "battle-helms-deep", "battle-pelennor", "battle-morannon"],
    routeId: "route-three-hunters",
  },
  {
    id: "gandalf",
    name: "Gandalf",
    title: "Mithrandir · The Grey & The White",
    race: "Maia (Istari)",
    faction: "free-peoples",
    homeLocationId: "grey-havens",
    eraActive: "T.A. c. 1000 – 3021",
    summary:
      "Wizard sent to kindle hope among the Free Peoples, bearing Narya, the Ring of Fire.",
    thirdAgeRole:
      "Discovered the truth of the One Ring, fell defeating the Balrog of Moria, returned as Gandalf the White to free Théoden, and orchestrated the defense of Minas Tirith.",
    aftermath:
      "Having set the winged crown upon Aragorn's brow and guided him to the White Tree sapling high on Mount Mindolluin, Gandalf lingered to counsel the new peace before departing openly with Narya from the Grey Havens in T.A. 3021, his errand in Middle-earth complete.",
    quote: "All we have to decide is what to do with the time that is given us.",
    locationIds: ["grey-havens", "hobbiton", "isengard", "rivendell", "moria", "fangorn", "edoras", "helms-deep", "minas-tirith", "black-gate", "erebor"],
    battleIds: ["battle-five-armies", "battle-khazad-dum", "battle-helms-deep", "battle-pelennor", "battle-morannon"],
    routeId: "route-gandalf",
  },
  {
    id: "legolas",
    name: "Legolas Greenleaf",
    title: "Prince of the Woodland Realm",
    race: "Elf (Sindar)",
    faction: "elves",
    homeLocationId: "lothlorien",
    eraActive: "Third Age – F.A. 120",
    summary:
      "Keen-eyed archer and son of King Thranduil of northern Mirkwood, representing the Elves in the Fellowship.",
    thirdAgeRole:
      "Forged an enduring friendship with Gimli the Dwarf, fought across Helm's Deep, the Pelennor Fields, and the Black Gate.",
    aftermath:
      "With King Elessar's blessing, Legolas led Woodland Elves south to turn war-scarred Ithilien into the fairest garden of the West, and explored Fangorn and Aglarond beside Gimli. When Aragorn passed in F.A. 120, Legolas built a grey ship in Ithilien and sailed over Sea with Gimli beside him.",
    quote: "They're taking the hobbits to Isengard!",
    locationIds: ["rivendell", "moria", "lothlorien", "amon-hen", "fangorn", "edoras", "helms-deep", "minas-tirith", "black-gate"],
    battleIds: ["battle-khazad-dum", "breaking-fellowship", "battle-helms-deep", "battle-pelennor", "battle-morannon"],
    routeId: "route-three-hunters",
  },
  {
    id: "gimli",
    name: "Gimli",
    title: "Son of Glóin · Lord of the Glittering Caves",
    race: "Dwarf",
    faction: "dwarves",
    homeLocationId: "erebor",
    eraActive: "T.A. 2879 – F.A. 120",
    summary:
      "Stalwart warrior of Durin's Folk who represented the Dwarves in the Fellowship and broke the ancient estrangement with the Elves.",
    thirdAgeRole:
      "Mourned Balin's fallen realm in Moria, fought back-to-back with Legolas at the Hornburg, and stood beside Aragorn at the Black Gate.",
    aftermath:
      "Named Lord of the Glittering Caves, Gimli brought Dwarves from Erebor to adorn Aglarond and forge new gates of mithril and steel for Minas Tirith. In F.A. 120, out of lifelong friendship with Legolas and reverence for Galadriel, he sailed across the Sea—the only Dwarf ever granted passage to the West.",
    quote: "Certainty of death. Small chance of success. What are we waiting for?",
    locationIds: ["erebor", "rivendell", "moria", "lothlorien", "helms-deep", "edoras", "minas-tirith", "black-gate"],
    battleIds: ["battle-khazad-dum", "breaking-fellowship", "battle-helms-deep", "battle-pelennor", "battle-morannon"],
    routeId: "route-three-hunters",
  },
  {
    id: "boromir",
    name: "Boromir",
    title: "Captain-General of Gondor",
    race: "Man (Gondorian)",
    faction: "gondor",
    homeLocationId: "minas-tirith",
    eraActive: "T.A. 2978 – 3019",
    summary:
      "Valiant firstborn son of Steward Denethor II, driven by fierce love for a beleaguered Gondor.",
    thirdAgeRole:
      "Defended Osgiliath before journeying to Rivendell. Though momentarily ensnared by the Ring at Amon Hen, he redeemed himself dying in defense of Merry and Pippin.",
    quote: "One does not simply walk into Mordor.",
    locationIds: ["minas-tirith", "osgiliath", "rivendell", "moria", "lothlorien", "argonath", "amon-hen"],
    battleIds: ["battle-khazad-dum", "breaking-fellowship"],
  },
  {
    id: "merry",
    name: "Meriadoc Brandybuck",
    title: "Holdwine of the Mark · Master of Buckland",
    race: "Hobbit",
    faction: "rohan",
    homeLocationId: "hobbiton",
    eraActive: "T.A. 2982 – F.A. 63",
    summary:
      "Resourceful Shire Hobbit who helped organize Frodo's flight and became an Esquire of King Théoden.",
    thirdAgeRole:
      "Helped rouse the Ents of Fangorn, rode secretly with Éowyn to the Pelennor Fields, and struck the Witch-king from behind with a Barrow-blade.",
    aftermath:
      "Sounding the Horn of the Mark to rally the Shire at Bywater, Merry became Master of Buckland and authored scholarly works on Hobbit-lore and pipe-weed. In old age, he and Pippin rode south to spend their final years in honor beside King Éomer and King Elessar, laid to rest in Rath Dínen.",
    quote: "You have chosen me, and I will ride with the Rohirrim.",
    locationIds: ["hobbiton", "bree", "rivendell", "amon-hen", "fangorn", "isengard", "edoras", "minas-tirith"],
    battleIds: ["battle-khazad-dum", "breaking-fellowship", "destruction-isengard", "battle-pelennor"],
    routeId: "route-merry-pippin",
  },
  {
    id: "pippin",
    name: "Peregrin Took",
    title: "Guard of the Citadel · Thain of the Shire",
    race: "Hobbit",
    faction: "gondor",
    homeLocationId: "hobbiton",
    eraActive: "T.A. 2990 – F.A. 63",
    summary:
      "Youngest member of the Fellowship, whose curiosity gave way to extraordinary bravery in Gondor's darkest hour.",
    thirdAgeRole:
      "Gazed into the Orthanc palantír, swore fealty to Denethor, lit the Beacons or aided Gandalf in warning Rohan, saved Faramir from the pyre, and fought at the Morannon.",
    aftermath:
      "Knighted by King Elessar as a Guard of the Citadel, Pippin fought at the Battle of Bywater, succeeded as Thain of the Shire, and served as a Counsellor of the North-kingdom. Late in life he rode south with Merry to Gondor, and both friends were laid beside the King in Rath Dínen.",
    quote: "Home is behind, the world ahead, and there are many paths to tread.",
    locationIds: ["hobbiton", "bree", "rivendell", "moria", "amon-hen", "fangorn", "isengard", "minas-tirith", "black-gate"],
    battleIds: ["battle-khazad-dum", "breaking-fellowship", "destruction-isengard", "battle-morannon"],
    routeId: "route-merry-pippin",
  },
  {
    id: "bilbo",
    name: "Bilbo Baggins",
    title: "Burglar of Erebor & Chronicler of the Red Book",
    race: "Hobbit",
    faction: "shire",
    homeLocationId: "hobbiton",
    eraActive: "T.A. 2890 – 3021",
    summary:
      "Respectable Baggins swept into adventure by Gandalf and Thorin Oakenshield, returning with Sting, mithril, and the One Ring.",
    thirdAgeRole:
      "Outwitted Gollum under the Misty Mountains, spoke with Smaug in Erebor, brokered peace before the Battle of Five Armies, and passed the Ring to Frodo.",
    aftermath:
      "Passing his Elvish lore and translations to Frodo in the Red Book of Westmarch, Bilbo lived quietly in Rivendell until riding to the Grey Havens on September 29, T.A. 3021, sailing west at the age of 131 beside Frodo, Gandalf, Elrond, and Galadriel.",
    quote: "It's a dangerous business, Frodo, going out your door.",
    locationIds: ["hobbiton", "rivendell", "laketown", "erebor", "grey-havens"],
    battleIds: ["battle-five-armies"],
    routeId: "route-bilbo",
  },
  {
    id: "elrond",
    name: "Elrond Half-elven",
    title: "Lord of Rivendell",
    race: "Elf (Peredhil)",
    faction: "elves",
    homeLocationId: "rivendell",
    eraActive: "First Age – T.A. 3021",
    summary:
      "Master of wisdom and healing who preserved the House of Isildur and bore Vilya, the mightiest of the Three Rings.",
    secondAgeOrigin:
      "Founded Imladris in S.A. 1697 and marched beside High King Gil-galad as his herald in the War of the Last Alliance, standing on the slopes of Orodruin where he urged Isildur in vain to destroy the One Ring.",
    thirdAgeRole:
      "Convened the Council of Elrond, sent the Grey Company to Aragorn, and forged Andúril for the King's return.",
    aftermath:
      "After Sauron's defeat, Elrond brought Arwen to Minas Tirith at Midsummer to wed King Elessar before parting from Middle-earth forever. Bearing Vilya, whose power had faded, he sailed from the Grey Havens in T.A. 3021 to reunite with Celebrían in the West.",
    quote: "This is the hour of the Shire-folk, when they arise from their quiet fields.",
    locationIds: ["rivendell", "grey-havens", "minas-tirith"],
    battleIds: ["battle-last-alliance"],
  },
  {
    id: "galadriel",
    name: "Galadriel",
    title: "Lady of Light · Queen of Lothlórien",
    race: "Elf (Noldor)",
    faction: "elves",
    homeLocationId: "lothlorien",
    eraActive: "Years of the Trees – T.A. 3021",
    summary:
      "Ancient Noldorin princess and bearer of Nenya who resisted the lure of the One Ring when Frodo freely offered it.",
    secondAgeOrigin:
      "Distrusted Sauron when he walked among the Elven-smiths of Eregion as Annatar, and safeguarded Nenya across the war that followed until Celebrimbor's Rings were hidden from the Dark Lord.",
    thirdAgeRole:
      "Gifted the Fellowship light and sustenance for the dark road ahead, and later threw down the walls of Dol Guldur.",
    aftermath:
      "Having broken Dol Guldur and cleansed Mirkwood with Celeborn, Galadriel saw her silver mallorn gift bloom in the peaceful Shire before boarding the white ship at Mithlond in T.A. 3021 to return to Valinor.",
    quote: "I pass the test. I will diminish, and go into the West, and remain Galadriel.",
    locationIds: ["lothlorien", "dol-guldur", "grey-havens"],
    battleIds: [],
  },
  {
    id: "theoden",
    name: "Théoden",
    title: "King of the Mark · Ednew",
    race: "Man (Rohirrim)",
    faction: "rohan",
    homeLocationId: "edoras",
    eraActive: "T.A. 2948 – 3019",
    summary:
      "Seventeenth King of Rohan, aged under Wormtongue's counsel before rising to lead the greatest cavalry charge of the age.",
    thirdAgeRole:
      "Defended Helm's Deep and led six thousand Riders across the Pelennor Fields to shatter the Witch-king's siege of Minas Tirith.",
    quote: "Arise, arise, Riders of Théoden! Ride for ruin and the world's ending!",
    locationIds: ["edoras", "helms-deep", "isengard", "minas-tirith"],
    battleIds: ["battle-helms-deep", "battle-pelennor"],
  },
  {
    id: "eowyn",
    name: "Éowyn",
    title: "Shieldmaiden of Rohan · Lady of Ithilien",
    race: "Man (Rohirrim)",
    faction: "rohan",
    homeLocationId: "edoras",
    eraActive: "T.A. 2995 – Fourth Age",
    summary:
      "Niece of King Théoden who defied orders to stay behind and rode to Gondor disguised as the rider Dernhelm.",
    thirdAgeRole:
      "Felled the fell beast and slew the Witch-king of Angmar on the Pelennor Fields alongside Merry, fulfilling Glorfindel's prophecy.",
    aftermath:
      "Healed in Minas Tirith beside Faramir, Éowyn renounced the bitterness of war to wed Gondor's Steward. As Lady of Ithilien, she ruled with Prince Faramir from Emyn Arnen in warmth, peace, and flourishing gardens.",
    quote: "I am no man!",
    locationIds: ["edoras", "helms-deep", "minas-tirith"],
    battleIds: ["battle-pelennor"],
  },
  {
    id: "saruman",
    name: "Saruman the White",
    title: "Curunír · Voice of Orthanc",
    race: "Maia (Istari)",
    faction: "shadow",
    homeLocationId: "isengard",
    eraActive: "T.A. c. 1000 – 3019",
    summary:
      "Chief of the Istari and scholar of Ring-lore whose pride led him to covet the One Ring and breed armies of Uruk-hai.",
    thirdAgeRole:
      "Unleashed war upon Rohan from Isengard until broken by the Ents and stripped of his staff by Gandalf.",
    quote: "Against the power of Mordor there can be no victory.",
    locationIds: ["isengard", "dol-guldur", "helms-deep", "hobbiton"],
    battleIds: ["battle-helms-deep", "destruction-isengard"],
  },
  {
    id: "sauron",
    name: "Sauron",
    title: "Lord of the Rings · The Dark Lord",
    race: "Maia",
    faction: "shadow",
    homeLocationId: "barad-dur",
    eraActive: "First Age – T.A. 3019",
    summary:
      "Fallen Maia of Aulë who forged the One Ring in Orodruin and sought absolute dominion over Middle-earth.",
    secondAgeOrigin:
      "Deceived the Elven-smiths of Eregion, forged the One Ring around S.A. 1600, engineered the Downfall of Númenor, and lost his fair form before being overthrown on Mount Doom by Gil-galad and Elendil in S.A. 3441.",
    thirdAgeRole:
      "Operated first as the Necromancer of Dol Guldur before rebuilding Barad-dûr and launching the War of the Ring—undone when his blind hubris overlooked the Hobbits.",
    quote: "There is no life in the void. Only death.",
    locationIds: ["dol-guldur", "barad-dur", "mount-doom", "black-gate", "minas-morgul"],
    battleIds: ["battle-last-alliance", "fall-osgiliath", "battle-pelennor", "battle-morannon"],
  },
  {
    id: "durins-bane",
    name: "Durin's Bane",
    title: "Balrog of Morgoth · Terror of Khazad-dûm",
    race: "Maia (Valarauko)",
    faction: "shadow",
    homeLocationId: "moria",
    eraActive: "First Age – T.A. 3019",
    summary:
      "Ancient spirit of shadow and flame, one of Morgoth's Balrogs who fled beneath the roots of the Misty Mountains after the War of Wrath.",
    secondAgeOrigin:
      "Slumbered deep beneath Caradhras throughout the Second Age while Durin's Folk carved the bright halls of Khazad-dûm and forged friendship with Eregion's Elven-smiths.",
    thirdAgeRole:
      "Awakened in T.A. 1980 when Dwarven miners delved too greedily for mithril, slaying Kings Durin VI and Náin I and driving Durin's Folk into exile. On January 15, T.A. 3019 it confronted Gandalf the Grey upon the Bridge of Khazad-dûm before both plunged into the abyss and fought from the deepest stone to the peak of Celebdil.",
    aftermath:
      "Cast down by Gandalf atop Zirakzigil's endless stair, its ruin lifted the ancient dread beneath the Misty Mountains and cleared the way for Durin VII to reclaim Khazad-dûm in the Fourth Age.",
    quote: "A demon of the ancient world. This foe is beyond any of you.",
    locationIds: ["moria"],
    battleIds: ["battle-khazad-dum"],
  },
];

export const BATTLES: Battle[] = [
  {
    id: "battle-last-alliance",
    name: "Battle of the Last Alliance",
    date: "S.A. 3434 – 3441",
    theater: "Dagorlad, Barad-dûr & Orodruin",
    locationId: "black-gate",
    coords: { x: 1072, y: 632 },
    belligerents: {
      freePeoples:
        "High Elves (Lindon & Imladris), Silvan Elves (Lórien & Greenwood), Dúnedain (Arnor & Gondor) & Durin's Folk",
      shadow: "Sauron, the Nine Nazgûl, Mordor Orcs, Trolls, Easterlings & Haradrim",
    },
    commanders: [
      "High King Gil-galad",
      "High King Elendil",
      "Isildur & Anárion",
      "Elrond & Círdan",
      "Kings Amdír & Oropher",
      "Durin IV",
      "Sauron",
    ],
    outcome:
      "Victory of the Last Alliance; Sauron overthrown though Gil-galad, Elendil, Anárion, Amdír & Oropher fell",
    summary:
      "The grand coalition of High and Silvan Elves, Northern and Southern Dúnedain, and Dwarves of Khazad-dûm broke Sauron's host on the Battle Plain of Dagorlad before besieging Barad-dûr for seven bitter years until Sauron was cast down on the slopes of Mount Doom.",
    significance:
      "Ended the Second Age and shattered Sauron's bodily dominion, yet Isildur's refusal to cast the severed One Ring into Orodruin ensured the Dark Lord's eventual return in the Third Age.",
    characterIds: ["elrond", "sauron", "aragorn"],
  },
  {
    id: "battle-azanulbizar",
    name: "Battle of Azanulbizar",
    date: "T.A. 2799",
    theater: "Dimrill Dale (East Gate of Moria)",
    locationId: "moria",
    coords: { x: 794, y: 424 },
    belligerents: {
      freePeoples: "All Seven Houses of the Dwarves",
      shadow: "Orcs of Moria under Azog",
    },
    commanders: ["Thráin II", "Thorin Oakenshield", "Dáin Ironfoot", "Azog"],
    outcome: "Pyrrhic Dwarven Victory",
    summary:
      "Culmination of the War of the Dwarves and Orcs before the East Gate of Khazad-dûm, where Thorin earned his name Oakenshield and Dáin slew Azog.",
    significance:
      "Broke the Orc strongholds of the Misty Mountains for generations, though Dáin warned the Dwarves not to enter Moria while Durin's Bane lived.",
    characterIds: ["gimli"],
  },
  {
    id: "battle-five-armies",
    name: "Battle of Five Armies",
    date: "November T.A. 2941",
    theater: "Slopes of Erebor & Dale",
    locationId: "erebor",
    coords: { x: 1188, y: 228 },
    belligerents: {
      freePeoples: "Elves of Mirkwood, Men of Dale, Dwarves & Great Eagles",
      shadow: "Goblins & Wargs of the Grey & Misty Mountains",
    },
    commanders: ["Thorin Oakenshield", "Bard", "Thranduil", "Dáin Ironfoot", "Bolg"],
    outcome: "Victory of the Free Peoples; death of Thorin",
    summary:
      "Rivalry over Smaug's hoard vanished when Bolg's vast Goblin army descended on the Lonely Mountain, uniting Elves, Men, and Dwarves.",
    significance:
      "Restored the Kingdom under the Mountain and Dale, securing the northern frontier sixty years before the War of the Ring.",
    characterIds: ["bilbo", "gandalf"],
  },
  {
    id: "skirmish-weathertop",
    name: "Skirmish at Weathertop",
    date: "October 6, T.A. 3018",
    theater: "Amon Sûl, Arnor",
    locationId: "weathertop",
    coords: { x: 592, y: 332 },
    belligerents: {
      freePeoples: "Aragorn & four Hobbits",
      shadow: "Five Nazgûl led by the Witch-king",
    },
    commanders: ["Aragorn", "The Witch-king of Angmar"],
    outcome: "Nazgûl repulsed with fire; Frodo grievously wounded",
    summary:
      "In the dark ruins of Amon Sûl, the Ringwraiths closed upon Frodo Baggins, piercing his shoulder with a cursed Morgul-blade before Aragorn drove them off with flaming brands.",
    significance:
      "Forced a desperate race to Rivendell against the Morgul-poison and alerted Elrond's house that the Nine were abroad.",
    characterIds: ["frodo", "samwise", "aragorn"],
  },
  {
    id: "battle-khazad-dum",
    name: "Bridge of Khazad-dûm",
    date: "January 15, T.A. 3019",
    theater: "Second Hall & Bridge of Khazad-dûm, Moria",
    locationId: "moria",
    coords: { x: 774, y: 424 },
    belligerents: {
      freePeoples: "Gandalf the Grey & the Fellowship of the Ring",
      shadow: "Durin's Bane (Balrog of Morgoth), Moria Goblins & Cave-troll",
    },
    commanders: ["Gandalf the Grey", "Aragorn", "Boromir", "Durin's Bane"],
    outcome: "Bridge shattered; Gandalf & Durin's Bane fall into the abyss as the Fellowship escapes",
    summary:
      "Pursued from the Chamber of Mazarbul by drums, Goblins, and a cave-troll, Gandalf turned alone on the narrow stone span of Khazad-dûm—crying 'You cannot pass!'—and broke the bridge beneath the Balrog of Morgoth.",
    significance:
      "Bought the Ring-bearer and companions escape into Dimrill Dale and Lothlórien, while Gandalf pursued the Balrog up the Endless Stair to Celebdil's peak and returned as Gandalf the White.",
    aftermath:
      "With Durin's Bane overthrown upon Zirakzigil, the nameless terror beneath the Misty Mountains ended at last, allowing Durin VII to restore Khazad-dûm in the Fourth Age.",
    characterIds: ["gandalf", "durins-bane", "frodo", "samwise", "aragorn", "legolas", "gimli", "boromir", "merry", "pippin"],
  },
  {
    id: "breaking-fellowship",
    name: "Ambush at Amon Hen",
    date: "February 26, T.A. 3019",
    theater: "Parth Galen, West Shore of Anduin",
    locationId: "amon-hen",
    coords: { x: 955, y: 622 },
    belligerents: {
      freePeoples: "The Fellowship of the Ring",
      shadow: "Saruman's Uruk-hai & Mordor Orcs",
    },
    commanders: ["Boromir", "Aragorn", "Lurtz / Uglúk"],
    outcome: "Fellowship shattered; Boromir slain; Merry & Pippin captured",
    summary:
      "While Frodo slipped away across the river with Sam, Uruk-hai fell upon Parth Galen. Boromir sounded the Horn of Gondor and fought until pierced by many arrows.",
    significance:
      "Shattered the Nine Walkers into the paths that saved Middle-earth: Frodo and Sam toward Mordor, and the Three Hunters into Rohan.",
    characterIds: ["frodo", "samwise", "aragorn", "legolas", "gimli", "boromir", "merry", "pippin"],
  },
  {
    id: "battle-helms-deep",
    name: "Battle of the Hornburg",
    date: "March 3–4, T.A. 3019",
    theater: "Helm's Deep, Westfold of Rohan",
    locationId: "helms-deep",
    coords: { x: 782, y: 655 },
    belligerents: {
      freePeoples: "Rohirrim, Aragorn, Legolas, Gimli & Huorns",
      shadow: "10,000 Uruk-hai & Dunlendings of Isengard",
    },
    commanders: ["Théoden", "Aragorn", "Éomer", "Gandalf", "Saruman's Captains"],
    outcome: "Decisive Victory of Rohan",
    summary:
      "Through pouring rain, Isengard blasted the Deeping Wall with blasting-fire until Théoden rode out at dawn and Gandalf arrived with Erkenbrand's men.",
    significance:
      "Broke Saruman's military might in a single night, freeing Rohan to ride to Gondor's aid.",
    characterIds: ["aragorn", "gandalf", "legolas", "gimli", "theoden", "eowyn", "saruman"],
  },
  {
    id: "destruction-isengard",
    name: "Last March of the Ents",
    date: "March 2–3, T.A. 3019",
    theater: "Ring of Isengard",
    locationId: "isengard",
    coords: { x: 742, y: 582 },
    belligerents: {
      freePeoples: "Ents & Huorns of Fangorn, Merry & Pippin",
      shadow: "Garrison of Saruman",
    },
    commanders: ["Treebeard", "Quickbeam", "Saruman"],
    outcome: "Isengard drowned; Saruman trapped in Orthanc",
    summary:
      "Enraged by the felled woods bordering Fangorn, the Ents tore down Isengard's outer walls, shattered its furnaces, and diverted the River Isen.",
    significance:
      "Ended Saruman's industrial war machine and placed the Orthanc palantír into Gandalf's hands.",
    characterIds: ["merry", "pippin", "saruman"],
  },
  {
    id: "fall-osgiliath",
    name: "Fall of Osgiliath",
    date: "March 11–12, T.A. 3019",
    theater: "River Anduin & Pelennor Causeway",
    locationId: "osgiliath",
    coords: { x: 1048, y: 746 },
    belligerents: {
      freePeoples: "Rangers of Ithilien & Gondor Garrison",
      shadow: "Armies of Minas Morgul & Haradrim",
    },
    commanders: ["Faramir", "The Witch-king", "Gothmog"],
    outcome: "Mordor breaches the Anduin; Faramir retreats wounded",
    summary:
      "Under cover of the Dawnless Day, Morgul legions crossed the Anduin by rafts and seized the western ruins before pursuing Faramir across the Pelennor.",
    significance:
      "Opened the Rammas Echor and began the direct siege of Minas Tirith.",
    characterIds: ["sauron"],
  },
  {
    id: "battle-pelennor",
    name: "Battle of the Pelennor Fields",
    date: "March 15, T.A. 3019",
    theater: "Pelennor Fields before Minas Tirith",
    locationId: "minas-tirith",
    coords: { x: 1030, y: 754 },
    belligerents: {
      freePeoples: "Gondor, Rohirrim, Dúnedain & Knights of Dol Amroth",
      shadow: "Morgul Host, Haradrim Mûmakil & Easterlings",
    },
    commanders: ["Théoden", "Aragorn", "Éomer", "Éowyn", "Gandalf", "The Witch-king"],
    outcome: "Grand Victory of the Free Peoples; fall of Théoden & the Witch-king",
    summary:
      "As Minas Tirith's Great Gate shattered, Rohan's horn-blast echoed across the dawn. Éowyn and Merry slew the Witch-king before Aragorn arrived up the Anduin with the Corsairs' stolen fleet.",
    significance:
      "The greatest battle of the War of the Ring—shattered Sauron's primary field army and saved the White City.",
    aftermath:
      "Following the victory, the shattered Great Gate was replaced during King Elessar's peaceful reign by Dwarves of Erebor under Gimli, who forged a new gate of mithril and steel.",
    characterIds: ["aragorn", "gandalf", "legolas", "gimli", "theoden", "eowyn", "merry", "sauron"],
  },
  {
    id: "battle-morannon",
    name: "Battle of the Morannon",
    date: "March 25, T.A. 3019",
    theater: "Slag-hills before the Black Gate",
    locationId: "black-gate",
    coords: { x: 1098, y: 664 },
    belligerents: {
      freePeoples: "Six thousand Soldiers of the West & Great Eagles",
      shadow: "Vast Mordor Host, Olog-hai & Nazgûl",
    },
    commanders: ["Aragorn", "Gandalf", "Éomer", "Imrahil", "Mouth of Sauron"],
    outcome: "Total Victory upon the destruction of the One Ring",
    summary:
      "Outnumbered ten-to-one, Aragorn's captains formed twin rings on the slag hills to keep Sauron's gaze fixed on the Gate while Frodo reached Mount Doom.",
    significance:
      "Won the vital final hours needed for the One Ring to perish in Sammath Naur, ushering in the Fourth Age.",
    aftermath:
      "From the Field of Cormallen in Ithilien, Aragorn led the victorious Host to Minas Tirith for his coronation and wedding to Arwen. King Elessar pardoned surrendered foes, freed Mordor's slaves around Lake Núrnen, and inaugurated 120 years of peace across Gondor and Arnor.",
    characterIds: ["aragorn", "gandalf", "legolas", "gimli", "pippin", "sauron"],
  },
];

export const ROUTES: JourneyRoute[] = [
  {
    id: "route-last-alliance",
    name: "The Last Alliance — End of the Second Age",
    travelers: "Lindon, Imladris, Lórien, Greenwood, Arnor, Gondor & Durin's Folk",
    era: "S.A. 3429 – 3441",
    color: "#4f4b86",
    summary:
      "The great Second Age coalition of High and Silvan Elves, Northern and Southern Dúnedain, and Dwarves of Khazad-dûm uniting against Sauron's hosts of Mordor, Rhûn, and Harad.",
    characterIds: ["elrond", "galadriel", "sauron", "aragorn"],
    stops: [
      {
        title: "Grey Havens (Mithlond)",
        date: "S.A. 3430",
        coords: { x: 278, y: 342 },
        locationId: "grey-havens",
        chapter: "Of the Rings of Power",
        note: "After Sauron seizes Minas Ithil and burns the White Tree (S.A. 3429), High King Gil-galad and Círdan muster the Noldor and Sindar of Lindon to form the Last Alliance with High King Elendil.",
      },
      {
        title: "Weathertop (Amon Sûl)",
        date: "S.A. 3431",
        coords: { x: 592, y: 332 },
        locationId: "weathertop",
        chapter: "The Tale of Years",
        note: "Elendil marshals the Dúnedain of Arnor upon Amon Sûl and watches westward until Gil-galad's Elven banners arrive from Lindon for the march east.",
      },
      {
        title: "Rivendell (Imladris)",
        date: "S.A. 3431 – 3434",
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        chapter: "The Council of Elrond",
        note: "Hosted by Lord Elrond—Gil-galad's herald—and joined by Isildur and his sons out of Gondor, the combined Elven and Arnorian host halts three years to forge weapons and armor.",
      },
      {
        title: "Khazad-dûm (Moria) & Misty Mountains",
        date: "S.A. 3434",
        coords: { x: 774, y: 424 },
        locationId: "moria",
        chapter: "Appendix B · The Great Years",
        note: "As the Alliance crosses the Misty Mountains, the Dwarves of Durin's Folk sally from Khazad-dûm under King Durin IV—the chief Dwarven kindred to take the field against Sauron.",
      },
      {
        title: "Lórien & Greenwood Mustering",
        date: "S.A. 3434",
        coords: { x: 842, y: 446 },
        locationId: "lothlorien",
        chapter: "The History of Galadriel & Celeborn",
        note: "In the Vales of Anduin, two Silvan Elven realms join the banner: King Amdír marches from Lórinand (Lothlórien), while King Oropher and his son Thranduil lead the Wood-elves south from Greenwood the Great.",
      },
      {
        title: "Battle Plain of Dagorlad",
        date: "S.A. 3434",
        coords: { x: 1084, y: 640 },
        locationId: "black-gate",
        chapter: "The Dead Marshes",
        note: "United with Anárion's Dúnedain legions of Gondor from Osgiliath and Minas Anor, the Alliance breaks Sauron's host of Orcs, Trolls, Easterlings, Haradrim, and Black Númenóreans—though Kings Oropher and Amdír both fall in the assault.",
      },
      {
        title: "Siege of Barad-dûr",
        date: "S.A. 3434 – 3441",
        coords: { x: 1236, y: 722 },
        locationId: "barad-dur",
        chapter: "The Shadow of the Past",
        note: "For seven years the united Alliance encircles the Dark Tower through bitter sorties; in S.A. 3440 Anárion is slain by a stone cast from Barad-dûr before Sauron himself is forced out.",
      },
      {
        title: "Slopes of Mount Doom (Orodruin)",
        date: "S.A. 3441",
        coords: { x: 1185, y: 736 },
        locationId: "mount-doom",
        chapter: "The Council of Elrond",
        note: "On Orodruin's slopes, High King Gil-galad and High King Elendil grapple with Sauron and fall in overthrowing him; with Elrond and Círdan standing beside him, Isildur severs the One Ring with Narsil's broken blade yet keeps it, opening the Third Age.",
      },
    ],
  },
  {
    id: "route-frodo-sam",
    name: "Frodo & Sam — The Quest of the Ring",
    travelers: "Frodo Baggins & Samwise Gamgee",
    era: "Sep T.A. 3018 – Mar T.A. 3019",
    color: "#9e2a22",
    summary:
      "The perilous pilgrimage from the green hills of Hobbiton into the fiery heart of Mount Doom.",
    characterIds: ["frodo", "samwise"],
    stops: [
      {
        title: "Bag End, Hobbiton",
        date: "Sep 23, 3018",
        coords: { x: 432, y: 344 },
        locationId: "hobbiton",
        chapter: "A Long-expected Party",
        note: "Frodo departs the Shire at dusk with Sam, Merry, and Pippin to keep the Ring from Hobbiton.",
      },
      {
        title: "The Prancing Pony, Bree",
        date: "Sep 29, 3018",
        coords: { x: 518, y: 342 },
        locationId: "bree",
        chapter: "At the Sign of the Prancing Pony",
        note: "Strider rescues the Hobbits from a midnight Nazgûl raid and leads them off the main road.",
      },
      {
        title: "Weathertop (Amon Sûl)",
        date: "Oct 6, 3018",
        coords: { x: 592, y: 332 },
        locationId: "weathertop",
        chapter: "A Knife in the Dark",
        note: "The Witch-king wounds Frodo with a Morgul-blade on the ancient hilltop watchtower.",
      },
      {
        title: "Rivendell (Imladris)",
        date: "Oct 20 – Dec 25, 3018",
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        chapter: "The Council of Elrond",
        note: "Healed by Elrond, Frodo claims the Quest and sets out south with eight companions.",
      },
      {
        title: "Mines of Moria",
        date: "Jan 13–15, 3019",
        coords: { x: 774, y: 424 },
        locationId: "moria",
        chapter: "The Bridge of Khazad-dûm",
        note: "After three days in the dark deeps, the Fellowship loses Gandalf to the Balrog.",
      },
      {
        title: "Lothlórien",
        date: "Jan 17 – Feb 16, 3019",
        coords: { x: 842, y: 446 },
        locationId: "lothlorien",
        chapter: "The Mirror of Galadriel",
        note: "Galadriel grants Frodo the Phial holding the light of Eärendil's star.",
      },
      {
        title: "Amon Hen",
        date: "Feb 26, 3019",
        coords: { x: 955, y: 622 },
        locationId: "amon-hen",
        chapter: "The Breaking of the Fellowship",
        note: "Frodo resolves to go to Mordor alone, though Sam swims after him into the Anduin.",
      },
      {
        title: "The Dead Marshes",
        date: "Mar 1–2, 3019",
        coords: { x: 1038, y: 644 },
        chapter: "The Passage of the Marshes",
        note: "Guided by Gollum, the two Hobbits thread pale corpse-candles across sunken battlegrounds.",
      },
      {
        title: "The Black Gate (Morannon)",
        date: "Mar 5, 3019",
        coords: { x: 1098, y: 664 },
        locationId: "black-gate",
        chapter: "The Black Gate is Closed",
        note: "Finding the Morannon impassable, Gollum urges them south along the Mountains of Shadow.",
      },
      {
        title: "Minas Morgul & Cirith Ungol",
        date: "Mar 10–14, 3019",
        coords: { x: 1094, y: 752 },
        locationId: "minas-morgul",
        chapter: "The Stairs of Cirith Ungol",
        note: "They climb the hidden stair beside the Witch-king's marching army and survive Shelob's lair.",
      },
      {
        title: "Mount Doom (Orodruin)",
        date: "Mar 25, 3019",
        coords: { x: 1185, y: 736 },
        locationId: "mount-doom",
        chapter: "Mount Doom",
        note: "Sam bears Frodo up the ash slopes; at the Cracks of Doom, the One Ring is unmade.",
      },
    ],
  },
  {
    id: "route-three-hunters",
    name: "Aragorn, Legolas & Gimli — The Three Hunters",
    travelers: "Aragorn, Legolas & Gimli",
    era: "Dec T.A. 3018 – Mar T.A. 3019",
    color: "#2c5b7c",
    summary:
      "From the Fellowship's departure in Rivendell through the breathless pursuit across Rohan to the crowning battles of Gondor.",
    characterIds: ["aragorn", "legolas", "gimli"],
    stops: [
      {
        title: "Rivendell",
        date: "Dec 25, 3018",
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        chapter: "The Ring Goes South",
        note: "Aragorn sets forth carrying Narsil reforged as Andúril, Flame of the West.",
      },
      {
        title: "Khazad-dûm",
        date: "Jan 15, 3019",
        coords: { x: 774, y: 424 },
        locationId: "moria",
        chapter: "Lothlórien",
        note: "Aragorn takes leadership of the grieving Company as they emerge into Dimrill Dale.",
      },
      {
        title: "Amon Hen",
        date: "Feb 26, 3019",
        coords: { x: 955, y: 622 },
        locationId: "amon-hen",
        chapter: "The Departure of Boromir",
        note: "After honoring fallen Boromir, the Three Hunters swear to pursue the Orcs west for Merry and Pippin.",
      },
      {
        title: "Fangorn Edge",
        date: "Mar 1, 3019",
        coords: { x: 830, y: 582 },
        locationId: "fangorn",
        chapter: "The White Rider",
        note: "In Fangorn's eaves, the hunters reunite with Gandalf reborn in dazzling white.",
      },
      {
        title: "Edoras",
        date: "Mar 2, 3019",
        coords: { x: 856, y: 678 },
        locationId: "edoras",
        chapter: "The King of the Golden Hall",
        note: "Théoden is healed of Saruman's shadow and rides west with the men of Edoras.",
      },
      {
        title: "Helm's Deep",
        date: "Mar 3–4, 3019",
        coords: { x: 782, y: 655 },
        locationId: "helms-deep",
        chapter: "Helm's Deep",
        note: "Aragorn, Legolas, and Gimli hold the Hornburg wall until the dawn charge breaks Saruman's army.",
      },
      {
        title: "Isengard",
        date: "Mar 5, 3019",
        coords: { x: 742, y: 582 },
        locationId: "isengard",
        chapter: "The Road to Isengard",
        note: "They find Orthanc flooded and Merry and Pippin feasting amid the ruined gates.",
      },
      {
        title: "Pelargir & Anduin Fleet",
        date: "Mar 13, 3019",
        coords: { x: 964, y: 822 },
        chapter: "The Last Debate",
        note: "Emerging from the Paths of the Dead, Aragorn captures the Corsair ships to sail north.",
      },
      {
        title: "Minas Tirith",
        date: "Mar 15, 3019",
        coords: { x: 1018, y: 748 },
        locationId: "minas-tirith",
        chapter: "The Battle of the Pelennor Fields",
        note: "Unfurling Arwen's banner of the White Tree, the Three Hunters turn the tide on the Pelennor.",
      },
      {
        title: "The Black Gate",
        date: "Mar 25, 3019",
        coords: { x: 1098, y: 664 },
        locationId: "black-gate",
        chapter: "The Black Gate Opens",
        note: "Aragorn leads six thousand men to the Morannon to buy Frodo his final hour.",
      },
    ],
  },
  {
    id: "route-gandalf",
    name: "Gandalf — The Grey & White Rider",
    travelers: "Gandalf (Mithrandir)",
    era: "T.A. 3018 – Mar T.A. 3019",
    color: "#8b6914",
    summary:
      "The wizard's tireless rides across Eriador, Moria's abyss, Rohan's muster, and Gondor's siege.",
    characterIds: ["gandalf"],
    stops: [
      {
        title: "Hobbiton",
        date: "Apr 12, 3018",
        coords: { x: 432, y: 344 },
        locationId: "hobbiton",
        chapter: "The Shadow of the Past",
        note: "Gandalf casts Bilbo's ring into Bag End's hearth, revealing the fiery Black Speech script.",
      },
      {
        title: "Isengard",
        date: "Jul 10, 3018",
        coords: { x: 742, y: 582 },
        locationId: "isengard",
        chapter: "The Council of Elrond",
        note: "Betrayed and imprisoned atop Orthanc until Gwaihir the Eagle bears him free.",
      },
      {
        title: "Rivendell",
        date: "Oct 18, 3018",
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        chapter: "Many Meetings",
        note: "Awaits Frodo's arrival at the ford and counsels the Nine Walkers south.",
      },
      {
        title: "Bridge of Khazad-dûm",
        date: "Jan 15, 3019",
        coords: { x: 774, y: 424 },
        locationId: "moria",
        chapter: "The Bridge of Khazad-dûm",
        note: "Shatters the bridge beneath the Balrog and battles from deepest stone to Zirakzigil's peak.",
      },
      {
        title: "Lothlórien",
        date: "Feb 17, 3019",
        coords: { x: 842, y: 446 },
        locationId: "lothlorien",
        chapter: "The White Rider",
        note: "Borne from the mountaintop by Gwaihir, Gandalf is clothed in white by Galadriel.",
      },
      {
        title: "Edoras & Helm's Deep",
        date: "Mar 2–4, 3019",
        coords: { x: 782, y: 655 },
        locationId: "helms-deep",
        chapter: "Helm's Deep",
        note: "Breaks Saruman's hold over Théoden and arrives at dawn to turn the Battle of the Hornburg.",
      },
      {
        title: "Minas Tirith",
        date: "Mar 9–15, 3019",
        coords: { x: 1018, y: 748 },
        locationId: "minas-tirith",
        chapter: "The Siege of Gondor",
        note: "Rides Shadowfax nonstop from Isengard, rallying Gondor's defenders against the Witch-king.",
      },
      {
        title: "The Black Gate",
        date: "Mar 25, 3019",
        coords: { x: 1098, y: 664 },
        locationId: "black-gate",
        chapter: "The Field of Cormallen",
        note: "Stands beside Aragorn at the Morannon, then flies with Eagles to pluck Frodo and Sam from Gorgoroth.",
      },
    ],
  },
  {
    id: "route-merry-pippin",
    name: "Merry & Pippin — Across Rohan & Gondor",
    travelers: "Meriadoc Brandybuck & Peregrin Took",
    era: "Sep T.A. 3018 – Mar T.A. 3019",
    color: "#587236",
    summary:
      "From stolen mushrooms in the Shire to waking the Ents of Fangorn and fighting at the great battles of Men.",
    characterIds: ["merry", "pippin"],
    stops: [
      {
        title: "Hobbiton",
        date: "Sep 23, 3018",
        coords: { x: 432, y: 344 },
        locationId: "hobbiton",
        chapter: "A Conspiracy Unmasked",
        note: "Merry and Pippin join Frodo's flight from the Shire after uncovering the Ring's secret.",
      },
      {
        title: "Rivendell",
        date: "Dec 25, 3018",
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        chapter: "The Ring Goes South",
        note: "Insisting on loyalty over wisdom, both young Hobbits win places in the Fellowship.",
      },
      {
        title: "Amon Hen",
        date: "Feb 26, 3019",
        coords: { x: 955, y: 622 },
        locationId: "amon-hen",
        chapter: "The Uruk-hai",
        note: "Captured by Uruk-hai after Boromir's heroic last stand and carried northwest across Rohan.",
      },
      {
        title: "Fangorn Forest",
        date: "Feb 29, 3019",
        coords: { x: 822, y: 572 },
        locationId: "fangorn",
        chapter: "Treebeard",
        note: "Escaping Éomer's ambush, they meet Treebeard and stir the Ents into war.",
      },
      {
        title: "Isengard",
        date: "Mar 3, 3019",
        coords: { x: 742, y: 582 },
        locationId: "isengard",
        chapter: "Flotsam and Jetsam",
        note: "Witness the drowning of Orthanc and guard the shattered gates until Théoden arrives.",
      },
      {
        title: "Edoras",
        date: "Mar 7, 3019",
        coords: { x: 856, y: 678 },
        locationId: "edoras",
        chapter: "The Muster of Rohan",
        note: "Pippin rides with Gandalf to Minas Tirith while Merry swears sword-service to Théoden.",
      },
      {
        title: "Minas Tirith",
        date: "Mar 15, 3019",
        coords: { x: 1018, y: 748 },
        locationId: "minas-tirith",
        chapter: "The Battle of the Pelennor Fields",
        note: "Pippin saves Faramir from Denethor's pyre; Merry helps Éowyn bring down the Witch-king.",
      },
    ],
  },
  {
    id: "route-bilbo",
    name: "Bilbo & Thorin's Company — There and Back Again",
    travelers: "Bilbo Baggins, Gandalf & Thirteen Dwarves",
    era: "Apr – Nov T.A. 2941",
    color: "#8a5a2b",
    summary:
      "The unexpected journey across Wilderland to reclaim the Lonely Mountain from Smaug the Dragon.",
    characterIds: ["bilbo"],
    stops: [
      {
        title: "Bag End, Hobbiton",
        date: "Apr 27, 2941",
        coords: { x: 432, y: 344 },
        locationId: "hobbiton",
        chapter: "An Unexpected Party",
        note: "Bilbo rushes down the lane without his pocket-handkerchief to catch up with Thorin's company.",
      },
      {
        title: "Rivendell",
        date: "Jun 2941",
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        chapter: "A Short Rest",
        note: "Elrond reads the hidden moon-letters on Thrór's map of the Lonely Mountain.",
      },
      {
        title: "High Pass & Goblin-town",
        date: "Jul 2941",
        coords: { x: 772, y: 316 },
        chapter: "Riddles in the Dark",
        note: "Separated in the Goblin tunnels beneath the Misty Mountains, Bilbo finds the One Ring.",
      },
      {
        title: "Mirkwood Forest-path",
        date: "Aug–Sep 2941",
        coords: { x: 1035, y: 276 },
        chapter: "Barrels Out of Bond",
        note: "Bilbo frees the Dwarves from giant spiders and floats them down the Forest River in wine barrels.",
      },
      {
        title: "Lake-town (Esgaroth)",
        date: "Oct 2941",
        coords: { x: 1192, y: 252 },
        locationId: "laketown",
        chapter: "A Warm Welcome",
        note: "The King under the Mountain is welcomed by Long Lake before marching north to Erebor.",
      },
      {
        title: "Erebor (The Lonely Mountain)",
        date: "Oct – Nov 2941",
        coords: { x: 1185, y: 215 },
        locationId: "erebor",
        chapter: "The Clouds Burst",
        note: "Bilbo finds the Secret Door, converses with Smaug, and witnesses the Battle of Five Armies.",
      },
    ],
  },
  {
    id: "route-kings-peace",
    name: "King Elessar's Peace — Aftermath & Fourth Age",
    travelers: "King Elessar, Arwen & the Fellowship",
    era: "May T.A. 3019 – F.A. 120",
    color: "#8a4b70",
    summary:
      "The return home after Sauron's fall, the crowning of King Elessar, and the century of peace across the Reunited Kingdom.",
    characterIds: [
      "aragorn",
      "frodo",
      "samwise",
      "gandalf",
      "legolas",
      "gimli",
      "merry",
      "pippin",
      "bilbo",
      "elrond",
      "galadriel",
      "eowyn",
    ],
    stops: [
      {
        title: "Minas Tirith & Ithilien",
        date: "May – Midsummer, T.A. 3019",
        coords: { x: 1018, y: 748 },
        locationId: "minas-tirith",
        chapter: "The Steward and the King",
        note: "Crowned beneath a newly found White Tree, King Elessar weds Arwen Undómiel, names Faramir and Éowyn to rule cleansed Ithilien, pardons foes, and frees Mordor's thralls to Lake Núrnen.",
      },
      {
        title: "Edoras",
        date: "Aug T.A. 3019",
        coords: { x: 856, y: 678 },
        locationId: "edoras",
        chapter: "Many Partings",
        note: "After escorting King Théoden's bier home to Rohan's mounds, King Elessar and King Éomer renew the Oath of Eorl in lasting peace.",
      },
      {
        title: "Helm's Deep (Aglarond)",
        date: "Aug T.A. 3019",
        coords: { x: 782, y: 655 },
        locationId: "helms-deep",
        chapter: "Many Partings",
        note: "Gimli becomes Lord of the Glittering Caves, later bringing Dwarves of Erebor to forge Minas Tirith's new gates of mithril and steel.",
      },
      {
        title: "Isengard",
        date: "Aug 22, T.A. 3019",
        coords: { x: 742, y: 582 },
        locationId: "isengard",
        chapter: "Many Partings",
        note: "King Elessar entrusts Orthanc's restored orchard to Treebeard before turning south to rule, while Galadriel razes Dol Guldur and Legolas leads Elves to garden Ithilien.",
      },
      {
        title: "Rivendell (Imladris)",
        date: "Sep 21 – Oct 5, T.A. 3019",
        coords: { x: 725, y: 332 },
        locationId: "rivendell",
        chapter: "Homeward Bound",
        note: "Gandalf and the four Hobbits rest beside Bilbo in the Hall of Fire before setting out along the quiet road toward the Shire.",
      },
      {
        title: "Bree & The Reunited North",
        date: "Oct T.A. 3019 – F.A. 120",
        coords: { x: 518, y: 342 },
        locationId: "bree",
        chapter: "Annals of the Kings",
        note: "Butterbur learns Strider is High King; in peace, Elessar rebuilds Annúminas by Lake Evendim and governs Gondor and Arnor in justice for 120 years.",
      },
      {
        title: "Bag End, Hobbiton",
        date: "Nov T.A. 3019 – Fourth Age",
        coords: { x: 432, y: 344 },
        locationId: "hobbiton",
        chapter: "The Scouring of the Shire",
        note: "After winning the Battle of Bywater, Samwise replants the Shire with Galadriel's mallorn seed, and King Elessar decrees the Shire a protected Free Land forbidden to Men.",
      },
      {
        title: "The Grey Havens (Mithlond)",
        date: "Sep 29, T.A. 3021 – F.A. 120",
        coords: { x: 278, y: 342 },
        locationId: "grey-havens",
        chapter: "The Grey Havens",
        note: "Elrond, Galadriel, Gandalf, Bilbo, and Frodo sail into the West; a century later, after Elessar passes peacefully to Eldarion, Legolas and Gimli depart together across the Sea.",
      },
    ],
  },
];

export const LOCATION_BY_ID = new Map(LOCATIONS.map((l) => [l.id, l]));
export const CHARACTER_BY_ID = new Map(CHARACTERS.map((c) => [c.id, c]));
export const BATTLE_BY_ID = new Map(BATTLES.map((b) => [b.id, b]));
export const ROUTE_BY_ID = new Map(ROUTES.map((r) => [r.id, r]));

export function getRelatedForLocation(locationId: string) {
  return {
    characters: CHARACTERS.filter(
      (c) => c.homeLocationId === locationId || c.locationIds.includes(locationId),
    ),
    battles: BATTLES.filter((b) => b.locationId === locationId),
    routes: ROUTES.filter((r) => r.stops.some((s) => s.locationId === locationId)),
  };
}

export function getRelatedForCharacter(char: Character) {
  return {
    home: LOCATION_BY_ID.get(char.homeLocationId),
    locations: char.locationIds
      .map((id) => LOCATION_BY_ID.get(id))
      .filter((l): l is Location => Boolean(l)),
    battles: char.battleIds
      .map((id) => BATTLE_BY_ID.get(id))
      .filter((b): b is Battle => Boolean(b)),
    route: char.routeId ? ROUTE_BY_ID.get(char.routeId) : undefined,
    routes: ROUTES.filter((r) => r.id === char.routeId || r.characterIds.includes(char.id)),
  };
}

export function getRelatedForBattle(battle: Battle) {
  return {
    location: LOCATION_BY_ID.get(battle.locationId),
    characters: battle.characterIds
      .map((id) => CHARACTER_BY_ID.get(id))
      .filter((c): c is Character => Boolean(c)),
  };
}

/** Strict URL hash validator preventing invalid/injected selection IDs. */
export function parseHashSelection(hash: string): Selection {
  const clean = hash.replace(/^#/, "");
  if (clean.length === 0 || clean.length > 64) return null;
  const parts = clean.split("/");
  if (parts.length !== 2) return null;
  const [kind, id] = parts;
  if (!id) return null;
  if (kind === "location" && LOCATION_BY_ID.has(id)) return { kind, id };
  if (kind === "character" && CHARACTER_BY_ID.has(id)) return { kind, id };
  if (kind === "battle" && BATTLE_BY_ID.has(id)) return { kind, id };
  return null;
}
