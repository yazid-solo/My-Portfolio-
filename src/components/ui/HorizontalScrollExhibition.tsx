"use client";

import React, { useEffect, useRef } from "react";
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
  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startScrollLeft: number;
    startScrollY: number;
    mode: "pinned" | "native";
    runwayTop: number;
    scrollRange: number;
    maxX: number;
  } | null>(null);
  const suppressClickRef = useRef(false);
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

  // Interactive horizontal mouse-drag scrubbing (works seamlessly in BOTH pinned desktop & native modes)
  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("a, button")) return;
    const sec = sectionRef.current;
    const viewport = viewportRef.current;
    if (!sec || !viewport) return;

    const mode = sec.getAttribute("data-hscroll-mode") === "pinned" ? "pinned" : "native";
    const runway = sec.querySelector<HTMLElement>("[data-hscroll-runway]");
    const runwayTop = runway
      ? runway.getBoundingClientRect().top + window.scrollY
      : Number.parseFloat(sec.dataset.hsRunwayTop || "0");
    const scrollRange = runway
      ? Math.max(0, runway.offsetHeight - window.innerHeight)
      : Number.parseFloat(sec.dataset.hsScrollRange || "0");
    const maxX = Number.parseFloat(sec.dataset.hsMaxX || "0") || Math.max(0, viewport.scrollWidth - viewport.clientWidth);

    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startScrollLeft: viewport.scrollLeft,
      startScrollY: window.scrollY,
      mode,
      runwayTop,
      scrollRange,
      maxX,
    };
    suppressClickRef.current = false;
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || !drag.active) return;
    const dx = e.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) < 6) return;

    if (!drag.moved) {
      drag.moved = true;
      suppressClickRef.current = true;
      viewportRef.current?.setAttribute("data-hscroll-dragging", "true");
      try {
        viewportRef.current?.setPointerCapture(e.pointerId);
      } catch {
        // Ignore pointer capture errors on synthetic events
      }
    }

    if (drag.mode === "pinned" && drag.scrollRange > 0 && drag.maxX > 0) {
      const ratio = drag.scrollRange / drag.maxX;
      const nextY = Math.max(
        drag.runwayTop,
        Math.min(drag.runwayTop + drag.scrollRange, drag.startScrollY - dx * ratio)
      );
      smoothScrollTo(nextY, { immediate: true, offset: 0 });
    } else if (viewportRef.current) {
      viewportRef.current.scrollLeft = drag.startScrollLeft - dx;
    }
  };

  const finishViewportDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag) return;
    dragStateRef.current = null;
    viewportRef.current?.removeAttribute("data-hscroll-dragging");
    if (drag.moved) {
      try {
        viewportRef.current?.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    }
  };

  const handleViewportClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  // Non-passive wheel handler:
  // - In `pinned` mode: maps horizontal trackpad 2-finger swipes / Shift+Wheel (`deltaX`) directly onto the pinned horizontal runway.
  // - In `native` fallback on fine-pointer desktop (narrow/short windows): converts vertical wheel into horizontal card browsing,
  //   releasing cleanly at left/right boundaries.
  useEffect(() => {
    const viewport = viewportRef.current;
    const sec = sectionRef.current;
    if (!viewport || !sec) return;
    const onWheel = (e: WheelEvent) => {
      if (window.matchMedia("(pointer: coarse)").matches) return;
      const mode = sec.getAttribute("data-hscroll-mode");

      if (mode === "pinned") {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 1) return;
        const runway = sec.querySelector<HTMLElement>("[data-hscroll-runway]");
        const runwayTop = runway
          ? runway.getBoundingClientRect().top + window.scrollY
          : Number.parseFloat(sec.dataset.hsRunwayTop || "0");
        const scrollRange = runway
          ? Math.max(0, runway.offsetHeight - window.innerHeight)
          : Number.parseFloat(sec.dataset.hsScrollRange || "0");
        const maxX = Number.parseFloat(sec.dataset.hsMaxX || "0");
        if (scrollRange <= 0 || maxX <= 0) return;

        const atStart = window.scrollY <= runwayTop + 1 && e.deltaX < 0;
        const atEnd = window.scrollY >= runwayTop + scrollRange - 1 && e.deltaX > 0;
        if (atStart || atEnd) return;

        e.preventDefault();
        const nextY = Math.max(
          runwayTop,
          Math.min(runwayTop + scrollRange, window.scrollY + e.deltaX * (scrollRange / maxX))
        );
        smoothScrollTo(nextY, { immediate: true, offset: 0 });
        return;
      }

      if (mode !== "native") return;
      const maxLeft = viewport.scrollWidth - viewport.clientWidth;
      if (maxLeft <= 4) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const atStart = viewport.scrollLeft <= 1 && e.deltaY < 0;
      const atEnd = viewport.scrollLeft >= maxLeft - 1 && e.deltaY > 0;
      if (atStart || atEnd) return;
      e.preventDefault();
      viewport.scrollLeft += e.deltaY;
    };
    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      viewport.removeEventListener("wheel", onWheel);
      if (animRafRef.current) {
        cancelAnimationFrame(animRafRef.current);
        animRafRef.current = 0;
      }
    };
  }, [smoothScrollTo]);

  const handleRailClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const sec = sectionRef.current;
    const viewport = viewportRef.current;
    if (!sec || !viewport) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));

    if (sec.getAttribute("data-hscroll-mode") === "pinned") {
      const runway = sec.querySelector<HTMLElement>("[data-hscroll-runway]");
      const runwayTop = runway
        ? runway.getBoundingClientRect().top + window.scrollY
        : Number.parseFloat(sec.dataset.hsRunwayTop || "0");
      const scrollRange = runway
        ? Math.max(0, runway.offsetHeight - window.innerHeight)
        : Number.parseFloat(sec.dataset.hsScrollRange || "0");
      if (scrollRange > 0) {
        smoothScrollTo(Math.round(runwayTop + frac * scrollRange), { duration: 0.65 });
      }
      return;
    }

    const maxLeft = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    animateNativeScrollLeft(viewport, frac * maxLeft);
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
            onPointerDown={handleViewportPointerDown}
            onPointerMove={handleViewportPointerMove}
            onPointerUp={finishViewportDrag}
            onPointerCancel={finishViewportDrag}
            onClickCapture={handleViewportClickCapture}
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
            <div className="hscroll-rail" onClick={handleRailClick} aria-hidden="true">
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
