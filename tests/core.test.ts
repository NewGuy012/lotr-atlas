import { describe, expect, test } from "bun:test";
import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { handleRovingMenuKeyDown } from "../src/client/hooks/useDropdownMenu.ts";
import { registerModalEscape } from "../src/client/hooks/useModalEscape.ts";
import {
  hasActiveAmbientLoop,
  renderMapAmbientFrame,
} from "../src/client/lib/mapAmbientRenderer.ts";
import { App } from "../src/client/App.tsx";
import { AtlasToolsDock } from "../src/client/components/AtlasToolsDock.tsx";
import {
  BattleModal,
  buildBriefingRoster,
} from "../src/client/components/BattleModal.tsx";
import { BattlePalantirHud } from "../src/client/components/BattlePalantirHud.tsx";
import {
  BattleUnitCard,
  buildUnitCardDataFromHud,
  buildUnitCardDataFromSpawn,
} from "../src/client/components/BattleUnitCard.tsx";
import { CodexDrawer } from "../src/client/components/CodexDrawer.tsx";
import { DetailDrawer } from "../src/client/components/DetailDrawer.tsx";
import { ErrorBoundary } from "../src/client/components/ErrorBoundary.tsx";
import { MapToolTray } from "../src/client/components/MapToolTray.tsx";
import { MiddleEarthMap } from "../src/client/components/MiddleEarthMap.tsx";
import { ModesLauncher } from "../src/client/components/ModesLauncher.tsx";
import { PalantirModal } from "../src/client/components/PalantirModal.tsx";
import { PanelResizeHandle } from "../src/client/components/PanelResizeHandle.tsx";
import { QuestDrawer } from "../src/client/components/QuestDrawer.tsx";
import { RedBookModal } from "../src/client/components/RedBookModal.tsx";
import { RiddleModal } from "../src/client/components/RiddleModal.tsx";
import { StorybookModal } from "../src/client/components/StorybookModal.tsx";
import { TimelineBar } from "../src/client/components/TimelineBar.tsx";
import { TopBar } from "../src/client/components/TopBar.tsx";
import { AGES_CHRONICLE } from "../src/client/data/ages.ts";
import {
  AMBIENT_DRIFT_LAYERS,
  AMBIENT_REGIONAL_MOTES,
  AMBIENT_SEABIRDS,
  AMBIENT_SEA_GLINTS,
  AMBIENT_WIND_STREAKS,
  ATMOSPHERE_MOTES,
  ATMOSPHERE_PRESETS,
} from "../src/client/data/atmosphere.ts";
import {
  BATTLE_ENHANCEMENTS,
  getWarCouncilPerks,
} from "../src/client/data/battleEnhancements.ts";
import {
  BATTLE_SCENARIO_BY_ID,
  BATTLE_SCENARIOS,
  BATTLE_WORLD_HEIGHT,
  BATTLE_WORLD_WIDTH,
  getArchetypeMultiplier,
} from "../src/client/data/battleScenarios.ts";
import {
  BATTLE_TACTICS_BY_ID,
  getManeuverAnchor,
} from "../src/client/data/battleTactics.ts";
import {
  BATTLE_UNIT_PROFILES,
  getBattleUnitProfile,
} from "../src/client/data/battleUnits.ts";
import {
  ARGONATH_COORDS,
  EASTER_EGG_COORDS,
  FOREST_TREES,
  INLAND_LAKES,
  MAP_HEIGHT,
  MAP_WIDTH,
  MOUNTAIN_GLYPHS,
  RIVER_PATHS,
  SECRET_PUZZLE_COORDS,
  SUNKEN_NUMENOR_OUTLINE,
} from "../src/client/data/geography.ts";
import {
  AMON_HEN_COORDS,
  CARTOUCHE_COLOPHONS,
  DELVING_BY_ID,
  DWARVEN_DELVINGS,
  EASTER_EGG_SPECS,
  EREGION_FORGE_COORDS,
  GREAT_HORNS,
  HISTORIC_EAGLE_ARCS,
  OATHBREAKERS_STATIONS,
  PHIAL_CREATURES,
  PHIAL_SHRINES,
  REALM_WARD_FIELDS,
  RINGS_OF_POWER,
} from "../src/client/data/mapWonders.ts";
import {
  RED_BOOK_CHAPTERS,
  RED_BOOK_STAMPS,
} from "../src/client/data/journal.ts";
import { getChronicleIllustration } from "../src/client/data/illustrations.ts";
import {
  BATTLE_BY_ID,
  BATTLES,
  CHARACTER_BY_ID,
  CHARACTERS,
  LOCATION_BY_ID,
  LOCATIONS,
} from "../src/client/data/lore.ts";
import {
  NUMENOREAN_HEIRLOOMS,
  NUMENOR_LANDMARKS,
  ROYAL_LINEAGE,
  getLineageDetailLink,
} from "../src/client/data/numenor.ts";
import { PALANTIRI, PALANTIR_BY_ID } from "../src/client/data/palantiri.ts";
import {
  STORYBOOK_VOLUMES,
  STORYBOOK_VOLUME_BY_ID,
} from "../src/client/data/storybook.ts";
import { getStorybookDetailLink } from "../src/client/data/storybookManifest.ts";
import {
  ALL_QUEST_ENDINGS,
  ALL_QUEST_NODE_BY_ID,
  QUEST_CAMPAIGN_LIST,
  QUEST_CAMPAIGNS,
  QUEST_FLAG_LABELS,
} from "../src/client/data/quest.ts";
import { GOLLUM_RIDDLES } from "../src/client/data/riddles.ts";
import { parseHashSelection } from "../src/client/lib/hashSelection.ts";
import { getPalantirVision } from "../src/client/lib/palantiri.ts";
import {
  isChoiceAvailable,
  resolveQuestChoice,
} from "../src/client/lib/quest.ts";
import {
  checkGollumRiddleAnswer,
  checkPasswordRiddle,
} from "../src/client/lib/riddles.ts";
import {
  TIMELINE_ERA_BY_ID,
  TIMELINE_ERAS,
  getTimelineEra,
} from "../src/client/data/timeline.ts";
import {
  BIOME_WASHES,
  DETAIL_LABELS,
  ELEVATION_CONTOURS,
  ROAD_PATHS,
  WETLAND_CLUSTERS,
} from "../src/client/data/topography.ts";
import type {
  EasterEggId,
  Point,
  QuestFlag,
  RiddlePuzzleId,
} from "../src/client/data/types.ts";
import {
  renderBattleCanvas,
  renderBattleMinimap,
} from "../src/client/lib/battleRenderer.ts";
import {
  MAX_BATTLE_DECALS,
  activateBattleAbility,
  activateBattleLandmark,
  activateHeroSkill,
  castBattlePower,
  clampBattleCamera,
  computeBattleViewport,
  createBattleState,
  drainBattleSounds,
  enterDeployPhase,
  extractBattleHud,
  extractCompanySnapshot,
  findBestPowerTarget,
  findLandmarkAtPoint,
  findStructureAtPoint,
  issueAttackObjectiveOrder,
  issueAttackOrder,
  issueAttackStructureOrder,
  issueMoveOrder,
  repositionDeployCompany,
  resetDeployPositions,
  selectAllPlayerCompanies,
  selectCompanyById,
  setBattleSpeed,
  setSelectedStance,
  startBattle,
  stepBattleState,
  togglePause,
} from "../src/client/lib/battleSim.ts";
import {
  computeFlankBonus,
  getTerrainModifiersAt,
  isBarrierOpen,
  isRampartMeleeProtected,
  isZoneActive,
  pushOutOfBarriers,
  resolveWaypointAroundBarriers,
} from "../src/client/lib/battleTerrain.ts";
import {
  MAX_SCALE,
  MIN_SCALE,
  clamp,
  clampCamera,
  focusMapPoint,
  getFitCamera,
  headingFromVec,
  zoomAtPoint,
} from "../src/client/lib/camera.ts";
import {
  isWithinOneEdit,
  normalizeSearchText,
  searchCodexEntries,
} from "../src/client/lib/codexSearch.ts";
import { measureDividerPath } from "../src/client/lib/dividers.ts";
import {
  ALWAYS_LABELED_LOCATION_IDS,
  boxesOverlap,
  resolveDynamicUnitLabels,
  resolveMapLabelLayout,
} from "../src/client/lib/mapLabels.ts";
import {
  buildEagleArc,
  doesFlightEnterMordor,
  sampleEagleFlight,
} from "../src/client/lib/eagleRelay.ts";
import {
  addUniqueId,
  createEmptyJournalProgress,
  evaluateRedBookStamps,
  getNewlyEarnedStamps,
  loadJournalProgress,
  sanitizeJournalProgress,
  saveJournalProgress,
} from "../src/client/lib/journal.ts";
import { MAP_COMBOS } from "../src/client/data/mapCombos.ts";
import { matchSearchMeme } from "../src/client/lib/mapCombos.ts";
import {
  createInitialPhialCreatures,
  getIlluminatedShrines,
  stepPhialCreatures,
} from "../src/client/lib/phialLantern.ts";
import { evaluateSeatOfSeeing } from "../src/client/lib/seatOfSeeing.ts";
import { createSteppedSequenceController } from "../src/client/lib/sequence.ts";
import {
  AtlasSoundEngine,
  type SoundContextLike,
} from "../src/client/lib/sound.ts";
import {
  MAX_STORED_ITEMS,
  loadStoredSet,
  readStorageJson,
  readStorageRaw,
  saveStoredSet,
  writeStorageJson,
  writeStorageRaw,
} from "../src/client/lib/storage.ts";
import {
  clampSpreadIndex,
  createEmptyStorybookProgress,
  getInitialSpreadIndex,
  loadStorybookProgress,
  recordStorybookSpreadVisit,
  sanitizeStorybookProgress,
  saveStorybookProgress,
} from "../src/client/lib/storybook.ts";
import { createSvgTriggerProps } from "../src/client/lib/svgTrigger.ts";
import {
  BATTLE_HUD_DEFAULT_HEIGHT,
  BATTLE_HUD_EXPANDED_HEIGHT,
  BATTLE_HUD_MAX_CAP,
  BATTLE_HUD_MIN_HEIGHT,
  DRAWER_DEFAULT_BASE,
  DRAWER_DEFAULT_CAP,
  DRAWER_MAX_CAP,
  DRAWER_MIN_WIDTH,
  LEFT_DRAWER_STORAGE_KEY,
  getBattleHudHeightBounds,
  getDefaultDrawerWidth,
  getDrawerInsetPx,
  getDrawerWidthBounds,
  loadStoredDrawerWidth,
  resolveBattleHudHeightSpec,
  resolveDrawerWidthSpec,
  resolveModesToClose,
  sanitizeStoredDrawerWidth,
  saveStoredDrawerWidth,
} from "../src/client/lib/drawerLayout.ts";
import { evalCubic, sliceCubicTo } from "../src/client/lib/route.ts";
import {
  evaluateTimelineFocusBounds,
  evaluateTimelinePartyPoint,
  evaluateTimelineSnapshot,
  findAdjacentTimelineMilestone,
  findTimelineDayForLocation,
  getTimelinePlaybackRate,
} from "../src/client/lib/timeline.ts";
import {
  DEFAULT_RING_TARGET,
  RING_SANCTUARIES,
  applyWraithKnockback,
  createInitialNazgulPursuit,
  getCursorSanctuary,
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

function expectCleanMarkup(
  element: ReactElement,
  ...snippets: string[]
): string {
  const html = renderToStaticMarkup(element);
  expect(html).not.toContain(' style="');
  for (const snippet of snippets) expect(html).toContain(snippet);
  return html;
}

function withMockWindow(mockWin: unknown, fn: () => void): void {
  const prevWindow = (globalThis as { window?: unknown }).window;
  try {
    (globalThis as { window: unknown }).window = mockWin;
    fn();
  } finally {
    if (prevWindow === undefined)
      delete (globalThis as { window?: unknown }).window;
    else (globalThis as { window: unknown }).window = prevWindow;
  }
}

function withMockLocalStorage(fn: (store: Map<string, string>) => void): void {
  const store = new Map<string, string>();
  withMockWindow(
    {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      },
    },
    () => fn(store),
  );
}

function createMockCanvasContext(): {
  ctx: CanvasRenderingContext2D;
  ops: string[];
  strokes: string[];
} {
  const ops: string[] = [];
  const strokes: string[] = [];
  const gradientStub = { addColorStop: () => {} };
  const target: Record<string, unknown> = {
    createRadialGradient: () => gradientStub,
    createLinearGradient: () => gradientStub,
    measureText: (txt: string) => ({ width: txt.length * 5.5 }),
  };
  const ctx = new Proxy(target, {
    get(obj, prop) {
      if (prop in obj) return obj[prop as string];
      return (..._args: unknown[]) => {
        ops.push(String(prop));
      };
    },
    set(_obj, prop, val) {
      if (prop === "strokeStyle" && typeof val === "string") strokes.push(val);
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, ops, strokes };
}

function expectValidPlate(
  plate:
    { src: string; alt: string; caption: string; framing?: string } | undefined,
  expectedFraming?: string,
): void {
  expect(plate).toBeDefined();
  expect(plate!.src.length).toBeGreaterThan(0);
  expect(plate!.alt.length).toBeGreaterThan(10);
  expect(plate!.caption.length).toBeGreaterThan(10);
  if (expectedFraming) expect(plate!.framing).toBe(expectedFraming);
}

describe("Third Age lore integrity", () => {
  test("unique IDs and valid map bounds for all entities", () => {
    expect(LOCATIONS.length).toBe(36);
    expect(CHARACTERS.length).toBe(52);
    expect(LOCATION_BY_ID.size).toBe(LOCATIONS.length);
    expect(CHARACTER_BY_ID.size).toBe(CHARACTERS.length);
    expect(BATTLE_BY_ID.size).toBe(BATTLES.length);
    expect(TIMELINE_ERA_BY_ID.size).toBe(TIMELINE_ERAS.length);

    for (const loc of LOCATIONS) expectInBounds(loc.coords);
    for (const battle of BATTLES) {
      expect(LOCATION_BY_ID.has(battle.locationId)).toBe(true);
      expectInBounds(battle.coords);
      for (const cid of battle.characterIds)
        expect(CHARACTER_BY_ID.has(cid)).toBe(true);
    }
    for (const char of CHARACTERS) {
      expect(LOCATION_BY_ID.has(char.homeLocationId)).toBe(true);
      for (const lid of char.locationIds)
        expect(LOCATION_BY_ID.has(lid)).toBe(true);
      for (const bid of char.battleIds)
        expect(BATTLE_BY_ID.has(bid)).toBe(true);
      if (char.timelineId)
        expect(TIMELINE_ERA_BY_ID.has(char.timelineId)).toBe(true);
    }
    expect(AGES_CHRONICLE.length).toBe(5);
    for (const age of AGES_CHRONICLE) {
      for (const lid of age.highlightLocationIds)
        expect(LOCATION_BY_ID.has(lid)).toBe(true);
      expect(
        getChronicleIllustration(age.illustrationKind, age.illustrationId),
      ).toBeDefined();
    }

    expect(NUMENOR_LANDMARKS.length).toBe(5);
    for (const lm of NUMENOR_LANDMARKS) {
      expectInBounds(lm.coords);
      expect(
        getChronicleIllustration("numenor", lm.illustrationId),
      ).toBeDefined();
    }
    expect(NUMENOREAN_HEIRLOOMS.length).toBe(5);
    for (const heirloom of NUMENOREAN_HEIRLOOMS) {
      if (heirloom.link) {
        expect(
          heirloom.link.kind === "location"
            ? LOCATION_BY_ID.has(heirloom.link.id)
            : CHARACTER_BY_ID.has(heirloom.link.id),
        ).toBe(true);
      }
    }
    expect(ROYAL_LINEAGE.length).toBe(13);
    for (const node of ROYAL_LINEAGE) {
      if (node.illustrationKind && node.illustrationId) {
        expect(
          getChronicleIllustration(node.illustrationKind, node.illustrationId),
        ).toBeDefined();
      }
      for (const link of node.links) {
        expect(
          link.selection.kind === "location"
            ? LOCATION_BY_ID.has(link.selection.id)
            : CHARACTER_BY_ID.has(link.selection.id),
        ).toBe(true);
      }
    }
    expect(
      getLineageDetailLink({ kind: "location", id: "sunken-numenor" })?.label,
    ).toBe("Trace Royal Lineage");
    expect(
      getLineageDetailLink({ kind: "character", id: "aragorn" })?.label,
    ).toBe("Trace Lineage from Númenor");
    expect(
      getLineageDetailLink({ kind: "character", id: "elendil" })?.hint,
    ).toBe("Lineage of Kings");
    expect(
      getLineageDetailLink({ kind: "character", id: "isildur" }),
    ).not.toBeNull();
    expect(
      getLineageDetailLink({ kind: "character", id: "anarion" }),
    ).not.toBeNull();
    expect(
      getLineageDetailLink({ kind: "location", id: "hobbiton" }),
    ).toBeNull();
    expect(getLineageDetailLink(null)).toBeNull();
  });

  test("cartography, topography, easter eggs, and illustrations stay bounded and valid", async () => {
    for (const layer of [
      MOUNTAIN_GLYPHS,
      FOREST_TREES,
      RIVER_PATHS,
      INLAND_LAKES,
      BIOME_WASHES,
      ELEVATION_CONTOURS,
      ROAD_PATHS,
      WETLAND_CLUSTERS,
    ]) {
      expect(layer.length).toBeGreaterThan(0);
    }

    const badGlyphs = MOUNTAIN_GLYPHS.filter(
      (g) =>
        g.x < 0 ||
        g.x > MAP_WIDTH ||
        g.y < 0 ||
        g.y > MAP_HEIGHT ||
        g.scale <= 0,
    );
    expect(badGlyphs).toEqual([]);
    const badTrees = FOREST_TREES.filter(
      (t) => t.x < 0 || t.x > MAP_WIDTH || t.y < 0 || t.y > MAP_HEIGHT,
    );
    expect(badTrees).toEqual([]);
    for (const lbl of DETAIL_LABELS) {
      expectInBounds(lbl, {
        minX: 20,
        maxX: MAP_WIDTH - 20,
        minY: 20,
        maxY: MAP_HEIGHT - 20,
      });
    }
    for (const coord of Object.values(EASTER_EGG_COORDS)) expectInBounds(coord);
    expect(SUNKEN_NUMENOR_OUTLINE.coastPath.length).toBeGreaterThan(0);
    expect(SUNKEN_NUMENOR_OUTLINE.ripplePath.length).toBeGreaterThan(0);
    expect(SUNKEN_NUMENOR_OUTLINE.meneltarmaPath.length).toBeGreaterThan(0);
    for (const islet of SUNKEN_NUMENOR_OUTLINE.islets) expectInBounds(islet);
    for (const coord of Object.values(SECRET_PUZZLE_COORDS))
      expectInBounds(coord);
    expectInBounds(ARGONATH_COORDS);
    expectInBounds(EREGION_FORGE_COORDS);
    expectInBounds(AMON_HEN_COORDS);
    for (const ring of RINGS_OF_POWER) expectInBounds(ring.coords);
    for (const field of REALM_WARD_FIELDS) expectInBounds(field.coords);
    for (const station of OATHBREAKERS_STATIONS) expectInBounds(station.coords);
    for (const horn of GREAT_HORNS) expectInBounds(horn.coords);
    for (const delving of DWARVEN_DELVINGS) {
      expectInBounds(delving.coords);
      for (const linkId of delving.linkedIds)
        expect(DELVING_BY_ID.has(linkId) && linkId !== delving.id).toBe(true);
    }
    for (const arc of HISTORIC_EAGLE_ARCS) {
      expectInBounds(arc.from);
      expectInBounds(arc.to);
    }
    for (const creature of PHIAL_CREATURES) expectInBounds(creature.home);
    for (const shrine of PHIAL_SHRINES) expectInBounds(shrine.coords);
    expect(LOCATION_BY_ID.get("argonath")?.coords).toEqual(ARGONATH_COORDS);

    for (const [kind, items] of [
      ["location", LOCATIONS],
      ["character", CHARACTERS],
      ["battle", BATTLES],
    ] as const) {
      for (const item of items) {
        expectValidPlate(getChronicleIllustration(kind, item.id));
      }
    }
    for (const lm of NUMENOR_LANDMARKS) {
      expectValidPlate(
        getChronicleIllustration("numenor", lm.illustrationId),
        "landscape",
      );
    }
    for (const vol of STORYBOOK_VOLUMES) {
      for (const spread of vol.spreads) {
        expectValidPlate(
          getChronicleIllustration(
            spread.illustrationKind,
            spread.illustrationId,
          ),
          "landscape",
        );
      }
    }

    const importedAssets = new Set<string>();
    for (const srcPath of [
      "src/client/data/illustrations.ts",
      "src/client/data/battleUnits.ts",
    ]) {
      const text = await Bun.file(srcPath).text();
      for (const match of text.matchAll(
        /assets\/illustrations\/([a-z0-9/-]+\.jpg)/g,
      )) {
        importedAssets.add(match[1]!);
      }
    }
    const diskAssets = Array.from(
      new Bun.Glob("**/*.jpg").scanSync({
        cwd: "src/client/assets/illustrations",
      }),
    );
    expect(diskAssets.length).toBe(180);
    for (const relPath of diskAssets) {
      expect(importedAssets.has(relPath)).toBe(true);
    }
  });

  test("map labels render without overlaps across zoom tiers and overlay modes", () => {
    const assertNoLabelOverlaps = (
      layout: ReturnType<typeof resolveMapLabelLayout>,
    ) => {
      const boxes = layout.occupiedBoxes;
      const overlaps: string[] = [];
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i]!;
          const b = boxes[j]!;
          const pinA = a.id.startsWith("pin:") || a.id.startsWith("bpin:");
          const pinB = b.id.startsWith("pin:") || b.id.startsWith("bpin:");
          if (pinA && pinB) continue;
          if (
            a.id.startsWith("pin:") &&
            b.id.startsWith("loc:") &&
            a.id.slice(4) === b.id.slice(4)
          )
            continue;
          if (
            b.id.startsWith("pin:") &&
            a.id.startsWith("loc:") &&
            b.id.slice(4) === a.id.slice(4)
          )
            continue;
          if (boxesOverlap(a, b)) overlaps.push(`${a.id} <-> ${b.id}`);
        }
      }
      expect(overlaps).toEqual([]);
    };

    const makeInput = (scale: number) => ({
      scale,
      pinScale: clamp(1 / Math.pow(scale, 0.52), 0.56, 1.35),
      showTopography: true,
      showBattles: true,
      isMoon: false,
      isWards: false,
      showNumenorLandmarks: false,
      showPalantiri: false,
      effectiveLitBeacons: 0,
      oathbreakersStage: 0,
      showHorns: false,
      showDelvings: false,
      selection: null,
      hoveredPinId: null,
    });

    const baseLocationsCount = LOCATIONS.filter(
      (loc) => !loc.parentLocationId,
    ).length;
    for (const scale of [0.65, 0.75, 0.9, 1.02, 1.15, 1.48, 2.0, 3.0]) {
      const layout = resolveMapLabelLayout(makeInput(scale));
      assertNoLabelOverlaps(layout);
      const expectedLocations =
        scale >= 1.15 ? baseLocationsCount : ALWAYS_LABELED_LOCATION_IDS.size;
      const expectedDetails = DETAIL_LABELS.filter(
        (d) =>
          d.tier === "overview" ||
          (d.tier === "medium" && scale >= 1.02) ||
          (d.tier === "close" && scale >= 1.48),
      ).length;
      expect(layout.locationLabels.size).toBe(expectedLocations);
      expect(layout.visibleDetailKeys.size).toBe(expectedDetails);
      expect(layout.locationLabels.get("grey-havens")).toEqual({
        x: 0,
        y: -13,
        anchor: "middle",
      });
    }

    // Active overlay modes should keep every overlay label crisp without colliding
    const beaconsLayout = resolveMapLabelLayout({
      ...makeInput(1.0),
      effectiveLitBeacons: 7,
    });
    assertNoLabelOverlaps(beaconsLayout);
    expect(beaconsLayout.beaconLabels.size).toBe(7);

    const palantirLayout = resolveMapLabelLayout({
      ...makeInput(1.5),
      showPalantiri: true,
    });
    assertNoLabelOverlaps(palantirLayout);
    expect(palantirLayout.palantirLabels.size).toBe(7);

    const moonLayout = resolveMapLabelLayout({
      ...makeInput(1.5),
      isMoon: true,
    });
    assertNoLabelOverlaps(moonLayout);
    expect(moonLayout.visibleMoonPathIds.size).toBe(5);
    expect(moonLayout.visibleMoonInscriptionIds.size).toBe(4);

    const wardsLayout = resolveMapLabelLayout({
      ...makeInput(1.0),
      isWards: true,
    });
    assertNoLabelOverlaps(wardsLayout);
    expect(wardsLayout.ringLabels.size).toBe(RINGS_OF_POWER.length);

    const oathLayout = resolveMapLabelLayout({
      ...makeInput(1.2),
      oathbreakersStage: 6,
    });
    assertNoLabelOverlaps(oathLayout);
    expect(oathLayout.oathLabels.size).toBe(OATHBREAKERS_STATIONS.length);

    const hornsLayout = resolveMapLabelLayout({
      ...makeInput(1.0),
      showHorns: true,
    });
    assertNoLabelOverlaps(hornsLayout);
    expect(hornsLayout.hornLabels.size).toBe(GREAT_HORNS.length);

    const delvingsLayout = resolveMapLabelLayout({
      ...makeInput(1.0),
      showDelvings: true,
    });
    assertNoLabelOverlaps(delvingsLayout);
    expect(delvingsLayout.delvingLabels.size).toBe(DWARVEN_DELVINGS.length);

    for (const numenorScale of [0.75, 1.0, 1.5, 2.5]) {
      for (const selectedId of [
        "sunken-numenor",
        ...NUMENOR_LANDMARKS.map((lm) => lm.id),
      ]) {
        const numenorLayout = resolveMapLabelLayout({
          ...makeInput(numenorScale),
          showNumenorLandmarks: true,
          selection: { kind: "location", id: selectedId },
        });
        assertNoLabelOverlaps(numenorLayout);
        expect(numenorLayout.numenorLandmarkLabels.size).toBe(
          NUMENOR_LANDMARKS.length,
        );
      }
    }

    const clusteredUnits = resolveDynamicUnitLabels(
      [
        {
          id: "u1",
          text: "Witch-king",
          x: 600,
          y: 400,
          scale: 1,
          fontSize: 8.5,
          baseRadius: 11,
        },
        {
          id: "u2",
          text: "Khamûl",
          x: 606,
          y: 404,
          scale: 1,
          fontSize: 8.5,
          baseRadius: 11,
        },
      ],
      beaconsLayout.occupiedBoxes,
    );
    expect(clusteredUnits.size).toBe(2);
  });
});

