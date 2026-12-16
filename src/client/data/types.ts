export interface Point {
  x: number;
  y: number;
}

export type Faction =
  | "shire"
  | "elves"
  | "dwarves"
  | "rohan"
  | "gondor"
  | "free-peoples"
  | "shadow";

export type LocationKind =
  | "capital"
  | "fortress"
  | "haven"
  | "settlement"
  | "ruin"
  | "landmark";

export interface Location {
  id: string;
  name: string;
  sindarinName?: string;
  region: string;
  faction: Faction;
  kind: LocationKind;
  coords: Point;
  ruler: string;
  founded: string;
  summary: string;
  secondAgeOrigin?: string;
  thirdAgeSignificance: string;
  aftermath?: string;
  quote?: string;
  highlights: string[];
}

export interface Character {
  id: string;
  name: string;
  title: string;
  race: string;
  faction: Faction;
  homeLocationId: string;
  eraActive: string;
  summary: string;
  secondAgeOrigin?: string;
  thirdAgeRole: string;
  aftermath?: string;
  quote: string;
  locationIds: string[];
  battleIds: string[];
  timelineId?: TimelineEraId;
}

export interface Battle {
  id: string;
  name: string;
  date: string;
  theater: string;
  locationId: string;
  coords: Point;
  belligerents: {
    freePeoples: string;
    shadow: string;
  };
  commanders: string[];
  outcome: string;
  summary: string;
  significance: string;
  aftermath?: string;
  characterIds: string[];
}

export type EntityKind = "location" | "character" | "battle";
export type NumenorTabId = "history" | "lineage";
export type ChronicleIllustrationKind = EntityKind | "quest" | "numenor" | "storybook";
export type CodexTab = "all" | "locations" | "characters" | "battles" | "timelines" | "ages";

type AgeId = "elder-days" | "numenor" | "second-age" | "third-age" | "fourth-age";

interface AgePartyEntry {
  realm: string;
  leaders: string;
  role: string;
  side?: "shadow";
}

export interface AgeChronicle {
  id: AgeId;
  eraSpan: string;
  title: string;
  subtitle: string;
  roleLabel: string;
  summary: string;
  transitionNote: string;
  parties?: AgePartyEntry[];
  timelineEraId?: TimelineEraId;
  opensNumenorTab?: NumenorTabId;
  opensStorybook?: boolean;
  actionLabel: string;
  secondaryActionLabel?: string;
  searchKeywords?: string[];
  highlightLocationIds: string[];
  illustrationKind: ChronicleIllustrationKind;
  illustrationId: string;
}

export interface NumenorChapter {
  id: string;
  roman: string;
  eraSpan: string;
  title: string;
  subtitle: string;
  summary: string;
  bridgeNote: string;
  illustrationId: string;
  quote?: string;
  link?: { label: string; selection: NonNullable<Selection> };
}

export interface NumenorHeirloom {
  id: string;
  name: string;
  origin: string;
  thirdAgeFate: string;
  link?: NonNullable<Selection>;
}

type LineageBranch = "root" | "trunk" | "arnor" | "gondor" | "reunited";

export interface LineageMilestone {
  id: string;
  branch: LineageBranch;
  name: string;
  epithet: string;
  dates: string;
  realm: string;
  summary: string;
  bridgeNote: string;
  illustrationKind?: ChronicleIllustrationKind;
  illustrationId?: string;
  links: Array<{ label: string; selection: NonNullable<Selection> }>;
}

export interface EntityIllustration {
  src: string;
  alt: string;
  caption: string;
  framing: "landscape" | "portrait";
}

export type Selection =
  | { kind: "location"; id: string }
  | { kind: "character"; id: string }
  | { kind: "battle"; id: string }
  | null;

export type MapLens = "parchment" | "moon" | "ring" | "phial" | "wards";

export type MapAtmosphere =
  | "clear"
  | "dawnless-day"
  | "caradhras-snow"
  | "helms-deep-storm"
  | "lorien-starlight";

type TimelineScope = "era" | "journey";

export type TimelineEraId =
  | "last-alliance"
  | "war-of-the-ring"
  | "kings-peace"
  | "bilbo-thorin"
  | "frodo-sam"
  | "three-hunters"
  | "gandalf"
  | "merry-pippin";
export type TimelineMarkerKind =
  | "elves"
  | "men"
  | "dwarves"
  | "hobbits"
  | "wizard"
  | "shadow";
