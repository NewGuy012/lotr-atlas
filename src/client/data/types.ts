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
  thirdAgeRole: string;
  aftermath?: string;
  quote: string;
  locationIds: string[];
  battleIds: string[];
  routeId?: string;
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

export interface RouteStop {
  title: string;
  date: string;
  coords: Point;
  locationId?: string;
  chapter: string;
  note: string;
}

export interface JourneyRoute {
  id: string;
  name: string;
  travelers: string;
  era: string;
  color: string;
  summary: string;
  characterIds: string[];
  stops: RouteStop[];
}

export type EntityKind = "location" | "character" | "battle";
export type CodexTab = "locations" | "characters" | "battles" | "routes";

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

export type MapLens = "parchment" | "moon" | "ring";

export type TimelinePartyId = "frodo-sam" | "three-hunters" | "gandalf" | "merry-pippin";
export type TimelineSpeed = 1 | 2 | 4;
export type TimelineEventKind = "milestone" | "battle" | "shadow" | "dawn" | "beacons";
export type TimelinePartyStatus = "active" | "split" | "fallen" | "captive" | "triumph";

export interface TimelineKeyframe {
  day: number;
  coords: Point;
  locationId?: string;
  status: TimelinePartyStatus;
  note: string;
}

export interface TimelineTrack {
  id: TimelinePartyId;
  name: string;
  shortLabel: string;
  color: string;
  badge: string;
  keyframes: TimelineKeyframe[];
}

export interface TimelineMilestone {
  day: number;
  label: string;
  title: string;
  shortTitle?: string;
  kind: TimelineEventKind;
  battleId?: string;
  locationId?: string;
  note: string;
}

export interface TimelinePartyState {
  id: TimelinePartyId;
  name: string;
  shortLabel: string;
  color: string;
  badge: string;
  point: Point;
  headingDeg: number;
  trailPath: string;
  status: TimelinePartyStatus;
  note: string;
  locationId?: string;
}

export interface TimelineBattleFlare {
  battleId: string;
  name: string;
  coords: Point;
  intensity: number;
}

