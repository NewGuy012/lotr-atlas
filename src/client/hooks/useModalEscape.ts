import { type RefObject, useEffect, useRef } from "react";

const escapeStack: Array<() => void> = [];

function handleWindowKeyDown(e: KeyboardEvent): void {
  if (e.key !== "Escape") return;
  const top = escapeStack[escapeStack.length - 1];
  if (!top) return;
  e.preventDefault();
  e.stopPropagation();
  top();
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
    const prevFocus =
      shouldFocus &&
      focusRef &&
      typeof document !== "undefined" &&
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    if (shouldFocus) focusRef?.current?.focus();

    const unregister = registerModalEscape(() => onEscapeRef.current());
    return () => {
      unregister();
      if (prevFocus?.isConnected) prevFocus.focus();
    };
  }, [active, focusRef]);
}