export type TimelinePartyId =
  | "frodo-sam"
  | "three-hunters"
  | "gandalf"
  | "merry-pippin"
  | "bilbo-thorin"
  | "high-elves"
  | "silvan-elves"
  | "men-arnor"
  | "men-gondor"
  | "durins-folk"
  | "sauron-host"
  | "elessar-arwen"
  | "gandalf-peace"
  | "shire-return"
  | "elven-keepers"
  | "legolas-ithilien"
  | "gimli-dwarves";
export type TimelineSpeed = 0.5 | 1 | 2 | 4;
export type TimelinePartyStatus = "active" | "split" | "fallen" | "captive" | "triumph";

export interface TimelineKeyframe {
  day: number;
  coords: Point;
  locationId?: string;
  status: TimelinePartyStatus;
  statusTag?: string;
  note: string;
}

export interface TimelineTrack {
  id: TimelinePartyId;
  name: string;
  shortLabel: string;
  kind: TimelineMarkerKind;
  kindLabel: string;
  color: string;
  badge: string;
  keyframes: TimelineKeyframe[];
}

export interface TimelineMilestone {
  day: number;
  label: string;
  title: string;
  shortTitle?: string;
  chapter?: string;
  battleId?: string;
  locationId?: string;
  note: string;
}

export interface TimelineBattlePeak {
  battleId: string;
  name: string;
  coords: Point;
  peakDay: number;
  windowDays: number;
}

export interface TimelinePartyState {
  id: TimelinePartyId;
  name: string;
  shortLabel: string;
  kind: TimelineMarkerKind;
  kindLabel: string;
  color: string;
  badge: string;
  point: Point;
  trailPath: string;
  status: TimelinePartyStatus;
  statusTag?: string;
  note: string;
}

export interface TimelineBattleFlare {
  battleId: string;
  name: string;
  coords: Point;
  intensity: number;
}

export interface TimelineSnapshot {
  eraId: TimelineEraId;
  cartoucheLabel: string;
  day: number;
  dateLabel: string;
  headline: string;
  activeMilestone: TimelineMilestone | null;
  parties: TimelinePartyState[];
  battleFlares: TimelineBattleFlare[];
  shadowSpread: number;
  dawnRadiance: number;
  beaconWaveProgress: number;
  eagleFlightProgress: number;
}

export interface TimelineEraConfig {
  id: TimelineEraId;
  scope: TimelineScope;
  title: string;
  subtitle: string;
  span: string;
  roleLabel: string;
  travelers: string;
  summary: string;
  characterIds: string[];
  crestFaction: Faction;
  cartoucheLabel: string;
  maxDay: number;
  milestoneWindow: number;
  partySectionTitle: string;
  overviewNote: string;
  tracks: TimelineTrack[];
  milestones: TimelineMilestone[];
  battlePeaks: TimelineBattlePeak[];
  playbackBands: ReadonlyArray<readonly [maxDayExclusive: number, ratePerSec: number]>;
  headlineBands: ReadonlyArray<readonly [maxDayExclusive: number, text: string]>;
  formatDate: (day: number) => string;
  evaluateAtmosphere: (day: number) => {
    shadowSpread: number;
    dawnRadiance: number;
    beaconWaveProgress: number;
    eagleFlightProgress: number;
  };
}

export type QuestCampaignId =
  | "ring-goes-south"
  | "three-hunters"
  | "there-and-back-again"
  | "last-alliance"
  | "eye-of-barad-dur";

export interface QuestStats {
  hope: number;
  stealth: number;
  shadow: number;
}

export type QuestFlag =
  | "hasPhial"
  | "sparedGollum"
  | "gandalfSurvived"
  | "keptFellowship"
  | "hasMoonLetters"
  | "hasSting"
  | "hasOneRing"
  | "hasArkenstone"
  | "lakeAlliance"
  | "smaugWeakness"
  | "savedByEagles"
  | "gandalfWhite"
  | "rohanUnbroken"
  | "palantirChallenge"
  | "oathbreakersBound"
  | "corsairFleet"
  | "durinAlliance"
  | "silvanAccord"
  | "elrondCounsel"
  | "narsilUnbroken"
  | "anarionSpared"
  | "orthancPact"
  | "morgulWound"
  | "palantirDeceit"
  | "northernFront"
  | "orodruinGuard";

export interface QuestCampaignMeta {
  id: QuestCampaignId;
  title: string;
  subtitle: string;
  crestFaction: Faction;
  startNodeId: string;
  initialStats: QuestStats;
  meterLabels: {
    hope: string;
    stealth: string;
    shadow: string;
  };
  nodes: QuestNode[];
}

