import { describe, expect, test } from "bun:test";
import { createElement, type ReactElement } from "react";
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
  BATTLE_SCENARIO_BY_ID,
  BATTLE_SCENARIOS,
  BATTLE_WORLD_HEIGHT,
  BATTLE_WORLD_WIDTH,
  PELENNOR_SCENARIO,
  getArchetypeMultiplier,
  hasBattleScenario,
} from "../src/client/data/battleScenarios.ts";
import { BATTLE_TACTICS, BATTLE_TACTICS_BY_ID, getManeuverAnchor } from "../src/client/data/battleTactics.ts";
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
  BATTLE_ILLUSTRATIONS,
  CHARACTER_ILLUSTRATIONS,
  LOCATION_ILLUSTRATIONS,
  getEntityIllustration,
} from "../src/client/data/illustrations.ts";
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
import { PALANTIRI, PALANTIR_BY_ID, getPalantirVision } from "../src/client/data/palantiri.ts";
import {
  ALL_QUEST_ENDINGS,
  ALL_QUEST_NODE_BY_ID,
  INITIAL_QUEST_STATS,
  QUEST_CAMPAIGN_LIST,
  QUEST_CAMPAIGNS,
  QUEST_START_NODE_ID,
  isChoiceAvailable,
  resolveQuestChoice,
} from "../src/client/data/quest.ts";
import { GOLLUM_RIDDLES, checkDurinAnswer, checkGollumRiddleAnswer } from "../src/client/data/riddles.ts";
import { TIMELINE_MAX_DAY, TIMELINE_MILESTONES, TIMELINE_TRACKS } from "../src/client/data/timeline.ts";
import {
  BIOME_WASHES,
  DETAIL_LABELS,
  ELEVATION_CONTOURS,
  ROAD_PATHS,
  WETLAND_CLUSTERS,
} from "../src/client/data/topography.ts";
import type { Point, QuestFlag, RiddlePuzzleId } from "../src/client/data/types.ts";
import { MiddleEarthAudioEngine, computeZoneWeights } from "../src/client/lib/audio.ts";
import {
  activateBattleAbility,
  createBattleState,
  drainPendingSfx,
  issueAttackObjectiveOrder,
  issueAttackOrder,
  issueMoveOrder,
  selectAllPlayerCompanies,
  startBattle,
  stepBattleState,
  togglePause,
} from "../src/client/lib/battleSim.ts";
import {
  MAX_SCALE,
  MIN_SCALE,
  clampCamera,
  focusMapPoint,
  getFitCamera,
  zoomAtPoint,
} from "../src/client/lib/camera.ts";
import { buildSmoothRoutePath, interpolateStops } from "../src/client/lib/route.ts";
import { evaluateTimelineSnapshot, formatThirdAgeDay, getTimelinePlaybackRate } from "../src/client/lib/timeline.ts";
import { buildCsp, getSecurityHeaders } from "../src/security.ts";
import worker from "../src/worker/index.ts";

function expectInBounds(
  pt: Point,
  bounds = { minX: 0, maxX: MAP_WIDTH, minY: 0, maxY: MAP_HEIGHT },
): void {
  expect(pt.x).toBeGreaterThanOrEqual(bounds.minX);
  expect(pt.x).toBeLessThanOrEqual(bounds.maxX);
  expect(pt.y).toBeGreaterThanOrEqual(bounds.minY);
  expect(pt.y).toBeLessThanOrEqual(bounds.maxY);
}

function expectCleanMarkup(element: ReactElement, ...snippets: string[]): string {
  const html = renderToStaticMarkup(element);
  expect(html).not.toContain(' style="');
  for (const snippet of snippets) expect(html).toContain(snippet);
  return html;
}

