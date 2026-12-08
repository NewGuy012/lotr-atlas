import { isInsideMordor } from "../data/geography.ts";
import { LOCATION_BY_ID } from "../data/lore.ts";
import type { Point } from "../data/types.ts";

/** Scale bar ratio defined on the atlas cartouche: 100 Middle-earth miles ≈ 68 SVG units. */
const MAP_UNITS_PER_100_MILES = 68;
const MILES_PER_MAP_UNIT = 100 / MAP_UNITS_PER_100_MILES;
const HOBBITON_COORDS = LOCATION_BY_ID.get("hobbiton")!.coords;
const MOUNT_DOOM_COORDS = LOCATION_BY_ID.get("mount-doom")!.coords;

export interface DividerWaypoint {
  x: number;
  y: number;
  label?: string;
  locationId?: string;
}

interface DividerLeg {
  index: number;
  from: DividerWaypoint;
  to: DividerWaypoint;
  mid: Point;
  units: number;
  miles: number;
  leagues: number;
}

interface DividerMeasurement {
  legs: DividerLeg[];
  totalUnits: number;
  totalMiles: number;
  totalLeagues: number;
  hobbitDays: number;
  rangerDays: number;
  shadowfaxDays: number;
  eagleHours: number;
  secondBreakfasts: number;
  crossesMistyMountains: boolean;
  entersMordor: boolean;
  crossesBelegaer: boolean;
  isQuestBenchmark: boolean;
  advisoryTitle: string;
  advisoryNote: string;
}

function isInMistyMountainsBand(pt: Point): boolean {
  return pt.x >= 746 && pt.x <= 804 && pt.y >= 170 && pt.y <= 575;
}

function isOnBelegaer(pt: Point): boolean {
  return pt.x < 225;
}

function isNearPoint(a: Point, b: Point, tolerance = 24): boolean {
  return Math.hypot(a.x - b.x, a.y - b.y) <= tolerance;
}

/** Measures multi-segment Brass Dividers paths in miles, Númenórean leagues, and lore travel times. */
export function measureDividerPath(waypoints: readonly DividerWaypoint[]): DividerMeasurement {
  const legs: DividerLeg[] = [];
  let totalUnits = 0;
  let crossesMistyMountains = false;
  let entersMordor = false;
  let crossesBelegaer = false;

  for (let i = 1; i < waypoints.length; i++) {
    const from = waypoints[i - 1]!;
    const to = waypoints[i]!;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const units = Math.hypot(dx, dy);
    const miles = units * MILES_PER_MAP_UNIT;
    totalUnits += units;

    legs.push({
      index: i,
      from,
      to,
      mid: { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 },
      units,
      miles,
      leagues: miles / 3,
    });

    const samples = 24;
    for (let s = 0; s <= samples; s++) {
      const t = s / samples;
      const sample: Point = { x: from.x + dx * t, y: from.y + dy * t };
      if (isInsideMordor(sample)) entersMordor = true;
      if (isOnBelegaer(sample)) crossesBelegaer = true;
      if (isInMistyMountainsBand(sample)) {
        const minX = Math.min(from.x, to.x);
        const maxX = Math.max(from.x, to.x);
        if (minX < 765 && maxX > 785) crossesMistyMountains = true;
      }
    }
  }

  const totalMiles = totalUnits * MILES_PER_MAP_UNIT;
  const totalLeagues = totalMiles / 3;
  const hobbitDays = totalMiles / 14;
  const rangerDays = totalMiles / 30;
  const shadowfaxDays = totalMiles / 75;
  const eagleHours = totalMiles / 10;
  const secondBreakfasts = totalMiles >= 1 ? Math.max(1, Math.round(hobbitDays)) : 0;

  const first = waypoints[0];
  const last = waypoints[waypoints.length - 1];
  const isQuestBenchmark = Boolean(
    first &&
      last &&
      ((isNearPoint(first, HOBBITON_COORDS) && isNearPoint(last, MOUNT_DOOM_COORDS)) ||
        (isNearPoint(first, MOUNT_DOOM_COORDS) && isNearPoint(last, HOBBITON_COORDS))),
  );

  let advisoryTitle = "Clear Shire-Road Reckoning";
  let advisoryNote =
    waypoints.length < 2
      ? "Click another landmark or point on Middle-earth to measure leagues and marching days."
      : "Well-trod roads and open plains—keep an eye out for Black Riders and second breakfast stops.";

  if (isQuestBenchmark) {
    advisoryTitle = "The Road Goes Ever On";
    advisoryNote =
      "Bag End to Orodruin: ~1,350 miles as the Eagle flies, or ~1,779 miles walking the long winding Fellowship road.";
  } else if (entersMordor) {
    advisoryTitle = "One Does Not Simply Walk Into Mordor";
    advisoryNote =
      "Its black gates are guarded by more than Orcs—your line crosses ash plains under the Lidless Eye.";
  } else if (crossesBelegaer) {
    advisoryTitle = "Passage of the Sundering Seas";
    advisoryNote =
      "No road reaches west of Lindon; only Círdan's white swan-ships sail the Straight Road into Belegaer.";
  } else if (crossesMistyMountains) {
    advisoryTitle = "Over the Misty Mountains Cold";
    advisoryNote =
      "Straight flight crosses Hithaeglir's snowy passes—take the High Pass, Redhorn Gate, or Khazad-dûm below.";
  }

  return {
    legs,
    totalUnits,
    totalMiles,
    totalLeagues,
    hobbitDays,
    rangerDays,
    shadowfaxDays,
    eagleHours,
    secondBreakfasts,
    crossesMistyMountains,
    entersMordor,
    crossesBelegaer,
    isQuestBenchmark,
    advisoryTitle,
    advisoryNote,
  };
}
