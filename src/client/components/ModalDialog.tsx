import {
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  useRef,
} from "react";
import { getNextFocusTrapIndex } from "../hooks/useModalEscape.ts";

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface ModalDialogProps {
  label: string;
  dialogClassName: string;
  backdropClassName?: string;
  onClose: () => void;
  children: ReactNode;
}

export function ModalDialog({
  label,
  dialogClassName,
  backdropClassName = "",
  onClose,
  children,
}: ModalDialogProps) {
  const pointerDownOnBackdropRef = useRef(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !dialogRef.current) return;
    const focusables = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    );
    if (focusables.length === 0) return;
    const currentIdx = focusables.indexOf(
      document.activeElement as HTMLElement,
    );
    const nextIdx = getNextFocusTrapIndex(
      currentIdx,
      focusables.length,
      e.shiftKey,
    );
    if (nextIdx >= 0) {
      e.preventDefault();
      focusables[nextIdx]?.focus();
    }
  };

  return (
    <div
      className={`folio-lightbox-backdrop ${backdropClassName}`.trim()}
      onPointerDown={(e) => {
        pointerDownOnBackdropRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        const shouldClose =
          pointerDownOnBackdropRef.current && e.target === e.currentTarget;
        pointerDownOnBackdropRef.current = false;
        if (shouldClose) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className={`parchment-panel ${dialogClassName}`}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onKeyDown={handleKeyDown}
      >
        {children}
      </div>
    </div>
  );
}
