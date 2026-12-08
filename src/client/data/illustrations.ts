import battleAzanulbizarImg from "../assets/illustrations/battles/battle-azanulbizar.jpg";
import battleFiveArmiesImg from "../assets/illustrations/battles/battle-five-armies.jpg";
import battleHelmsDeepImg from "../assets/illustrations/battles/battle-helms-deep.jpg";
import battleKhazadDumImg from "../assets/illustrations/battles/battle-khazad-dum.jpg";
import battleLastAllianceImg from "../assets/illustrations/battles/battle-last-alliance.jpg";
import battleMorannonImg from "../assets/illustrations/battles/battle-morannon.jpg";
import battlePelennorImg from "../assets/illustrations/battles/battle-pelennor.jpg";
import breakingFellowshipImg from "../assets/illustrations/battles/breaking-fellowship.jpg";
import destructionIsengardImg from "../assets/illustrations/battles/destruction-isengard.jpg";
import fallOsgiliathImg from "../assets/illustrations/battles/fall-osgiliath.jpg";
import skirmishWeathertopImg from "../assets/illustrations/battles/skirmish-weathertop.jpg";
import aragornImg from "../assets/illustrations/characters/aragorn.jpg";
import bilboImg from "../assets/illustrations/characters/bilbo.jpg";
import boromirImg from "../assets/illustrations/characters/boromir.jpg";
import durinsBaneImg from "../assets/illustrations/characters/durins-bane.jpg";
import elrondImg from "../assets/illustrations/characters/elrond.jpg";
import eowynImg from "../assets/illustrations/characters/eowyn.jpg";
import frodoImg from "../assets/illustrations/characters/frodo.jpg";
import galadrielImg from "../assets/illustrations/characters/galadriel.jpg";
import gandalfImg from "../assets/illustrations/characters/gandalf.jpg";
import gimliImg from "../assets/illustrations/characters/gimli.jpg";
import legolasImg from "../assets/illustrations/characters/legolas.jpg";
import merryImg from "../assets/illustrations/characters/merry.jpg";
import pippinImg from "../assets/illustrations/characters/pippin.jpg";
import samwiseImg from "../assets/illustrations/characters/samwise.jpg";
import sarumanImg from "../assets/illustrations/characters/saruman.jpg";
import sauronImg from "../assets/illustrations/characters/sauron.jpg";
import theodenImg from "../assets/illustrations/characters/theoden.jpg";
import amonHenImg from "../assets/illustrations/cities/amon-hen.jpg";
import argonathImg from "../assets/illustrations/cities/argonath.jpg";
import baradDurImg from "../assets/illustrations/cities/barad-dur.jpg";
import blackGateImg from "../assets/illustrations/cities/black-gate.jpg";
import breeImg from "../assets/illustrations/cities/bree.jpg";
import dolGuldurImg from "../assets/illustrations/cities/dol-guldur.jpg";
import edorasImg from "../assets/illustrations/cities/edoras.jpg";
import ereborImg from "../assets/illustrations/cities/erebor.jpg";
import fangornImg from "../assets/illustrations/cities/fangorn.jpg";
import greyHavensImg from "../assets/illustrations/cities/grey-havens.jpg";
import helmsDeepImg from "../assets/illustrations/cities/helms-deep.jpg";
import hobbitonImg from "../assets/illustrations/cities/hobbiton.jpg";
import isengardImg from "../assets/illustrations/cities/isengard.jpg";
import laketownImg from "../assets/illustrations/cities/laketown.jpg";
import lothlorienImg from "../assets/illustrations/cities/lothlorien.jpg";
import minasMorgulImg from "../assets/illustrations/cities/minas-morgul.jpg";
import minasTirithImg from "../assets/illustrations/cities/minas-tirith.jpg";
import moriaImg from "../assets/illustrations/cities/moria.jpg";
import mountDoomImg from "../assets/illustrations/cities/mount-doom.jpg";
import osgiliathImg from "../assets/illustrations/cities/osgiliath.jpg";
import rivendellImg from "../assets/illustrations/cities/rivendell.jpg";
import weathertopImg from "../assets/illustrations/cities/weathertop.jpg";
import type { EntityIllustration, EntityKind } from "./types.ts";

