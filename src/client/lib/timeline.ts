import {
  TIMELINE_BATTLE_PEAKS,
  TIMELINE_MAX_DAY,
  TIMELINE_MILESTONES,
  TIMELINE_MONTH_SEGMENTS,
  TIMELINE_START_DAY,
  TIMELINE_TRACKS,
} from "../data/timeline.ts";
import type {
  Point,
  TimelineBattleFlare,
  TimelineKeyframe,
  TimelineMilestone,
  TimelinePartyState,
  TimelineSnapshot,
  TimelineTrack,
} from "../data/types.ts";
import { clamp } from "./camera.ts";

const CURVE_TENSION = 0.22;

function isSamePoint(a: Point, b: Point): boolean {
  return Math.abs(a.x - b.x) < 0.01 && Math.abs(a.y - b.y) < 0.01;
}

function segmentControlPoints(keyframes: TimelineKeyframe[], index: number) {
  const p0 = keyframes[Math.max(0, index - 1)]!.coords;
  const p1 = keyframes[index]!.coords;
  const p2 = keyframes[index + 1]!.coords;
  const p3 = keyframes[Math.min(keyframes.length - 1, index + 2)]!.coords;

  if (isSamePoint(p1, p2)) {
    return { p1, cp1: p1, cp2: p2, p2 };
  }

  const cp1 = isSamePoint(p0, p1)
    ? { x: p1.x + (p2.x - p1.x) * CURVE_TENSION, y: p1.y + (p2.y - p1.y) * CURVE_TENSION }
    : { x: p1.x + (p2.x - p0.x) * CURVE_TENSION, y: p1.y + (p2.y - p0.y) * CURVE_TENSION };

  const cp2 = isSamePoint(p2, p3)
    ? { x: p2.x - (p2.x - p1.x) * CURVE_TENSION, y: p2.y - (p2.y - p1.y) * CURVE_TENSION }
    : { x: p2.x - (p3.x - p1.x) * CURVE_TENSION, y: p2.y - (p3.y - p1.y) * CURVE_TENSION };

  return { p1, cp1, cp2, p2 };
}

function lerpPoint(a: Point, b: Point, t: number): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function evalCubic(p1: Point, cp1: Point, cp2: Point, p2: Point, t: number): Point {
  const u = 1 - t;
  const uu = u * u;
  const tt = t * t;
  return {
    x: uu * u * p1.x + 3 * uu * t * cp1.x + 3 * u * tt * cp2.x + tt * t * p2.x,
    y: uu * u * p1.y + 3 * uu * t * cp1.y + 3 * u * tt * cp2.y + tt * t * p2.y,
  };
}

/** Exact De Casteljau subdivision of a cubic Bézier segment at parameter t in [0..1]. */
function sliceCubicTo(
  p1: Point,
  cp1: Point,
  cp2: Point,
  p2: Point,
  t: number,
): { cp1: Point; cp2: Point; end: Point } {
  const q0 = lerpPoint(p1, cp1, t);
  const q1 = lerpPoint(cp1, cp2, t);
  const q2 = lerpPoint(cp2, p2, t);
  const r0 = lerpPoint(q0, q1, t);
  const r1 = lerpPoint(q1, q2, t);
  const end = lerpPoint(r0, r1, t);
  return { cp1: q0, cp2: r0, end };
}

/** Format continuous day index [0..183] into canonical Shire-Reckoning display date. */
export function formatThirdAgeDay(day: number): string {
  const whole = Math.round(clamp(day, TIMELINE_START_DAY, TIMELINE_MAX_DAY));
  for (const seg of TIMELINE_MONTH_SEGMENTS) {
    if (whole >= seg.startDay && whole < seg.startDay + seg.length) {
      const dom = seg.firstDayOfMonth + (whole - seg.startDay);
      return `${seg.month} ${dom}, T.A. ${seg.year}`;
    }
  }
  return "Mar 26, T.A. 3019";
}

