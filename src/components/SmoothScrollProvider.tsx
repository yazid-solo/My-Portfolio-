"use client";

import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { hasActiveScrollLock } from "@/hooks/useModalA11y";

export interface SmoothScrollOptions {
  offset?: number;
  duration?: number;
  immediate?: boolean;
}

export type SmoothScrollToFn = (
  target: number | string | HTMLElement,
  options?: SmoothScrollOptions
) => void;

const LenisContext = createContext<React.RefObject<Lenis | null> | null>(null);
const SmoothScrollActionContext = createContext<SmoothScrollToFn | null>(null);

export function useLenisInstance(): React.RefObject<Lenis | null> | null {
  return useContext(LenisContext);
}

/**
 * Unified DRY smooth-scroll helper across all 6 routes:
 * - Uses Lenis expo-out inertial deceleration on fine-pointer desktops
 * - Respects exact header offset (-90px) & native OS scrolling on phones/tablets and reduced-motion
 */
export function useSmoothScroll(): SmoothScrollToFn {
  const ctx = useContext(SmoothScrollActionContext);
  if (ctx) return ctx;
  return (target, options) => {
    if (typeof window === "undefined") return;
    if (typeof target === "number") {
      window.scrollTo(0, Math.max(0, target + (options?.offset ?? 0)));
      return;
    }
    const el =
      typeof target === "string"
        ? document.getElementById(target.replace(/^#/, ""))
        : target;
    if (!el) return;
    const top = Math.max(
      0,
      el.getBoundingClientRect().top + window.scrollY + (options?.offset ?? -108)
    );
    window.scrollTo(0, top);
  };
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const EXPO_OUT_EASING = (t: number): number =>
  Math.min(1, 1.001 - Math.pow(2, -10 * t));

function resolveElement(target: string | HTMLElement): HTMLElement | null {
  if (typeof target !== "string") return target;
  const clean = target.replace(/^#/, "");
  if (!clean) return null;
  try {
    return document.getElementById(decodeURIComponent(clean));
  } catch {
    return document.getElementById(clean);
  }
}

export default function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const firstMountRef = useRef(true);

  const scrollToTarget = useCallback<SmoothScrollToFn>((target, options = {}) => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = lenisRef.current;
    const isElementOrSelector = typeof target !== "number";
    const offset = options.offset ?? (isElementOrSelector ? -108 : 0);

    const resolvedEl = isElementOrSelector ? resolveElement(target) : null;
    if (isElementOrSelector && !resolvedEl) return;

    const targetY =
      typeof target === "number"
        ? Math.max(0, target + offset)
        : Math.max(0, (resolvedEl as HTMLElement).getBoundingClientRect().top + window.scrollY + offset);

    if (prefersReduced || options.immediate) {
      if (lenis) {
        lenis.scrollTo(targetY, { immediate: true, force: true });
      } else {
        window.scrollTo(0, targetY);
      }
      return;
    }

    if (lenis) {
      // Adaptive editorial travel duration: crisp 0.72s for nearby sections, graceful 1.22s for full-page jumps
      const dist = Math.abs(targetY - window.scrollY);
      const adaptiveDuration =
        options.duration ?? Math.min(1.22, Math.max(0.72, 0.62 + dist / 4200));
      lenis.scrollTo(resolvedEl ?? targetY, {
        offset: resolvedEl ? offset : 0,
        duration: adaptiveDuration,
        easing: EXPO_OUT_EASING,
      });
      return;
    }

    // Touch-primary mobile/tablet: crisp native scroll aligned safely below fixed navbar (+ eyebrow room for headings)
    const headingExtra = resolvedEl && /^H[1-6]$/.test(resolvedEl.tagName) ? 28 : 0;
    window.scrollTo(0, Math.max(0, targetY - headingExtra));
  }, []);

  useEffect(() => {
    // Safety sweep: clear any stale inline overflow lock on <html>
    document.documentElement.style.removeProperty("overflow");

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouchDevice =
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(hover: none)").matches;

    let lastProgress = -1;
    let lastVelBand = -1;
    let lastScrollingAttr = "";
    let lastScrollDir = "";
    let idleSettleTimer = 0;
    let nativeRaf = 0;
    let cachedNativeTotal = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const getProgressBar = () => document.getElementById("scroll-progress");

    const syncProgressAndVelocity = (ratio: number, velocity = 0, direction = 0) => {
      const clamped = Math.min(1, Math.max(0, ratio));
      const normVel = Math.min(1, Math.abs(velocity) / 42);
      const bar = getProgressBar();

      const progressChanged = Math.abs(clamped - lastProgress) >= 0.0004;
      const velChanged = Math.abs(normVel - lastVelBand) >= 0.025;

      if (progressChanged || velChanged) {
        lastProgress = clamped;
        lastVelBand = normVel;
        if (bar) {
          const sy = 1 + normVel * 0.45;
          bar.style.transform = `scaleX(${clamped.toFixed(4)}) scaleY(${sy.toFixed(3)})`;
          const nextScrolling = normVel > 0.04 ? "true" : "false";
          if (nextScrolling !== lastScrollingAttr) {
            lastScrollingAttr = nextScrolling;
            bar.dataset.scrolling = nextScrolling;
          }
        }
        if (direction !== 0) {
          const nextDir = direction > 0 ? "down" : "up";
          if (nextDir !== lastScrollDir) {
            lastScrollDir = nextDir;
            document.documentElement.dataset.scrollDir = nextDir;
          }
        }
      }

      if (normVel > 0.04) {
        window.clearTimeout(idleSettleTimer);
        idleSettleTimer = window.setTimeout(() => {
          lastVelBand = 0;
          const activeBar = getProgressBar();
          if (activeBar) {
            activeBar.style.transform = `scaleX(${Math.max(0, lastProgress).toFixed(4)}) scaleY(1)`;
            if (lastScrollingAttr !== "false") {
              lastScrollingAttr = "false";
              activeBar.dataset.scrolling = "false";
            }
          }
        }, 150);
      }
    };

    const syncNativeProgress = () => {
      nativeRaf = 0;
      syncProgressAndVelocity(cachedNativeTotal > 0 ? window.scrollY / cachedNativeTotal : 0, 0, 0);
    };

    const scheduleNativeProgress = () => {
      if (nativeRaf) return;
      nativeRaf = requestAnimationFrame(syncNativeProgress);
    };

    const refreshNativeBounds = () => {
      cachedNativeTotal = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      scheduleNativeProgress();
    };

    // On touch-primary mobile/tablet devices (phones, iPads, Android browsers), preserve 100% native OS touch scroll
    if (prefersReduced || isTouchDevice) {
      refreshNativeBounds();
      const nativeResizeObserver =
        typeof ResizeObserver !== "undefined" ? new ResizeObserver(refreshNativeBounds) : null;
      nativeResizeObserver?.observe(document.body);
      window.addEventListener("scroll", scheduleNativeProgress, { passive: true });
      window.addEventListener("resize", refreshNativeBounds, { passive: true });
      return () => {
        cancelAnimationFrame(nativeRaf);
        window.clearTimeout(idleSettleTimer);
        nativeResizeObserver?.disconnect();
        window.removeEventListener("scroll", scheduleNativeProgress);
        window.removeEventListener("resize", refreshNativeBounds);
      };
    }

    let lenis: Lenis | null = null;
    let rafId = 0;
    let resizeDebounceTimer = 0;
    let domResizeRaf = 0;
    let onLenisScroll: ((e: Lenis) => void) | null = null;
    let onVisibilityChange: (() => void) | null = null;

    lenis = new Lenis({
      autoRaf: false,
      smoothWheel: true,
      syncTouch: false,
      autoToggle: false,
      lerp: 0.095,
      wheelMultiplier: 0.96,
      easing: EXPO_OUT_EASING,
      anchors: { offset: -108, duration: 1.02 },
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      respectReducedMotion: true,
    });
    lenisRef.current = lenis;

    onLenisScroll = (instance: Lenis) => {
      syncProgressAndVelocity(instance.progress || 0, instance.velocity || 0, instance.direction || 0);
    };
    lenis.on("scroll", onLenisScroll);

    const onRaf = (time: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      lenis?.raf(time);
      rafId = requestAnimationFrame(onRaf);
    };

    const startRaf = () => {
      if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(onRaf);
      }
    };

    onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startRaf();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    startRaf();

    // Immediately sync Lenis bounds whenever filters, expandable lists, or language change document height
    const onDomUpdated = () => {
      if (domResizeRaf) return;
      domResizeRaf = requestAnimationFrame(() => {
        domResizeRaf = 0;
        lenis?.resize();
        const total = document.documentElement.scrollHeight - window.innerHeight;
        syncProgressAndVelocity(total > 0 ? window.scrollY / total : 0, 0, 0);
      });
    };
    window.addEventListener("portfolio:dom-updated", onDomUpdated);

    // Re-sync scroll bounds once fonts finish loading
    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          lenis?.resize();
        }
      });
    }

    // Debounced body height observer using ResizeObserver entry dimensions (zero forced sync offsetHeight reflow on mount)
    let lastBodyHeight = 0;
    const ro = new ResizeObserver((entries) => {
      const nextH = entries[0]?.contentRect.height || 0;
      if (lastBodyHeight === 0) {
        lastBodyHeight = nextH;
        return;
      }
      if (Math.abs(nextH - lastBodyHeight) > 8) {
        lastBodyHeight = nextH;
        window.clearTimeout(resizeDebounceTimer);
        resizeDebounceTimer = window.setTimeout(() => {
          if (!cancelled) lenis?.resize();
        }, 120);
      }
    });
    ro.observe(document.body);

    return () => {
      cancelled = true;
      cancelAnimationFrame(domResizeRaf);
      window.clearTimeout(resizeDebounceTimer);
      window.clearTimeout(idleSettleTimer);
      ro.disconnect();
      window.removeEventListener("portfolio:dom-updated", onDomUpdated);
      if (onVisibilityChange) {
        document.removeEventListener("visibilitychange", onVisibilityChange);
      }
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      if (lenis) {
        if (onLenisScroll) lenis.off("scroll", onLenisScroll);
        lenis.destroy();
      }
      lenisRef.current = null;
      document.documentElement.style.removeProperty("overflow");
      delete document.documentElement.dataset.scrollDir;
    };
  }, []);

  // Pre-paint scroll reset & hash alignment on initial load and route navigation
  useIsomorphicLayoutEffect(() => {
    const hash = window.location.hash;
    const lenis = lenisRef.current;
    const bar = document.getElementById("scroll-progress");
    let rafReset = 0;
    let hashTimer = 0;

    if (firstMountRef.current) {
      firstMountRef.current = false;
      // Align direct hash URLs (e.g. /resume#training-section) cleanly below the fixed header
      if (hash && hash.length > 1) {
        hashTimer = window.setTimeout(() => {
          const target = resolveElement(hash);
          if (target) {
            scrollToTarget(target, { offset: -108, duration: 0.9 });
          }
        }, 120);
      }
      return () => window.clearTimeout(hashTimer);
    }

    if (hash && hash.length > 1) {
      const target = resolveElement(hash);
      if (target) {
        hashTimer = window.setTimeout(() => {
          scrollToTarget(target, { offset: -108, duration: 0.95 });
        }, 60);
      }
    } else {
      if (bar) {
        bar.style.transform = "scaleX(0) scaleY(1)";
        bar.dataset.scrolling = "false";
      }
      if (lenis) {
        lenis.stop();
        lenis.scrollTo(0, { immediate: true, force: true });
      }
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      rafReset = requestAnimationFrame(() => {
        if (lenisRef.current) {
          lenisRef.current.resize();
          lenisRef.current.scrollTo(0, { immediate: true, force: true });
          if (!hasActiveScrollLock()) {
            lenisRef.current.start();
          }
        }
        window.scrollTo(0, 0);
      });
    }

    const timer = window.setTimeout(() => {
      lenisRef.current?.resize();
    }, 160);

    return () => {
      cancelAnimationFrame(rafReset);
      window.clearTimeout(hashTimer);
      window.clearTimeout(timer);
      if (!hasActiveScrollLock()) {
        lenisRef.current?.start();
      }
    };
  }, [pathname, scrollToTarget]);

  return (
    <LenisContext.Provider value={lenisRef}>
      <SmoothScrollActionContext.Provider value={scrollToTarget}>
        {children}
      </SmoothScrollActionContext.Provider>
    </LenisContext.Provider>
  );
}