export const LOCATION_ILLUSTRATIONS: Record<string, EntityIllustration> = {
  "grey-havens": {
    src: greyHavensImg,
    alt: "Watercolor illustration of the Grey Havens of Mithlond with white swan-prowed Elven ships sailing past arched stone quays and tall spires toward a golden western sunset",
    caption: "Mithlond on the Gulf of Lune, where white ships sail along the Straight Road into the West.",
    framing: "landscape",
  },
  hobbiton: {
    src: hobbitonImg,
    alt: "Watercolor illustration of Hobbiton in the Shire with round green smial doors, stone bridge, and the Party Tree at golden hour",
    caption: "Bag End and the green hills of the Westfarthing at golden hour.",
    framing: "landscape",
  },
  bree: {
    src: breeImg,
    alt: "Watercolor illustration of the hedged town of Bree nestled against wooded Bree-hill at dusk with half-timbered inns, hillside Hobbit-holes, and travelers entering the timber gate",
    caption: "The Prancing Pony and the hedged crossroads of Bree beneath wooded Bree-hill.",
    framing: "landscape",
  },
  weathertop: {
    src: weathertopImg,
    alt: "Watercolor illustration of the shattered stone watchtower ring of Weathertop crowning a craggy hilltop above the windswept rolling plains of Eriador at twilight",
    caption: "The ruined watchtower of Amon Sûl keeping silent vigil over the Great East Road.",
    framing: "landscape",
  },
  rivendell: {
    src: rivendellImg,
    alt: "Watercolor illustration of Rivendell nestled beside silver waterfalls and arched stone bridges inside an autumn gorge",
    caption: "The Last Homely House East of the Sea, hidden in the gorge of the Bruinen.",
    framing: "landscape",
  },
  moria: {
    src: moriaImg,
    alt: "Watercolor illustration of the colossal pillared halls of Khazad-dûm and the narrow stone bridge over a fiery abyss",
    caption: "The Great Pillars and the Bridge of Khazad-dûm beneath the Misty Mountains.",
    framing: "landscape",
  },
  lothlorien: {
    src: lothlorienImg,
    alt: "Watercolor illustration of Caras Galadhon in Lothlórien with lantern-lit flet platforms and spiral wooden stairs rising around silver-barked golden mallorn trees beside a woodland stream",
    caption: "Caras Galadhon beneath the golden boughs and silver trunks of the mallorn wood.",
    framing: "landscape",
  },
  erebor: {
    src: ereborImg,
    alt: "Watercolor illustration of the snow-crowned Lonely Mountain of Erebor with colossal carved Dwarven gate-statues and the River Running issuing toward the ruins of Dale",
    caption: "The Lonely Mountain and the Front Gate of the Dwarven Kingdom under the Mountain.",
    framing: "landscape",
  },
  laketown: {
    src: laketownImg,
    alt: "Watercolor illustration of timber-built Lake-town standing on wooden pilings above lantern-lit Long Lake with boats, wooden bridge, and the snowy peak of Erebor rising in the distance",
    caption: "Esgaroth upon Long Lake, raised on stout timber pilings beneath the shadow of Erebor.",
    framing: "landscape",
  },
  "dol-guldur": {
    src: dolGuldurImg,
    alt: "Watercolor illustration of the jagged dark fortress of Dol Guldur crowning a misty crag above dead pines and tangled Mirkwood canopy beneath circling ravens and storm clouds",
    caption: "The Hill of Sorcery brooding above the mist-choked eaves of southern Mirkwood.",
    framing: "landscape",
  },
  fangorn: {
    src: fangornImg,
    alt: "Watercolor illustration of two towering moss-bearded Ents standing beside a forest brook amid ancient gnarled roots and sunlit boughs deep inside Fangorn Forest",
    caption: "The primordial dells of Fangorn, where the shepherds of the trees walk in ancient shadow.",
    framing: "landscape",
  },
  isengard: {
    src: isengardImg,
    alt: "Watercolor illustration of the obsidian pinnacle of Orthanc rising from the stone ringwall of Isengard amidst smoking forge-pits and mountain peaks",
    caption: "The black spire of Orthanc within the Ring of Isengard, darkened by Saruman's furnaces.",
    framing: "landscape",
  },
  "argonath": {
    src: argonathImg,
    alt: "Watercolor illustration of the Argonath, colossal stone statues of Isildur and Anárion in winged Gondorian helms with uplifted left palms carved into steep cliffs above three small boats entering Nen Hithoel on the River Anduin",
    caption: "The Pillars of the Kings guarding the northern narrows of Nen Hithoel along the Anduin.",
    framing: "landscape",
  },
  "amon-hen": {
    src: amonHenImg,
    alt: "Watercolor illustration of the ruined stone Seat of Seeing atop Amon Hen framed by broken pillars and autumn trees overlooking Nen Hithoel and the roaring Falls of Rauros",
    caption: "The Seat of Seeing above Parth Galen, looking out across Nen Hithoel and the Falls of Rauros.",
    framing: "landscape",
  },
  "helms-deep": {
    src: helmsDeepImg,
    alt: "Watercolor illustration of the Hornburg and Deeping Wall wedged across a steep gorge of the White Mountains beneath green banners of Rohan and sunlit breaks in storm clouds",
    caption: "The Hornburg and Deeping Wall guarding the mouth of Helm's Deep in the White Mountains.",
    framing: "landscape",
  },
  edoras: {
    src: edorasImg,
    alt: "Watercolor illustration of the hill-fort of Edoras crowned by the golden-thatched Hall of Meduseld beneath the White Mountains",
    caption: "Meduseld, the Golden Hall of the Mark, rising above the plains of Rohan.",
    framing: "landscape",
  },
  "minas-tirith": {
    src: minasTirithImg,
    alt: "Watercolor illustration of the seven-tiered White City of Minas Tirith carved into Mount Mindolluin beneath golden clouds",
    caption: "The seven-walled White City rising to the Citadel and the White Tree.",
    framing: "landscape",
  },
  osgiliath: {
    src: osgiliathImg,
    alt: "Watercolor illustration of the ruined domes, broken watchtowers, and shattered arched stone bridge of Osgiliath spanning the rushing River Anduin beneath dark eastern mountains",
    caption: "The shattered stone domes and broken crossings of Gondor's ancient capital upon the Anduin.",
    framing: "landscape",
  },
  "minas-morgul": {
    src: minasMorgulImg,
    alt: "Watercolor illustration of Minas Morgul glowing with eerie pale green corpse-light inside a dark mountain cleft, linked by a stone bridge with the winding stair of Cirith Ungol climbing behind",
    caption: "The Dead City of the Morgul Vale, lit by pale sorcery beneath the high stair of Cirith Ungol.",
    framing: "landscape",
  },
  "black-gate": {
    src: blackGateImg,
    alt: "Watercolor illustration of the spiked iron Black Gate of Morannon spanning a rocky gorge between the jagged Towers of the Teeth beneath smoky crimson clouds",
    caption: "The Morannon and the Towers of the Teeth barring the northern cleft of Cirith Gorgor.",
    framing: "landscape",
  },
  "mount-doom": {
    src: mountDoomImg,
    alt: "Watercolor illustration of the volcanic cone of Mount Doom glowing with crimson fissures above the ash plains of Gorgoroth",
    caption: "Orodruin, the Mountain of Fire, brooding over the plateau of Gorgoroth.",
    framing: "landscape",
  },
  "barad-dur": {
    src: baradDurImg,
    alt: "Watercolor illustration of the colossal iron fortress of Barad-dûr rising over lava chasms and black bridges, crowned by the fiery Lidless Eye amid choking ash clouds",
    caption: "Lugbúrz, the Dark Tower of Sauron, rising in iron and volcanic fire above Gorgoroth.",
    framing: "landscape",
  },
};