describe("Camera & route math", () => {
  const vp = { width: 1200, height: 800 };

  test("clamps scale, preserves zoom anchor, and centers within insets", () => {
    const initial = getFitCamera(vp);
    const cursor = { x: 480, y: 310 };
    const zoomed = zoomAtPoint(initial, 1.8, cursor, vp);
    expect((cursor.x - zoomed.x) / zoomed.scale).toBeCloseTo(
      (cursor.x - initial.x) / initial.scale,
      5,
    );
    expect((cursor.y - zoomed.y) / zoomed.scale).toBeCloseTo(
      (cursor.y - initial.y) / initial.scale,
      5,
    );

    expect(clampCamera({ x: 0, y: 0, scale: 99 }, vp).scale).toBe(MAX_SCALE);
    expect(clampCamera({ x: 0, y: 0, scale: 0.01 }, vp).scale).toBe(MIN_SCALE);
    const nanCam = clampCamera({ x: Number.NaN, y: Infinity, scale: 0 }, vp);
    expect(Number.isFinite(nanCam.x) && Number.isFinite(nanCam.y)).toBe(true);
    expect(nanCam.scale).toBe(MIN_SCALE);
    for (const badZoom of [
      zoomAtPoint(initial, Number.NaN, cursor, vp),
      zoomAtPoint(initial, 0, cursor, vp),
      zoomAtPoint(initial, 1.5, { x: Number.NaN, y: 10 }, vp),
    ]) {
      expect(
        Number.isFinite(badZoom.x) &&
          Number.isFinite(badZoom.y) &&
          badZoom.scale > 0,
      ).toBe(true);
    }

    const target = { x: 800, y: 550 };
    const cam = focusMapPoint(target, vp, 2, {
      left: 300,
      right: 400,
      top: 0,
      bottom: 0,
    });
    expect(cam.x + target.x * cam.scale).toBeCloseTo(550, 1);

    expect(getDefaultDrawerWidth(1280)).toBe(DRAWER_DEFAULT_BASE);
    expect(getDefaultDrawerWidth(1920)).toBeGreaterThan(DRAWER_DEFAULT_BASE);
    expect(getDefaultDrawerWidth(3440)).toBe(DRAWER_DEFAULT_CAP);

    expect(getDrawerWidthBounds(1280)).toEqual({
      minWidth: DRAWER_MIN_WIDTH,
      maxWidth: 742,
    });
    expect(getDrawerWidthBounds(2560)).toEqual({
      minWidth: DRAWER_MIN_WIDTH,
      maxWidth: DRAWER_MAX_CAP,
    });
    expect(resolveDrawerWidthSpec(null, 1920).width).toBe(
      getDefaultDrawerWidth(1920),
    );
    expect(resolveDrawerWidthSpec(1200, 1280).width).toBe(742);
    expect(resolveDrawerWidthSpec(120, 1920).width).toBe(DRAWER_MIN_WIDTH);
    expect(getDrawerInsetPx(460)).toBe(488);
    expect(sanitizeStoredDrawerWidth(null)).toBeNull();
    expect(sanitizeStoredDrawerWidth("")).toBeNull();
    expect(sanitizeStoredDrawerWidth("abc")).toBeNull();
    expect(sanitizeStoredDrawerWidth("-50")).toBeNull();
    expect(sanitizeStoredDrawerWidth("524.6")).toBe(525);
    expect(getDefaultDrawerWidth(Number.NaN)).toBe(DRAWER_DEFAULT_BASE);
    expect(getDrawerWidthBounds(0)).toEqual({
      minWidth: DRAWER_MIN_WIDTH,
      maxWidth: 742,
    });
    expect(resolveDrawerWidthSpec(Number.NaN, 1280).width).toBe(
      DRAWER_DEFAULT_BASE,
    );

    expect(headingFromVec(Number.NaN, Number.NaN, 42)).toBe(42);
    expect(headingFromVec(0, 0, 42)).toBe(42);

    withMockLocalStorage(() => {
      saveStoredDrawerWidth(LEFT_DRAWER_STORAGE_KEY, 468.4);
      expect(loadStoredDrawerWidth(LEFT_DRAWER_STORAGE_KEY)).toBe(468);
      saveStoredDrawerWidth(LEFT_DRAWER_STORAGE_KEY, 0.2);
      expect(loadStoredDrawerWidth(LEFT_DRAWER_STORAGE_KEY)).toBeNull();
      saveStoredDrawerWidth(LEFT_DRAWER_STORAGE_KEY, Number.NaN);
      expect(loadStoredDrawerWidth(LEFT_DRAWER_STORAGE_KEY)).toBeNull();
    });
    expect(sanitizeStoredDrawerWidth("0.2")).toBeNull();
    expect(sanitizeStoredDrawerWidth("Infinity")).toBeNull();
    expect(sanitizeStoredDrawerWidth("0")).toBeNull();
    expect(getDrawerWidthBounds(400)).toEqual({
      minWidth: 310,
      maxWidth: 310,
    });

    expect(getBattleHudHeightBounds(900, false)).toEqual({
      minHeight: BATTLE_HUD_MIN_HEIGHT,
      maxHeight: BATTLE_HUD_MAX_CAP,
    });
    expect(getBattleHudHeightBounds(600, true).maxHeight).toBe(304);
    expect(getBattleHudHeightBounds(600, false).maxHeight).toBe(256);
    expect(resolveBattleHudHeightSpec(null, 900, false)).toMatchObject({
      height: BATTLE_HUD_DEFAULT_HEIGHT,
      defaultHeight: BATTLE_HUD_DEFAULT_HEIGHT,
      expandedHeight: BATTLE_HUD_EXPANDED_HEIGHT,
    });
    expect(resolveBattleHudHeightSpec(50, 900, false).height).toBe(
      BATTLE_HUD_MIN_HEIGHT,
    );
    expect(resolveBattleHudHeightSpec(500, 600, false).height).toBe(256);

    expect(resolveModesToClose("codex", 1280)).toEqual({
      codex: false,
      selection: false,
      quest: false,
      timeline: false,
    });
    expect(resolveModesToClose("codex", 980)).toEqual({
      codex: false,
      selection: false,
      quest: false,
      timeline: false,
    });
    expect(resolveModesToClose("codex", 979)).toEqual({
      codex: false,
      selection: true,
      quest: true,
      timeline: true,
    });
    expect(resolveModesToClose("selection", 1280)).toEqual({
      codex: false,
      selection: false,
      quest: true,
      timeline: true,
    });
    expect(resolveModesToClose("codex", 800)).toEqual({
      codex: false,
      selection: true,
      quest: true,
      timeline: true,
    });
    expect(resolveModesToClose("quest", 800)).toEqual({
      codex: true,
      selection: true,
      quest: false,
      timeline: true,
    });
    expect(resolveModesToClose(undefined, 1280)).toEqual({
      codex: true,
      selection: true,
      quest: true,
      timeline: true,
    });
  });

  test("cubic Bézier curve helpers evaluate endpoints and subdivide accurately", () => {
    const p1 = { x: 100, y: 200 };
    const cp1 = { x: 140, y: 120 };
    const cp2 = { x: 260, y: 280 };
    const p2 = { x: 300, y: 200 };
    expect(evalCubic(p1, cp1, cp2, p2, 0)).toEqual(p1);
    expect(evalCubic(p1, cp1, cp2, p2, 1)).toEqual(p2);
    const sliced = sliceCubicTo(p1, cp1, cp2, p2, 0.5);
    expect(sliced.end).toEqual(evalCubic(p1, cp1, cp2, p2, 0.5));
  });
});

describe("Security headers, worker fail-closed, & hash validation", () => {
  test("CSP, security headers, worker fail-closed, and prototype-safe lookups hold", async () => {
    for (const token of [
      "default-src 'none'",
      "script-src 'self'",
      "img-src 'self'",
      "connect-src 'none'",
      "base-uri 'none'",
      "frame-ancestors 'none'",
      "upgrade-insecure-requests",
    ]) {
      expect(CSP_HEADER).toContain(token);
    }
    for (const forbidden of ["data:", "unsafe-inline", "unsafe-eval"]) {
      expect(CSP_HEADER).not.toContain(forbidden);
    }

    expect(SECURITY_HEADERS["X-Frame-Options"]).toBe("DENY");
    expect(SECURITY_HEADERS["X-Content-Type-Options"]).toBe("nosniff");
    expect(SECURITY_HEADERS["X-Permitted-Cross-Domain-Policies"]).toBe("none");
    expect(SECURITY_HEADERS["Referrer-Policy"]).toBe("no-referrer");
    expect(SECURITY_HEADERS["Cross-Origin-Opener-Policy"]).toBe("same-origin");
    expect(SECURITY_HEADERS["Cross-Origin-Resource-Policy"]).toBe(
      "same-origin",
    );
    expect(SECURITY_HEADERS["Strict-Transport-Security"]).toContain(
      "max-age=31536000",
    );
    for (const feature of [
      "accelerometer=()",
      "autoplay=()",
      "gyroscope=()",
      "magnetometer=()",
    ]) {
      expect(SECURITY_HEADERS["Permissions-Policy"]).toContain(feature);
    }

    expect(getChronicleIllustration("location", "toString")).toBeUndefined();
    expect(getChronicleIllustration("numenor", "toString")).toBeUndefined();
    expect(getBattleUnitProfile("constructor")).toEqual(
      BATTLE_UNIT_PROFILES["gondor-guard"]!,
    );
    expect(checkPasswordRiddle("constructor" as never, "mellon").solved).toBe(
      false,
    );
    expect(getArchetypeMultiplier("constructor" as never, "infantry")).toBe(1);

    withMockLocalStorage(() => {
      writeStorageRaw("test-key", "ok");
      expect(readStorageRaw("test-key")).toBe("ok");
      writeStorageRaw("test-key", "x".repeat(32_768));
      expect(readStorageRaw("test-key")?.length).toBe(32_768);
      writeStorageRaw("test-key", "x".repeat(32_769));
      expect(readStorageRaw("test-key")?.length).toBe(32_768);
      writeStorageRaw("test-key", null);
      expect(readStorageRaw("test-key")).toBeNull();

      writeStorageRaw("bad-json", "{malformed");
      expect(readStorageJson("bad-json")).toBeUndefined();
      const circular: Record<string, unknown> = {};
      circular.self = circular;
      expect(() => writeStorageJson("circ", circular)).not.toThrow();

      const validLocIds = new Set(LOCATION_BY_ID.keys());
      writeStorageRaw("locs", JSON.stringify({ not: "an-array" }));
      expect(Array.from(loadStoredSet("locs", validLocIds))).toEqual([]);
      writeStorageRaw(
        "locs",
        JSON.stringify([
          ...Array.from({ length: MAX_STORED_ITEMS }, () => "not-a-place"),
          "hobbiton",
        ]),
      );
      expect(Array.from(loadStoredSet("locs", validLocIds))).toEqual([]);
      writeStorageRaw(
        "locs",
        JSON.stringify(["rivendell", "not-a-place", "rivendell"]),
      );
      expect(Array.from(loadStoredSet("locs", validLocIds))).toEqual([
        "rivendell",
      ]);
      saveStoredSet("locs", new Set(["bree", "hobbiton"]));
      expect(Array.from(loadStoredSet("locs", validLocIds))).toEqual([
        "bree",
        "hobbiton",
      ]);
    });
    withMockWindow(
      {
        localStorage: {
          getItem: () => {
            throw new Error("blocked");
          },
          setItem: () => {
            throw new Error("quota");
          },
          removeItem: () => {
            throw new Error("blocked");
          },
        },
      },
      () => {
        expect(readStorageRaw("test-key")).toBeNull();
        expect(() => writeStorageRaw("test-key", "ok")).not.toThrow();
      },
    );

    const wrangler = (await Bun.file("wrangler.json").json()) as {
      assets?: { binding?: string; run_worker_first?: boolean };
    };
    expect(wrangler.assets?.binding).toBe("ASSETS");
    expect(wrangler.assets?.run_worker_first).not.toBe(true);

    let postFetchCalls = 0;
    const postRes = await worker.fetch(
      new Request("https://example.com/", { method: "POST" }),
      {
        ASSETS: {
          fetch: () => {
            postFetchCalls += 1;
            return Promise.resolve(new Response("ok"));
          },
        },
      },
    );
    expect(postRes.status).toBe(405);
    expect(postFetchCalls).toBe(0);
    expect(postRes.headers.get("Allow")).toBe("GET, HEAD");
    expect(postRes.headers.get("Cache-Control")).toBe("no-store");
    expect(postRes.headers.get("Content-Security-Policy")).toContain(
      "object-src 'none'",
    );

    const failRes = await worker.fetch(
      new Request("https://example.com/", { method: "GET" }),
      {
        ASSETS: { fetch: () => Promise.reject(new Error("asset store error")) },
      },
    );
    expect(failRes.status).toBe(500);
    expect(await failRes.text()).toBe("Internal Server Error");
    expect(failRes.headers.get("X-Frame-Options")).toBe("DENY");
    expect(failRes.headers.get("Cache-Control")).toBe("no-store");

    const notModifiedRes = await worker.fetch(
      new Request("https://example.com/", { method: "GET" }),
      {
        ASSETS: {
          fetch: () => Promise.resolve(new Response(null, { status: 304 })),
        },
      },
    );
    expect(notModifiedRes.status).toBe(304);
    expect(notModifiedRes.headers.get("Referrer-Policy")).toBe("no-referrer");

    const okRes = await worker.fetch(
      new Request("https://example.com/", { method: "GET" }),
      {
        ASSETS: {
          fetch: () =>
            Promise.resolve(
              new Response("ok", {
                status: 200,
                headers: { "Cache-Control": "public, max-age=60" },
              }),
            ),
        },
      },
    );
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get("Cache-Control")).toBe("public, max-age=60");
    expect(okRes.headers.get("X-Frame-Options")).toBe("DENY");

    for (const emptyStatus of [204, 205] as const) {
      const emptyRes = await worker.fetch(
        new Request("https://example.com/", { method: "GET" }),
        {
          ASSETS: {
            fetch: () =>
              Promise.resolve(new Response(null, { status: emptyStatus })),
          },
        },
      );
      expect(emptyRes.status).toBe(emptyStatus);
      expect(emptyRes.body).toBeNull();
    }

    const notFoundRes = await worker.fetch(
      new Request("https://example.com/missing", { method: "GET" }),
      {
        ASSETS: {
          fetch: () =>
            Promise.resolve(
              new Response("Not found", {
                status: 404,
                headers: { "Cache-Control": "public, max-age=3600" },
              }),
            ),
        },
      },
    );
    expect(notFoundRes.status).toBe(404);
    expect(notFoundRes.headers.get("Cache-Control")).toBe("no-store");

    const headOkRes = await worker.fetch(
      new Request("https://example.com/", { method: "HEAD" }),
      {
        ASSETS: {
          fetch: () => Promise.resolve(new Response(null, { status: 200 })),
        },
      },
    );
    expect(headOkRes.status).toBe(200);
    expect(headOkRes.headers.get("X-Frame-Options")).toBe("DENY");

    const prefix = "https://example.com/";
    const exactUrlRes = await worker.fetch(
      new Request(`${prefix}${"a".repeat(2048 - prefix.length)}`, {
        method: "GET",
      }),
      { ASSETS: { fetch: () => Promise.resolve(new Response("ok")) } },
    );
    expect(exactUrlRes.status).toBe(200);

    let tooLongFetchCalls = 0;
    const uriTooLongRes = await worker.fetch(
      new Request(`${prefix}${"a".repeat(2049 - prefix.length)}`, {
        method: "GET",
      }),
      {
        ASSETS: {
          fetch: () => {
            tooLongFetchCalls += 1;
            return Promise.resolve(new Response("ok"));
          },
        },
      },
    );
    expect(uriTooLongRes.status).toBe(414);
    expect(tooLongFetchCalls).toBe(0);
    expect(uriTooLongRes.headers.get("Cache-Control")).toBe("no-store");

    const headTooLongRes = await worker.fetch(
      new Request(`https://example.com/${"a".repeat(2100)}`, {
        method: "HEAD",
      }),
      { ASSETS: { fetch: () => Promise.resolve(new Response("ok")) } },
    );
    expect(headTooLongRes.status).toBe(414);
    expect(await headTooLongRes.text()).toBe("");
    expect(headTooLongRes.headers.get("Cache-Control")).toBe("no-store");

    const headFailRes = await worker.fetch(
      new Request("https://example.com/", { method: "HEAD" }),
      {
        ASSETS: { fetch: () => Promise.reject(new Error("asset store error")) },
      },
    );
    expect(headFailRes.status).toBe(500);
    expect(await headFailRes.text()).toBe("");
    expect(headFailRes.headers.get("Content-Type")).toBe(
      "text/plain; charset=utf-8",
    );
    expect(headFailRes.headers.get("Cache-Control")).toBe("no-store");

    const hashedRes = await worker.fetch(
      new Request("https://example.com/assets/index-abcd1234.js", {
        method: "GET",
      }),
      { ASSETS: { fetch: () => Promise.resolve(new Response("ok")) } },
    );
    expect(hashedRes.headers.get("Cache-Control")).toBe(
      "public, max-age=31536000, immutable",
    );
    const htmlDefaultRes = await worker.fetch(
      new Request("https://example.com/", { method: "GET" }),
      { ASSETS: { fetch: () => Promise.resolve(new Response("ok")) } },
    );
    expect(htmlDefaultRes.headers.get("Cache-Control")).toBe(
      "public, max-age=0, must-revalidate",
    );
  });

  test("parseHashSelection validates strictly and enforces length cap", () => {
    expect(parseHashSelection("#location/rivendell")).toEqual({
      kind: "location",
      id: "rivendell",
    });
    expect(parseHashSelection("#character/aragorn")).toEqual({
      kind: "character",
      id: "aragorn",
    });
    expect(parseHashSelection("#battle/battle-pelennor")).toEqual({
      kind: "battle",
      id: "battle-pelennor",
    });
    expect(parseHashSelection("#location/<script>")).toBeNull();
    expect(parseHashSelection("#unknown/rivendell")).toBeNull();
    expect(parseHashSelection("#location/toString")).toBeNull();
    expect(parseHashSelection("#__proto__/rivendell")).toBeNull();
    expect(parseHashSelection("#location/")).toBeNull();
    expect(parseHashSelection("#location/rivendell/extra")).toBeNull();
    expect(parseHashSelection(`#location/${"a".repeat(80)}`)).toBeNull();
    expect(parseHashSelection("")).toBeNull();
  });
});

