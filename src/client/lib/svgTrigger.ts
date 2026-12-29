import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
} from "react";

/** Accessible button attributes for interactive SVG `<g>` triggers with pan-drag guard. */
export function createSvgTriggerProps(
  shouldIgnoreClick: () => boolean = () => false,
  disabled = false,
) {
  return (label: string, action: () => void) =>
    disabled
      ? {}
      : {
          role: "button" as const,
          tabIndex: 0,
          "aria-label": label,
          onClick: (e: ReactMouseEvent) => {
            e.stopPropagation();
            if (shouldIgnoreClick()) return;
            action();
          },
          onKeyDown: (e: ReactKeyboardEvent) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              e.stopPropagation();
              action();
            }
          },
        };
}
