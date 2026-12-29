import { TIMELINE_START_DAY, getTimelineEra } from "../data/timeline.ts";
import type {
  Point,
  TimelineBattleFlare,
  TimelineEraConfig,
  TimelineEraId,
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

/** Adaptive playback rate curve tailored to key narrative beats for an era timeline. */
export function getTimelinePlaybackRate(
  day: number,
  speedMultiplier: number,
  eraId: TimelineEraId = "war-of-the-ring",
): number {
  const era = getTimelineEra(eraId);
  const baseRate =
    era.playbackBands.find(([maxDay]) => day < maxDay)?.[1] ?? 1.0;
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

function clampDay(rawDay: number, maxDay: number): number {
  return Number.isFinite(rawDay)
    ? clamp(rawDay, TIMELINE_START_DAY, maxDay)
    : TIMELINE_START_DAY;
}

function evaluateTrack(
  track: TimelineTrack,
  rawDay: number,
  maxDay: number,
): TimelinePartyState {
  const day = clampDay(rawDay, maxDay);
  const frames = track.keyframes;
  const first = frames[0]!;
  const last = frames[frames.length - 1]!;
  const startMove = `M ${first.coords.x.toFixed(1)} ${first.coords.y.toFixed(1)}`;

  let point = first.coords;
  let trailPath = startMove;
  let activeFrame = first;

  if (day > first.day) {
    const { segIndex, frameA, frameB, localT } = resolveTrackSegment(
      frames,
      day,
    );
    const commands = [startMove];
    for (let i = 0; i < segIndex; i++) {
      const seg = segmentControlPoints(frames, i);
      if (!isSamePoint(seg.p1, seg.p2)) {
        commands.push(formatCubicSegment(seg.cp1, seg.cp2, seg.p2));
      }
    }

    const seg = segmentControlPoints(frames, segIndex);
    point = isSamePoint(seg.p1, seg.p2)
      ? seg.p1
      : evalCubic(seg.p1, seg.cp1, seg.cp2, seg.p2, localT);

    if (!isSamePoint(seg.p1, seg.p2) && localT > 0.001) {
      const partial = sliceCubicTo(seg.p1, seg.cp1, seg.cp2, seg.p2, localT);
      commands.push(formatCubicSegment(partial.cp1, partial.cp2, partial.end));
    }

    trailPath = commands.join(" ");
    activeFrame = localT > 0.72 || day >= last.day ? frameB : frameA;
  }

  return {
    id: track.id,
    name: track.name,
    shortLabel: track.shortLabel,
    kind: track.kind,
    kindLabel: track.kindLabel,
    color: track.color,
    badge: track.badge,
    point,
    trailPath,
    status: activeFrame.status,
    statusTag: activeFrame.statusTag,
    note: activeFrame.note,
  };
}

/** Fast position-only lookup along a single party track during playback ticks. */
export function evaluateTimelinePartyPoint(
  partyId: TimelinePartyId,
  rawDay: number,
  eraId: TimelineEraId = "war-of-the-ring",
): Point | null {
  const era = getTimelineEra(eraId);
  const track = era.tracks.find((t) => t.id === partyId);
  if (!track) return null;
  return evaluateTrackPoint(track, clampDay(rawDay, era.maxDay));
}

/** Bounding center and padded span of active parties and battle flares for timeline auto-framing. */
export function evaluateTimelineFocusBounds(
  rawDay: number,
  eraId: TimelineEraId = "war-of-the-ring",
): {
  center: Point;
  spanWidth: number;
  spanHeight: number;
} {
  const era = getTimelineEra(eraId);
  const day = clampDay(rawDay, era.maxDay);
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

  for (const track of era.tracks) {
    expand(evaluateTrackPoint(track, day));
  }
  for (const b of era.battlePeaks) {
    if (Math.abs(day - b.peakDay) <= b.windowDays) {
      expand(b.coords);
    }
  }

  if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
    return {
      center: { x: 800, y: 550 },
      spanWidth: 400,
      spanHeight: 280,
    };
  }
  return {
    center: { x: (minX + maxX) / 2, y: (minY + maxY) / 2 },
    spanWidth: Math.max(180, maxX - minX),
    spanHeight: Math.max(120, maxY - minY),
  };
}

function findNearestMilestone(
  era: TimelineEraConfig,
  day: number,
): TimelineMilestone | null {
  let closest: TimelineMilestone | null = null;
  let bestDiff = Infinity;
  for (const m of era.milestones) {
    const diff = Math.abs(day - m.day);
    if (diff <= era.milestoneWindow && diff < bestDiff) {
      closest = m;
      bestDiff = diff;
    }
  }
  return closest;
}

/** Step to the previous or next chronicle milestone/stop relative to the current timeline day. */
export function findAdjacentTimelineMilestone(
  era: TimelineEraConfig,
  day: number,
  direction: -1 | 1,
): TimelineMilestone | null {
  const eps = 0.25;
  if (direction > 0) {
    return era.milestones.find((m) => m.day > day + eps) ?? null;
  }
  for (let i = era.milestones.length - 1; i >= 0; i--) {
    if (era.milestones[i]!.day < day - eps) return era.milestones[i]!;
  }
  return null;
}

/** Resolve the initial timeline day for a location (first matching milestone, else track keyframe, else 0). */
export function findTimelineDayForLocation(
  eraId: TimelineEraId,
  locationId: string,
): number {
  const era = getTimelineEra(eraId);
  const milestone = era.milestones.find((m) => m.locationId === locationId);
  if (milestone) return milestone.day;
  for (const track of era.tracks) {
    const kf = track.keyframes.find((frame) => frame.locationId === locationId);
    if (kf) return kf.day;
  }
  return 0;
}

function buildHeadline(
  era: TimelineEraConfig,
  day: number,
  nearest: TimelineMilestone | null,
): string {
  if (era.id === "war-of-the-ring" && day >= 182.75) {
    return "The One Ring is unmade and Barad-dûr falls—heralding King Elessar's coronation and the long Fourth Age peace.";
  }
  if (nearest) return `${nearest.title} — ${nearest.note}`;
  return (
    era.headlineBands.find(([maxDay]) => day < maxDay)?.[1] ??
    era.headlineBands[era.headlineBands.length - 1]![1]
  );
}

/** Evaluate synchronized world state across all parties, battles, beacons, and atmosphere for an era. */
export function evaluateTimelineSnapshot(
  rawDay: number,
  eraId: TimelineEraId = "war-of-the-ring",
): TimelineSnapshot {
  const era = getTimelineEra(eraId);
  const day = clampDay(rawDay, era.maxDay);
  const parties = era.tracks.map((track) =>
    evaluateTrack(track, day, era.maxDay),
  );

  const battleFlares: TimelineBattleFlare[] = [];
  for (const b of era.battlePeaks) {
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

  const atmosphere = era.evaluateAtmosphere(day);
  const activeMilestone = findNearestMilestone(era, day);

  return {
    eraId: era.id,
    cartoucheLabel: era.cartoucheLabel,
    day,
    dateLabel: era.formatDate(day),
    headline: buildHeadline(era, day, activeMilestone),
    activeMilestone,
    parties,
    battleFlares,
    shadowSpread: atmosphere.shadowSpread,
    dawnRadiance: atmosphere.dawnRadiance,
    beaconWaveProgress: atmosphere.beaconWaveProgress,
    eagleFlightProgress: atmosphere.eagleFlightProgress,
  };
}