const PLAYBACK_RATE_BANDS: ReadonlyArray<readonly [maxDayExclusive: number, daysPerSec: number]> = [
  [10, 2.6], // Sep 23 – Oct 3: Bag End -> Bree -> Weathertop approach
  [17, 1.6], // Oct 3 – Oct 10: Weathertop ambush
  [28, 2.8], // Oct 10 – Oct 21: Flight to the Ford -> Rivendell
  [90, 12.0], // Oct 21 – Dec 23: Stationary Council & autumn/winter stay at Rivendell
  [110, 3.2], // Dec 23 – Jan 13: Fellowship departs Rivendell toward Caradhras
  [118, 1.6], // Jan 13 – Jan 21: Moria, Bridge of Khazad-dûm -> Lothlórien
  [142, 6.0], // Jan 21 – Feb 15: Rest in Lothlórien & Celebdil duel
  [151, 2.4], // Feb 15 – Feb 24: Sailing down the Great River Anduin
  [181.5, 1.15], // Feb 24 – Mar 24: Breaking of Fellowship through Siege of Gondor
  [Infinity, 0.5], // Mar 25 – Mar 26: Morannon, Mount Doom, Golden Dawn & Eagle rescue
];

/**
 * Adaptive playback speed in days-per-second:
 * Moves smoothly through marches, glides briskly across long stays in Rivendell/Lórien,
 * and slows down for Weathertop, Moria, the War of the Ring climax, and Mount Doom finale.
 */
export function getTimelinePlaybackRate(day: number, speedMultiplier: number): number {
  const baseRate = PLAYBACK_RATE_BANDS.find(([maxDay]) => day < maxDay)?.[1] ?? 0.5;
  return baseRate * speedMultiplier;
}

function evaluateTrack(track: TimelineTrack, rawDay: number): TimelinePartyState {
  const day = clamp(rawDay, TIMELINE_START_DAY, TIMELINE_MAX_DAY);
  const frames = track.keyframes;
  const first = frames[0]!;
  const last = frames[frames.length - 1]!;

  if (day <= first.day) {
    return {
      id: track.id,
      name: track.name,
      shortLabel: track.shortLabel,
      color: track.color,
      badge: track.badge,
      point: first.coords,
      headingDeg: 0,
      trailPath: `M ${first.coords.x.toFixed(1)} ${first.coords.y.toFixed(1)}`,
      status: first.status,
      note: first.note,
      locationId: first.locationId,
    };
  }

  let segIndex = frames.length - 2;
  for (let i = 0; i < frames.length - 1; i++) {
    if (day <= frames[i + 1]!.day) {
      segIndex = i;
      break;
    }
  }

  const commands = [`M ${first.coords.x.toFixed(1)} ${first.coords.y.toFixed(1)}`];
  for (let i = 0; i < segIndex; i++) {
    const seg = segmentControlPoints(frames, i);
    if (!isSamePoint(seg.p1, seg.p2)) {
      commands.push(
        `C ${seg.cp1.x.toFixed(1)} ${seg.cp1.y.toFixed(1)}, ${seg.cp2.x.toFixed(1)} ${seg.cp2.y.toFixed(1)}, ${seg.p2.x.toFixed(1)} ${seg.p2.y.toFixed(1)}`,
      );
    }
  }

  const frameA = frames[segIndex]!;
  const frameB = frames[segIndex + 1]!;
  const span = Math.max(0.001, frameB.day - frameA.day);
  const localT = clamp((day - frameA.day) / span, 0, 1);
  const seg = segmentControlPoints(frames, segIndex);
  const point = isSamePoint(seg.p1, seg.p2)
    ? seg.p1
    : evalCubic(seg.p1, seg.cp1, seg.cp2, seg.p2, localT);

  if (!isSamePoint(seg.p1, seg.p2) && localT > 0.001) {
    const partial = sliceCubicTo(seg.p1, seg.cp1, seg.cp2, seg.p2, localT);
    commands.push(
      `C ${partial.cp1.x.toFixed(1)} ${partial.cp1.y.toFixed(1)}, ${partial.cp2.x.toFixed(1)} ${partial.cp2.y.toFixed(1)}, ${partial.end.x.toFixed(1)} ${partial.end.y.toFixed(1)}`,
    );
  }

  let headingDeg = 0;
  if (!isSamePoint(seg.p1, seg.p2)) {
    const ahead = evalCubic(seg.p1, seg.cp1, seg.cp2, seg.p2, clamp(localT + 0.03, 0, 1));
    const dx = ahead.x - point.x || seg.p2.x - seg.p1.x;
    const dy = ahead.y - point.y || seg.p2.y - seg.p1.y;
    headingDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  }

  const activeFrame = localT > 0.72 || day >= last.day ? frameB : frameA;

  return {
    id: track.id,
    name: track.name,
    shortLabel: track.shortLabel,
    color: track.color,
    badge: track.badge,
    point,
    headingDeg,
    trailPath: commands.join(" "),
    status: activeFrame.status,
    note: activeFrame.note,
    locationId: activeFrame.locationId,
  };
}

