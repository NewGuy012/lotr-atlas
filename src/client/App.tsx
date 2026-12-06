import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CodexDrawer } from "./components/CodexDrawer.tsx";
import { DetailDrawer } from "./components/DetailDrawer.tsx";
import { MiddleEarthMap } from "./components/MiddleEarthMap.tsx";
import { RoutePlayer } from "./components/RoutePlayer.tsx";
import { TopBar } from "./components/TopBar.tsx";
import {
  BATTLE_BY_ID,
  CHARACTER_BY_ID,
  LOCATION_BY_ID,
  ROUTE_BY_ID,
  formatSelectionHash,
  parseHashSelection,
} from "./data/lore.ts";
import type { CodexTab, Faction, Point, Selection } from "./data/types.ts";
import { useMapCamera } from "./hooks/useMapCamera.ts";
import type { FocusInsets } from "./lib/camera.ts";
import { interpolateStops } from "./lib/route.ts";

const STOP_SPEED = 0.55; // Stops traversed per second during route playback.

export function App() {
  const mapSvgRef = useRef<SVGSVGElement | null>(null);
  const {
    viewport,
    camera,
    flyToPoint,
    resetView,
    zoomBy,
    shouldIgnoreClick,
    handlers,
  } = useMapCamera(mapSvgRef);

  const [codexOpen, setCodexOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<CodexTab>("locations");
  const [searchQuery, setSearchQuery] = useState("");
  const [factionFilter, setFactionFilter] = useState<Faction | "all">("all");
  const [showBattles, setShowBattles] = useState(true);
  const [ambientFx, setAmbientFx] = useState(true);

  const [selection, setSelection] = useState<Selection>(() =>
    typeof window !== "undefined" ? parseHashSelection(window.location.hash) : null,
  );

  const [activeRouteId, setActiveRouteId] = useState<string | null>(null);
  const [routeProgress, setRouteProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [followCamera, setFollowCamera] = useState(true);

  const activeRoute = useMemo(
    () => (activeRouteId ? ROUTE_BY_ID.get(activeRouteId) ?? null : null),
    [activeRouteId],
  );

  const getInsets = useCallback(
    (hasDetail: boolean, hasRoute: boolean, hasCodex = codexOpen): FocusInsets => {
      const wide = viewport.width >= 980;
      return {
        top: 72,
        left: wide && hasCodex ? 348 : 16,
        right: wide && hasDetail ? 404 : 16,
        bottom: hasRoute ? 184 : 24,
      };
    },
    [viewport.width, codexOpen],
  );

  const focusPoint = useCallback(
    (pt: Point, minScale = 1.58) => {
      const targetScale = Math.max(camera.scale, minScale);
      flyToPoint(pt, targetScale, getInsets(Boolean(selection), Boolean(activeRoute)));
    },
    [camera.scale, flyToPoint, getInsets, selection, activeRoute],
  );

  const handleSelect = useCallback(
    (next: Selection) => {
      setSelection(next);
      if (viewport.width < 980) {
        setCodexOpen(false);
      }
      if (!next) return;

      const insets = getInsets(true, Boolean(activeRoute), viewport.width >= 980 && codexOpen);
      const targetScale = Math.max(camera.scale, 1.58);

      if (next.kind === "location") {
        const loc = LOCATION_BY_ID.get(next.id);
        if (loc) flyToPoint(loc.coords, targetScale, insets);
      } else if (next.kind === "battle") {
        const battle = BATTLE_BY_ID.get(next.id);
        if (battle) flyToPoint(battle.coords, targetScale, insets);
      } else if (next.kind === "character") {
        const char = CHARACTER_BY_ID.get(next.id);
        const home = char ? LOCATION_BY_ID.get(char.homeLocationId) : undefined;
        if (home && !activeRoute) flyToPoint(home.coords, Math.max(camera.scale, 1.35), insets);
      }
    },
    [viewport.width, getInsets, activeRoute, codexOpen, camera.scale, flyToPoint],
  );

  // Sync selection safely to URL hash.
  useEffect(() => {
    const targetHash = formatSelectionHash(selection);
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, "", targetHash || window.location.pathname);
    }
  }, [selection]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashSelection(window.location.hash);
      setSelection(parsed);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const handleSelectTab = useCallback(
    (tab: CodexTab) => {
      if (codexOpen && activeTab === tab) {
        setCodexOpen(false);
      } else {
        setActiveTab(tab);
        setCodexOpen(true);
        if (viewport.width < 980) {
          setSelection(null);
        }
      }
    },
    [codexOpen, activeTab, viewport.width],
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchQuery(value);
      if (value.trim() && !codexOpen) {
        setCodexOpen(true);
      }
    },
    [codexOpen],
  );

  const handleStartRoute = useCallback(
    (routeId: string) => {
      const route = ROUTE_BY_ID.get(routeId);
      if (!route || route.stops.length === 0) return;
      setActiveRouteId(route.id);
      setRouteProgress(0);
      setIsPlaying(true);
      setFollowCamera(true);
      if (viewport.width < 980) {
        setCodexOpen(false);
        setSelection(null);
      }
      const firstStop = route.stops[0]!;
      flyToPoint(firstStop.coords, 1.45, getInsets(false, true, viewport.width >= 980 && codexOpen));
    },
    [viewport.width, flyToPoint, getInsets, codexOpen],
  );

  const handleStepTo = useCallback(
    (index: number) => {
      if (!activeRoute) return;
      const clamped = Math.max(0, Math.min(activeRoute.stops.length - 1, index));
      setIsPlaying(false);
      setRouteProgress(clamped);
      const stop = activeRoute.stops[clamped];
      if (stop && followCamera) {
        flyToPoint(stop.coords, Math.max(camera.scale, 1.5), getInsets(Boolean(selection), true));
      }
    },
    [activeRoute, followCamera, flyToPoint, camera.scale, getInsets, selection],
  );

  // Advance route playback smoothly via requestAnimationFrame.
  const lastFollowedStopRef = useRef(-1);
  useEffect(() => {
    if (!activeRoute || !isPlaying) return;
    const maxStep = activeRoute.stops.length - 1;
    let lastTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      setRouteProgress((prev) => {
        const next = Math.min(maxStep, prev + dt * STOP_SPEED);
        if (next >= maxStep) {
          setIsPlaying(false);
        }
        return next;
      });

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [activeRoute, isPlaying]);

  const currentRouteStep = useMemo(() => {
    if (!activeRoute) return 0;
    return interpolateStops(activeRoute.stops, routeProgress).stopIndex;
  }, [activeRoute, routeProgress]);

  useEffect(() => {
    if (!activeRoute || !isPlaying || !followCamera) return;
    if (currentRouteStep !== lastFollowedStopRef.current) {
      lastFollowedStopRef.current = currentRouteStep;
      const stop = activeRoute.stops[currentRouteStep];
      if (stop) {
        flyToPoint(stop.coords, Math.max(camera.scale, 1.45), getInsets(Boolean(selection), true), 650);
      }
    }
  }, [activeRoute, isPlaying, followCamera, currentRouteStep, flyToPoint, camera.scale, getInsets, selection]);

  useEffect(() => {
    lastFollowedStopRef.current = -1;
  }, [activeRouteId]);

  const handleTogglePlay = useCallback(() => {
    if (!activeRoute) return;
    const maxStep = activeRoute.stops.length - 1;
    if (!isPlaying && routeProgress >= maxStep) {
      setRouteProgress(0);
      lastFollowedStopRef.current = -1;
    }
    setIsPlaying((prev) => !prev);
  }, [activeRoute, isPlaying, routeProgress]);

  // Global keyboard shortcuts (ignore when typing in inputs or handled by modals).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        if (e.key === "Escape") target.blur();
        return;
      }

      if (e.key === "Escape") {
        if (selection) setSelection(null);
        else if (activeRouteId) {
          setIsPlaying(false);
          setActiveRouteId(null);
        } else if (codexOpen) {
          setCodexOpen(false);
        }
      } else if (e.key === " " && activeRoute) {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === "ArrowRight" && activeRoute) {
        handleStepTo(currentRouteStep + 1);
      } else if (e.key === "ArrowLeft" && activeRoute) {
        handleStepTo(currentRouteStep - 1);
      } else if (e.key === "+" || e.key === "=") {
        zoomBy(1.25);
      } else if (e.key === "-") {
        zoomBy(0.8);
      } else if (e.key === "0") {
        resetView();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    selection,
    activeRouteId,
    codexOpen,
    activeRoute,
    handleTogglePlay,
    handleStepTo,
    currentRouteStep,
    zoomBy,
    resetView,
  ]);

  const mainClassName = [
    "atlas-main",
    selection ? "has-detail" : "",
    activeRoute ? "has-active-route" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="app-shell">
      <TopBar
        activeTab={activeTab}
        codexOpen={codexOpen}
        searchQuery={searchQuery}
        showBattles={showBattles}
        ambientFx={ambientFx}
        onSelectTab={handleSelectTab}
        onSearchChange={handleSearchChange}
        onToggleBattles={() => setShowBattles((v) => !v)}
        onToggleAmbientFx={() => setAmbientFx((v) => !v)}
      />

      <main className={mainClassName}>
        <MiddleEarthMap
          svgRef={mapSvgRef}
          camera={camera}
          selection={selection}
          showBattles={showBattles}
          ambientFx={ambientFx}
          activeRoute={activeRoute}
          routeProgress={routeProgress}
          shouldIgnoreClick={shouldIgnoreClick}
          onSelect={handleSelect}
          onSelectRouteStop={handleStepTo}
          onZoomIn={() => zoomBy(1.25)}
          onZoomOut={() => zoomBy(0.8)}
          onResetView={resetView}
          handlers={handlers}
        />

        <CodexDrawer
          open={codexOpen}
          activeTab={activeTab}
          searchQuery={searchQuery}
          factionFilter={factionFilter}
          selection={selection}
          activeRouteId={activeRouteId}
          onFactionFilterChange={setFactionFilter}
          onSelect={handleSelect}
          onStartRoute={handleStartRoute}
          onClose={() => setCodexOpen(false)}
        />

        <DetailDrawer
          selection={selection}
          onSelect={handleSelect}
          onFocusPoint={(pt) => focusPoint(pt)}
          onStartRoute={handleStartRoute}
          onClose={() => setSelection(null)}
        />

        {activeRoute && (
          <RoutePlayer
            route={activeRoute}
            currentStep={currentRouteStep}
            isPlaying={isPlaying}
            followCamera={followCamera}
            onTogglePlay={handleTogglePlay}
            onStepTo={handleStepTo}
            onToggleFollow={() => setFollowCamera((v) => !v)}
            onInspectLocation={(locId) => handleSelect({ kind: "location", id: locId })}
            onClose={() => {
              setIsPlaying(false);
              setActiveRouteId(null);
            }}
          />
        )}
      </main>
    </div>
  );
}
