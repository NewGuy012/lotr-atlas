import { useCallback, useEffect, useRef, useState } from "react";
import { clamp } from "../lib/camera.ts";

export interface DrawerResizeProps {
  width: number;
  minWidth: number;
  maxWidth: number;
  defaultWidth: number;
  onPreviewWidth: (width: number) => void;
  onCommitWidth: (width: number) => void;
  onResetWidth: () => void;
}

interface VerticalResizeProps {
  height: number;
  minHeight: number;
  maxHeight: number;
  defaultHeight: number;
  onPreviewHeight: (height: number) => void;
  onCommitHeight: (height: number) => void;
  onResetHeight: () => void;
}

type PanelResizeHandleProps =
  | (DrawerResizeProps & {
      /** Which side of the panel the inner resize edge sits on ("right" for left panels, "left" for right panels). */
      edge: "left" | "right";
      panelLabel: string;
    })
  | (VerticalResizeProps & {
      edge: "top";
      panelLabel: string;
    });

interface ActiveDragState {
  pointerId: number;
  startCoord: number;
  startValue: number;
  latestValue: number;
  moved: boolean;
  target: HTMLDivElement;
  bodyClass: string;
  cleanup: () => void;
}

function normalizeResizeConfig(props: PanelResizeHandleProps) {
  if (props.edge === "top") {
    return {
      edge: props.edge,
      isVerticalAxis: true,
      value: props.height,
      min: props.minHeight,
      max: props.maxHeight,
      defaultValue: props.defaultHeight,
      sign: -1,
      growKey: "ArrowUp",
      shrinkKey: "ArrowDown",
      ariaOrientation: "horizontal" as const,
      ariaLabel: `Resize ${props.panelLabel} height`,
      title: "Drag to resize height · Double-click to expand or reset",
      bodyClass: "is-resizing-panel-y",
      onPreview: props.onPreviewHeight,
      onCommit: props.onCommitHeight,
      onReset: props.onResetHeight,
    };
  }
  return {
    edge: props.edge,
    isVerticalAxis: false,
    value: props.width,
    min: props.minWidth,
    max: props.maxWidth,
    defaultValue: props.defaultWidth,
    sign: props.edge === "right" ? 1 : -1,
    growKey: props.edge === "right" ? "ArrowRight" : "ArrowLeft",
    shrinkKey: props.edge === "right" ? "ArrowLeft" : "ArrowRight",
    ariaOrientation: "vertical" as const,
    ariaLabel: `Resize ${props.panelLabel} width`,
    title: "Drag to resize width · Double-click to reset",
    bodyClass: "is-resizing-drawer",
    onPreview: props.onPreviewWidth,
    onCommit: props.onCommitWidth,
    onReset: props.onResetWidth,
  };
}

export function PanelResizeHandle(props: PanelResizeHandleProps) {
  const cfg = normalizeResizeConfig(props);
  const handleRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<ActiveDragState | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const latestCfgRef = useRef(cfg);
  latestCfgRef.current = cfg;

  const endActiveDrag = useCallback((commitChanges: boolean) => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    drag.cleanup();
    if (typeof document !== "undefined") {
      document.body.classList.remove(drag.bodyClass);
    }
    try {
      if (drag.target.hasPointerCapture?.(drag.pointerId)) {
        drag.target.releasePointerCapture(drag.pointerId);
      }
    } catch {
      // Ignore synthetic events without active pointer capture.
    }
    setIsDragging(false);

    if (drag.moved && drag.latestValue !== drag.startValue) {
      if (commitChanges) {
        latestCfgRef.current.onCommit(drag.latestValue);
      } else {
        handleRef.current?.setAttribute(
          "aria-valuenow",
          String(drag.startValue),
        );
        latestCfgRef.current.onPreview(drag.startValue);
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      endActiveDrag(false);
    };
  }, [endActiveDrag]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();

    endActiveDrag(false);

    const target = e.currentTarget;
    const pointerId = e.pointerId;
    const startCoord = cfg.isVerticalAxis ? e.clientY : e.clientX;
    const startValue = cfg.value;
    const bodyClass = cfg.bodyClass;

    const onWindowPointerMove = (moveEvent: PointerEvent) => {
      const active = dragRef.current;
      if (!active || moveEvent.pointerId !== active.pointerId) return;
      const activeCfg = latestCfgRef.current;
      const coord = activeCfg.isVerticalAxis
        ? moveEvent.clientY
        : moveEvent.clientX;
      const delta = coord - active.startCoord;
      if (!active.moved && Math.abs(delta) >= 2) {
        active.moved = true;
      }
      const next = clamp(
        Math.round(active.startValue + delta * activeCfg.sign),
        activeCfg.min,
        activeCfg.max,
      );
      if (active.moved && next !== active.latestValue) {
        active.latestValue = next;
        handleRef.current?.setAttribute("aria-valuenow", String(next));
        activeCfg.onPreview(next);
      }
    };

    const onWindowPointerEnd = (endEvent: PointerEvent) => {
      const active = dragRef.current;
      if (!active || endEvent.pointerId !== active.pointerId) return;
      endActiveDrag(true);
    };

    const onWindowBlur = () => {
      endActiveDrag(true);
    };

    window.addEventListener("pointermove", onWindowPointerMove);
    window.addEventListener("pointerup", onWindowPointerEnd);
    window.addEventListener("pointercancel", onWindowPointerEnd);
    window.addEventListener("blur", onWindowBlur);

    dragRef.current = {
      pointerId,
      startCoord,
      startValue,
      latestValue: startValue,
      moved: false,
      target,
      bodyClass,
      cleanup: () => {
        window.removeEventListener("pointermove", onWindowPointerMove);
        window.removeEventListener("pointerup", onWindowPointerEnd);
        window.removeEventListener("pointercancel", onWindowPointerEnd);
        window.removeEventListener("blur", onWindowBlur);
      },
    };

    if (typeof document !== "undefined") {
      document.body.classList.add(bodyClass);
    }
    setIsDragging(true);

    try {
      target.setPointerCapture(pointerId);
    } catch {
      // Window listeners still handle pointer tracking if capture is unavailable.
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    cfg.onReset();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 48 : 16;
    let next: number | null = null;

    if (e.key === cfg.growKey) {
      next = clamp(cfg.value + step, cfg.min, cfg.max);
    } else if (e.key === cfg.shrinkKey) {
      next = clamp(cfg.value - step, cfg.min, cfg.max);
    } else if (e.key === "Home") {
      next = cfg.min;
    } else if (e.key === "End") {
      next = cfg.max;
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.stopPropagation();
      if (cfg.isVerticalAxis || cfg.value !== cfg.defaultValue) {
        cfg.onReset();
      }
      return;
    }

    if (next !== null) {
      e.preventDefault();
      e.stopPropagation();
      if (next !== cfg.value) {
        cfg.onCommit(next);
      }
    }
  };

  return (
    <div
      ref={handleRef}
      role="separator"
      tabIndex={0}
      aria-orientation={cfg.ariaOrientation}
      aria-label={cfg.ariaLabel}
      aria-valuemin={cfg.min}
      aria-valuemax={cfg.max}
      aria-valuenow={cfg.value}
      title={cfg.title}
      className={`drawer-resize-handle is-edge-${cfg.edge} ${isDragging ? "is-dragging" : ""}`}
      onPointerDown={handlePointerDown}
      onDoubleClick={handleDoubleClick}
      onKeyDown={handleKeyDown}
    >
      <span className="drawer-resize-grip" aria-hidden="true" />
    </div>
  );
}