export const CHARACTER_ILLUSTRATIONS: Record<string, EntityIllustration> = {
  frodo: {
    src: frodoImg,
    alt: "Painterly bookplate portrait of Frodo Baggins in a forest-green travel cloak holding a glowing crystal phial",
    caption: "Frodo Baggins bearing the light of Eärendil along the twilight road.",
    framing: "portrait",
  },
  samwise: {
    src: samwiseImg,
    alt: "Painterly bookplate portrait of Samwise Gamgee in a green leaf-clasped cloak holding a coil of Elven rope with a Barrow-blade at his belt before rolling Shire hills",
    caption: "Samwise the Brave, steadfast companion of the Ring-bearer and Gardener of Bag End.",
    framing: "portrait",
  },
  aragorn: {
    src: aragornImg,
    alt: "Painterly bookplate portrait of Aragorn in weathered ranger cloak and mail with his hand resting on his sword hilt",
    caption: "Aragorn, Chieftain of the Dúnedain and Heir of Isildur.",
    framing: "portrait",
  },
  gandalf: {
    src: gandalfImg,
    alt: "Painterly bookplate portrait of Gandalf with flowing silver beard and glowing wooden staff before misty peaks",
    caption: "Mithrandir, servant of the Secret Fire and counselor of the Free Peoples.",
    framing: "portrait",
  },
  legolas: {
    src: legolasImg,
    alt: "Painterly bookplate portrait of Legolas Greenleaf in forest-green and gold with his longbow amid sunlit golden boughs",
    caption: "Legolas of the Woodland Realm, keen-eyed archer of the Fellowship.",
    framing: "portrait",
  },
  gimli: {
    src: gimliImg,
    alt: "Painterly bookplate portrait of Gimli in engraved Dwarven helm and mail gripping his broad battle-axe before torchlit stone arches",
    caption: "Gimli, son of Glóin, stalwart champion of Durin's Folk.",
    framing: "portrait",
  },
  boromir: {
    src: boromirImg,
    alt: "Painterly bookplate portrait of Boromir in fur-trimmed cloak and Gondorian mail with the silver-bound Horn of Gondor across his chest and sword hilt in hand beside autumn woods and river",
    caption: "Boromir of Gondor, bearing the Great Horn of the Stewards along the banks of the Anduin.",
    framing: "portrait",
  },
  merry: {
    src: merryImg,
    alt: "Painterly bookplate portrait of Meriadoc Brandybuck in green and gold livery of Rohan holding a raised Barrow-blade and wooden horse-emblem shield before the plains and White Mountains",
    caption: "Meriadoc Brandybuck, Esquire of the Mark and stalwart shield-companion of Rohan.",
    framing: "portrait",
  },
  pippin: {
    src: pippinImg,
    alt: "Painterly bookplate portrait of Peregrin Took in the black-and-silver White Tree surcoat of the Citadel Guard gripping his sword hilt along the white battlements of Minas Tirith",
    caption: "Peregrin Took, Guard of the Citadel standing watch upon the white walls of Minas Tirith.",
    framing: "portrait",
  },
  bilbo: {
    src: bilboImg,
    alt: "Painterly bookplate portrait of Bilbo Baggins in a warm brown coat and crimson waistcoat holding the Red Book with Sting at his belt before the round green door of Bag End",
    caption: "Bilbo Baggins at Bag End, keeper of Sting and chronicler of There and Back Again.",
    framing: "portrait",
  },
  elrond: {
    src: elrondImg,
    alt: "Painterly bookplate portrait of Elrond Half-elven in silver circlet and embroidered indigo-and-crimson robes raising the sapphire ring Vilya beside Rivendell's arched terraces and waterfalls",
    caption: "Elrond of Imladris, Lord of the Last Homely House and bearer of Vilya, Ring of Air.",
    framing: "portrait",
  },
  galadriel: {
    src: galadrielImg,
    alt: "Painterly bookplate portrait of Lady Galadriel in silver-trimmed white robes and floral circlet holding the starlit Phial while wearing Nenya amid golden mallorn trees",
    caption: "Galadriel, Lady of the Golden Wood, bearing Nenya and the starlight of Eärendil.",
    framing: "portrait",
  },
  theoden: {
    src: theodenImg,
    alt: "Painterly bookplate portrait of King Théoden in golden circlet, green sun-embroidered cloak, and scale mail resting his gauntleted hand upon the hilt of Herugrim before Rohan's plains",
    caption: "Théoden Ednew, King of the Mark, gripping Herugrim beneath the banners of Rohan.",
    framing: "portrait",
  },
  eowyn: {
    src: eowynImg,
    alt: "Painterly bookplate portrait of Éowyn in silver-trimmed mail hauberk gripping a drawn sword with a green Rohirric horse shield slung at her back across the windswept plains of Rohan",
    caption: "Éowyn, Shieldmaiden of Rohan, standing resolute beneath the skies of the Riddermark.",
    framing: "portrait",
  },
  saruman: {
    src: sarumanImg,
    alt: "Painterly bookplate portrait of Saruman the White in pale robes gripping his jagged black crystal-topped staff before the dark tower of Orthanc and circling ravens",
    caption: "Saruman of Many Colours, master of Orthanc and fallen chief of the Istari.",
    framing: "portrait",
  },
  sauron: {
    src: sauronImg,
    alt: "Painterly bookplate portrait of Sauron in blackened spiked iron armor emerging from ash and crimson firelight",
    caption: "The Dark Lord of Mordor, maker of the One Ring.",
    framing: "portrait",
  },
  "durins-bane": {
    src: durinsBaneImg,
    alt: "Painterly bookplate portrait of Durin's Bane, a towering horned Balrog wreathed in smoke and fire holding a blazing sword and many-thonged flame whip before the stone pillars of Khazad-dûm",
    caption: "Durin's Bane, ancient Balrog of Morgoth awakened in the deeps of Khazad-dûm.",
    framing: "portrait",
  },
};

