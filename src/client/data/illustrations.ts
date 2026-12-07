import battleAzanulbizarImg from "../assets/illustrations/battles/battle-azanulbizar.jpg";
import battleFiveArmiesImg from "../assets/illustrations/battles/battle-five-armies.jpg";
import battleHelmsDeepImg from "../assets/illustrations/battles/battle-helms-deep.jpg";
import battleLastAllianceImg from "../assets/illustrations/battles/battle-last-alliance.jpg";
import battleMorannonImg from "../assets/illustrations/battles/battle-morannon.jpg";
import battlePelennorImg from "../assets/illustrations/battles/battle-pelennor.jpg";
import breakingFellowshipImg from "../assets/illustrations/battles/breaking-fellowship.jpg";
import destructionIsengardImg from "../assets/illustrations/battles/destruction-isengard.jpg";
import fallOsgiliathImg from "../assets/illustrations/battles/fall-osgiliath.jpg";
import skirmishWeathertopImg from "../assets/illustrations/battles/skirmish-weathertop.jpg";
import aragornImg from "../assets/illustrations/characters/aragorn.jpg";
import frodoImg from "../assets/illustrations/characters/frodo.jpg";
import gandalfImg from "../assets/illustrations/characters/gandalf.jpg";
import gimliImg from "../assets/illustrations/characters/gimli.jpg";
import legolasImg from "../assets/illustrations/characters/legolas.jpg";
import sauronImg from "../assets/illustrations/characters/sauron.jpg";
import edorasImg from "../assets/illustrations/cities/edoras.jpg";
import hobbitonImg from "../assets/illustrations/cities/hobbiton.jpg";
import minasTirithImg from "../assets/illustrations/cities/minas-tirith.jpg";
import moriaImg from "../assets/illustrations/cities/moria.jpg";
import mountDoomImg from "../assets/illustrations/cities/mount-doom.jpg";
import rivendellImg from "../assets/illustrations/cities/rivendell.jpg";
import type { EntityIllustration, EntityKind } from "./types.ts";

export const LOCATION_ILLUSTRATIONS: Record<string, EntityIllustration> = {
  hobbiton: {
    src: hobbitonImg,
    alt: "Watercolor illustration of Hobbiton in the Shire with round green smial doors, stone bridge, and the Party Tree at golden hour",
    caption: "Bag End and the green hills of the Westfarthing at golden hour.",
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
  "mount-doom": {
    src: mountDoomImg,
    alt: "Watercolor illustration of the volcanic cone of Mount Doom glowing with crimson fissures above the ash plains of Gorgoroth",
    caption: "Orodruin, the Mountain of Fire, brooding over the plateau of Gorgoroth.",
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
  sauron: {
    src: sauronImg,
    alt: "Painterly bookplate portrait of Sauron in blackened spiked iron armor emerging from ash and crimson firelight",
    caption: "The Dark Lord of Mordor, maker of the One Ring.",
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
