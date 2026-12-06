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
