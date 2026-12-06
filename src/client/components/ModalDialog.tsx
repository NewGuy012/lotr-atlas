import type { ReactNode } from "react";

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
  return (
    <div
      className={`folio-lightbox-backdrop ${backdropClassName}`.trim()}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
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