describe("Third Age lore integrity", () => {
  test("unique IDs and valid map bounds for all entities", () => {
    expect(LOCATION_BY_ID.size).toBe(LOCATIONS.length);
    expect(CHARACTER_BY_ID.size).toBe(CHARACTERS.length);
    expect(BATTLE_BY_ID.size).toBe(BATTLES.length);
    expect(ROUTE_BY_ID.size).toBe(ROUTES.length);

    for (const loc of LOCATIONS) expectInBounds(loc.coords);
    for (const battle of BATTLES) {
      expect(LOCATION_BY_ID.has(battle.locationId)).toBe(true);
      expectInBounds(battle.coords);
      for (const cid of battle.characterIds) expect(CHARACTER_BY_ID.has(cid)).toBe(true);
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
        expectInBounds(stop.coords);
        if (stop.locationId) expect(LOCATION_BY_ID.has(stop.locationId)).toBe(true);
      }
    }
  });

  test("cartography, topography, easter eggs, and illustrations stay bounded and valid", () => {
    expect(MOUNTAIN_GLYPHS.length).toBeGreaterThan(120);
    expect(FOREST_TREES.length).toBeGreaterThan(180);
    expect(RIVER_PATHS.length).toBeGreaterThanOrEqual(20);
    expect(INLAND_LAKES.length).toBeGreaterThanOrEqual(4);
    expect(BIOME_WASHES.length).toBeGreaterThanOrEqual(8);
    expect(ELEVATION_CONTOURS.length).toBeGreaterThanOrEqual(16);
    expect(ROAD_PATHS.length).toBeGreaterThanOrEqual(5);
    expect(WETLAND_CLUSTERS.length).toBeGreaterThanOrEqual(4);

    for (const glyph of MOUNTAIN_GLYPHS) {
      expectInBounds(glyph);
      expect(glyph.scale).toBeGreaterThan(0);
    }
    for (const tree of FOREST_TREES) expectInBounds(tree);
    for (const lbl of DETAIL_LABELS) {
      expectInBounds(lbl, { minX: 20, maxX: MAP_WIDTH - 20, minY: 20, maxY: MAP_HEIGHT - 20 });
    }
    for (const coord of Object.values(EASTER_EGG_COORDS)) expectInBounds(coord);

    for (const [id, plate] of Object.entries(LOCATION_ILLUSTRATIONS)) {
      expect(LOCATION_BY_ID.has(id)).toBe(true);
      expect(getEntityIllustration("location", id)).toEqual(plate);
    }
    for (const [id, plate] of Object.entries(CHARACTER_ILLUSTRATIONS)) {
      expect(CHARACTER_BY_ID.has(id)).toBe(true);
      expect(getEntityIllustration("character", id)).toEqual(plate);
    }
    expect(Object.keys(BATTLE_ILLUSTRATIONS).length).toBe(BATTLES.length);
    for (const battle of BATTLES) {
      const plate = getEntityIllustration("battle", battle.id);
      expect(plate?.src.length).toBeGreaterThan(0);
      expect(plate?.alt.length).toBeGreaterThan(10);
      expect(plate?.caption.length).toBeGreaterThan(10);
    }
  });
});

