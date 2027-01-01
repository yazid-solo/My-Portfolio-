"use client";

import React, { useRef } from "react";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";

interface HorizontalScrollExhibitionProps {
  id?: string;
  sectionKey: string;
  className?: string;
  style?: React.CSSProperties;
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  headerRight?: React.ReactNode;
  belowHeader?: React.ReactNode;
  afterRunway?: React.ReactNode;
  bgDecor?: React.ReactNode;
  itemCount: number;
  cardWidth?: "wide" | "medium" | "compact";
  hintDesktop: string;
  hintMobile: string;
  prevAriaLabel: string;
  nextAriaLabel: string;
  showHud?: boolean;
  trackId?: string;
  children: React.ReactNode;
}

/**
 * Reusable 4D Editorial Horizontal Scroll Exhibition Wrapper.
 * - Desktop (`>= 1024px`, fine pointer): scroll-driven vertical-to-horizontal pinned track
 *   managed by `src/lib/horizontalScroll.ts` (pure GPU `translate3d`, 0 React re-renders).
 * - Mobile, Tablet & Reduced Motion: silky native CSS Scroll-Snap swipe rail with 44x44px
 *   tactile Prev/Next controls and synchronized GPU hairline progress bar.
 */
export default function HorizontalScrollExhibition({
  id,
  sectionKey,
  className = "",
  style,
  eyebrow,
  title,
  subtitle,
  headerRight,
  belowHeader,
  afterRunway,
  bgDecor,
  itemCount,
  cardWidth = "medium",
  hintDesktop,
  hintMobile,
  prevAriaLabel,
  nextAriaLabel,
  showHud = true,
  trackId,
  children,
}: HorizontalScrollExhibitionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const animRafRef = useRef(0);
  const smoothScrollTo = useSmoothScroll();

  const totalPadded = String(Math.max(1, itemCount)).padStart(2, "0");

  const animateNativeScrollLeft = (viewport: HTMLElement, targetLeft: number) => {
    if (animRafRef.current) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = 0;
    }
    const maxLeft = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    const clampedTarget = Math.min(maxLeft, Math.max(0, targetLeft));
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      viewport.scrollLeft = clampedTarget;
      return;
    }
    const startLeft = viewport.scrollLeft;
    const dist = clampedTarget - startLeft;
    if (Math.abs(dist) < 2) return;
    const startTime = performance.now();
    const duration = 380;

    const tick = (now: number) => {
      const p = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      viewport.scrollLeft = startLeft + dist * ease;
      if (p < 1) {
        animRafRef.current = requestAnimationFrame(tick);
      } else {
        animRafRef.current = 0;
      }
    };
    animRafRef.current = requestAnimationFrame(tick);
  };

  const stepBy = (dir: -1 | 1) => {
    const sec = sectionRef.current;
    const viewport = viewportRef.current;
    if (!sec || !viewport || itemCount <= 1) return;

    const mode = sec.getAttribute("data-hscroll-mode");
    const currentIdx = Number.parseInt(sec.dataset.hsActiveIdx || "0", 10) || 0;
    const nextIdx = Math.min(itemCount - 1, Math.max(0, currentIdx + dir));
    if (nextIdx === currentIdx) return;

    if (mode === "pinned") {
      const runway = sec.querySelector<HTMLElement>("[data-hscroll-runway]");
      const liveRunwayTop = runway
        ? runway.getBoundingClientRect().top + window.scrollY
        : Number.parseFloat(sec.dataset.hsRunwayTop || "0");
      const liveScrollRange = runway
        ? Math.max(0, runway.offsetHeight - window.innerHeight)
        : Number.parseFloat(sec.dataset.hsScrollRange || "0");
      if (liveScrollRange > 0) {
        const targetY = Math.round(liveRunwayTop + (nextIdx / (itemCount - 1)) * liveScrollRange);
        smoothScrollTo(targetY, { duration: 0.72 });
        return;
      }
    }

    const firstCard = viewport.querySelector<HTMLElement>("[data-hscroll-card]");
    const stride = firstCard ? firstCard.offsetWidth + 22 : Math.round(viewport.clientWidth * 0.8);
    animateNativeScrollLeft(viewport, viewport.scrollLeft + dir * stride);
  };

  return (
    <section
      id={id}
      ref={sectionRef}
      data-hscroll-section={sectionKey}
      className={`hscroll-section pinned-section-shell ${className}`.trim()}
      style={style}
    >
      {bgDecor && (
        <div className="pinned-bg-clip" aria-hidden="true">
          {bgDecor}
        </div>
      )}

      <div className="hscroll-runway" data-hscroll-runway="">
        <div className="hscroll-sticky" data-hscroll-sticky="">
          <div className="container hscroll-header-wrap">
            <div className="hscroll-header-row">
              <div className="hscroll-heading-col">
                {eyebrow}
                {title}
                {subtitle}
              </div>

              {(headerRight || (showHud && itemCount > 1)) && (
                <div className="hscroll-controls-col">
                  {headerRight}
                  {showHud && itemCount > 1 && (
                    <div className="hscroll-hud-bar">
                      <span className="hscroll-counter" aria-live="off">
                        <span data-hscroll-current="">01</span>
                        <span className="hscroll-counter-sep" aria-hidden="true">/</span>
                        <span data-hscroll-total="">{totalPadded}</span>
                      </span>
                      <div className="hscroll-btn-group">
                        <button
                          type="button"
                          className="hscroll-nav-btn"
                          data-hscroll-prev=""
                          aria-label={prevAriaLabel}
                          onClick={() => stepBy(-1)}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <polyline points="15 18 9 12 15 6" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          className="hscroll-nav-btn"
                          data-hscroll-next=""
                          aria-label={nextAriaLabel}
                          onClick={() => stepBy(1)}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <polyline points="9 18 15 12 9 6" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            {belowHeader}
          </div>

          <div
            ref={viewportRef}
            className="hscroll-viewport"
            data-hscroll-viewport=""
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                e.preventDefault();
                stepBy(1);
              } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                stepBy(-1);
              }
            }}
          >
            <div
              id={trackId}
              className={`hscroll-track hscroll-track-${cardWidth}`}
              data-hscroll-track=""
            >
              {children}
            </div>
          </div>

          <div className="container hscroll-footer-hud">
            <div className="hscroll-rail" aria-hidden="true">
              <span className="hscroll-rail-fill" data-hscroll-progress="" />
            </div>
            <div className="hscroll-hint-row" aria-hidden="true">
              <span className="hscroll-hint hscroll-hint-desktop">{hintDesktop}</span>
              <span className="hscroll-hint hscroll-hint-mobile">{hintMobile}</span>
            </div>
          </div>
        </div>
      </div>

      {afterRunway && (
        <div className="container" style={{ position: "relative", zIndex: 2 }}>
          {afterRunway}
        </div>
      )}
    </section>
  );
}
