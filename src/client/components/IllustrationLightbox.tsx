import { useEffect, useRef, useState } from "react";
import type { EntityIllustration } from "../data/types.ts";
import { useModalEscape } from "../hooks/useModalEscape.ts";
import { CloseIcon, MaximizeIcon } from "./Heraldry.tsx";
import { ModalDialog } from "./ModalDialog.tsx";

export interface LightboxPlate {
  eyebrow: string;
  title: string;
  illustration: EntityIllustration;
}

interface IllustrationLightboxProps {
  open: boolean;
  eyebrow: string;
  title: string;
  illustration: EntityIllustration | null | undefined;
  defaultMaximized?: boolean;
  onClose: () => void;
}

export function IllustrationLightbox({
  open,
  eyebrow,
  title,
  illustration,
  defaultMaximized = false,
  onClose,
}: IllustrationLightboxProps) {
  const [maximized, setMaximized] = useState(defaultMaximized);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const active = open && Boolean(illustration);

  useEffect(() => {
    if (!open) {
      setMaximized(defaultMaximized);
    }
  }, [open, defaultMaximized]);

  useModalEscape(active, onClose, closeBtnRef);

  if (!active || !illustration) return null;

  return (
    <ModalDialog
      label={`${title} illustration`}
      backdropClassName={maximized ? "is-maximized" : ""}
      dialogClassName={`folio-lightbox-dialog ${maximized ? "is-maximized" : ""}`.trim()}
      onClose={onClose}
    >
      <div className="folio-lightbox-header">
        <div className="folio-lightbox-heading">
          <p className="drawer-eyebrow">{eyebrow}</p>
          <h2 className="folio-lightbox-title">{title}</h2>
        </div>
        <div className="folio-lightbox-actions">
          <button
            type="button"
            className={`folio-lightbox-maximize-btn ${maximized ? "is-active" : ""}`.trim()}
            onClick={() => setMaximized((prev) => !prev)}
            aria-pressed={maximized}
            title={
              maximized
                ? "Restore plate window size"
                : "Maximize plate to full screen"
            }
            aria-label={
              maximized
                ? "Restore plate window size"
                : "Maximize plate to full screen"
            }
          >
            <MaximizeIcon size={13} maximized={maximized} />
          </button>
          <button
            ref={closeBtnRef}
            type="button"
            className="close-btn"
            onClick={onClose}
            title="Close enlarged illustration (Esc)"
            aria-label="Close enlarged illustration"
          >
            <CloseIcon size={12} />
          </button>
        </div>
      </div>
      <figure className="folio-lightbox-figure">
        <div className="folio-lightbox-stage">
          <img
            src={illustration.src}
            alt={illustration.alt}
            className="folio-lightbox-img"
            decoding="async"
          />
        </div>
        <figcaption className="folio-lightbox-caption">
          {illustration.caption}
        </figcaption>
      </figure>
    </ModalDialog>
  );
}
