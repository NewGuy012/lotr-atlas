import { useEffect, useRef, useState } from "react";
import { getChronicleIllustration, getEntityIllustration } from "../data/illustrations.ts";
import {
  NUMENOREAN_HEIRLOOMS,
  NUMENOR_CHAPTERS,
  NUMENOR_MAP_PLATE,
  ROYAL_LINEAGE,
} from "../data/numenor.ts";
import type {
  EntityIllustration,
  LineageMilestone,
  NumenorTabId,
  Selection,
  TimelineEraId,
} from "../data/types.ts";
import { useModalEscape } from "../hooks/useModalEscape.ts";
import { CloseIcon, NumenorStarIcon, TimelineClockIcon } from "./Heraldry.tsx";
import { IllustrationLightbox } from "./IllustrationLightbox.tsx";
import { ModalDialog } from "./ModalDialog.tsx";

interface NumenorModalProps {
  open: boolean;
  activeTab: NumenorTabId;
  initialPlateId?: string | null;
  onSelectTab: (tab: NumenorTabId) => void;
  onSelectEntity: (selection: NonNullable<Selection>) => void;
  onOpenTimeline: (eraId: TimelineEraId) => void;
  onClose: () => void;
}

interface LightboxPlateState {
  eyebrow: string;
  title: string;
  illustration: EntityIllustration;
}

function resolveLandmarkPlate(illustrationId?: string | null): LightboxPlateState | null {
  if (!illustrationId) return null;
  const landmark = NUMENOR_MAP_PLATE.landmarks.find((lm) => lm.illustrationId === illustrationId);
  const illustration = getChronicleIllustration("numenor", illustrationId);
  if (!landmark || !illustration) return null;
  return {
    eyebrow: landmark.eyebrow ?? "Star-Isle Landmark · Westernesse",
    title: landmark.title ?? landmark.name,
    illustration,
  };
}