type QuestEndingTone = "golden" | "bittersweet" | "cautionary" | "shadow";

interface QuestOutcomeCheck {
  requiresFlag?: QuestFlag;
  minHope?: number;
  minStealth?: number;
  maxShadow?: number;
  successNodeId: string;
  fallbackNodeId: string;
}

export interface QuestChoice {
  id: string;
  label: string;
  hint: string;
  targetCoords: Point;
  targetLabel: string;
  delta: Partial<QuestStats>;
  setFlags?: QuestFlag[];
  requiresFlag?: QuestFlag;
  forbidFlag?: QuestFlag;
  nextNodeId?: string;
  outcome?: QuestOutcomeCheck;
}

interface QuestEnding {
  id: string;
  title: string;
  subtitle: string;
  tone: QuestEndingTone;
  badge: string;
  epilogue: string;
  quote: string;
}

export interface QuestNode {
  id: string;
  act: string;
  title: string;
  locationId?: string;
  coords: Point;
  illustrationKind?: EntityKind | "quest";
  illustrationId?: string;
  prose: string;
  quote?: string;
  choices: QuestChoice[];
  ending?: QuestEnding;
}

export type RiddlePuzzleId =
  | "doors-of-durin"
  | "riddles-in-the-dark"
  | "erebor-keyhole"
  | "dimholt-door"
  | "cirith-ungol-watchers";

interface BattleManeuver {
  id: string;
  label: string;
  side: "free" | "shadow" | "ally";
  kind: "advance" | "flank" | "siege" | "hold" | "fleet";
  path: string;
}

interface BattleTacticPhase {
  step: number;
  title: string;
  summary: string;
  maneuvers: BattleManeuver[];
}

export interface BattleTactic {
  battleId: string;
  focusCoords: Point;
  focusScale: number;
  phases: BattleTacticPhase[];
}

export type PalantirId =
  | "tower-hills"
  | "annuminas"
  | "amon-sul"
  | "orthanc"
  | "osgiliath"
  | "minas-anor"
  | "minas-ithil";

export interface PalantirStone {
  id: PalantirId;
  name: string;
  locationLabel: string;
  keeper: string;
  status: string;
  coords: Point;
  linkedIds: PalantirId[];
  visions: string[];
  perilous?: boolean;
}

export type BattleSide = "free" | "shadow";
export type BattleFactionTag =
  | "gondor"
  | "rohan"
  | "elves"
  | "dwarves"
  | "free-peoples"
  | "shadow";
export type BattleArchetype = "infantry" | "archers" | "cavalry" | "heavy";
export type BattleStance = "aggressive" | "battle" | "defensive";
export type BattleAbilityId = "horn" | "shield-wall";
export type BattlePowerId = "heal-ring" | "arrow-volley";
type BattlePhase = "briefing" | "playing" | "victory" | "defeat";
export type BattleSpeed = 0.5 | 1 | 2;
export type BattleObjectiveMode = "defend" | "assault" | "survive";
export type BattleTerrainTheme = "meadow" | "night" | "mountain" | "ash" | "flood";

export type BattleUnitVisualKind =
  | "gondor-infantry"
  | "gondor-archer"
  | "ranger-archer"
  | "rohan-infantry"
  | "rohan-archer"
  | "rohan-cavalry"
  | "gandalf-foot"
  | "gandalf-mounted"
  | "elf-infantry"
  | "elf-archer"
  | "dwarf-infantry"
  | "dwarf-heavy"
  | "dwarf-cavalry"
  | "dale-infantry"
  | "hobbit-watch"
  | "firebrand"
  | "hero-ranger"
  | "hero-champion"
  | "ent"
  | "ent-hurler"
  | "huorn"
  | "eagle"
  | "orc-infantry"
  | "goblin-infantry"
  | "orc-archer"
  | "uruk-pike"
  | "uruk-crossbow"
  | "uruk-berserker"
  | "haradrim-archer"
  | "easterling-archer"
  | "dunland-infantry"
  | "warg-rider"
  | "troll"
  | "balrog"
  | "nazgul-foot"
  | "nazgul-mounted"
  | "witch-king"
  | "grond"
  | "sapper"
  | "raft"
  | "mumakil"
  | "fell-beast"
  | "siege-ladder"
  | "beorn"
  | "warship"
  | "oathbreakers"
  | "escort-hobbits";

