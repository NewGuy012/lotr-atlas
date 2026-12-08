import {
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { useModalEscape } from "./useModalEscape.ts";

/** Closes an open menu or popup when a pointer press occurs outside its container. */
export function useOutsidePointerDismiss(
  active: boolean,
  containerRef: RefObject<HTMLElement | null>,
  onDismiss: () => void,
): void {
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    if (!active || typeof document === "undefined") return;
    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        onDismissRef.current();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [active, containerRef]);
}

/** Roving ArrowUp/ArrowDown/Home/End focus navigation across `[role^="menuitem"]` children. */
export function handleRovingMenuKeyDown(
  e: ReactKeyboardEvent<HTMLElement>,
  menuEl: HTMLElement | null,
): void {
  const items = Array.from(menuEl?.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]') ?? []);
  if (items.length === 0) return;
  const currentIndex = items.indexOf(document.activeElement as HTMLButtonElement);

  if (e.key === "ArrowDown") {
    e.preventDefault();
    items[currentIndex < 0 ? 0 : (currentIndex + 1) % items.length]?.focus();
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    items[currentIndex < 0 ? items.length - 1 : (currentIndex - 1 + items.length) % items.length]?.focus();
  } else if (e.key === "Home") {
    e.preventDefault();
    items[0]?.focus();
  } else if (e.key === "End") {
    e.preventDefault();
    items[items.length - 1]?.focus();
  }
}

/** Shared dropdown menu state, outside-click dismissal, Escape handling, and roving navigation. */
export function useDropdownMenu(defaultOpen = false) {
  const [open, setOpen] = useState(defaultOpen);
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const focusFirstOnOpenRef = useRef(false);

  useModalEscape(open, () => {
    setOpen(false);
    triggerRef.current?.focus();
  });

  useOutsidePointerDismiss(open, containerRef, () => setOpen(false));

  useEffect(() => {
    if (!open || !focusFirstOnOpenRef.current) return;
    focusFirstOnOpenRef.current = false;
    menuRef.current?.querySelector<HTMLButtonElement>('[role^="menuitem"]')?.focus();
  }, [open]);

  const handleTriggerKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" && !open) {
      e.preventDefault();
      focusFirstOnOpenRef.current = true;
      setOpen(true);
    }
  };

  const handleMenuKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    handleRovingMenuKeyDown(e, menuRef.current);
  };

  return {
    open,
    setOpen,
    menuId,
    containerRef,
    triggerRef,
    menuRef,
    handleTriggerKeyDown,
    handleMenuKeyDown,
  };
}
