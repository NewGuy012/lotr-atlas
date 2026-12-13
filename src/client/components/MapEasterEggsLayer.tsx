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
  suppressTriggers?: boolean;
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
  suppressTriggers = false,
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
    <g className="easter-eggs-layer" pointerEvents={suppressTriggers ? "none" : undefined}>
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
          <g pointerEvents="none">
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
        />
        {activeEggs.morgul && (
          <g pointerEvents="none">
            <polygon points="-3.5,0 3.5,0 11,-78 -11,-78" fill="url(#morgul-beam-grad)" className="morgul-beam-ray" />
          </g>
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.lothlorienLeaves.x} ${EASTER_EGG_COORDS.lothlorienLeaves.y}) scale(${pinScale})`}
        className={`easter-egg-btn lothlorien-bough ${activeEggs.leaves ? "is-drifting" : ""}`}
        {...triggerProps("Scatter golden mallorn leaves across Lothlórien", () => onTriggerEgg("leaves"))}
      >
        <circle r="10" fill="transparent" />
        <path d="M -3 1 Q 0 -6 4 -1 Q 0 5 -3 1 Z" fill="#e2bc54" stroke="#6b4b12" strokeWidth="0.8" />
        <path d="M 2 3 Q 7 -2 8 3 Q 4 6 2 3 Z" fill="#f4d572" stroke="#6b4b12" strokeWidth="0.7" />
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
        />
        {activeEggs.bruinen && (
          <g pointerEvents="none" className="bruinen-wave-crest">
            <path d="M-10 2 Q-4 -6 2 -1 Q6 -6 11 2" fill="none" stroke="#eef9ff" strokeWidth="2.1" strokeLinecap="round" />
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
          <rect x="-5" y="-2.5" width="4.5" height="5" rx="1.2" fill="#8f5b2d" stroke="#2c1708" strokeWidth="0.8" />
          <rect x="1.5" y="-1.5" width="4.5" height="5" rx="1.2" fill="#9f6736" stroke="#2c1708" strokeWidth="0.8" />
        </g>
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.deadMarshesLights.x} ${EASTER_EGG_COORDS.deadMarshesLights.y}) scale(${pinScale})`}
        className={`easter-egg-btn marshes-lights ${activeEggs.marshes ? "is-glowing" : ""} ${isMoon ? "is-moon-bright" : ""}`}
        {...triggerProps("Stare into the Dead Marshes lights", () => onTriggerEgg("marshes"))}
      >
        <circle r="12" fill="transparent" />
        <circle cx="-4" cy="-2" r="1.8" fill="#8fffcb" fillOpacity={isMoon || activeEggs.marshes ? 0.9 : 0.45} className="marsh-candle" />
        <circle cx="4" cy="2" r="1.7" fill="#7ce2ff" fillOpacity={isMoon || activeEggs.marshes ? 0.9 : 0.4} className="marsh-candle" />
        <circle cx="1" cy="-5" r="1.5" fill="#b4ffdb" fillOpacity={isMoon || activeEggs.marshes ? 0.85 : 0.35} className="marsh-candle" />
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.mirrormereStars.x} ${EASTER_EGG_COORDS.mirrormereStars.y}) scale(${pinScale})`}
        className={`easter-egg-btn mirrormere-tarn ${activeEggs.mirrormere ? "is-glimmering" : ""} ${isMoon ? "is-moon-bright" : ""}`}
        {...triggerProps("Gaze into Kheled-zâram for Durin's Seven Stars", () => onTriggerEgg("mirrormere"))}
      >
        <circle r="10" fill="transparent" />
        <ellipse rx="6.5" ry="3.6" fill="#2d4c66" fillOpacity="0.72" stroke="#8abbe6" strokeWidth="0.9" />
        {(activeEggs.mirrormere || isMoon) && (
          <g pointerEvents="none">
            <path
              d="M-3.5 -0.4 L-0.8 -1 L0 -3.2 L0.8 -1 L3.5 -0.4 L0.8 0.3 L0 2.5 L-0.8 0.3 Z"
              fill="#e8f5ff"
            />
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
        <circle r="2.8" fill="none" stroke="#e6ba4c" strokeWidth="1.2" strokeOpacity={activeEggs.gladden ? 1 : 0.45} />
        {activeEggs.gladden && (
          <path
            d="M0 -5.2 L1.1 -1.1 L5.2 0 L1.1 1.1 L0 5.2 L-1.1 1.1 L-5.2 0 L-1.1 -1.1 Z"
            fill="#fff2b2"
            pointerEvents="none"
          />
        )}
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
        />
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
        <path d="M-12 0 Q-4 -6 4 0 T16 -2" fill="none" stroke="#85e0c8" strokeWidth="1.6" strokeOpacity={activeEggs.aurora ? 0.95 : 0.45} />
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
        />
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
        <path d="M0 -4 C2 -1, 3 1, 0 3.5 C-3 1, -2 -1, 0 -4 Z" fill="#ff8f36" stroke="#5e2108" strokeWidth="0.8" className="campfire-flame" />
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.ithilienStew.x} ${EASTER_EGG_COORDS.ithilienStew.y}) scale(${pinScale})`}
        className={`easter-egg-btn ithilien-stew ${activeEggs.potatoes ? "is-simmering" : ""}`}
        {...triggerProps("Simmer PO-TA-TOES stew in the woods of Ithilien", () => onTriggerEgg("potatoes"))}
      >
        <circle r="9" fill="transparent" />
        <path d="M-4 -1 H4 C4 3, 2 4.5, 0 4.5 C-2 4.5, -4 3, -4 -1 Z" fill="#3b3633" stroke="#d9a559" strokeWidth="0.8" />
        {activeEggs.potatoes && (
          <text y="-8" textAnchor="middle" className="egg-float-note">
            PO-TA-TOES!
          </text>
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.sunkenNumenor.x} ${EASTER_EGG_COORDS.sunkenNumenor.y}) scale(${pinScale})`}
        className={`easter-egg-btn sunken-numenor ${activeEggs.numenor ? "is-rising" : ""} ${isMoon ? "is-moon-bright" : ""}`}
        {...triggerProps("Gaze into Belegaer for the sunken Star-isle of Númenor", () => onTriggerEgg("numenor"))}
      >
        <circle r="9.5" fill="transparent" />
        <polygon
          points="0,-7 1.8,-2.1 7,-2.1 2.8,1.2 4.4,6.4 0,3.2 -4.4,6.4 -2.8,1.2 -7,-2.1 -1.8,-2.1"
          fill="#7fb6c4"
          fillOpacity={isMoon || activeEggs.numenor ? 0.5 : 0.24}
          stroke="#d4f1ff"
          strokeOpacity={isMoon || activeEggs.numenor ? 0.92 : 0.45}
          strokeWidth="0.85"
        />
        {(isMoon || activeEggs.numenor) && (
          <circle cx="0" cy="0" r="1.4" fill="#eefaff" pointerEvents="none" />
        )}
        {activeEggs.numenor && (
          <g pointerEvents="none">
            <circle r="12" fill="none" stroke="#c8ecff" strokeWidth="1.3" className="numenor-wave" />
          </g>
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.romennaBay.x} ${EASTER_EGG_COORDS.romennaBay.y}) scale(${pinScale})`}
        className={`easter-egg-btn sunken-romenna ${activeEggs.romennaBay ? "is-beacon-lit" : ""} ${isMoon ? "is-moon-bright" : ""}`}
        {...triggerProps("Inspect Rómenna & the East Bay of Númenor (off-map, on the Star-Isle)", () =>
          onTriggerEgg("romennaBay"),
        )}
      >
        <circle r="8" fill="transparent" />
        <path
          d="M-3.4 2.6 C-1.4 4.1, 1.4 4.1, 3.4 2.6"
          fill="none"
          stroke="#e8c87a"
          strokeOpacity={isMoon || activeEggs.romennaBay ? 0.95 : 0.62}
          strokeWidth="1.05"
          strokeLinecap="round"
        />
        <path
          d="M-0.4 1.6 L-0.4 -4.4 L3.4 -1.1 Z"
          fill="#9cd8eb"
          fillOpacity={isMoon || activeEggs.romennaBay ? 0.72 : 0.42}
          stroke="#eaf8ff"
          strokeOpacity={isMoon || activeEggs.romennaBay ? 0.96 : 0.62}
          strokeWidth="0.7"
          strokeLinejoin="round"
        />
        <circle
          cx="-0.4"
          cy="-4.8"
          r={activeEggs.romennaBay ? 1.5 : 1.05}
          fill="#ffe699"
          fillOpacity={isMoon || activeEggs.romennaBay ? 0.98 : 0.72}
          pointerEvents="none"
        />
        {activeEggs.romennaBay && (
          <circle r="9.5" fill="none" stroke="#f2d282" strokeWidth="1.15" className="numenor-wave" pointerEvents="none" />
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.prancingPony.x} ${EASTER_EGG_COORDS.prancingPony.y}) scale(${pinScale})`}
        className={`easter-egg-btn prancing-pony ${activeEggs.prancingPony ? "is-swinging" : ""}`}
        {...triggerProps("Knock at the Sign of the Prancing Pony in Bree", () => onTriggerEgg("prancingPony"))}
      >
        <circle r="9" fill="transparent" />
        <path d="M-5 -4 H5" fill="none" stroke="#422c1b" strokeWidth="1.2" strokeLinecap="round" />
        <g className="pony-sign-board">
          <rect x="-4" y="-3.5" width="8" height="6.5" rx="1" fill="#5c361a" stroke="#f0c766" strokeWidth="0.9" />
          <path d="M-1.8 1.5 Q-0.5 -1.5 1.8 -0.4 Q0.6 0.5 1.4 1.8" fill="none" stroke="#ffe49e" strokeWidth="1.1" strokeLinecap="round" />
        </g>
        {activeEggs.prancingPony && (
          <circle cx="0" cy="0" r="9.5" fill="#ffb84d" fillOpacity="0.22" pointerEvents="none" />
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.beornTracks.x} ${EASTER_EGG_COORDS.beornTracks.y}) scale(${pinScale})`}
        className={`easter-egg-btn beorn-tracks ${activeEggs.beornTracks ? "is-stalking" : ""}`}
        {...triggerProps("Follow Beorn's Great Bear tracks beside the Carrock", () => onTriggerEgg("beornTracks"))}
      >
        <circle r="10" fill="transparent" />
        <g fill="#422a19" fillOpacity={activeEggs.beornTracks ? 0.95 : 0.65}>
          <ellipse cx="-2.4" cy="1.8" rx="2.1" ry="1.6" />
          <circle cx="-4" cy="-0.4" r="0.7" />
          <circle cx="-2.4" cy="-0.8" r="0.7" />
          <circle cx="-0.8" cy="-0.4" r="0.7" />
          <ellipse cx="3" cy="-2.2" rx="2" ry="1.5" />
          <circle cx="1.6" cy="-4.3" r="0.65" />
          <circle cx="3.1" cy="-4.7" r="0.65" />
          <circle cx="4.5" cy="-4.2" r="0.65" />
        </g>
        {activeEggs.beornTracks && (
          <g pointerEvents="none" fill="#ffd98a">
            <circle cx="-3" cy="3" r="1.4" className="bear-paw paw-1" />
            <circle cx="3" cy="-2" r="1.5" className="bear-paw paw-2" />
            <circle cx="9" cy="-7" r="1.6" className="bear-paw paw-3" />
          </g>
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.stoneTrolls.x} ${EASTER_EGG_COORDS.stoneTrolls.y}) scale(${pinScale})`}
        className={`easter-egg-btn stone-trolls ${activeEggs.stoneTrolls ? "is-petrifying" : ""} ${isMoon ? "is-moon-bright" : ""}`}
        {...triggerProps("Spy on the Three Stone Trolls in the Trollshaws", () => onTriggerEgg("stoneTrolls"))}
      >
        <circle r="10" fill="transparent" />
        <g
          fill={!isMoon && activeEggs.stoneTrolls ? "#b5b2a8" : "#5e574c"}
          stroke="#2c261f"
          strokeWidth="0.85"
        >
          <path d="M-6 3.5 C-6 0, -4.8 -2, -3.4 -2 C-2 -2, -1 0, -1 3.5 Z" />
          <path d="M-2 3.5 C-2 -0.8, -0.8 -3.5, 0.8 -3.5 C2.4 -3.5, 3.4 -0.8, 3.4 3.5 Z" />
          <path d="M2.4 3.5 C2.4 0.5, 3.5 -1.4, 4.8 -1.4 C6 -1.4, 7 0.5, 7 3.5 Z" />
        </g>
        {isMoon && (
          <circle cx="0.6" cy="4.2" r={activeEggs.stoneTrolls ? 2.4 : 1.5} fill="#ff9e42" pointerEvents="none" />
        )}
        {activeEggs.stoneTrolls && !isMoon && (
          <g pointerEvents="none">
            <polygon points="-9,-14 -3,-14 4,4 -4,4" fill="#ffe794" fillOpacity="0.58" className="troll-dawn-ray" />
            <text y="-9" textAnchor="middle" className="egg-float-note">
              Dawn!
            </text>
          </g>
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.fangornEnts.x} ${EASTER_EGG_COORDS.fangornEnts.y}) scale(${pinScale})`}
        className={`easter-egg-btn fangorn-ents ${activeEggs.fangornEnts ? "is-striding" : ""}`}
        {...triggerProps("Rouse the walking Ents of Fangorn Forest", () => onTriggerEgg("fangornEnts"))}
      >
        <circle r="10" fill="transparent" />
        <g className="ent-boughs" stroke="#3c2a19" strokeWidth="1" strokeLinecap="round">
          <path d="M-2.5 4.5 L-1.5 -1 M-1.5 -1 L-4.5 -3.5 M-1.5 -1 L1 -4.2 M-2.5 4.5 L-4.2 5.5 M-2.5 4.5 L-0.8 5.5" fill="none" />
          <circle cx="-1.8" cy="-3.6" r="2.2" fill="#4f7438" fillOpacity="0.88" stroke="none" />
          <path d="M3 4.5 L3.5 0 M3.5 0 L1.8 -2.4 M3.5 0 L5.4 -2.2" fill="none" />
          <circle cx="3.6" cy="-2.2" r="1.8" fill="#638c45" fillOpacity="0.86" stroke="none" />
        </g>
        {activeEggs.fangornEnts && (
          <text y="-9" textAnchor="middle" className="egg-float-note">
            Hoom, hom!
          </text>
        )}
      </g>

      <g
        transform={`translate(${EASTER_EGG_COORDS.mirkwoodFeast.x} ${EASTER_EGG_COORDS.mirkwoodFeast.y}) scale(${pinScale})`}
        className={`easter-egg-btn mirkwood-feast ${activeEggs.mirkwoodFeast ? "is-darkened" : ""}`}
        {...triggerProps("Step toward the Mirkwood Elven feast-lights", () => onTriggerEgg("mirkwoodFeast"))}
      >
        <circle r="10" fill="transparent" />
        <g className="feast-lanterns">
          <circle cx="-4" cy="1" r="1.7" fill={activeEggs.mirkwoodFeast ? "#231f1a" : "#ffd86e"} stroke="#5c4215" strokeWidth="0.7" className="feast-lantern" />
          <circle cx="0.5" cy="-2.5" r="1.9" fill={activeEggs.mirkwoodFeast ? "#231f1a" : "#ffe68a"} stroke="#5c4215" strokeWidth="0.7" className="feast-lantern" />
          <circle cx="4.5" cy="1.5" r="1.6" fill={activeEggs.mirkwoodFeast ? "#231f1a" : "#ffd25e"} stroke="#5c4215" strokeWidth="0.7" className="feast-lantern" />
        </g>
        {activeEggs.mirkwoodFeast && (
          <text y="-8" textAnchor="middle" className="egg-float-note">
            Out!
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
        <circle cx="0" cy="-1.2" r="2.1" fill={ereborSolved ? "#ffe587" : "#cfe8ff"} />
        <path d="M-1 0.4 L1 0.4 L1.5 4.2 H-1.5 Z" fill={ereborSolved ? "#ffe587" : "#cfe8ff"} />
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
        <circle cx="-2.2" cy="0" r="1.4" fill={watchersSolved ? "#ffe587" : "#ff997d"} />
        <circle cx="2.2" cy="0" r="1.4" fill={watchersSolved ? "#ffe587" : "#ff997d"} />
      </g>
    </g>
  );
}
