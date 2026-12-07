import { describe, expect, test } from "bun:test";
import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { App, DEFAULT_BATTLE_ID, DEFAULT_TIMELINE_ERA_ID } from "../src/client/App.tsx";
import { AtlasToolsDock } from "../src/client/components/AtlasToolsDock.tsx";
import { BattleModal, buildBriefingRoster } from "../src/client/components/BattleModal.tsx";
import { BattlePalantirHud } from "../src/client/components/BattlePalantirHud.tsx";
import { BattleUnitCard, buildUnitCardDataFromSpawn } from "../src/client/components/BattleUnitCard.tsx";
import { CodexDrawer } from "../src/client/components/CodexDrawer.tsx";
import { DetailDrawer } from "../src/client/components/DetailDrawer.tsx";
import { ErrorBoundary } from "../src/client/components/ErrorBoundary.tsx";
import { MiddleEarthMap } from "../src/client/components/MiddleEarthMap.tsx";
import { ModesLauncher } from "../src/client/components/ModesLauncher.tsx";
import { PalantirModal } from "../src/client/components/PalantirModal.tsx";
import { QuestDrawer } from "../src/client/components/QuestDrawer.tsx";
import { RedBookModal } from "../src/client/components/RedBookModal.tsx";
import { RiddleModal } from "../src/client/components/RiddleModal.tsx";
import { RoutePlayer } from "../src/client/components/RoutePlayer.tsx";
import { TimelineBar } from "../src/client/components/TimelineBar.tsx";
import { TopBar } from "../src/client/components/TopBar.tsx";
import { AGES_CHRONICLE } from "../src/client/data/ages.ts";
import { ATMOSPHERE_MOTES, ATMOSPHERE_PRESETS } from "../src/client/data/atmosphere.ts";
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
import { BATTLE_UNIT_PROFILES, getBattleUnitProfile } from "../src/client/data/battleUnits.ts";
import {
  EASTER_EGG_COORDS,
  FOREST_TREES,
  INLAND_LAKES,
  MAP_HEIGHT,
  MAP_WIDTH,
  MOUNTAIN_GLYPHS,
  RIVER_PATHS,
} from "../src/client/data/geography.ts";
import { RED_BOOK_CHAPTERS, RED_BOOK_STAMPS } from "../src/client/data/journal.ts";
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
import {
  TIMELINE_ERAS,
  TIMELINE_MAX_DAY,
  TIMELINE_MILESTONES,
  TIMELINE_TRACKS,
} from "../src/client/data/timeline.ts";
import {
  BIOME_WASHES,
  DETAIL_LABELS,
  ELEVATION_CONTOURS,
  ROAD_PATHS,
  WETLAND_CLUSTERS,
} from "../src/client/data/topography.ts";
import type { Point, QuestFlag, RiddlePuzzleId } from "../src/client/data/types.ts";
import { renderBattleCanvas, renderBattleMinimap } from "../src/client/lib/battleRenderer.ts";
import {
  BATTLE_PLAYBACK_PACE,
  STANCE_MODIFIERS,
  activateBattleAbility,
  castBattlePower,
  createBattleState,
  extractBattleHud,
  extractCompanySnapshot,
  findBestPowerTarget,
  issueAttackObjectiveOrder,
  issueAttackOrder,
  issueMoveOrder,
  selectAllPlayerCompanies,
  selectCompanyById,
  setBattleSpeed,
  setSelectedStance,
  startBattle,
  stepBattleState,
  togglePause,
} from "../src/client/lib/battleSim.ts";
import { createBeaconSequenceController } from "../src/client/lib/beacons.ts";
import {
  MAX_SCALE,
  MIN_SCALE,
  clampCamera,
  focusMapPoint,
  getFitCamera,
  zoomAtPoint,
} from "../src/client/lib/camera.ts";
import {
  addUniqueId,
  createEmptyJournalProgress,
  evaluateRedBookStamps,
  getNewlyEarnedStamps,
  sanitizeJournalProgress,
} from "../src/client/lib/journal.ts";
import { buildSmoothRoutePath, interpolateStops } from "../src/client/lib/route.ts";
import {
  evaluateTimelineFocusBounds,
  evaluateTimelinePartyPoint,
  evaluateTimelineSnapshot,
  formatThirdAgeDay,
  getTimelinePlaybackRate,
} from "../src/client/lib/timeline.ts";
import {
  DEFAULT_RING_TARGET,
  createInitialNazgulPursuit,
  getWraithThreatSummary,
  stepNazgulPursuit,
} from "../src/client/lib/wraithPursuit.ts";
import { CSP_HEADER, SECURITY_HEADERS } from "../src/security.ts";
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
    expect(AGES_CHRONICLE.length).toBe(3);
    for (const age of AGES_CHRONICLE) {
      if (age.routeId) expect(ROUTE_BY_ID.has(age.routeId)).toBe(true);
      for (const lid of age.highlightLocationIds) expect(LOCATION_BY_ID.has(lid)).toBe(true);
      expect(getEntityIllustration(age.illustrationKind, age.illustrationId)).toBeDefined();
    }
  });

  test("cartography, topography, easter eggs, and illustrations stay bounded and valid", () => {
    expect(MOUNTAIN_GLYPHS.length).toBeGreaterThan(0);
    expect(FOREST_TREES.length).toBeGreaterThan(0);
    expect(RIVER_PATHS.length).toBeGreaterThan(0);
    expect(INLAND_LAKES.length).toBeGreaterThan(0);
    expect(BIOME_WASHES.length).toBeGreaterThan(0);
    expect(ELEVATION_CONTOURS.length).toBeGreaterThan(0);
    expect(ROAD_PATHS.length).toBeGreaterThan(0);
    expect(WETLAND_CLUSTERS.length).toBeGreaterThan(0);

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
  test("production CSP & security headers harden browser context, worker runs first, and worker fails closed", async () => {
    expect(CSP_HEADER).toContain("default-src 'none'");
    expect(CSP_HEADER).toContain("script-src 'self'");
    expect(CSP_HEADER).toContain("img-src 'self'");
    expect(CSP_HEADER).toContain("base-uri 'none'");
    expect(CSP_HEADER).toContain("frame-ancestors 'none'");
    expect(CSP_HEADER).toContain("upgrade-insecure-requests");
    expect(CSP_HEADER).not.toContain("data:");
    expect(CSP_HEADER).not.toContain("unsafe-inline");
    expect(CSP_HEADER).not.toContain("unsafe-eval");

    expect(SECURITY_HEADERS["X-Frame-Options"]).toBe("DENY");
    expect(SECURITY_HEADERS["X-Content-Type-Options"]).toBe("nosniff");
    expect(SECURITY_HEADERS["X-Permitted-Cross-Domain-Policies"]).toBe("none");
    expect(SECURITY_HEADERS["Cross-Origin-Opener-Policy"]).toBe("same-origin");
    expect(SECURITY_HEADERS["Cross-Origin-Resource-Policy"]).toBe("same-origin");
    expect(SECURITY_HEADERS["Strict-Transport-Security"]).toContain("max-age=31536000");

    expect(getEntityIllustration("location", "toString")).toBeUndefined();
    expect(getBattleUnitProfile("constructor")).toEqual(BATTLE_UNIT_PROFILES["gondor-guard"]!);

    const wrangler = (await Bun.file("wrangler.json").json()) as {
      assets?: { binding?: string; run_worker_first?: boolean };
    };
    expect(wrangler.assets?.binding).toBe("ASSETS");
    expect(wrangler.assets?.run_worker_first).toBe(true);

    const postRes = await worker.fetch(new Request("https://example.com/", { method: "POST" }), {
      ASSETS: { fetch: () => Promise.resolve(new Response("ok")) },
    });
    expect(postRes.status).toBe(405);
    expect(postRes.headers.get("Allow")).toBe("GET, HEAD");
    expect(postRes.headers.get("Content-Security-Policy")).toContain("object-src 'none'");

    const failRes = await worker.fetch(new Request("https://example.com/", { method: "GET" }), {
      ASSETS: {
        fetch: () => Promise.reject(new Error("asset store error")),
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

    expectCleanMarkup(
      createElement(ErrorBoundary, null, createElement(App)),
      "Middle-earth",
      "Minas Tirith",
      "Hobbiton",
      "Lore Codex",
      "Modes",
      "Secrets",
      "MILES",
    );
    const crashedBoundary = new ErrorBoundary({ children: null });
    crashedBoundary.state = ErrorBoundary.getDerivedStateFromError();
    expectCleanMarkup(crashedBoundary.render() as ReactElement, 'role="alert"', "Try Again", "Reload Atlas");

    const topBarBase = {
      searchQuery: "",
      showBattles: true,
      showTopography: true,
      ambientFx: true,
      onGoHome: noop,
      onSearchChange: noop,
      onToggleBattles: noop,
      onToggleTopography: noop,
      onToggleAmbientFx: noop,
    };
    const topBarCollapsed = expectCleanMarkup(createElement(TopBar, topBarBase), 'aria-expanded="false"');
    expect(topBarCollapsed).not.toContain("layer-settings-menu");
    expectCleanMarkup(
      createElement(TopBar, {
        ...topBarBase,
        showBattles: false,
        atmosphere: "caradhras-snow",
        defaultLayersOpen: true,
      }),
      'aria-expanded="true"',
      "Map Layers",
      "2/3",
      "Atmosphere",
      '<span class="tools-menu-title">Terrain</span>',
      '<span class="tools-menu-sublabel">Relief &amp; roads</span>',
      "Snows of Caradhras",
      "Hornburg Storm",
      '<span class="tools-menu-title">Starlight of Lórien</span>',
      '<span class="tools-menu-sublabel">Mallorn gold &amp; twilight</span>',
    );

    const modesBase = {
      timelineOpen: false,
      questOpen: false,
      battleOpen: false,
      onToggleTimeline: noop,
      onToggleQuest: noop,
      onToggleBattle: noop,
    };
    expect(expectCleanMarkup(createElement(ModesLauncher, modesBase), "Modes", 'aria-expanded="false"')).not.toContain(
      "modes-menu",
    );
    expectCleanMarkup(
      createElement(ModesLauncher, {
        ...modesBase,
        questOpen: true,
        journalEarnedCount: 4,
        journalTotalCount: 12,
        defaultOpen: true,
      }),
      'aria-expanded="true"',
      "Atlas Modes",
      "Timeline",
      "Quest",
      "Battle",
      "Red Book",
      "4/12",
      "Active",
    );

    const codexBase = {
      open: true,
      searchQuery: "",
      factionFilter: "all" as const,
      selection: null,
      activeRouteId: null,
      onSelectTab: noop,
      onFactionFilterChange: noop,
      onSelect: noop,
      onStartRoute: noop,
      onClose: noop,
    };
    expect(
      expectCleanMarkup(createElement(CodexDrawer, { ...codexBase, activeTab: "locations" }), 'aria-expanded="false"', "Cities"),
    ).not.toContain("drawer-picker-menu");
    expectCleanMarkup(
      createElement(CodexDrawer, { ...codexBase, activeTab: "locations", defaultMenuOpen: true }),
      "drawer-picker-menu",
      'aria-expanded="true"',
      "Characters",
      "Battles",
      "Routes",
      "Ages",
    );
    expectCleanMarkup(
      createElement(CodexDrawer, { ...codexBase, activeTab: "ages", onOpenTimeline: noop }),
      "Second to Fourth Age",
      "End of the Second Age",
      "Parties Involved",
      "High Elves of Lindon",
      "Dwarves of Khazad-dûm",
      "Open Last Alliance Timeline",
      "Open King&#x27;s Peace Timeline",
    );
    expectCleanMarkup(
      createElement(CodexDrawer, { ...codexBase, activeTab: "locations", searchQuery: "Shelob" }),
      "Matches in other chapters:",
      "Characters (1)",
    );

    const detailBase = { onSelect: noop, onFocusPoint: noop, onStartRoute: noop, onClose: noop };
    for (const selection of [
      { kind: "location", id: "minas-tirith" } as const,
      { kind: "character", id: "aragorn" } as const,
      { kind: "battle", id: "battle-pelennor" } as const,
    ]) {
      expectCleanMarkup(
        createElement(DetailDrawer, {
          selection,
          activeBattleTactic:
            selection.id === "battle-pelennor" ? { battleId: "battle-pelennor", phaseIndex: 1, playing: true } : null,
          onLaunchBattle: noop,
          onToggleBattleTactics: noop,
          onStepBattleTactic: noop,
          onToggleBattleTacticPlay: noop,
          ...detailBase,
        }),
        'loading="lazy"',
        selection.kind === "battle" ? "Command Battle" : "After the War",
      );
    }
    expect(
      expectCleanMarkup(createElement(DetailDrawer, { selection: { kind: "location", id: "rivendell" }, ...detailBase }), "Prologue · End of the Second Age"),
    ).not.toContain("drawer-picker");
    expectCleanMarkup(
      createElement(DetailDrawer, { selection: { kind: "battle", id: DEFAULT_BATTLE_ID }, onLaunchBattle: noop, ...detailBase }),
      "Second Age Battle",
      "Battle of the Last Alliance",
      "High King Gil-galad",
      "War-Table Objective",
      "Command Battle",
      "Command Shadow",
      'aria-expanded="false"',
      "1/10",
    );
    expect(
      expectCleanMarkup(createElement(DetailDrawer, { selection: { kind: "location", id: "bree" }, ...detailBase }), "Bree"),
    ).not.toContain("folio-plate");

    expectCleanMarkup(
      createElement(RoutePlayer, {
        route: ROUTE_BY_ID.get("route-kings-peace")!,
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
      createElement(RoutePlayer, {
        route: ROUTE_BY_ID.get("route-last-alliance")!,
        currentStep: 5,
        isPlaying: false,
        followCamera: true,
        speed: 1,
        onTogglePlay: noop,
        onRestart: noop,
        onStepTo: noop,
        onToggleFollow: noop,
        onToggleSpeed: noop,
        onInspectLocation: noop,
        onBackToTimeline: noop,
        onClose: noop,
      }),
      "Battle Plain of Dagorlad",
      "Stop 6 / 8",
      "Parties:",
      "Dúnedain of Gondor",
      "← Timeline",
      "Replay route from start",
    );

    const timelineBase = {
      isPlaying: false,
      speed: 1 as const,
      focusParty: "all" as const,
      onSelectEra: noop,
      onTogglePlay: noop,
      onRestart: noop,
      onSeekDay: noop,
      onChangeSpeed: noop,
      onFocusParty: noop,
      onSelectEntity: noop,
      onClose: noop,
    };
    expect(DEFAULT_TIMELINE_ERA_ID).toBe(TIMELINE_ERAS[0]!.id);
    expectCleanMarkup(
      createElement(TimelineBar, {
        snapshot: evaluateTimelineSnapshot(0, DEFAULT_TIMELINE_ERA_ID),
        activeEraId: DEFAULT_TIMELINE_ERA_ID,
        ...timelineBase,
      }),
      "The Last Alliance · Prologue",
      "S.A. 3429",
    );
    expect(
      expectCleanMarkup(
        createElement(TimelineBar, {
          snapshot: evaluateTimelineSnapshot(0, "war-of-the-ring"),
          activeEraId: "war-of-the-ring",
          ...timelineBase,
        }),
        'aria-expanded="false"',
        "War of the Ring",
        "0.5×",
        "Replay timeline from start",
        "Choose an era above and press Play to begin.",
      ),
    ).not.toContain("drawer-picker-menu");
    expectCleanMarkup(
      createElement(TimelineBar, { snapshot: evaluateTimelineSnapshot(172), ...timelineBase }),
      "Mar 15, T.A. 3019",
      "Frodo &amp; Sam",
    );
    expectCleanMarkup(
      createElement(TimelineBar, {
        snapshot: evaluateTimelineSnapshot(70, "last-alliance"),
        activeEraId: "last-alliance",
        defaultMenuOpen: true,
        ...timelineBase,
      }),
      'aria-expanded="true"',
      "drawer-picker-menu",
      "The Last Alliance",
      "The King&#x27;s Peace",
      "S.A. 3434",
      "High Elves of Lindon &amp; Imladris",
      "Dúnedain of Arnor (Elendil)",
      "Dúnedain of Gondor (Isildur &amp; Anárion)",
      "Elves",
      "Men",
      "Dwarves",
      "Shadow",
      "Inspect Battle",
    );
    expectCleanMarkup(
      createElement(TimelineBar, {
        snapshot: evaluateTimelineSnapshot(TIMELINE_MAX_DAY, "war-of-the-ring"),
        activeEraId: "war-of-the-ring",
        ...timelineBase,
      }),
      "Continue to Aftermath: King&#x27;s Peace →",
    );
    expectCleanMarkup(
      createElement(TimelineBar, {
        snapshot: evaluateTimelineSnapshot(20, "kings-peace"),
        activeEraId: "kings-peace",
        ...timelineBase,
      }),
      "The King&#x27;s Peace",
      "Aftermath",
      "Aug, T.A. 3019",
      "King Elessar &amp; Arwen",
      "Gandalf the White",
      "Elrond, Galadriel &amp; Celeborn",
      "Legolas &amp; Elves of Ithilien",
      "Gimli &amp; Dwarves of Erebor",
      "Men",
      "Wizard",
      "Hobbits",
      "Elves",
      "Dwarves",
    );

    expect(DEFAULT_BATTLE_ID).toBe(BATTLES[0]!.id);
    expect(DEFAULT_BATTLE_ID).toBe(BATTLE_SCENARIOS[0]!.id);
    expect(expectCleanMarkup(createElement(DetailDrawer, { selection: null, ...detailBase }))).toBe("");
    const battleDetailDropdownHtml = expectCleanMarkup(
      createElement(DetailDrawer, {
        selection: { kind: "battle", id: DEFAULT_BATTLE_ID },
        freeWonBattleIds: new Set(["battle-pelennor"]),
        shadowWonBattleIds: new Set(["battle-helms-deep"]),
        defaultBattleMenuOpen: true,
        onLaunchBattle: noop,
        ...detailBase,
      }),
      "drawer-picker-menu",
      'aria-expanded="true"',
      `aria-label="${BATTLES[0]!.name}"`,
      "Command Battle",
      "Command Shadow",
      "Free ✓",
      "Shadow ✓",
    );
    for (const b of BATTLES) expect(battleDetailDropdownHtml).toContain(b.name);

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
    expect(
      expectCleanMarkup(
        createElement(QuestDrawer, {
          ...questBase,
          node: questNode,
          stats: INITIAL_QUEST_STATS,
          flags: new Set<QuestFlag>(["hasPhial"]),
          historyLength: 1,
          unlockedEndings: new Set(["ending-canon"]),
        }),
        'aria-expanded="false"',
        "Council of Elrond",
        "1 / 6 fates",
      ),
    ).not.toContain("drawer-picker-menu");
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
        defaultMenuOpen: true,
        onSwitchCampaign: noop,
      }),
      'aria-expanded="true"',
      "There &amp; Back Again",
      "The Doorstep of Bag End",
    );

    for (const puzzleId of ["doors-of-durin", "riddles-in-the-dark"] as const) {
      expectCleanMarkup(
        createElement(RiddleModal, {
          open: true,
          puzzleId,
          solvedPuzzles: new Set<RiddlePuzzleId>(),
          onSwitchPuzzle: noop,
          onSolvePuzzle: noop,
          onClose: noop,
        }),
        'role="dialog"',
      );
    }

    const dockBase = { onToggleLens: noop, onTriggerBeacons: noop, onTogglePalantiri: noop, onOpenRiddle: noop };
    expect(
      expectCleanMarkup(
        createElement(AtlasToolsDock, {
          ...dockBase,
          lens: "parchment",
          beaconsLighting: false,
          showPalantiri: false,
          solvedRiddles: new Set<RiddlePuzzleId>(),
        }),
        "Secrets &amp; Lenses",
        'aria-expanded="false"',
      ),
    ).not.toContain("tools-dropdown-menu");
    expectCleanMarkup(
      createElement(AtlasToolsDock, {
        ...dockBase,
        lens: "moon",
        beaconsLighting: true,
        showPalantiri: true,
        solvedRiddles: new Set<RiddlePuzzleId>(["doors-of-durin"]),
        defaultOpen: true,
      }),
      "Extinguish the Beacons of Gondor (B)",
      "Palantíri Network",
      "1/2",
      '<span class="tools-menu-title">Riddles in the Dark</span>',
    );

    const palantirBase = { open: true, visionIndex: 0, onGazeDeeper: noop, onSelectStone: noop, onClose: noop };
    expect(
      expectCleanMarkup(createElement(PalantirModal, { ...palantirBase, stoneId: "minas-anor", isRingMode: false }), "The Anor-Stone"),
    ).not.toContain("The Lidless Eye Answers!");
    expectCleanMarkup(
      createElement(PalantirModal, { ...palantirBase, stoneId: "orthanc", isRingMode: true }),
      "The Lidless Eye Answers!",
    );

    const emptyJournalEval = evaluateRedBookStamps(createEmptyJournalProgress(), {
      solvedRiddles: new Set<RiddlePuzzleId>(),
      unlockedEndings: new Set<string>(),
    });
    expectCleanMarkup(
      createElement(RedBookModal, {
        open: true,
        evaluation: emptyJournalEval,
        onPerformAction: noop,
        onResetProgress: noop,
        onClose: noop,
      }),
      'role="dialog"',
      "Collector&#x27;s Stamp Journal",
      "Shire Chronicler",
      "0 / 12 Seals Stamped",
      "Reset Journal",
    );

    const battleModalHtml = expectCleanMarkup(
      createElement(BattleModal, { open: true, battleId: "battle-pelennor", onSelectBattle: noop, onClose: noop }),
      'role="dialog"',
      "Battle of the Pelennor Fields",
      "War Council Briefing",
      'aria-label="Restart battle"',
      'aria-label="Maximize battle modal"',
      'aria-label="Close battle modal"',
      "Horn of the Mark",
      "Heal Ring",
      "Aggressive",
    );
    for (const s of BATTLE_SCENARIOS) expect(battleModalHtml).toContain(s.title);
    const briefingHeadIdx = battleModalHtml.indexOf("battle-briefing-head");
    const briefingToggleIdx = battleModalHtml.indexOf("battle-briefing-toggle");
    const briefingBodyIdx = battleModalHtml.indexOf("battle-briefing-body");
    expect(briefingHeadIdx).toBeGreaterThan(-1);
    expect(briefingToggleIdx).toBeGreaterThan(briefingHeadIdx);
    expect(briefingToggleIdx).toBeLessThan(briefingBodyIdx);
    expectCleanMarkup(
      createElement(BattleModal, {
        open: true,
        battleId: "battle-five-armies",
        defaultBriefingSide: "shadow",
        defaultMaximized: true,
        onSelectBattle: noop,
        onClose: noop,
      }),
      'aria-label="Restore battle window size"',
      "Enemy Forces (",
      "Bolg&#x27;s Bodyguard",
    );
    expectCleanMarkup(
      createElement(BattleModal, {
        open: true,
        battleId: null,
        onSelectBattle: noop,
        onClose: noop,
      }),
      BATTLE_SCENARIOS[0]!.title,
    );
    expectCleanMarkup(
      createElement(BattleModal, {
        open: true,
        battleId: "battle-last-alliance",
        onSelectBattle: noop,
        onClose: noop,
      }),
      "Battle of the Last Alliance",
      "Gil-galad&#x27;s High Elves",
      "Elendil&#x27;s Dúnedain",
    );
    expectCleanMarkup(
      createElement(BattleModal, {
        open: true,
        battleId: "battle-pelennor",
        defaultCommandSide: "shadow",
        onSelectBattle: noop,
        onClose: noop,
      }),
      "is-shadow-command",
      "Your Forces (",
      "Grond&#x27;s Advance",
      "Dark Rally",
    );

    const pelennorCardData = buildUnitCardDataFromSpawn(PELENNOR_SCENARIO.startingCompanies[0]!);
    expectCleanMarkup(createElement(BattleUnitCard, { data: pelennorCardData, variant: "card" }), "Gondor Guard I", "Winged Steel Helm");
    expectCleanMarkup(createElement(BattleUnitCard, { data: pelennorCardData, variant: "tooltip" }), "Gondor Guard I", "HP 220/220");

    const hudBaseProps = {
      hud: extractBattleHud(startBattle(createBattleState(PELENNOR_SCENARIO)), PELENNOR_SCENARIO),
      minimapCanvasRef: { current: null },
      aimingPower: null,
      tapMoveMode: false,
      inspectedOpen: false,
      onToggleCollapse: noop,
      onMinimapOrder: noop,
      onSelectCompany: noop,
      onSelectAll: noop,
      onSetStance: noop,
      onActivateAbility: noop,
      onTriggerPower: noop,
      onToggleInspect: noop,
      onToggleTapMove: noop,
    };
    expectCleanMarkup(createElement(BattlePalantirHud, { ...hudBaseProps, collapsed: true }), "Companies: 1/3", "Expand command bar");
    expectCleanMarkup(
      createElement(BattlePalantirHud, {
        ...hudBaseProps,
        collapsed: false,
        defaultHoverTarget: { kind: "stance", stance: "defensive" },
      }),
      "Hold Ground Stance",
      "Dmg Taken: -28%",
    );
    expectCleanMarkup(
      createElement(BattlePalantirHud, {
        ...hudBaseProps,
        collapsed: false,
        defaultHoverTarget: { kind: "power", id: "heal-ring" },
      }),
      "Targeted Ability",
      "95u radius",
      "Restores +42% max HP",
      "1–2 Global · 3–4 Aim on Map",
      "Tap-Move",
      "Collapse command bar",
      "-45% Infantry, -25% Ally Dmg Taken",
      "Target Area: Heal +42% HP &amp; Rally Fallen",
      "Target Area: 72 Damage to Enemies",
    );
    const shadowHud = extractBattleHud(
      startBattle(createBattleState(PELENNOR_SCENARIO, "shadow")),
      PELENNOR_SCENARIO,
    );
    expectCleanMarkup(
      createElement(BattlePalantirHud, { ...hudBaseProps, hud: shadowHud, collapsed: false }),
      "is-shadow-command",
      "Shadow Host",
      "Grond&#x27;s Advance",
    );

    const activeEggs = {
      ship: true, volcano: true, compass: true, smoke: true, eagles: true,
      morgul: true, leaves: true, flood: true, dragon: true,
    };
    for (const lens of ["parchment", "moon", "ring"] as const) {
      const mapHtml = expectCleanMarkup(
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
      );
      if (lens === "ring") expect(mapHtml).toContain("wraith-world-layer");
    }
    const lastAllianceMapHtml = expectCleanMarkup(
      createElement(MiddleEarthMap, {
        svgRef: { current: null },
        camera: { x: 0, y: 0, scale: 1 },
        selection: null,
        lens: "parchment",
        showBattles: false,
        showTopography: false,
        ambientFx: false,
        activeRoute: null,
        routeProgress: 0,
        timelineSnapshot: evaluateTimelineSnapshot(70, "last-alliance"),
        focusParty: "all",
        questOverlay: null,
        battleTacticOverlay: null,
        showPalantiri: false,
        activePalantirId: null,
        beaconLitCount: 0,
        activeEggs: {},
        durinSolved: false,
        gollumSolved: false,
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
      "SECOND AGE PROLOGUE · SA 3430–3441",
      'data-marker-kind="elves"',
      'data-marker-kind="men"',
      'data-marker-kind="dwarves"',
      'data-marker-kind="shadow"',
      "Battle of Dagorlad",
    );
    expect(lastAllianceMapHtml).toContain("High Elves");
    expect(lastAllianceMapHtml).toContain("Men of Arnor");
    const partyTokenMatches = Array.from(
      lastAllianceMapHtml.matchAll(/data-marker-kind="[^"]+" transform="translate\(([^)]+)\)/g),
    ).map((m) => m[1]);
    expect(partyTokenMatches.length).toBe(6);
    expect(new Set(partyTokenMatches).size).toBe(6);
    const kingsPeaceMapHtml = expectCleanMarkup(
      createElement(MiddleEarthMap, {
        svgRef: { current: null },
        camera: { x: 0, y: 0, scale: 1 },
        selection: null,
        lens: "parchment",
        showBattles: false,
        showTopography: false,
        ambientFx: false,
        activeRoute: null,
        routeProgress: 0,
        timelineSnapshot: evaluateTimelineSnapshot(64, "kings-peace"),
        focusParty: "all",
        questOverlay: null,
        battleTacticOverlay: null,
        showPalantiri: false,
        activePalantirId: null,
        beaconLitCount: 0,
        activeEggs: {},
        durinSolved: false,
        gollumSolved: false,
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
      "FOURTH AGE TRANSITION · TA 3019–FA 120",
      'data-marker-kind="elves"',
      'data-marker-kind="men"',
      'data-marker-kind="dwarves"',
      'data-marker-kind="hobbits"',
      'data-marker-kind="wizard"',
    );
    const kingsPeaceMatches = Array.from(
      kingsPeaceMapHtml.matchAll(/data-marker-kind="[^"]+" transform="translate\(([^)]+)\)/g),
    ).map((m) => m[1]);
    expect(kingsPeaceMatches.length).toBe(6);
    expect(new Set(kingsPeaceMatches).size).toBe(6);
    expectCleanMarkup(
      createElement(MiddleEarthMap, {
        svgRef: { current: null },
        camera: { x: 0, y: 0, scale: 1 },
        selection: null,
        lens: "parchment",
        showBattles: false,
        showTopography: false,
        ambientFx: false,
        activeRoute: ROUTE_BY_ID.get("route-last-alliance")!,
        routeProgress: 0,
        timelineSnapshot: null,
        focusParty: "all",
        questOverlay: null,
        battleTacticOverlay: null,
        showPalantiri: false,
        activePalantirId: null,
        beaconLitCount: 0,
        activeEggs: {},
        durinSolved: false,
        gollumSolved: false,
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
      "SECOND AGE PROLOGUE · SA 3430–3441",
    );
    for (const preset of ATMOSPHERE_PRESETS) {
      const html = expectCleanMarkup(
        createElement(MiddleEarthMap, {
          svgRef: { current: null },
          camera: { x: 0, y: 0, scale: 1 },
          selection: null,
          lens: "parchment",
          atmosphere: preset.id,
          showBattles: false,
          showTopography: false,
          ambientFx: false,
          activeRoute: null,
          routeProgress: 0,
          timelineSnapshot: null,
          focusParty: "all",
          questOverlay: null,
          battleTacticOverlay: null,
          showPalantiri: false,
          activePalantirId: null,
          beaconLitCount: 0,
          activeEggs: {},
          durinSolved: false,
          gollumSolved: false,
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
      );
      if (preset.id === "clear") expect(html).not.toContain("map-atmosphere-layer");
      else expect(html).toContain(`map-atmosphere-layer is-${preset.id}`);
    }
    for (const mote of ATMOSPHERE_MOTES) expectInBounds(mote);
  });

  test("settings dropdown CSS stacks labels and prevents horizontal overlap", async () => {
    const css = await Bun.file("src/client/styles/theme.css").text();
    const dropdownBlock = css.match(/\.tools-dropdown-menu\s*\{[^}]+\}/)?.[0] ?? "";
    const settingsLabelBlock = css.match(/\.layer-settings-menu\s+\.tools-menu-label\s*\{[^}]+\}/)?.[0] ?? "";
    const settingsTextBlock = css.match(/\.layer-settings-menu\s+\.tools-menu-title,\s*\.layer-settings-menu\s+\.tools-menu-sublabel\s*\{[^}]+\}/)?.[0] ?? "";
    const itemMainBlock = css.match(/\.tools-menu-item-main\s*\{[^}]+\}/)?.[0] ?? "";
    const pillBlock = css.match(/\.layer-status-pill\s*\{[^}]+\}/)?.[0] ?? "";

    expect(dropdownBlock).toContain("overflow-x: hidden");
    expect(settingsLabelBlock).toContain("flex-direction: column");
    expect(settingsTextBlock).toContain("white-space: normal");
    expect(settingsTextBlock).not.toContain("white-space: nowrap");
    expect(itemMainBlock).toContain("min-width: 0");
    expect(itemMainBlock).toContain("overflow: hidden");
    expect(pillBlock).toContain("white-space: nowrap");
  });
});

describe("Riddles, quests, timeline, tactics & palantíri", () => {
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
    for (const sampleDay of [0, 16, 92, 164, 172, 182]) {
      const snap = evaluateTimelineSnapshot(sampleDay);
      for (const party of snap.parties) {
        const fastPt = evaluateTimelinePartyPoint(party.id, sampleDay)!;
        expect(fastPt.x).toBeCloseTo(party.point.x, 5);
        expect(fastPt.y).toBeCloseTo(party.point.y, 5);
      }
      const focus = evaluateTimelineFocusBounds(sampleDay);
      expectInBounds(focus.center);
      expect(focus.spanWidth).toBeGreaterThanOrEqual(180);
      expect(focus.spanWidth).toBeLessThan(MAP_WIDTH * 0.5);
      expect(focus.spanHeight).toBeGreaterThanOrEqual(120);
      expect(focus.spanHeight).toBeLessThan(MAP_HEIGHT * 0.5);
    }
    expect(evaluateTimelineFocusBounds(92).center.x).toBeCloseTo(725, 1);
    expect(evaluateTimelineFocusBounds(172).center.x).toBeGreaterThan(1000);

    const pelennorSnap = evaluateTimelineSnapshot(172);
    expect(pelennorSnap.battleFlares.some((f) => f.battleId === "battle-pelennor")).toBe(true);
    expect(evaluateTimelineSnapshot(182.9).dawnRadiance).toBeGreaterThan(0.8);
    expect(evaluateTimelineSnapshot(TIMELINE_MAX_DAY).headline).toContain("King Elessar");
    expect(getTimelinePlaybackRate(50, 1)).toBeGreaterThan(getTimelinePlaybackRate(172, 1));
    expect(getTimelinePlaybackRate(172, 2)).toBeCloseTo(getTimelinePlaybackRate(172, 1) * 2, 5);
    expect(getTimelinePlaybackRate(172, 0.5)).toBeCloseTo(getTimelinePlaybackRate(172, 1) * 0.5, 5);
    expect(getTimelinePlaybackRate(172, 1)).toBeGreaterThan(getTimelinePlaybackRate(182, 1));

    let total1xSec = 0;
    const stepDays = 0.25;
    for (let d = 0; d < TIMELINE_MAX_DAY; d += stepDays) {
      total1xSec += stepDays / getTimelinePlaybackRate(d, 1);
    }
    expect(total1xSec).toBeGreaterThan(135);
    expect(total1xSec).toBeLessThan(180);

    const lastAlliance = ROUTE_BY_ID.get("route-last-alliance")!;
    expect(lastAlliance.stops.length).toBe(8);
    for (const stop of lastAlliance.stops) {
      expect(stop.parties && stop.parties.length).toBeGreaterThan(0);
    }
    expect(AGES_CHRONICLE[0]?.parties?.length).toBeGreaterThanOrEqual(6);

    expect(TIMELINE_ERAS.map((e) => e.id)).toEqual(["last-alliance", "war-of-the-ring", "kings-peace"]);
    for (const era of TIMELINE_ERAS) {
      expect(era.tracks.length).toBeGreaterThanOrEqual(4);
      expect(era.milestones.length).toBeGreaterThanOrEqual(7);
      for (const track of era.tracks) {
        expect(track.keyframes.length).toBeGreaterThanOrEqual(5);
        for (const kf of track.keyframes) {
          expectInBounds(kf.coords);
          if (kf.locationId) expect(LOCATION_BY_ID.has(kf.locationId)).toBe(true);
        }
      }
      for (const m of era.milestones) {
        if (m.battleId) expect(BATTLE_BY_ID.has(m.battleId)).toBe(true);
        if (m.locationId) expect(LOCATION_BY_ID.has(m.locationId)).toBe(true);
      }
      for (const sampleDay of [0, era.maxDay * 0.5, era.maxDay]) {
        const snap = evaluateTimelineSnapshot(sampleDay, era.id);
        expect(snap.parties.length).toBe(era.tracks.length);
        expectInBounds(evaluateTimelineFocusBounds(sampleDay, era.id).center);
        for (const party of snap.parties) {
          const fastPt = evaluateTimelinePartyPoint(party.id, sampleDay, era.id)!;
          expect(fastPt.x).toBeCloseTo(party.point.x, 5);
          expect(fastPt.y).toBeCloseTo(party.point.y, 5);
        }
      }
    }
    const laDagorlad = evaluateTimelineSnapshot(70, "last-alliance");
    expect(laDagorlad.dateLabel).toBe("S.A. 3434");
    expect(laDagorlad.battleFlares.some((f) => f.battleId === "battle-last-alliance")).toBe(true);
    expect(new Set(laDagorlad.parties.map((p) => p.kind))).toEqual(
      new Set(["elves", "men", "dwarves", "shadow"]),
    );
    expect(evaluateTimelineSnapshot(20, "kings-peace").dawnRadiance).toBeGreaterThan(0.4);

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

  test("Red Book Stamp Journal evaluates 12 seals, ranks, newly-earned diffs, and sanitizes storage", () => {
    expect(RED_BOOK_CHAPTERS.length).toBe(4);
    expect(RED_BOOK_STAMPS.length).toBe(12);
    for (const ch of RED_BOOK_CHAPTERS) {
      expect(getEntityIllustration(ch.illustrationKind, ch.illustrationId)).toBeDefined();
    }

    const sanitized = sanitizeJournalProgress({
      visitedLocations: ["hobbiton", "hobbiton", "invalid-place", 42],
      followedRoutes: ["route-last-alliance", "evil-route"],
      freeBattleWins: ["battle-pelennor", "not-a-battle"],
      shadowBattleWins: ["battle-helms-deep"],
      gazedPalantiri: ["orthanc", "bad-stone"],
      usedLenses: ["moon", "parchment", "hack"],
      usedAtmospheres: ["clear", "caradhras-snow", "bogus"],
      triggeredEggs: ["ship", "dragon", "fake-egg"],
      litBeacons: "yes",
    });
    expect(sanitized.visitedLocations).toEqual(["hobbiton"]);
    expect(sanitized.followedRoutes).toEqual(["route-last-alliance"]);
    expect(sanitized.freeBattleWins).toEqual(["battle-pelennor"]);
    expect(sanitized.shadowBattleWins).toEqual(["battle-helms-deep"]);
    expect(sanitized.gazedPalantiri).toEqual(["orthanc"]);
    expect(sanitized.usedLenses).toEqual(["moon"]);
    expect(sanitized.usedAtmospheres).toEqual(["caradhras-snow"]);
    expect(sanitized.triggeredEggs).toEqual(["ship", "dragon"]);
    expect(sanitized.litBeacons).toBe(false);
    expect(addUniqueId(sanitized.visitedLocations, "hobbiton")).toBe(sanitized.visitedLocations);

    const baseEval = evaluateRedBookStamps(createEmptyJournalProgress(), {
      solvedRiddles: new Set<RiddlePuzzleId>(),
      unlockedEndings: new Set<string>(),
    });
    expect(baseEval.earnedCount).toBe(0);
    expect(baseEval.rank.title).toBe("Shire Chronicler");

    const fullProgress = {
      visitedLocations: ["hobbiton", "bree", "rivendell", "edoras", "minas-tirith"],
      followedRoutes: ["route-last-alliance", "route-kings-peace"],
      freeBattleWins: ["battle-pelennor", "battle-morannon"],
      shadowBattleWins: ["battle-helms-deep"],
      gazedPalantiri: ["orthanc", "minas-anor", "amon-sul"] as const,
      usedLenses: ["moon"] as const,
      usedAtmospheres: ["dawnless-day"] as const,
      triggeredEggs: ["ship", "volcano", "compass"] as const,
      litBeacons: true,
    };
    const fullEval = evaluateRedBookStamps(
      {
        ...fullProgress,
        gazedPalantiri: [...fullProgress.gazedPalantiri],
        usedLenses: [...fullProgress.usedLenses],
        usedAtmospheres: [...fullProgress.usedAtmospheres],
        triggeredEggs: [...fullProgress.triggeredEggs],
      },
      {
        solvedRiddles: new Set<RiddlePuzzleId>(["doors-of-durin"]),
        unlockedEndings: new Set(["ending-canon"]),
      },
    );
    expect(fullEval.earnedCount).toBe(12);
    expect(fullEval.rank.title).toBe("Keeper of the Red Book");
    expect(fullEval.nextRank).toBeNull();
    expect(getNewlyEarnedStamps(baseEval, fullEval).length).toBe(12);
    expectCleanMarkup(
      createElement(RedBookModal, {
        open: true,
        evaluation: fullEval,
        onPerformAction: () => {},
        onResetProgress: () => {},
        onClose: () => {},
      }),
      "Keeper of the Red Book",
      "12 / 12 Seals Stamped",
      "Sealed ✓",
      "Replay Route →",
      "Replay Battle →",
      "Revisit Quest →",
    );
  });

  test("One Ring mode Nazgûl pursuit moves all wraiths closer and tightens encirclement", () => {
    const initial = createInitialNazgulPursuit(DEFAULT_RING_TARGET);
    expect(initial.length).toBe(7);

    const afterOneStep = stepNazgulPursuit(initial, DEFAULT_RING_TARGET, 0.05, 0.05, 1);
    for (let i = 0; i < initial.length; i++) {
      expect(afterOneStep[i]!.distToTarget).toBeLessThan(initial[i]!.distToTarget);
    }

    let units = initial;
    for (let step = 1; step <= 280; step++) {
      units = stepNazgulPursuit(units, DEFAULT_RING_TARGET, 0.05, step * 0.05, 1);
    }
    const summary = getWraithThreatSummary(units, 1);
    expect(summary.closeCount).toBe(7);
    expect(summary.isClose).toBe(true);
    for (const u of units) {
      expect(u.distToTarget).toBeLessThan(22);
      expect(u.distToTarget).toBeGreaterThan(10);
      expect(u.proximity).toBeGreaterThan(0.9);
    }

    const minasTirith = { x: 1018, y: 748 };
    const initialAtNewTarget = stepNazgulPursuit(units, minasTirith, 0, 14, 1);
    let chased = initialAtNewTarget;
    for (let step = 1; step <= 240; step++) {
      chased = stepNazgulPursuit(chased, minasTirith, 0.05, 14 + step * 0.05, 1);
    }
    for (let i = 0; i < chased.length; i++) {
      expect(chased[i]!.distToTarget).toBeLessThan(initialAtNewTarget[i]!.distToTarget);
      expect(chased[i]!.distToTarget).toBeLessThan(24);
    }
  });

  test("Beacons of Gondor sequence can be toggled off mid-sequence, while blazing, and handles total <= 1", () => {
    let nextTimerId = 1;
    const intervals = new Map<number, () => void>();
    const timeouts = new Map<number, () => void>();
    let litCount = 0;
    let starts = 0;
    let completes = 0;
    let stops = 0;

    const timers = {
      setIntervalFn: (fn: () => void) => {
        const id = nextTimerId++;
        intervals.set(id, fn);
        return id;
      },
      clearIntervalFn: (id: number) => { intervals.delete(id); },
      setTimeoutFn: (fn: () => void) => {
        const id = nextTimerId++;
        timeouts.set(id, () => {
          timeouts.delete(id);
          fn();
        });
        return id;
      },
      clearTimeoutFn: (id: number) => { timeouts.delete(id); },
    };

    const makeController = (total: number) =>
      createBeaconSequenceController(
        () => ({
          setLitCount: (c) => { litCount = c; },
          onStart: () => { starts += 1; },
          onComplete: () => { completes += 1; },
          onStop: () => { stops += 1; },
        }),
        { total, timers },
      );

    const controller = makeController(7);
    expect(controller.toggle()).toBe(true);
    expect(controller.isActive()).toBe(true);
    expect(litCount).toBe(1);
    expect(starts).toBe(1);
    expect(intervals.size).toBe(1);

    const tick1 = Array.from(intervals.values())[0]!;
    tick1();
    tick1();
    expect(litCount).toBe(3);

    expect(controller.toggle()).toBe(false);
    expect(controller.isActive()).toBe(false);
    expect(litCount).toBe(0);
    expect(stops).toBe(1);
    expect(intervals.size).toBe(0);

    expect(controller.toggle()).toBe(true);
    const tick2 = Array.from(intervals.values())[0]!;
    for (let i = 0; i < 6; i++) tick2();
    expect(litCount).toBe(7);
    expect(completes).toBe(1);
    expect(intervals.size).toBe(0);
    expect(timeouts.size).toBe(1);
    expect(controller.toggle()).toBe(false);
    expect(stops).toBe(2);
    expect(timeouts.size).toBe(0);

    expect(controller.toggle()).toBe(true);
    const tick3 = Array.from(intervals.values())[0]!;
    for (let i = 0; i < 6; i++) tick3();
    Array.from(timeouts.values())[0]!();
    expect(litCount).toBe(0);
    expect(controller.isActive()).toBe(false);

    const single = makeController(1);
    expect(single.toggle()).toBe(true);
    expect(intervals.size).toBe(0);
    expect(completes).toBe(3);
    expect(timeouts.size).toBe(1);
    expect(single.toggle()).toBe(false);
    expect(timeouts.size).toBe(0);
    expect(makeController(0).toggle()).toBe(false);
  });
});

describe("All 10 Second & Third Age tactical RTS battles", () => {
  const totalSideHp = (sim: ReturnType<typeof createBattleState>, side: "free" | "shadow"): number =>
    sim.companies.filter((c) => c.side === side && c.hp > 0).reduce((sum, c) => sum + c.hp, 0);

  test("all 10 battles have valid bounded scenarios and run cleanly through Phase 2", () => {
    expect(BATTLE_SCENARIOS.length).toBe(10);
    expect(BATTLE_SCENARIOS.length).toBe(BATTLES.length);
    expect(BATTLE_SCENARIO_BY_ID.size).toBe(BATTLES.length);
    for (const spec of Object.values(STANCE_MODIFIERS)) expect(spec.pursuitSummary.length).toBeGreaterThan(8);

    for (const battle of BATTLES) {
      expect(hasBattleScenario(battle.id)).toBe(true);
      const scenario = BATTLE_SCENARIO_BY_ID.get(battle.id)!;
      expect(buildBriefingRoster(scenario, "free").cards.length).toBeGreaterThanOrEqual(2);
      expect(buildBriefingRoster(scenario, "shadow").cards.length).toBeGreaterThanOrEqual(3);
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

    const state = createBattleState(PELENNOR_SCENARIO);
    expect(BATTLE_PLAYBACK_PACE).toBeLessThan(0.6);
    setBattleSpeed(state, 0.5);
    expect(state.speed).toBe(0.5);
    setBattleSpeed(state, 1);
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

    const base = startBattle(createBattleState(PELENNOR_SCENARIO));
    const shielded = startBattle(createBattleState(PELENNOR_SCENARIO));
    expect(activateBattleAbility(shielded, "shield-wall")).toBe(true);
    for (let i = 0; i < 200; i++) {
      stepBattleState(base, 0.05, PELENNOR_SCENARIO);
      stepBattleState(shielded, 0.05, PELENNOR_SCENARIO);
    }
    expect(totalSideHp(shielded, "free")).toBeGreaterThan(totalSideHp(base, "free"));
    expect(activateBattleAbility(shielded, "horn")).toBe(true);
    let sawPhase2Banner = false;
    for (let i = 0; i < 280; i++) {
      const wasTriggered = shielded.phase2Triggered;
      stepBattleState(shielded, 0.05, PELENNOR_SCENARIO);
      if (!wasTriggered && shielded.phase2Triggered) {
        sawPhase2Banner = shielded.bannerText?.includes("Horns of Rohan") ?? false;
      }
    }
    expect(shielded.phase2Triggered).toBe(true);
    expect(sawPhase2Banner).toBe(true);
    expect(shielded.companies.length).toBe(
      PELENNOR_SCENARIO.startingCompanies.length + PELENNOR_SCENARIO.phase2Companies.length,
    );

    for (const c of shielded.companies) if (c.side === "shadow") c.hp = 0;
    stepBattleState(shielded, 0.05, PELENNOR_SCENARIO);
    expect(shielded.phase).toBe("victory");

    base.objectiveHp = 0;
    stepBattleState(base, 0.05, PELENNOR_SCENARIO);
    expect(base.phase).toBe("defeat");

    const yCheck = startBattle(createBattleState(PELENNOR_SCENARIO));
    for (const c of yCheck.companies) {
      if (c.id !== "citadel-archers" && c.id !== "morgul-orcs-1") c.hp = 0;
    }
    const orcStartY = yCheck.companies.find((c) => c.id === "morgul-orcs-1")!.y;
    for (let i = 0; i < 40; i++) stepBattleState(yCheck, 0.05, PELENNOR_SCENARIO);
    expect(yCheck.companies.find((c) => c.id === "morgul-orcs-1")!.y).toBeGreaterThan(orcStartY);

    const azan = BATTLE_SCENARIO_BY_ID.get("battle-azanulbizar")!;
    const assaultState = startBattle(createBattleState(azan));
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

    const weathertop = BATTLE_SCENARIO_BY_ID.get("skirmish-weathertop")!;
    const surviveWin = startBattle(createBattleState(weathertop));
    surviveWin.elapsedSec = (weathertop.objective.surviveSec ?? 45) + 0.1;
    stepBattleState(surviveWin, 0.05, weathertop);
    expect(surviveWin.phase).toBe("victory");

    const surviveLose = startBattle(createBattleState(weathertop));
    for (const c of surviveLose.companies) if (c.side === "free") c.hp = 0;
    stepBattleState(surviveLose, 0.05, weathertop);
    expect(surviveLose.phase).toBe("defeat");
  });

  test("BFME unit profiles, tactical stances, targeted powers, and 2.5D renderers work across all 10 battles", () => {
    for (const scenario of BATTLE_SCENARIOS) {
      for (const spawn of [...scenario.startingCompanies, ...scenario.phase2Companies]) {
        const profile = BATTLE_UNIT_PROFILES[spawn.unitProfileId];
        expect(profile).toBeDefined();
        expect(profile!.portraitSrc.length).toBeGreaterThan(0);
        expect(profile!.portraitAlt.length).toBeGreaterThan(10);
        expect(profile!.wargear.length).toBeGreaterThan(4);
        expect(profile!.specialTrait.length).toBeGreaterThan(4);
        expect(getBattleUnitProfile(spawn.unitProfileId)).toEqual(profile!);
      }
    }

    const baseStance = startBattle(createBattleState(PELENNOR_SCENARIO));
    const guardState = startBattle(createBattleState(PELENNOR_SCENARIO));
    selectAllPlayerCompanies(guardState);
    expect(setSelectedStance(guardState, "defensive")).toBe(true);
    for (let i = 0; i < 160; i++) {
      stepBattleState(baseStance, 0.05, PELENNOR_SCENARIO);
      stepBattleState(guardState, 0.05, PELENNOR_SCENARIO);
    }
    expect(totalSideHp(guardState, "free")).toBeGreaterThan(totalSideHp(baseStance, "free"));

    selectCompanyById(guardState, "gondor-guard-1", false);
    expect(setSelectedStance(guardState, "aggressive")).toBe(true);
    selectAllPlayerCompanies(guardState);
    expect(extractBattleHud(guardState, PELENNOR_SCENARIO).selectedStance).toBe("mixed");

    const guard = guardState.companies.find((c) => c.id === "gondor-guard-1")!;
    guard.hp = Math.round(guard.maxHp * 0.25);
    guard.soldiers = 3;
    expect(castBattlePower(guardState, "heal-ring", { x: guard.x, y: guard.y }, PELENNOR_SCENARIO)).toBe(true);
    expect(guard.hp).toBeGreaterThan(Math.round(guard.maxHp * 0.6));
    expect(guard.soldiers).toBeGreaterThan(3);
    expect(castBattlePower(guardState, "heal-ring", { x: guard.x, y: guard.y }, PELENNOR_SCENARIO)).toBe(false);

    const bestVolleyTarget = findBestPowerTarget(guardState, "arrow-volley", PELENNOR_SCENARIO);
    const shadowBefore = totalSideHp(guardState, "shadow");
    expect(castBattlePower(guardState, "arrow-volley", bestVolleyTarget, PELENNOR_SCENARIO)).toBe(true);
    expect(totalSideHp(guardState, "shadow")).toBeLessThan(shadowBefore);
    expect(extractCompanySnapshot(guardState, guard.id)?.stance).toBe("aggressive");

    const gradientStub = { addColorStop: () => {} };
    const ctxOps: string[] = [];
    const mockTarget: Record<string, unknown> = {
      createRadialGradient: () => gradientStub,
      measureText: (txt: string) => ({ width: txt.length * 5.5 }),
    };
    const mockCtx = new Proxy(mockTarget, {
      get(target, prop) {
        if (prop in target) return target[prop as string];
        return (..._args: unknown[]) => {
          ctxOps.push(String(prop));
        };
      },
      set() {
        return true;
      },
    }) as unknown as CanvasRenderingContext2D;

    for (const scenario of BATTLE_SCENARIOS) {
      const renderSim = startBattle(createBattleState(scenario));
      renderSim.elapsedSec = scenario.phase2TriggerSec + 1;
      stepBattleState(renderSim, 0.05, scenario);
      renderSim.companies[0]!.hitFlashTimer = 0.1;
      selectAllPlayerCompanies(renderSim);
      setSelectedStance(renderSim, "aggressive");
      castBattlePower(renderSim, "heal-ring", { x: 300, y: 280 }, scenario);
      castBattlePower(renderSim, "arrow-volley", { x: 650, y: 280 }, scenario);

      renderBattleCanvas(mockCtx, renderSim, scenario, {
        hoveredCompanyId: renderSim.companies[0]!.id,
        marqueeRect: { x1: 100, y1: 100, x2: 260, y2: 220 },
        aimingPower: "heal-ring",
        hoverWorldPoint: { x: 420, y: 280 },
      });
      renderBattleMinimap(mockCtx, renderSim, scenario, 112);

      // Verify Command the Shadow simulation, AI, orders, abilities & win/loss across all 10 scenarios
      const shadowSim = startBattle(createBattleState(scenario, "shadow"));
      expect(shadowSim.playerSide).toBe("shadow");
      expect(shadowSim.companies.some((c) => c.side === "shadow" && c.selected)).toBe(true);
      expect(activateBattleAbility(shadowSim, "horn")).toBe(true);
      expect(activateBattleAbility(shadowSim, "shield-wall")).toBe(true);
      selectAllPlayerCompanies(shadowSim);
      expect(setSelectedStance(shadowSim, "aggressive")).toBe(true);
      for (let i = 0; i < 600 && shadowSim.phase === "playing"; i++) {
        stepBattleState(shadowSim, 0.05, scenario);
      }
      expect(shadowSim.phase2Triggered).toBe(true);
      for (const c of shadowSim.companies) {
        expect(Number.isFinite(c.x) && Number.isFinite(c.y)).toBe(true);
        if (c.hp > 0) expectInBounds(c, scenario.bounds);
      }
      renderBattleCanvas(mockCtx, shadowSim, scenario, {
        hoveredCompanyId: null,
        marqueeRect: null,
        aimingPower: "arrow-volley",
        hoverWorldPoint: { x: 250, y: 280 },
      });
    }

    // Verify Shadow victory & defeat conditions across defend, assault, and survive modes
    const shadowPelennorWin = startBattle(createBattleState(PELENNOR_SCENARIO, "shadow"));
    selectAllPlayerCompanies(shadowPelennorWin);
    expect(issueAttackObjectiveOrder(shadowPelennorWin, PELENNOR_SCENARIO)).toBe(true);
    shadowPelennorWin.objectiveHp = 0;
    stepBattleState(shadowPelennorWin, 0.05, PELENNOR_SCENARIO);
    expect(shadowPelennorWin.phase).toBe("victory");

    const shadowAzanLose = startBattle(
      createBattleState(BATTLE_SCENARIO_BY_ID.get("battle-azanulbizar")!, "shadow"),
    );
    expect(issueAttackObjectiveOrder(shadowAzanLose, BATTLE_SCENARIO_BY_ID.get("battle-azanulbizar")!)).toBe(false);
    shadowAzanLose.objectiveHp = 0;
    stepBattleState(shadowAzanLose, 0.05, BATTLE_SCENARIO_BY_ID.get("battle-azanulbizar")!);
    expect(shadowAzanLose.phase).toBe("defeat");

    const weathertopScenario = BATTLE_SCENARIO_BY_ID.get("skirmish-weathertop")!;
    const shadowSurviveWin = startBattle(createBattleState(weathertopScenario, "shadow"));
    for (const c of shadowSurviveWin.companies) if (c.side === "free") c.hp = 0;
    stepBattleState(shadowSurviveWin, 0.05, weathertopScenario);
    expect(shadowSurviveWin.phase).toBe("victory");

    const shadowSurviveLose = startBattle(createBattleState(weathertopScenario, "shadow"));
    shadowSurviveLose.elapsedSec = (weathertopScenario.objective.surviveSec ?? 45) + 0.1;
    stepBattleState(shadowSurviveLose, 0.05, weathertopScenario);
    expect(shadowSurviveLose.phase).toBe("defeat");
    expect(ctxOps.length).toBeGreaterThan(500);
  });
});
