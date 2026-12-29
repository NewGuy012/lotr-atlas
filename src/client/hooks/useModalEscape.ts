import { type RefObject, useEffect, useRef } from "react";

const escapeStack: Array<() => void> = [];

function handleWindowKeyDown(e: KeyboardEvent): void {
  if (e.key !== "Escape" || e.isComposing) return;
  const top = escapeStack[escapeStack.length - 1];
  if (!top) return;
  e.preventDefault();
  e.stopPropagation();
  top();
}

/** Pure focus-trap index helper for Tab / Shift+Tab cycling inside dialogs. */
export function getNextFocusTrapIndex(
  currentIndex: number,
  totalFocusable: number,
  shiftKey: boolean,
): number {
  if (totalFocusable <= 0) return -1;
  if (currentIndex < 0) return shiftKey ? totalFocusable - 1 : 0;
  if (shiftKey && currentIndex === 0) return totalFocusable - 1;
  if (!shiftKey && currentIndex === totalFocusable - 1) return 0;
  return -1;
}

export function registerModalEscape(onEscape: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  if (escapeStack.length === 0) {
    window.addEventListener("keydown", handleWindowKeyDown, true);
  }
  escapeStack.push(onEscape);
  return () => {
    const idx = escapeStack.lastIndexOf(onEscape);
    if (idx === -1) return;
    escapeStack.splice(idx, 1);
    if (escapeStack.length === 0) {
      window.removeEventListener("keydown", handleWindowKeyDown, true);
    }
  };
}

export function useModalEscape(
  active: boolean,
  onEscape: () => void,
  focusRef?: RefObject<HTMLElement | null>,
  focusOnActivate = true,
): void {
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;
  const focusOnActivateRef = useRef(focusOnActivate);
  focusOnActivateRef.current = focusOnActivate;

  useEffect(() => {
    if (!active || typeof window === "undefined") return;
    const shouldFocus = focusOnActivateRef.current;
    const activeEl =
      shouldFocus && focusRef && typeof document !== "undefined"
        ? document.activeElement
        : null;
    const prevFocus =
      activeEl instanceof Element &&
      typeof (activeEl as { focus?: unknown }).focus === "function"
        ? (activeEl as unknown as { isConnected: boolean; focus(): void })
        : null;
    if (shouldFocus) focusRef?.current?.focus();

    const unregister = registerModalEscape(() => onEscapeRef.current());
    return () => {
      unregister();
      if (prevFocus?.isConnected) prevFocus.focus();
    };
  }, [active, focusRef]);
}
