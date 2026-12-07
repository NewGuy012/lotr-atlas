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
  TimelinePartyId,
  TimelinePartyState,
  TimelineSnapshot,
  TimelineTrack,
} from "../data/types.ts";
import { clamp } from "./camera.ts";
import {
  evalCubic,
  formatCubicSegment,
  isSamePoint,
  segmentControlPoints,
  sliceCubicTo,
} from "./route.ts";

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
  [10, 1.05], // Sep 23 – Oct 3: Bag End -> Bree -> Weathertop approach
  [17, 0.65], // Oct 3 – Oct 10: Weathertop ambush
  [28, 1.15], // Oct 10 – Oct 21: Flight to the Ford -> Rivendell
  [90, 7.5], // Oct 21 – Dec 23: Stationary Council & autumn/winter stay at Rivendell
  [110, 1.35], // Dec 23 – Jan 13: Fellowship departs Rivendell toward Caradhras
  [118, 0.7], // Jan 13 – Jan 21: Moria, Bridge of Khazad-dûm -> Lothlórien
  [142, 3.5], // Jan 21 – Feb 15: Rest in Lothlórien & Celebdil duel
  [151, 1.0], // Feb 15 – Feb 24: Sailing down the Great River Anduin
  [181.5, 0.45], // Feb 24 – Mar 24: Breaking of Fellowship through Siege of Gondor
  [Infinity, 0.2], // Mar 25 – Mar 26: Morannon, Mount Doom, Golden Dawn & Eagle rescue
];

const HEADLINE_BANDS: ReadonlyArray<readonly [maxDayExclusive: number, text: string]> = [
  [13, "Hobbits flee through the Shire & Bree while Nazgûl ride west."],
  [27, "Racing toward the Ford of Bruinen against the Morgul-poison."],
  [92, "Elrond's council convenes in Imladris as scouts range Eriador."],
  [112, "The Nine Walkers brave Caradhras and enter the dark of Moria."],
  [143, "Grieving Gandalf's fall, the Company rests in Lothlórien."],
  [153, "Sailing south down the Great River Anduin toward Rauros."],
  [160, "The Fellowship breaks: war erupts across Rohan & Fangorn."],
  [167, "Isengard falls and Gondor lights the warning beacons across the ridges."],
  [172, "The Dawnless Day covers the West as armies converge on Minas Tirith."],
  [182, "While Gondor wins Pelennor Fields, Frodo and Sam crawl across Gorgoroth."],
  [Infinity, "At the Black Gate and Mount Doom, the Third Age reaches its final hour."],
];

/** Adaptive days-per-second curve tailored to key narrative beats. */
export function getTimelinePlaybackRate(day: number, speedMultiplier: number): number {
  const baseRate = PLAYBACK_RATE_BANDS.find(([maxDay]) => day < maxDay)?.[1] ?? 0.5;
  return baseRate * speedMultiplier;
}

function resolveTrackSegment(frames: readonly TimelineKeyframe[], day: number) {
  let segIndex = frames.length - 2;
  for (let i = 0; i < frames.length - 1; i++) {
    if (day <= frames[i + 1]!.day) {
      segIndex = i;
      break;
    }
  }
  const frameA = frames[segIndex]!;
  const frameB = frames[segIndex + 1]!;
  const span = Math.max(0.001, frameB.day - frameA.day);
  return {
    segIndex,
    frameA,
    frameB,
    localT: clamp((day - frameA.day) / span, 0, 1),
  };
}

function evaluateTrackPoint(track: TimelineTrack, day: number): Point {
  const frames = track.keyframes;
  const first = frames[0]!;
  if (day <= first.day) return first.coords;

  const { segIndex, localT } = resolveTrackSegment(frames, day);
  const seg = segmentControlPoints(frames, segIndex);
  return isSamePoint(seg.p1, seg.p2)
    ? seg.p1
    : evalCubic(seg.p1, seg.cp1, seg.cp2, seg.p2, localT);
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
      trailPath: `M ${first.coords.x.toFixed(1)} ${first.coords.y.toFixed(1)}`,
      status: first.status,
      note: first.note,
      locationId: first.locationId,
    };
  }

  const { segIndex, frameA, frameB, localT } = resolveTrackSegment(frames, day);
  const commands = [`M ${first.coords.x.toFixed(1)} ${first.coords.y.toFixed(1)}`];
  for (let i = 0; i < segIndex; i++) {
    const seg = segmentControlPoints(frames, i);
    if (!isSamePoint(seg.p1, seg.p2)) {
      commands.push(formatCubicSegment(seg.cp1, seg.cp2, seg.p2));
    }
  }

  const seg = segmentControlPoints(frames, segIndex);
  const point = isSamePoint(seg.p1, seg.p2)
    ? seg.p1
    : evalCubic(seg.p1, seg.cp1, seg.cp2, seg.p2, localT);

  if (!isSamePoint(seg.p1, seg.p2) && localT > 0.001) {
    const partial = sliceCubicTo(seg.p1, seg.cp1, seg.cp2, seg.p2, localT);
    commands.push(formatCubicSegment(partial.cp1, partial.cp2, partial.end));
  }

  const activeFrame = localT > 0.72 || day >= last.day ? frameB : frameA;

  return {
    id: track.id,
    name: track.name,
    shortLabel: track.shortLabel,
    color: track.color,
    badge: track.badge,
    point,
    trailPath: commands.join(" "),
    status: activeFrame.status,
    note: activeFrame.note,
    locationId: activeFrame.locationId,
  };
}

/** Fast position-only lookup along a single party track during playback ticks. */
export function evaluateTimelinePartyPoint(partyId: TimelinePartyId, rawDay: number): Point | null {
  const track = TIMELINE_TRACKS.find((t) => t.id === partyId);
  if (!track) return null;
  return evaluateTrackPoint(track, clamp(rawDay, TIMELINE_START_DAY, TIMELINE_MAX_DAY));
}

/** Bounding center and padded span of active parties and battle flares for timeline auto-framing. */
export function evaluateTimelineFocusBounds(rawDay: number): {
  center: Point;
  spanWidth: number;
  spanHeight: number;
} {
  const day = clamp(rawDay, TIMELINE_START_DAY, TIMELINE_MAX_DAY);
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  const expand = (pt: Point) => {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  };

  for (const track of TIMELINE_TRACKS) {
    expand(evaluateTrackPoint(track, day));
  }
  for (const b of TIMELINE_BATTLE_PEAKS) {
    if (Math.abs(day - b.peakDay) <= b.windowDays) {
      expand(b.coords);
    }
  }

  return {
    center: { x: (minX + maxX) / 2, y: (minY + maxY) / 2 },
    spanWidth: Math.max(180, maxX - minX),
    spanHeight: Math.max(120, maxY - minY),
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
  return (
    HEADLINE_BANDS.find(([maxDay]) => day < maxDay)?.[1] ??
    HEADLINE_BANDS[HEADLINE_BANDS.length - 1]![1]
  );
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

  let shadowSpread = 0;
  if (day >= 166.5 && day < 182) {
    shadowSpread = clamp((day - 166.5) / 10, 0, 1);
  } else if (day >= 182 && day < 182.35) {
    shadowSpread = clamp(1 - (day - 182) / 0.35, 0, 1);
  }

  const dawnRadiance = day >= 182 ? clamp((day - 182) / 0.85, 0, 1) : 0;
  const beaconWaveProgress =
    day >= 163.8 && day <= 167.2 ? clamp((day - 163.8) / 2.2, 0, 1) : 0;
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
