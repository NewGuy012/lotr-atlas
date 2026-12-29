import { describe, expect, test } from "bun:test";
import { BATTLE_OBJECTIVE_LABELS } from "../src/client/data/battleCatalog.ts";
import {
  BATTLE_SCENARIO_BY_ID,
  BATTLE_SCENARIOS,
} from "../src/client/data/battleScenarios.ts";
import { MAP_HEIGHT, MAP_WIDTH } from "../src/client/data/geography.ts";
import {
  BATTLE_BY_ID,
  CHARACTER_BY_ID,
  getRelatedForLocation,
} from "../src/client/data/lore.ts";
import {
  ALL_QUEST_ENDINGS,
  QUEST_CAMPAIGN_LIST,
} from "../src/client/data/quest.ts";
import {
  QUEST_CAMPAIGN_SUMMARIES,
  VALID_QUEST_ENDING_IDS,
} from "../src/client/data/questManifest.ts";
import { STORYBOOK_VOLUMES } from "../src/client/data/storybook.ts";
import { STORYBOOK_VOLUME_META_BY_ID } from "../src/client/data/storybookManifest.ts";
import {
  BATTLE_FIXED_DT,
  advanceBattleAccumulator,
} from "../src/client/hooks/useBattleLoop.ts";
import { getNextFocusTrapIndex } from "../src/client/hooks/useModalEscape.ts";
import {
  castBattlePower,
  createBattleState,
  startBattle,
  stepBattleState,
} from "../src/client/lib/battleSim.ts";
import { resolveWaypointAroundBarriers } from "../src/client/lib/battleTerrain.ts";
import { searchCodexEntries } from "../src/client/lib/codexSearch.ts";
import {
  buildEagleArc,
  sampleEagleFlight,
} from "../src/client/lib/eagleRelay.ts";
import {
  createEmptyStorybookProgress,
  getInitialSpreadIndex,
  recordStorybookSpreadVisit,
} from "../src/client/lib/storybook.ts";
import {
  createInitialNazgulPursuit,
  stepNazgulPursuit,
} from "../src/client/lib/wraithPursuit.ts";
import {
  IMMUTABLE_CACHE_CONTROL,
  REVALIDATE_CACHE_CONTROL,
  renderCloudflareHeadersFile,
} from "../src/security.ts";