export interface TimelineSnapshot {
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

export type QuestCampaignId = "ring-goes-south" | "there-and-back-again";

export interface QuestStats {
  hope: number;
  stealth: number;
  shadow: number;
}

export type QuestFlag =
  | "hasPhial"
  | "sparedGollum"
  | "gandalfSurvived"
  | "oathbreakers"
  | "keptFellowship"
  | "hasMoonLetters"
  | "hasSting"
  | "hasOneRing"
  | "hasArkenstone"
  | "lakeAlliance"
  | "smaugWeakness"
  | "savedByEagles";

export interface QuestCampaignMeta {
  id: QuestCampaignId;
  title: string;
  subtitle: string;
  startNodeId: string;
  initialStats: QuestStats;
  meterLabels: {
    hope: string;
    stealth: string;
    shadow: string;
  };
  nodes: QuestNode[];
}

export type QuestEndingTone = "golden" | "bittersweet" | "cautionary" | "shadow";

export interface QuestOutcomeCheck {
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

export interface QuestEnding {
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
  illustrationKind?: EntityKind;
  illustrationId?: string;
  prose: string;
  quote?: string;
  choices: QuestChoice[];
  ending?: QuestEnding;
}

export type RiddlePuzzleId = "doors-of-durin" | "riddles-in-the-dark";

export interface BattleManeuver {
  id: string;
  label: string;
  side: "free" | "shadow" | "ally";
  kind: "advance" | "flank" | "siege" | "hold" | "fleet";
  path: string;
}

export interface BattleTacticPhase {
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

export type SoundEffectKind =
  | "parchment"
  | "beacon"
  | "rohan-horn"
  | "volcano"
  | "ship"
  | "compass"
  | "eagles"
  | "smoke"
  | "durin-open"
  | "riddle-correct"
  | "riddle-wrong"
  | "quest-choice"
  | "ending-victory"
  | "ending-shadow"
  | "tactic-phase"
  | "palantir-gaze"
  | "palantir-eye"
  | "morgul-beam"
  | "mallorn-leaves"
  | "ent-flood"
  | "smaug-smoke"
  | "battle-order"
  | "sword-clash"
  | "bow-volley"
  | "gate-impact";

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
export type BattlePhase = "briefing" | "playing" | "victory" | "defeat";
export type BattleSpeed = 1 | 2;
export type BattleObjectiveMode = "defend" | "assault" | "survive";
export type BattleTerrainTheme = "meadow" | "night" | "mountain" | "ash" | "flood";

export type BattleUnitVisualKind =
  | "gondor-infantry"
  | "gondor-archer"
  | "ranger-archer"
  | "rohan-infantry"
  | "rohan-cavalry"
  | "gandalf-mounted"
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
  | "nazgul-foot"
  | "nazgul-mounted"
  | "witch-king";

export interface BattleUnitProfile {
  id: string;
  name: string;
  factionLabel: string;
  side: BattleSide;
  archetype: BattleArchetype;
  visual: BattleUnitVisualKind;
  portraitSrc: string;
  portraitAlt: string;
  wargear: string;
  specialTrait: string;
  isHero?: boolean;
}

export type BattleOrder =
  | { kind: "hold" }
  | { kind: "move"; target: Point }
  | { kind: "attack"; targetId: string }
  | { kind: "attack-objective" };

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
  chargeDistance: number;
  isReinforcement: boolean;
  soldierOffsets: Point[];
}

export interface BattleProjectile {
  id: number;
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
}

export interface BattleVisualFx {
  id: number;
  kind:
    | "ripple"
    | "clash"
    | "horn-wave"
    | "gate-hit"
    | "spawn"
    | "heal-ring"
    | "volley-rain"
    | "charge-dust";
  x: number;
  y: number;
  ageSec: number;
  durationSec: number;
  radius?: number;
  color?: string;
}

export interface BattleAbilityState {
  id: BattleAbilityId;
  label: string;
  hotkey: "1" | "2";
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
  effectSummary?: string;
  description: string;
  banner: string;
}

export interface BattlePowerState {
  id: BattlePowerId;
  label: string;
  hotkey: "3" | "4";
  effectSummary: string;
  description: string;
  banner: string;
  radius: number;
  cooldownSec: number;
  cooldownRemainingSec: number;
}

export interface BattlePowerOverride {
  label: string;
  effectSummary?: string;
  description: string;
  banner: string;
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
  x: number;
  y: number;
  facing: number;
  hpScale?: number;
  soldiers?: number;
  initialTarget?: Point;
}

export interface BattleObjective {
  mode: BattleObjectiveMode;
  label: string;
  x: number;
  y: number;
  radius: number;
  maxHp?: number;
  surviveSec?: number;
}

export interface BattleWallArc {
  points: Point[];
  dashed?: boolean;
  fill?: "west" | "east" | "closed";
}

export interface BattleTerrainLabel {
  text: string;
  x: number;
  y: number;
  rotate?: number;
  tone?: "ink" | "water";
}

export interface BattleTerrainSpec {
  theme: BattleTerrainTheme;
  waterPolys?: Point[][];
  wallArcs?: BattleWallArc[];
  roads?: Point[][];
  contours?: Point[][];
  labels?: BattleTerrainLabel[];
}

export interface BattleScenario {
  id: string;
  battleId: string;
  title: string;
  dateLabel: string;
  theater: string;
  briefing: string;
  victoryTitle: string;
  victoryEpilogue: string;
  defeatTitle: string;
  defeatEpilogue: string;
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
  objective: BattleObjective;
  phase2TriggerSec: number;
  phase2EarlyKillSec: number;
  phase2Banner: string;
  abilityOverrides?: Partial<Record<BattleAbilityId, BattleAbilityOverride>>;
  powerOverrides?: Partial<Record<BattlePowerId, BattlePowerOverride>>;
  startingCompanies: BattleCompanySpawn[];
  phase2Companies: BattleCompanySpawn[];
  terrain: BattleTerrainSpec;
}

export interface BattleStatsSummary {
  freeKilledSoldiers: number;
  shadowKilledSoldiers: number;
  freeCompaniesLost: number;
  shadowCompaniesRouted: number;
}

export interface BattleState {
  scenarioId: string;
  phase: BattlePhase;
  paused: boolean;
  speed: BattleSpeed;
  elapsedSec: number;
  objectiveHp: number;
  objectiveMaxHp: number;
  phase2Triggered: boolean;
  bannerText: string | null;
  bannerTimerSec: number;
  companies: BattleCompany[];
  projectiles: BattleProjectile[];
  effects: BattleVisualFx[];
  abilities: Record<BattleAbilityId, BattleAbilityState>;
  powers: Record<BattlePowerId, BattlePowerState>;
  pendingSfx: SoundEffectKind[];
  sfxCooldowns: Record<string, number>;
  nextEntityId: number;
  stats: BattleStatsSummary;
}

export interface AtlasToast {
  id: number;
  title: string;
  message: string;
  tone?: "gold" | "crimson" | "moon";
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
  | "dragon";
