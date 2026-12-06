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
  | "smaug-smoke";

export interface AtlasToast {
  id: number;
  title: string;
  message: string;
  tone?: "gold" | "crimson" | "moon";
}