export type BattleUnitTrait =
  | "flying"
  | "cleave"
  | "siege-breaker"
  | "armor-pierce"
  | "fire-bane"
  | "anti-cavalry"
  | "dread-aura"
  | "siege-engine"
  | "sapper"
  | "raft"
  | "trample"
  | "escort"
  | "ladder"
  | "spectral"
  | "warship";

export type BattleHeroSkillId =
  | "tide-breaker"
  | "aiglos-sweep"
  | "narsil-cleave"
  | "sun-lance"
  | "mattock-slam"
  | "oakenshield-bulwark"
  | "orcrist-charge"
  | "bear-maul"
  | "firebrand-sweep"
  | "staff-anor"
  | "shatter-bridge"
  | "piercing-line"
  | "anduril-cleave"
  | "horn-taunt"
  | "hornburg-sally"
  | "dawn-flash"
  | "root-quake"
  | "ithilien-snipe"
  | "rohirrim-charge"
  | "kings-standard"
  | "for-frodo"
  | "white-radiance"
  | "sauron-ring-pulse"
  | "azog-cleave"
  | "bolg-breaker"
  | "morgul-lunge"
  | "balrog-whip"
  | "lurtz-snipe"
  | "uruk-rampage"
  | "orthanc-vent"
  | "morgul-smash"
  | "angmar-swoop"
  | "lidless-terror";

export type BattleHeroSkillEffectKind =
  | "radial-slam"
  | "line-pierce"
  | "arc-cleave"
  | "dash-charge"
  | "taunt-bulwark"
  | "rally-aura"
  | "shatter-bridge";

export interface BattleHeroSkillSpec {
  id: BattleHeroSkillId;
  label: string;
  hotkey: "Q";
  effectKind: BattleHeroSkillEffectKind;
  effectSummary: string;
  description: string;
  banner: string;
  radius: number;
  damage: number;
  cooldownSec: number;
  soundCue: BattleSoundCue;
  fireBane?: boolean;
  armorPierce?: boolean;
  rekindlesBrazier?: boolean;
  shattersSauronShield?: boolean;
}

export interface BattleUnitProfile {
  factionLabel: string;
  visual: BattleUnitVisualKind;
  portraitSrc: string;
  portraitAlt: string;
  wargear: string;
  specialTrait: string;
  isHero?: boolean;
  heroSkillId?: BattleHeroSkillId;
  traits?: readonly BattleUnitTrait[];
  attackScale?: number;
  speedScale?: number;
  rangeScale?: number;
  cooldownScale?: number;
}

type BattleOrder =
  | { kind: "hold" }
  | { kind: "move"; target: Point }
  | { kind: "attack"; targetId: string }
  | { kind: "attack-objective" }
  | { kind: "attack-structure"; structureId: string };

export interface BattleCompany {
  id: string;
  name: string;
  shortName: string;
  side: BattleSide;
  faction: BattleFactionTag;
  archetype: BattleArchetype;
  unitProfileId: string;
  visual: BattleUnitVisualKind;
  isHero: boolean;
  isBoss?: boolean;
  heroSkillId?: BattleHeroSkillId;
  heroSkillCooldownSec: number;
  tauntTimerSec: number;
  trampleCooldownSec: number;
  traits: BattleUnitTrait[];
  attackScale: number;
  speedScale: number;
  rangeScale: number;
  cooldownScale: number;
  stance: BattleStance;
  x: number;
  y: number;
  facing: number;
  hp: number;
  maxHp: number;
  soldiers: number;
  maxSoldiers: number;
  radius: number;
  selected: boolean;
  order: BattleOrder;
  cooldownTimer: number;
  hitFlashTimer: number;
  attackLungeTimer: number;
  underAttackTimer: number;
  chargeDistance: number;
  dreadTimerSec: number;
  inspiredTimerSec: number;
  blindedTimerSec: number;
  slowTimerSec: number;
  ambushReady: boolean;
  soldierOffsets: Point[];
  disembarkSpawn?: Omit<BattleCompanySpawn, "x" | "y" | "facing">;
}

export type BattleProjectileStyle =
  | "arrow"
  | "elven-arrow"
  | "bolt"
  | "boulder"
  | "firebrand"
  | "ballista";

interface BattleProjectile {
  side: BattleSide;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  targetId: string;
  progress: number;
  durationSec: number;
  damage: number;
  attackerArchetype: BattleArchetype;
  style?: BattleProjectileStyle;
  armorPierce?: boolean;
  siegeBreaker?: boolean;
  fireBane?: boolean;
  fromPos?: Point;
}

