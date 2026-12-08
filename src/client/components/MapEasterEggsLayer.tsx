import { EASTER_EGG_COORDS, SECRET_PUZZLE_COORDS } from "../data/geography.ts";
import type { EasterEggId, Point, RiddlePuzzleId } from "../data/types.ts";
import { createSvgTriggerProps } from "../lib/svgTrigger.ts";

interface MapEasterEggsLayerProps {
  pinScale: number;
  isMoon: boolean;
  isPhial: boolean;
  mountDoomCoords: Point;
  activeEggs: Partial<Record<EasterEggId, boolean>>;
  solvedRiddles: ReadonlySet<RiddlePuzzleId>;
  shouldIgnoreClick: () => boolean;
  onTriggerEgg: (id: EasterEggId) => void;
  onOpenRiddle: (id: RiddlePuzzleId) => void;
}

export function MapEasterEggsLayer({
  pinScale,
  isMoon,
  isPhial,
  mountDoomCoords,
  activeEggs,
  solvedRiddles,
  shouldIgnoreClick,
  onTriggerEgg,
  onOpenRiddle,
}: MapEasterEggsLayerProps) {
  const triggerProps = createSvgTriggerProps(shouldIgnoreClick);

  const durinSolved = solvedRiddles.has("doors-of-durin");
  const gollumSolved = solvedRiddles.has("riddles-in-the-dark");
  const ereborSolved = solvedRiddles.has("erebor-keyhole");
  const dimholtSolved = solvedRiddles.has("dimholt-door");
  const watchersSolved = solvedRiddles.has("cirith-ungol-watchers");

  return (
    <g className="easter-eggs-layer">
      <defs>
        <linearGradient id="aurora-forochel-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#4bf2b5" stopOpacity="0" />
          <stop offset="35%" stopColor="#66ffd0" stopOpacity="0.72" />
          <stop offset="68%" stopColor="#9c7dff" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#9c7dff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g
        transform={`translate(${EASTER_EGG_COORDS.whiteShip.x} ${EASTER_EGG_COORDS.whiteShip.y}) scale(${pinScale})`}
        className={`easter-egg-btn white-ship ${activeEggs.ship ? "is-sailing" : ""}`}
        {...triggerProps("Set sail from Grey Havens on a White Elven Ship", () => onTriggerEgg("ship"))}
      >
        <circle r="11" fill="transparent" />
        <g className="white-ship-hull">
          <path d="M-7 2 C-4 5, 4 5, 7 2 L5 -1 L-5 -1 Z" fill="#fbf5e8" stroke="#364a5e" strokeWidth="1" />
          <path d="M-1 -1 L-1 -9 L5 -3 Z" fill="#ffffff" stroke="#496883" strokeWidth="0.9" />
          <path d="M-8 5 Q0 7 8 5" fill="none" stroke="#9ec3d4" strokeWidth="0.9" />
        </g>
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.bagEndSmoke.x} ${EASTER_EGG_COORDS.bagEndSmoke.y}) scale(${pinScale})`}
        className={`easter-egg-btn bag-end-smoke ${activeEggs.smoke ? "is-puffing" : ""}`}
        {...triggerProps("Blow Old Toby smoke rings above Bag End", () => onTriggerEgg("smoke"))}
      >
        <circle r="8" fill="transparent" />
        <circle cx="0" cy="-2" r="2.2" fill="none" stroke="#9eb3be" strokeWidth="1.1" className="smoke-ring ring-1" />
        <circle cx="3" cy="-8" r="3" fill="none" stroke="#b3c7d1" strokeWidth="1" className="smoke-ring ring-2" />
        <circle cx="-1" cy="-14" r="3.6" fill="none" stroke="#c7d8e0" strokeWidth="0.9" className="smoke-ring ring-3" />
      </g>

      <g
        transform={`translate(${mountDoomCoords.x} ${mountDoomCoords.y}) scale(${pinScale})`}
        className={`easter-egg-btn volcano-caldera ${activeEggs.volcano ? "is-erupting" : ""}`}
        {...triggerProps("Stir the fires of Mount Doom", () => onTriggerEgg("volcano"))}
      >
        <circle r="22" fill="transparent" />
        {activeEggs.volcano && (
          <g pointerEvents="none" className="volcano-sparks">
            <circle cx="-12" cy="-14" r="2.5" fill="#ff7326" />
            <circle cx="10" cy="-18" r="2" fill="#ffd15c" />
            <circle cx="-4" cy="-24" r="2.8" fill="#ff541f" />
            <circle cx="16" cy="-8" r="2.2" fill="#ff8f32" />
            <circle cx="-16" cy="4" r="1.8" fill="#ff541f" />
          </g>
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.eaglesEyrie.x} ${EASTER_EGG_COORDS.eaglesEyrie.y}) scale(${pinScale})`}
        className={`easter-egg-btn eagles-eyrie ${activeEggs.eagles ? "is-soaring" : ""}`}
        {...triggerProps("Summon the Great Eagles of the Misty Mountains", () => onTriggerEgg("eagles"))}
      >
        <circle r="12" fill="transparent" />
        <g className="eagle-pair">
          <path d="M-8 2 Q-4 -4 0 0 Q4 -4 8 2" fill="none" stroke="#422c1b" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M4 -5 Q7 -9 10 -6 Q13 -9 16 -5" fill="none" stroke="#5b3f28" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.morgulBeam.x} ${EASTER_EGG_COORDS.morgulBeam.y}) scale(${pinScale})`}
        className={`easter-egg-btn morgul-crystal ${activeEggs.morgul ? "is-beaming" : ""}`}
        {...triggerProps("Unleash the corpselight beam of Minas Morgul", () => onTriggerEgg("morgul"))}
      >
        <circle r="10" fill="transparent" />
        <polygon
          points="0,-6 3.8,0 0,5 -3.8,0"
          fill="#77e8a1"
          fillOpacity={activeEggs.morgul ? 0.96 : 0.68}
          stroke="#1d4d31"
          strokeWidth="0.9"
          className="morgul-crystal-core"
        />
        {activeEggs.morgul && (
          <g pointerEvents="none">
            <polygon points="-3.5,0 3.5,0 11,-78 -11,-78" fill="url(#morgul-beam-grad)" className="morgul-beam-ray" />
            <circle r="13" fill="none" stroke="#7affb0" strokeWidth="1.4" className="pin-pulse-ring" />
          </g>
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.lothlorienLeaves.x} ${EASTER_EGG_COORDS.lothlorienLeaves.y}) scale(${pinScale})`}
        className={`easter-egg-btn lothlorien-bough ${activeEggs.leaves ? "is-drifting" : ""}`}
        {...triggerProps("Scatter golden mallorn leaves across Lothlórien", () => onTriggerEgg("leaves"))}
      >
        <circle r="10" fill="transparent" />
        <g className="mallorn-bough-sway">
          <path d="M -3 1 Q 0 -6 4 -1 Q 0 5 -3 1 Z" fill="#e2bc54" stroke="#6b4b12" strokeWidth="0.8" />
          <path d="M 2 3 Q 7 -2 8 3 Q 4 6 2 3 Z" fill="#f4d572" stroke="#6b4b12" strokeWidth="0.7" />
        </g>
        {activeEggs.leaves && (
          <g pointerEvents="none">
            <ellipse cx="-2" cy="-4" rx="2.6" ry="1.4" fill="#ffe178" className="mallorn-leaf leaf-1" />
            <ellipse cx="4" cy="-8" rx="2.2" ry="1.2" fill="#f5c64b" className="mallorn-leaf leaf-2" />
            <ellipse cx="9" cy="-2" rx="2.5" ry="1.3" fill="#ffe794" className="mallorn-leaf leaf-3" />
            <ellipse cx="1" cy="-11" rx="2.1" ry="1.1" fill="#e8b841" className="mallorn-leaf leaf-4" />
          </g>
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.isengardFlood.x} ${EASTER_EGG_COORDS.isengardFlood.y}) scale(${pinScale})`}
        className={`easter-egg-btn isengard-sluice ${activeEggs.flood ? "is-flooding" : ""}`}
        {...triggerProps("Break the dams of the Isen to flood Isengard", () => onTriggerEgg("flood"))}
      >
        <circle r="10" fill="transparent" />
        <path
          d="M -6 -1 Q -3 -4 0 -1 T 6 -1 M -5 3 Q -2 0 1 3 T 6 3"
          fill="none"
          stroke="#5ea3bd"
          strokeWidth="1.4"
          strokeLinecap="round"
          className="water-egg-crest"
        />
        {activeEggs.flood && (
          <g pointerEvents="none" transform="translate(-8 -10)">
            <circle r="16" fill="#78c6e0" fillOpacity="0.28" stroke="#d8f4ff" strokeWidth="1.8" className="isen-flood-wave wave-1" />
            <circle r="23" fill="none" stroke="#8ed4eb" strokeWidth="1.5" className="isen-flood-wave wave-2" />
          </g>
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.ereborSmoke.x} ${EASTER_EGG_COORDS.ereborSmoke.y}) scale(${pinScale})`}
        className={`easter-egg-btn erebor-dragon-gate ${activeEggs.dragon ? "is-smoking" : ""}`}
        {...triggerProps("Stir dragon smoke from the Lonely Mountain", () => onTriggerEgg("dragon"))}
      >
        <circle r="10" fill="transparent" />
        <circle cx="0" cy="-0.5" r="2.2" fill="#ff9f45" className="dragon-idle-ember" pointerEvents="none" />
        <path d="M -4 3 L 0 -4 L 4 3 Z" fill="#995125" stroke="#3d1e0c" strokeWidth="0.9" />
        {activeEggs.dragon && (
          <g pointerEvents="none">
            <circle cx="0" cy="-2" r="9" fill="url(#dragon-flame-grad)" />
            <circle cx="-2" cy="-7" r="3" fill="#635349" fillOpacity="0.72" className="dragon-smoke-curl curl-1" />
            <circle cx="3" cy="-13" r="4.2" fill="#7a685c" fillOpacity="0.6" className="dragon-smoke-curl curl-2" />
            <circle cx="-1" cy="-19" r="5" fill="#99877a" fillOpacity="0.46" className="dragon-smoke-curl curl-3" />
          </g>
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.bruinenFord.x} ${EASTER_EGG_COORDS.bruinenFord.y}) scale(${pinScale})`}
        className={`easter-egg-btn bruinen-ford ${activeEggs.bruinen ? "is-surging" : ""}`}
        {...triggerProps("Unleash the Flood of the Bruinen at the Ford", () => onTriggerEgg("bruinen"))}
      >
        <circle r="10" fill="transparent" />
        <path
          d="M-6 0 Q-3 -3 0 0 T6 0"
          fill="none"
          stroke="#7fb9cf"
          strokeWidth="1.4"
          strokeLinecap="round"
          className="water-egg-crest c-2"
        />
        {activeEggs.bruinen && (
          <g pointerEvents="none" className="bruinen-wave-crest">
            <path d="M-10 2 Q-4 -6 2 -1 Q6 -6 11 2" fill="none" stroke="#eef9ff" strokeWidth="2.1" strokeLinecap="round" />
            <circle r="15" fill="#9de2ff" fillOpacity="0.22" stroke="#d9f5ff" strokeWidth="1.4" className="pin-pulse-ring" />
          </g>
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.barrelRiver.x} ${EASTER_EGG_COORDS.barrelRiver.y}) scale(${pinScale})`}
        className={`easter-egg-btn barrel-riders ${activeEggs.barrels ? "is-bobbing" : ""}`}
        {...triggerProps("Send dwarven wine barrels bobbing toward Long Lake", () => onTriggerEgg("barrels"))}
      >
        <circle r="10" fill="transparent" />
        <g className="barrel-fleet">
          <rect x="-5" y="-2.5" width="4.5" height="5" rx="1.2" fill="#8f5b2d" stroke="#2c1708" strokeWidth="0.8" className="barrel-item b-1" />
          <rect x="1.5" y="-1.5" width="4.5" height="5" rx="1.2" fill="#9f6736" stroke="#2c1708" strokeWidth="0.8" className="barrel-item b-2" />
        </g>
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.deadMarshesLights.x} ${EASTER_EGG_COORDS.deadMarshesLights.y}) scale(${pinScale})`}
        className={`easter-egg-btn marshes-lights ${activeEggs.marshes ? "is-glowing" : ""} ${isMoon ? "is-moon-bright" : ""}`}
        {...triggerProps("Stare into the Dead Marshes lights", () => onTriggerEgg("marshes"))}
      >
        <circle r="12" fill="transparent" />
        <circle cx="-4" cy="-2" r="1.8" fill="#8fffcb" fillOpacity={isMoon || activeEggs.marshes ? 0.9 : 0.45} className="marsh-candle c-1" />
        <circle cx="4" cy="2" r="1.7" fill="#7ce2ff" fillOpacity={isMoon || activeEggs.marshes ? 0.9 : 0.4} className="marsh-candle c-2" />
        <circle cx="1" cy="-5" r="1.5" fill="#b4ffdb" fillOpacity={isMoon || activeEggs.marshes ? 0.85 : 0.35} className="marsh-candle c-3" />
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.mirrormereStars.x} ${EASTER_EGG_COORDS.mirrormereStars.y}) scale(${pinScale})`}
        className={`easter-egg-btn mirrormere-tarn ${activeEggs.mirrormere ? "is-glimmering" : ""} ${isMoon ? "is-moon-bright" : ""}`}
        {...triggerProps("Gaze into Kheled-zâram for Durin's Seven Stars", () => onTriggerEgg("mirrormere"))}
      >
        <circle r="10" fill="transparent" />
        <ellipse rx="6.5" ry="3.6" fill="#2d4c66" fillOpacity="0.72" stroke="#8abbe6" strokeWidth="0.9" />
        <path
          d="M-3.5 -0.4 L-0.8 -1 L0 -3.2 L0.8 -1 L3.5 -0.4 L0.8 0.3 L0 2.5 L-0.8 0.3 Z"
          fill="#e8f5ff"
          className="mirrormere-glint"
          pointerEvents="none"
        />
        {(activeEggs.mirrormere || isMoon) && (
          <g pointerEvents="none" className="mirrormere-crown">
            {[-4, -2.6, -1.2, 0, 1.2, 2.6, 4].map((sx, idx) => (
              <circle key={sx} cx={sx} cy={-5 - Math.abs(3 - idx) * 0.7} r="1" fill="#e8f5ff" />
            ))}
          </g>
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.gladdenGlint.x} ${EASTER_EGG_COORDS.gladdenGlint.y}) scale(${pinScale})`}
        className={`easter-egg-btn gladden-glint ${activeEggs.gladden ? "is-glinting" : ""}`}
        {...triggerProps("Search the Gladden Fields for a sunken golden glint", () => onTriggerEgg("gladden"))}
      >
        <circle r="9" fill="transparent" />
        <circle r="2.8" fill="none" stroke="#e6ba4c" strokeWidth="1.2" strokeOpacity={activeEggs.gladden ? 1 : 0.45} className="gladden-ring-core" />
        <path
          d="M0 -5.2 L1.1 -1.1 L5.2 0 L1.1 1.1 L0 5.2 L-1.1 1.1 L-5.2 0 L-1.1 -1.1 Z"
          fill="#fff2b2"
          className="gladden-star-spark"
          pointerEvents="none"
        />
        {activeEggs.gladden && <circle r="10" fill="none" stroke="#ffe580" strokeWidth="1.4" className="pin-pulse-ring" />}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.bombadilWillow.x} ${EASTER_EGG_COORDS.bombadilWillow.y}) scale(${pinScale})`}
        className={`easter-egg-btn bombadil-glade ${activeEggs.bombadil ? "is-singing" : ""}`}
        {...triggerProps("Visit Old Tom Bombadil beside the Withywindle", () => onTriggerEgg("bombadil"))}
      >
        <circle r="10" fill="transparent" />
        <circle r="5.5" fill="#4f7c3c" fillOpacity="0.65" stroke="#f2cf5c" strokeWidth="1" />
        <circle cx="0" cy="-2" r="2" fill="#4f99e8" />
        {activeEggs.bombadil && (
          <text y="-10" textAnchor="middle" className="egg-float-note">
            ♪ Hey dol!
          </text>
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.raurosBoat.x} ${EASTER_EGG_COORDS.raurosBoat.y}) scale(${pinScale})`}
        className={`easter-egg-btn rauros-boat ${activeEggs.rauros ? "is-drifting" : ""}`}
        {...triggerProps("Launch the funeral boat over the Falls of Rauros", () => onTriggerEgg("rauros"))}
      >
        <circle r="9" fill="transparent" />
        <path
          d="M-4.5 0 Q0 3 4.5 0 L2.8 -1.8 L-2.8 -1.8 Z"
          fill="#d9c698"
          stroke="#3c2d19"
          strokeWidth="0.8"
          className="rauros-boat-hull"
        />
        {activeEggs.rauros && (
          <circle cx="0" cy="4" r="9" fill="#d9f4ff" fillOpacity="0.34" className="pin-pulse-ring" />
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.blackArrow.x} ${EASTER_EGG_COORDS.blackArrow.y}) scale(${pinScale})`}
        className={`easter-egg-btn black-arrow-egg ${activeEggs.blackArrow ? "is-firing" : ""}`}
        {...triggerProps("Loose Bard's Black Arrow from Lake-town toward Erebor", () => onTriggerEgg("blackArrow"))}
      >
        <circle r="9" fill="transparent" />
        <path d="M0 4 V-4 M-2 -2 L0 -5 L2 -2" fill="none" stroke="#292320" strokeWidth="1.4" strokeLinecap="round" />
        {activeEggs.blackArrow && (
          <path d="M0 4 V-34" stroke="#ffd878" strokeWidth="1.8" strokeLinecap="round" className="black-arrow-streak" />
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.whiteTree.x} ${EASTER_EGG_COORDS.whiteTree.y}) scale(${pinScale})`}
        className={`easter-egg-btn white-tree-egg ${activeEggs.whiteTree ? "is-blooming" : ""}`}
        {...triggerProps("Bloom the White Tree of Gondor upon the Citadel", () => onTriggerEgg("whiteTree"))}
      >
        <circle r="9" fill="transparent" />
        <circle cx="0" cy="-2.2" r="3.2" fill="#fff9d6" className="white-tree-sheen" pointerEvents="none" />
        <path d="M0 4 V-2 M0 0 L-3 -3 M0 0 L3 -3" fill="none" stroke="#e9eff7" strokeWidth="1.3" strokeLinecap="round" />
        {activeEggs.whiteTree && (
          <g pointerEvents="none" className="white-tree-petals">
            <circle cx="-6" cy="-7" r="1.6" fill="#ffffff" />
            <circle cx="6" cy="-6" r="1.6" fill="#ffffff" />
            <circle cx="0" cy="-11" r="1.8" fill="#ffeaa3" />
          </g>
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.forochelAurora.x} ${EASTER_EGG_COORDS.forochelAurora.y}) scale(${pinScale})`}
        className={`easter-egg-btn forochel-aurora ${activeEggs.aurora ? "is-shimmering" : ""}`}
        {...triggerProps("Shimmer the Northern Lights over the Icebay of Forochel", () => onTriggerEgg("aurora"))}
      >
        <circle r="13" fill="transparent" />
        <path d="M-12 0 Q-4 -6 4 0 T16 -2" fill="none" stroke="#85e0c8" strokeWidth="1.6" strokeOpacity={activeEggs.aurora ? 0.95 : 0.45} className="aurora-idle-arc" />
        {activeEggs.aurora && (
          <path d="M-28 -6 Q0 -18 28 -4 L24 8 Q0 -4 -24 6 Z" fill="url(#aurora-forochel-grad)" className="aurora-ribbon" />
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.wosesDrums.x} ${EASTER_EGG_COORDS.wosesDrums.y}) scale(${pinScale})`}
        className={`easter-egg-btn woses-drums ${activeEggs.woses ? "is-beating" : ""}`}
        {...triggerProps("Sound the drums of Ghân-buri-Ghân in Drúadan Forest", () => onTriggerEgg("woses"))}
      >
        <circle r="9" fill="transparent" />
        <circle r="4.2" fill="#7a4c2d" stroke="#e6ba83" strokeWidth="1" />
        {activeEggs.woses && (
          <circle r="13" fill="none" stroke="#e69e63" strokeWidth="1.5" className="pin-pulse-ring" />
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.moriaWatcher.x} ${EASTER_EGG_COORDS.moriaWatcher.y}) scale(${pinScale})`}
        className={`easter-egg-btn moria-watcher ${activeEggs.watcher ? "is-stirring" : ""}`}
        {...triggerProps("Disturb the Watcher in the Water before Moria", () => onTriggerEgg("watcher"))}
      >
        <circle r="9" fill="transparent" />
        <path
          d="M-4 1 Q-1 -4 1 1 Q3 -4 5 1"
          fill="none"
          stroke="#47665c"
          strokeWidth="1.3"
          strokeLinecap="round"
          className="watcher-ripples"
        />
        {activeEggs.watcher && (
          <circle r="12" fill="none" stroke="#6aa694" strokeWidth="1.4" className="pin-pulse-ring" />
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.dunlandCrebain.x} ${EASTER_EGG_COORDS.dunlandCrebain.y}) scale(${pinScale})`}
        className={`easter-egg-btn dunland-crebain ${activeEggs.crebain ? "is-wheeling" : ""}`}
        {...triggerProps("Spot Crebain from Dunland wheeling over Eriador", () => onTriggerEgg("crebain"))}
      >
        <circle r="10" fill="transparent" />
        <g className="crebain-flock">
          <path d="M-5 1 L-2 -1.5 L1 1 M2 -3 L5 -5.5 L8 -3" fill="none" stroke="#1e1b18" strokeWidth="1.3" strokeLinecap="round" />
        </g>
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.weathertopCampfire.x} ${EASTER_EGG_COORDS.weathertopCampfire.y}) scale(${pinScale})`}
        className={`easter-egg-btn weathertop-campfire ${activeEggs.secondBreakfast ? "is-lit" : ""}`}
        {...triggerProps("Light a Second Breakfast campfire below Weathertop", () => onTriggerEgg("secondBreakfast"))}
      >
        <circle r="9" fill="transparent" />
        <circle r="6" fill="#ff9f45" className="campfire-idle-glow" pointerEvents="none" />
        <path d="M0 -4 C2 -1, 3 1, 0 3.5 C-3 1, -2 -1, 0 -4 Z" fill="#ff8f36" stroke="#5e2108" strokeWidth="0.8" className="campfire-flame" />
        {activeEggs.secondBreakfast && (
          <circle r="11" fill="#ff9f45" fillOpacity="0.26" className="pin-pulse-ring" />
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.ithilienStew.x} ${EASTER_EGG_COORDS.ithilienStew.y}) scale(${pinScale})`}
        className={`easter-egg-btn ithilien-stew ${activeEggs.potatoes ? "is-simmering" : ""}`}
        {...triggerProps("Simmer PO-TA-TOES stew in the woods of Ithilien", () => onTriggerEgg("potatoes"))}
      >
        <circle r="9" fill="transparent" />
        <circle cx="-1" cy="-3.5" r="1.2" fill="#efe6d6" className="stew-steam s-1" pointerEvents="none" />
        <circle cx="1.5" cy="-5.2" r="1.4" fill="#efe6d6" className="stew-steam s-2" pointerEvents="none" />
        <path d="M-4 -1 H4 C4 3, 2 4.5, 0 4.5 C-2 4.5, -4 3, -4 -1 Z" fill="#3b3633" stroke="#d9a559" strokeWidth="0.8" />
        {activeEggs.potatoes && (
          <text y="-8" textAnchor="middle" className="egg-float-note">
            PO-TA-TOES!
          </text>
        )}
      </g>

      <g
        transform={`translate(${SECRET_PUZZLE_COORDS.doorsOfDurin.x} ${SECRET_PUZZLE_COORDS.doorsOfDurin.y}) scale(${pinScale})`}
        className={`secret-rune-pin ${durinSolved ? "is-solved" : ""} ${isMoon ? "is-moon-bright" : ""}`}
        {...triggerProps("Approach the Doors of Durin puzzle", () => onOpenRiddle("doors-of-durin"))}
      >
        <circle r="9" fill="#172336" fillOpacity={isMoon ? 0.92 : 0.72} stroke="#8fc4ff" strokeWidth="1.3" />
        <path
          d="M0 -4.5 L1.3 -1.3 L4.5 0 L1.3 1.3 L0 4.5 L-1.3 1.3 L-4.5 0 L-1.3 -1.3 Z"
          fill={durinSolved ? "#ffe382" : "#cde8ff"}
          className="rune-glyph rune-delay-0"
        />
      </g>

      <g
        transform={`translate(${SECRET_PUZZLE_COORDS.highPassRiddles.x} ${SECRET_PUZZLE_COORDS.highPassRiddles.y}) scale(${pinScale})`}
        className={`secret-rune-pin ${gollumSolved ? "is-solved" : ""}`}
        {...triggerProps("Play Riddles in the Dark beneath the High Pass", () =>
          onOpenRiddle("riddles-in-the-dark"),
        )}
      >
        <circle r="8.5" fill="#211c17" fillOpacity="0.82" stroke="#f0c75a" strokeWidth="1.3" />
        <circle
          r="3.8"
          fill="none"
          stroke={gollumSolved ? "#ffe587" : "#d6b052"}
          strokeWidth="1.6"
          className="rune-glyph rune-delay-1"
        />
      </g>

      <g
        transform={`translate(${SECRET_PUZZLE_COORDS.ereborKeyhole.x} ${SECRET_PUZZLE_COORDS.ereborKeyhole.y}) scale(${pinScale})`}
        className={`secret-rune-pin ${ereborSolved ? "is-solved" : ""} ${isMoon ? "is-moon-bright" : ""}`}
        {...triggerProps("Inspect the Thrush's Keyhole at Erebor's Back Door", () =>
          onOpenRiddle("erebor-keyhole"),
        )}
      >
        <circle r="8.5" fill="#1c222e" fillOpacity={isMoon ? 0.94 : 0.74} stroke="#9ed0ff" strokeWidth="1.3" />
        <g className="rune-glyph rune-delay-2">
          <circle cx="0" cy="-1.2" r="2.1" fill={ereborSolved ? "#ffe587" : "#cfe8ff"} />
          <path d="M-1 0.4 L1 0.4 L1.5 4.2 H-1.5 Z" fill={ereborSolved ? "#ffe587" : "#cfe8ff"} />
        </g>
      </g>

      <g
        transform={`translate(${SECRET_PUZZLE_COORDS.dimholtDoor.x} ${SECRET_PUZZLE_COORDS.dimholtDoor.y}) scale(${pinScale})`}
        className={`secret-rune-pin ${dimholtSolved ? "is-solved" : ""}`}
        {...triggerProps("Approach the Door of the Dimholt beneath Dunharrow", () =>
          onOpenRiddle("dimholt-door"),
        )}
      >
        <circle r="8.5" fill="#122624" fillOpacity="0.84" stroke="#68e8c6" strokeWidth="1.3" />
        <path
          d="M-3 4 V-1 A3 3 0 0 1 3 -1 V4"
          fill="none"
          stroke={dimholtSolved ? "#ffe587" : "#9effe6"}
          strokeWidth="1.4"
          className="rune-glyph rune-delay-3"
        />
      </g>

      <g
        transform={`translate(${SECRET_PUZZLE_COORDS.cirithUngolWatchers.x} ${SECRET_PUZZLE_COORDS.cirithUngolWatchers.y}) scale(${pinScale})`}
        className={`secret-rune-pin ${watchersSolved ? "is-solved" : ""} ${isPhial ? "is-moon-bright" : ""}`}
        {...triggerProps("Challenge the Two Watchers of Cirith Ungol", () =>
          onOpenRiddle("cirith-ungol-watchers"),
        )}
      >
        <circle r="8.5" fill="#1f1524" fillOpacity="0.84" stroke={isPhial ? "#bfe4ff" : "#e3725b"} strokeWidth="1.3" />
        <g className="watcher-eyes">
          <circle cx="-2.2" cy="0" r="1.4" fill={watchersSolved ? "#ffe587" : "#ff997d"} />
          <circle cx="2.2" cy="0" r="1.4" fill={watchersSolved ? "#ffe587" : "#ff997d"} />
        </g>
      </g>
    </g>
  );
}
