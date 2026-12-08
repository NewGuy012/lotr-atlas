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

interface PanelResizeHandleProps extends DrawerResizeProps {
  /** Which side of the panel the inner resize edge sits on ("right" for left panels, "left" for right panels). */
  edge: "left" | "right";
  panelLabel: string;
}

interface ActiveDragState {
  pointerId: number;
  startX: number;
  startWidth: number;
  latestWidth: number;
  moved: boolean;
  target: HTMLDivElement;
  cleanup: () => void;
}

const RESIZE_BODY_CLASS = "is-resizing-drawer";

export function PanelResizeHandle({
  edge,
  panelLabel,
  width,
  minWidth,
  maxWidth,
  defaultWidth,
  onPreviewWidth,
  onCommitWidth,
  onResetWidth,
}: PanelResizeHandleProps) {
  const handleRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<ActiveDragState | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const latestPropsRef = useRef({
    edge,
    minWidth,
    maxWidth,
    onPreviewWidth,
    onCommitWidth,
  });
  latestPropsRef.current = { edge, minWidth, maxWidth, onPreviewWidth, onCommitWidth };

  const endActiveDrag = useCallback((commitChanges: boolean) => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    drag.cleanup();
    if (typeof document !== "undefined") {
      document.body.classList.remove(RESIZE_BODY_CLASS);
    }
    try {
      if (drag.target.hasPointerCapture?.(drag.pointerId)) {
        drag.target.releasePointerCapture(drag.pointerId);
      }
    } catch {
      // Ignore synthetic events without active pointer capture.
    }
    setIsDragging(false);

    if (commitChanges && drag.moved && drag.latestWidth !== drag.startWidth) {
      latestPropsRef.current.onCommitWidth(drag.latestWidth);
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
    const startX = e.clientX;
    const startWidth = width;

    const onWindowPointerMove = (moveEvent: PointerEvent) => {
      const active = dragRef.current;
      if (!active || moveEvent.pointerId !== active.pointerId) return;
      const delta = moveEvent.clientX - active.startX;
      if (!active.moved && Math.abs(delta) >= 2) {
        active.moved = true;
      }
      const { edge: activeEdge, minWidth: minW, maxWidth: maxW, onPreviewWidth: preview } =
        latestPropsRef.current;
      const sign = activeEdge === "right" ? 1 : -1;
      const next = clamp(Math.round(active.startWidth + delta * sign), minW, maxW);
      if (next !== active.latestWidth) {
        active.latestWidth = next;
        handleRef.current?.setAttribute("aria-valuenow", String(next));
        preview(next);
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
      startX,
      startWidth,
      latestWidth: startWidth,
      moved: false,
      target,
      cleanup: () => {
        window.removeEventListener("pointermove", onWindowPointerMove);
        window.removeEventListener("pointerup", onWindowPointerEnd);
        window.removeEventListener("pointercancel", onWindowPointerEnd);
        window.removeEventListener("blur", onWindowBlur);
      },
    };

    if (typeof document !== "undefined") {
      document.body.classList.add(RESIZE_BODY_CLASS);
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
    onResetWidth();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 48 : 16;
    const widenSign = edge === "right" ? 1 : -1;
    let next: number | null = null;

    if (e.key === "ArrowRight") {
      next = clamp(width + step * widenSign, minWidth, maxWidth);
    } else if (e.key === "ArrowLeft") {
      next = clamp(width - step * widenSign, minWidth, maxWidth);
    } else if (e.key === "Home") {
      next = minWidth;
    } else if (e.key === "End") {
      next = maxWidth;
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.stopPropagation();
      if (width !== defaultWidth) {
        onResetWidth();
      }
      return;
    }

    if (next !== null) {
      e.preventDefault();
      e.stopPropagation();
      if (next !== width) {
        onCommitWidth(next);
      }
    }
  };

  return (
    <div
      ref={handleRef}
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label={`Resize ${panelLabel} width`}
      aria-valuemin={minWidth}
      aria-valuemax={maxWidth}
      aria-valuenow={width}
      title="Drag to resize width · Double-click to reset"
      className={`drawer-resize-handle is-edge-${edge} ${isDragging ? "is-dragging" : ""}`}
      onPointerDown={handlePointerDown}
      onDoubleClick={handleDoubleClick}
      onKeyDown={handleKeyDown}
    >
      <span className="drawer-resize-grip" aria-hidden="true" />
    </div>
  );
}
