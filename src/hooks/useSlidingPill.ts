"use client";

import { useCallback, useEffect, useRef } from "react";

interface UseSlidingPillOptions {
  containerRef: React.RefObject<HTMLElement | null>;
  pillRef: React.RefObject<HTMLElement | null>;
  activeKey: string;
  deps?: readonly unknown[];
}

/**
 * Shared zero-re-render GPU sliding capsule indicator for filter bars & tab lists.
 * Tracks `offsetLeft`, `offsetTop`, `offsetWidth`, `offsetHeight` so it glides smoothly
 * both on wrapping desktop layouts and inside single-row mobile scroll-snap rails.
 */
export function useSlidingPill({
  containerRef,
  pillRef,
  activeKey,
  deps = [],
}: UseSlidingPillOptions) {
  const initializedRef = useRef(false);

  const sync = useCallback((instant: boolean) => {
    const container = containerRef.current;
    const pill = pillRef.current;
    if (!container || !pill) return;

    const activeEl = container.querySelector<HTMLElement>(".filter-pill.active");
    if (!activeEl || activeEl.offsetWidth === 0) {
      pill.style.opacity = "0";
      container.removeAttribute("data-pill-ready");
      return;
    }

    const left = activeEl.offsetLeft;
    const top = activeEl.offsetTop;
    const width = activeEl.offsetWidth;
    const height = activeEl.offsetHeight;

    if (instant) {
      pill.style.transition = "none";
      pill.style.transform = `translate3d(${left}px, ${top}px, 0)`;
      pill.style.width = `${width}px`;
      pill.style.height = `${height}px`;
      pill.style.opacity = "1";
      container.setAttribute("data-pill-ready", "true");
      requestAnimationFrame(() => {
        if (pillRef.current) {
          pillRef.current.style.transition = "";
        }
      });
      return;
    }

    pill.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    pill.style.width = `${width}px`;
    pill.style.height = `${height}px`;
    pill.style.opacity = "1";
    container.setAttribute("data-pill-ready", "true");
  }, [containerRef, pillRef]);

  useEffect(() => {
    const instant = !initializedRef.current;
    initializedRef.current = true;
    const rafId = requestAnimationFrame(() => sync(instant));
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey, sync, ...deps]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onResize = () => sync(true);
    window.addEventListener("resize", onResize, { passive: true });

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    ro?.observe(container);

    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) sync(true);
      });
    }

    return () => {
      cancelled = true;
      ro?.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [containerRef, sync]);
}