interface BattleVisualFx {
  kind:
    | "ripple"
    | "clash"
    | "slash"
    | "cleave-arc"
    | "gaze-beam"
    | "impact-dust"
    | "impact-ember"
    | "impact-spark"
    | "horn-wave"
    | "gate-hit"
    | "spawn"
    | "heal-ring"
    | "volley-rain"
    | "charge-dust"
    | "shockwave"
    | "fire-zone"
    | "flood-wave"
    | "dread-pulse"
    | "breach-blast"
    | "eagle-dive"
    | "hero-beam"
    | "line-bolt"
    | "ground-cracks"
    | "ghost-tide"
    | "oil-splash"
    | "bridge-rubble"
    | "bat-swirl";
  x: number;
  y: number;
  ageSec: number;
  durationSec: number;
  radius?: number;
  color?: string;
  angle?: number;
  originX?: number;
  originY?: number;
}

export interface BattleFallenAnim {
  x: number;
  y: number;
  visual: BattleUnitVisualKind;
  side: BattleSide;
  faction: BattleFactionTag;
  facing: number;
  ageSec: number;
  durationSec: number;
}

export type BattleDecalKind = "scorch" | "crater" | "arrows" | "fallen-banner" | "flood-wash";

export interface BattleGroundDecal {
  kind: BattleDecalKind;
  x: number;
  y: number;
  radius: number;
  angle: number;
  createdAtSec: number;
  color?: string;
  seed: number;
}

export type BattleAbilityEffectKind =
  | "surge"
  | "fortify"
  | "fire-aura"
  | "shockwave"
  | "dread-howl"
  | "frenzy"
  | "stealth-ambush";

export type BattlePowerEffectKind =
  | "heal-ring"
  | "dark-rally"
  | "arrow-volley"
  | "siege-boulders"
  | "fire-zone"
  | "eagle-swoop"
  | "dread-miasma"
  | "pierce-barrage"
  | "naval-broadside"
  | "summon-reinforcement"
  | "bridge-collapse"
  | "bat-blind"
  | "oathbreaker-sweep"
  | "boiling-oil"
  | "cloak-sprint"
  | "fell-swoop"
  | "stoke-fire"
  | "shield-charge";

export type BattleSoundCue =
  | "battle-horn"
  | "battle-shield"
  | "battle-volley"
  | "battle-heal"
  | "battle-dread"
  | "battle-breach"
  | "battle-flood"
  | "battle-victory"
  | "battle-defeat"
  | "battle-hero"
  | "battle-roar"
  | "battle-bridge"
  | "battle-ghost";

export interface BattleAbilityState {
  id: BattleAbilityId;
  label: string;
  hotkey: "1" | "2";
  effectKind: BattleAbilityEffectKind;
  effectSummary: string;
  description: string;
  banner: string;
  durationSec: number;
  cooldownSec: number;
  activeRemainingSec: number;
  cooldownRemainingSec: number;
}

export interface BattleAbilityOverride {
  label: string;
  description: string;
  banner: string;
  effectKind?: BattleAbilityEffectKind;
  effectSummary?: string;
  durationSec?: number;
  cooldownSec?: number;
}

export interface BattlePowerState {
  id: BattlePowerId;
  label: string;
  hotkey: "3" | "4";
  effectKind: BattlePowerEffectKind;
  effectSummary: string;
  description: string;
  banner: string;
  radius: number;
  damage: number;
  cooldownSec: number;
  cooldownRemainingSec: number;
  summonSpawn?: Omit<BattleCompanySpawn, "x" | "y" | "facing">;
}

export interface BattlePowerOverride {
  label: string;
  description: string;
  banner: string;
  effectKind?: BattlePowerEffectKind;
  effectSummary?: string;
  radius?: number;
  damage?: number;
  cooldownSec?: number;
  summonSpawn?: Omit<BattleCompanySpawn, "x" | "y" | "facing">;
}

export interface BattleCompanySpawn {
  id: string;
  name: string;
  shortName: string;
  side: BattleSide;
  faction: BattleFactionTag;
  archetype: BattleArchetype;
  unitProfileId: string;
  isHero?: boolean;
  isBoss?: boolean;
  heroSkillId?: BattleHeroSkillId;
  traits?: readonly BattleUnitTrait[];
  attackScale?: number;
  speedScale?: number;
  rangeScale?: number;
  cooldownScale?: number;
  x: number;
  y: number;
  facing: number;
  hpScale?: number;
  soldiers?: number;
  initialTarget?: Point;
  disembarkSpawn?: Omit<BattleCompanySpawn, "x" | "y" | "facing">;
}