export function NumenorModal({
  open,
  activeTab,
  initialPlateId = null,
  onSelectTab,
  onSelectEntity,
  onOpenTimeline,
  onClose,
}: NumenorModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const historyTabRef = useRef<HTMLButtonElement | null>(null);
  const lineageTabRef = useRef<HTMLButtonElement | null>(null);
  const [lightboxPlate, setLightboxPlate] = useState<LightboxPlateState | null>(() =>
    open ? resolveLandmarkPlate(initialPlateId) : null,
  );
  const prevWasOpenRef = useRef(open);
  const prevInitialPlateRef = useRef(initialPlateId);
  const prevLightboxOpenRef = useRef(lightboxPlate !== null);

  useEffect(() => {
    const wasOpen = prevWasOpenRef.current;
    const prevPlate = prevInitialPlateRef.current;
    prevWasOpenRef.current = open;
    prevInitialPlateRef.current = initialPlateId;

    if (!open) {
      setLightboxPlate(null);
      return;
    }
    if (!wasOpen || initialPlateId !== prevPlate) {
      const preset = resolveLandmarkPlate(initialPlateId);
      if (preset) setLightboxPlate(preset);
    }
  }, [open, initialPlateId]);

  useEffect(() => {
    const wasLightboxOpen = prevLightboxOpenRef.current;
    prevLightboxOpenRef.current = lightboxPlate !== null;
    if (open && wasLightboxOpen && !lightboxPlate && typeof document !== "undefined") {
      const dialogRoot = bodyRef.current?.closest('[role="dialog"]');
      if (!dialogRoot?.contains(document.activeElement)) {
        closeBtnRef.current?.focus();
      }
    }
  }, [open, lightboxPlate]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [activeTab, open]);

  useModalEscape(
    open,
    () => {
      if (lightboxPlate) {
        setLightboxPlate(null);
        return;
      }
      onClose();
    },
    closeBtnRef,
    lightboxPlate === null,
  );

  if (!open) return null;

  const mapPlate = getChronicleIllustration("numenor", NUMENOR_MAP_PLATE.illustrationId);
  const arwenPlate = getEntityIllustration("character", "arwen");
  const jumpToEntity = (selection: NonNullable<Selection>) => {
    onClose();
    onSelectEntity(selection);
  };
  const jumpToTimeline = (eraId: TimelineEraId) => {
    onClose();
    onOpenTimeline(eraId);
  };

  const rootNodes = ROYAL_LINEAGE.filter((n) => n.branch === "root");
  const trunkNodes = ROYAL_LINEAGE.filter((n) => n.branch === "trunk");
  const arnorNodes = ROYAL_LINEAGE.filter((n) => n.branch === "arnor");
  const gondorNodes = ROYAL_LINEAGE.filter((n) => n.branch === "gondor");
  const reunitedNodes = ROYAL_LINEAGE.filter((n) => n.branch === "reunited");

  const renderLineageCard = (node: LineageMilestone) => {
    const plate =
      node.illustrationKind && node.illustrationId
        ? getChronicleIllustration(node.illustrationKind, node.illustrationId)
        : undefined;
    const isReunited = node.branch === "reunited";

    return (
      <article key={node.id} className={`lineage-card is-${node.branch}`}>
        <div className="lineage-card-top">
          <span className="lineage-dates-pill">{node.dates}</span>
          <span className="lineage-realm-pill">{node.realm}</span>
        </div>

        <h4 className="lineage-card-title">{node.name}</h4>
        <p className="lineage-card-epithet">{node.epithet}</p>

        {plate && (
          <div className={`lineage-plate-row ${isReunited && arwenPlate ? "is-pair" : ""}`}>
            <button
              type="button"
              className={`lineage-plate-btn is-${plate.framing}`}
              onClick={() =>
                setLightboxPlate({
                  eyebrow: `${node.dates} · ${node.realm}`,
                  title: node.name,
                  illustration: plate,
                })
              }
              aria-label={`Inspect illustration for ${node.name}`}
            >
              <img
                src={plate.src}
                alt={plate.alt}
                className="lineage-plate-img"
                loading="lazy"
                decoding="async"
              />
              <span className="folio-plate-zoom-hint" aria-hidden="true">
                Inspect
              </span>
            </button>

            {isReunited && arwenPlate && (
              <button
                type="button"
                className={`lineage-plate-btn is-${arwenPlate.framing}`}
                onClick={() =>
                  setLightboxPlate({
                    eyebrow: `${node.dates} · Queen of the Reunited Kingdom`,
                    title: "Arwen Undómiel",
                    illustration: arwenPlate,
                  })
                }
                aria-label="Inspect illustration for Arwen Undómiel"
              >
                <img
                  src={arwenPlate.src}
                  alt={arwenPlate.alt}
                  className="lineage-plate-img"
                  loading="lazy"
                  decoding="async"
                />
                <span className="folio-plate-zoom-hint" aria-hidden="true">
                  Inspect
                </span>
              </button>
            )}
          </div>
        )}

        <p className="lineage-card-summary">{node.summary}</p>
        <p className="numenor-bridge-callout">
          <strong>Bridge to the Third Age:</strong> {node.bridgeNote}
        </p>

        {node.links.length > 0 && (
          <div className="crosslink-row">
            {node.links.map((link) => (
              <button
                key={`${node.id}-${link.selection.kind}-${link.selection.id}`}
                type="button"
                className="crosslink-chip"
                onClick={() => jumpToEntity(link.selection)}
              >
                {link.label} →
              </button>
            ))}
          </div>
        )}
      </article>
    );
  };

  return (
    <>
      <ModalDialog
        label="Númenor & the Lineage of Kings"
        dialogClassName="numenor-dialog"
        onClose={onClose}
      >
        <header className="numenor-header">
          <div className="numenor-title-row">
            <span className="numenor-crest" aria-hidden="true">
              <NumenorStarIcon size={20} />
            </span>
            <div className="numenor-title-stack">
              <p className="drawer-eyebrow">Westernesse Prologue · Second Age Bridge</p>
              <h2 className="numenor-title">Númenor &amp; the Lineage of Kings</h2>
              <p className="numenor-subtitle">
                From the Star-Isle of Elenna beneath Belegaer to Aragorn II Elessar in the Third Age
              </p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="close-btn"
            onClick={onClose}
            aria-label="Close Númenor & Lineage Chronicle"
          >
            <CloseIcon size={12} />
          </button>
        </header>

        <div className="numenor-tablist" role="tablist" aria-label="Númenor Chronicle sections">
          <button
            ref={historyTabRef}
            type="button"
            role="tab"
            id="numenor-tab-history"
            tabIndex={activeTab === "history" ? 0 : -1}
            aria-selected={activeTab === "history"}
            aria-controls="numenor-panel-history"
            className={`numenor-tab-btn ${activeTab === "history" ? "is-active" : ""}`}
            onClick={() => onSelectTab("history")}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "End") {
                e.preventDefault();
                onSelectTab("lineage");
                lineageTabRef.current?.focus();
              }
            }}
          >
            <span className="numenor-tab-title">Rise &amp; Fall of Númenor</span>
            <span className="numenor-tab-meta">Star-Isle Map · {NUMENOR_CHAPTERS.length} Chapters</span>
          </button>
          <button
            ref={lineageTabRef}
            type="button"
            role="tab"
            id="numenor-tab-lineage"
            tabIndex={activeTab === "lineage" ? 0 : -1}
            aria-selected={activeTab === "lineage"}
            aria-controls="numenor-panel-lineage"
            className={`numenor-tab-btn ${activeTab === "lineage" ? "is-active" : ""}`}
            onClick={() => onSelectTab("lineage")}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "Home") {
                e.preventDefault();
                onSelectTab("history");
                historyTabRef.current?.focus();
              }
            }}
          >
            <span className="numenor-tab-title">Lineage of Kings</span>
            <span className="numenor-tab-meta">Elros to Aragorn</span>
          </button>
        </div>

        <div ref={bodyRef} className="numenor-body">
          {activeTab === "history" ? (
            <div
              id="numenor-panel-history"
              role="tabpanel"
              aria-labelledby="numenor-tab-history"
              className="numenor-panel-stack"
            >
              {mapPlate && (
                <section className="numenor-map-feature" aria-label={NUMENOR_MAP_PLATE.title}>
                  <figure className={`folio-plate is-${mapPlate.framing} numenor-map-plate`}>
                    <div className="numenor-map-stage">
                      <button
                        type="button"
                        className="folio-plate-trigger"
                        onClick={() =>
                          setLightboxPlate({
                            eyebrow: "Cartographic Plate · Westernesse",
                            title: NUMENOR_MAP_PLATE.title,
                            illustration: mapPlate,
                          })
                        }
                        aria-label={`Expand illustration: ${NUMENOR_MAP_PLATE.title}`}
                      >
                        <img
                          src={mapPlate.src}
                          alt={mapPlate.alt}
                          className="folio-plate-img"
                          decoding="async"
                        />
                        <span className="folio-plate-zoom-hint" aria-hidden="true">
                          Inspect Map Plate
                        </span>
                      </button>

                      {NUMENOR_MAP_PLATE.landmarks.map((lm) => {
                        if (!lm.markerClass || !lm.illustrationId) return null;
                        const plate = resolveLandmarkPlate(lm.illustrationId);
                        if (!plate) return null;
                        return (
                          <button
                            key={lm.name}
                            type="button"
                            className={`numenor-star-marker ${lm.markerClass}`}
                            onClick={() => setLightboxPlate(plate)}
                            aria-label={`Inspect ${plate.title}`}
                            title={plate.title}
                          >
                            <span className="numenor-star-marker-dot" aria-hidden="true" />
                            <span className="numenor-star-marker-label">
                              {lm.markerLabel ?? lm.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <figcaption className="folio-plate-caption">{mapPlate.caption}</figcaption>
                  </figure>

                  <div className="numenor-map-aside">
                    <p className="drawer-eyebrow">Cartographic Prologue</p>
                    <h3 className="numenor-map-title">{NUMENOR_MAP_PLATE.title}</h3>
                    <p className="numenor-map-subtitle">{NUMENOR_MAP_PLATE.subtitle}</p>
                    <ul className="numenor-landmarks-list">
                      {NUMENOR_MAP_PLATE.landmarks.map((lm) => {
                        const plate = resolveLandmarkPlate(lm.illustrationId);
                        return (
                          <li
                            key={lm.name}
                            className={`numenor-landmark-item ${plate ? "has-plate" : ""}`.trim()}
                          >
                            {plate ? (
                              <button
                                type="button"
                                className="numenor-landmark-btn"
                                onClick={() => setLightboxPlate(plate)}
                              >
                                <span className="numenor-landmark-head">
                                  <strong>{lm.name}</strong>
                                  <span className="numenor-landmark-cta">
                                    {lm.ctaLabel ?? `Inspect ${lm.name} →`}
                                  </span>
                                </span>
                                <span>{lm.note}</span>
                              </button>
                            ) : (
                              <>
                                <strong>{lm.name}</strong>
                                <span>{lm.note}</span>
                              </>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </section>
              )}

              <div className="numenor-chapters-grid">
                {NUMENOR_CHAPTERS.map((chapter) => {
                  const plate = getChronicleIllustration("numenor", chapter.illustrationId);
                  return (
                    <article key={chapter.id} className="numenor-chapter-card">
                      {plate && (
                        <figure className={`folio-plate is-${plate.framing}`}>
                          <button
                            type="button"
                            className="folio-plate-trigger"
                            onClick={() =>
                              setLightboxPlate({
                                eyebrow: `Chapter ${chapter.roman} · ${chapter.eraSpan}`,
                                title: chapter.title,
                                illustration: plate,
                              })
                            }
                            aria-label={`Expand illustration: ${chapter.title}`}
                          >
                            <img
                              src={plate.src}
                              alt={plate.alt}
                              className="folio-plate-img"
                              loading="lazy"
                              decoding="async"
                            />
                            <span className="folio-plate-zoom-hint" aria-hidden="true">
                              Inspect Plate
                            </span>
                          </button>
                          <figcaption className="folio-plate-caption">{plate.caption}</figcaption>
                        </figure>
                      )}

                      <div className="numenor-chapter-body">
                        <div className="numenor-chapter-meta">
                          <span className="numenor-chapter-roman">Chapter {chapter.roman}</span>
                          <span className="numenor-chapter-span">{chapter.eraSpan}</span>
                        </div>
                        <h3 className="numenor-chapter-title">{chapter.title}</h3>
                        <p className="numenor-chapter-subtitle">{chapter.subtitle}</p>
                        <p className="numenor-chapter-prose">{chapter.summary}</p>
                        <p className="numenor-bridge-callout">
                          <strong>Third Age Echo:</strong> {chapter.bridgeNote}
                        </p>
                        {chapter.quote && (
                          <blockquote className="folio-quote">“{chapter.quote}”</blockquote>
                        )}
                        {chapter.link && (
                          <div className="crosslink-row">
                            <button
                              type="button"
                              className="crosslink-chip"
                              onClick={() => jumpToEntity(chapter.link!.selection)}
                            >
                              {chapter.link.label}
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="numenor-footer-cta">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onSelectTab("lineage")}
                >
                  Trace the Lineage to Aragorn →
                </button>
                <button
                  type="button"
                  className="btn-secondary numenor-timeline-btn"
                  onClick={() => jumpToTimeline("last-alliance")}
                >
                  <TimelineClockIcon size={14} />
                  <span>Open Last Alliance Timeline</span>
                </button>
              </div>
            </div>
          ) : (
            <div
              id="numenor-panel-lineage"
              role="tabpanel"
              aria-labelledby="numenor-tab-lineage"
              className="numenor-panel-stack"
            >
              <section className="numenor-heirlooms-section" aria-label="Heirlooms of Westernesse">
                <div className="numenor-section-head">
                  <h3>Heirlooms Carried Out of Westernesse</h3>
                  <span>Five tokens of the Faithful preserved into the Third Age</span>
                </div>
                <div className="numenor-heirlooms-grid">
                  {NUMENOREAN_HEIRLOOMS.map((item) => (
                    <article key={item.id} className="numenor-heirloom-card">
                      <h4>{item.name}</h4>
                      <p className="numenor-heirloom-origin">{item.origin}</p>
                      <p className="numenor-heirloom-fate">{item.thirdAgeFate}</p>
                      {item.link && (
                        <button
                          type="button"
                          className="crosslink-chip"
                          onClick={() => jumpToEntity(item.link!)}
                        >
                          Inspect in Third Age →
                        </button>
                      )}
                    </article>
                  ))}
                </div>
              </section>

              <section className="numenor-lineage-flow" aria-label="Lineage of Kings from Elros to Aragorn">
                <div className="numenor-section-head">
                  <h3>The Sundered Crown Reunited</h3>
                  <span>From Elros Tar-Minyatur &amp; Elendil across Arnor and Gondor to King Elessar</span>
                </div>

                <div className="lineage-band-stack">
                  {rootNodes.map(renderLineageCard)}
                </div>

                <div className="lineage-stem" aria-hidden="true" />

                <div className="lineage-band-stack">
                  {trunkNodes.map(renderLineageCard)}
                </div>

                <div className="lineage-fork-bar" aria-hidden="true" />

                <div className="lineage-split">
                  <div className="lineage-column is-arnor">
                    <div className="lineage-column-banner">
                      <span className="lineage-column-eyebrow">Northern Line · Line of Isildur</span>
                      <h4>Kings of Arnor &amp; Dúnedain Rangers</h4>
                    </div>
                    <div className="lineage-column-cards">{arnorNodes.map(renderLineageCard)}</div>
                  </div>

                  <div className="lineage-column is-gondor">
                    <div className="lineage-column-banner">
                      <span className="lineage-column-eyebrow">Southern Line · Line of Anárion</span>
                      <h4>Kings of Gondor &amp; Ruling Stewards</h4>
                    </div>
                    <div className="lineage-column-cards">{gondorNodes.map(renderLineageCard)}</div>
                  </div>
                </div>

                <div className="lineage-converge-bar" aria-hidden="true" />

                <div className="lineage-band-stack">
                  {reunitedNodes.map(renderLineageCard)}
                </div>
              </section>

              <div className="numenor-footer-cta">
                <button
                  type="button"
                  className="btn-primary numenor-timeline-btn"
                  onClick={() => jumpToTimeline("kings-peace")}
                >
                  <TimelineClockIcon size={14} />
                  <span>Open King&apos;s Peace Timeline</span>
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onSelectTab("history")}
                >
                  ← Back to Rise &amp; Fall of Númenor
                </button>
              </div>
            </div>
          )}
        </div>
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
