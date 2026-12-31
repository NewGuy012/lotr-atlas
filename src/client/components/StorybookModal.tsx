import {
  type TouchEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { getChronicleIllustration } from "../data/illustrations.ts";
import {
  STORYBOOK_VOLUMES,
  STORYBOOK_VOLUME_BY_ID,
} from "../data/storybook.ts";
import type {
  CodexTab,
  Selection,
  StorybookEchoLink,
  StorybookEraId,
  StorybookProgress,
  StorybookVolume,
  StorybookVolumeId,
} from "../data/types.ts";
import { useModalEscape } from "../hooks/useModalEscape.ts";
import { clampSpreadIndex, getInitialSpreadIndex } from "../lib/storybook.ts";
import { CloseIcon, StorybookIcon } from "./Heraldry.tsx";
import {
  IllustrationLightbox,
  type LightboxPlate,
} from "./IllustrationLightbox.tsx";
import { ModalDialog } from "./ModalDialog.tsx";

type ShelfEraFilter = "all" | StorybookEraId;

const SHELF_SECTIONS: ReadonlyArray<{
  era: StorybookEraId;
  roman: string;
  title: string;
  span: string;
  description: string;
}> = [
  {
    era: "first-age",
    roman: "I",
    title: "The Elder Days · First Age",
    span: "Y.T. – F.A. 587",
    description:
      "Valinor, the Silmarils, drowned Beleriand & the star-lit War of Wrath",
  },
  {
    era: "second-age",
    roman: "II",
    title: "Lost Lore · Annals of the Second Age",
    span: "S.A. 1 – 3441",
    description:
      "Forging of the Rings, Akallabêth of Númenor & the Last Alliance",
  },
];

interface StorybookModalProps {
  open: boolean;
  initialVolumeId?: StorybookVolumeId | null;
  initialSpreadIndex?: number;
  progress: StorybookProgress;
  onVisitSpread: (volumeId: StorybookVolumeId, spreadIndex: number) => void;
  onPlayCue?: (cue: "book-open" | "page-turn") => void;
  onSelectEntity: (selection: NonNullable<Selection>) => void;
  onOpenCodexTab?: (tab: CodexTab) => void;
  onClose: () => void;
}

export function StorybookModal({
  open,
  initialVolumeId = null,
  initialSpreadIndex,
  progress,
  onVisitSpread,
  onPlayCue,
  onSelectEntity,
  onOpenCodexTab,
  onClose,
}: StorybookModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const shelfBodyRef = useRef<HTMLDivElement | null>(null);
  const bookBodyRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [activeVolumeId, setActiveVolumeId] =
    useState<StorybookVolumeId | null>(() =>
      open && initialVolumeId && STORYBOOK_VOLUME_BY_ID.has(initialVolumeId)
        ? initialVolumeId
        : null,
    );
  const [spreadIndex, setSpreadIndex] = useState<number>(() => {
    if (!open || !initialVolumeId) return 0;
    const vol = STORYBOOK_VOLUME_BY_ID.get(initialVolumeId);
    if (!vol) return 0;
    return typeof initialSpreadIndex === "number"
      ? clampSpreadIndex(vol, initialSpreadIndex)
      : getInitialSpreadIndex(progress, initialVolumeId);
  });
  const [turnState, setTurnState] = useState<{
    key: number;
    dir: "open" | "next" | "prev";
  }>({
    key: 0,
    dir: "open",
  });
  const [shelfFilter, setShelfFilter] = useState<ShelfEraFilter>("all");
  const [lightboxPlate, setLightboxPlate] = useState<LightboxPlate | null>(
    null,
  );

  const prevOpenRef = useRef(open);
  const prevInitialVolumeRef = useRef(initialVolumeId);
  const prevLightboxOpenRef = useRef(lightboxPlate !== null);
  const prevActiveVolumeIdRef = useRef(activeVolumeId);
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const onVisitSpreadRef = useRef(onVisitSpread);
  onVisitSpreadRef.current = onVisitSpread;

  useEffect(() => {
    const wasOpen = prevOpenRef.current;
    const prevInitialVol = prevInitialVolumeRef.current;
    prevOpenRef.current = open;
    prevInitialVolumeRef.current = initialVolumeId;

    if (!open) {
      setLightboxPlate(null);
      return;
    }

    if (!wasOpen || initialVolumeId !== prevInitialVol) {
      if (initialVolumeId && STORYBOOK_VOLUME_BY_ID.has(initialVolumeId)) {
        const vol = STORYBOOK_VOLUME_BY_ID.get(initialVolumeId)!;
        const nextIdx =
          typeof initialSpreadIndex === "number"
            ? clampSpreadIndex(vol, initialSpreadIndex)
            : getInitialSpreadIndex(progressRef.current, initialVolumeId);
        setActiveVolumeId(initialVolumeId);
        setSpreadIndex(nextIdx);
        setTurnState((prev) => ({ key: prev.key + 1, dir: "open" }));
      } else if (!wasOpen) {
        setActiveVolumeId(null);
        setSpreadIndex(0);
      }
    }
  }, [open, initialVolumeId, initialSpreadIndex]);

  useEffect(() => {
    if (!open || !activeVolumeId) return;
    onVisitSpreadRef.current(activeVolumeId, spreadIndex);
  }, [open, activeVolumeId, spreadIndex]);

  useEffect(() => {
    const wasLightboxOpen = prevLightboxOpenRef.current;
    const prevVol = prevActiveVolumeIdRef.current;
    prevLightboxOpenRef.current = lightboxPlate !== null;
    prevActiveVolumeIdRef.current = activeVolumeId;
    if (!open || lightboxPlate || typeof document === "undefined") return;
    const shouldRecover = wasLightboxOpen || prevVol !== activeVolumeId;
    if (!shouldRecover) return;
    const dialogRoot =
      bookBodyRef.current?.closest('[role="dialog"]') ??
      shelfBodyRef.current?.closest('[role="dialog"]');
    if (!dialogRoot?.contains(document.activeElement)) {
      closeBtnRef.current?.focus();
    }
  }, [open, activeVolumeId, lightboxPlate]);

  useEffect(() => {
    if (bookBodyRef.current) bookBodyRef.current.scrollTop = 0;
  }, [activeVolumeId, spreadIndex]);

  useEffect(() => {
    if (open && !activeVolumeId && shelfBodyRef.current) {
      shelfBodyRef.current.scrollTop = 0;
    }
  }, [open, activeVolumeId]);

  const activeVolume = activeVolumeId
    ? (STORYBOOK_VOLUME_BY_ID.get(activeVolumeId) ?? null)
    : null;

  const onPlayCueRef = useRef(onPlayCue);
  onPlayCueRef.current = onPlayCue;

  const openVolume = useCallback((volumeId: StorybookVolumeId) => {
    const vol = STORYBOOK_VOLUME_BY_ID.get(volumeId);
    if (!vol) return;
    const startIdx = getInitialSpreadIndex(progressRef.current, volumeId);
    setActiveVolumeId(volumeId);
    setSpreadIndex(startIdx);
    setTurnState((prev) => ({ key: prev.key + 1, dir: "open" }));
    onPlayCueRef.current?.("book-open");
  }, []);

  const goToSpread = useCallback(
    (nextIndex: number) => {
      if (!activeVolume) return;
      const clamped = clampSpreadIndex(activeVolume, nextIndex);
      if (clamped === spreadIndex) return;
      const dir = clamped > spreadIndex ? "next" : "prev";
      setSpreadIndex(clamped);
      setTurnState((prev) => ({ key: prev.key + 1, dir }));
      onPlayCueRef.current?.("page-turn");
    },
    [activeVolume, spreadIndex],
  );

  const returnToShelf = useCallback(() => {
    setActiveVolumeId(null);
    setSpreadIndex(0);
    onPlayCueRef.current?.("page-turn");
  }, []);

  useModalEscape(open, onClose, closeBtnRef, lightboxPlate === null);

  useEffect(() => {
    if (!open || !activeVolume || lightboxPlate) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        if (spreadIndex < activeVolume.spreads.length - 1) {
          e.preventDefault();
          goToSpread(spreadIndex + 1);
        }
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        if (spreadIndex > 0) {
          e.preventDefault();
          goToSpread(spreadIndex - 1);
        }
      } else if (e.key === "Home") {
        if (spreadIndex !== 0) {
          e.preventDefault();
          goToSpread(0);
        }
      } else if (e.key === "End") {
        const last = activeVolume.spreads.length - 1;
        if (spreadIndex !== last) {
          e.preventDefault();
          goToSpread(last);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, activeVolume, spreadIndex, lightboxPlate, goToSpread]);

  if (!open) return null;

  const completedCount = progress.completed.length;
  const totalVolumes = STORYBOOK_VOLUMES.length;
  const visibleShelfSections =
    shelfFilter === "all"
      ? SHELF_SECTIONS
      : SHELF_SECTIONS.filter((sec) => sec.era === shelfFilter);
  const eraVolumeCounts: Record<StorybookEraId, number> = {
    "first-age": STORYBOOK_VOLUMES.filter((v) => v.era === "first-age").length,
    "second-age": STORYBOOK_VOLUMES.filter((v) => v.era === "second-age")
      .length,
  };

  const handleEchoJump = (link: StorybookEchoLink) => {
    onClose();
    if (link.openCodexTab && onOpenCodexTab) {
      onOpenCodexTab(link.openCodexTab);
    } else if (link.selection) {
      onSelectEntity(link.selection);
    }
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const touch = e.touches[0]!;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || !activeVolume || e.changedTouches.length !== 1) return;
    const touch = e.changedTouches[0]!;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 52 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    if (dx < 0 && spreadIndex < activeVolume.spreads.length - 1) {
      goToSpread(spreadIndex + 1);
    } else if (dx > 0 && spreadIndex > 0) {
      goToSpread(spreadIndex - 1);
    }
  };

  const activeSpread = activeVolume
    ? (activeVolume.spreads[clampSpreadIndex(activeVolume, spreadIndex)] ??
      activeVolume.spreads[0]!)
    : null;
  const activeVolumeIdx = activeVolume
    ? STORYBOOK_VOLUMES.findIndex((vol) => vol.id === activeVolume.id)
    : -1;
  const nextVolume =
    activeVolumeIdx >= 0 && activeVolumeIdx < STORYBOOK_VOLUMES.length - 1
      ? STORYBOOK_VOLUMES[activeVolumeIdx + 1]!
      : null;

  const activePlate = activeSpread
    ? getChronicleIllustration(
        activeSpread.illustrationKind,
        activeSpread.illustrationId,
      )
    : undefined;

  const isFirstSpread = spreadIndex === 0;
  const isLastSpread = activeVolume
    ? spreadIndex >= activeVolume.spreads.length - 1
    : false;
  const activeVolumeRead = activeVolume
    ? progress.completed.includes(activeVolume.id)
    : false;

  return (
    <>
      <ModalDialog
        label={
          activeVolume
            ? `${activeVolume.title} · Storybook`
            : "Lost Lore & Elder Days Illuminated Storybook"
        }
        dialogClassName={`storybook-dialog ${activeVolume ? "is-reading" : "is-shelf"}`}
        onClose={onClose}
      >
        {activeVolume && activeSpread ? (
          <>
            <header
              className="storybook-header is-book-bar"
              data-palette={activeVolume.palette}
            >
              <div className="storybook-bar-left">
                <button
                  type="button"
                  className="btn-secondary storybook-shelf-back-btn"
                  onClick={returnToShelf}
                >
                  ← Library Shelf
                </button>
              </div>

              <div className="storybook-bar-title-group">
                <p className="drawer-eyebrow">
                  Volume {activeVolume.roman} · {activeVolume.eraLabel}
                </p>
                <h2 className="storybook-bar-title">{activeVolume.title}</h2>
              </div>

              <div className="storybook-bar-right">
                <span className="storybook-progress-pill">
                  Spread {activeSpread.roman} /{" "}
                  {activeVolume.spreads[activeVolume.spreads.length - 1]
                    ?.roman ?? "VI"}
                </span>
                <button
                  ref={closeBtnRef}
                  type="button"
                  className="close-btn"
                  onClick={onClose}
                  aria-label="Close Storybook"
                >
                  <CloseIcon size={12} />
                </button>
              </div>
            </header>

            <div
              ref={bookBodyRef}
              className="storybook-desk"
              data-palette={activeVolume.palette}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div
                className="storybook-open-book"
                data-palette={activeVolume.palette}
              >
                <div
                  key={`${activeVolume.id}-${activeSpread.id}-${turnState.key}`}
                  className={`storybook-spread-leaves is-turning-${turnState.dir}`}
                >
                  <section
                    className="storybook-leaf storybook-leaf-verso"
                    aria-label={`${activeSpread.title} illustration`}
                  >
                    <div className="storybook-leaf-running">
                      <span>Vol. {activeVolume.roman} · Illustrated Folio</span>
                      <span>{activeSpread.locationLine}</span>
                    </div>

                    {activePlate && (
                      <figure className="storybook-plate-figure">
                        <button
                          type="button"
                          className="folio-plate-trigger storybook-plate-trigger"
                          onClick={() =>
                            setLightboxPlate({
                              eyebrow: `${activeVolume.title} · ${activeSpread.eyebrow}`,
                              title: activeSpread.title,
                              illustration: activePlate,
                            })
                          }
                          aria-label={`Inspect watercolor illustration: ${activeSpread.title}`}
                        >
                          <span className="storybook-plate-frame">
                            <img
                              src={activePlate.src}
                              alt={activePlate.alt}
                              className="folio-plate-img storybook-plate-img"
                              decoding="async"
                            />
                            <span
                              className="folio-plate-zoom-hint"
                              aria-hidden="true"
                            >
                              Inspect Watercolor
                            </span>
                          </span>
                        </button>
                        <figcaption className="storybook-plate-caption">
                          {activePlate.caption}
                        </figcaption>
                      </figure>
                    )}

                    <div className="storybook-leaf-folio">
                      <span>Verso · Folio {spreadIndex * 2 + 1}</span>
                    </div>
                  </section>

                  <div className="storybook-spine-gutter" aria-hidden="true" />

                  <article
                    className="storybook-leaf storybook-leaf-recto"
                    aria-label={`${activeSpread.title} narrative`}
                  >
                    <div className="storybook-ribbon-mark" aria-hidden="true" />

                    <div className="storybook-leaf-running">
                      <span>
                        {activeSpread.yearTag
                          ? `${activeSpread.yearTag} · ${activeSpread.eyebrow}`
                          : activeSpread.eyebrow}
                      </span>
                      {activeVolumeRead && (
                        <span className="storybook-sealed-tag">
                          Volume Read ✓
                        </span>
                      )}
                    </div>

                    <div className="storybook-recto-content">
                      <h3 className="storybook-spread-title">
                        {activeSpread.title}
                      </h3>
                      <div
                        className="storybook-ornament-rule"
                        aria-hidden="true"
                      />

                      <p className="storybook-prose storybook-prose-lead">
                        {activeSpread.paragraphs[0]}
                      </p>
                      <p className="storybook-prose">
                        {activeSpread.paragraphs[1]}
                      </p>

                      <blockquote className="storybook-quote">
                        “{activeSpread.quote}”
                      </blockquote>

                      {activeSpread.echoLinks &&
                        activeSpread.echoLinks.length > 0 && (
                          <div className="storybook-echoes">
                            <span className="storybook-echoes-label">
                              Echoes in the Third Age
                            </span>
                            <div className="crosslink-row">
                              {activeSpread.echoLinks.map((link) => (
                                <button
                                  key={link.label}
                                  type="button"
                                  className="crosslink-chip"
                                  onClick={() => handleEchoJump(link)}
                                >
                                  {link.label} →
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                    </div>

                    <div className="storybook-leaf-folio">
                      <span>Recto · Folio {spreadIndex * 2 + 2}</span>
                    </div>
                  </article>
                </div>

                <nav
                  className="storybook-turn-bar"
                  aria-label="Storybook page navigation"
                >
                  <button
                    type="button"
                    className="btn-secondary storybook-nav-btn"
                    disabled={isFirstSpread}
                    onClick={() => goToSpread(spreadIndex - 1)}
                  >
                    ← Previous
                  </button>

                  <div
                    className="storybook-spread-pills"
                    role="group"
                    aria-label="Jump to spread"
                  >
                    {activeVolume.spreads.map((sp, idx) => (
                      <button
                        key={sp.id}
                        type="button"
                        className={`storybook-spread-pill ${sp.yearTag ? "has-year" : ""} ${idx === spreadIndex ? "is-active" : ""}`.trim()}
                        aria-label={`Spread ${sp.roman}${sp.yearTag ? ` (${sp.yearTag})` : ""}: ${sp.title}`}
                        aria-current={idx === spreadIndex ? "page" : undefined}
                        title={`Spread ${sp.roman}${sp.yearTag ? ` · ${sp.yearTag}` : ""}: ${sp.title}`}
                        onClick={() => goToSpread(idx)}
                      >
                        <span className="storybook-pill-roman">{sp.roman}</span>
                        {sp.yearTag && (
                          <span className="storybook-pill-year">
                            {sp.yearTag}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>

                  {isLastSpread ? (
                    nextVolume ? (
                      <button
                        type="button"
                        className="btn-primary storybook-nav-btn"
                        onClick={() => openVolume(nextVolume.id)}
                      >
                        Next Tale: Vol. {nextVolume.roman} →
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn-primary storybook-nav-btn"
                        onClick={returnToShelf}
                      >
                        Return to Shelf ✓
                      </button>
                    )
                  ) : (
                    <button
                      type="button"
                      className="btn-primary storybook-nav-btn"
                      onClick={() => goToSpread(spreadIndex + 1)}
                    >
                      Turn Page →
                    </button>
                  )}
                </nav>
              </div>
            </div>
          </>
        ) : (
          <>
            <header className="storybook-header">
              <div className="storybook-title-row">
                <span className="storybook-crest" aria-hidden="true">
                  <StorybookIcon size={20} />
                </span>
                <div className="storybook-title-stack">
                  <p className="drawer-eyebrow">
                    Lost Lore Beyond the Third Age · First &amp; Second Age
                    Anthology
                  </p>
                  <h2 className="storybook-title">Illuminated Storybook</h2>
                  <p className="storybook-subtitle">
                    Eight watercolored folios spanning Valinor, Beleriand, and
                    the lost Second Age
                  </p>
                </div>
              </div>

              <div className="storybook-shelf-header-actions">
                <span className="storybook-read-counter">
                  {completedCount} / {totalVolumes} Volumes Read
                </span>
                <button
                  ref={closeBtnRef}
                  type="button"
                  className="close-btn"
                  onClick={onClose}
                  aria-label="Close Illuminated Storybook"
                >
                  <CloseIcon size={12} />
                </button>
              </div>
            </header>

            <div ref={shelfBodyRef} className="storybook-shelf-body">
              <div
                className="storybook-era-filter-bar"
                role="group"
                aria-label="Filter library by age"
              >
                {(
                  [
                    {
                      id: "all" as const,
                      label: `All Ages (${totalVolumes})`,
                    },
                    {
                      id: "first-age" as const,
                      label: `First Age · Elder Days (${eraVolumeCounts["first-age"]})`,
                    },
                    {
                      id: "second-age" as const,
                      label: `Second Age · Lost Lore (${eraVolumeCounts["second-age"]})`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`storybook-era-filter-btn ${shelfFilter === tab.id ? "is-active" : ""}`.trim()}
                    aria-pressed={shelfFilter === tab.id}
                    onClick={() => setShelfFilter(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="storybook-shelf-sections">
                {visibleShelfSections.map((section) => {
                  const sectionVolumes: StorybookVolume[] =
                    STORYBOOK_VOLUMES.filter((v) => v.era === section.era);
                  const sectionRead = sectionVolumes.filter((v) =>
                    progress.completed.includes(v.id),
                  ).length;

                  return (
                    <section
                      key={section.era}
                      className="storybook-shelf-section"
                      aria-label={section.title}
                    >
                      <div className="storybook-shelf-section-head">
                        <div className="storybook-shelf-section-copy">
                          <span className="storybook-shelf-section-eyebrow">
                            Shelf {section.roman} · {section.span}
                          </span>
                          <h3 className="storybook-shelf-section-title">
                            {section.title}
                          </h3>
                          <p className="storybook-shelf-section-desc">
                            {section.description}
                          </p>
                        </div>
                        <span className="storybook-shelf-section-count">
                          {sectionRead} / {sectionVolumes.length} Read
                        </span>
                      </div>

                      <div className="storybook-shelf-grid">
                        {sectionVolumes.map((volume) => {
                          const coverPlate = getChronicleIllustration(
                            volume.coverIllustrationKind,
                            volume.coverIllustrationId,
                          );
                          const isCompleted = progress.completed.includes(
                            volume.id,
                          );
                          const bookmarkIdx = Object.hasOwn(
                            progress.bookmarks,
                            volume.id,
                          )
                            ? progress.bookmarks[volume.id]
                            : undefined;
                          const bookmarkedSpread =
                            !isCompleted &&
                            typeof bookmarkIdx === "number" &&
                            Number.isInteger(bookmarkIdx) &&
                            bookmarkIdx > 0
                              ? volume.spreads[bookmarkIdx]
                              : undefined;
                          const hasMidBookmark = Boolean(bookmarkedSpread);
                          const totalRoman =
                            volume.spreads[volume.spreads.length - 1]?.roman ??
                            "VI";
                          const statusLabel = isCompleted
                            ? "Read ✓"
                            : bookmarkedSpread
                              ? `Spread ${bookmarkedSpread.roman} / ${totalRoman}`
                              : "Begin Tale";

                          return (
                            <button
                              key={volume.id}
                              type="button"
                              className={`storybook-cover-card ${isCompleted ? "is-completed" : ""}`.trim()}
                              data-palette={volume.palette}
                              onClick={() => openVolume(volume.id)}
                            >
                              <span
                                className="storybook-cover-spine"
                                aria-hidden="true"
                              />
                              <div className="storybook-cover-inner">
                                <div className="storybook-cover-top">
                                  <span className="storybook-cover-vol">
                                    Vol. {volume.roman}
                                  </span>
                                  <span className="storybook-cover-era">
                                    {volume.eraLabel}
                                  </span>
                                </div>

                                {coverPlate && (
                                  <div className="storybook-cover-plate">
                                    <img
                                      src={coverPlate.src}
                                      alt={coverPlate.alt}
                                      className="storybook-cover-img"
                                      loading="lazy"
                                      decoding="async"
                                    />
                                  </div>
                                )}

                                <div className="storybook-cover-meta">
                                  <h3 className="storybook-cover-title">
                                    {volume.title}
                                  </h3>
                                  <p className="storybook-cover-subtitle">
                                    {volume.subtitle}
                                  </p>
                                </div>

                                <div className="storybook-cover-foot">
                                  <span className="storybook-cover-epigraph">
                                    “{volume.epigraph}”
                                  </span>
                                  <span
                                    className={`storybook-cover-status ${isCompleted ? "is-completed" : hasMidBookmark ? "is-bookmarked" : ""}`.trim()}
                                  >
                                    {statusLabel}
                                  </span>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </ModalDialog>

      <IllustrationLightbox
        open={Boolean(lightboxPlate)}
        eyebrow={lightboxPlate?.eyebrow ?? ""}
        title={lightboxPlate?.title ?? ""}
        illustration={lightboxPlate?.illustration}
        onClose={() => setLightboxPlate(null)}
      />
    </>
  );
}