interface BattleObjective {
  mode: BattleObjectiveMode;
  label: string;
  x: number;
  y: number;
  radius: number;
  maxHp?: number;
  surviveSec?: number;
  holdZone?: boolean;
}

interface BattleWallArc {
  points: Point[];
  dashed?: boolean;
  fill?: "west" | "east" | "closed";
}

interface BattleTerrainLabel {
  text: string;
  x: number;
  y: number;
  rotate?: number;
  tone?: "water";
}

export type BattleTerrainZoneKind =
  | "high-ground"
  | "cover"
  | "mire"
  | "firelight"
  | "hazard"
  | "rampart";

export interface BattleTerrainZone {
  id: string;
  kind: BattleTerrainZoneKind;
  label: string;
  x: number;
  y: number;
  rx: number;
  ry: number;
  linkedStructureId?: string;
  active?: boolean;
  affectsSide?: BattleSide | "both";
  expiresAtSec?: number;
  breachUnlockIds?: string[];
}

export interface BattleBarrier {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "chasm" | "river" | "wall" | "cliff";
  crossings: Point[];
  breachId?: string;
  collapseId?: string;
}

interface BattleTerrainSpec {
  theme: BattleTerrainTheme;
  waterPolys?: Point[][];
  wallArcs?: BattleWallArc[];
  roads?: Point[][];
  contours?: Point[][];
  labels?: BattleTerrainLabel[];
  barriers?: BattleBarrier[];
  zones?: BattleTerrainZone[];
}

export interface BattleStructureSpec {
  id: string;
  label: string;
  kind: "dam" | "brazier" | "bridge-keystone";
  side: BattleSide;
  x: number;
  y: number;
  radius: number;
  maxHp: number;
}

export interface BattleStructureState extends BattleStructureSpec {
  hp: number;
  destroyed: boolean;
  hitFlashTimer: number;
}

export interface BattleControlPointSpec {
  id: string;
  label: string;
  x: number;
  y: number;
  radius: number;
  initialOwner: BattleSide | "neutral";
}

export interface BattleControlPointState extends BattleControlPointSpec {
  owner: BattleSide | "neutral";
  progress: number;
}

export type BattleAiDoctrine =
  | "siege-escort"
  | "flank-ambush"
  | "chokepoint-press"
  | "encircle"
  | "skirmish-kite";

export type BattleSetPieceKind =
  | "gwathlo-pincer"
  | "last-alliance-dread"
  | "azanulbizar-duel"
  | "five-armies-spurs"
  | "weathertop-firelight"
  | "khazad-dum-bridge"
  | "amon-hen-ambush"
  | "helms-deep-breach"
  | "isengard-dam"
  | "osgiliath-rafts"
  | "pelennor-grond"
  | "morannon-gaze";

export interface BattleEnemyAbilitySpec {
  id: string;
  label: string;
  banner: string;
  effectKind: BattlePowerEffectKind | "dread-howl" | "sauron-gaze";
  radius: number;
  damage: number;
  windupSec: number;
  cooldownSec: number;
  soundCue?: BattleSoundCue;
}

export interface BattleTelegraph {
  id: string;
  label: string;
  side: BattleSide;
  effectKind: BattlePowerEffectKind | "dread-howl" | "sauron-gaze";
  x: number;
  y: number;
  radius: number;
  damage: number;
  elapsedSec: number;
  durationSec: number;
}

export interface BattleCallout {
  text: string;
  x: number;
  y: number;
  ageSec: number;
  durationSec: number;
  color: string;
}

export type BattleLightingMode =
  | "day"
  | "dawnless"
  | "dusk"
  | "night-firelight"
  | "cavern-magma"
  | "storm-dawn"
  | "volcanic";

export interface BattleEscortSpec {
  companyId: string;
  label: string;
  waypoints: Point[];
  destination: Point;
  destinationRadius: number;
  requireGuardianRadius?: number;
}