describe("UI render integrity", () => {
  test("renders all views, drawers, modals, and map lenses cleanly without inline styles", () => {
    const noop = () => {};

    const appHtml = expectCleanMarkup(
      createElement(ErrorBoundary, null, createElement(App)),
      "Middle-earth",
      "Minas Tirith",
      "Lore Codex",
      "Modes",
      "Lenses",
      "Wonders",
      "Dividers",
      "Riddles",
      "MILES",
      '<header class="top-bar">',
      '<div class="atlas-tools-dock"',
      '<div class="map-bottom-dock"><div class="map-controls"',
    );
    const topBarSlice = appHtml.slice(
      appHtml.indexOf('<header class="top-bar">'),
      appHtml.indexOf("</header>"),
    );
    expect(topBarSlice.indexOf("brand-cluster")).toBeLessThan(
      topBarSlice.indexOf("atlas-tools-dock"),
    );
    expect(topBarSlice.indexOf("atlas-tools-dock")).toBeLessThan(
      topBarSlice.indexOf("search-field"),
    );
    expect(topBarSlice.indexOf("search-field")).toBeLessThan(
      topBarSlice.indexOf("layer-settings"),
    );
    expect(appHtml).toContain("has-ambient-fx");
    expect(appHtml).toContain("map-ambient-canvas");
    const bottomDockSlice = appHtml.slice(
      appHtml.indexOf('<div class="map-bottom-dock">'),
    );
    expect(bottomDockSlice).not.toContain("atlas-tools-dock");
    expect(bottomDockSlice.indexOf("Zoom out")).toBeGreaterThan(-1);
    expect(bottomDockSlice.indexOf("Zoom out")).toBeLessThan(
      bottomDockSlice.indexOf("Zoom in"),
    );
    expect(bottomDockSlice.indexOf("Zoom in")).toBeLessThan(
      bottomDockSlice.indexOf("Reset Atlas View"),
    );
    const crashedBoundary = new ErrorBoundary({ children: null });
    crashedBoundary.state = ErrorBoundary.getDerivedStateFromError();
    expectCleanMarkup(
      crashedBoundary.render() as ReactElement,
      'role="alert"',
      "Try Again",
      "Reload Atlas",
    );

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
    expect(
      expectCleanMarkup(
        createElement(TopBar, topBarBase),
        'aria-expanded="false"',
        "sound: off",
        'placeholder="Search codex"',
      ),
    ).not.toContain("layer-settings-menu");
    expectCleanMarkup(
      createElement(TopBar, {
        ...topBarBase,
        showBattles: false,
        atmosphere: "caradhras-snow",
        defaultLayersOpen: true,
      }),
      'aria-expanded="true"',
      "Map Layers",
      "Living Map",
      "Beacons, waters &amp; drift",
      "2/3",
      "Sound Effects",
      "Horns, beacons &amp; wonders",
      'aria-checked="false"',
      "Snows of Caradhras",
      "Starlight of Lórien",
    );
    expectCleanMarkup(
      createElement(TopBar, {
        ...topBarBase,
        soundEnabled: true,
        defaultLayersOpen: true,
      }),
      "has-modified",
      "sound: on",
      "Sound Effects",
      'aria-checked="true"',
    );

    const modesBase = {
      timelineOpen: false,
      questOpen: false,
      battleOpen: false,
      onToggleTimeline: noop,
      onToggleQuest: noop,
      onToggleBattle: noop,
    };
    expect(
      expectCleanMarkup(
        createElement(ModesLauncher, modesBase),
        "Modes",
        'aria-expanded="false"',
      ),
    ).not.toContain("modes-menu");
    expectCleanMarkup(
      createElement(ModesLauncher, {
        ...modesBase,
        questOpen: true,
        storybookReadCount: 2,
        storybookTotalCount: 6,
        journalEarnedCount: 4,
        journalTotalCount: 12,
        defaultOpen: true,
      }),
      'aria-expanded="true"',
      "Atlas Modes",
      "Storybook",
      "2/6",
      "Red Book",
      "4/12",
      "Active",
    );

    const codexBase = {
      open: true,
      searchQuery: "",
      factionFilter: "all" as const,
      selection: null,
      onSelectTab: noop,
      onFactionFilterChange: noop,
      onSelect: noop,
      onOpenTimeline: noop,
      onClose: noop,
    };
    const leftResizeMock = {
      width: 440,
      minWidth: DRAWER_MIN_WIDTH,
      maxWidth: 960,
      defaultWidth: DRAWER_DEFAULT_BASE,
      onPreviewWidth: noop,
      onCommitWidth: noop,
      onResetWidth: noop,
    };
    const rightResizeMock = {
      width: 520,
      minWidth: DRAWER_MIN_WIDTH,
      maxWidth: 960,
      defaultWidth: DRAWER_DEFAULT_BASE,
      onPreviewWidth: noop,
      onCommitWidth: noop,
      onResetWidth: noop,
    };
    expectCleanMarkup(
      createElement(PanelResizeHandle, {
        edge: "right",
        panelLabel: "Lore Compendium panel",
        ...leftResizeMock,
      }),
      'role="separator"',
      'aria-orientation="vertical"',
      'aria-valuenow="440"',
      "is-edge-right",
    );
    expectCleanMarkup(
      createElement(PanelResizeHandle, {
        edge: "top",
        panelLabel: "battle command bar",
        height: 118,
        minHeight: 96,
        maxHeight: 320,
        defaultHeight: 118,
        onPreviewHeight: noop,
        onCommitHeight: noop,
        onResetHeight: noop,
      }),
      'role="separator"',
      'aria-orientation="horizontal"',
      'aria-valuenow="118"',
      "is-edge-top",
    );
    const collapsedCodexHtml = expectCleanMarkup(
      createElement(CodexDrawer, {
        ...codexBase,
        activeTab: "all",
        resize: leftResizeMock,
      }),
      "Lore Compendium",
      "All Chronicles",
      "Cities &amp; Strongholds",
      "Heroes &amp; Foes",
      "codex-group is-collapsed",
      'role="separator"',
      "is-edge-right",
      'aria-valuenow="440"',
    );
    expect(collapsedCodexHtml).not.toContain("codex-group-cards");
    expectCleanMarkup(
      createElement(CodexDrawer, {
        ...codexBase,
        activeTab: "all",
        defaultExpandedGroups: ["locations"],
      }),
      "codex-group is-expanded",
      "codex-group is-collapsed",
      "codex-group-cards",
      "Minas Tirith",
    );
    expect(
      expectCleanMarkup(
        createElement(CodexDrawer, { ...codexBase, activeTab: "locations" }),
        'aria-expanded="false"',
      ),
    ).not.toContain("drawer-picker-menu");
    expectCleanMarkup(
      createElement(CodexDrawer, {
        ...codexBase,
        activeTab: "locations",
        defaultMenuOpen: true,
      }),
      "drawer-picker-menu",
      "All",
      "Characters",
      "Battles",
      "Timelines",
      "Ages",
    );
    expectCleanMarkup(
      createElement(CodexDrawer, {
        ...codexBase,
        activeTab: "timelines",
        activeTimelineEra: "bilbo-thorin",
      }),
      "Era &amp; Smaller Timelines",
      "Bilbo &amp; Thorin&#x27;s Company — There and Back Again",
      "Active",
      "Smaller",
    );
    expectCleanMarkup(
      createElement(CodexDrawer, {
        ...codexBase,
        activeTab: "ages",
        onOpenTimeline: noop,
        onOpenStorybook: noop,
      }),
      "Elder Days to Fourth Age",
      "Open Storybook",
      "Open Westernesse Timeline",
      "Lineage of Kings",
      "Read Akallabêth",
      "Open Last Alliance Timeline",
      "Open King&#x27;s Peace Timeline",
    );
    const lineageHtml = expectCleanMarkup(
      createElement(CodexDrawer, {
        ...codexBase,
        activeTab: "lineage",
        onOpenTimeline: noop,
        onOpenStorybook: noop,
      }),
      "Lineage of Kings &amp; Heirlooms",
      "Heirlooms of Westernesse",
      "Ring of Barahir",
      "Elros Tar-Minyatur",
      "Arnor (North)",
      "Gondor (South)",
      "Westernesse Timeline",
      "Read Akallabêth Tale",
    );
    expect(lineageHtml).not.toContain("folio-lightbox-backdrop");
    expectCleanMarkup(
      createElement(CodexDrawer, {
        ...codexBase,
        activeTab: "all",
        searchQuery: "aragorn",
      }),
      "All Categories",
      "Heroes &amp; Foes",
      "Aragorn II Elessar",
    );
    expectCleanMarkup(
      createElement(CodexDrawer, {
        ...codexBase,
        activeTab: "all",
        searchQuery: "aragon",
      }),
      "Showing closest matches",
      "Aragorn II Elessar",
    );
    expectCleanMarkup(
      createElement(CodexDrawer, {
        ...codexBase,
        activeTab: "locations",
        searchQuery: "Istari",
      }),
      "Matches in other chapters:",
      "Characters (3)",
    );
    expectCleanMarkup(
      createElement(CodexDrawer, {
        ...codexBase,
        activeTab: "all",
        searchQuery: "entwives",
        onReplaySearchMeme: noop,
      }),
      "codex-scribe-note tone-gold",
      "Red Book Scribe&#x27;s Note",
      "Where Have the Entwives Gone?",
      "Stir Fangorn Ents →",
    );
    expectCleanMarkup(
      createElement(CodexDrawer, {
        ...codexBase,
        activeTab: "all",
        searchQuery: "blue wizards",
        onReplaySearchMeme: noop,
      }),
      "codex-scribe-note tone-moon",
      "Ithryn Luin",
    );

    const detailBase = {
      onSelect: noop,
      onFocusPoint: noop,
      onOpenTimeline: noop,
      onClose: noop,
    };
    expect(
      expectCleanMarkup(
        createElement(DetailDrawer, { selection: null, ...detailBase }),
      ),
    ).toBe("");
    for (const selection of [
      { kind: "location", id: "minas-tirith" } as const,
      { kind: "character", id: "aragorn" } as const,
      { kind: "battle", id: "battle-pelennor" } as const,
    ]) {
      expectCleanMarkup(
        createElement(DetailDrawer, {
          selection,
          activeBattleTactic:
            selection.id === "battle-pelennor"
              ? { battleId: "battle-pelennor", phaseIndex: 1, playing: true }
              : null,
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
    expectCleanMarkup(
      createElement(DetailDrawer, {
        selection: { kind: "location", id: "moria" },
        ...detailBase,
      }),
      "Timelines Passing Through",
      "Aragorn, Legolas &amp; Gimli",
    );
    expectCleanMarkup(
      createElement(DetailDrawer, {
        selection: { kind: "character", id: "aragorn" },
        onOpenLineage: noop,
        onOpenStorybook: noop,
        ...detailBase,
      }),
      "Open Timeline",
      "Smaller Timeline",
      "Timelines",
      "Lineage of Kings",
      "Trace Lineage from Númenor",
      "Elder Days Storybook",
      "Tale of Beren &amp; Lúthien",
    );
    expectCleanMarkup(
      createElement(DetailDrawer, {
        selection: { kind: "character", id: "elendil" },
        onOpenLineage: noop,
        ...detailBase,
      }),
      "Elendil",
      "folio-plate is-portrait",
      "Prologue · End of the Second Age",
      "The Last Alliance",
      "Lineage of Kings",
    );
    const numenorDetailHtml = expectCleanMarkup(
      createElement(DetailDrawer, {
        selection: { kind: "location", id: "sunken-numenor" },
        onOpenLineage: noop,
        onOpenQuest: noop,
        onOpenStorybook: noop,
        ...detailBase,
      }),
      "Sunken Númenor",
      "Westernesse Timeline",
      "Play The Nine Ships",
      "Trace Royal Lineage",
      "Read Akallabêth Tale",
      "Second Age Chronicle",
      "Legacy in the Third Age",
      "After the Downfall",
      "Star-Isle Locations",
      "Meneltarma",
      "Armenelos",
      "Rómenna",
      "Andúnië",
      "Eldalondë",
    );
    expectCleanMarkup(
      createElement(DetailDrawer, {
        selection: { kind: "location", id: "armenelos" },
        onOpenLineage: noop,
        onOpenQuest: noop,
        onOpenStorybook: noop,
        ...detailBase,
      }),
      "Armenelos",
      "Second Age Chronicle",
      "Legacy in the Third Age",
      "After the Downfall",
      "Westernesse Timeline",
      "Play The Nine Ships",
      "Star-Isle of Númenor",
      "Sunken Númenor",
      "Meneltarma",
      "Rómenna",
      "Andúnië",
      "Eldalondë",
      "Isildur",
      "Sauron",
    );
    expect(
      numenorDetailHtml.match(/aria-label="Second Age Chronicle"/g)?.length,
    ).toBe(1);
    expect(
      numenorDetailHtml.match(/aria-label="Lineage of Kings"/g)?.length,
    ).toBe(1);
    expect(
      expectCleanMarkup(
        createElement(DetailDrawer, {
          selection: { kind: "location", id: "rivendell" },
          resize: rightResizeMock,
          ...detailBase,
        }),
        "Prologue · End of the Second Age",
        'role="separator"',
        "is-edge-left",
        'aria-valuenow="520"',
      ),
    ).not.toContain("drawer-picker");
    expectCleanMarkup(
      createElement(DetailDrawer, {
        selection: { kind: "battle", id: "battle-khazad-dum" },
        activeBattleTactic: {
          battleId: "battle-khazad-dum",
          phaseIndex: 1,
          playing: false,
        },
        onLaunchBattle: noop,
        onToggleBattleTactics: noop,
        onStepBattleTactic: noop,
        onToggleBattleTacticPlay: noop,
        ...detailBase,
      }),
      "Bridge of Khazad-dûm",
      "folio-plate is-landscape",
      "Hold Bridge",
      "Flame of Anor Upon the Bridge",
      'loading="lazy"',
    );
    expectCleanMarkup(
      createElement(DetailDrawer, {
        selection: { kind: "location", id: "grey-havens" },
        defaultLightboxOpen: true,
        ...detailBase,
      }),
      "folio-lightbox-dialog",
      "folio-lightbox-maximize-btn",
      'aria-pressed="false"',
      "Maximize plate to full screen",
    );
    expectCleanMarkup(
      createElement(DetailDrawer, {
        selection: { kind: "location", id: "grey-havens" },
        defaultLightboxOpen: true,
        defaultLightboxMaximized: true,
        ...detailBase,
      }),
      "folio-lightbox-backdrop is-maximized",
      "folio-lightbox-dialog is-maximized",
      "folio-lightbox-maximize-btn is-active",
      'aria-pressed="true"',
      "Restore plate window size",
    );

    const battleDetailHtml = expectCleanMarkup(
      createElement(DetailDrawer, {
        selection: { kind: "battle", id: BATTLES[0]!.id },
        freeWonBattleIds: new Set(["battle-pelennor"]),
        shadowWonBattleIds: new Set(["battle-helms-deep"]),
        defaultBattleMenuOpen: true,
        onLaunchBattle: noop,
        onToggleBattleTactics: noop,
        onOpenLineage: noop,
        onOpenStorybook: noop,
        ...detailBase,
      }),
      "Second Age Battle",
      "1/12",
      "drawer-picker-menu",
      "War Table",
      "Command Battle",
      "Atlas Map",
      "Center Battlefield",
      "Replay Battle Plan",
      "Second Age Chronicle",
      "Vol. VI · S.A. 1700",
      "Free ✓",
      "Shadow ✓",
    );
    expect(battleDetailHtml).not.toContain("Command Shadow");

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
    expect(
      expectCleanMarkup(
        createElement(TimelineBar, {
          snapshot: evaluateTimelineSnapshot(0, "last-alliance"),
          ...timelineBase,
        }),
        'aria-expanded="false"',
        "Last Alliance",
        "0.5×",
        "Choose a timeline above and press Play to begin.",
      ),
    ).not.toContain("drawer-picker-menu");
    const westernesseEra = getTimelineEra("westernesse");
    expectCleanMarkup(
      createElement(TimelineBar, {
        snapshot: evaluateTimelineSnapshot(
          westernesseEra.maxDay,
          "westernesse",
        ),
        ...timelineBase,
      }),
      "Rise &amp; Exile of Westernesse",
      "S.A. 600–3320",
      "Continue to The Last Alliance →",
    );
    expectCleanMarkup(
      createElement(TimelineBar, {
        snapshot: evaluateTimelineSnapshot(70, "last-alliance"),
        defaultMenuOpen: true,
        ...timelineBase,
      }),
      'aria-expanded="true"',
      "drawer-picker-menu",
      "Era Timelines",
      "Smaller Timelines",
      "Bilbo &amp; Thorin&#x27;s Company",
      "S.A. 3434",
      "Inspect Battle",
    );
    const warEra = getTimelineEra("war-of-the-ring");
    expectCleanMarkup(
      createElement(TimelineBar, {
        snapshot: evaluateTimelineSnapshot(warEra.maxDay, "war-of-the-ring"),
        ...timelineBase,
      }),
      "Continue to Aftermath: King&#x27;s Peace →",
    );
    expectCleanMarkup(
      createElement(TimelineBar, {
        snapshot: evaluateTimelineSnapshot(20, "kings-peace"),
        resize: rightResizeMock,
        ...timelineBase,
      }),
      "The King&#x27;s Peace",
      "Aug, T.A. 3019",
      'role="separator"',
      "is-edge-left",
    );
    const smallerTimelineHtml = expectCleanMarkup(
      createElement(TimelineBar, {
        snapshot: evaluateTimelineSnapshot(10, "three-hunters"),
        ...timelineBase,
        focusParty: "three-hunters",
      }),
      "Smaller Timeline",
      "Jan 15, 3019",
      "Lothlórien",
      "Inspect Site",
      "Journey Stops",
      "Previous stop",
      "Next stop",
      "timeline-party-grid is-single",
    );
    expect(smallerTimelineHtml).not.toContain("All Middle-earth");
    for (const [eraId, day] of [
      ["war-of-the-ring", 165.5],
      ["frodo-sam", 5],
    ] as const) {
      const midpointHtml = expectCleanMarkup(
        createElement(TimelineBar, {
          snapshot: evaluateTimelineSnapshot(day, eraId),
          ...timelineBase,
        }),
        "milestone-chip is-active",
      );
      expect(midpointHtml.match(/milestone-chip is-active/g)?.length).toBe(1);
    }

    const ringCampaign = QUEST_CAMPAIGNS["ring-goes-south"];
    const questNode = ALL_QUEST_NODE_BY_ID.get(ringCampaign.startNodeId)!;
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
          stats: ringCampaign.initialStats,
          flags: new Set<QuestFlag>(["hasPhial"]),
          historyLength: 1,
          unlockedEndings: new Set(["ending-canon"]),
          resize: rightResizeMock,
        }),
        'aria-expanded="false"',
        "Council of Elrond",
        "1 / 6 fates",
        'role="separator"',
        "is-edge-left",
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
      "The Nine Ships",
      "The Three Hunters",
      "The Last Alliance",
      "Eye of Barad-dûr",
    );
    const nineShipsCampaign = QUEST_CAMPAIGNS["the-nine-ships"];
    expectCleanMarkup(
      createElement(QuestDrawer, {
        ...questBase,
        campaign: nineShipsCampaign,
        node: ALL_QUEST_NODE_BY_ID.get(nineShipsCampaign.startNodeId)!,
        stats: nineShipsCampaign.initialStats,
        flags: new Set<QuestFlag>(["palantiriSecured"]),
        historyLength: 0,
        unlockedEndings: new Set<string>(),
      }),
      "The Nine Ships",
      "Andúnië",
      "Seven Stones Secured",
    );
    const allianceCampaign = QUEST_CAMPAIGNS["last-alliance"];
    expectCleanMarkup(
      createElement(QuestDrawer, {
        ...questBase,
        campaign: allianceCampaign,
        node: ALL_QUEST_NODE_BY_ID.get(allianceCampaign.startNodeId)!,
        stats: allianceCampaign.initialStats,
        flags: new Set<QuestFlag>(["elrondCounsel"]),
        historyLength: 0,
        unlockedEndings: new Set<string>(),
      }),
      "The Last Alliance",
      "S.A. 3434",
      "Unity",
      "Wisdom of Imladris",
    );
    const shadowCampaign = QUEST_CAMPAIGNS["eye-of-barad-dur"];
    expectCleanMarkup(
      createElement(QuestDrawer, {
        ...questBase,
        campaign: shadowCampaign,
        node: ALL_QUEST_NODE_BY_ID.get("shadow-ending-second-darkness")!,
        stats: shadowCampaign.initialStats,
        flags: new Set<QuestFlag>(["morgulWound", "orodruinGuard"]),
        historyLength: 3,
        unlockedEndings: new Set(["shadow-ending-second-darkness"]),
      }),
      "The Second Darkness",
      "Secret Shadow Ending",
      "tone-shadow",
      'data-faction="shadow"',
    );

    for (const puzzleId of [
      "doors-of-durin",
      "riddles-in-the-dark",
      "erebor-keyhole",
      "dimholt-door",
      "cirith-ungol-watchers",
    ] as const) {
      expectCleanMarkup(
        createElement(RiddleModal, {
          open: true,
          puzzleId,
          solvedPuzzles: new Set<RiddlePuzzleId>([puzzleId]),
          isMoonMode: puzzleId === "erebor-keyhole",
          isPhialMode: puzzleId === "cirith-ungol-watchers",
          defaultMenuOpen: puzzleId === "doors-of-durin",
          onSwitchPuzzle: noop,
          onSolvePuzzle: noop,
          onSummonOathbreakers: noop,
          onClose: noop,
        }),
        'role="dialog"',
      );
    }

    expectCleanMarkup(
      createElement(MapToolTray, {
        dividersActive: true,
        dividerWaypoints: [
          { x: 432, y: 344 },
          { x: 1185, y: 736 },
        ],
        onUndoDivider: noop,
        onClearDividers: noop,
        onCloseDividers: noop,
        seatState: evaluateSeatOfSeeing({ x: 1236, y: 722 }, false),
        onCloseSeatOfSeeing: noop,
        showEagles: true,
        eagleCustomMode: true,
        customEagleOrigin: { x: 725, y: 332 },
        onToggleEagleCustomMode: noop,
        onLaunchEagleArc: noop,
        onCloseEagles: noop,
        selectedDelving: DWARVEN_DELVINGS[2]!,
        onCloseDelving: noop,
        selectedRing: RINGS_OF_POWER[0]!,
        onCloseRing: noop,
      }),
      "Brass Dividers",
      "Seat of Seeing",
      "Windlord Dispatch",
      "Khazad-dûm",
      "Vilya",
    );

    const dockBase = {
      onToggleLens: noop,
      onTriggerBeacons: noop,
      onTogglePalantiri: noop,
      onToggleSeatOfSeeing: noop,
      onTriggerOathbreakers: noop,
      onToggleHorns: noop,
      onToggleDelvings: noop,
      onToggleEagles: noop,
      onToggleDividers: noop,
      onClearWonders: noop,
      onOpenRiddle: noop,
    };
    expect(
      expectCleanMarkup(
        createElement(AtlasToolsDock, {
          ...dockBase,
          lens: "parchment",
          beaconsLighting: false,
          showPalantiri: false,
          solvedRiddles: new Set<RiddlePuzzleId>(),
        }),
        'aria-expanded="false"',
        "Lenses",
        "Wonders",
        "Dividers",
        "Riddles",
      ),
    ).not.toContain("tools-dropdown-menu");
    expectCleanMarkup(
      createElement(AtlasToolsDock, {
        ...dockBase,
        lens: "phial",
        beaconsLighting: false,
        solvedRiddles: new Set<RiddlePuzzleId>(),
        defaultOpenGroup: "lenses",
      }),
      "Phial of Galadriel",
      "Rings &amp; Wards",
      "Moon-Letters",
    );
    expectCleanMarkup(
      createElement(AtlasToolsDock, {
        ...dockBase,
        lens: "moon",
        beaconsLighting: true,
        showPalantiri: true,
        showSeatOfSeeing: true,
        oathbreakersActive: true,
        showHorns: true,
        showDelvings: true,
        showEagles: true,
        dividersActive: true,
        solvedRiddles: new Set<RiddlePuzzleId>(["doors-of-durin"]),
        defaultOpenGroup: "wonders",
      }),
      "Extinguish the Beacons of Gondor (B)",
      "Palantíri Network",
      "Seat of Seeing",
      "Great Eagles",
      'role="menuitem" class="tools-menu-clear-btn"',
      "Clear All Active Wonders",
    );
    expectCleanMarkup(
      createElement(AtlasToolsDock, {
        ...dockBase,
        lens: "moon",
        beaconsLighting: false,
        solvedRiddles: new Set<RiddlePuzzleId>(["doors-of-durin"]),
        defaultOpenGroup: "riddles",
      }),
      "Riddles &amp; Hidden Doors",
      "Doors of Durin",
      "Thrush&#x27;s Keyhole",
      "Two Watchers",
      "1/5",
    );

    const palantirBase = {
      open: true,
      visionIndex: 0,
      onGazeDeeper: noop,
      onSelectStone: noop,
      onSelectSunkenNumenor: noop,
      onClose: noop,
    };
    expect(
      expectCleanMarkup(
        createElement(PalantirModal, {
          ...palantirBase,
          stoneId: "minas-anor",
          isRingMode: false,
        }),
        "The Anor-Stone",
        "Seven Stones rescued from sunken Númenor",
        "Inspect Star-Isle",
      ),
    ).not.toContain("The Lidless Eye Answers!");
    expectCleanMarkup(
      createElement(PalantirModal, {
        ...palantirBase,
        stoneId: "orthanc",
        isRingMode: true,
      }),
      "The Lidless Eye Answers!",
    );

    const emptyJournalEval = evaluateRedBookStamps(
      createEmptyJournalProgress(),
      {
        solvedRiddles: new Set<RiddlePuzzleId>(),
        unlockedEndings: new Set<string>(),
      },
    );
    expectCleanMarkup(
      createElement(RedBookModal, {
        open: true,
        evaluation: emptyJournalEval,
        onPerformAction: noop,
        onResetProgress: noop,
        onClose: noop,
      }),
      'role="dialog"',
      "Shire Chronicler",
      "0 / 12 Seals Stamped",
      "Reset Journal",
    );

    const storybookBase = {
      progress: {
        bookmarks: { "fall-of-gondolin": 2 },
        completed: ["two-trees-silmarils"] as const,
      } as ReturnType<typeof createEmptyStorybookProgress>,
      onVisitSpread: noop,
      onPlayCue: noop,
      onSelectEntity: noop,
      onOpenCodexTab: noop,
      onClose: noop,
    };
    expect(
      expectCleanMarkup(
        createElement(StorybookModal, { open: false, ...storybookBase }),
      ),
    ).toBe("");
    const shelfHtml = expectCleanMarkup(
      createElement(StorybookModal, { open: true, ...storybookBase }),
      'role="dialog"',
      "Illuminated Storybook",
      "1 / 8 Volumes Read",
      "The Elder Days · First Age",
      "Lost Lore · Annals of the Second Age",
      "First Age · Elder Days (5)",
      "Second Age · Lost Lore (3)",
      "Read ✓",
      "Spread III / VI",
    );
    for (const volume of STORYBOOK_VOLUMES) {
      expect(shelfHtml).toContain(volume.title.replaceAll("&", "&amp;"));
    }
    const nanSpreadHtml = expectCleanMarkup(
      createElement(StorybookModal, {
        open: true,
        initialVolumeId: "beren-luthien",
        initialSpreadIndex: Number.NaN,
        ...storybookBase,
      }),
      "Spread I / VI",
      "Verso · Folio 1",
    );
    expect(nanSpreadHtml).not.toContain("NaN");
    expectCleanMarkup(
      createElement(StorybookModal, {
        open: true,
        initialVolumeId: "beren-luthien",
        initialSpreadIndex: 0,
        ...storybookBase,
      }),
      'role="dialog"',
      "Beren &amp; Lúthien",
      "Meeting Beneath the Hemlock Blossoms",
      "Echoes in the Third Age",
      "Arwen Undómiel →",
      "Turn Page →",
      "Inspect Watercolor",
    );
    expectCleanMarkup(
      createElement(StorybookModal, {
        open: true,
        initialVolumeId: "rings-of-power-eregion",
        initialSpreadIndex: 2,
        ...storybookBase,
      }),
      "The Rings of Power &amp; Fall of Eregion",
      "S.A. 1600",
      "storybook-pill-year",
    );
    expectCleanMarkup(
      createElement(StorybookModal, {
        open: true,
        initialVolumeId: "akallabeth-numenor",
        initialSpreadIndex: 5,
        ...storybookBase,
      }),
      'role="dialog"',
      "Akallabêth · Downfall of Númenor",
      "S.A. 3320",
      "Echoes in the Third Age",
      "Trace Lineage to Aragorn →",
      "Next Tale: Vol. VIII →",
    );
    expectCleanMarkup(
      createElement(StorybookModal, {
        open: true,
        initialVolumeId: "last-alliance-chronicle",
        initialSpreadIndex: 5,
        ...storybookBase,
      }),
      "The Realms in Exile &amp; Last Alliance",
      "S.A. 3441",
      "Return to Shelf ✓",
    );

    const battleModalHtml = expectCleanMarkup(
      createElement(BattleModal, {
        open: true,
        battleId: "battle-pelennor",
        onSelectBattle: noop,
        onClose: noop,
      }),
      'role="dialog"',
      "Battle of the Pelennor Fields",
      "War Council Briefing",
      "Begin Battle",
      'aria-label="Maximize battle modal"',
      "Horn of the Mark",
      "Oathbreakers Tide",
      "battle-style-tag",
      "Battle Twist",
      "battle-briefing-twist",
    );
    expectCleanMarkup(
      createElement(BattleModal, {
        open: true,
        battleId: "battle-last-alliance",
        onSelectBattle: noop,
        onClose: noop,
      }),
      "Light of Aman",
      "Aiglos Sweep",
      "[Q]",
    );
    for (const s of BATTLE_SCENARIOS)
      expect(battleModalHtml).toContain(s.title);
    const headerIdx = battleModalHtml.indexOf("battle-header is-briefing");
    const commandToggleIdx = battleModalHtml.indexOf("battle-command-toggle");
    const beginBtnIdx = battleModalHtml.indexOf("battle-begin-btn");
    const stageIdx = battleModalHtml.indexOf("battle-stage");
    expect(headerIdx).toBeGreaterThan(-1);
    expect(commandToggleIdx).toBeGreaterThan(headerIdx);
    expect(beginBtnIdx).toBeGreaterThan(commandToggleIdx);
    expect(beginBtnIdx).toBeLessThan(stageIdx);
    expectCleanMarkup(
      createElement(BattleModal, {
        open: true,
        battleId: "battle-five-armies",
        defaultCommandSide: "shadow",
        defaultMaximized: true,
        onSelectBattle: noop,
        onClose: noop,
      }),
      'aria-label="Restore battle window size"',
      "is-shadow-command",
      "Bolg&#x27;s Bodyguard",
    );
    const briefingModalHtml = expectCleanMarkup(
      createElement(BattleModal, {
        open: true,
        battleId: "battle-khazad-dum",
        defaultCommandSide: "shadow",
        soundEnabled: false,
        onToggleSound: noop,
        onSelectBattle: noop,
        onClose: noop,
      }),
      "Bridge of Khazad-dûm",
      "is-shadow-command",
      "Durin&#x27;s Bane (Balrog)",
      "Shadow &amp; Flame",
    );
    expect(briefingModalHtml).not.toContain(
      'aria-label="Enable battle sound effects"',
    );
    expectCleanMarkup(
      createElement(BattleModal, {
        open: true,
        battleId: "battle-pelennor",
        defaultAutoStart: true,
        soundEnabled: false,
        onToggleSound: noop,
        onSelectBattle: noop,
        onClose: noop,
      }),
      'aria-label="Enable battle sound effects"',
      'aria-pressed="false"',
    );
    expectCleanMarkup(
      createElement(BattleModal, {
        open: true,
        battleId: "battle-pelennor",
        defaultAutoStart: true,
        soundEnabled: true,
        onToggleSound: noop,
        onSelectBattle: noop,
        onClose: noop,
      }),
      'aria-label="Mute battle sound effects"',
      'aria-pressed="true"',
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

    const pelennorScenario = BATTLE_SCENARIO_BY_ID.get("battle-pelennor")!;
    const pelennorCardData = buildUnitCardDataFromSpawn(
      pelennorScenario.startingCompanies[0]!,
    );
    expectCleanMarkup(
      createElement(BattleUnitCard, {
        data: pelennorCardData,
        variant: "card",
      }),
      "Gondor Guard I",
      "battle-trait-chip",
      "Spear Brace",
    );
    expectCleanMarkup(
      createElement(BattleUnitCard, {
        data: pelennorCardData,
        variant: "tooltip",
      }),
      "HP 220/220",
      "Spear Brace",
    );
    expectCleanMarkup(
      createElement(BattleUnitCard, {
        data: {
          ...pelennorCardData,
          inspired: true,
          dreaded: true,
          blinded: true,
        },
        variant: "tooltip",
      }),
      "Inspired",
      "Dreaded",
      "Blinded",
    );

    const freeState = startBattle(createBattleState(pelennorScenario, "free"));
    const freeHud = extractBattleHud(freeState, pelennorScenario);
    const shadowState = startBattle(
      createBattleState(pelennorScenario, "shadow"),
    );
    const shadowHud = extractBattleHud(shadowState, pelennorScenario);
    const freeCompanySnap = extractCompanySnapshot(
      freeState,
      "gondor-guard-1",
    )!;
    const shadowCompanySnap = extractCompanySnapshot(
      shadowState,
      "morgul-orcs-1",
    )!;
    expect(
      buildUnitCardDataFromHud(freeCompanySnap, "free").stance,
    ).toBeDefined();
    expect(
      buildUnitCardDataFromHud(shadowCompanySnap, "free").stance,
    ).toBeUndefined();
    expect(
      buildUnitCardDataFromHud(shadowCompanySnap, "shadow").stance,
    ).toBeDefined();
    expect(
      buildUnitCardDataFromHud(freeCompanySnap, "shadow").stance,
    ).toBeUndefined();

    const hudBaseProps = {
      hud: freeHud,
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
    expect(
      expectCleanMarkup(
        createElement(BattlePalantirHud, { ...hudBaseProps, collapsed: true }),
        "Companies: 1/3",
      ),
    ).not.toContain("is-edge-top");
    expectCleanMarkup(
      createElement(BattlePalantirHud, {
        ...hudBaseProps,
        collapsed: false,
        defaultHoverTarget: { kind: "stance", stance: "defensive" },
      }),
      "Hold Ground Stance",
      "Dmg Taken: -28%",
      "battle-roster-strip is-cols-1",
      "Gondor Guard I",
      "ability-title",
      "is-edge-top",
      'aria-orientation="horizontal"',
    );
    const phase2Free = startBattle(createBattleState(pelennorScenario, "free"));
    for (let i = 0; i < 400 && !phase2Free.phase2Triggered; i++)
      stepBattleState(phase2Free, 0.05, pelennorScenario);
    expectCleanMarkup(
      createElement(BattlePalantirHud, {
        ...hudBaseProps,
        hud: extractBattleHud(phase2Free, pelennorScenario),
        collapsed: false,
      }),
      "battle-roster-strip is-cols-2",
      "Riders of Éomer",
      "roster-medallion-meta",
    );
    expectCleanMarkup(
      createElement(BattlePalantirHud, {
        ...hudBaseProps,
        collapsed: false,
        defaultHoverTarget: { kind: "power", id: "heal-ring" },
      }),
      "Targeted Ability",
      "Spectral",
      "Tap-Move",
    );
    const laScenario = BATTLE_SCENARIO_BY_ID.get("battle-last-alliance")!;
    const laHud = extractBattleHud(
      startBattle(createBattleState(laScenario, "free")),
      laScenario,
    );
    expectCleanMarkup(
      createElement(BattlePalantirHud, {
        ...hudBaseProps,
        hud: laHud,
        collapsed: false,
        defaultHoverTarget: { kind: "hero", id: laHud.activeHeroSkill!.id },
      }),
      "Hero Active Skill",
      laHud.activeHeroSkill!.label,
    );
    expectCleanMarkup(
      createElement(BattlePalantirHud, {
        ...hudBaseProps,
        hud: laHud,
        collapsed: false,
        defaultHoverTarget: { kind: "power", id: "heal-ring" },
      }),
      "Heal +42% HP",
    );
    expectCleanMarkup(
      createElement(BattlePalantirHud, {
        ...hudBaseProps,
        hud: shadowHud,
        collapsed: false,
      }),
      "is-shadow-command",
      "Shadow Host",
      "Grond&#x27;s Advance",
    );
    const underAttackHud = {
      ...freeHud,
      playerCompanies: freeHud.playerCompanies.map((c, idx) =>
        idx === 0 ? { ...c, alive: true, underAttack: true } : c,
      ),
    };
    expectCleanMarkup(
      createElement(BattlePalantirHud, {
        ...hudBaseProps,
        hud: underAttackHud,
        collapsed: false,
      }),
      "is-under-attack",
    );
    const fallenUnderAttackHud = {
      ...freeHud,
      playerCompanies: freeHud.playerCompanies.map((c, idx) =>
        idx === 0 ? { ...c, alive: false, underAttack: true } : c,
      ),
    };
    expect(
      expectCleanMarkup(
        createElement(BattlePalantirHud, {
          ...hudBaseProps,
          hud: fallenUnderAttackHud,
          collapsed: false,
        }),
        "Gondor Guard I",
      ),
    ).not.toContain("is-under-attack");

    const mapBaseProps = {
      svgRef: { current: null },
      camera: { x: 0, y: 0, scale: 1 },
      selection: null,
      lens: "parchment" as const,
      showBattles: false,
      showTopography: false,
      ambientFx: false,
      timelineSnapshot: null,
      focusParty: "all" as const,
      questOverlay: null,
      battleTacticOverlay: null,
      showPalantiri: false,
      activePalantirId: null,
      beaconLitCount: 0,
      activeEggs: {},
      shouldIgnoreClick: () => false,
      onSelect: noop,
      onSelectTimelineParty: noop,
      onTriggerBeacons: noop,
      onTriggerEgg: noop,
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
    };

    const allEggs = Object.fromEntries(
      (Object.keys(EASTER_EGG_SPECS) as EasterEggId[]).map((id) => [id, true]),
    ) as Partial<Record<EasterEggId, boolean>>;
    const allSolved = new Set<RiddlePuzzleId>([
      "doors-of-durin",
      "riddles-in-the-dark",
      "erebor-keyhole",
      "dimholt-door",
      "cirith-ungol-watchers",
    ]);
    const fullMapHtml = expectCleanMarkup(
      createElement(MiddleEarthMap, {
        ...mapBaseProps,
        lens: "parchment",
        showBattles: true,
        showTopography: true,
        ambientFx: true,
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
        activeEggs: allEggs,
        solvedRiddles: allSolved,
        showSeatOfSeeing: true,
        oathbreakersStage: 4,
        showHorns: true,
        showDelvings: true,
        showEagles: true,
        dividersActive: true,
        dividerWaypoints: [
          { x: 432, y: 344 },
          { x: 725, y: 332 },
        ],
        mapTremor: true,
        searchReactionPulse: { x: 774, y: 424, color: "#ff482b" },
      }),
      "Minas Tirith",
      "Argonath",
      "argonath-map-glyph",
      "sunken-numenor-outline",
      "battle-tactics-layer",
      "palantir-network-layer",
      "map-wonders-layer",
      "seat-of-seeing-layer",
      "oathbreakers-layer",
      "great-horns-layer",
      "dwarven-delvings-layer",
      "eagle-relay-layer",
      "brass-dividers-layer",
      "PO-TA-TOES!",
      "Hoom, hom!",
      "Dawn!",
      "prancing-pony",
      "beorn-tracks",
      "mirkwood-feast",
      "blue-wizards",
      "harad-oliphaunts",
      "tol-morwen",
      "shadowfax-rohan",
      "cartouche-wax-seal",
      "Ithryn Luin",
      "Oliphaunt!",
      "Elendilmir",
      "Mearas!",
      "is-sunken-realm",
    );
    expectCleanMarkup(
      createElement(MiddleEarthMap, {
        ...mapBaseProps,
        activeEggs: allEggs,
        selection: { kind: "location", id: "sunken-numenor" },
      }),
      "is-sunken-realm",
      "numenor-landmarks-layer",
      "numenor-landmark-pin is-romenna",
      "numenor-wave",
      "Meneltarma",
      "Armenelos",
      "Rómenna",
      "Andúnië",
      "Eldalondë",
    );
    expectCleanMarkup(
      createElement(MiddleEarthMap, {
        ...mapBaseProps,
        selection: { kind: "location", id: "romenna" },
      }),
      "numenor-landmarks-layer",
      "numenor-landmark-pin is-romenna is-selected",
      "numenor-landmark-label is-selected",
    );
    const lastPinEnd = Math.max(
      fullMapHtml.lastIndexOf('data-map-pin="location"'),
      fullMapHtml.lastIndexOf('data-map-pin="battle"'),
    );
    for (const overlayClass of [
      "palantir-network-layer",
      "map-wonders-layer",
      "great-horns-layer",
      "dwarven-delvings-layer",
      "oathbreakers-layer",
      "eagle-relay-layer",
    ]) {
      expect(fullMapHtml.indexOf(overlayClass)).toBeGreaterThan(lastPinEnd);
    }
    expect(fullMapHtml).toContain(
      'class="great-horns-layer" pointer-events="none"',
    );
    expect(fullMapHtml).toContain(
      'class="easter-eggs-layer" pointer-events="none"',
    );
    expect(fullMapHtml).toContain(
      'class="scale-bar-trigger" pointer-events="none"',
    );
    expect(fullMapHtml).toContain(
      'class="title-cartouche-trigger is-sealed" pointer-events="none"',
    );
    expect(fullMapHtml).toMatch(
      /class="compass-rose\s+is-spinning" pointer-events="none"/,
    );
    const hornsInteractiveHtml = expectCleanMarkup(
      createElement(MiddleEarthMap, { ...mapBaseProps, showHorns: true }),
      'class="great-horns-layer"',
    );
    expect(hornsInteractiveHtml).not.toContain(
      'class="great-horns-layer" pointer-events="none"',
    );
    expect(hornsInteractiveHtml).not.toContain(
      'class="easter-eggs-layer" pointer-events="none"',
    );
    for (const [lens, snippet] of [
      ["moon", "moon-letters-layer"],
      ["ring", "wraith-world-layer"],
      ["phial", "phial-world-layer"],
      ["wards", "rings-wards-layer"],
    ] as const) {
      const lensHtml = expectCleanMarkup(
        createElement(MiddleEarthMap, { ...mapBaseProps, lens }),
        snippet,
      );
      if (lens === "wards") {
        expect(lensHtml.indexOf("rings-wards-layer")).toBeGreaterThan(
          lensHtml.lastIndexOf('data-map-pin="location"'),
        );
      }
    }

    const westernesseMapHtml = expectCleanMarkup(
      createElement(MiddleEarthMap, {
        ...mapBaseProps,
        timelineSnapshot: evaluateTimelineSnapshot(36, "westernesse"),
      }),
      "WESTERNESSE PROLOGUE · SA 600–3320",
      "numenor-landmarks-layer",
      'data-marker-kind="men"',
    );
    expect(
      Array.from(
        westernesseMapHtml.matchAll(
          /data-marker-kind="[^"]+" transform="translate\(([^)]+)\)/g,
        ),
      ).length,
    ).toBe(5);

    for (const [eraId, day, cartouche, expectedKinds] of [
      [
        "last-alliance",
        70,
        "SECOND AGE PROLOGUE · SA 3430–3441",
        ["elves", "men", "dwarves", "shadow"],
      ],
      [
        "kings-peace",
        64,
        "FOURTH AGE TRANSITION · TA 3019–FA 120",
        ["elves", "men", "dwarves", "hobbits", "wizard"],
      ],
    ] as const) {
      const html = expectCleanMarkup(
        createElement(MiddleEarthMap, {
          ...mapBaseProps,
          timelineSnapshot: evaluateTimelineSnapshot(day, eraId),
        }),
        cartouche,
        ...expectedKinds.map((k) => `data-marker-kind="${k}"`),
      );
      const tokenPositions = Array.from(
        html.matchAll(
          /data-marker-kind="[^"]+" transform="translate\(([^)]+)\)/g,
        ),
      ).map((m) => m[1]);
      expect(tokenPositions.length).toBe(6);
      expect(new Set(tokenPositions).size).toBe(6);
    }

    for (const preset of ATMOSPHERE_PRESETS) {
      const html = expectCleanMarkup(
        createElement(MiddleEarthMap, {
          ...mapBaseProps,
          atmosphere: preset.id,
        }),
      );
      if (preset.id === "clear")
        expect(html).not.toContain("map-atmosphere-layer");
      else expect(html).toContain(`map-atmosphere-layer is-${preset.id}`);
    }
    for (const mote of ATMOSPHERE_MOTES) expectInBounds(mote);
    for (const drift of AMBIENT_DRIFT_LAYERS) expectInBounds(drift);
    for (const mote of AMBIENT_REGIONAL_MOTES) expectInBounds(mote);
    for (const glint of AMBIENT_SEA_GLINTS) expectInBounds(glint);
    for (const bird of AMBIENT_SEABIRDS)
      expectInBounds({ x: bird.cx, y: bird.cy });
    for (const wind of AMBIENT_WIND_STREAKS) expectInBounds(wind);
    expect(CARTOUCHE_COLOPHONS.length).toBeGreaterThan(0);
    for (const lake of INLAND_LAKES)
      expect(lake.ripplePath.length).toBeGreaterThan(0);

    const { ambientFx: _omitAmbient, ...mapDefaultAmbientProps } = mapBaseProps;
    const defaultLivingHtml = expectCleanMarkup(
      createElement(MiddleEarthMap, mapDefaultAmbientProps),
      "has-ambient-fx",
      "map-ambient-canvas",
      "coast-ripple",
      "campfire-flame",
      "map-camera-layer",
      "map-paper-grain",
    );
    expect(defaultLivingHtml).not.toContain("map-atmosphere-layer");
    expect(defaultLivingHtml.indexOf("map-ambient-canvas")).toBeGreaterThan(
      defaultLivingHtml.indexOf("</svg>"),
    );
    expect(defaultLivingHtml.indexOf("map-paper-grain")).toBeGreaterThan(
      defaultLivingHtml.indexOf("map-ambient-canvas"),
    );
    const disabledAmbientHtml = expectCleanMarkup(
      createElement(MiddleEarthMap, { ...mapBaseProps, ambientFx: false }),
      "map-ambient-canvas",
      "coast-ripple",
    );
    expect(disabledAmbientHtml).not.toContain("has-ambient-fx");
  });

  test("map ambient canvas loop detection and 2D renderer handle all lenses and states", () => {
    const emptyScene = {
      ambientFx: false,
      lens: "parchment" as const,
      showTopography: true,
      pinScale: 1,
      volcanoActive: false,
      activeEggs: {},
      solvedRiddles: new Set<"doors-of-durin">(),
      effectiveLitBeacons: 0,
      pulses: [],
      eyeCorona: null,
    };
    expect(hasActiveAmbientLoop(emptyScene)).toBe(false);
    expect(hasActiveAmbientLoop({ ...emptyScene, ambientFx: true })).toBe(true);
    expect(hasActiveAmbientLoop({ ...emptyScene, lens: "moon" })).toBe(true);
    expect(
      hasActiveAmbientLoop({
        ...emptyScene,
        pulses: [{ x: 800, y: 500, r: 15, color: "#ffd86e" }],
      }),
    ).toBe(true);
    expect(
      hasActiveAmbientLoop({
        ...emptyScene,
        eyeCorona: { x: 1240, y: 700, scale: 1.1 },
      }),
    ).toBe(true);

    const {
      ctx: mockCtx,
      ops,
      strokes: strokeColors,
    } = createMockCanvasContext();
    const countOp = (name: string) => ops.filter((op) => op === name).length;
    const countDraws = () =>
      ops.filter((op) => op === "fill" || op === "stroke").length;

    const cam = { x: -400, y: -250, scale: 2.5 };
    renderMapAmbientFrame(mockCtx, 1440, 900, 2, cam, emptyScene, 4.2);
    expect(countOp("clearRect")).toBe(1);
    expect(countDraws()).toBe(0);

    renderMapAmbientFrame(
      mockCtx,
      1440,
      900,
      2,
      cam,
      {
        ...emptyScene,
        ambientFx: true,
        lens: "moon",
        effectiveLitBeacons: 4,
        pulses: [
          {
            x: 842,
            y: 446,
            r: 17,
            color: "#b5831d",
            fill: "#2e0604",
            dash: [4, 3],
          },
        ],
        eyeCorona: { x: 1240, y: 700, scale: 1 },
      },
      12.34,
    );
    expect(countOp("clearRect")).toBe(2);
    expect(countDraws()).toBeGreaterThan(10);

    const beforeReduced = countDraws();
    renderMapAmbientFrame(
      mockCtx,
      1440,
      900,
      2,
      cam,
      {
        ...emptyScene,
        ambientFx: true,
        lens: "ring",
        eyeCorona: { x: 1240, y: 700, scale: 1 },
      },
      8.5,
      true,
    );
    expect(countDraws()).toBeGreaterThan(beforeReduced);

    strokeColors.length = 0;
    renderMapAmbientFrame(
      mockCtx,
      1440,
      900,
      2,
      {
        x: 720 - SECRET_PUZZLE_COORDS.cirithUngolWatchers.x * 2,
        y: 450 - SECRET_PUZZLE_COORDS.cirithUngolWatchers.y * 2,
        scale: 2,
      },
      {
        ...emptyScene,
        ambientFx: true,
        solvedRiddles: new Set<RiddlePuzzleId>([
          "doors-of-durin",
          "riddles-in-the-dark",
          "erebor-keyhole",
          "dimholt-door",
        ]),
      },
      3.1,
    );
    expect(strokeColors).toContain("#e3725b");

    const countDrawsAtMirkwood = (
      activeEggs: Partial<Record<EasterEggId, boolean>>,
    ) => {
      ops.length = 0;
      renderMapAmbientFrame(
        mockCtx,
        200,
        200,
        1,
        {
          x: 100 - EASTER_EGG_COORDS.mirkwoodFeast.x,
          y: 100 - EASTER_EGG_COORDS.mirkwoodFeast.y,
          scale: 1,
        },
        { ...emptyScene, ambientFx: true, activeEggs },
        1.5,
      );
      return countDraws();
    };
    expect(countDrawsAtMirkwood({})).toBeGreaterThan(
      countDrawsAtMirkwood({ mirkwoodFeast: true }),
    );

    // Exercise full-map ambient wildlife, wind streaks, forge sparks, fireflies, and spider-eye blinks
    const beforeWide = countDraws();
    renderMapAmbientFrame(
      mockCtx,
      1600,
      1100,
      1,
      { x: 0, y: 0, scale: 1 },
      { ...emptyScene, ambientFx: true, lens: "parchment" },
      9.4,
    );
    expect(countDraws()).toBeGreaterThan(beforeWide + 20);
  });

  test("stylesheet keeps zero idle SVG animations inside map-camera-layer", async () => {
    const cssParts = await Promise.all(
      [
        "tokens.css",
        "shell-topbar.css",
        "map-stage.css",
        "drawers.css",
        "shell-dock.css",
        "map-fx.css",
        "timeline-quest.css",
        "modals.css",
        "battle.css",
        "storybook-journal.css",
        "responsive.css",
      ].map((name) => Bun.file(`src/client/styles/${name}`).text()),
    );
    const css = cssParts.join("\n");
    for (const forbidden of [
      ".map-stage.has-ambient-fx",
      ".map-camera-layer *",
    ]) {
      expect(css).not.toContain(forbidden);
    }
    expect(css).toContain(".map-ambient-canvas");
    expect(css).toContain(".palantir-orb-svg .eye-corona-pulse");
    expect(css).toContain(
      '.map-svg[data-interacting="true"] .tactic-arrow-flow',
    );
  });

  test("registerModalEscape uses LIFO stacking and a single capture listener", () => {
    const listeners = new Set<(e: KeyboardEvent) => void>();
    let added = 0;
    let removed = 0;
    withMockWindow(
      {
        addEventListener: (
          type: string,
          fn: (e: KeyboardEvent) => void,
          capture?: boolean,
        ) => {
          if (type === "keydown" && capture) {
            added += 1;
            listeners.add(fn);
          }
        },
        removeEventListener: (
          type: string,
          fn: (e: KeyboardEvent) => void,
          capture?: boolean,
        ) => {
          if (type === "keydown" && capture) {
            removed += 1;
            listeners.delete(fn);
          }
        },
      },
      () => {
        const calls: string[] = [];
        let prevented = 0;
        let stopped = 0;
        const fireEscape = () => {
          for (const fn of listeners) {
            fn({
              key: "Escape",
              preventDefault: () => {
                prevented += 1;
              },
              stopPropagation: () => {
                stopped += 1;
              },
            } as unknown as KeyboardEvent);
          }
        };

        const unregisterOuter = registerModalEscape(() => calls.push("outer"));
        const unregisterMid = registerModalEscape(() => calls.push("mid"));
        const unregisterInner = registerModalEscape(() => calls.push("inner"));
        expect(added).toBe(1);
        expect(listeners.size).toBe(1);

        for (const fn of listeners) {
          fn({
            key: "Enter",
            preventDefault: () => {
              prevented += 1;
            },
            stopPropagation: () => {
              stopped += 1;
            },
          } as unknown as KeyboardEvent);
        }
        expect(calls).toEqual([]);
        expect(prevented).toBe(0);

        fireEscape();
        expect(calls).toEqual(["inner"]);
        expect(prevented).toBe(1);
        expect(stopped).toBe(1);

        unregisterMid();
        unregisterMid();
        unregisterInner();
        fireEscape();
        expect(calls).toEqual(["inner", "outer"]);

        unregisterOuter();
        unregisterOuter();
        expect(removed).toBe(1);
        expect(listeners.size).toBe(0);
      },
    );
  });

  test("codex search, svgTrigger, and roving menu key handling obey edge invariants", () => {
    expect(normalizeSearchText("Khazad-dûm · Théoden")).toBe(
      "khazad-dum · theoden",
    );
    const blankSearch = searchCodexEntries("   ");
    expect(blankSearch.totalCount).toBeGreaterThan(100);
    expect(blankSearch.usedFuzzyFallback).toBe(false);
    expect(
      searchCodexEntries(`aragorn${" ".repeat(120)}zzzzzz`).characters
        .entries[0]?.item.id,
    ).toBe("aragorn");
    expect(isWithinOneEdit("aragon", "aragorn")).toBe(true);
    expect(isWithinOneEdit("frodu", "frodo")).toBe(true);
    expect(isWithinOneEdit("frood", "frodo")).toBe(true);
    expect(isWithinOneEdit("rfodx", "frodo")).toBe(false);
    expect(isWithinOneEdit("aragon", "mordor")).toBe(false);
    expect(searchCodexEntries("zzzz").usedFuzzyFallback).toBe(false);
    expect(searchCodexEntries("frodo zzzz").usedFuzzyFallback).toBe(false);

    const aragornSearch = searchCodexEntries("aragorn");
    expect(aragornSearch.usedFuzzyFallback).toBe(false);
    expect(aragornSearch.characters.entries[0]?.item.id).toBe("aragorn");
    expect(
      aragornSearch.timelines.entries.some(
        (e) => e.item.id === "three-hunters",
      ),
    ).toBe(true);
    expect(aragornSearch.locations.entries.length).toBeGreaterThan(0);
    expect(searchCodexEntries("bilbo").timelines.entries[0]?.item.id).toBe(
      "bilbo-thorin",
    );
    expect(searchCodexEntries("theoden").characters.entries[0]?.item.id).toBe(
      "theoden",
    );
    const balrogSearch = searchCodexEntries("balrog");
    expect(balrogSearch.characters.entries[0]?.item.id).toBe("durins-bane");
    expect(
      balrogSearch.battles.entries.some(
        (e) => e.item.id === "battle-khazad-dum",
      ),
    ).toBe(true);

    const typoSearch = searchCodexEntries("aragon");
    expect(typoSearch.usedFuzzyFallback).toBe(true);
    expect(
      typoSearch.characters.entries.some((e) => e.item.id === "aragorn"),
    ).toBe(true);

    for (const [query, expectedId] of [
      ["gil-galad", "gil-galad"],
      ["smeagol", "gollum"],
    ] as const) {
      expect(searchCodexEntries(query).characters.entries[0]?.item.id).toBe(
        expectedId,
      );
    }
    expect(searchCodexEntries("numenor").ages.entries[0]?.item.id).toBe(
      "numenor",
    );
    expect(searchCodexEntries("meneltarma").locations.entries[0]?.item.id).toBe(
      "meneltarma",
    );
    expect(searchCodexEntries("romenna").locations.entries[0]?.item.id).toBe(
      "romenna",
    );
    expect(parseHashSelection("#location/armenelos")).toEqual({
      kind: "location",
      id: "armenelos",
    });
    expect(searchCodexEntries("elros").lineage.entries[0]?.item.id).toBe(
      "elros-elrond",
    );
    expect(
      searchCodexEntries("ring of barahir").heirlooms.entries[0]?.item.id,
    ).toBe("ring-of-barahir");
    expect(searchCodexEntries("gondolin").ages.entries[0]?.item.id).toBe(
      "elder-days",
    );
    expect(searchCodexEntries("gwathlo").battles.entries[0]?.item.id).toBe(
      "battle-gwathlo",
    );
    const shadowFrodo = searchCodexEntries("frodo", "shadow");
    expect(
      shadowFrodo.characters.entries.every((e) => e.item.faction === "shadow"),
    ).toBe(true);
    expect(
      shadowFrodo.characters.entries.some((e) => e.item.id === "frodo"),
    ).toBe(false);
    expect(
      searchCodexEntries("frodo", "shire").characters.entries[0]?.item.id,
    ).toBe("frodo");
    expect(
      searchCodexEntries("hobbiton smials").locations.entries[0]?.item.id,
    ).toBe("hobbiton");

    // createSvgTriggerProps
    let ignore = true;
    let fires = 0;
    let stops = 0;
    let prevents = 0;
    const enabledProps = createSvgTriggerProps(() => ignore)("Open", () => {
      fires += 1;
    });
    expect(enabledProps.role).toBe("button");
    expect(enabledProps.tabIndex).toBe(0);
    enabledProps.onClick?.({
      stopPropagation: () => {
        stops += 1;
      },
    } as never);
    expect(stops).toBe(1);
    expect(fires).toBe(0);
    ignore = false;
    enabledProps.onClick?.({
      stopPropagation: () => {
        stops += 1;
      },
    } as never);
    enabledProps.onKeyDown?.({
      key: "Enter",
      preventDefault: () => {
        prevents += 1;
      },
      stopPropagation: () => {
        stops += 1;
      },
    } as never);
    enabledProps.onKeyDown?.({
      key: " ",
      preventDefault: () => {
        prevents += 1;
      },
      stopPropagation: () => {
        stops += 1;
      },
    } as never);
    expect(fires).toBe(3);
    expect(prevents).toBe(2);
    expect(stops).toBe(4);
    expect(
      createSvgTriggerProps(() => false, true)("Suppressed", () => {}),
    ).toEqual({});

    // handleRovingMenuKeyDown
    const prevDoc = (globalThis as { document?: unknown }).document;
    try {
      const focused: string[] = [];
      const mockItems = ["a", "b", "c"].map((id) => ({
        focus: () => {
          focused.push(id);
          (globalThis as { document: unknown }).document = {
            activeElement: mockItems[["a", "b", "c"].indexOf(id)],
          };
        },
      }));
      const menuEl = {
        querySelectorAll: () => mockItems,
      } as unknown as HTMLElement;
      (globalThis as { document: unknown }).document = { activeElement: null };
      const fire = (key: string) =>
        handleRovingMenuKeyDown(
          { key, preventDefault: () => {} } as never,
          menuEl,
        );
      fire("ArrowDown");
      fire("ArrowUp");
      fire("End");
      fire("ArrowDown");
      fire("Home");
      expect(focused).toEqual(["a", "c", "c", "a", "a"]);
      expect(() =>
        handleRovingMenuKeyDown(
          { key: "ArrowDown", preventDefault: () => {} } as never,
          { querySelectorAll: () => [] } as unknown as HTMLElement,
        ),
      ).not.toThrow();
    } finally {
      if (prevDoc === undefined)
        delete (globalThis as { document?: unknown }).document;
      else (globalThis as { document: unknown }).document = prevDoc;
    }
  });
});