describe("Camera & route math", () => {
  const vp = { width: 1200, height: 800 };

  test("clamps scale, preserves zoom anchor, and centers within insets", () => {
    const initial = getFitCamera(vp);
    const cursor = { x: 480, y: 310 };
    const zoomed = zoomAtPoint(initial, 1.8, cursor, vp);
    expect((cursor.x - zoomed.x) / zoomed.scale).toBeCloseTo((cursor.x - initial.x) / initial.scale, 5);
    expect((cursor.y - zoomed.y) / zoomed.scale).toBeCloseTo((cursor.y - initial.y) / initial.scale, 5);

    expect(clampCamera({ x: 0, y: 0, scale: 99 }, vp).scale).toBe(MAX_SCALE);
    expect(clampCamera({ x: 0, y: 0, scale: 0.01 }, vp).scale).toBe(MIN_SCALE);

    const target = { x: 800, y: 550 };
    const cam = focusMapPoint(target, vp, 2, { left: 300, right: 400, top: 0, bottom: 0 });
    expect(cam.x + target.x * cam.scale).toBeCloseTo(550, 1);
  });

  test("route path builds cubic curves and clamps endpoint interpolation", () => {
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

describe("Security headers, worker fail-closed, & hash validation", () => {
  test("production CSP & security headers harden browser context and worker fails closed", async () => {
    const prodCsp = buildCsp(false);
    expect(prodCsp).toContain("script-src 'self'");
    expect(prodCsp).toContain("upgrade-insecure-requests");
    expect(prodCsp).not.toContain("unsafe-inline");
    expect(prodCsp).not.toContain("unsafe-eval");
    expect(prodCsp).toContain("frame-ancestors 'none'");

    const devCsp = buildCsp(true);
    expect(devCsp).not.toContain("upgrade-insecure-requests");
    expect(devCsp).toContain("ws:");

    const prodHeaders = getSecurityHeaders(false);
    expect(prodHeaders["X-Frame-Options"]).toBe("DENY");
    expect(prodHeaders["X-Content-Type-Options"]).toBe("nosniff");
    expect(prodHeaders["Cross-Origin-Opener-Policy"]).toBe("same-origin");
    expect(prodHeaders["Cross-Origin-Resource-Policy"]).toBe("same-origin");
    expect(prodHeaders["Strict-Transport-Security"]).toContain("max-age=31536000");
    expect(getSecurityHeaders(true)["Strict-Transport-Security"]).toBeUndefined();

    const postRes = await worker.fetch(new Request("https://example.com/", { method: "POST" }), {
      ASSETS: { fetch: async () => new Response("ok") },
    });
    expect(postRes.status).toBe(405);
    expect(postRes.headers.get("Allow")).toBe("GET, HEAD");
    expect(postRes.headers.get("Content-Security-Policy")).toContain("object-src 'none'");

    const failRes = await worker.fetch(new Request("https://example.com/", { method: "GET" }), {
      ASSETS: {
        fetch: async () => {
          throw new Error("asset store error");
        },
      },
    });
    expect(failRes.status).toBe(500);
    expect(await failRes.text()).toBe("Internal Server Error");
    expect(failRes.headers.get("X-Frame-Options")).toBe("DENY");
  });

  test("parseHashSelection validates strictly", () => {
    expect(parseHashSelection("#location/rivendell")).toEqual({ kind: "location", id: "rivendell" });
    expect(parseHashSelection("#character/aragorn")).toEqual({ kind: "character", id: "aragorn" });
    expect(parseHashSelection("#battle/battle-pelennor")).toEqual({ kind: "battle", id: "battle-pelennor" });
    expect(parseHashSelection("#location/<script>")).toBeNull();
    expect(parseHashSelection("#unknown/rivendell")).toBeNull();
    expect(parseHashSelection("")).toBeNull();
  });
});

describe("UI render integrity", () => {
  test("renders all views, drawers, modals, and map lenses cleanly without inline styles", () => {
    const noop = () => {};
    expectCleanMarkup(createElement(App), "Middle-earth", "Minas Tirith", "Hobbiton", "Terrain", "Battle", "MILES");

    for (const activeTab of ["locations", "characters", "battles", "routes"] as const) {
      const html = expectCleanMarkup(
        createElement(CodexDrawer, {
          open: true,
          activeTab,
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
      expect(html.length).toBeGreaterThan(200);
    }

    const detailBase = { onSelect: noop, onFocusPoint: noop, onStartRoute: noop, onClose: noop };
    for (const selection of [
      { kind: "location", id: "minas-tirith" } as const,
      { kind: "character", id: "aragorn" } as const,
      { kind: "battle", id: "battle-pelennor" } as const,
    ]) {
      expectCleanMarkup(
        createElement(DetailDrawer, { selection, ...detailBase }),
        "folio-prose",
        "folio-plate",
        'loading="lazy"',
        "After the War",
      );
    }

    expectCleanMarkup(
      createElement(DetailDrawer, { selection: { kind: "character", id: "aragorn" }, ...detailBase }),
      "King Elessar&#x27;s Peace",
      "120 years",
    );

    for (const battle of BATTLES) {
      expectCleanMarkup(
        createElement(DetailDrawer, {
          selection: { kind: "battle", id: battle.id },
          activeBattleTactic:
            battle.id === "battle-pelennor" ? { battleId: "battle-pelennor", phaseIndex: 1, playing: true } : null,
          onLaunchBattle: noop,
          onToggleBattleTactics: noop,
          onStepBattleTactic: noop,
          onToggleBattleTacticPlay: noop,
          ...detailBase,
        }),
        "Command Battle",
        battle.name,
      );
    }

    const unillustrated = expectCleanMarkup(
      createElement(DetailDrawer, { selection: { kind: "location", id: "bree" }, ...detailBase }),
      "folio-prose",
    );
    expect(unillustrated).not.toContain("folio-plate");

    expectCleanMarkup(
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
      "Stop 1 /",
    );

    expectCleanMarkup(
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
      "Mar 15, T.A. 3019",
      "Frodo &amp; Sam",
    );

    expectCleanMarkup(
      createElement(TimelineBar, {
        snapshot: evaluateTimelineSnapshot(TIMELINE_MAX_DAY),
        isPlaying: false,
        speed: 1,
        focusParty: "all",
        onTogglePlay: noop,
        onSeekDay: noop,
        onChangeSpeed: noop,
        onFocusParty: noop,
        onSelectEntity: noop,
        onStartAftermathRoute: noop,
        onClose: noop,
      }),
      "Mar 26, T.A. 3019",
      "Aftermath: King&#x27;s Peace",
    );

    const peaceRoute = ROUTE_BY_ID.get("route-kings-peace")!;
    expect(peaceRoute).toBeDefined();
    expectCleanMarkup(
      createElement(RoutePlayer, {
        route: peaceRoute,
        currentStep: 0,
        isPlaying: false,
        followCamera: true,
        onTogglePlay: noop,
        onStepTo: noop,
        onToggleFollow: noop,
        onInspectLocation: noop,
        onClose: noop,
      }),
      "King Elessar&#x27;s Peace",
      "Stop 1 / 8",
    );

    expectCleanMarkup(
      createElement(CodexDrawer, {
        open: true,
        activeTab: "characters",
        searchQuery: "Eldarion",
        factionFilter: "all",
        selection: null,
        activeRouteId: null,
        onFactionFilterChange: noop,
        onSelect: noop,
        onStartRoute: noop,
        onClose: noop,
      }),
      "Aragorn II Elessar",
    );

    const questNode = ALL_QUEST_NODE_BY_ID.get(QUEST_START_NODE_ID)!;
    const questBase = {
      open: true,
      hoveredChoiceId: null,
      onHoverChoice: noop,
      onChoose: noop,
      onRewind: noop,
      onRestart: noop,
      onClose: noop,
    };
    expectCleanMarkup(
      createElement(QuestDrawer, {
        ...questBase,
        node: questNode,
        stats: INITIAL_QUEST_STATS,
        flags: new Set<QuestFlag>(["hasPhial"]),
        historyLength: 1,
        unlockedEndings: new Set(["ending-canon"]),
      }),
      "Council of Elrond",
      "Phial of Galadriel",
    );

    const hobbitCampaign = QUEST_CAMPAIGNS["there-and-back-again"];
    expectCleanMarkup(
      createElement(QuestDrawer, {
        ...questBase,
        campaign: hobbitCampaign,
        node: ALL_QUEST_NODE_BY_ID.get(hobbitCampaign.startNodeId)!,
        stats: hobbitCampaign.initialStats,
        flags: new Set<QuestFlag>(["hasMoonLetters"]),
        historyLength: 0,
        unlockedEndings: new Set(["hobbit-ending-canon"]),
        onSwitchCampaign: noop,
      }),
      "The Doorstep of Bag End",
      "Courage",
      "Burglary",
      "Dragon&#x27;s Wrath",
      "1 / 6",
    );

    expectCleanMarkup(
      createElement(QuestDrawer, {
        ...questBase,
        node: ALL_QUEST_NODE_BY_ID.get("ending-mercy")!,
        stats: { hope: 95, stealth: 90, shadow: 20 },
        flags: new Set<QuestFlag>(["hasPhial", "sparedGollum"]),
        historyLength: 7,
        unlockedEndings: new Set(["ending-mercy"]),
      }),
      "The Pity of Bilbo",
    );

    for (const puzzleId of ["doors-of-durin", "riddles-in-the-dark"] as const) {
      expectCleanMarkup(
        createElement(RiddleModal, {
          open: true,
          puzzleId,
          solvedPuzzles: new Set<RiddlePuzzleId>(),
          onSwitchPuzzle: noop,
          onSolvePuzzle: noop,
          onWrongAttempt: noop,
          onClose: noop,
        }),
        "riddle-dialog",
      );
    }

    expectCleanMarkup(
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
      "atlas-tools-dock",
      "Palantír",
      "1/2",
    );

    const palantirBase = { open: true, visionIndex: 0, onGazeDeeper: noop, onSelectStone: noop, onClose: noop };
    const palantirNormal = expectCleanMarkup(
      createElement(PalantirModal, { ...palantirBase, stoneId: "minas-anor", isRingMode: false }),
      "The Anor-Stone",
    );
    expect(palantirNormal).not.toContain("is-eye-locked");
    expectCleanMarkup(
      createElement(PalantirModal, { ...palantirBase, stoneId: "orthanc", isRingMode: true }),
      "is-eye-locked",
      "The Lidless Eye Answers!",
    );

    const battleModalHtml = expectCleanMarkup(
      createElement(BattleModal, { open: true, battleId: "battle-pelennor", onSelectBattle: noop, onPlaySfx: noop, onClose: noop }),
      "Battle of the Pelennor Fields",
      "War Council Briefing",
      "Horn of the Mark",
      "Shield Wall",
      "Allies: +35% Speed &amp; Attack",
      "Allies: -45% Inf / -25% Other Dmg Taken",
      "battle-ability-briefing",
      "battle-switcher",
    );
    for (const s of BATTLE_SCENARIOS) expect(battleModalHtml).toContain(s.title);
    expectCleanMarkup(
      createElement(BattleModal, { open: true, battleId: "skirmish-weathertop", onSelectBattle: noop, onPlaySfx: noop, onClose: noop }),
      "Skirmish at Weathertop",
      "Firebrands",
      "Stand Fast",
      "Allies: +35% Speed &amp; Attack",
    );

    const activeEggs = {
      ship: true, volcano: true, compass: true, smoke: true, eagles: true,
      morgul: true, leaves: true, flood: true, dragon: true,
    };
    for (const lens of ["parchment", "moon", "ring"] as const) {
      expectCleanMarkup(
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
          questOverlay: { currentNode: questNode, trailPoints: [questNode.coords], flags: new Set<QuestFlag>(["hasPhial"]), hoveredChoiceId: null, onChoose: noop },
          battleTacticOverlay: { tactic: BATTLE_TACTICS_BY_ID.get("battle-pelennor")!, phaseIndex: 1 },
          showPalantiri: true,
          activePalantirId: "orthanc",
          beaconLitCount: 7,
          activeEggs,
          durinSolved: true,
          gollumSolved: true,
          shouldIgnoreClick: () => false,
          onSelect: noop,
          onSelectRouteStop: noop,
          onSelectTimelineParty: noop,
          onTriggerBeacons: noop,
          onTriggerEgg: noop,
          onOpenRiddle: noop,
          onZoomIn: noop,
          onZoomOut: noop,
          onResetView: noop,
          handlers: { onPointerDown: noop, onPointerMove: noop, onPointerUp: noop, onPointerCancel: noop },
        }),
        "Minas Tirith",
        "battle-tactics-layer",
        "palantir-network-layer",
        "morgul-beam-ray",
        "mallorn-leaf",
        "isen-flood-wave",
        "dragon-smoke-curl",
      );
    }
  });
});

describe("Riddles, audio, quests, timeline, tactics & palantíri", () => {
  test("Doors of Durin and Riddles in the Dark validate canonical answers", () => {
    expect(checkDurinAnswer("mellon").solved).toBe(true);
    expect(checkDurinAnswer("  MELLON! ").solved).toBe(true);
    expect(checkDurinAnswer("Pedo mellon a minno").solved).toBe(true);
    expect(checkDurinAnswer("friend").reply).toContain("Sindarin");
    expect(checkDurinAnswer("").solved).toBe(false);

    const expected = ["Mountain", "wind", "Darkness", "Fish", "time"];
    expect(GOLLUM_RIDDLES.length).toBe(expected.length);
    expected.forEach((ans, idx) => {
      expect(checkGollumRiddleAnswer(idx, ans).correct).toBe(true);
      expect(checkGollumRiddleAnswer(idx, "gondor").correct).toBe(false);
    });
  });

  test("Audio engine remains inert when disabled and computes regional zone weights", () => {
    const engine = new MiddleEarthAudioEngine();
    expect(engine.isEnabled()).toBe(false);
    for (const sfx of ["beacon", "tactic-phase", "palantir-eye", "battle-order", "gate-impact"] as const) {
      engine.playSfx(sfx, 0);
    }
    expect(computeZoneWeights({ x: 725, y: 332 }).elven).toBeGreaterThan(0.8);
    expect(computeZoneWeights({ x: 1185, y: 736 }).mordor).toBeGreaterThan(0.9);
    engine.dispose();
  });

  test("Choose Your Path quest graph reaches all 12 endings across both campaigns", () => {
    expect(ALL_QUEST_ENDINGS.length).toBe(12);
    for (const campaign of QUEST_CAMPAIGN_LIST) {
      const nodeById = new Map(campaign.nodes.map((n) => [n.id, n]));
      const endings = campaign.nodes.filter((n) => Boolean(n.ending)).map((n) => n.ending!);
      expect(endings.length).toBe(6);
      expect(nodeById.has(campaign.startNodeId)).toBe(true);

      for (const node of campaign.nodes) {
        expectInBounds(node.coords);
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

      const reached = new Set<string>();
      const visited = new Set<string>();
      const queue = [{ nodeId: campaign.startNodeId, stats: campaign.initialStats, flags: new Set<QuestFlag>() }];
      while (queue.length > 0) {
        const s = queue.shift()!;
        const node = nodeById.get(s.nodeId)!;
        if (node.ending) {
          reached.add(node.ending.id);
          continue;
        }
        const key = `${s.nodeId}|${s.stats.hope}|${s.stats.stealth}|${s.stats.shadow}|${Array.from(s.flags).sort().join(",")}`;
        if (visited.has(key)) continue;
        visited.add(key);
        for (const c of node.choices) {
          if (!isChoiceAvailable(c, s.flags)) continue;
          const res = resolveQuestChoice(c, s.stats, s.flags, campaign.startNodeId);
          queue.push({ nodeId: res.nextNodeId, stats: res.nextStats, flags: res.nextFlags });
        }
      }
      for (const e of endings) expect(reached.has(e.id)).toBe(true);
    }
  });

  test("War Timeline, Battle Tactics, and Palantíri network invariants hold", () => {
    expect(formatThirdAgeDay(0)).toBe("Sep 23, T.A. 3018");
    expect(formatThirdAgeDay(92)).toBe("Dec 25, T.A. 3018");
    expect(formatThirdAgeDay(172)).toBe("Mar 15, T.A. 3019");
    expect(formatThirdAgeDay(TIMELINE_MAX_DAY)).toBe("Mar 26, T.A. 3019");

    for (const track of TIMELINE_TRACKS) expect(track.keyframes.length).toBeGreaterThanOrEqual(8);
    for (const m of TIMELINE_MILESTONES) {
      if (m.battleId) expect(BATTLE_BY_ID.has(m.battleId)).toBe(true);
      if (m.locationId) expect(LOCATION_BY_ID.has(m.locationId)).toBe(true);
    }

    for (const p of evaluateTimelineSnapshot(92).parties) {
      expect(p.point.x).toBeCloseTo(725, 1);
      expect(p.point.y).toBeCloseTo(332, 1);
    }
    const pelennorSnap = evaluateTimelineSnapshot(172);
    expect(pelennorSnap.battleFlares.some((f) => f.battleId === "battle-pelennor")).toBe(true);
    expect(evaluateTimelineSnapshot(182.9).dawnRadiance).toBeGreaterThan(0.8);
    expect(evaluateTimelineSnapshot(TIMELINE_MAX_DAY).headline).toContain("King Elessar");
    expect(getTimelinePlaybackRate(50, 1)).toBeGreaterThan(getTimelinePlaybackRate(172, 1));
    expect(getTimelinePlaybackRate(172, 2)).toBeCloseTo(getTimelinePlaybackRate(172, 1) * 2, 5);
    expect(getTimelinePlaybackRate(172, 1)).toBeGreaterThan(getTimelinePlaybackRate(182, 1));

    let total1xSec = 0;
    const stepDays = 0.25;
    for (let d = 0; d < TIMELINE_MAX_DAY; d += stepDays) {
      total1xSec += stepDays / getTimelinePlaybackRate(d, 1);
    }
    expect(total1xSec).toBeGreaterThan(55);
    expect(total1xSec).toBeLessThan(80);

    expect(BATTLE_TACTICS.length).toBe(BATTLES.length);
    for (const b of BATTLES) {
      const tactic = BATTLE_TACTICS_BY_ID.get(b.id)!;
      expect(tactic.phases.length).toBeGreaterThanOrEqual(3);
      expectInBounds(tactic.focusCoords);
      tactic.phases.forEach((p, idx) => {
        expect(p.step).toBe(idx + 1);
        for (const m of p.maneuvers) expectInBounds(getManeuverAnchor(m.path));
      });
    }

    expect(PALANTIRI.length).toBe(7);
    for (const s of PALANTIRI) {
      expectInBounds(s.coords);
      for (const lid of s.linkedIds) expect(PALANTIR_BY_ID.has(lid) && lid !== s.id).toBe(true);
    }
    expect(getPalantirVision("minas-anor", 0, false).isEyeEncounter).toBe(false);
    expect(getPalantirVision("minas-anor", 0, true).isEyeEncounter).toBe(true);
    expect(getPalantirVision("orthanc", 3, false).isEyeEncounter).toBe(true);
  });
});

describe("All 9 Third Age tactical RTS battles", () => {
  test("all 9 battles have valid bounded scenarios and run cleanly through Phase 2", () => {
    expect(BATTLE_SCENARIOS.length).toBe(BATTLES.length);
    expect(BATTLE_SCENARIO_BY_ID.size).toBe(BATTLES.length);

    for (const battle of BATTLES) {
      expect(hasBattleScenario(battle.id)).toBe(true);
      const scenario = BATTLE_SCENARIO_BY_ID.get(battle.id)!;
      expectInBounds(scenario.objective, { minX: 0, maxX: BATTLE_WORLD_WIDTH, minY: 0, maxY: BATTLE_WORLD_HEIGHT });

      for (const spawn of [...scenario.startingCompanies, ...scenario.phase2Companies]) {
        expectInBounds(spawn, scenario.bounds);
        if (spawn.initialTarget) expectInBounds(spawn.initialTarget, scenario.bounds);
      }

      const sim = createBattleState(scenario);
      expect(sim.abilities.horn.effectSummary.length).toBeGreaterThan(10);
      expect(sim.abilities["shield-wall"].effectSummary).toContain("Dmg Taken");
      startBattle(sim);
      for (let i = 0; i < 600 && sim.phase === "playing"; i++) {
        stepBattleState(sim, 0.05, scenario);
      }
      expect(sim.phase2Triggered).toBe(true);
      for (const c of sim.companies) {
        expect(Number.isFinite(c.x) && Number.isFinite(c.y)).toBe(true);
        if (c.hp > 0) expectInBounds(c, scenario.bounds);
      }
    }
  });

  test("pause, formation move, attack orders, abilities, and all 3 objective modes work", () => {
    expect(getArchetypeMultiplier("cavalry", "archers")).toBeGreaterThan(1.4);
    expect(getArchetypeMultiplier("archers", "heavy")).toBeGreaterThan(1.3);
    expect(getArchetypeMultiplier("infantry", "cavalry")).toBeGreaterThan(1.2);
    expect(getArchetypeMultiplier("heavy", "infantry")).toBeGreaterThan(1.2);

    // Pause, formation move, and attack orders
    const state = createBattleState(PELENNOR_SCENARIO);
    startBattle(state);
    selectAllPlayerCompanies(state);
    togglePause(state);
    expect(issueMoveOrder(state, { x: 420, y: 280 }, PELENNOR_SCENARIO)).toBe(true);
    const targets = state.companies
      .filter((c) => c.side === "free" && c.selected)
      .map((c) => (c.order.kind === "move" ? `${c.order.target.x.toFixed(1)},${c.order.target.y.toFixed(1)}` : ""));
    expect(new Set(targets).size).toBe(3);

    const beforeX = state.companies[0]!.x;
    stepBattleState(state, 0.5, PELENNOR_SCENARIO);
    expect(state.elapsedSec).toBe(0);
    expect(state.companies[0]!.x).toBe(beforeX);

    const enemy = state.companies.find((c) => c.side === "shadow")!;
    expect(issueAttackOrder(state, enemy.id)).toBe(true);

    // Defend mode: Shield Wall mitigation, Phase 2 horn, objective defeat & rout victory
    const base = createBattleState(PELENNOR_SCENARIO);
    startBattle(base);
    const shielded = createBattleState(PELENNOR_SCENARIO);
    startBattle(shielded);
    expect(activateBattleAbility(shielded, "shield-wall")).toBe(true);
    for (let i = 0; i < 200; i++) {
      stepBattleState(base, 0.05, PELENNOR_SCENARIO);
      stepBattleState(shielded, 0.05, PELENNOR_SCENARIO);
    }
    const sumFree = (s: typeof base) =>
      s.companies.filter((c) => c.side === "free").reduce((sum, c) => sum + c.hp, 0);
    expect(sumFree(shielded)).toBeGreaterThan(sumFree(base));
    expect(activateBattleAbility(shielded, "horn")).toBe(true);
    drainPendingSfx(shielded);
    for (let i = 0; i < 280; i++) stepBattleState(shielded, 0.05, PELENNOR_SCENARIO);
    expect(shielded.phase2Triggered).toBe(true);
    expect(drainPendingSfx(shielded)).toContain("rohan-horn");

    for (const c of shielded.companies) if (c.side === "shadow") c.hp = 0;
    stepBattleState(shielded, 0.05, PELENNOR_SCENARIO);
    expect(shielded.phase).toBe("victory");
    expect(drainPendingSfx(shielded)).toContain("ending-victory");

    base.objectiveHp = 0;
    stepBattleState(base, 0.05, PELENNOR_SCENARIO);
    expect(base.phase).toBe("defeat");
    expect(drainPendingSfx(base)).toContain("ending-shadow");

    // Objective Y-convergence fix: Shadow marching on Great Gate updates both x and y
    const yCheck = createBattleState(PELENNOR_SCENARIO);
    startBattle(yCheck);
    for (const c of yCheck.companies) {
      if (c.id !== "citadel-archers" && c.id !== "morgul-orcs-1") c.hp = 0;
    }
    const orcStartY = yCheck.companies.find((c) => c.id === "morgul-orcs-1")!.y;
    for (let i = 0; i < 40; i++) stepBattleState(yCheck, 0.05, PELENNOR_SCENARIO);
    expect(yCheck.companies.find((c) => c.id === "morgul-orcs-1")!.y).toBeGreaterThan(orcStartY);

    // Assault mode (Azanulbizar): Free Peoples advance and damage Shadow stronghold, winning when destroyed
    const azan = BATTLE_SCENARIO_BY_ID.get("battle-azanulbizar")!;
    const assaultState = createBattleState(azan);
    startBattle(assaultState);
    for (const c of assaultState.companies) if (c.side === "shadow") c.hp = 0;
    selectAllPlayerCompanies(assaultState);
    expect(issueAttackObjectiveOrder(assaultState, azan)).toBe(true);
    for (let i = 0; i < 240 && assaultState.phase === "playing"; i++) {
      stepBattleState(assaultState, 0.05, azan);
    }
    expect(assaultState.objectiveHp).toBeLessThan(assaultState.objectiveMaxHp);
    assaultState.objectiveHp = 0;
    stepBattleState(assaultState, 0.05, azan);
    expect(assaultState.phase).toBe("victory");

    // Survive mode (Weathertop): holding out for surviveSec wins; losing all Free Peoples loses
    const weathertop = BATTLE_SCENARIO_BY_ID.get("skirmish-weathertop")!;
    const surviveWin = createBattleState(weathertop);
    startBattle(surviveWin);
    surviveWin.elapsedSec = (weathertop.objective.surviveSec ?? 45) + 0.1;
    stepBattleState(surviveWin, 0.05, weathertop);
    expect(surviveWin.phase).toBe("victory");

    const surviveLose = createBattleState(weathertop);
    startBattle(surviveLose);
    for (const c of surviveLose.companies) if (c.side === "free") c.hp = 0;
    stepBattleState(surviveLose, 0.05, weathertop);
    expect(surviveLose.phase).toBe("defeat");
  });
});
