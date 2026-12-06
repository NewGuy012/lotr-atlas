import { describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { App } from "../src/client/App.tsx";
import { AtlasToolsDock } from "../src/client/components/AtlasToolsDock.tsx";
import { BattleModal } from "../src/client/components/BattleModal.tsx";
import { CodexDrawer } from "../src/client/components/CodexDrawer.tsx";
import { DetailDrawer } from "../src/client/components/DetailDrawer.tsx";
import { MiddleEarthMap } from "../src/client/components/MiddleEarthMap.tsx";
import { PalantirModal } from "../src/client/components/PalantirModal.tsx";
import { QuestDrawer } from "../src/client/components/QuestDrawer.tsx";
import { RiddleModal } from "../src/client/components/RiddleModal.tsx";
import { RoutePlayer } from "../src/client/components/RoutePlayer.tsx";
import { TimelineBar } from "../src/client/components/TimelineBar.tsx";
import {
  EASTER_EGG_COORDS,
  FOREST_TREES,
  INLAND_LAKES,
  MAP_HEIGHT,
  MAP_WIDTH,
  MOUNTAIN_GLYPHS,
  RIVER_PATHS,
} from "../src/client/data/geography.ts";
import {
  BIOME_WASHES,
  DETAIL_LABELS,
  ELEVATION_CONTOURS,
  ROAD_PATHS,
  WETLAND_CLUSTERS,
} from "../src/client/data/topography.ts";
import {
  BATTLE_ILLUSTRATIONS,
  CHARACTER_ILLUSTRATIONS,
  LOCATION_ILLUSTRATIONS,
  getEntityIllustration,
} from "../src/client/data/illustrations.ts";
import {
  BATTLE_TACTICS,
  BATTLE_TACTICS_BY_ID,
  getManeuverAnchor,
} from "../src/client/data/battleTactics.ts";
import {
  BATTLE_SCENARIO_BY_ID,
  BATTLE_SCENARIOS,
  BATTLE_WORLD_HEIGHT,
  BATTLE_WORLD_WIDTH,
  PELENNOR_SCENARIO,
  getArchetypeMultiplier,
  hasBattleScenario,
} from "../src/client/data/battleScenarios.ts";
import {
  PALANTIRI,
  PALANTIR_BY_ID,
  getPalantirVision,
} from "../src/client/data/palantiri.ts";
import {
  BATTLE_BY_ID,
  BATTLES,
  CHARACTER_BY_ID,
  CHARACTERS,
  LOCATION_BY_ID,
  LOCATIONS,
  ROUTE_BY_ID,
  ROUTES,
  parseHashSelection,
} from "../src/client/data/lore.ts";
import {
  clampCamera,
  focusMapPoint,
  getFitCamera,
  MAX_SCALE,
  MIN_SCALE,
  zoomAtPoint,
} from "../src/client/lib/camera.ts";
import { buildSmoothRoutePath, interpolateStops } from "../src/client/lib/route.ts";
import {
  evaluateTimelineSnapshot,
  formatThirdAgeDay,
  getTimelinePlaybackRate,
} from "../src/client/lib/timeline.ts";
import {
  TIMELINE_MAX_DAY,
  TIMELINE_MILESTONES,
  TIMELINE_TRACKS,
} from "../src/client/data/timeline.ts";
import {
  ALL_QUEST_ENDINGS,
  ALL_QUEST_NODE_BY_ID,
  HOBBIT_QUEST_ENDINGS,
  INITIAL_QUEST_STATS,
  QUEST_CAMPAIGN_LIST,
  QUEST_CAMPAIGNS,
  QUEST_ENDINGS,
  QUEST_NODE_BY_ID,
  QUEST_NODES,
  QUEST_START_NODE_ID,
  isChoiceAvailable,
  resolveQuestChoice,
} from "../src/client/data/quest.ts";
import {
  GOLLUM_RIDDLES,
  checkDurinAnswer,
  checkGollumRiddleAnswer,
} from "../src/client/data/riddles.ts";
import { MiddleEarthAudioEngine, computeZoneWeights } from "../src/client/lib/audio.ts";
import {
  activateBattleAbility,
  createBattleState,
  drainPendingSfx,
  issueAttackOrder,
  issueMoveOrder,
  selectAllPlayerCompanies,
  startBattle,
  stepBattleState,
  togglePause,
} from "../src/client/lib/battleSim.ts";
import type { QuestFlag, RiddlePuzzleId } from "../src/client/data/types.ts";
import { buildCsp, getSecurityHeaders } from "../src/security.ts";
import worker from "../src/worker/index.ts";

describe("Third Age lore integrity", () => {
  test("unique IDs and valid map bounds for all entities", () => {
    expect(LOCATION_BY_ID.size).toBe(LOCATIONS.length);
    expect(CHARACTER_BY_ID.size).toBe(CHARACTERS.length);
    expect(BATTLE_BY_ID.size).toBe(BATTLES.length);
    expect(ROUTE_BY_ID.size).toBe(ROUTES.length);

    for (const loc of LOCATIONS) {
      expect(loc.coords.x).toBeGreaterThanOrEqual(0);
      expect(loc.coords.x).toBeLessThanOrEqual(MAP_WIDTH);
      expect(loc.coords.y).toBeGreaterThanOrEqual(0);
      expect(loc.coords.y).toBeLessThanOrEqual(MAP_HEIGHT);
    }

    for (const battle of BATTLES) {
      expect(LOCATION_BY_ID.has(battle.locationId)).toBe(true);
      expect(battle.coords.x).toBeGreaterThanOrEqual(0);
      expect(battle.coords.x).toBeLessThanOrEqual(MAP_WIDTH);
      for (const cid of battle.characterIds) {
        expect(CHARACTER_BY_ID.has(cid)).toBe(true);
      }
    }

    for (const char of CHARACTERS) {
      expect(LOCATION_BY_ID.has(char.homeLocationId)).toBe(true);
      for (const lid of char.locationIds) expect(LOCATION_BY_ID.has(lid)).toBe(true);
      for (const bid of char.battleIds) expect(BATTLE_BY_ID.has(bid)).toBe(true);
      if (char.routeId) expect(ROUTE_BY_ID.has(char.routeId)).toBe(true);
    }

    for (const route of ROUTES) {
      expect(route.stops.length).toBeGreaterThanOrEqual(2);
      for (const cid of route.characterIds) expect(CHARACTER_BY_ID.has(cid)).toBe(true);
      for (const stop of route.stops) {
        expect(stop.coords.x).toBeGreaterThanOrEqual(0);
        expect(stop.coords.x).toBeLessThanOrEqual(MAP_WIDTH);
        if (stop.locationId) expect(LOCATION_BY_ID.has(stop.locationId)).toBe(true);
      }
    }
  });

  test("cartography and terrain topography layers have valid bounds and rich coverage", () => {
    expect(MOUNTAIN_GLYPHS.length).toBeGreaterThan(120);
    expect(FOREST_TREES.length).toBeGreaterThan(180);
    expect(RIVER_PATHS.length).toBeGreaterThanOrEqual(20);
    expect(INLAND_LAKES.length).toBeGreaterThanOrEqual(4);
    expect(BIOME_WASHES.length).toBeGreaterThanOrEqual(8);
    expect(ELEVATION_CONTOURS.length).toBeGreaterThanOrEqual(16);
    expect(ROAD_PATHS.length).toBeGreaterThanOrEqual(5);
    expect(WETLAND_CLUSTERS.length).toBeGreaterThanOrEqual(4);

    for (const glyph of MOUNTAIN_GLYPHS) {
      expect(glyph.x).toBeGreaterThanOrEqual(0);
      expect(glyph.x).toBeLessThanOrEqual(MAP_WIDTH);
      expect(glyph.y).toBeGreaterThanOrEqual(0);
      expect(glyph.y).toBeLessThanOrEqual(MAP_HEIGHT);
      expect(glyph.scale).toBeGreaterThan(0);
    }

    for (const tree of FOREST_TREES) {
      expect(tree.x).toBeGreaterThanOrEqual(0);
      expect(tree.x).toBeLessThanOrEqual(MAP_WIDTH);
      expect(tree.y).toBeGreaterThanOrEqual(0);
      expect(tree.y).toBeLessThanOrEqual(MAP_HEIGHT);
    }

    for (const lbl of DETAIL_LABELS) {
      expect(lbl.x).toBeGreaterThan(20);
      expect(lbl.x).toBeLessThan(MAP_WIDTH - 20);
      expect(lbl.y).toBeGreaterThan(20);
      expect(lbl.y).toBeLessThan(MAP_HEIGHT - 20);
    }
  });

  test("curated illustrations map to valid lore entities and cover all battles", () => {
    for (const [id, plate] of Object.entries(LOCATION_ILLUSTRATIONS)) {
      expect(LOCATION_BY_ID.has(id)).toBe(true);
      expect(plate.src.length).toBeGreaterThan(0);
      expect(plate.alt.length).toBeGreaterThan(10);
      expect(plate.caption.length).toBeGreaterThan(10);
      expect(getEntityIllustration("location", id)).toEqual(plate);
    }

    for (const [id, plate] of Object.entries(CHARACTER_ILLUSTRATIONS)) {
      expect(CHARACTER_BY_ID.has(id)).toBe(true);
      expect(plate.src.length).toBeGreaterThan(0);
      expect(plate.alt.length).toBeGreaterThan(10);
      expect(plate.caption.length).toBeGreaterThan(10);
      expect(getEntityIllustration("character", id)).toEqual(plate);
    }

    expect(Object.keys(BATTLE_ILLUSTRATIONS).length).toBe(BATTLES.length);
    for (const battle of BATTLES) {
      const plate = getEntityIllustration("battle", battle.id);
      expect(plate).toBeDefined();
      expect(plate!.src.length).toBeGreaterThan(0);
      expect(plate!.alt.length).toBeGreaterThan(10);
      expect(plate!.caption.length).toBeGreaterThan(10);
    }
  });
});

describe("Camera viewport math", () => {
  const vp = { width: 1200, height: 800 };

  test("clamps scale and preserves cursor anchor on zoomAtPoint", () => {
    const initial = getFitCamera(vp);
    const cursor = { x: 480, y: 310 };
    const mapXBefore = (cursor.x - initial.x) / initial.scale;
    const mapYBefore = (cursor.y - initial.y) / initial.scale;

    const zoomed = zoomAtPoint(initial, 1.8, cursor, vp);
    const mapXAfter = (cursor.x - zoomed.x) / zoomed.scale;
    const mapYAfter = (cursor.y - zoomed.y) / zoomed.scale;

    expect(mapXAfter).toBeCloseTo(mapXBefore, 5);
    expect(mapYAfter).toBeCloseTo(mapYBefore, 5);

    const overMax = clampCamera({ x: 0, y: 0, scale: 99 }, vp);
    const underMin = clampCamera({ x: 0, y: 0, scale: 0.01 }, vp);
    expect(overMax.scale).toBe(MAX_SCALE);
    expect(underMin.scale).toBe(MIN_SCALE);
  });

  test("focusMapPoint centers within remaining inset box", () => {
    const target = { x: 800, y: 550 };
    const cam = focusMapPoint(target, vp, 2, { left: 300, right: 400, top: 0, bottom: 0 });
    const screenX = cam.x + target.x * cam.scale;
    expect(screenX).toBeCloseTo(550, 1);
  });
});

describe("Route geometry & interpolation", () => {
  test("produces smooth path and interpolates endpoints accurately", () => {
    const route = ROUTES[0]!;
    const path = buildSmoothRoutePath(route.stops);
    expect(path.startsWith("M ")).toBe(true);
    expect(path).toContain("C ");

    const start = interpolateStops(route.stops, -2);
    expect(start.point).toEqual(route.stops[0]!.coords);
    expect(start.stopIndex).toBe(0);

    const lastIdx = route.stops.length - 1;
    const end = interpolateStops(route.stops, 999);
    expect(end.point.x).toBeCloseTo(route.stops[lastIdx]!.coords.x, 4);
    expect(end.point.y).toBeCloseTo(route.stops[lastIdx]!.coords.y, 4);
    expect(end.stopIndex).toBe(lastIdx);
  });
});

describe("Security headers & hash validation", () => {
  test("production CSP forbids unsafe inline/eval and frames; worker rejects POST", async () => {
    const csp = buildCsp(false);
    expect(csp).toContain("script-src 'self'");
    expect(csp).not.toContain("unsafe-inline");
    expect(csp).not.toContain("unsafe-eval");
    expect(csp).toContain("frame-ancestors 'none'");

    const headers = getSecurityHeaders(false);
    expect(headers["X-Frame-Options"]).toBe("DENY");
    expect(headers["X-Content-Type-Options"]).toBe("nosniff");

    const res = await worker.fetch(new Request("https://example.com/", { method: "POST" }), {
      ASSETS: { fetch: async () => new Response("ok") },
    });
    expect(res.status).toBe(405);
    expect(res.headers.get("Content-Security-Policy")).toContain("object-src 'none'");
  });

  test("parseHashSelection validates strictly", () => {
    expect(parseHashSelection("#location/rivendell")).toEqual({ kind: "location", id: "rivendell" });
    expect(parseHashSelection("#character/aragorn")).toEqual({ kind: "character", id: "aragorn" });
    expect(parseHashSelection("#battle/battle-pelennor")).toEqual({
      kind: "battle",
      id: "battle-pelennor",
    });
    expect(parseHashSelection("#location/<script>")).toBeNull();
    expect(parseHashSelection("#unknown/rivendell")).toBeNull();
    expect(parseHashSelection("")).toBeNull();
  });
});

describe("UI render integrity", () => {
  test("renders App, CodexDrawer tabs, DetailDrawer variants, and RoutePlayer cleanly without inline styles", () => {
    const appHtml = renderToStaticMarkup(createElement(App));
    expect(appHtml).toContain("Middle-earth");
    expect(appHtml).toContain("Minas Tirith");
    expect(appHtml).toContain("Hobbiton");
    expect(appHtml).toContain("Terrain");
    expect(appHtml).toContain("Battle");
    expect(appHtml).toContain("MILES");
    expect(appHtml).not.toContain(' style="');

    const noop = () => {};
    for (const tab of ["locations", "characters", "battles", "routes"] as const) {
      const codexHtml = renderToStaticMarkup(
        createElement(CodexDrawer, {
          open: true,
          activeTab: tab,
          searchQuery: "",
          factionFilter: "all",
          selection: null,
          activeRouteId: null,
          onFactionFilterChange: noop,
          onSelect: noop,
          onStartRoute: noop,
          onClose: noop,
        }),
      );
      expect(codexHtml.length).toBeGreaterThan(200);
      expect(codexHtml).not.toContain(' style="');
    }

    for (const selection of [
      { kind: "location", id: "minas-tirith" } as const,
      { kind: "character", id: "aragorn" } as const,
      { kind: "battle", id: "battle-pelennor" } as const,
    ]) {
      const detailHtml = renderToStaticMarkup(
        createElement(DetailDrawer, {
          selection,
          onSelect: noop,
          onFocusPoint: noop,
          onStartRoute: noop,
          onClose: noop,
        }),
      );
      expect(detailHtml).toContain("folio-prose");
      expect(detailHtml).toContain("folio-plate");
      expect(detailHtml).toContain('loading="lazy"');
      expect(detailHtml).not.toContain(' style="');
    }

    const battleDetailWithTactics = renderToStaticMarkup(
      createElement(DetailDrawer, {
        selection: { kind: "battle", id: "battle-pelennor" },
        activeBattleTactic: { battleId: "battle-pelennor", phaseIndex: 1, playing: true },
        onSelect: noop,
        onFocusPoint: noop,
        onStartRoute: noop,
        onLaunchBattle: noop,
        onToggleBattleTactics: noop,
        onStepBattleTactic: noop,
        onToggleBattleTacticPlay: noop,
        onClose: noop,
      }),
    );
    expect(battleDetailWithTactics).toContain("Command Battle");
    expect(battleDetailWithTactics).toContain("Hide Tactics");
    expect(battleDetailWithTactics).toContain("Phase 2 of 3");
    expect(battleDetailWithTactics).toContain("Horns of Rohan");
    expect(battleDetailWithTactics).not.toContain(' style="');

    const unillustratedHtml = renderToStaticMarkup(
      createElement(DetailDrawer, {
        selection: { kind: "location", id: "bree" },
        onSelect: noop,
        onFocusPoint: noop,
        onStartRoute: noop,
        onClose: noop,
      }),
    );
    expect(unillustratedHtml).toContain("folio-prose");
    expect(unillustratedHtml).not.toContain("folio-plate");
    expect(unillustratedHtml).not.toContain(' style="');

    const routeHtml = renderToStaticMarkup(
      createElement(RoutePlayer, {
        route: ROUTES[0]!,
        currentStep: 0,
        isPlaying: false,
        followCamera: true,
        onTogglePlay: noop,
        onStepTo: noop,
        onToggleFollow: noop,
        onInspectLocation: noop,
        onClose: noop,
      }),
    );
    expect(routeHtml).toContain("Stop 1 /");
    expect(routeHtml).not.toContain(' style="');

    const timelineHtml = renderToStaticMarkup(
      createElement(TimelineBar, {
        snapshot: evaluateTimelineSnapshot(172),
        isPlaying: false,
        speed: 1,
        focusParty: "all",
        onTogglePlay: noop,
        onSeekDay: noop,
        onChangeSpeed: noop,
        onFocusParty: noop,
        onSelectEntity: noop,
        onClose: noop,
      }),
    );
    expect(timelineHtml).toContain("Mar 15, T.A. 3019");
    expect(timelineHtml).toContain("Frodo &amp; Sam");
    expect(timelineHtml).not.toContain(' style="');

    const questNode = QUEST_NODE_BY_ID.get(QUEST_START_NODE_ID)!;
    const questHtml = renderToStaticMarkup(
      createElement(QuestDrawer, {
        open: true,
        node: questNode,
        stats: INITIAL_QUEST_STATS,
        flags: new Set<QuestFlag>(["hasPhial"]),
        historyLength: 1,
        unlockedEndings: new Set(["ending-canon"]),
        hoveredChoiceId: null,
        onHoverChoice: noop,
        onChoose: noop,
        onRewind: noop,
        onRestart: noop,
        onClose: noop,
      }),
    );
    expect(questHtml).toContain("Council of Elrond");
    expect(questHtml).toContain("Phial of Galadriel");
    expect(questHtml).not.toContain(' style="');

    const hobbitCampaign = QUEST_CAMPAIGNS["there-and-back-again"];
    const hobbitStartNode = ALL_QUEST_NODE_BY_ID.get(hobbitCampaign.startNodeId)!;
    const hobbitQuestHtml = renderToStaticMarkup(
      createElement(QuestDrawer, {
        open: true,
        campaign: hobbitCampaign,
        node: hobbitStartNode,
        stats: hobbitCampaign.initialStats,
        flags: new Set<QuestFlag>(["hasMoonLetters"]),
        historyLength: 0,
        unlockedEndings: new Set(["hobbit-ending-canon"]),
        hoveredChoiceId: null,
        onSwitchCampaign: noop,
        onHoverChoice: noop,
        onChoose: noop,
        onRewind: noop,
        onRestart: noop,
        onClose: noop,
      }),
    );
    expect(hobbitQuestHtml).toContain("The Doorstep of Bag End");
    expect(hobbitQuestHtml).toContain("Courage");
    expect(hobbitQuestHtml).toContain("Burglary");
    expect(hobbitQuestHtml).toContain("Dragon&#x27;s Wrath");
    expect(hobbitQuestHtml).toContain("1 / 6");
    expect(hobbitQuestHtml).not.toContain(' style="');

    const endingNode = QUEST_NODE_BY_ID.get("ending-mercy")!;
    const endingHtml = renderToStaticMarkup(
      createElement(QuestDrawer, {
        open: true,
        node: endingNode,
        stats: { hope: 95, stealth: 90, shadow: 20 },
        flags: new Set<QuestFlag>(["hasPhial", "sparedGollum"]),
        historyLength: 7,
        unlockedEndings: new Set(["ending-mercy"]),
        hoveredChoiceId: null,
        onHoverChoice: noop,
        onChoose: noop,
        onRewind: noop,
        onRestart: noop,
        onClose: noop,
      }),
    );
    expect(endingHtml).toContain("The Pity of Bilbo");
    expect(endingHtml).not.toContain(' style="');

    for (const puzzleId of ["doors-of-durin", "riddles-in-the-dark"] as const) {
      const riddleHtml = renderToStaticMarkup(
        createElement(RiddleModal, {
          open: true,
          puzzleId,
          solvedPuzzles: new Set<RiddlePuzzleId>(),
          onSwitchPuzzle: noop,
          onSolvePuzzle: noop,
          onWrongAttempt: noop,
          onClose: noop,
        }),
      );
      expect(riddleHtml).toContain("riddle-dialog");
      expect(riddleHtml).not.toContain(' style="');
    }

    const dockHtml = renderToStaticMarkup(
      createElement(AtlasToolsDock, {
        lens: "moon",
        beaconsLighting: true,
        showPalantiri: true,
        solvedRiddles: new Set<RiddlePuzzleId>(["doors-of-durin"]),
        onToggleLens: noop,
        onTriggerBeacons: noop,
        onTogglePalantiri: noop,
        onOpenRiddle: noop,
      }),
    );
    expect(dockHtml).toContain("atlas-tools-dock");
    expect(dockHtml).toContain("Palantír");
    expect(dockHtml).toContain("1/2");
    expect(dockHtml).not.toContain(' style="');

    const palantirNormalHtml = renderToStaticMarkup(
      createElement(PalantirModal, {
        open: true,
        stoneId: "minas-anor",
        visionIndex: 0,
        isRingMode: false,
        onGazeDeeper: noop,
        onSelectStone: noop,
        onClose: noop,
      }),
    );
    expect(palantirNormalHtml).toContain("The Anor-Stone");
    expect(palantirNormalHtml).not.toContain("is-eye-locked");
    expect(palantirNormalHtml).not.toContain(' style="');

    const palantirEyeHtml = renderToStaticMarkup(
      createElement(PalantirModal, {
        open: true,
        stoneId: "orthanc",
        visionIndex: 0,
        isRingMode: true,
        onGazeDeeper: noop,
        onSelectStone: noop,
        onClose: noop,
      }),
    );
    expect(palantirEyeHtml).toContain("is-eye-locked");
    expect(palantirEyeHtml).toContain("The Lidless Eye Answers!");
    expect(palantirEyeHtml).not.toContain(' style="');

    const battleModalHtml = renderToStaticMarkup(
      createElement(BattleModal, {
        open: true,
        battleId: "battle-pelennor",
        onPlaySfx: noop,
        onClose: noop,
      }),
    );
    expect(battleModalHtml).toContain("Battle of the Pelennor Fields");
    expect(battleModalHtml).toContain("War Council Briefing");
    expect(battleModalHtml).toContain("Horn of the Mark");
    expect(battleModalHtml).toContain("Shield Wall");
    expect(battleModalHtml).not.toContain(' style="');

    for (const lens of ["parchment", "moon", "ring"] as const) {
      const mapHtml = renderToStaticMarkup(
        createElement(MiddleEarthMap, {
          svgRef: { current: null },
          camera: { x: 0, y: 0, scale: 1 },
          selection: null,
          lens,
          showBattles: true,
          showTopography: true,
          ambientFx: true,
          activeRoute: null,
          routeProgress: 0,
          timelineSnapshot: evaluateTimelineSnapshot(172),
          focusParty: "frodo-sam",
          questOverlay: {
            currentNode: questNode,
            trailPoints: [questNode.coords],
            flags: new Set<QuestFlag>(["hasPhial"]),
            hoveredChoiceId: null,
            onChoose: noop,
          },
          battleTacticOverlay: {
            tactic: BATTLE_TACTICS_BY_ID.get("battle-pelennor")!,
            phaseIndex: 1,
          },
          showPalantiri: true,
          activePalantirId: "orthanc",
          beaconLitCount: 7,
          easterEggs: {
            shipSailing: true,
            volcanoErupting: true,
            compassSpinning: true,
            smokePuffing: true,
            eaglesSoaring: true,
            morgulBeaming: true,
            leavesDrifting: true,
            isenFlooding: true,
            dragonSmoking: true,
            durinSolved: true,
            gollumSolved: true,
          },
          shouldIgnoreClick: () => false,
          onSelect: noop,
          onSelectRouteStop: noop,
          onSelectTimelineParty: noop,
          onTriggerBeacons: noop,
          onTriggerShip: noop,
          onTriggerVolcano: noop,
          onTriggerCompass: noop,
          onTriggerSmoke: noop,
          onTriggerEagles: noop,
          onTriggerMorgul: noop,
          onTriggerLeaves: noop,
          onTriggerFlood: noop,
          onTriggerDragonSmoke: noop,
          onOpenRiddle: noop,
          onZoomIn: noop,
          onZoomOut: noop,
          onResetView: noop,
          handlers: {
            onPointerDown: noop,
            onPointerMove: noop,
            onPointerUp: noop,
            onPointerCancel: noop,
          },
        }),
      );
      expect(mapHtml).toContain("Minas Tirith");
      expect(mapHtml).toContain("battle-tactics-layer");
      expect(mapHtml).toContain("palantir-network-layer");
      expect(mapHtml).toContain("morgul-beam-ray");
      expect(mapHtml).toContain("mallorn-leaf");
      expect(mapHtml).toContain("isen-flood-wave");
      expect(mapHtml).toContain("dragon-smoke-curl");
      expect(mapHtml).not.toContain(' style="');
    }
  });
});

describe("Riddles, Doors of Durin & procedural audio weights", () => {
  test("Doors of Durin accepts Mellon and provides contextual Gandalf feedback", () => {
    expect(checkDurinAnswer("mellon").solved).toBe(true);
    expect(checkDurinAnswer("  MELLON! ").solved).toBe(true);
    expect(checkDurinAnswer("Pedo mellon a minno").solved).toBe(true);

    const literal = checkDurinAnswer("friend");
    expect(literal.solved).toBe(false);
    expect(literal.reply).toContain("Sindarin");

    expect(checkDurinAnswer("").solved).toBe(false);
  });

  test("Riddles in the Dark validate canonical answers across all 5 riddles", () => {
    const expected = ["Mountain", "wind", "Darkness", "Fish", "time"];
    expect(GOLLUM_RIDDLES.length).toBe(expected.length);
    expected.forEach((ans, idx) => {
      expect(checkGollumRiddleAnswer(idx, ans).correct).toBe(true);
      expect(checkGollumRiddleAnswer(idx, "gondor").correct).toBe(false);
    });
  });

  test("Audio engine remains inert while disabled and computes regional zone weights", () => {
    const engine = new MiddleEarthAudioEngine();
    expect(engine.isEnabled()).toBe(false);
    for (const sfx of [
      "beacon",
      "tactic-phase",
      "palantir-gaze",
      "palantir-eye",
      "morgul-beam",
      "mallorn-leaves",
      "ent-flood",
      "smaug-smoke",
      "battle-order",
      "sword-clash",
      "bow-volley",
      "gate-impact",
    ] as const) {
      engine.playSfx(sfx, 0);
    }

    for (const coord of Object.values(EASTER_EGG_COORDS)) {
      expect(coord.x).toBeGreaterThanOrEqual(0);
      expect(coord.x).toBeLessThanOrEqual(MAP_WIDTH);
      expect(coord.y).toBeGreaterThanOrEqual(0);
      expect(coord.y).toBeLessThanOrEqual(MAP_HEIGHT);
    }

    const rivendellWeights = computeZoneWeights({ x: 725, y: 332 });
    expect(rivendellWeights.elven).toBeGreaterThan(0.8);
    expect(rivendellWeights.mordor).toBe(0);

    const mordorWeights = computeZoneWeights({ x: 1185, y: 736 });
    expect(mordorWeights.mordor).toBeGreaterThan(0.9);
    expect(mordorWeights.elven).toBe(0);
    engine.dispose();
  });
});

describe("Choose Your Path quest graph", () => {
  test("all nodes, references, and all 12 distinct endings across both campaigns are valid and reachable", () => {
    expect(QUEST_ENDINGS.length).toBe(6);
    expect(HOBBIT_QUEST_ENDINGS.length).toBe(6);
    expect(ALL_QUEST_ENDINGS.length).toBe(12);
    expect(QUEST_NODE_BY_ID.size).toBe(QUEST_NODES.length);
    expect(QUEST_NODE_BY_ID.has(QUEST_START_NODE_ID)).toBe(true);

    for (const campaign of QUEST_CAMPAIGN_LIST) {
      const nodeById = new Map(campaign.nodes.map((n) => [n.id, n]));
      const campaignEndings = campaign.nodes.filter((n) => Boolean(n.ending)).map((n) => n.ending!);
      expect(campaignEndings.length).toBe(6);
      expect(nodeById.size).toBe(campaign.nodes.length);
      expect(nodeById.has(campaign.startNodeId)).toBe(true);

      for (const node of campaign.nodes) {
        expect(node.coords.x).toBeGreaterThanOrEqual(0);
        expect(node.coords.x).toBeLessThanOrEqual(MAP_WIDTH);
        expect(node.coords.y).toBeGreaterThanOrEqual(0);
        expect(node.coords.y).toBeLessThanOrEqual(MAP_HEIGHT);
        if (node.locationId) expect(LOCATION_BY_ID.has(node.locationId)).toBe(true);
        if (node.illustrationKind && node.illustrationId) {
          expect(getEntityIllustration(node.illustrationKind, node.illustrationId)).toBeDefined();
        }
        for (const c of node.choices) {
          if (c.nextNodeId) expect(nodeById.has(c.nextNodeId)).toBe(true);
          if (c.outcome) {
            expect(nodeById.has(c.outcome.successNodeId)).toBe(true);
            expect(nodeById.has(c.outcome.fallbackNodeId)).toBe(true);
          }
        }
      }

      // BFS over actual player choices & stat/flag transitions to prove all 6 endings are reachable.
      const reachedEndings = new Set<string>();
      const visited = new Set<string>();
      const queue: Array<{
        nodeId: string;
        stats: typeof campaign.initialStats;
        flags: Set<QuestFlag>;
      }> = [{ nodeId: campaign.startNodeId, stats: campaign.initialStats, flags: new Set() }];

      while (queue.length > 0) {
        const state = queue.shift()!;
        const node = nodeById.get(state.nodeId)!;
        if (node.ending) {
          reachedEndings.add(node.ending.id);
          continue;
        }
        const key = `${state.nodeId}|${state.stats.hope}|${state.stats.stealth}|${state.stats.shadow}|${Array.from(state.flags).sort().join(",")}`;
        if (visited.has(key)) continue;
        visited.add(key);

        for (const choice of node.choices) {
          if (!isChoiceAvailable(choice, state.flags)) continue;
          const resolved = resolveQuestChoice(
            choice,
            state.stats,
            state.flags,
            campaign.startNodeId,
          );
          queue.push({
            nodeId: resolved.nextNodeId,
            stats: resolved.nextStats,
            flags: resolved.nextFlags,
          });
        }
      }

      for (const ending of campaignEndings) {
        expect(reachedEndings.has(ending.id)).toBe(true);
      }
    }
  });
});

describe("Synchronized War of the Ring timeline engine", () => {
  test("formats Shire-Reckoning calendar dates accurately across all key dates", () => {
    expect(formatThirdAgeDay(0)).toBe("Sep 23, T.A. 3018");
    expect(formatThirdAgeDay(13)).toBe("Oct 6, T.A. 3018");
    expect(formatThirdAgeDay(92)).toBe("Dec 25, T.A. 3018");
    expect(formatThirdAgeDay(112)).toBe("Jan 15, T.A. 3019");
    expect(formatThirdAgeDay(153)).toBe("Feb 26, T.A. 3019");
    expect(formatThirdAgeDay(156)).toBe("Feb 29, T.A. 3019");
    expect(formatThirdAgeDay(172)).toBe("Mar 15, T.A. 3019");
    expect(formatThirdAgeDay(182)).toBe("Mar 25, T.A. 3019");
    expect(formatThirdAgeDay(TIMELINE_MAX_DAY)).toBe("Mar 26, T.A. 3019");
  });

  test("evaluates all 4 parties in bounds and shows convergence and divergence", () => {
    for (const track of TIMELINE_TRACKS) {
      expect(track.keyframes.length).toBeGreaterThanOrEqual(8);
    }
    for (const m of TIMELINE_MILESTONES) {
      if (m.battleId) expect(BATTLE_BY_ID.has(m.battleId)).toBe(true);
      if (m.locationId) expect(LOCATION_BY_ID.has(m.locationId)).toBe(true);
    }

    // Dec 25: Fellowship united at Rivendell
    const rivendellSnap = evaluateTimelineSnapshot(92);
    for (const party of rivendellSnap.parties) {
      expect(party.point.x).toBeCloseTo(725, 1);
      expect(party.point.y).toBeCloseTo(332, 1);
      expect(party.trailPath.startsWith("M ")).toBe(true);
    }

    // Mar 15: Split across Gorgoroth, Pelennor Fields, and Minas Tirith
    const pelennorSnap = evaluateTimelineSnapshot(172);
    const frodo = pelennorSnap.parties.find((p) => p.id === "frodo-sam")!;
    const hunters = pelennorSnap.parties.find((p) => p.id === "three-hunters")!;
    expect(frodo.point.x).toBeGreaterThan(1100);
    expect(hunters.point.x).toBeCloseTo(1018, 1);
    expect(pelennorSnap.battleFlares.some((f) => f.battleId === "battle-pelennor")).toBe(true);
    expect(pelennorSnap.shadowSpread).toBeGreaterThan(0.4);
    expect(pelennorSnap.dawnRadiance).toBe(0);

    // Mar 25-26: Shadow clears, Golden Dawn and Great Eagles surge
    const climaxSnap = evaluateTimelineSnapshot(182.9);
    expect(climaxSnap.shadowSpread).toBe(0);
    expect(climaxSnap.dawnRadiance).toBeGreaterThan(0.8);
    expect(climaxSnap.eagleFlightProgress).toBeGreaterThan(0.8);

    // Adaptive playback rate slows down for March climax
    expect(getTimelinePlaybackRate(50, 1)).toBeGreaterThan(getTimelinePlaybackRate(172, 1));
  });
});

describe("Animated battle tactics overlays", () => {
  test("covers all 9 Third Age battles with 3+ valid tactical phases and bounded paths", () => {
    expect(BATTLE_TACTICS.length).toBe(BATTLES.length);
    expect(BATTLE_TACTICS_BY_ID.size).toBe(BATTLES.length);

    for (const battle of BATTLES) {
      const tactic = BATTLE_TACTICS_BY_ID.get(battle.id);
      expect(tactic).toBeDefined();
      expect(tactic!.phases.length).toBeGreaterThanOrEqual(3);
      expect(tactic!.focusCoords.x).toBeGreaterThanOrEqual(0);
      expect(tactic!.focusCoords.x).toBeLessThanOrEqual(MAP_WIDTH);
      expect(tactic!.focusCoords.y).toBeGreaterThanOrEqual(0);
      expect(tactic!.focusCoords.y).toBeLessThanOrEqual(MAP_HEIGHT);
      expect(tactic!.focusScale).toBeGreaterThan(1);

      tactic!.phases.forEach((phase, idx) => {
        expect(phase.step).toBe(idx + 1);
        expect(phase.maneuvers.length).toBeGreaterThanOrEqual(2);
        for (const m of phase.maneuvers) {
          expect(m.path.startsWith("M ")).toBe(true);
          const anchor = getManeuverAnchor(m.path);
          expect(anchor.x).toBeGreaterThanOrEqual(0);
          expect(anchor.x).toBeLessThanOrEqual(MAP_WIDTH);
          expect(anchor.y).toBeGreaterThanOrEqual(0);
          expect(anchor.y).toBeLessThanOrEqual(MAP_HEIGHT);
        }
      });
    }
  });
});

describe("Palantíri seeing-stones network", () => {
  test("defines all 7 Seeing-stones in bounds with valid links and Lidless Eye twist", () => {
    expect(PALANTIRI.length).toBe(7);
    expect(PALANTIR_BY_ID.size).toBe(7);

    for (const stone of PALANTIRI) {
      expect(stone.coords.x).toBeGreaterThanOrEqual(0);
      expect(stone.coords.x).toBeLessThanOrEqual(MAP_WIDTH);
      expect(stone.coords.y).toBeGreaterThanOrEqual(0);
      expect(stone.coords.y).toBeLessThanOrEqual(MAP_HEIGHT);
      expect(stone.visions.length).toBeGreaterThanOrEqual(3);
      expect(stone.linkedIds.length).toBeGreaterThanOrEqual(2);
      for (const linkedId of stone.linkedIds) {
        expect(linkedId).not.toBe(stone.id);
        expect(PALANTIR_BY_ID.has(linkedId)).toBe(true);
      }
    }

    const safeVision = getPalantirVision("minas-anor", 0, false);
    expect(safeVision.isEyeEncounter).toBe(false);

    const ringEyeVision = getPalantirVision("minas-anor", 0, true);
    expect(ringEyeVision.isEyeEncounter).toBe(true);

    const deepOrthancVision = getPalantirVision("orthanc", 3, false);
    expect(deepOrthancVision.isEyeEncounter).toBe(true);
  });
});

describe("Pelennor Fields tactical RTS simulation", () => {
  test("scenario data maps to valid battle and bounded spawn positions", () => {
    expect(BATTLE_SCENARIOS.length).toBeGreaterThanOrEqual(1);
    expect(BATTLE_SCENARIO_BY_ID.get("battle-pelennor")).toBe(PELENNOR_SCENARIO);
    expect(hasBattleScenario("battle-pelennor")).toBe(true);
    expect(BATTLE_BY_ID.has(PELENNOR_SCENARIO.battleId)).toBe(true);

    for (const spawn of [...PELENNOR_SCENARIO.startingCompanies, ...PELENNOR_SCENARIO.phase2Companies]) {
      expect(spawn.x).toBeGreaterThanOrEqual(0);
      expect(spawn.x).toBeLessThanOrEqual(BATTLE_WORLD_WIDTH);
      expect(spawn.y).toBeGreaterThanOrEqual(0);
      expect(spawn.y).toBeLessThanOrEqual(BATTLE_WORLD_HEIGHT);
    }
  });

  test("supports tactical pause, queued multi-unit formation orders, and attack orders", () => {
    const state = createBattleState(PELENNOR_SCENARIO);
    expect(state.phase).toBe("briefing");
    startBattle(state);
    expect(state.phase).toBe("playing");

    selectAllPlayerCompanies(state);
    togglePause(state);
    expect(state.paused).toBe(true);

    const moved = issueMoveOrder(state, { x: 420, y: 280 }, PELENNOR_SCENARIO);
    expect(moved).toBe(true);

    const selectedTargets = state.companies
      .filter((c) => c.side === "free" && c.selected)
      .map((c) => (c.order.kind === "move" ? `${c.order.target.x.toFixed(1)},${c.order.target.y.toFixed(1)}` : ""));
    expect(new Set(selectedTargets).size).toBe(3);

    // Stepping while paused freezes elapsed time and unit coordinates
    const beforeX = state.companies[0]!.x;
    stepBattleState(state, 0.5, PELENNOR_SCENARIO);
    expect(state.elapsedSec).toBe(0);
    expect(state.companies[0]!.x).toBe(beforeX);

    const enemy = state.companies.find((c) => c.side === "shadow")!;
    expect(issueAttackOrder(state, enemy.id)).toBe(true);
    expect(state.companies.filter((c) => c.side === "free" && c.selected).every((c) => c.order.kind === "attack")).toBe(true);
  });

  test("archetype counters, Shield Wall, Horn of the Mark, Phase 2 reinforcements, and end states work", () => {
    expect(getArchetypeMultiplier("cavalry", "archers")).toBeGreaterThan(1.4);
    expect(getArchetypeMultiplier("archers", "troll")).toBeGreaterThan(1.3);
    expect(getArchetypeMultiplier("infantry", "cavalry")).toBeGreaterThan(1.2);
    expect(getArchetypeMultiplier("troll", "infantry")).toBeGreaterThan(1.2);

    // Shield Wall mitigates damage to Free Peoples infantry during real clash
    const baseline = createBattleState(PELENNOR_SCENARIO);
    startBattle(baseline);
    const shielded = createBattleState(PELENNOR_SCENARIO);
    startBattle(shielded);
    expect(activateBattleAbility(shielded, "shield-wall")).toBe(true);
    // Advance both 10s so Vanguard Orcs engage Gondor Guard I & II
    for (let i = 0; i < 200; i++) {
      stepBattleState(baseline, 0.05, PELENNOR_SCENARIO);
      stepBattleState(shielded, 0.05, PELENNOR_SCENARIO);
    }
    const baselineFreeHp = baseline.companies
      .filter((c) => c.side === "free")
      .reduce((sum, c) => sum + c.hp, 0);
    const shieldedFreeHp = shielded.companies
      .filter((c) => c.side === "free")
      .reduce((sum, c) => sum + c.hp, 0);
    expect(shieldedFreeHp).toBeGreaterThan(baselineFreeHp);

    expect(activateBattleAbility(shielded, "horn")).toBe(true);
    expect(shielded.abilities.horn.cooldownRemainingSec).toBeGreaterThan(0);

    // Advance past Phase 2 trigger (22s)
    drainPendingSfx(shielded);
    for (let i = 0; i < 280; i++) {
      stepBattleState(shielded, 0.05, PELENNOR_SCENARIO);
    }
    expect(shielded.phase2Triggered).toBe(true);
    expect(shielded.companies.some((c) => c.id === "rohirrim-theoden")).toBe(true);
    expect(shielded.companies.some((c) => c.id === "olog-hai-troll")).toBe(true);
    expect(drainPendingSfx(shielded)).toContain("rohan-horn");

    // Victory when all Shadow companies fall after Phase 2
    for (const c of shielded.companies) {
      if (c.side === "shadow") c.hp = 0;
    }
    stepBattleState(shielded, 0.05, PELENNOR_SCENARIO);
    expect(shielded.phase).toBe("victory");
    expect(drainPendingSfx(shielded)).toContain("ending-victory");

    // Defeat when Great Gate falls
    baseline.gateHp = 0;
    stepBattleState(baseline, 0.05, PELENNOR_SCENARIO);
    expect(baseline.phase).toBe("defeat");
    expect(drainPendingSfx(baseline)).toContain("ending-shadow");
  });
});