describe("Riddles, quests, timeline, tactics & palantíri", () => {
  test("Doors of Durin and Riddles in the Dark validate canonical answers", () => {
    expect(checkPasswordRiddle("doors-of-durin", "mellon").solved).toBe(true);
    expect(checkPasswordRiddle("doors-of-durin", "  MELLON! ").solved).toBe(
      true,
    );
    expect(
      checkPasswordRiddle("doors-of-durin", "Pedo mellon a minno").solved,
    ).toBe(true);
    expect(checkPasswordRiddle("doors-of-durin", "friend").reply).toContain(
      "Sindarin",
    );
    expect(checkPasswordRiddle("doors-of-durin", "").solved).toBe(false);

    const expected = ["Mountain", "wind", "Darkness", "Fish", "time"];
    expect(GOLLUM_RIDDLES.length).toBe(expected.length);
    expected.forEach((ans, idx) => {
      expect(checkGollumRiddleAnswer(idx, ans).correct).toBe(true);
      expect(checkGollumRiddleAnswer(idx, "gondor").correct).toBe(false);
    });
    expect(checkGollumRiddleAnswer(-1, "time")).toEqual({
      correct: false,
      reaction: "",
    });
    expect(checkGollumRiddleAnswer(99, "time")).toEqual({
      correct: false,
      reaction: "",
    });
  });

  test("Choose Your Path quest graph reaches all 36 endings across all 6 campaigns", () => {
    expect(QUEST_CAMPAIGN_LIST.length).toBe(6);
    expect(ALL_QUEST_ENDINGS.length).toBe(36);
    const seenNodeIds = new Set<string>();
    const seenEndingIds = new Set<string>();
    const usedQuestPlates = new Set<string>();

    expect(getChronicleIllustration("quest", "toString")).toBeUndefined();

    for (const campaign of QUEST_CAMPAIGN_LIST) {
      const nodeById = new Map(campaign.nodes.map((n) => [n.id, n]));
      const endings = campaign.nodes
        .filter((n) => Boolean(n.ending))
        .map((n) => n.ending!);
      expect(endings.length).toBe(6);
      expect(nodeById.has(campaign.startNodeId)).toBe(true);

      for (const node of campaign.nodes) {
        expect(seenNodeIds.has(node.id)).toBe(false);
        seenNodeIds.add(node.id);
        if (node.ending) {
          expect(seenEndingIds.has(node.ending.id)).toBe(false);
          seenEndingIds.add(node.ending.id);
        }
        expectInBounds(node.coords);
        if (node.locationId)
          expect(LOCATION_BY_ID.has(node.locationId)).toBe(true);
        if (node.illustrationKind && node.illustrationId) {
          expect(
            getChronicleIllustration(
              node.illustrationKind,
              node.illustrationId,
            ),
          ).toBeDefined();
          if (node.illustrationKind === "quest")
            usedQuestPlates.add(node.illustrationId);
        }
        for (const c of node.choices) {
          expectInBounds(c.targetCoords);
          if (c.setFlags) {
            for (const f of c.setFlags)
              expect(Object.hasOwn(QUEST_FLAG_LABELS, f)).toBe(true);
          }
          if (c.requiresFlag)
            expect(Object.hasOwn(QUEST_FLAG_LABELS, c.requiresFlag)).toBe(true);
          if (c.forbidFlag)
            expect(Object.hasOwn(QUEST_FLAG_LABELS, c.forbidFlag)).toBe(true);
          if (c.nextNodeId) expect(nodeById.has(c.nextNodeId)).toBe(true);
          if (c.outcome) {
            if (c.outcome.requiresFlag) {
              expect(
                Object.hasOwn(QUEST_FLAG_LABELS, c.outcome.requiresFlag),
              ).toBe(true);
            }
            expect(nodeById.has(c.outcome.successNodeId)).toBe(true);
            expect(nodeById.has(c.outcome.fallbackNodeId)).toBe(true);
          }
        }
      }

      const reached = new Set<string>();
      const visited = new Set<string>();
      const outcomeHits = new Map<string, { pass: number; fail: number }>();
      for (const node of campaign.nodes) {
        for (const c of node.choices) {
          if (c.outcome) outcomeHits.set(c.id, { pass: 0, fail: 0 });
        }
      }
      const queue = [
        {
          nodeId: campaign.startNodeId,
          stats: campaign.initialStats,
          flags: new Set<QuestFlag>(),
        },
      ];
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
          const res = resolveQuestChoice(
            c,
            s.stats,
            s.flags,
            campaign.startNodeId,
          );
          if (c.outcome) {
            const hit = outcomeHits.get(c.id)!;
            if (res.nextNodeId === c.outcome.successNodeId) hit.pass++;
            else hit.fail++;
          }
          queue.push({
            nodeId: res.nextNodeId,
            stats: res.nextStats,
            flags: res.nextFlags,
          });
        }
      }
      for (const e of endings) expect(reached.has(e.id)).toBe(true);
      for (const [, hit] of outcomeHits) {
        expect(hit.pass).toBeGreaterThan(0);
        expect(hit.fail).toBeGreaterThan(0);
      }
    }
    expect(usedQuestPlates.size).toBe(QUEST_CAMPAIGN_LIST.length);
  });

  test("Era Timelines, Battle Tactics, and Palantíri network invariants hold", () => {
    const warEra = getTimelineEra("war-of-the-ring");
    expect(warEra.formatDate(0)).toBe("Sep 23, T.A. 3018");
    expect(warEra.formatDate(92)).toBe("Dec 25, T.A. 3018");
    expect(warEra.formatDate(172)).toBe("Mar 15, T.A. 3019");
    expect(warEra.formatDate(warEra.maxDay)).toBe("Mar 26, T.A. 3019");

    for (const p of evaluateTimelineSnapshot(92).parties) {
      expect(p.point.x).toBeCloseTo(725, 1);
      expect(p.point.y).toBeCloseTo(332, 1);
    }
    expect(evaluateTimelineFocusBounds(92).center.x).toBeCloseTo(725, 1);
    expect(evaluateTimelineFocusBounds(172).center.x).toBeGreaterThan(1000);
    expect(
      evaluateTimelineSnapshot(112).battleFlares.some(
        (f) => f.battleId === "battle-khazad-dum",
      ),
    ).toBe(true);
    expect(
      evaluateTimelineSnapshot(172).battleFlares.some(
        (f) => f.battleId === "battle-pelennor",
      ),
    ).toBe(true);
    expect(evaluateTimelineSnapshot(182.9).dawnRadiance).toBeGreaterThan(0.8);
    expect(evaluateTimelineSnapshot(warEra.maxDay).headline).toContain(
      "King Elessar",
    );
    expect(getTimelinePlaybackRate(50, 1)).toBeGreaterThan(
      getTimelinePlaybackRate(172, 1),
    );
    expect(getTimelinePlaybackRate(172, 2)).toBeCloseTo(
      getTimelinePlaybackRate(172, 1) * 2,
      5,
    );
    expect(getTimelinePlaybackRate(172, 0.5)).toBeCloseTo(
      getTimelinePlaybackRate(172, 1) * 0.5,
      5,
    );
    expect(getTimelinePlaybackRate(172, 1)).toBeGreaterThan(
      getTimelinePlaybackRate(182, 1),
    );

    let total1xSec = 0;
    for (let d = 0; d < warEra.maxDay; d += 0.25)
      total1xSec += 0.25 / getTimelinePlaybackRate(d, 1);
    expect(total1xSec).toBeGreaterThan(135);
    expect(total1xSec).toBeLessThan(180);

    expect(TIMELINE_ERAS.map((e) => e.id)).toEqual([
      "westernesse",
      "last-alliance",
      "war-of-the-ring",
      "kings-peace",
      "bilbo-thorin",
      "frodo-sam",
      "three-hunters",
      "gandalf",
      "merry-pippin",
    ]);
    const westernEra = getTimelineEra("westernesse");
    expect(westernEra.formatDate(0)).toBe("S.A. 600 – 883");
    expect(
      evaluateTimelineSnapshot(36, "westernesse").battleFlares.some(
        (f) => f.battleId === "battle-gwathlo",
      ),
    ).toBe(true);
    for (const era of TIMELINE_ERAS) {
      expect(era.tracks.length).toBeGreaterThanOrEqual(
        era.scope === "era" ? 4 : 1,
      );
      expect(era.milestones.length).toBeGreaterThanOrEqual(
        era.scope === "era" ? 7 : 6,
      );
      for (const cid of era.characterIds)
        expect(CHARACTER_BY_ID.has(cid)).toBe(true);
      for (const track of era.tracks) {
        expect(track.keyframes.length).toBeGreaterThanOrEqual(5);
        for (const kf of track.keyframes) {
          expectInBounds(kf.coords);
          if (kf.locationId)
            expect(LOCATION_BY_ID.has(kf.locationId)).toBe(true);
        }
      }
      for (const m of era.milestones) {
        if (m.battleId) expect(BATTLE_BY_ID.has(m.battleId)).toBe(true);
        if (m.locationId) expect(LOCATION_BY_ID.has(m.locationId)).toBe(true);
      }
      for (const sampleDay of [0, era.maxDay * 0.5, era.maxDay]) {
        const snap = evaluateTimelineSnapshot(sampleDay, era.id);
        expect(snap.parties.length).toBe(era.tracks.length);
        const focus = evaluateTimelineFocusBounds(sampleDay, era.id);
        expectInBounds(focus.center);
        expect(focus.spanWidth).toBeGreaterThanOrEqual(180);
        for (const party of snap.parties) {
          const fastPt = evaluateTimelinePartyPoint(
            party.id,
            sampleDay,
            era.id,
          )!;
          expect(fastPt.x).toBeCloseTo(party.point.x, 5);
          expect(fastPt.y).toBeCloseTo(party.point.y, 5);
        }
      }
    }
    const threeHunters = TIMELINE_ERAS.find((e) => e.id === "three-hunters")!;
    expect(findTimelineDayForLocation("three-hunters", "moria")).toBe(10);
    expect(findTimelineDayForLocation("three-hunters", "erebor")).toBe(0);
    expect(findAdjacentTimelineMilestone(threeHunters, 0, -1)).toBeNull();
    expect(findAdjacentTimelineMilestone(threeHunters, 0, 1)?.locationId).toBe(
      "moria",
    );
    expect(
      findAdjacentTimelineMilestone(threeHunters, 10, -1)?.locationId,
    ).toBe("rivendell");
    expect(
      findAdjacentTimelineMilestone(threeHunters, threeHunters.maxDay, 1),
    ).toBeNull();
    expect(
      evaluateTimelineSnapshot(10, "three-hunters").activeMilestone?.chapter,
    ).toBe("Lothlórien");
    expect(evaluateTimelineSnapshot(5, "bilbo-thorin").dateLabel).toBe(
      "Apr 27, 2941",
    );
    expect(evaluateTimelineSnapshot(5.1, "bilbo-thorin").dateLabel).toBe(
      "Jun 2941",
    );
    const laDagorlad = evaluateTimelineSnapshot(70, "last-alliance");
    expect(laDagorlad.dateLabel).toBe("S.A. 3434");
    expect(
      laDagorlad.battleFlares.some(
        (f) => f.battleId === "battle-last-alliance",
      ),
    ).toBe(true);
    expect(
      evaluateTimelineSnapshot(20, "kings-peace").dawnRadiance,
    ).toBeGreaterThan(0.4);

    expect(BATTLE_TACTICS_BY_ID.size).toBe(BATTLES.length);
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
      for (const lid of s.linkedIds)
        expect(PALANTIR_BY_ID.has(lid) && lid !== s.id).toBe(true);
    }
    expect(getPalantirVision("minas-anor", 0, false).isEyeEncounter).toBe(
      false,
    );
    expect(getPalantirVision("minas-anor", 0, true).isEyeEncounter).toBe(true);
    expect(getPalantirVision("orthanc", 3, false).isEyeEncounter).toBe(true);
  });

  test("Red Book Stamp Journal evaluates 12 seals, ranks, diffs, and sanitizes untrusted storage", () => {
    expect(RED_BOOK_CHAPTERS.length).toBe(4);
    expect(RED_BOOK_STAMPS.length).toBe(12);
    for (const ch of RED_BOOK_CHAPTERS) {
      expect(
        getChronicleIllustration(ch.illustrationKind, ch.illustrationId),
      ).toBeDefined();
    }

    expect(sanitizeJournalProgress([])).toEqual(createEmptyJournalProgress());
    expect(
      sanitizeJournalProgress(JSON.parse('{"__proto__":{"litBeacons":true}}'))
        .litBeacons,
    ).toBe(false);
    const oversized = sanitizeJournalProgress({
      visitedLocations: [
        ...Array.from({ length: 140 }, () => "bad-id"),
        "hobbiton",
      ],
    });
    expect(oversized.visitedLocations).toEqual([]);

    const hugePayload = JSON.stringify({
      visitedLocations: Array.from({ length: 4000 }, () => "hobbiton"),
    });
    withMockWindow(
      {
        localStorage: {
          getItem: (k: string) =>
            k === "lotr-atlas-red-book-v1" ? hugePayload : null,
          setItem: () => {},
          removeItem: () => {},
        },
      },
      () => {
        expect(loadJournalProgress()).toEqual(createEmptyJournalProgress());
      },
    );

    const sanitized = sanitizeJournalProgress({
      visitedLocations: ["hobbiton", "hobbiton", "invalid-place", 42],
      followedRoutes: [
        "route-last-alliance",
        "bilbo-thorin",
        "route-bilbo",
        "evil-route",
      ],
      freeBattleWins: ["battle-pelennor", "not-a-battle"],
      shadowBattleWins: ["battle-helms-deep"],
      gazedPalantiri: ["orthanc", "bad-stone"],
      usedLenses: ["moon", "parchment", "hack"],
      usedAtmospheres: ["clear", "caradhras-snow", "bogus"],
      triggeredEggs: ["ship", "dragon", "numenor", "fake-egg"],
      discoveredCombos: [
        "ring-bombadil",
        "moon-sunken-numenor",
        "moon-stone-trolls",
        "invalid-combo",
      ],
      litBeacons: "yes",
    });
    expect(sanitized).toEqual({
      visitedLocations: ["hobbiton"],
      followedRoutes: ["last-alliance", "bilbo-thorin"],
      freeBattleWins: ["battle-pelennor"],
      shadowBattleWins: ["battle-helms-deep"],
      gazedPalantiri: ["orthanc"],
      usedLenses: ["moon"],
      usedAtmospheres: ["caradhras-snow"],
      triggeredEggs: ["ship", "dragon", "numenor"],
      discoveredCombos: [
        "ring-bombadil",
        "moon-sunken-numenor",
        "moon-stone-trolls",
      ],
      litBeacons: false,
    });
    expect(addUniqueId(sanitized.visitedLocations, "hobbiton")).toBe(
      sanitized.visitedLocations,
    );

    const baseEval = evaluateRedBookStamps(createEmptyJournalProgress(), {
      solvedRiddles: new Set<RiddlePuzzleId>(),
      unlockedEndings: new Set<string>(),
    });
    expect(baseEval.earnedCount).toBe(0);
    expect(baseEval.rank.title).toBe("Shire Chronicler");

    const fullEval = evaluateRedBookStamps(
      {
        visitedLocations: [
          "hobbiton",
          "bree",
          "rivendell",
          "edoras",
          "minas-tirith",
        ],
        followedRoutes: ["last-alliance", "kings-peace"],
        freeBattleWins: ["battle-pelennor", "battle-morannon"],
        shadowBattleWins: ["battle-helms-deep"],
        gazedPalantiri: ["orthanc", "minas-anor", "amon-sul"],
        usedLenses: ["moon"],
        usedAtmospheres: ["dawnless-day"],
        triggeredEggs: ["ship", "volcano", "compass"],
        discoveredCombos: ["ring-bombadil", "eagles-mordor-meme"],
        litBeacons: true,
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
    const partialEval = evaluateRedBookStamps(
      {
        ...createEmptyJournalProgress(),
        freeBattleWins: ["battle-pelennor"],
        shadowBattleWins: ["battle-pelennor"],
        usedLenses: ["moon", "ring"],
        usedAtmospheres: [],
      },
      {
        solvedRiddles: new Set<RiddlePuzzleId>(),
        unlockedEndings: new Set<string>(),
      },
    );
    const warMaster = partialEval.stamps.find(
      (s) => s.spec.id === "war-master",
    )!;
    const skyWatcher = partialEval.stamps.find(
      (s) => s.spec.id === "sky-watcher",
    )!;
    expect(warMaster.current).toBe(1);
    expect(skyWatcher.current).toBe(1);
    expect(skyWatcher.earned).toBe(false);

    const makeRankEval = (
      p: Parameters<typeof evaluateRedBookStamps>[0],
      riddles: RiddlePuzzleId[] = [],
      endings: string[] = [],
    ) =>
      evaluateRedBookStamps(p, {
        solvedRiddles: new Set<RiddlePuzzleId>(riddles),
        unlockedEndings: new Set(endings),
      });
    const baseEmpty = createEmptyJournalProgress();
    const r3 = makeRankEval({
      ...baseEmpty,
      visitedLocations: [
        "hobbiton",
        "bree",
        "rivendell",
        "edoras",
        "minas-tirith",
      ],
      followedRoutes: ["last-alliance", "kings-peace"],
    });
    expect(r3.earnedCount).toBe(3);
    expect(r3.rank.title).toBe("Bree-land Wayfarer");
    const r6 = makeRankEval({
      ...baseEmpty,
      visitedLocations: [
        "hobbiton",
        "bree",
        "rivendell",
        "edoras",
        "minas-tirith",
      ],
      followedRoutes: ["last-alliance", "kings-peace"],
      freeBattleWins: ["battle-pelennor", "battle-morannon"],
      shadowBattleWins: ["battle-helms-deep"],
    });
    expect(r6.earnedCount).toBe(6);
    expect(r6.rank.title).toBe("Dúnedain Lore-Seeker");
    const r9 = makeRankEval({
      ...baseEmpty,
      visitedLocations: [
        "hobbiton",
        "bree",
        "rivendell",
        "edoras",
        "minas-tirith",
      ],
      followedRoutes: ["last-alliance", "kings-peace"],
      litBeacons: true,
      freeBattleWins: ["battle-pelennor", "battle-morannon"],
      shadowBattleWins: ["battle-helms-deep"],
      gazedPalantiri: ["orthanc", "minas-anor", "amon-sul"],
      usedLenses: ["moon"],
      usedAtmospheres: ["dawnless-day"],
    });
    expect(r9.earnedCount).toBe(9);
    expect(r9.rank.title).toBe("Scribe of Imladris");

    withMockLocalStorage(() => {
      saveJournalProgress(sanitized);
      expect(loadJournalProgress()).toEqual(sanitized);
    });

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
    );
  });

  test("One Ring mode Nazgûl pursuit moves all wraiths closer and retargets cleanly", () => {
    const initial = createInitialNazgulPursuit(DEFAULT_RING_TARGET);
    expect(initial.length).toBe(7);

    const afterOneStep = stepNazgulPursuit(
      initial,
      DEFAULT_RING_TARGET,
      0.05,
      0.05,
      1,
    );
    for (let i = 0; i < initial.length; i++) {
      expect(afterOneStep[i]!.distToTarget).toBeLessThan(
        initial[i]!.distToTarget,
      );
    }

    let units = initial;
    for (let step = 1; step <= 280; step++) {
      units = stepNazgulPursuit(
        units,
        DEFAULT_RING_TARGET,
        0.05,
        step * 0.05,
        1,
      );
    }
    const summary = getWraithThreatSummary(units, 1);
    expect(summary.closeCount).toBe(7);
    expect(summary.isClose).toBe(true);
    for (const u of units) {
      expect(u.distToTarget).toBeGreaterThan(10);
      expect(u.distToTarget).toBeLessThan(22);
      expect(u.proximity).toBeGreaterThan(0.9);
    }

    const minasTirith = { x: 1018, y: 748 };
    const retargeted = stepNazgulPursuit(units, minasTirith, 0, 14, 1);
    let chased = retargeted;
    for (let step = 1; step <= 240; step++) {
      chased = stepNazgulPursuit(
        chased,
        minasTirith,
        0.05,
        14 + step * 0.05,
        1,
      );
    }
    for (let i = 0; i < chased.length; i++) {
      expect(chased[i]!.distToTarget).toBeLessThan(retargeted[i]!.distToTarget);
      expect(chased[i]!.distToTarget).toBeLessThan(24);
    }

    const nanStepped = stepNazgulPursuit(
      initial,
      DEFAULT_RING_TARGET,
      0.05,
      Number.NaN,
      Number.NaN,
    );
    expect(
      nanStepped.every((u) => Number.isFinite(u.x) && Number.isFinite(u.y)),
    ).toBe(true);
    const nanSnap = evaluateTimelineSnapshot(Number.NaN);
    expect(Number.isFinite(nanSnap.parties[0]!.point.x)).toBe(true);
    expect(evaluateTimelinePartyPoint("nonexistent" as never, 10)).toBeNull();
    expect(findTimelineDayForLocation("last-alliance", "dol-guldur")).toBe(48);
  });

  test("Stepped sequence controller triggers, restarts cleanly, toggles off, holds, and handles total <= 1", () => {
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
      clearIntervalFn: (id: number) => {
        intervals.delete(id);
      },
      setTimeoutFn: (fn: () => void) => {
        const id = nextTimerId++;
        timeouts.set(id, () => {
          timeouts.delete(id);
          fn();
        });
        return id;
      },
      clearTimeoutFn: (id: number) => {
        timeouts.delete(id);
      },
    };

    const makeController = (total: number) =>
      createSteppedSequenceController(
        () => ({
          setStep: (c) => {
            litCount = c;
          },
          onStart: () => {
            starts += 1;
          },
          onComplete: () => {
            completes += 1;
          },
          onStop: () => {
            stops += 1;
          },
        }),
        { total, stepMs: 360, holdMs: 5200, timers },
      );

    const controller = makeController(7);
    expect(controller.trigger()).toBe(true);
    expect(litCount).toBe(1);
    expect(starts).toBe(1);

    const tick1 = Array.from(intervals.values())[0]!;
    tick1();
    tick1();
    expect(litCount).toBe(3);

    expect(controller.trigger()).toBe(true);
    expect(litCount).toBe(1);
    expect(intervals.size).toBe(1);

    expect(controller.toggle()).toBe(false);
    expect(litCount).toBe(0);
    expect(stops).toBe(1);
    expect(intervals.size).toBe(0);

    expect(controller.toggle()).toBe(true);
    const tick2 = Array.from(intervals.values())[0]!;
    for (let i = 0; i < 6; i++) tick2();
    expect(litCount).toBe(7);
    expect(completes).toBe(1);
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

    const stepsSeen: Array<[number, number]> = [];
    const traced = createSteppedSequenceController(
      () => ({
        setStep: () => {},
        onStep: (s, t) => stepsSeen.push([s, t]),
      }),
      { total: 3, stepMs: 100, holdMs: 500, timers },
    );
    expect(traced.trigger()).toBe(true);
    const tracedTick = Array.from(intervals.values())[0]!;
    tracedTick();
    tracedTick();
    expect(stepsSeen).toEqual([
      [2, 3],
      [3, 3],
    ]);
    traced.dispose();
    expect(intervals.size).toBe(0);
    expect(timeouts.size).toBe(0);

    const singleSteps: number[] = [];
    const single = createSteppedSequenceController(
      () => ({
        setStep: (c) => {
          litCount = c;
        },
        onStep: (s) => singleSteps.push(s),
        onComplete: () => {
          completes += 1;
        },
      }),
      { total: 1, stepMs: 100, holdMs: 500, timers },
    );
    const completesBeforeSingle = completes;
    expect(single.toggle()).toBe(true);
    expect(singleSteps).toEqual([]);
    expect(intervals.size).toBe(0);
    expect(completes - completesBeforeSingle).toBe(1);
    expect(single.toggle()).toBe(false);
    expect(makeController(0).toggle()).toBe(false);
    expect(makeController(Number.NaN).trigger()).toBe(false);
    expect(intervals.size).toBe(0);

    const cancelOnStart: ReturnType<typeof createSteppedSequenceController> =
      createSteppedSequenceController(
        () => ({
          setStep: () => {},
          onStart: () => {
            cancelOnStart.stop(false);
          },
        }),
        { total: 4, stepMs: 100, holdMs: 500, timers },
      );
    expect(cancelOnStart.trigger()).toBe(false);
    expect(intervals.size).toBe(0);
    expect(cancelOnStart.isActive()).toBe(false);

    const cancelOnComplete: ReturnType<typeof createSteppedSequenceController> =
      createSteppedSequenceController(
        () => ({
          setStep: () => {},
          onComplete: () => {
            cancelOnComplete.stop(false);
          },
        }),
        { total: 2, stepMs: 100, holdMs: 500, timers },
      );
    expect(cancelOnComplete.trigger()).toBe(true);
    Array.from(intervals.values())[0]!();
    expect(intervals.size).toBe(0);
    expect(timeouts.size).toBe(0);
    expect(cancelOnComplete.isActive()).toBe(false);
  });

  test("Brass Dividers, Phial Lantern, Seat of Seeing, Eagles, Sanctuaries, Riddles & Combos work cleanly", () => {
    // Brass Dividers
    const scale100 = measureDividerPath([
      { x: 400, y: 400 },
      { x: 468, y: 400 },
    ]);
    expect(scale100.totalMiles).toBeCloseTo(100, 4);
    expect(scale100.totalLeagues).toBeCloseTo(33.333, 2);
    expect(scale100.eagleHours).toBeLessThan(scale100.shadowfaxDays * 24);
    expect(scale100.shadowfaxDays).toBeLessThan(scale100.hobbitDays);

    const questBench = measureDividerPath([
      { x: 432, y: 344 },
      { x: 1185, y: 736 },
    ]);
    expect(questBench.advisoryTitle).toContain("Road Goes Ever On");

    const mordorWalk = measureDividerPath([
      { x: 1018, y: 748 },
      { x: 1185, y: 736 },
    ]);
    expect(mordorWalk.advisoryTitle).toContain("One Does Not Simply");

    // Phial of Galadriel lantern scatters Shadow creatures and illuminates shrines
    const initialCreatures = createInitialPhialCreatures();
    expect(initialCreatures.length).toBe(PHIAL_CREATURES.length);
    const untouched = stepPhialCreatures(
      initialCreatures,
      { x: 0, y: 0 },
      0.05,
    );
    expect(untouched.every((c, idx) => c === initialCreatures[idx])).toBe(true);
    const shelobHome = initialCreatures.find((c) => c.id === "shelob")!.home;
    const beforeDist = Math.hypot(shelobHome.x - 1110, shelobHome.y - 738);
    let scared = initialCreatures;
    for (let i = 0; i < 3; i++)
      scared = stepPhialCreatures(scared, { x: 1110, y: 738 }, 0.05);
    expect(
      scared.find((c) => c.id === "shelob")!.fleeIntensity,
    ).toBeGreaterThan(0.5);
    for (let i = 3; i < 20; i++)
      scared = stepPhialCreatures(scared, { x: 1110, y: 738 }, 0.05);
    const scaredShelob = scared.find((c) => c.id === "shelob")!;
    expect(
      Math.hypot(scaredShelob.x - 1110, scaredShelob.y - 738),
    ).toBeGreaterThan(beforeDist + 100);
    expect(
      getIlluminatedShrines({ x: 842, y: 446 }).some(
        (s) => s.id === "shrine-lorien",
      ),
    ).toBe(true);
    const baseShelob = initialCreatures.find((c) => c.id === "shelob")!;
    const subPixelOrigin = { x: baseShelob.x - 0.2, y: baseShelob.y };
    const subPixelStepped = stepPhialCreatures(
      initialCreatures,
      subPixelOrigin,
      0.05,
    );
    const subPixelShelob = subPixelStepped.find((c) => c.id === "shelob")!;
    expect(
      Math.hypot(
        subPixelShelob.x - subPixelOrigin.x,
        subPixelShelob.y - subPixelOrigin.y,
      ),
    ).toBeGreaterThan(10);
    const nanDtStepped = stepPhialCreatures(
      subPixelStepped,
      subPixelOrigin,
      Number.NaN,
    );
    expect(
      Number.isFinite(nanDtStepped[0]!.x) &&
        Number.isFinite(nanDtStepped[0]!.y),
    ).toBe(true);

    // Nazgul sanctuaries & knockback
    expect(getCursorSanctuary({ x: 484, y: 368 })?.id).toBe("old-forest");
    const fordUnits = createInitialNazgulPursuit({ x: 696, y: 356 });
    const closeWraiths = fordUnits.map((u) => ({ ...u, x: 700, y: 356 }));
    const knocked = applyWraithKnockback(
      closeWraiths,
      { x: 696, y: 356 },
      120,
      65,
      { x: 696, y: 356 },
    );
    expect(knocked.knockedCount).toBe(7);
    for (const u of knocked.units) expect(u.distToTarget).toBeGreaterThan(50);

    let ringUnits = createInitialNazgulPursuit({ x: 484, y: 368 });
    for (let i = 0; i < 160; i++)
      ringUnits = stepNazgulPursuit(
        ringUnits,
        { x: 484, y: 368 },
        0.05,
        i * 0.05,
        1,
      );
    const oldForest = RING_SANCTUARIES.find((s) => s.id === "old-forest")!;
    for (const u of ringUnits) {
      expect(
        Math.hypot(u.x - oldForest.coords.x, u.y - oldForest.coords.y),
      ).toBeGreaterThanOrEqual(oldForest.radius - 0.1);
    }
    const zeroKnocked = applyWraithKnockback(
      [{ ...fordUnits[0]!, x: 696, y: 356 }],
      { x: 696, y: 356 },
      120,
      65,
      { x: 696, y: 356 },
    );
    expect(zeroKnocked.knockedCount).toBe(1);
    expect(zeroKnocked.units[0]!.distToTarget).toBeCloseTo(65, 1);
    const repelledFromCenter = stepNazgulPursuit(
      [{ ...fordUnits[0]!, x: oldForest.coords.x, y: oldForest.coords.y }],
      oldForest.coords,
      0,
      0,
      1,
    );
    expect(
      Math.hypot(
        repelledFromCenter[0]!.x - oldForest.coords.x,
        repelledFromCenter[0]!.y - oldForest.coords.y,
      ),
    ).toBeGreaterThanOrEqual(oldForest.radius - 0.1);
    const sanctuaryKnocked = applyWraithKnockback(
      [{ ...fordUnits[0]!, x: oldForest.coords.x + 15, y: oldForest.coords.y }],
      { x: oldForest.coords.x + 25, y: oldForest.coords.y },
      60,
      20,
      { x: 696, y: 356 },
    );
    expect(
      Math.hypot(
        sanctuaryKnocked.units[0]!.x - oldForest.coords.x,
        sanctuaryKnocked.units[0]!.y - oldForest.coords.y,
      ),
    ).toBeGreaterThanOrEqual(oldForest.radius - 0.1);

    // Seat of Seeing
    const eastSee = evaluateSeatOfSeeing({ x: 1236, y: 722 }, false);
    expect(eastSee.sector.id).toBe("east");
    expect(eastSee.isLookingAtBaradDur).toBe(true);
    const northSee = evaluateSeatOfSeeing({ x: 955, y: 320 }, false);
    expect(northSee.sector.id).toBe("north");
    expect(northSee.isLookingAtBaradDur).toBe(false);
    expect(
      evaluateSeatOfSeeing({ x: 1155, y: 788 }, false).isLookingAtBaradDur,
    ).toBe(false);
    expect(
      evaluateSeatOfSeeing({ x: 1155, y: 788 }, true).isLookingAtBaradDur,
    ).toBe(true);
    expect(
      evaluateSeatOfSeeing(
        { x: AMON_HEN_COORDS.x + 20, y: AMON_HEN_COORDS.y + 5 },
        true,
      ).isLookingAtBaradDur,
    ).toBe(false);
    expect(
      evaluateSeatOfSeeing(AMON_HEN_COORDS, false).isLookingAtBaradDur,
    ).toBe(false);

    // Dividers edge branches & Phial return-home / edge hold
    expect(measureDividerPath([{ x: 400, y: 400 }]).legs.length).toBe(0);
    expect(
      measureDividerPath([
        { x: 100, y: 400 },
        { x: 300, y: 400 },
      ]).advisoryTitle,
    ).toBe("Passage of the Sundering Seas");
    expect(
      measureDividerPath([
        { x: 700, y: 300 },
        { x: 850, y: 300 },
      ]).advisoryTitle,
    ).toBe("Over the Misty Mountains Cold");
    expect(
      measureDividerPath([
        LOCATION_BY_ID.get("mount-doom")!.coords,
        LOCATION_BY_ID.get("hobbiton")!.coords,
      ]).advisoryTitle,
    ).toBe("The Road Goes Ever On");

    const farAway = { x: 100, y: 100 };
    const returned = stepPhialCreatures(scared, farAway, 0.25);
    expect(
      Math.hypot(
        returned[0]!.x - returned[0]!.home.x,
        returned[0]!.y - returned[0]!.home.y,
      ),
    ).toBeLessThan(
      Math.hypot(
        scared[0]!.x - scared[0]!.home.x,
        scared[0]!.y - scared[0]!.home.y,
      ),
    );
    const boosted = resolveMapLabelLayout({
      scale: 0.75,
      pinScale: 1,
      showTopography: true,
      showBattles: false,
      isMoon: false,
      isWards: false,
      showNumenorLandmarks: false,
      showPalantiri: false,
      effectiveLitBeacons: 0,
      oathbreakersStage: 0,
      showHorns: false,
      showDelvings: false,
      selection: null,
      hoveredPinId: "bree",
    });
    expect(boosted.battleLabels.size).toBe(0);
    expect(boosted.locationLabels.has("bree")).toBe(true);

    // Eagle Relay
    const mordorArc = buildEagleArc(
      "test-mordor",
      "Test",
      "Test",
      { x: 725, y: 332 },
      { x: 1185, y: 736 },
    );
    expect(mordorArc.crossesMordor).toBe(true);
    expect(doesFlightEnterMordor({ x: 725, y: 332 }, { x: 874, y: 260 })).toBe(
      false,
    );
    const midWing = sampleEagleFlight(mordorArc, 0.5);
    expectInBounds(midWing.lead);

    expect(checkPasswordRiddle("erebor-keyhole", "Durin's Day").solved).toBe(
      true,
    );
    expect(checkPasswordRiddle("erebor-keyhole", "smaug").solved).toBe(false);
    expect(checkPasswordRiddle("dimholt-door", "Heir of Isildur").solved).toBe(
      true,
    );
    expect(checkPasswordRiddle("dimholt-door", "Andúril").solved).toBe(true);
    expect(
      checkPasswordRiddle("cirith-ungol-watchers", "A Elbereth Gilthoniel!")
        .solved,
    ).toBe(true);
    expect(
      checkPasswordRiddle("cirith-ungol-watchers", "Phial of Starlight").solved,
    ).toBe(true);
    expect(checkPasswordRiddle("cirith-ungol-watchers", "sword").solved).toBe(
      false,
    );

    expect(Object.keys(EASTER_EGG_SPECS).length).toBe(48);
    expect(MAP_COMBOS.length).toBe(21);
    expect(matchSearchMeme("po-ta-toes")?.id).toBe("meme-potatoes");
    expect(matchSearchMeme("rabbit stew")?.id).toBe("meme-potatoes");
    expect(matchSearchMeme("gondor calls for aid")).toMatchObject({
      id: "meme-beacons",
      triggerBeacons: true,
    });
    expect(matchSearchMeme("shadowfax")?.triggerEgg).toBe("shadowfaxRohan");
    expect(matchSearchMeme("nobody tosses a dwarf")?.tremor).toBe(true);
    expect(matchSearchMeme("riv")).toBeNull();
    expect(matchSearchMeme("steward")).toBeNull();
    expect(matchSearchMeme("Stewardship of Gondor")).toBeNull();
    const wizards = matchSearchMeme("Alatar and Pallando");
    expect(wizards).toMatchObject({
      id: "lore-blue-wizards",
      triggerEgg: "blueWizards",
    });
    expectInBounds(wizards!.focusPoint);
    expect(wizards!.actionLabel.length).toBeGreaterThan(3);

    // Opt-in Wonder sound synthesizer
    let ctxCreated = 0;
    let resumed = 0;
    let closed = 0;
    let oscStarted = 0;
    let noiseStarted = 0;
    let lastMasterGain: { value: number } | null = null;
    const masterGainTargets: number[] = [];
    const mockParam = (onTarget?: (target: number) => void) => ({
      value: 0,
      setValueAtTime: () => {},
      exponentialRampToValueAtTime: () => {},
      setTargetAtTime: (target: number) => {
        onTarget?.(target);
      },
      cancelScheduledValues: () => {},
    });
    interface MockAudioNode {
      connect: (dest: MockAudioNode) => void;
    }
    type MockAudioBuffer = { getChannelData: () => Float32Array };
    let mockCtxState: AudioContextState = "suspended";
    const createMockCtx = (): SoundContextLike<
      MockAudioNode,
      MockAudioBuffer
    > => {
      let isMasterGain = true;
      return {
        get state() {
          return mockCtxState;
        },
        currentTime: 10,
        sampleRate: 44_100,
        destination: { connect: () => {} },
        resume: () => {
          resumed += 1;
          mockCtxState = "running";
          return Promise.resolve();
        },
        close: () => {
          closed += 1;
          return Promise.resolve();
        },
        createGain: () => {
          const isMaster = isMasterGain;
          isMasterGain = false;
          const gain = mockParam(
            isMaster ? (target) => masterGainTargets.push(target) : undefined,
          );
          if (isMaster) lastMasterGain = gain;
          return {
            gain,
            connect: () => {},
          };
        },
        createBiquadFilter: () => ({
          type: "lowpass",
          frequency: mockParam(),
          Q: mockParam(),
          connect: () => {},
        }),
        createOscillator: () => ({
          type: "sine",
          frequency: mockParam(),
          connect: () => {},
          start: () => {
            oscStarted += 1;
          },
          stop: () => {},
        }),
        createBuffer: (_c, length) => ({
          getChannelData: () => new Float32Array(length),
        }),
        createBufferSource: () => ({
          buffer: null,
          connect: () => {},
          start: () => {
            noiseStarted += 1;
          },
          stop: () => {},
        }),
      };
    };

    const brokenSound = new AtlasSoundEngine(() => {
      throw new Error("AudioContext blocked");
    });
    expect(() => brokenSound.setEnabled(true)).not.toThrow();
    expect(() => brokenSound.play("confirm")).not.toThrow();

    const sound = new AtlasSoundEngine(() => {
      ctxCreated += 1;
      return createMockCtx();
    });
    expect(sound.isEnabled()).toBe(false);
    sound.play("confirm");
    sound.playBeacon(0);
    sound.playHorn("horn-gondor");
    expect(ctxCreated).toBe(0);
    expect(oscStarted).toBe(0);

    sound.setEnabled(true);
    expect(sound.isEnabled()).toBe(true);
    expect(ctxCreated).toBe(1);
    expect(resumed).toBe(1);
    expect(masterGainTargets.at(-1)).toBeGreaterThan(0);

    mockCtxState = "suspended";
    sound.play("confirm");
    expect(resumed).toBe(2);
    expect(mockCtxState as AudioContextState).toBe("running");

    sound.playBeacon(-2);
    sound.playBeacon(Number.NaN);
    sound.playBeacon(99);
    for (const horn of GREAT_HORNS) sound.playHorn(horn.id);
    sound.playHorn("toString");
    sound.play("toString" as never);
    sound.play("__proto__" as never);
    for (const cue of [
      "beacon-finish",
      "oathbreakers-start",
      "oathbreakers-complete",
      "eagle-launch",
      "eagle-blocked",
      "barad-dur-gaze",
      "numenor-chime",
      "book-open",
      "page-turn",
      "storybook-finish",
      "tavern-bell",
      "bear-rumble",
      "stone-crack",
      "ent-rumble",
      "mirkwood-wink",
      "drums-deep",
      "sea-sail",
      "oliphaunt-horn",
      "frost-gale",
      "bloom-chime",
      "horse-gallop",
      "blade-glint",
      "battle-horn",
      "battle-shield",
      "battle-volley",
      "battle-heal",
      "battle-dread",
      "battle-breach",
      "battle-flood",
      "battle-victory",
      "battle-defeat",
      "battle-hero",
      "battle-roar",
      "battle-bridge",
      "battle-ghost",
    ] as const) {
      sound.play(cue);
    }
    expect(oscStarted).toBeGreaterThan(20);
    expect(noiseStarted).toBeGreaterThanOrEqual(8);

    mockCtxState = "closed";
    sound.play("battle-hero");
    expect(ctxCreated).toBe(2);
    expect(lastMasterGain!.value).toBeGreaterThan(0);

    const oscBeforeMute = oscStarted;
    let suspendCalls = 0;
    const prevSetTimeout = globalThis.setTimeout;
    const prevClearTimeout = globalThis.clearTimeout;
    const pendingTimers = new Map<number, () => void>();
    let timerId = 1;
    try {
      globalThis.setTimeout = ((fn: () => void) => {
        const id = timerId++;
        pendingTimers.set(id, fn);
        return id;
      }) as unknown as typeof setTimeout;
      globalThis.clearTimeout = ((id: number) => {
        pendingTimers.delete(id);
      }) as unknown as typeof clearTimeout;

      const makeSuspendCtx = (stateOverride: () => AudioContextState) => {
        const base = createMockCtx();
        return {
          ...base,
          get state() {
            return stateOverride();
          },
          suspend: () => {
            suspendCalls += 1;
            return Promise.resolve();
          },
        };
      };

      let asyncState: AudioContextState = "suspended";
      const asyncSound = new AtlasSoundEngine(() =>
        makeSuspendCtx(() => asyncState),
      );
      asyncSound.setEnabled(true);
      // Mute while resume() is still suspended, then transition to running before timer fires
      asyncSound.setEnabled(false);
      expect(pendingTimers.size).toBe(1);
      asyncState = "running";
      for (const fn of Array.from(pendingTimers.values())) fn();
      pendingTimers.clear();
      expect(suspendCalls).toBe(1);

      // Rapid mute -> unmute clears pending suspend timer
      asyncSound.setEnabled(false);
      expect(pendingTimers.size).toBe(1);
      asyncSound.setEnabled(true);
      expect(pendingTimers.size).toBe(0);
      asyncSound.setEnabled(false);
      asyncSound.dispose();
      expect(pendingTimers.size).toBe(0);

      // Mid-init error closes newly created AudioContext
      let errClosed = 0;
      const errSound = new AtlasSoundEngine(() => ({
        ...createMockCtx(),
        createGain: () => {
          throw new Error("gain init failed");
        },
        close: () => {
          errClosed += 1;
          return Promise.resolve();
        },
      }));
      expect(() => errSound.setEnabled(true)).not.toThrow();
      expect(errClosed).toBe(1);
    } finally {
      globalThis.setTimeout = prevSetTimeout;
      globalThis.clearTimeout = prevClearTimeout;
    }

    sound.setEnabled(false);
    expect(sound.isEnabled()).toBe(false);
    expect(masterGainTargets.at(-1)).toBe(0);
    sound.play("barad-dur-gaze");
    expect(oscStarted).toBe(oscBeforeMute);
    const closedBeforeDispose = closed;
    sound.dispose();
    expect(closed - closedBeforeDispose).toBe(1);
  });
});