export const BATTLE_ILLUSTRATIONS: Record<string, EntityIllustration> = {
  "battle-last-alliance": {
    src: battleLastAllianceImg,
    alt: "Panoramic watercolor battle painting of High Elves, winged-helm Dúnedain, and Dwarves of Khazad-dûm clashing on Dagorlad against Orcs, Trolls, Easterlings, and Haradrim before Barad-dûr and Mount Doom",
    caption: "The Last Alliance of Elves, Men, and Dwarves breaks Sauron's host on the Battle Plain of Dagorlad (S.A. 3434–3441).",
    framing: "landscape",
  },
  "battle-azanulbizar": {
    src: battleAzanulbizarImg,
    alt: "Panoramic watercolor battle painting of the Seven Houses of the Dwarves fighting Orcs in Dimrill Dale before Moria's East Gate",
    caption: "The Seven Houses of the Dwarves clash with Azog's host in Dimrill Dale (T.A. 2799).",
    framing: "landscape",
  },
  "battle-five-armies": {
    src: battleFiveArmiesImg,
    alt: "Panoramic watercolor battle painting of Elves, Dwarves, Men, and Great Eagles holding the snowy slopes of Erebor against Goblins",
    caption: "Elves, Dwarves, Men, and the Great Eagles rally beneath the Lonely Mountain (T.A. 2941).",
    framing: "landscape",
  },
  "skirmish-weathertop": {
    src: skirmishWeathertopImg,
    alt: "Moonlit watercolor illustration of Aragorn wielding firebrands amid the hilltop ruins of Weathertop against five black-robed Nazgûl",
    caption: "Strider drives back five Ringwraiths with firelight atop Amon Sûl (Oct T.A. 3018).",
    framing: "landscape",
  },
  "battle-khazad-dum": {
    src: battleKhazadDumImg,
    alt: "Panoramic watercolor battle painting of Gandalf the Grey raising his glowing staff and Glamdring upon the narrow stone Bridge of Khazad-dûm against Durin's Bane over a fiery abyss while the Fellowship retreats through Moria's halls",
    caption: "Gandalf faces Durin's Bane alone upon the Bridge of Khazad-dûm (Jan 15, T.A. 3019).",
    framing: "landscape",
  },
  "breaking-fellowship": {
    src: breakingFellowshipImg,
    alt: "Watercolor illustration of Boromir sounding the Horn of Gondor amid autumn trees beside the Anduin against advancing Orc raiders",
    caption: "The Horn of Gondor echoes across Parth Galen during the Ambush at Amon Hen (Feb T.A. 3019).",
    framing: "landscape",
  },
  "battle-helms-deep": {
    src: battleHelmsDeepImg,
    alt: "Panoramic watercolor battle painting of Helm's Deep lit by storm and torches as dawn cavalry charge down the eastern ridge",
    caption: "First light breaks over the eastern ridge to turn the siege of the Hornburg (Mar T.A. 3019).",
    framing: "landscape",
  },
  "destruction-isengard": {
    src: destructionIsengardImg,
    alt: "Panoramic watercolor painting of towering Ents tearing down Isengard's ringwall as floodwaters drown the pits around Orthanc",
    caption: "The Ents of Fangorn shatter Isengard's dams and drown Saruman's furnaces (Mar T.A. 3019).",
    framing: "landscape",
  },
  "fall-osgiliath": {
    src: fallOsgiliathImg,
    alt: "Atmospheric watercolor painting of Gondorian rangers defending the shattered stone bridge of Osgiliath under dark clouds",
    caption: "Faramir's garrison contests the ruined crossings of the Anduin under the Dawnless Day.",
    framing: "landscape",
  },
  "battle-pelennor": {
    src: battlePelennorImg,
    alt: "Grand watercolor battle painting of the Rohirrim charging across the Pelennor Fields toward war elephants before Minas Tirith",
    caption: "The Ride of the Rohirrim breaks across the Pelennor Fields at dawn (Mar 15, T.A. 3019).",
    framing: "landscape",
  },
  "battle-morannon": {
    src: battleMorannonImg,
    alt: "Dramatic watercolor battle painting of the Host of the West standing ringed before the iron Black Gate beneath swooping Eagles",
    caption: "The Captains of the West hold the slag-hills before the Black Gate for Frodo's final hour.",
    framing: "landscape",
  },
};

export function getEntityIllustration(
  kind: EntityKind,
  id: string,
): EntityIllustration | undefined {
  const table =
    kind === "location"
      ? LOCATION_ILLUSTRATIONS
      : kind === "character"
        ? CHARACTER_ILLUSTRATIONS
        : BATTLE_ILLUSTRATIONS;
  return Object.hasOwn(table, id) ? table[id] : undefined;
}
