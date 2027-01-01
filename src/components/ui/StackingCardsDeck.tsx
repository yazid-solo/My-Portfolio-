"use client";

import React, { Fragment } from "react";
import Link from "next/link";
import { CheckIcon, MapPinIcon } from "@/components/Icons";
import CascadeText from "@/components/ui/CascadeText";

export interface StackingDeckAction {
  label: string;
  href: string;
  external?: boolean;
  icon?: "arrow" | "map";
}

export interface StackingDeckItem {
  /** Stable DOM anchor ID used by PinnedStageMonitor & Lenis smoothScrollTo */
  id: string;
  /** Top-left mono label (e.g. "PILAR 01", "PRINSIP 01", "2025 – 2026") */
  label: string;
  /** Editorial mono subtitle above card title */
  subtitle: string;
  /** Card display heading */
  title: string;
  /** Concise body copy (optional if bullets are provided) */
  description?: string;
  /** Verified structured bullet list (used on Resume Experience deck) */
  bullets?: string[];
  /** Skill / capability badges */
  tags?: string[];
  /** Optional secondary pill next to label (e.g. employment type) */
  badge?: string;
  /** Atmospheric background image URL */
  imageUrl?: string;
  /** Signature accent color for top edge strip, ghost index, label, and accent rule */
  accentColor: string;
  /** Optional radial ambient glow color */
  glowColor?: string;
  /** Optional trusted static SVG icon markup */
  iconSvg?: string;
  /** Subtitle synced to PinnedStageMonitor live readout */
  pinSub?: string;
  /** Optional editorial link CTA (internal Next Link or safe external link) */
  action?: StackingDeckAction;
}

interface StackingCardsDeckProps {
  /** Unique deck identifier for data-stack-deck */
  deckId: string;
  /** Preserves existing DOM IDs (e.g. highlights-grid, values-grid, experience-list) */
  id?: string;
  /** Ordered items rendered as a 3D/4D sticky stacking card deck */
  items: StackingDeckItem[];
  /** Layout variant tailored to editorial copy vs multi-bullet experience records */
  variant?: "editorial" | "experience";
  /** Accessible group label prefix (e.g. "Pilar" / "Pillar") */
  itemRoleLabel?: string;
}

const UNSPLASH_WIDTH_RE = /([?&])w=\d+/;
const UNSPLASH_QUALITY_RE = /([?&])q=\d+/;

function getResponsiveCardImage(rawUrl: string): { src: string; srcSet?: string; sizes?: string } {
  if (!rawUrl.includes("images.unsplash.com")) {
    return { src: rawUrl };
  }
  const withWidth = (w: number) => {
    let u = UNSPLASH_WIDTH_RE.test(rawUrl)
      ? rawUrl.replace(UNSPLASH_WIDTH_RE, `$1w=${w}`)
      : `${rawUrl}${rawUrl.includes("?") ? "&" : "?"}w=${w}`;
    u = UNSPLASH_QUALITY_RE.test(u)
      ? u.replace(UNSPLASH_QUALITY_RE, "$1q=75")
      : `${u}&q=75`;
    if (!u.includes("auto=format")) u += "&auto=format";
    if (!u.includes("fit=crop")) u += "&fit=crop";
    return u;
  };
  return {
    src: withWidth(720),
    srcSet: `${withWidth(480)} 480w, ${withWidth(680)} 680w, ${withWidth(840)} 840w`,
    sizes: "(max-width: 640px) 92vw, (max-width: 1024px) 84vw, 790px",
  };
}

/**
 * Reusable 3D/4D Scroll-Driven Stacking Cards Deck (Zero Duplication, Pure GPU)
 *
 * - Driven by `src/lib/stackingCards.ts` on the shared `scrollBus` + `resizeBus` pipeline (0 extra dependencies).
 * - Non-sticky `.stack-card-sentinel` anchors guarantee exact Lenis click-to-jump and `pinnedSections.ts` sync.
 * - Integrates seamlessly with centralized desktop `spotlightCards.ts` 4D optical perimeter lighting.
 */