describe("All 12 Second & Third Age tactical RTS battles", () => {
  const totalSideHp = (
    sim: ReturnType<typeof createBattleState>,
    side: "free" | "shadow",
  ): number =>
    sim.companies
      .filter((c) => c.side === side && c.hp > 0)
      .reduce((sum, c) => sum + c.hp, 0);

  test("all 12 battles have bounded scenarios, valid unit profiles, and run & render for Free and Shadow", () => {
    expect(BATTLE_SCENARIOS.length).toBe(12);
    expect(BATTLE_SCENARIO_BY_ID.size).toBe(BATTLES.length);

    const { ctx: mockCtx, ops: ctxOps } = createMockCanvasContext();
    const seenStyles = new Set<string>();
    const seenFxKinds = new Set<string>();
    let observedAttackLunge = false;
    let observedUnderAttackHud = false;
    let observedMeleeAngle = false;

    for (const battle of BATTLES) {
      expect(BATTLE_SCENARIO_BY_ID.has(battle.id)).toBe(true);
      const scenario = BATTLE_SCENARIO_BY_ID.get(battle.id)!;
      expect(
        buildBriefingRoster(scenario, "free").cards.length,
      ).toBeGreaterThanOrEqual(2);
      expect(
        buildBriefingRoster(scenario, "shadow").cards.length,
      ).toBeGreaterThanOrEqual(3);
      expectInBounds(scenario.objective, {
        minX: 0,
        maxX: BATTLE_WORLD_WIDTH,
        minY: 0,
        maxY: BATTLE_WORLD_HEIGHT,
      });

      for (const spawn of [
        ...scenario.startingCompanies,
        ...scenario.phase2Companies,
        ...(scenario.phase3Companies ?? []),
      ]) {
        expectInBounds(spawn, scenario.bounds);
        if (spawn.initialTarget)
          expectInBounds(spawn.initialTarget, scenario.bounds);
        const profile = BATTLE_UNIT_PROFILES[spawn.unitProfileId];
        expect(profile).toBeDefined();
        expect(profile!.portraitSrc.length).toBeGreaterThan(0);
        expect(profile!.portraitAlt.length).toBeGreaterThan(10);
        expect(getBattleUnitProfile(spawn.unitProfileId)).toEqual(profile!);
      }

      for (const side of ["free", "shadow"] as const) {
        const sim = startBattle(createBattleState(scenario, side));
        expect(sim.playerSide).toBe(side);
        expect(sim.companies.some((c) => c.side === side && c.selected)).toBe(
          true,
        );
        if (side === "shadow") {
          expect(activateBattleAbility(sim, "horn")).toBe(true);
          expect(activateBattleAbility(sim, "shield-wall")).toBe(true);
        }
        selectAllPlayerCompanies(sim);
        expect(setSelectedStance(sim, "aggressive")).toBe(true);
        for (let i = 0; i < 600 && sim.phase === "playing"; i++) {
          stepBattleState(sim, 0.05, scenario);
          for (const p of sim.projectiles) if (p.style) seenStyles.add(p.style);
          for (const fx of sim.effects) {
            seenFxKinds.add(fx.kind);
            if (
              (fx.kind === "slash" || fx.kind === "cleave-arc") &&
              typeof fx.angle === "number"
            ) {
              observedMeleeAngle = true;
            }
          }
          if (
            !observedAttackLunge &&
            sim.companies.some((c) => c.attackLungeTimer > 0)
          ) {
            observedAttackLunge = true;
          }
          if (
            !observedUnderAttackHud &&
            extractBattleHud(sim, scenario).playerCompanies.some(
              (c) => c.underAttack,
            )
          ) {
            observedUnderAttackHud = true;
          }
        }
        expect(sim.phase2Triggered).toBe(true);
        for (const c of sim.companies) {
          expect(Number.isFinite(c.x) && Number.isFinite(c.y)).toBe(true);
          if (c.hp > 0) expectInBounds(c, scenario.bounds);
        }

        if (side === "free") {
          sim.companies[0]!.hitFlashTimer = 0.1;
          castBattlePower(sim, "heal-ring", { x: 300, y: 280 }, scenario);
          castBattlePower(sim, "arrow-volley", { x: 650, y: 280 }, scenario);
          renderBattleMinimap(mockCtx, sim, scenario, 112);
        }
        renderBattleCanvas(mockCtx, sim, scenario, {
          hoveredCompanyId: side === "free" ? sim.companies[0]!.id : null,
          marqueeRect:
            side === "free" ? { x1: 100, y1: 100, x2: 260, y2: 220 } : null,
          aimingPower: side === "free" ? "heal-ring" : "arrow-volley",
          hoverWorldPoint: { x: 420, y: 280 },
        });
      }
    }
    expect(ctxOps.length).toBeGreaterThan(500);
    expect(seenStyles.has("arrow")).toBe(true);
    expect(seenStyles.has("elven-arrow")).toBe(true);
    expect(seenStyles.has("bolt")).toBe(true);
    expect(seenStyles.has("boulder")).toBe(true);
    expect(seenStyles.has("firebrand")).toBe(true);
    expect(seenFxKinds.has("slash")).toBe(true);
    expect(seenFxKinds.has("cleave-arc")).toBe(true);
    expect(seenFxKinds.has("impact-dust")).toBe(true);
    expect(seenFxKinds.has("impact-spark")).toBe(true);
    expect(observedMeleeAngle).toBe(true);
    expect(observedAttackLunge).toBe(true);
    expect(observedUnderAttackHud).toBe(true);
  });

  test("pause, orders, stances, abilities, targeted powers, and all 3 objective modes work for both sides", () => {
    expect(getArchetypeMultiplier("cavalry", "archers")).toBeGreaterThan(1.4);
    expect(getArchetypeMultiplier("archers", "heavy")).toBeGreaterThan(1.3);
    expect(getArchetypeMultiplier("infantry", "cavalry")).toBeGreaterThan(1.2);
    expect(getArchetypeMultiplier("heavy", "infantry")).toBeGreaterThan(1.2);

    const pelennorScenario = BATTLE_SCENARIO_BY_ID.get("battle-pelennor")!;
    const state = createBattleState(pelennorScenario);
    setBattleSpeed(state, 0.5);
    expect(state.speed).toBe(0.5);
    setBattleSpeed(state, 1);
    startBattle(state);
    selectAllPlayerCompanies(state);
    togglePause(state);
    expect(issueMoveOrder(state, { x: 420, y: 280 }, pelennorScenario)).toBe(
      true,
    );
    const targets = state.companies
      .filter((c) => c.side === "free" && c.selected)
      .map((c) =>
        c.order.kind === "move"
          ? `${c.order.target.x.toFixed(1)},${c.order.target.y.toFixed(1)}`
          : "",
      );
    expect(new Set(targets).size).toBe(3);

    const beforeX = state.companies[0]!.x;
    stepBattleState(state, 0.5, pelennorScenario);
    expect(state.elapsedSec).toBe(0);
    expect(state.companies[0]!.x).toBe(beforeX);

    const enemy = state.companies.find((c) => c.side === "shadow")!;
    expect(issueAttackOrder(state, enemy.id)).toBe(true);
    for (let i = 0; i < 160; i++) {
      expect(
        issueMoveOrder(state, { x: 420 + (i % 10), y: 280 }, pelennorScenario),
      ).toBe(true);
    }
    expect(state.effects.length).toBeLessThanOrEqual(128);

    const base = startBattle(createBattleState(pelennorScenario));
    const shielded = startBattle(createBattleState(pelennorScenario));
    expect(activateBattleAbility(shielded, "shield-wall")).toBe(true);
    for (let i = 0; i < 200; i++) {
      stepBattleState(base, 0.05, pelennorScenario);
      stepBattleState(shielded, 0.05, pelennorScenario);
    }
    expect(totalSideHp(shielded, "free")).toBeGreaterThan(
      totalSideHp(base, "free"),
    );
    expect(activateBattleAbility(shielded, "horn")).toBe(true);
    let sawPhase2Banner = false;
    for (let i = 0; i < 280; i++) {
      const wasTriggered = shielded.phase2Triggered;
      stepBattleState(shielded, 0.05, pelennorScenario);
      if (!wasTriggered && shielded.phase2Triggered) {
        sawPhase2Banner =
          shielded.bannerText?.includes("Horns of Rohan") ?? false;
      }
    }
    expect(shielded.phase2Triggered).toBe(true);
    expect(sawPhase2Banner).toBe(true);
    expect(shielded.companies.length).toBe(
      pelennorScenario.startingCompanies.length +
        pelennorScenario.phase2Companies.length +
        1,
    );

    const baseStance = startBattle(createBattleState(pelennorScenario));
    const guardState = startBattle(createBattleState(pelennorScenario));
    selectAllPlayerCompanies(guardState);
    expect(setSelectedStance(guardState, "defensive")).toBe(true);
    for (let i = 0; i < 160; i++) {
      stepBattleState(baseStance, 0.05, pelennorScenario);
      stepBattleState(guardState, 0.05, pelennorScenario);
    }
    expect(totalSideHp(guardState, "free")).toBeGreaterThan(
      totalSideHp(baseStance, "free"),
    );

    selectCompanyById(guardState, "gondor-guard-1", false);
    expect(setSelectedStance(guardState, "aggressive")).toBe(true);
    selectAllPlayerCompanies(guardState);
    expect(extractBattleHud(guardState, pelennorScenario).selectedStance).toBe(
      "mixed",
    );

    const guard = guardState.companies.find((c) => c.id === "gondor-guard-1")!;
    const pelShadowTarget = guardState.companies.find(
      (c) => c.side === "shadow" && c.hp > 0,
    )!;
    const shadowBeforeOath = totalSideHp(guardState, "shadow");
    expect(
      castBattlePower(
        guardState,
        "heal-ring",
        { x: pelShadowTarget.x, y: pelShadowTarget.y },
        pelennorScenario,
      ),
    ).toBe(true);
    expect(guardState.effects.some((fx) => fx.kind === "ghost-tide")).toBe(
      true,
    );
    expect(totalSideHp(guardState, "shadow")).toBeLessThan(shadowBeforeOath);
    expect(
      castBattlePower(
        guardState,
        "heal-ring",
        { x: guard.x, y: guard.y },
        pelennorScenario,
      ),
    ).toBe(false);

    // Last Alliance retains [3] Light of Aman (+42% HP restore) + Hero [Q] active skill & cooldown
    const laScenario = BATTLE_SCENARIO_BY_ID.get("battle-last-alliance")!;
    const laHealState = startBattle(createBattleState(laScenario, "free"));
    const elfUnit = laHealState.companies.find(
      (c) => c.id === "dunedain-spears",
    )!;
    elfUnit.hp = Math.round(elfUnit.maxHp * 0.25);
    elfUnit.soldiers = 3;
    expect(
      castBattlePower(
        laHealState,
        "heal-ring",
        { x: elfUnit.x, y: elfUnit.y },
        laScenario,
      ),
    ).toBe(true);
    expect(elfUnit.hp).toBeGreaterThan(Math.round(elfUnit.maxHp * 0.6));
    expect(elfUnit.soldiers).toBeGreaterThan(3);

    expect(activateHeroSkill(laHealState, laScenario)).toBe(true);
    expect(activateHeroSkill(laHealState, laScenario)).toBe(false);

    const bestVolleyTarget = findBestPowerTarget(
      guardState,
      "arrow-volley",
      pelennorScenario,
    );
    const shadowBefore = totalSideHp(guardState, "shadow");
    expect(
      castBattlePower(
        guardState,
        "arrow-volley",
        bestVolleyTarget,
        pelennorScenario,
      ),
    ).toBe(true);
    expect(totalSideHp(guardState, "shadow")).toBeLessThan(shadowBefore);
    expect(extractCompanySnapshot(guardState, guard.id)?.stance).toBe(
      "aggressive",
    );

    // 2D pursuit check (verifies Y-axis tracking toward ranged targets)
    const yCheck = startBattle(createBattleState(pelennorScenario));
    for (const c of yCheck.companies) {
      if (c.id !== "citadel-archers" && c.id !== "morgul-orcs-1") c.hp = 0;
    }
    const orcStartY = yCheck.companies.find((c) => c.id === "morgul-orcs-1")!.y;
    for (let i = 0; i < 40; i++)
      stepBattleState(yCheck, 0.05, pelennorScenario);
    expect(
      yCheck.companies.find((c) => c.id === "morgul-orcs-1")!.y,
    ).toBeGreaterThan(orcStartY);

    // Defend objective: Free wins on enemy wipe / loses on gate fall; Shadow wins on gate fall
    for (const c of shielded.companies) if (c.side === "shadow") c.hp = 0;
    stepBattleState(shielded, 0.05, pelennorScenario);
    expect(shielded.phase).toBe("victory");
    base.objectiveHp = 0;
    stepBattleState(base, 0.05, pelennorScenario);
    expect(base.phase).toBe("defeat");

    const shadowPelennorWin = startBattle(
      createBattleState(pelennorScenario, "shadow"),
    );
    expect(
      castBattlePower(
        shadowPelennorWin,
        "heal-ring",
        { x: 620, y: 280 },
        pelennorScenario,
      ),
    ).toBe(true);
    expect(
      castBattlePower(
        shadowPelennorWin,
        "arrow-volley",
        { x: 320, y: 280 },
        pelennorScenario,
      ),
    ).toBe(true);
    expect(
      shadowPelennorWin.effects.some(
        (fx) => fx.kind === "dread-pulse" && fx.color === "#8f2c2c",
      ),
    ).toBe(true);
    expect(
      shadowPelennorWin.effects.some(
        (fx) => fx.kind === "volley-rain" && fx.color === "#cf4032",
      ),
    ).toBe(true);
    selectAllPlayerCompanies(shadowPelennorWin);
    expect(issueAttackObjectiveOrder(shadowPelennorWin, pelennorScenario)).toBe(
      true,
    );
    shadowPelennorWin.objectiveHp = 0;
    stepBattleState(shadowPelennorWin, 0.05, pelennorScenario);
    expect(shadowPelennorWin.phase).toBe("victory");

    // Assault objective: Free assaults gate to win; Shadow defends it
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

    const shadowAzanLose = startBattle(createBattleState(azan, "shadow"));
    expect(issueAttackObjectiveOrder(shadowAzanLose, azan)).toBe(false);
    shadowAzanLose.objectiveHp = 0;
    stepBattleState(shadowAzanLose, 0.05, azan);
    expect(shadowAzanLose.phase).toBe("defeat");

    const assaultOriginSim = startBattle(createBattleState(azan, "free"));
    expect(
      castBattlePower(
        assaultOriginSim,
        "arrow-volley",
        { x: 265, y: 280 },
        azan,
      ),
    ).toBe(true);
    const freeVolleyArrow = assaultOriginSim.projectiles.find(
      (p) => p.targetId === "__fx__",
    )!;
    expect(freeVolleyArrow.startX).toBeGreaterThan(265);
    const assaultShadowSim = startBattle(createBattleState(azan, "shadow"));
    expect(
      castBattlePower(
        assaultShadowSim,
        "arrow-volley",
        { x: 640, y: 280 },
        azan,
      ),
    ).toBe(true);
    const shadowVolleyArrow = assaultShadowSim.projectiles.find(
      (p) => p.targetId === "__fx__",
    )!;
    expect(shadowVolleyArrow.startX).toBeLessThan(640);

    // Killed unit must not retaliate or act later in the same tick; NaN dt must be ignored
    const deathTickSim = startBattle(
      createBattleState(pelennorScenario, "free"),
    );
    const freeSlayer = deathTickSim.companies.find(
      (c) => c.id === "gondor-guard-1",
    )!;
    const shadowVictim = deathTickSim.companies.find(
      (c) => c.id === "morgul-orcs-1",
    )!;
    for (const c of deathTickSim.companies) {
      if (c !== freeSlayer && c !== shadowVictim) c.hp = 0;
    }
    shadowVictim.x = freeSlayer.x + 12;
    shadowVictim.y = freeSlayer.y;
    shadowVictim.hp = 1;
    shadowVictim.cooldownTimer = 0;
    freeSlayer.cooldownTimer = 0;
    const slayerMaxHp = freeSlayer.hp;
    const beforeNaN = deathTickSim.elapsedSec;
    stepBattleState(deathTickSim, Number.NaN, pelennorScenario);
    expect(deathTickSim.elapsedSec).toBe(beforeNaN);
    stepBattleState(deathTickSim, 0.05, pelennorScenario);
    expect(shadowVictim.hp).toBeLessThanOrEqual(0);
    expect(freeSlayer.hp).toBe(slayerMaxHp);

    // Multi-unit corner move order settles to hold without stuck edge chasing
    const cornerSim = startBattle(createBattleState(pelennorScenario, "free"));
    selectAllPlayerCompanies(cornerSim);
    setSelectedStance(cornerSim, "defensive");
    for (const c of cornerSim.companies) {
      if (c.side === "shadow") {
        c.x = 870;
        c.y = 510;
      } else {
        c.x = 180;
        c.y = 110;
      }
    }
    expect(issueMoveOrder(cornerSim, { x: 0, y: 0 }, pelennorScenario)).toBe(
      true,
    );
    for (let i = 0; i < 300; i++)
      stepBattleState(cornerSim, 0.05, pelennorScenario);
    expect(
      cornerSim.companies
        .filter((c) => c.side === "free" && c.hp > 0)
        .every((c) => c.order.kind === "hold"),
    ).toBe(true);

    // Paused castBattlePower evaluates objective victory immediately
    const pausedCastWin = startBattle(createBattleState(azan, "free"));
    togglePause(pausedCastWin);
    pausedCastWin.objectiveHp = 1;
    expect(
      castBattlePower(pausedCastWin, "arrow-volley", azan.objective, azan),
    ).toBe(true);
    expect(pausedCastWin.phase).toBe("victory");

    // Survive objective: Free survives timer to win / wiped to lose; Shadow inverse
    const weathertop = BATTLE_SCENARIO_BY_ID.get("skirmish-weathertop")!;
    const surviveDuration = (weathertop.objective.surviveSec ?? 45) + 0.1;
    for (const [side, mode, expectedPhase] of [
      ["free", "timeout", "victory"],
      ["free", "wipe", "defeat"],
      ["shadow", "wipe", "victory"],
      ["shadow", "timeout", "defeat"],
    ] as const) {
      const sim = startBattle(createBattleState(weathertop, side));
      if (mode === "timeout") {
        sim.objectiveHp = 0.02;
        sim.elapsedSec = surviveDuration;
      } else for (const c of sim.companies) if (c.side === "free") c.hp = 0;
      stepBattleState(sim, 0.05, weathertop);
      expect(sim.phase).toBe(expectedPhase);
    }
  });

  test("terrain barriers, flanking, unit traits, distinct powers, telegraphs, and set-pieces work across battles", () => {
    // 1. All 12 scenarios have distinct set-pieces, twists, doctrines & bounded terrain items
    const setPieces = new Set(BATTLE_SCENARIOS.map((s) => s.setPiece));
    expect(setPieces.size).toBe(12);
    for (const s of BATTLE_SCENARIOS) {
      expect(s.twistSummary.length).toBeGreaterThan(20);
      expect(s.shadowTwistSummary.length).toBeGreaterThan(20);
      expect(s.enemyAbilitySpecs?.free).toBeDefined();
      expect(s.enemyAbilitySpecs?.shadow).toBeDefined();
      for (const st of s.structures ?? []) expectInBounds(st, s.bounds);
      for (const cp of s.controlPoints ?? []) expectInBounds(cp, s.bounds);
    }

    // 2. Khazad-dûm Abyss barrier routes ground units across Bridge while Flying bypasses
    const kd = BATTLE_SCENARIO_BY_ID.get("battle-khazad-dum")!;
    const groundUnit = { traits: [] as const };
    const flyingUnit = { traits: ["flying"] as const };
    const bridged = resolveWaypointAroundBarriers(
      { x: 250, y: 100 },
      { x: 750, y: 100 },
      { traits: [...groundUnit.traits] },
      kd.terrain.barriers,
      [],
    );
    expect(bridged.x).toBe(545);
    expect(bridged.y).toBe(280);
    const directFly = resolveWaypointAroundBarriers(
      { x: 250, y: 100 },
      { x: 750, y: 100 },
      { traits: [...flyingUnit.traits] },
      kd.terrain.barriers,
      [],
    );
    expect(directFly).toEqual({ x: 750, y: 100 });
    const pushed = pushOutOfBarriers(
      { x: 545, y: 120 },
      23,
      { traits: [...groundUnit.traits] },
      kd.terrain.barriers,
      [],
    );
    expect(pushed.x <= 492 - 23 * 0.55 || pushed.x >= 598 + 23 * 0.55).toBe(
      true,
    );

    // Khazad-dûm [2] You Cannot Pass! shockwave knocks back enemies and queues sound
    const kdSim = startBattle(createBattleState(kd, "free"));
    const goblin = kdSim.companies.find((c) => c.id === "moria-goblins-1")!;
    goblin.x = 500;
    goblin.y = 280;
    const goblinHpBefore = goblin.hp;
    expect(activateBattleAbility(kdSim, "shield-wall", kd)).toBe(true);
    expect(goblin.x).toBeLessThan(480);
    expect(goblin.hp).toBeLessThan(goblinHpBefore);
    expect(drainBattleSounds(kdSim)).toContain("battle-breach");

    // Post-crossing bridge navigation: Legolas crosses from east side to (450, 150) without stalling
    const kdCross = startBattle(createBattleState(kd, "free"));
    const legCross = kdCross.companies.find((c) => c.id === "legolas-kd")!;
    const hobCross = kdCross.companies.find(
      (c) => c.id === "fellowship-hobbits",
    )!;
    const foeCross = kdCross.companies.find(
      (c) => c.side === "shadow" && c.hp > 0,
    )!;
    for (const c of kdCross.companies) {
      if (c !== legCross && c !== hobCross && c !== foeCross) c.hp = 0;
    }
    hobCross.x = 760;
    hobCross.y = 480;
    foeCross.x = 120;
    foeCross.y = 500;
    legCross.x = 700;
    legCross.y = 318;
    selectCompanyById(kdCross, legCross.id, false);
    issueMoveOrder(kdCross, { x: 450, y: 150 }, kd);
    for (let i = 0; i < 120; i++) stepBattleState(kdCross, 0.05, kd);
    expect(legCross.x).toBeLessThan(485);
    expect(legCross.y).toBeLessThan(210);

    // Prototype-safe battle lookups and hero skill kinds
    expect(
      castBattlePower(kdSim, "constructor" as never, { x: 400, y: 300 }, kd),
    ).toBe(false);
    expect(activateBattleAbility(kdSim, "toString" as never, kd)).toBe(false);
    expectInBounds(
      findBestPowerTarget(kdSim, "constructor" as never, kd),
      kd.bounds,
    );

    // 3. Tactical zones, flanking & anti-cavalry brace
    const gwathlo = BATTLE_SCENARIO_BY_ID.get("battle-gwathlo")!;
    const gwSim = startBattle(createBattleState(gwathlo, "free"));
    const mireMods = getTerrainModifiersAt(
      { x: 470, y: 125, side: "free", traits: [] },
      gwSim,
      gwathlo,
    );
    expect(mireMods.inMire).toBe(true);
    expect(mireMods.speedMult).toBeLessThan(0.8);
    const coverMods = getTerrainModifiersAt(
      { x: 300, y: 125, side: "free", traits: [] },
      gwSim,
      gwathlo,
    );
    expect(coverMods.inCover).toBe(true);
    expect(coverMods.rangedDamageTakenMult).toBeLessThan(0.8);

    const flank = computeFlankBonus(
      { x: 100, y: 200 },
      { x: 200, y: 200, facing: 0, traits: [] },
      false,
    );
    expect(flank.label).toBe("REAR FLANK!");
    expect(flank.mult).toBeGreaterThan(1.3);

    // 4. Helm's Deep Rampart melee immunity, Siege Ladders, Sapper culvert breach + Beat 3 Dawn blindness
    const hd = BATTLE_SCENARIO_BY_ID.get("battle-helms-deep")!;
    const ladderSim = startBattle(createBattleState(hd, "shadow"));
    const wallDefender = ladderSim.companies.find(
      (c) => c.id === "rohirrim-wall-1",
    )!;
    const exteriorUruk = ladderSim.companies.find(
      (c) => c.id === "uruk-pikemen-1",
    )!;
    expect(
      isRampartMeleeProtected(exteriorUruk, wallDefender, ladderSim, hd),
    ).toBe(true);
    const northLadder = ladderSim.companies.find(
      (c) => c.id === "uruk-ladder-n",
    )!;
    northLadder.x = 340;
    northLadder.y = 160;
    stepBattleState(ladderSim, 0.05, hd);
    expect(ladderSim.activeBreaches).toContain("deeping-ladder-n");
    expect(
      isRampartMeleeProtected(exteriorUruk, wallDefender, ladderSim, hd),
    ).toBe(false);

    const hdSim = startBattle(createBattleState(hd, "free"));
    for (let i = 0; i < 240 && !hdSim.setPieceFlags.sapperSpawned; i++) {
      if (i === 40) activateBattleAbility(hdSim, "shield-wall", hd);
      if (i === 100) activateBattleAbility(hdSim, "horn", hd);
      if (i === 110)
        castBattlePower(hdSim, "arrow-volley", { x: 350, y: 155 }, hd);
      if (i === 180)
        castBattlePower(hdSim, "heal-ring", { x: 245, y: 278 }, hd);
      stepBattleState(hdSim, 0.05, hd);
    }
    expect(hdSim.setPieceFlags.sapperSpawned).toBe(true);
    const sapper = hdSim.companies.find((c) => c.id === "helms-deep-sapper")!;
    expect(sapper).toBeDefined();
    sapper.x = 315;
    sapper.y = 374;
    stepBattleState(hdSim, 0.05, hd);
    expect(hdSim.setPieceFlags.culvertBreached).toBe(true);
    expect(hdSim.activeBreaches).toContain("deeping-culvert");
    for (let i = 0; i < 600 && !hdSim.phase3Triggered; i++) {
      stepBattleState(hdSim, 0.05, hd);
    }
    expect(hdSim.phase3Triggered).toBe(true);
    expect(hdSim.setPieceFlags.dawnBroken).toBe(true);
    expect(
      hdSim.companies.some(
        (c) => c.side === "shadow" && c.hp > 0 && c.blindedTimerSec > 0,
      ),
    ).toBe(true);

    // Natural Helm's Deep ladder & sapper pathing breaches culvert without teleporting
    const hdNatural = startBattle(createBattleState(hd, "free"));
    for (let i = 0; i < 460; i++) {
      if (i === 40) activateBattleAbility(hdNatural, "shield-wall", hd);
      if (i === 100) activateBattleAbility(hdNatural, "horn", hd);
      if (i === 110)
        castBattlePower(hdNatural, "arrow-volley", { x: 350, y: 155 }, hd);
      if (i === 180)
        castBattlePower(hdNatural, "heal-ring", { x: 245, y: 278 }, hd);
      stepBattleState(hdNatural, 0.05, hd);
    }
    expect(hdNatural.activeBreaches).toContain("deeping-ladder-n");
    expect(hdNatural.activeBreaches).toContain("deeping-culvert");

    // dash-charge clamps within scenario bounds near edge barrier
    const hdDash = startBattle(createBattleState(hd, "free"));
    const aragornHd = hdDash.companies.find(
      (c) => c.id === "aragorn-hornburg",
    )!;
    const dashTarget = hdDash.companies.find((c) => c.side === "shadow")!;
    aragornHd.x = hd.bounds.maxX - 18;
    aragornHd.y = hd.bounds.minY + 18;
    dashTarget.x = hd.bounds.maxX - 6;
    dashTarget.y = hd.bounds.minY + 6;
    selectCompanyById(hdDash, aragornHd.id, false);
    expect(activateHeroSkill(hdDash, hd)).toBe(true);
    expectInBounds(aragornHd, hd.bounds);

    // Remaining hero skill kinds: taunt-bulwark, radial-slam, line-pierce, rally-aura
    for (const [scenId, compId] of [
      ["battle-azanulbizar", "thorin-oakenshield"],
      ["skirmish-weathertop", "aragorn-strider"],
      ["battle-khazad-dum", "legolas-kd"],
      ["battle-morannon", "gandalf-morannon"],
    ] as const) {
      const sc = BATTLE_SCENARIO_BY_ID.get(scenId)!;
      const skSim = startBattle(createBattleState(sc, "free"));
      const hero = skSim.companies.find((c) => c.id === compId)!;
      const foe = skSim.companies.find((c) => c.side === "shadow" && c.hp > 0)!;
      foe.x = hero.x + 28;
      foe.y = hero.y;
      selectCompanyById(skSim, hero.id, false);
      expect(activateHeroSkill(skSim, sc)).toBe(true);
      expect(hero.heroSkillCooldownSec).toBeGreaterThan(0);
    }

    // 5. Isengard Northern Dam destruction -> Flood Wave + fire-pits extinguished
    const isen = BATTLE_SCENARIO_BY_ID.get("destruction-isengard")!;
    const isenSim = startBattle(createBattleState(isen, "free"));
    const dam = findStructureAtPoint(isenSim, { x: 484, y: 92 }, "shadow", 12)!;
    expect(dam).not.toBeNull();
    expect(issueAttackStructureOrder(isenSim, dam.id)).toBe(true);
    const firePitZone = isen.terrain.zones!.find(
      (z) => z.id === "orthanc-fire-n",
    )!;
    expect(isZoneActive(firePitZone, isenSim)).toBe(true);
    dam.hp = 10;
    expect(
      castBattlePower(isenSim, "arrow-volley", { x: dam.x, y: dam.y }, isen),
    ).toBe(true);
    expect(dam.destroyed).toBe(true);
    expect(isenSim.setPieceFlags.damBroken).toBe(true);
    expect(isenSim.activeBreaches).toContain("isengard-flood-breach");
    expect(isZoneActive(firePitZone, isenSim)).toBe(false);
    expect(isenSim.objectiveHp).toBeLessThan(isenSim.objectiveMaxHp);

    // Ranged siege-breaker applies multiplier once (1.5x vs structure, ~1.45x vs objective)
    const isenDamTest = startBattle(createBattleState(isen, "free"));
    const hurlDam = isenDamTest.companies.find(
      (c) => c.id === "ent-stone-hurlers",
    )!;
    const damTarget = isenDamTest.structures.find((s) => s.id === "isen-dam")!;
    for (const c of isenDamTest.companies) if (c !== hurlDam) c.hp = 0;
    hurlDam.x = damTarget.x - 100;
    hurlDam.y = damTarget.y;
    hurlDam.cooldownTimer = 0;
    selectCompanyById(isenDamTest, hurlDam.id, false);
    issueAttackStructureOrder(isenDamTest, damTarget.id);
    const damHpBefore = damTarget.hp;
    for (let i = 0; i < 40 && damTarget.hp === damHpBefore; i++)
      stepBattleState(isenDamTest, 0.05, isen);
    expect(damHpBefore - damTarget.hp).toBeCloseTo(30.24, 1);

    const isenObjTest = startBattle(createBattleState(isen, "free"));
    const hurlObj = isenObjTest.companies.find(
      (c) => c.id === "ent-stone-hurlers",
    )!;
    for (const c of isenObjTest.companies) if (c !== hurlObj) c.hp = 0;
    hurlObj.x = isen.objective.x - 100;
    hurlObj.y = isen.objective.y;
    hurlObj.cooldownTimer = 0;
    selectCompanyById(isenObjTest, hurlObj.id, false);
    issueAttackObjectiveOrder(isenObjTest, isen);
    const objHpBefore = isenObjTest.objectiveHp;
    for (let i = 0; i < 40 && isenObjTest.objectiveHp === objHpBefore; i++)
      stepBattleState(isenObjTest, 0.05, isen);
    expect(objHpBefore - isenObjTest.objectiveHp).toBeCloseTo(29.23, 1);

    // Mid-tick victory stays locked even if last player unit falls later in the same tick
    const lockSim = startBattle(createBattleState(isen, "free"));
    const loneFree = lockSim.companies.find((c) => c.side === "free")!;
    const foeHit = lockSim.companies.find((c) => c.side === "shadow")!;
    for (const c of lockSim.companies) {
      if (c !== loneFree && c !== foeHit) c.hp = 0;
    }
    lockSim.objectiveHp = 1;
    loneFree.hp = 1;
    foeHit.x = loneFree.x + 12;
    foeHit.y = loneFree.y;
    foeHit.cooldownTimer = 0;
    lockSim.projectiles.push({
      side: "free",
      startX: isen.objective.x - 2,
      startY: isen.objective.y,
      targetX: isen.objective.x,
      targetY: isen.objective.y,
      targetId: "__objective__",
      progress: 0.99,
      durationSec: 0.05,
      damage: 10,
      attackerArchetype: "heavy",
      style: "boulder",
    });
    stepBattleState(lockSim, 0.05, isen);
    expect(lockSim.phase).toBe("victory");

    // 6. Pelennor Grond arrow resistance & Osgiliath Morgul Raft landing
    const pel = BATTLE_SCENARIO_BY_ID.get("battle-pelennor")!;
    const pelSim = startBattle(createBattleState(pel, "free"));
    for (let i = 0; i < 220 && !pelSim.setPieceFlags.grondSpawned; i++) {
      stepBattleState(pelSim, 0.05, pel);
    }
    const grond = pelSim.companies.find((c) => c.id === "pelennor-grond")!;
    expect(grond).toBeDefined();
    expect(grond.traits).toContain("siege-engine");
    const grondHpBefore = grond.hp;
    expect(
      castBattlePower(pelSim, "arrow-volley", { x: grond.x, y: grond.y }, pel),
    ).toBe(true);
    // Ranged power (76 dmg) is reduced by 55% vs Grond siege-engine
    expect(grondHpBefore - grond.hp).toBeLessThan(50);

    const osg = BATTLE_SCENARIO_BY_ID.get("fall-osgiliath")!;
    const osgSim = startBattle(createBattleState(osg, "free"));
    for (let i = 0; i < 220 && !osgSim.setPieceFlags.raftsWave1; i++) {
      stepBattleState(osgSim, 0.05, osg);
    }
    const raft = osgSim.companies.find((c) => c.id === "morgul-raft-w1-n")!;
    expect(raft).toBeDefined();
    expect(raft.traits).toContain("raft");
    raft.x = 490;
    stepBattleState(osgSim, 0.05, osg);
    expect(raft.traits).not.toContain("raft");
    expect(raft.name).toBe("Morgul River Raiders");

    // 6b. Osgiliath Center Span demolition closes the stone bridge barrier cleanly
    const centerSpanBarrier = osg.terrain.barriers!.find(
      (b) => b.collapseId === "osgiliath-center-span",
    )!;
    expect(
      isBarrierOpen(
        centerSpanBarrier,
        osgSim.activeBreaches,
        osgSim.collapsedBridges,
      ),
    ).toBe(true);
    expect(castBattlePower(osgSim, "heal-ring", { x: 540, y: 280 }, osg)).toBe(
      true,
    );
    expect(osgSim.setPieceFlags.eastSpanCollapsed).toBe(true);
    expect(osgSim.collapsedBridges).toContain("osgiliath-center-span");
    expect(
      isBarrierOpen(
        centerSpanBarrier,
        osgSim.activeBreaches,
        osgSim.collapsedBridges,
      ),
    ).toBe(false);
    const bridgeEscapePt = pushOutOfBarriers(
      { x: 568, y: 248 },
      16,
      { traits: [] },
      osg.terrain.barriers,
      [],
      ["osgiliath-center-span"],
      osg.bounds,
    );
    expect(
      osg.terrain.barriers!.every(
        (b) =>
          bridgeEscapePt.x <= b.x - 8.5 ||
          bridgeEscapePt.x >= b.x + b.w + 8.5 ||
          bridgeEscapePt.y <= b.y - 8.5 ||
          bridgeEscapePt.y >= b.y + b.h + 8.5,
      ),
    ).toBe(true);

    // 6c. Khazad-dûm Hobbit escort (player hold auto-advance) + contextual [Q] Shatter Bridge! edge cases
    const khazad = BATTLE_SCENARIO_BY_ID.get("battle-khazad-dum")!;
    const escortSim = startBattle(createBattleState(khazad, "free"));
    const heldHobbits = escortSim.companies.find(
      (c) => c.id === "fellowship-hobbits",
    )!;
    heldHobbits.order = { kind: "hold" };
    const escortStartX = heldHobbits.x;
    for (let i = 0; i < 25; i++) stepBattleState(escortSim, 0.05, khazad);
    expect(heldHobbits.x).toBeGreaterThan(escortStartX);

    const khazadSim = startBattle(createBattleState(khazad, "free"));
    const hobbits = khazadSim.companies.find(
      (c) => c.id === "fellowship-hobbits",
    )!;
    hobbits.x = khazad.escort!.destination.x;
    hobbits.y = khazad.escort!.destination.y;
    for (let i = 0; i < 400 && !khazadSim.phase2Triggered; i++) {
      stepBattleState(khazadSim, 0.05, khazad);
    }
    const balrog = khazadSim.companies.find(
      (c) => c.id === "durins-bane-boss",
    )!;
    balrog.x = 545;
    balrog.y = 280;
    stepBattleState(khazadSim, 0.05, khazad);
    expect(khazadSim.setPieceFlags.escortArrived).toBe(true);
    expect(khazadSim.setPieceFlags.bridgeShatterReady).toBe(true);

    // Shadow player cannot trigger shatter-bridge even when set-piece readiness is set
    const shadowKd = startBattle(createBattleState(khazad, "shadow"));
    shadowKd.setPieceFlags.bridgeShatterReady = true;
    expect(extractBattleHud(shadowKd, khazad).activeHeroSkill?.id).not.toBe(
      "shatter-bridge",
    );

    // Selecting Legolas while Gandalf lives still prioritizes contextual [Q] Shatter Bridge!
    selectCompanyById(khazadSim, "legolas-kd", false);
    const kdHudLegolasSelected = extractBattleHud(khazadSim, khazad);
    expect(kdHudLegolasSelected.activeHeroSkill?.id).toBe("shatter-bridge");
    expect(kdHudLegolasSelected.activeHeroSkill?.contextualReady).toBe(true);

    // Dead Gandalf cannot shatter the bridge
    const gandalf = khazadSim.companies.find((c) => c.id === "gandalf-bridge")!;
    const gandalfHp = gandalf.hp;
    gandalf.hp = 0;
    expect(extractBattleHud(khazadSim, khazad).activeHeroSkill?.id).toBe(
      "piercing-line",
    );
    expect(khazadSim.setPieceFlags.bridgeShattered).toBeFalsy();
    gandalf.hp = gandalfHp;

    const balrogSoldiers = balrog.soldiers;
    const shadowKilledBefore = khazadSim.stats.shadowKilledSoldiers;
    balrog.selected = true;
    expect(activateHeroSkill(khazadSim, khazad)).toBe(true);
    expect(balrog.selected).toBe(false);
    expect(khazadSim.stats.shadowKilledSoldiers).toBe(
      shadowKilledBefore + balrogSoldiers,
    );
    expect(khazadSim.setPieceFlags.bridgeShattered).toBe(true);
    expect(khazadSim.collapsedBridges).toContain("khazad-bridge");
    expect(khazadSim.dramaticFlash).not.toBeNull();
    expect(khazadSim.phase).toBe("victory");
    expect(extractBattleHud(khazadSim, khazad).commendation).toBe(
      "Shatterer of Khazad Bridge",
    );

    // 7. Weathertop zone-hold pacing, Brazier snuff/rekindle & Firebrand Hail DoT
    const wt = BATTLE_SCENARIO_BY_ID.get("skirmish-weathertop")!;
    const wtSim = startBattle(createBattleState(wt, "free"));
    // Abandoning Hold Dell stalls countdown
    for (const c of wtSim.companies) {
      if (c.side === "free") c.x = 120;
    }
    stepBattleState(wtSim, 0.05, wt);
    expect(wtSim.objectiveHp).toBeGreaterThan(44.98);
    expect(castBattlePower(wtSim, "arrow-volley", { x: 820, y: 180 }, wt)).toBe(
      true,
    );
    expect(wtSim.dynamicHazards.length).toBeGreaterThan(0);

    const brazier = wtSim.structures.find(
      (s) => s.id === "weathertop-brazier",
    )!;
    brazier.destroyed = true;
    expect(isZoneActive(wt.terrain.zones![0]!, wtSim)).toBe(false);
    expect(activateBattleAbility(wtSim, "horn", wt)).toBe(true);
    expect(brazier.destroyed).toBe(false);
    expect(isZoneActive(wt.terrain.zones![0]!, wtSim)).toBe(true);

    // 8. Azanulbizar duel victory on Azog death
    const azan = BATTLE_SCENARIO_BY_ID.get("battle-azanulbizar")!;
    const azanSim = startBattle(createBattleState(azan, "free"));
    for (let i = 0; i < 400 && !azanSim.phase2Triggered; i++) {
      stepBattleState(azanSim, 0.05, azan);
    }
    const azog = azanSim.companies.find((c) => c.id === "azog-troll-guard")!;
    azog.hp = 0;
    stepBattleState(azanSim, 0.05, azan);
    expect(azanSim.phase).toBe("victory");
    expect(extractBattleHud(azanSim, azan).commendation).toBe("Slayer of Azog");

    // 9. Morannon Twin Slag-Hills pace + Sauron's Gaze telegraph resolution
    const mor = BATTLE_SCENARIO_BY_ID.get("battle-morannon")!;
    const morSim = startBattle(createBattleState(mor, "free"));
    for (let i = 0; i < 280 && morSim.telegraphs.length === 0; i++) {
      stepBattleState(morSim, 0.05, mor);
    }
    expect(morSim.telegraphs.length).toBe(1);
    for (let i = 0; i < 60 && morSim.telegraphs.length > 0; i++) {
      stepBattleState(morSim, 0.05, mor);
    }
    expect(morSim.telegraphs.length).toBe(0);
    // Losing both Slag-Hills stalls Mount Doom clock
    for (const cp of morSim.controlPoints) {
      cp.owner = "shadow";
      cp.progress = -1;
    }
    const beforeStall = morSim.objectiveHp;
    stepBattleState(morSim, 0.05, mor);
    expect(beforeStall - morSim.objectiveHp).toBeLessThan(0.02);

    // 10. Render passes cleanly over active set-piece states (breaches, floods, Grond, telegraphs) + aim reticle colors
    const { ctx: renderStub } = createMockCanvasContext();
    for (const [sim, scen] of [
      [hdSim, hd],
      [isenSim, isen],
      [pelSim, pel],
      [osgSim, osg],
      [wtSim, wt],
      [morSim, mor],
    ] as const) {
      renderBattleCanvas(renderStub, sim, scen, {
        hoveredCompanyId: sim.companies[0]?.id ?? null,
        marqueeRect: null,
        aimingPower: "arrow-volley",
        hoverWorldPoint: { x: 400, y: 280 },
      });
      renderBattleMinimap(renderStub, sim, scen, 112);
    }

    const osgAimTarget = osgSim.companies.find(
      (c) => c.side === "shadow" && c.hp > 0,
    )!;
    const { ctx: hostileAimCtx, strokes: hostileStrokes } =
      createMockCanvasContext();
    renderBattleCanvas(hostileAimCtx, osgSim, osg, {
      hoveredCompanyId: null,
      marqueeRect: null,
      aimingPower: "heal-ring",
      hoverWorldPoint: { x: osgAimTarget.x, y: osgAimTarget.y },
    });
    expect(hostileStrokes).toContain("#e36044");
    expect(hostileStrokes).not.toContain("#7ee259");

    const { ctx: healAimCtx, strokes: healStrokes } = createMockCanvasContext();
    renderBattleCanvas(healAimCtx, wtSim, wt, {
      hoveredCompanyId: null,
      marqueeRect: null,
      aimingPower: "heal-ring",
      hoverWorldPoint: { x: 480, y: 280 },
    });
    expect(healStrokes).toContain("#7ee259");
    expect(healStrokes).not.toContain("#e36044");
  });

  test("battlefield atmosphere, 2.5D terrain & weather, combat animations/VFX, decals, and tactical overlays", () => {
    // 1. Morannon Sauron's Gaze emits directional gaze-beam from Barad-dûr (890, 280) + scorch decal
    const mor = BATTLE_SCENARIO_BY_ID.get("battle-morannon")!;
    const morSim = startBattle(createBattleState(mor, "free"));
    let sawGazeBeam = false;
    for (let i = 0; i < 340; i++) {
      stepBattleState(morSim, 0.05, mor);
      if (
        morSim.effects.some(
          (fx) =>
            fx.kind === "gaze-beam" && fx.originX === 890 && fx.originY === 280,
        )
      ) {
        sawGazeBeam = true;
        break;
      }
    }
    expect(sawGazeBeam).toBe(true);
    expect(morSim.decals.some((d) => d.kind === "scorch")).toBe(true);

    // 3. Fallen company drops quiet fallen-banner decal with zero rout burst FX; FIFO caps decals at MAX_BATTLE_DECALS
    const pel = BATTLE_SCENARIO_BY_ID.get("battle-pelennor")!;
    const pelSim = startBattle(createBattleState(pel, "free"));
    const slayer = pelSim.companies.find((c) => c.id === "gondor-guard-1")!;
    const doomed = pelSim.companies.find((c) => c.id === "morgul-orcs-1")!;
    for (const c of pelSim.companies) {
      if (c !== slayer && c !== doomed) c.hp = 0;
    }
    doomed.x = slayer.x + 12;
    doomed.y = slayer.y;
    doomed.hp = 1;
    doomed.cooldownTimer = 99;
    slayer.cooldownTimer = 0;
    pelSim.effects = [];
    pelSim.decals = [];
    stepBattleState(pelSim, 0.05, pel);
    expect(doomed.hp).toBeLessThanOrEqual(0);
    expect(
      pelSim.decals.some(
        (d) =>
          d.kind === "fallen-banner" &&
          Math.hypot(d.x - doomed.x, d.y - doomed.y) < 4,
      ),
    ).toBe(true);
    expect(
      pelSim.effects.every(
        (fx) => fx.kind === "slash" || fx.kind === "cleave-arc",
      ),
    ).toBe(true);

    const fifoSim = startBattle(createBattleState(pel, "free"));
    fifoSim.phase2Triggered = true;
    const anchorFree = fifoSim.companies.find(
      (c) => c.side === "free" && c.hp > 0,
    )!;
    const anchorEnemy = fifoSim.companies.find(
      (c) => c.side === "shadow" && c.hp > 0,
    )!;
    for (const c of fifoSim.companies) {
      if (c === anchorFree) {
        c.x = 120;
        c.y = 40;
        c.maxHp = 999999;
        c.hp = 999999;
      } else if (c === anchorEnemy) {
        c.x = 915;
        c.y = 40;
        c.maxHp = 999999;
        c.hp = 999999;
      } else {
        c.hp = 0;
      }
    }
    fifoSim.decals = [];
    let resolvedVolleys = 0;
    let firstDecalRef: (typeof fifoSim.decals)[number] | undefined;
    for (let i = 0; i < MAX_BATTLE_DECALS + 6; i++) {
      fifoSim.objectiveHp = fifoSim.objectiveMaxHp;
      fifoSim.powers["arrow-volley"].cooldownRemainingSec = 0;
      if (
        castBattlePower(
          fifoSim,
          "arrow-volley",
          {
            x: 260 + (i % 6) * 60,
            y: 260 + (i % 3) * 40,
          },
          pel,
        )
      ) {
        resolvedVolleys++;
      }
      for (let tick = 0; tick < 20; tick++) {
        stepBattleState(fifoSim, 0.05, pel);
        if (!firstDecalRef && fifoSim.decals.length > 0)
          firstDecalRef = fifoSim.decals[0];
      }
    }
    expect(resolvedVolleys).toBe(MAX_BATTLE_DECALS + 6);
    expect(fifoSim.decals.length).toBe(MAX_BATTLE_DECALS);
    expect(firstDecalRef).toBeDefined();
    expect(fifoSim.decals[0]).not.toBe(firstDecalRef);

    // One representative battle per biome theme renders cleanly across briefing, playing (ambientFx on/off), and victory
    const themedScenarios = Array.from(
      new Map(BATTLE_SCENARIOS.map((s) => [s.terrain.theme, s])).values(),
    );
    for (const scen of themedScenarios) {
      const briefingSim = createBattleState(scen, "free");
      const { ctx: briefCtx, ops: briefOps } = createMockCanvasContext();
      renderBattleCanvas(briefCtx, briefingSim, scen, {
        hoveredCompanyId: null,
        marqueeRect: null,
        ambientFx: true,
        dpr: 1,
      });
      expect(briefOps.length).toBeGreaterThan(20);

      const activeSim = startBattle(createBattleState(scen, "free"));
      activeSim.elapsedSec = Math.max(0.5, scen.phase2TriggerSec - 3.5);
      activeSim.phase2Triggered = false;
      const pComp = activeSim.companies.find(
        (c) => c.side === "free" && c.hp > 0,
      )!;
      const eComp = activeSim.companies.find(
        (c) => c.side === "shadow" && c.hp > 0,
      )!;
      selectAllPlayerCompanies(activeSim);
      issueMoveOrder(activeSim, { x: pComp.x + 80, y: pComp.y }, scen);
      stepBattleState(activeSim, 0.1, scen);
      pComp.attackLungeTimer = 0.25;
      pComp.underAttackTimer = 0.4;
      eComp.dreadTimerSec = 2;
      eComp.slowTimerSec = 2;
      if (activeSim.structures[0]) {
        activeSim.structures[0].hp = activeSim.structures[0].maxHp * 0.35;
      }

      const { ctx: fxCtx, ops: fxOps } = createMockCanvasContext();
      renderBattleCanvas(fxCtx, activeSim, scen, {
        hoveredCompanyId: eComp.id,
        marqueeRect: null,
        aimingPower: "arrow-volley",
        hoverWorldPoint: { x: eComp.x, y: eComp.y },
        ambientFx: true,
        dpr: 2,
      });
      const { ctx: reducedCtx, ops: reducedOps } = createMockCanvasContext();
      renderBattleCanvas(reducedCtx, activeSim, scen, {
        hoveredCompanyId: eComp.id,
        marqueeRect: null,
        aimingPower: "arrow-volley",
        hoverWorldPoint: { x: eComp.x, y: eComp.y },
        ambientFx: false,
        dpr: 1,
      });
      expect(fxOps.length).toBeGreaterThan(reducedOps.length);

      activeSim.phase = "victory";
      const { ctx: vicCtx, ops: vicOps } = createMockCanvasContext();
      renderBattleCanvas(vicCtx, activeSim, scen, {
        hoveredCompanyId: null,
        marqueeRect: null,
        ambientFx: true,
      });
      expect(vicOps.length).toBeGreaterThan(20);
    }
  });

  test("battle enhancements: 12 dioramas, perks, heroic mode, deploy flow, landmarks, cut-ins, MVP, and pan/zoom viewport", () => {
    // 1. All 12 enhancement specs have valid bounded landmarks, deploy zones, unique perks & valid portraits
    const perkIds = new Set<string>();
    for (const scenario of BATTLE_SCENARIOS) {
      const enh = BATTLE_ENHANCEMENTS[scenario.id];
      expect(enh).toBeDefined();
      expectInBounds(enh!.landmark, scenario.bounds);
      for (const pid of [
        enh!.landmark.portraitFree,
        enh!.landmark.portraitShadow,
        enh!.phase2CutIn.portraitProfileId,
        enh!.phase3CutIn?.portraitProfileId,
      ]) {
        if (pid) expect(BATTLE_UNIT_PROFILES[pid]).toBeDefined();
      }
      for (const side of ["free", "shadow"] as const) {
        const dz = enh!.deployZones[side];
        expect(dz.x1).toBeGreaterThanOrEqual(scenario.bounds.minX);
        expect(dz.x2).toBeLessThanOrEqual(scenario.bounds.maxX);
        expect(dz.y1).toBeGreaterThanOrEqual(scenario.bounds.minY);
        expect(dz.y2).toBeLessThanOrEqual(scenario.bounds.maxY);
        expect(dz.x1).toBeLessThan(dz.x2);
        expect(dz.y1).toBeLessThan(dz.y2);
        for (const p of enh!.perks[side]) {
          expect(perkIds.has(p.id)).toBe(false);
          perkIds.add(p.id);
        }
      }
    }
    expect(perkIds.size).toBe(72);

    // 2. Deploy phase repositions strictly inside deploy zone & resets cleanly
    const pel = BATTLE_SCENARIO_BY_ID.get("battle-pelennor")!;
    const pelState = createBattleState(pel, "free", {
      perkId: getWarCouncilPerks(pel.id, "free")[0].id,
      difficulty: "heroic",
    });
    expect(pelState.difficulty).toBe("heroic");
    expect(pelState.objectiveMaxHp).toBeGreaterThan(pel.objective.maxHp!);
    const guard = pelState.companies.find((c) => c.id === "gondor-guard-1")!;
    const origX = guard.x;
    enterDeployPhase(pelState);
    expect(pelState.phase).toBe("deploy");
    expect(
      repositionDeployCompany(pelState, guard.id, { x: 9999, y: 260 }, pel),
    ).toBe(true);
    expect(guard.x).toBeLessThanOrEqual(
      BATTLE_ENHANCEMENTS[pel.id]!.deployZones.free.x2,
    );
    resetDeployPositions(pelState, pel);
    expect(guard.x).toBe(origX);
    startBattle(pelState, pel);
    expect(pelState.phase).toBe("playing");

    // 3. Guarding a landmark speeds charging; activating triggers cut-in, flash & tactical payoff
    const lm = pelState.landmark!;
    guard.x = lm.x;
    guard.y = lm.y;
    const baseCharge = lm.chargeProgress;
    stepBattleState(pelState, 0.5, pel);
    expect(lm.chargeProgress).toBeGreaterThan(baseCharge);
    expect(findLandmarkAtPoint(pelState, { x: lm.x, y: lm.y })).not.toBeNull();
    lm.chargeProgress = 1;
    expect(activateBattleLandmark(pelState, pel)).toBe(true);
    expect(pelState.stats.landmarkUses).toBe(1);
    expect(pelState.cutIn).not.toBeNull();
    expect(pelState.dramaticFlash).not.toBeNull();
    expect(lm.chargeProgress).toBe(0);

    // 4. Osgiliath landmark collapses East Span on demand; Weathertop watchfire rekindles
    const osg = BATTLE_SCENARIO_BY_ID.get("fall-osgiliath")!;
    const osgSim = startBattle(createBattleState(osg, "free"), osg);
    osgSim.landmark!.chargeProgress = 1;
    expect(activateBattleLandmark(osgSim, osg)).toBe(true);
    expect(osgSim.collapsedBridges).toContain("osgiliath-center-span");

    const wt = BATTLE_SCENARIO_BY_ID.get("skirmish-weathertop")!;
    const wtSim = startBattle(createBattleState(wt, "free"), wt);
    wtSim.structures[0]!.destroyed = true;
    wtSim.landmark!.chargeProgress = 1;
    expect(activateBattleLandmark(wtSim, wt)).toBe(true);
    expect(wtSim.structures[0]!.destroyed).toBe(false);

    // 5. Full-bleed viewport & pan/zoom clamping + landmark HUD markup without inline styles
    const vpWide = computeBattleViewport(1400, 600, {
      cx: 480,
      cy: 280,
      zoom: 1,
    });
    expect(vpWide.visMinX).toBeLessThan(0);
    expect(vpWide.visMaxX).toBeGreaterThan(BATTLE_WORLD_WIDTH);
    const camClamped = clampBattleCamera(
      { cx: -9000, cy: 9000, zoom: 5 },
      960,
      560,
    );
    expect(camClamped.zoom).toBe(2);
    expect(camClamped.cx).toBeGreaterThan(-300);

    // Render zoomed + deploy overlay cleanly on canvas
    const { ctx: dioramaCtx, ops: dioramaOps } = createMockCanvasContext();
    const deployState = enterDeployPhase(createBattleState(pel, "free"));
    renderBattleCanvas(dioramaCtx, deployState, pel, {
      hoveredCompanyId: null,
      hoveredLandmark: true,
      marqueeRect: null,
      viewWidth: 1280,
      viewHeight: 620,
      camera: { cx: 420, cy: 260, zoom: 1.4 },
    });
    renderBattleMinimap(dioramaCtx, deployState, pel, 112, {
      cx: 420,
      cy: 260,
      zoom: 1.4,
    });
    expect(dioramaOps.length).toBeGreaterThan(100);

    // MVP spotlight resolves top damage/kill company
    const mvpSim = startBattle(createBattleState(pel, "free"), pel);
    for (let i = 0; i < 200; i++) stepBattleState(mvpSim, 0.05, pel);
    const mvpHud = extractBattleHud(mvpSim, pel);
    expect(mvpHud.landmark).not.toBeNull();
    expect(mvpHud.mvpCompany).not.toBeNull();

    // Ensure removed mechanics remain absent
    expect("vetRank" in mvpSim.companies[0]!).toBe(false);
    expect("waverTimerSec" in mvpSim.companies[0]!).toBe(false);
    expect("cameraShakeTimerSec" in mvpSim).toBe(false);
    expect("balanceOfPower" in mvpHud).toBe(false);
    expect("medals" in mvpHud).toBe(false);

    // Clean SSR render for Landmark HUD slot & Briefing perks/heroic toggle
    expectCleanMarkup(
      createElement(BattleModal, {
        open: true,
        battleId: "battle-pelennor",
        onSelectBattle: () => {},
        onClose: () => {},
      }),
      "War Council Doctrine",
      "Deploy Forces",
      "Heroic",
    );
    expectCleanMarkup(
      createElement(BattlePalantirHud, {
        hud: mvpHud,
        minimapCanvasRef: { current: null },
        aimingPower: null,
        tapMoveMode: false,
        inspectedOpen: false,
        collapsed: false,
        onToggleCollapse: () => {},
        onMinimapOrder: () => {},
        onSelectCompany: () => {},
        onSelectAll: () => {},
        onSetStance: () => {},
        onActivateAbility: () => {},
        onTriggerPower: () => {},
        onToggleInspect: () => {},
        onToggleTapMove: () => {},
      }),
      "[E] Trebuchet",
      "E Landmark",
    );
  });
});

