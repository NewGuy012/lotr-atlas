import { type ReactNode, useRef } from "react";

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
        className={`parchment-panel ${dialogClassName}`}
        role="dialog"
        aria-modal="true"
        aria-label={label}
      >
        {children}
      </div>
    </div>
  );
}
