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
  parseHashSelection,
} from "./data/lore.ts";
import type { CodexTab, Faction, Point, Selection } from "./data/types.ts";
import { useMapCamera } from "./hooks/useMapCamera.ts";
import type { FocusInsets } from "./lib/camera.ts";
import { interpolateStops } from "./lib/route.ts";

const STOP_SPEED = 0.55; // Stops traversed per second during route playback.

function isReloadNavigation(): boolean {
  if (typeof window === "undefined") return false;
  const navEntry = window.performance?.getEntriesByType?.("navigation")?.[0] as
    | PerformanceNavigationTiming
    | undefined;
  return navEntry?.type === "reload";
}

export function App() {
  const mapSvgRef = useRef<SVGSVGElement | null>(null);
  const followScaleRef = useRef<number | null>(null);
  const routeProgressRef = useRef(0);
  const followCameraRef = useRef(true);

  const [codexOpen, setCodexOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<CodexTab>("locations");
  const [searchQuery, setSearchQuery] = useState("");
  const [factionFilter, setFactionFilter] = useState<Faction | "all">("all");
  const [showTopography, setShowTopography] = useState(true);
  const [showBattles, setShowBattles] = useState(true);
  const [ambientFx, setAmbientFx] = useState(true);

  const [selection, setSelection] = useState<Selection>(() => {
    if (typeof window === "undefined" || isReloadNavigation()) return null;
    return parseHashSelection(window.location.hash);
  });
  const selectionRef = useRef(selection);
  selectionRef.current = selection;

  const [activeRouteId, setActiveRouteId] = useState<string | null>(null);
  const [routeProgress, setRouteProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [followCamera, setFollowCamera] = useState(true);
  followCameraRef.current = followCamera;

  const {
    viewport,
    camera,
    flyToPoint,
    followPoint,
    resetView,
    zoomBy,
    shouldIgnoreClick,
    handlers,
  } = useMapCamera(mapSvgRef, {
    onUserPan: () => {
      if (followCameraRef.current) {
        followCameraRef.current = false;
        setFollowCamera(false);
      }
    },
    onUserZoom: () => {
      followScaleRef.current = null;
    },
  });

  const cameraScaleRef = useRef(camera.scale);
  cameraScaleRef.current = camera.scale;

  const activeRoute = useMemo(
    () => (activeRouteId ? ROUTE_BY_ID.get(activeRouteId) ?? null : null),
    [activeRouteId],
  );

  const getInsets = useCallback(
    (hasDetail: boolean, _hasRoute: boolean, hasCodex = codexOpen): FocusInsets => {
      const wide = viewport.width >= 980;
      const bottomDrawer = !wide && (hasDetail || hasCodex);
      return {
        top: 16,
        left: wide && hasCodex ? 356 : 16,
        right: wide && hasDetail ? 412 : 16,
        bottom: bottomDrawer ? Math.round(viewport.height * 0.58) : 16,
      };
    },
    [viewport.width, viewport.height, codexOpen],
  );
  const getInsetsRef = useRef(getInsets);
  getInsetsRef.current = getInsets;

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
      if (!next) return;

      const wasRouteOpen = Boolean(activeRoute);
      setCodexOpen(false);
      setIsPlaying(false);
      setActiveRouteId(null);

      const insets = getInsets(true, false, false);
      const targetScale = Math.max(cameraScaleRef.current, 1.58);
      const focusSelection = () => {
        if (next.kind === "location") {
          const loc = LOCATION_BY_ID.get(next.id);
          if (loc) flyToPoint(loc.coords, targetScale, insets);
        } else if (next.kind === "battle") {
          const battle = BATTLE_BY_ID.get(next.id);
          if (battle) flyToPoint(battle.coords, targetScale, insets);
        } else if (next.kind === "character") {
          const char = CHARACTER_BY_ID.get(next.id);
          const home = char ? LOCATION_BY_ID.get(char.homeLocationId) : undefined;
          if (home) flyToPoint(home.coords, Math.max(cameraScaleRef.current, 1.35), insets);
        }
      };

      if (wasRouteOpen) {
        requestAnimationFrame(focusSelection);
      } else {
        focusSelection();
      }
    },
    [activeRoute, getInsets, flyToPoint],
  );

  // Reset URL hash back to home on page reload.
  useEffect(() => {
    if (isReloadNavigation() && window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashSelection(window.location.hash);
      setSelection(parsed);
      if (parsed) {
        setCodexOpen(false);
        setIsPlaying(false);
        setActiveRouteId(null);
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const handleGoHome = useCallback(() => {
    const wasRouteOpen = Boolean(activeRouteId);
    setCodexOpen(false);
    setSelection(null);
    setIsPlaying(false);
    setActiveRouteId(null);
    routeProgressRef.current = 0;
    setRouteProgress(0);
    setSearchQuery("");
    setFactionFilter("all");
    if (typeof window !== "undefined" && window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    if (wasRouteOpen) {
      requestAnimationFrame(() => resetView());
    } else {
      resetView();
    }
  }, [activeRouteId, resetView]);

  const handleSelectTab = useCallback(
    (tab: CodexTab) => {
      if (codexOpen && activeTab === tab) {
        setCodexOpen(false);
      } else {
        setActiveTab(tab);
        setCodexOpen(true);
        setSelection(null);
        setIsPlaying(false);
        setActiveRouteId(null);
      }
    },
    [codexOpen, activeTab],
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchQuery(value);
      if (value.trim() && !codexOpen) {
        setCodexOpen(true);
        setSelection(null);
        setIsPlaying(false);
        setActiveRouteId(null);
      }
    },
    [codexOpen],
  );

  const handleStartRoute = useCallback(
    (routeId: string) => {
      const route = ROUTE_BY_ID.get(routeId);
      if (!route || route.stops.length === 0) return;
      setCodexOpen(false);
      setSelection(null);
      setActiveRouteId(route.id);
      routeProgressRef.current = 0;
      setRouteProgress(0);
      setIsPlaying(true);
      followCameraRef.current = true;
      setFollowCamera(true);
      followScaleRef.current = Math.max(cameraScaleRef.current, 1.45);
    },
    [],
  );

  const handleStepTo = useCallback(
    (index: number) => {
      if (!activeRoute) return;
      const clamped = Math.max(0, Math.min(activeRoute.stops.length - 1, index));
      setIsPlaying(false);
      routeProgressRef.current = clamped;
      setRouteProgress(clamped);
      const stop = activeRoute.stops[clamped];
      if (stop && followCameraRef.current) {
        flyToPoint(
          stop.coords,
          Math.max(cameraScaleRef.current, 1.45),
          getInsetsRef.current(Boolean(selectionRef.current), true),
          480,
        );
      }
    },
    [activeRoute, flyToPoint],
  );

  // Advance route playback smoothly and track the moving traveler when Camera Follow is active.
  useEffect(() => {
    if (!activeRoute || !isPlaying) return;
    const maxStep = activeRoute.stops.length - 1;
    let lastTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const next = Math.min(maxStep, routeProgressRef.current + dt * STOP_SPEED);
      routeProgressRef.current = next;
      setRouteProgress(next);

      if (followCameraRef.current) {
        const insets = getInsetsRef.current(Boolean(selectionRef.current), true);
        if (next >= maxStep) {
          const finalStop = activeRoute.stops[maxStep];
          if (finalStop) {
            flyToPoint(
              finalStop.coords,
              followScaleRef.current ?? cameraScaleRef.current,
              insets,
              420,
            );
          }
        } else {
          const travelerPoint = interpolateStops(activeRoute.stops, next).point;
          const alpha = 1 - Math.exp(-dt * 5.5);
          followPoint(travelerPoint, insets, alpha, followScaleRef.current ?? undefined);
          if (
            followScaleRef.current !== null &&
            Math.abs(cameraScaleRef.current - followScaleRef.current) < 0.015
          ) {
            followScaleRef.current = null;
          }
        }
      }

      if (next >= maxStep) {
        setIsPlaying(false);
        return;
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [activeRoute, isPlaying, followPoint, flyToPoint]);

  const currentRouteStep = useMemo(() => {
    if (!activeRoute) return 0;
    return interpolateStops(activeRoute.stops, routeProgress).stopIndex;
  }, [activeRoute, routeProgress]);

  const handleToggleFollow = useCallback(() => {
    setFollowCamera((prev) => {
      const next = !prev;
      followCameraRef.current = next;
      if (next && activeRoute) {
        const currentPoint = interpolateStops(activeRoute.stops, routeProgressRef.current).point;
        if (!isPlaying) {
          flyToPoint(
            currentPoint,
            Math.max(cameraScaleRef.current, 1.45),
            getInsetsRef.current(Boolean(selectionRef.current), true),
            440,
          );
        } else {
          followScaleRef.current = cameraScaleRef.current;
        }
      }
      return next;
    });
  }, [activeRoute, isPlaying, flyToPoint]);

  const handleTogglePlay = useCallback(() => {
    if (!activeRoute) return;
    const maxStep = activeRoute.stops.length - 1;
    if (!isPlaying && routeProgressRef.current >= maxStep) {
      routeProgressRef.current = 0;
      setRouteProgress(0);
      if (followCameraRef.current) {
        followScaleRef.current = Math.max(cameraScaleRef.current, 1.45);
      }
    }
    setIsPlaying((prev) => !prev);
  }, [activeRoute, isPlaying]);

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
    codexOpen ? "has-codex" : "",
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
        showTopography={showTopography}
        ambientFx={ambientFx}
        onGoHome={handleGoHome}
        onSelectTab={handleSelectTab}
        onSearchChange={handleSearchChange}
        onToggleBattles={() => setShowBattles((v) => !v)}
        onToggleTopography={() => setShowTopography((v) => !v)}
        onToggleAmbientFx={() => setAmbientFx((v) => !v)}
      />

      <main className={mainClassName}>
        <MiddleEarthMap
          svgRef={mapSvgRef}
          camera={camera}
          selection={selection}
          showBattles={showBattles}
          showTopography={showTopography}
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
      </main>

      {activeRoute && (
        <RoutePlayer
          route={activeRoute}
          currentStep={currentRouteStep}
          isPlaying={isPlaying}
          followCamera={followCamera}
          onTogglePlay={handleTogglePlay}
          onStepTo={handleStepTo}
          onToggleFollow={handleToggleFollow}
          onInspectLocation={(locId) => handleSelect({ kind: "location", id: locId })}
          onClose={() => {
            setIsPlaying(false);
            setActiveRouteId(null);
          }}
        />
      )}
    </div>
  );
}