describe("Storybook Mode anthology, spread progression, and storage persistence", () => {
  test("validates all 8 Storybook volumes, 48 illustrated spreads, cross-links, and bookmark persistence", () => {
    expect(STORYBOOK_VOLUMES.length).toBe(8);
    expect(STORYBOOK_VOLUME_BY_ID.size).toBe(8);
    expect(STORYBOOK_VOLUMES.filter((v) => v.era === "first-age").length).toBe(
      5,
    );
    expect(STORYBOOK_VOLUMES.filter((v) => v.era === "second-age").length).toBe(
      3,
    );
    expect(clampSpreadIndex(STORYBOOK_VOLUMES[0]!, Number.NaN)).toBe(0);
    expect(clampSpreadIndex(STORYBOOK_VOLUMES[0]!, -4)).toBe(0);
    expect(clampSpreadIndex(STORYBOOK_VOLUMES[0]!, 99)).toBe(5);

    const seenSpreadIds = new Set<string>();
    for (const volume of STORYBOOK_VOLUMES) {
      expect(volume.spreads.length).toBe(6);
      expect(
        getChronicleIllustration(
          volume.coverIllustrationKind,
          volume.coverIllustrationId,
        ),
      ).toBeDefined();

      for (const spread of volume.spreads) {
        expect(seenSpreadIds.has(spread.id)).toBe(false);
        seenSpreadIds.add(spread.id);
        expect(
          getChronicleIllustration(
            spread.illustrationKind,
            spread.illustrationId,
          ),
        ).toBeDefined();
        expect(spread.paragraphs.length).toBe(2);
        expect(spread.paragraphs[0].length).toBeGreaterThan(40);
        expect(spread.paragraphs[1].length).toBeGreaterThan(40);
        expect(spread.quote.length).toBeGreaterThan(10);

        for (const echo of spread.echoLinks ?? []) {
          expect(Boolean(echo.selection || echo.openCodexTab)).toBe(true);
          if (echo.selection) {
            const sel = echo.selection;
            expect(
              sel.kind === "battle"
                ? BATTLE_BY_ID.has(sel.id)
                : sel.kind === "location"
                  ? LOCATION_BY_ID.has(sel.id)
                  : CHARACTER_BY_ID.has(sel.id),
            ).toBe(true);
          }
        }
      }
    }

    expect(
      getStorybookDetailLink({ kind: "character", id: "aragorn" })?.volumeId,
    ).toBe("beren-luthien");
    expect(
      getStorybookDetailLink({ kind: "character", id: "elrond" })?.volumeId,
    ).toBe("voyage-of-earendil");
    expect(
      getStorybookDetailLink({ kind: "character", id: "gandalf" })?.volumeId,
    ).toBe("fall-of-gondolin");
    expect(
      getStorybookDetailLink({ kind: "location", id: "sunken-numenor" })
        ?.volumeId,
    ).toBe("akallabeth-numenor");
    expect(
      getStorybookDetailLink({ kind: "location", id: "armenelos" })?.volumeId,
    ).toBe("akallabeth-numenor");
    expect(
      getStorybookDetailLink({ kind: "location", id: "moria" })?.volumeId,
    ).toBe("rings-of-power-eregion");
    expect(
      getStorybookDetailLink({ kind: "battle", id: "battle-last-alliance" })
        ?.volumeId,
    ).toBe("last-alliance-chronicle");
    expect(
      getStorybookDetailLink({ kind: "location", id: "hobbiton" }),
    ).toBeNull();
    expect(getStorybookDetailLink(null)).toBeNull();

    expect(sanitizeStorybookProgress([])).toEqual(
      createEmptyStorybookProgress(),
    );
    expect(
      sanitizeStorybookProgress(
        JSON.parse('{"__proto__":{"completed":["beren-luthien"]}}'),
      ).completed,
    ).toEqual([]);
    const sanitized = sanitizeStorybookProgress({
      bookmarks: {
        "beren-luthien": 3,
        "fall-of-gondolin": 99,
        "bogus-volume": 2,
        "voyage-of-earendil": -1,
      },
      completed: ["beren-luthien", "beren-luthien", "invalid-volume"],
    });
    expect(sanitized).toEqual({
      bookmarks: { "beren-luthien": 3 },
      completed: ["beren-luthien"],
    });
    expect(
      sanitizeStorybookProgress({
        completed: [
          ...Array.from({ length: 140 }, () => "bad-book"),
          "beren-luthien",
        ],
      }).completed,
    ).toEqual([]);

    const progress = createEmptyStorybookProgress();
    const nanVisit = recordStorybookSpreadVisit(
      progress,
      "beren-luthien",
      Number.NaN,
    );
    expect(nanVisit.next.bookmarks["beren-luthien"]).toBe(0);
    const mid = recordStorybookSpreadVisit(progress, "beren-luthien", 2);
    expect(mid.newlyCompleted).toBe(false);
    expect(getInitialSpreadIndex(mid.next, "beren-luthien")).toBe(2);

    const same = recordStorybookSpreadVisit(mid.next, "beren-luthien", 2);
    expect(same.next).toBe(mid.next);
    expect(same.newlyCompleted).toBe(false);

    const done = recordStorybookSpreadVisit(mid.next, "beren-luthien", 5);
    expect(done.newlyCompleted).toBe(true);
    expect(done.next.completed).toEqual(["beren-luthien"]);
    // Completed books restart cleanly at spread 0 on re-open
    expect(getInitialSpreadIndex(done.next, "beren-luthien")).toBe(0);

    const revisitFinal = recordStorybookSpreadVisit(
      done.next,
      "beren-luthien",
      5,
    );
    expect(revisitFinal.newlyCompleted).toBe(false);

    withMockLocalStorage(() => {
      saveStorybookProgress(done.next);
      expect(loadStorybookProgress()).toEqual(done.next);
    });
  });
});