export interface BattleScenario {
  id: string;
  title: string;
  dateLabel: string;
  theater: string;
  battleStyleTag: string;
  lighting?: BattleLightingMode;
  briefing: string;
  shadowBriefing?: string;
  victoryTitle: string;
  victoryEpilogue: string;
  defeatTitle: string;
  defeatEpilogue: string;
  shadowVictoryTitle?: string;
  shadowVictoryEpilogue?: string;
  shadowDefeatTitle?: string;
  shadowDefeatEpilogue?: string;
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
  objective: BattleObjective;
  escort?: BattleEscortSpec;
  phase2TriggerSec: number;
  phase2EarlyKillSec: number;
  phase2Banner: string;
  phase3TriggerSec?: number;
  phase3Banner?: string;
  phase3SoundCue?: BattleSoundCue;
  setPiece: BattleSetPieceKind;
  twistSummary: string;
  shadowTwistSummary: string;
  aiDoctrine: Record<BattleSide, BattleAiDoctrine>;
  enemyAbilitySpecs?: Record<BattleSide, BattleEnemyAbilitySpec>;
  structures?: BattleStructureSpec[];
  controlPoints?: BattleControlPointSpec[];
  abilityOverrides?: Partial<Record<BattleAbilityId, BattleAbilityOverride>>;
  powerOverrides?: Partial<Record<BattlePowerId, BattlePowerOverride>>;
  shadowAbilityOverrides?: Partial<Record<BattleAbilityId, BattleAbilityOverride>>;
  shadowPowerOverrides?: Partial<Record<BattlePowerId, BattlePowerOverride>>;
  startingCompanies: BattleCompanySpawn[];
  phase2Companies: BattleCompanySpawn[];
  phase3Companies?: BattleCompanySpawn[];
  terrain: BattleTerrainSpec;
}

interface BattleStatsSummary {
  freeKilledSoldiers: number;
  shadowKilledSoldiers: number;
  freeCompaniesLost: number;
  shadowCompaniesRouted: number;
  flankHits: number;
  chargeHits: number;
  powersUsed: number;
}

export interface BattleActiveHazard {
  id: string;
  kind: "fire" | "miasma";
  affectsSide: BattleSide;
  x: number;
  y: number;
  radius: number;
  dps: number;
  remainingSec: number;
}

export interface BattleState {
  playerSide: BattleSide;
  phase: BattlePhase;
  paused: boolean;
  speed: BattleSpeed;
  elapsedSec: number;
  objectiveHp: number;
  objectiveMaxHp: number;
  phase2Triggered: boolean;
  phase3Triggered: boolean;
  bannerText: string | null;
  bannerTimerSec: number;
  companies: BattleCompany[];
  projectiles: BattleProjectile[];
  effects: BattleVisualFx[];
  decals: BattleGroundDecal[];
  fallenAnims: BattleFallenAnim[];
  structures: BattleStructureState[];
  controlPoints: BattleControlPointState[];
  activeBreaches: string[];
  collapsedBridges: string[];
  dynamicHazards: BattleActiveHazard[];
  telegraphs: BattleTelegraph[];
  callouts: BattleCallout[];
  soundQueue: BattleSoundCue[];
  setPieceFlags: Record<string, boolean>;
  setPieceTimers: Record<string, number>;
  cameraShakeTimerSec: number;
  cameraShakeIntensity: number;
  enemyAbilityCooldownSec: number;
  abilities: Record<BattleAbilityId, BattleAbilityState>;
  powers: Record<BattlePowerId, BattlePowerState>;
  stats: BattleStatsSummary;
}

export interface AtlasToast {
  id: number;
  title: string;
  message: string;
  tone?: "gold" | "crimson" | "moon";
  actionLabel?: string;
  onAction?: () => void;
}

export type EasterEggId =
  | "ship"
  | "volcano"
  | "compass"
  | "smoke"
  | "eagles"
  | "morgul"
  | "leaves"
  | "flood"
  | "dragon"
  | "bruinen"
  | "barrels"
  | "marshes"
  | "mirrormere"
  | "gladden"
  | "bombadil"
  | "rauros"
  | "blackArrow"
  | "whiteTree"
  | "aurora"
  | "woses"
  | "watcher"
  | "crebain"
  | "secondBreakfast"
  | "potatoes"
  | "scaleBar"
  | "numenor"
  | "romennaBay"
  | "prancingPony"
  | "beornTracks"
  | "stoneTrolls"
  | "fangornEnts"
  | "mirkwoodFeast"
  | "blueWizards"
  | "dorwinionBarge"
  | "haradOliphaunts"
  | "corsairsUmbar"
  | "dolAmrothSwan"
  | "nurnenFields"
  | "carnDumCrown"
  | "witheredHeathDrake"
  | "annuminasStar"
  | "tharbadBridge"
  | "tolMorwen"
  | "entwivesGardens"
  | "shadowfaxRohan"
  | "caradhrasStorm"
  | "barrowDowns"
  | "titleCartouche";