function findNearestMilestone(day: number): TimelineMilestone | null {
  let closest: TimelineMilestone | null = null;
  let bestDiff = Infinity;
  for (const m of TIMELINE_MILESTONES) {
    const diff = Math.abs(day - m.day);
    if (diff <= 1.8 && diff < bestDiff) {
      closest = m;
      bestDiff = diff;
    }
  }
  return closest;
}

function buildHeadline(day: number, nearest: TimelineMilestone | null): string {
  if (day >= 182.75) {
    return "The One Ring is unmade and Barad-dûr falls—heralding King Elessar's coronation and the long Fourth Age peace.";
  }
  if (nearest) return `${nearest.title} — ${nearest.note}`;
  if (day < 13) return "Hobbits flee through the Shire & Bree while Nazgûl ride west.";
  if (day < 27) return "Racing toward the Ford of Bruinen against the Morgul-poison.";
  if (day < 92) return "Elrond's council convenes in Imladris as scouts range Eriador.";
  if (day < 112) return "The Nine Walkers brave Caradhras and enter the dark of Moria.";
  if (day < 143) return "Grieving Gandalf's fall, the Company rests in Lothlórien.";
  if (day < 153) return "Sailing south down the Great River Anduin toward Rauros.";
  if (day < 160) return "The Fellowship breaks: war erupts across Rohan & Fangorn.";
  if (day < 167) return "Isengard falls and Gondor lights the warning beacons across the ridges.";
  if (day < 172) return "The Dawnless Day covers the West as armies converge on Minas Tirith.";
  if (day < 182) return "While Gondor wins Pelennor Fields, Frodo and Sam crawl across Gorgoroth.";
  return "At the Black Gate and Mount Doom, the Third Age reaches its final hour.";
}

/** Evaluate synchronized world state across all parties, battles, beacons, and Sauron's shadow. */
export function evaluateTimelineSnapshot(rawDay: number): TimelineSnapshot {
  const day = clamp(rawDay, TIMELINE_START_DAY, TIMELINE_MAX_DAY);
  const parties = TIMELINE_TRACKS.map((track) => evaluateTrack(track, day));

  const battleFlares: TimelineBattleFlare[] = [];
  for (const b of TIMELINE_BATTLE_PEAKS) {
    const dist = Math.abs(day - b.peakDay);
    if (dist <= b.windowDays) {
      battleFlares.push({
        battleId: b.battleId,
        name: b.name,
        coords: b.coords,
        intensity: clamp(1 - dist / b.windowDays, 0, 1),
      });
    }
  }

  // Dawnless Day shadow wash: creeps out Mar 10 (day 167) -> peaks Mar 24 (day 181), breaks on Mar 25 (day 182).
  let shadowSpread = 0;
  if (day >= 166.5 && day < 182) {
    shadowSpread = clamp((day - 166.5) / 10, 0, 1);
  } else if (day >= 182 && day < 182.35) {
    shadowSpread = clamp(1 - (day - 182) / 0.35, 0, 1);
  }

  // Golden dawn radiance bursts across Middle-earth as the Ring falls on Mar 25.
  const dawnRadiance = day >= 182 ? clamp((day - 182) / 0.85, 0, 1) : 0;

  // Beacons of Gondor chain wave Mar 7–9 (days 164–166.5).
  const beaconWaveProgress =
    day >= 163.8 && day <= 167.2 ? clamp((day - 163.8) / 2.2, 0, 1) : 0;

  // Great Eagles rescue flight from Black Gate to Mount Doom on Mar 25–26.
  const eagleFlightProgress = day >= 182 ? clamp((day - 182) / 1.0, 0, 1) : 0;

  const activeMilestone = findNearestMilestone(day);

  return {
    day,
    dateLabel: formatThirdAgeDay(day),
    headline: buildHeadline(day, activeMilestone),
    activeMilestone,
    parties,
    battleFlares,
    shadowSpread,
    dawnRadiance,
    beaconWaveProgress,
    eagleFlightProgress,
  };
}