describe("Architecture audit regressions", () => {
  test("Battle <-> Character references are canonically symmetric", () => {
    for (const battle of BATTLE_BY_ID.values()) {
      for (const charId of battle.characterIds) {
        const char = CHARACTER_BY_ID.get(charId);
        expect(char).toBeDefined();
        expect(char!.battleIds).toContain(battle.id);
      }
    }
    for (const char of CHARACTER_BY_ID.values()) {
      for (const battleId of char.battleIds) {
        const battle = BATTLE_BY_ID.get(battleId);
        expect(battle).toBeDefined();
        expect(battle!.characterIds).toContain(char.id);
      }
    }
  });

  test("code-splitting manifests stay synchronized with full datasets", () => {
    expect(BATTLE_OBJECTIVE_LABELS.size).toBe(BATTLE_SCENARIOS.length);
    for (const scenario of BATTLE_SCENARIOS) {
      expect(BATTLE_OBJECTIVE_LABELS.get(scenario.id)).toBe(
        scenario.objective.label,
      );
    }

    expect(STORYBOOK_VOLUME_META_BY_ID.size).toBe(STORYBOOK_VOLUMES.length);
    for (const vol of STORYBOOK_VOLUMES) {
      const meta = STORYBOOK_VOLUME_META_BY_ID.get(vol.id);
      expect(meta?.title).toBe(vol.title);
      expect(meta?.spreadCount).toBe(vol.spreads.length);
    }

    expect(QUEST_CAMPAIGN_SUMMARIES.length).toBe(QUEST_CAMPAIGN_LIST.length);
    expect(VALID_QUEST_ENDING_IDS.size).toBe(ALL_QUEST_ENDINGS.length);
    for (const ending of ALL_QUEST_ENDINGS) {
      expect(VALID_QUEST_ENDING_IDS.has(ending.id)).toBe(true);
    }
  });

  test("pre-indexed relation lookups return stable cached entries", () => {
    const first = getRelatedForLocation("minas-tirith");
    const second = getRelatedForLocation("minas-tirith");
    expect(second).toBe(first);
  });

  test("Cloudflare free-tier _headers uses <= 100 rules with immutable /assets/*", () => {
    const headersFile = renderCloudflareHeadersFile();
    expect(headersFile).toContain(`Cache-Control: ${REVALIDATE_CACHE_CONTROL}`);
    expect(headersFile).toContain("! Cache-Control");
    expect(headersFile).toContain(`Cache-Control: ${IMMUTABLE_CACHE_CONTROL}`);
    expect(headersFile).toContain("Content-Security-Policy:");
    const ruleCount = headersFile
      .split("\n")
      .filter((line) => line.startsWith("/")).length;
    expect(ruleCount).toBeLessThanOrEqual(100);
  });

  test("fixed-timestep accumulator and hazard DoT stay invariant across 60Hz vs 120Hz", () => {
    let steps60 = 0;
    let acc60 = 0;
    for (let i = 0; i < 120; i++) {
      acc60 = advanceBattleAccumulator(acc60, 1 / 60, () => {
        steps60 += 1;
      });
    }
    let steps120 = 0;
    let acc120 = 0;
    for (let i = 0; i < 240; i++) {
      acc120 = advanceBattleAccumulator(acc120, 1 / 120, () => {
        steps120 += 1;
      });
    }
    expect(Math.abs(steps60 - steps120)).toBeLessThanOrEqual(1);
    expect(BATTLE_FIXED_DT).toBeCloseTo(1 / 60, 6);

    const scenario = BATTLE_SCENARIO_BY_ID.get("battle-helms-deep")!;
    const runHazard = (frameDt: number, frames: number) => {
      const sim = startBattle(createBattleState(scenario, "free"));
      const keeper = sim.companies.find((c) => c.side === "free" && c.hp > 0)!;
      const target = sim.companies.find(
        (c) => c.side === "shadow" && c.hp > 0,
      )!;
      keeper.x = 60;
      keeper.y = 60;
      keeper.order = { kind: "hold" };
      target.x = 820;
      target.y = 280;
      const startHp = target.hp;
      sim.companies = [keeper, target];
      sim.dynamicHazards.push({
        kind: "fire",
        affectsSide: "shadow",
        x: target.x,
        y: target.y,
        radius: 300,
        dps: 14,
        remainingSec: 10,
      });
      for (let i = 0; i < frames; i++) stepBattleState(sim, frameDt, scenario);
      return startHp - target.hp;
    };
    const dmg60 = runHazard(1 / 60, 60);
    const dmg120 = runHazard(1 / 120, 120);
    // Intended DPS is 14/s (never inflated to 60–120/s by Math.max(1, ...))
    expect(dmg60).toBeGreaterThan(8);
    expect(dmg60).toBeLessThan(22);
    expect(Math.abs(dmg60 - dmg120)).toBeLessThan(0.5);
  });

  test("Osgiliath collapsed East Span never routes units back into the gap", () => {
    const scenario = BATTLE_SCENARIO_BY_ID.get("fall-osgiliath")!;
    const wp = resolveWaypointAroundBarriers(
      { x: 650, y: 280 },
      { x: 350, y: 280 },
      { traits: [] },
      scenario.terrain.barriers,
      [],
      ["osgiliath-center-span"],
    );
    expect(Math.hypot(wp.x - 568, wp.y - 280)).toBeGreaterThan(20);
  });

  test("Khazad-dûm AI Gandalf shatters the bridge when playing Shadow", () => {
    const scenario = BATTLE_SCENARIO_BY_ID.get("battle-khazad-dum")!;
    const sim = startBattle(createBattleState(scenario, "shadow"));
    sim.setPieceFlags.escortArrived = true;
    sim.setPieceFlags.bridgeShatterReady = true;
    stepBattleState(sim, 0.05, scenario);
    expect(sim.setPieceFlags.bridgeShattered).toBe(true);
    expect(sim.phase).toBe("defeat");
  });

  test("Weathertop Black Chill deals heavy brazier damage", () => {
    const scenario = BATTLE_SCENARIO_BY_ID.get("skirmish-weathertop")!;
    const sim = startBattle(createBattleState(scenario, "shadow"));
    const brazier = sim.structures.find((s) => s.kind === "brazier")!;
    const startHp = brazier.hp;
    castBattlePower(sim, "heal-ring", { x: brazier.x, y: brazier.y }, scenario);
    expect(startHp - brazier.hp).toBeGreaterThanOrEqual(85);
  });

  test("Eagle flights handle zero-distance arcs and NaN progress safely", () => {
    const samePt = { x: 500, y: 500 };
    const arc = buildEagleArc("deg", "Degenerate", "Same pt", samePt, samePt);
    const mid = sampleEagleFlight(arc, 0.5);
    const bad = sampleEagleFlight(arc, Number.NaN);
    expect(Number.isFinite(mid.lead.x)).toBe(true);
    expect(Number.isFinite(mid.headingDeg)).toBe(true);
    expect(Number.isFinite(bad.lead.x)).toBe(true);
  });

  test("Nazgûl pursuit clamps off-map cursor targets inside atlas borders", () => {
    let units = createInitialNazgulPursuit({ x: 800, y: 550 });
    for (let i = 0; i < 60; i++) {
      units = stepNazgulPursuit(units, { x: 5000, y: -3000 }, 0.1, 1);
    }
    for (const u of units) {
      expect(u.x).toBeGreaterThanOrEqual(40);
      expect(u.x).toBeLessThanOrEqual(MAP_WIDTH - 40);
      expect(u.y).toBeGreaterThanOrEqual(40);
      expect(u.y).toBeLessThanOrEqual(MAP_HEIGHT - 40);
    }
  });

  test("ModalDialog focus trap index wraps Tab and Shift+Tab cleanly", () => {
    expect(getNextFocusTrapIndex(0, 3, true)).toBe(2);
    expect(getNextFocusTrapIndex(2, 3, false)).toBe(0);
    expect(getNextFocusTrapIndex(1, 3, false)).toBe(-1);
    expect(getNextFocusTrapIndex(-1, 3, false)).toBe(0);
    expect(getNextFocusTrapIndex(-1, 3, true)).toBe(2);
    expect(getNextFocusTrapIndex(0, 0, false)).toBe(-1);
  });

  test("Codex search ranks multi-token primary matches ahead of secondary matches", () => {
    const res = searchCodexEntries("minas tirith", "all");
    expect(res.totalCount).toBeGreaterThan(0);
    expect(res.locations.entries[0]?.item.id).toBe("minas-tirith");
    expect(res.locations.bestScore).toBeGreaterThanOrEqual(2.5);
  });

  test("Storybook completed volumes reset bookmark to 0 yet preserve mid-book re-reads", () => {
    const empty = createEmptyStorybookProgress();
    const completed = recordStorybookSpreadVisit(empty, "beren-luthien", 5);
    expect(getInitialSpreadIndex(completed.next, "beren-luthien")).toBe(0);
    const reread = recordStorybookSpreadVisit(
      completed.next,
      "beren-luthien",
      2,
    );
    expect(getInitialSpreadIndex(reread.next, "beren-luthien")).toBe(2);
  });
});