export type MapComboId =
  | "ring-bombadil"
  | "ring-bruinen"
  | "ring-second-breakfast"
  | "ring-bag-end"
  | "ring-seat-of-seeing"
  | "ring-horn-gondor"
  | "black-arrow-smaug"
  | "moon-erebor-keyhole"
  | "moon-sunken-numenor"
  | "moon-stone-trolls"
  | "phial-cirith-ungol"
  | "dimholt-oathbreakers"
  | "eagles-mordor-meme"
  | "beacons-dark-sky"
  | "moon-blue-wizards"
  | "moon-tol-morwen"
  | "ring-carn-dum"
  | "entwives-song"
  | "swan-meets-corsairs"
  | "caradhras-blizzard"
  | "barrow-bombadil";

export interface RingOfPowerNode {
  id: string;
  name: string;
  bearer: string;
  fate: string;
  coords: Point;
  kind: "three" | "seven" | "nine" | "one";
}

export interface RealmWardField {
  id: string;
  side: "elven" | "shadow";
  coords: Point;
  radius: number;
}

export interface SeatOfSeeingSector {
  id: string;
  compass: string;
  title: string;
  vision: string;
}

export interface OathbreakerStation {
  id: string;
  name: string;
  coords: Point;
}

export interface GreatHornSpec {
  id: string;
  name: string;
  holder: string;
  coords: Point;
  waveRadius: number;
  tone: "gold" | "silver" | "shire";
  quote: string;
}

export interface DwarvenDelving {
  id: string;
  name: string;
  kindred: string;
  status: string;
  treasure: string;
  coords: Point;
  linkedIds: string[];
}

export interface PhialCreatureSpec {
  id: string;
  name: string;
  kind: "spider" | "wight" | "balrog" | "watcher" | "uruk" | "shadow";
  home: Point;
}

export interface PhialShrineSpec {
  id: string;
  name: string;
  coords: Point;
}

export type RedBookChapterId = "ages" | "war-table" | "lore-quests" | "living-map";

export type RedBookStampId =
  | "last-alliance"
  | "third-age-wayfarer"
  | "fourth-age-dawn"
  | "free-captain"
  | "shadow-commander"
  | "war-master"
  | "fate-chronicler"
  | "riddle-master"
  | "palantir-seer"
  | "beacons-lit"
  | "sky-watcher"
  | "wonder-seeker";

export type RedBookActionKind =
  | "timeline-last-alliance"
  | "codex-locations"
  | "timeline-kings-peace"
  | "battle-free"
  | "battle-shadow"
  | "quest"
  | "riddle"
  | "palantiri"
  | "beacons"
  | "sky-lens"
  | "easter-egg-hint";

export interface RedBookProgress {
  visitedLocations: string[];
  followedRoutes: TimelineEraId[];
  freeBattleWins: string[];
  shadowBattleWins: string[];
  gazedPalantiri: PalantirId[];
  usedLenses: Array<Exclude<MapLens, "parchment">>;
  usedAtmospheres: Array<Exclude<MapAtmosphere, "clear">>;
  triggeredEggs: EasterEggId[];
  discoveredCombos: MapComboId[];
  litBeacons: boolean;
}

export type StorybookVolumeId =
  | "two-trees-silmarils"
  | "beren-luthien"
  | "children-of-hurin"
  | "fall-of-gondolin"
  | "voyage-of-earendil"
  | "akallabeth-numenor";

export type StorybookPalette =
  | "valinor-gold"
  | "doriath-emerald"
  | "hurin-crimson"
  | "gondolin-ivory"
  | "earendil-starlight"
  | "numenor-sea";

export interface StorybookEchoLink {
  label: string;
  selection?: NonNullable<Selection>;
  openNumenorTab?: NumenorTabId;
}

export interface StorybookSpread {
  id: string;
  roman: string;
  eyebrow: string;
  title: string;
  locationLine: string;
  illustrationKind: ChronicleIllustrationKind;
  illustrationId: string;
  paragraphs: readonly [string, string];
  quote: string;
  echoLinks?: StorybookEchoLink[];
}

export interface StorybookVolume {
  id: StorybookVolumeId;
  roman: string;
  title: string;
  subtitle: string;
  eraLabel: string;
  palette: StorybookPalette;
  coverIllustrationKind: ChronicleIllustrationKind;
  coverIllustrationId: string;
  epigraph: string;
  spreads: StorybookSpread[];
}

export interface StorybookProgress {
  bookmarks: Partial<Record<StorybookVolumeId, number>>;
  completed: StorybookVolumeId[];
}