export default function StackingCardsDeck({
  deckId,
  id,
  items,
  variant = "editorial",
  itemRoleLabel = "Card",
}: StackingCardsDeckProps) {
  const total = items.length;
  const totalPadded = String(total).padStart(2, "0");

  return (
    <div
      id={id}
      className={`pinned-track-col stack-cards-track stack-variant-${variant}`}
      data-stack-deck={deckId}
      style={{ ["--stack-total" as string]: total }}
    >
      {items.map((item, i) => {
        const idxPadded = String(i + 1).padStart(2, "0");
        const accent = item.accentColor || "#00d4ff";
        const glow = item.glowColor || `${accent}44`;
        // Cap visible sticky offset progression cleanly so even 9-card decks keep generous card height on laptops & phones
        const desktopStep = total <= 4 ? 16 : 11;
        const mobileStep = total <= 4 ? 11 : 8;
        const cappedDesktopOffset = Math.min(i, 8) * desktopStep;
        const cappedMobileOffset = Math.min(i, 5) * mobileStep;

        return (
          <Fragment key={item.id}>
            {/* Non-sticky natural-flow anchor for exact Lenis jump & pinnedSections progress sync */}
            <div
              id={item.id}
              className="stack-card-sentinel"
              data-pin-step={String(i)}
              data-pin-title={item.title}
              data-pin-sub={item.pinSub ?? item.subtitle}
              data-pin-accent={accent}
              data-stack-sentinel={String(i)}
              aria-hidden="true"
            />

            <div
              className="stack-card-slot"
              data-stack-slot={String(i)}
              role="group"
              aria-label={`${itemRoleLabel} ${idxPadded} / ${totalPadded}: ${item.title}`}
              style={
                {
                  ["--stack-i" as string]: i,
                  ["--stack-offset-d" as string]: `${cappedDesktopOffset}px`,
                  ["--stack-offset-m" as string]: `${cappedMobileOffset}px`,
                  zIndex: i + 1,
                } as React.CSSProperties
              }
            >
              <article
                className="stack-card-article"
                data-stack-card={String(i)}
                style={
                  {
                    ["--card-accent" as string]: accent,
                    ["--card-glow" as string]: glow,
                  } as React.CSSProperties
                }
              >
                {/* Full-bleed atmospheric photography with GPU dolly entrance */}
                <div className="stack-card-bg" aria-hidden="true">
                  {item.imageUrl && (() => {
                    const imgAttrs = getResponsiveCardImage(item.imageUrl);
                    return (
                      <div className="stack-card-media" data-stack-media="">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imgAttrs.src}
                          srcSet={imgAttrs.srcSet}
                          sizes={imgAttrs.sizes}
                          width={800}
                          height={600}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="stack-card-img"
                          ref={(img) => {
                            if (img && img.complete && img.naturalWidth > 0) {
                              img.style.opacity = "1";
                            }
                          }}
                          onLoad={(e) => {
                            e.currentTarget.style.opacity = "1";
                          }}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      </div>
                    );
                  })()}
                  <div className="stack-card-vignette" />
                  <div className="stack-card-grid-tex" />
                  <div className="stack-card-bloom" />
                </div>

                {/* Signature 3px luminous top edge strip (visible as fanned colored strata while stacked!) */}
                <div className="stack-card-top-strip" aria-hidden="true" />

                {/* Decorative giant outlined Ghost Index (01..09) */}
                <div className="stack-card-ghost-idx" aria-hidden="true">
                  {idxPadded}
                </div>

                {/* Decorative vertical edge counter (01 / 09) */}
                <div className="stack-card-vcount" aria-hidden="true">
                  <span>{idxPadded} / {totalPadded}</span>
                </div>

                {/* Card Foreground Content */}
                <div className="stack-card-inner" data-stack-body="">
                  {/* Top Meta Bar: Glowing Dot + Mono Label + Optional Badge + 3D Icon Tile */}
                  <div className="stack-card-head">
                    <div className="stack-card-label-row">
                      <span className="stack-card-dot" aria-hidden="true" />
                      <span className="stack-card-label">{item.label}</span>
                      {item.badge && (
                        <span className="stack-card-type-pill">{item.badge}</span>
                      )}
                    </div>

                    {item.iconSvg && (
                      <div className="stack-card-icon-tile" aria-hidden="true">
                        <span
                          className="stack-card-icon-svg"
                          dangerouslySetInnerHTML={{ __html: item.iconSvg }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Bottom Editorial Copy Stage */}
                  <div className="stack-card-copy">
                    <p className="stack-card-sub">{item.subtitle}</p>
                    <h3 className="stack-card-title">{item.title}</h3>

                    {item.description && (
                      <div className="stack-card-desc-row">
                        <span className="stack-card-rule" aria-hidden="true" />
                        <p className="stack-card-desc">{item.description}</p>
                      </div>
                    )}

                    {item.bullets && item.bullets.length > 0 && (
                      <ul className="stack-card-bullets">
                        {item.bullets.map((bullet, bi) => (
                          <li key={bi} className="stack-card-bullet">
                            <span className="stack-card-bullet-ico" aria-hidden="true">
                              <CheckIcon size={14} />
                            </span>
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {(item.tags?.length || item.action) && (
                      <div className="stack-card-foot">
                        {item.tags && item.tags.length > 0 && (
                          <div className="stack-card-tags">
                            {item.tags.map((tag, ti) => (
                              <span key={ti} className="stack-card-tag">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {item.action &&
                          (item.action.external ? (
                            <a
                              href={item.action.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="stack-card-cta"
                            >
                              {item.action.icon === "map" && (
                                <MapPinIcon size={13} strokeWidth={2.2} />
                              )}
                              <CascadeText text={item.action.label} variant="tight" />
                              <svg
                                width="22"
                                height="10"
                                viewBox="0 0 28 10"
                                fill="none"
                                aria-hidden="true"
                                className="stack-card-cta-arrow"
                              >
                                <path
                                  d="M0 5h26M22 1l4 4-4 4"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </a>
                          ) : (
                            <Link href={item.action.href} className="stack-card-cta">
                              <CascadeText text={item.action.label} variant="tight" />
                              <svg
                                width="22"
                                height="10"
                                viewBox="0 0 28 10"
                                fill="none"
                                aria-hidden="true"
                                className="stack-card-cta-arrow"
                              >
                                <path
                                  d="M0 5h26M22 1l4 4-4 4"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </Link>
                          ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Pure-GPU progressive depth shade veil (modulated as newer cards stack over this card) */}
                <div className="stack-card-veil" data-stack-veil="" aria-hidden="true" />
              </article>
            </div>
          </Fragment>
        );
      })}
    </div>
  );
}
