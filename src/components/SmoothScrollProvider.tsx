"use client";

import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { hasActiveScrollLock } from "@/hooks/useModalA11y";
import { emitScrollFrame, setExternalScrollDriver, subscribeScrollFrame } from "@/lib/scrollBus";
import { subscribeLayoutResize } from "@/lib/resizeBus";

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
 * - Uses Lenis liquid-inertial deceleration on fine-pointer desktops
 * - Uses touch-cancellable 60-120fps expo-out glide for programmatic jumps on mobile/tablet
 * - Respects exact header offset (-108px) & instant motion under `prefers-reduced-motion: reduce`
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

/**
 * Resolves a normal-flow document anchor so scrolling to an element nested inside
 * `position: sticky` (`.pinned-sticky-col`, `.hscroll-sticky`, `.stack-card-slot`)
 * ALWAYS measures the section's true start rather than its currently stuck viewport Y.
 */
function resolveNormalFlowAnchor(el: HTMLElement): HTMLElement {
  if (el.classList.contains("stack-card-slot")) {
    const prev = el.previousElementSibling;
    if (prev instanceof HTMLElement && prev.classList.contains("stack-card-sentinel")) {
      return prev;
    }
  }
  const stickyHost = el.closest<HTMLElement>("[data-pin-sticky], [data-hscroll-sticky]");
  if (stickyHost) {
    const sectionHost = stickyHost.closest<HTMLElement>(
      "[data-pinned-section], [data-hscroll-section], section"
    );
    if (sectionHost) return sectionHost;
  }
  if (window.getComputedStyle(el).position === "sticky") {
    const sectionHost = el.closest<HTMLElement>(
      "[data-pinned-section], [data-hscroll-section], section"
    );
    if (sectionHost) return sectionHost;
  }
  return el;
}

export default function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const firstMountRef = useRef(true);
  const mobileGlideCancelRef = useRef<(() => void) | null>(null);

  const cancelMobileGlide = useCallback(() => {
    if (mobileGlideCancelRef.current) {
      mobileGlideCancelRef.current();
      mobileGlideCancelRef.current = null;
    }
  }, []);

  /**
   * Buttery 60-120fps programmatic scroll glide for touch devices (BackToTop, Splash CTA, section jumps).
   * Immediately yields on the very first touchstart / pointerdown / wheel so it NEVER fights a user's finger.
   */
  const runMobileGlide = useCallback(
    (rawTargetY: number, durationSec?: number) => {
      cancelMobileGlide();
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const goalY = Math.max(0, Math.min(maxScroll, rawTargetY));
      const startY = Math.max(0, window.scrollY);
      const delta = goalY - startY;

      if (Math.abs(delta) < 2) {
        window.scrollTo(0, goalY);
        emitScrollFrame(goalY, 0, 0);
        return;
      }

      const durMs = Math.round(
        (durationSec ?? Math.min(0.95, Math.max(0.42, 0.36 + Math.abs(delta) / 4800))) * 1000
      );
      const startTime = performance.now();
      let rafId = 0;

      const cleanup = () => {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        window.removeEventListener("touchstart", onInterrupt);
        window.removeEventListener("pointerdown", onInterrupt);
        window.removeEventListener("wheel", onInterrupt);
        if (mobileGlideCancelRef.current === cleanup) {
          mobileGlideCancelRef.current = null;
        }
      };

      const onInterrupt = () => {
        cleanup();
      };

      window.addEventListener("touchstart", onInterrupt, { passive: true });
      window.addEventListener("pointerdown", onInterrupt, { passive: true });
      window.addEventListener("wheel", onInterrupt, { passive: true });
      mobileGlideCancelRef.current = cleanup;

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durMs);
        const eased = EXPO_OUT_EASING(progress);
        const nextY = startY + delta * eased;
        window.scrollTo(0, nextY);
        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          window.scrollTo(0, goalY);
          cleanup();
        }
      };

      rafId = requestAnimationFrame(tick);
    },
    [cancelMobileGlide]
  );

  const scrollToTarget = useCallback<SmoothScrollToFn>(
    (target, options = {}) => {
      if (typeof window === "undefined") return;
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const lenis = lenisRef.current;
      const isElementOrSelector = typeof target !== "number";
      const offset = options.offset ?? (isElementOrSelector ? -108 : 0);

      const resolvedEl = isElementOrSelector ? resolveElement(target) : null;
      if (isElementOrSelector && !resolvedEl) return;

      const anchorEl = resolvedEl ? resolveNormalFlowAnchor(resolvedEl) : null;

      // Sync Lenis bounds immediately before computing targetY so dynamic expand/collapse never clamps to stale limits
      if (lenis) {
        if (lenis.dimensions && typeof lenis.dimensions.resize === "function") {
          lenis.dimensions.resize();
        } else {
          lenis.resize();
        }
      }

      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const rawTargetY =
        typeof target === "number"
          ? target + offset
          : (anchorEl as HTMLElement).getBoundingClientRect().top + window.scrollY + offset;
      const targetY = Math.max(0, Math.min(maxScroll, rawTargetY));

      if (prefersReduced || options.immediate) {
        cancelMobileGlide();
        if (lenis) {
          lenis.scrollTo(targetY, { immediate: true, force: true });
        }
        window.scrollTo(0, targetY);
        emitScrollFrame(targetY, 0, 0);
        return;
      }

      if (lenis) {
        // Adaptive editorial travel duration: crisp 0.72s for nearby sections, silky 1.25s for full-page jumps
        const dist = Math.abs(targetY - window.scrollY);
        const adaptiveDuration =
          options.duration ?? Math.min(1.25, Math.max(0.72, 0.62 + dist / 4000));
        // Always pass numeric targetY (already sticky-safe & clamped) + force:true so stale momentum never overrides clicks
        lenis.scrollTo(targetY, {
          duration: adaptiveDuration,
          easing: EXPO_OUT_EASING,
          force: true,
        });
        return;
      }

      // Touch-primary mobile/tablet: buttery touch-cancellable expo-out glide aligned safely below header
      const headingExtra = anchorEl && /^H[1-6]$/.test(anchorEl.tagName) ? 28 : 0;
      runMobileGlide(Math.max(0, targetY - headingExtra), options.duration);
    },
    [cancelMobileGlide, runMobileGlide]
  );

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
    let idleSettleTimer = 0;
    let cachedNativeTotal = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    let progressBarEl: HTMLElement | null = null;

    const getProgressBar = () => {
      if (!progressBarEl || !progressBarEl.isConnected) {
        progressBarEl = document.getElementById("scroll-progress");
      }
      return progressBarEl;
    };

    const syncProgressAndVelocity = (ratio: number, velocity = 0) => {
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

    const refreshNativeBounds = () => {
      cachedNativeTotal = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const y = Math.max(0, window.scrollY);
      syncProgressAndVelocity(cachedNativeTotal > 0 ? y / cachedNativeTotal : 0, 0);
    };

    // On touch-primary mobile/tablet devices (phones, iPads, Android browsers), preserve 100% native OS touch momentum
    // and feed the single unified scrollBus for zero duplicate listeners!
    if (prefersReduced || isTouchDevice) {
      setExternalScrollDriver(false);
      refreshNativeBounds();
      const unsubBus = subscribeScrollFrame(({ scrollY, velocity }) => {
        syncProgressAndVelocity(
          cachedNativeTotal > 0 ? scrollY / cachedNativeTotal : 0,
          velocity
        );
      });
      const unsubResize = subscribeLayoutResize(refreshNativeBounds);
      window.addEventListener("portfolio:dom-updated", refreshNativeBounds);
      return () => {
        cancelMobileGlide();
        unsubBus();
        unsubResize();
        window.clearTimeout(idleSettleTimer);
        window.removeEventListener("portfolio:dom-updated", refreshNativeBounds);
      };
    }

    let lenis: Lenis | null = null;
    let domResizeRaf = 0;
    let onLenisScroll: ((e: Lenis) => void) | null = null;

    // Liquid-silk desktop inertia using TRUE exponential lerp damping (omitting `easing` on constructor so Lenis
    // never silently overrides `lerp` into `duration: 1`!). Controlled wheelMultiplier + soft burst backlog damping
    // prevents overshooting short sections while preserving effortless 60-120fps glide.
    lenis = new Lenis({
      autoRaf: true,
      autoResize: false,
      smoothWheel: true,
      syncTouch: false,
      autoToggle: false,
      lerp: 0.1,
      wheelMultiplier: 0.86,
      anchors: { offset: -108, duration: 1.02, easing: EXPO_OUT_EASING },
      allowNestedScroll: false,
      prevent: (node) =>
        node instanceof HTMLTextAreaElement && node.scrollHeight > node.clientHeight,
      virtualScroll: (data) => {
        if (!lenis || !data.event || data.event.type !== "wheel") return true;
        let dy = data.deltaY;
        const absDy = Math.abs(dy);
        // Compress isolated extreme wheel spikes (> 135px) smoothly without affecting normal mouse/trackpad ticks
        if (absDy > 135) {
          dy = Math.sign(dy) * (135 + (absDy - 135) * 0.35);
        }
        // Prevent runaway targetScroll backlog when spinning fast through tall sections (stops catapult-skipping next section)
        const backlog = lenis.targetScroll - lenis.animatedScroll;
        if (Math.sign(backlog) === Math.sign(dy)) {
          const absBacklog = Math.abs(backlog);
          if (absBacklog > 440) {
            dy *= absBacklog > 640 ? 0.2 : 0.45;
          }
        }
        data.deltaY = dy;
        return true;
      },
      stopInertiaOnNavigate: true,
      respectReducedMotion: true,
    });
    lenisRef.current = lenis;
    setExternalScrollDriver(true);

    // Safe dimension sync that updates scroll bounds WITHOUT killing active scroll inertia (`targetScroll`)
    const syncLenisBoundsSafely = () => {
      if (!lenis) return;
      if (lenis.isScrolling) {
        lenis.dimensions.resize();
      } else {
        lenis.resize();
      }
    };

    onLenisScroll = (instance: Lenis) => {
      const y = instance.scroll || 0;
      const vel = instance.velocity || 0;
      const dir = instance.direction || 0;
      syncProgressAndVelocity(instance.progress || 0, vel);
      // Synchronous same-frame dispatch -> 0-frame phase lag across parallax, horizontal scroll, splash, navbar & crossfade!
      emitScrollFrame(y, vel, dir);
    };
    lenis.on("scroll", onLenisScroll);

    // Immediately sync Lenis bounds whenever filters, expandable lists, or language change document height
    const onDomUpdated = () => {
      syncLenisBoundsSafely();
      if (domResizeRaf) return;
      domResizeRaf = requestAnimationFrame(() => {
        domResizeRaf = 0;
        syncLenisBoundsSafely();
        const total = document.documentElement.scrollHeight - window.innerHeight;
        const y = window.scrollY;
        syncProgressAndVelocity(total > 0 ? y / total : 0, 0);
        if (!lenis?.isScrolling) {
          emitScrollFrame(y, 0, 0);
        }
      });
    };
    window.addEventListener("portfolio:dom-updated", onDomUpdated);

    // Re-sync scroll bounds once fonts finish loading (skip redundant resize if fonts are already loaded)
    let cancelled = false;
    if (document.fonts && document.fonts.status !== "loaded" && typeof document.fonts.ready?.then === "function") {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          syncLenisBoundsSafely();
        }
      });
    }

    // Shared debounced layout/viewport resize observer (eliminates duplicate ResizeObserver(document.body))
    const unsubResize = subscribeLayoutResize(() => {
      if (!cancelled) {
        syncLenisBoundsSafely();
      }
    });

    return () => {
      cancelled = true;
      cancelMobileGlide();
      setExternalScrollDriver(false);
      cancelAnimationFrame(domResizeRaf);
      window.clearTimeout(idleSettleTimer);
      unsubResize();
      window.removeEventListener("portfolio:dom-updated", onDomUpdated);
      if (lenis) {
        if (onLenisScroll) lenis.off("scroll", onLenisScroll);
        lenis.destroy();
      }
      lenisRef.current = null;
      document.documentElement.style.removeProperty("overflow");
    };
  }, [cancelMobileGlide]);

  // Pre-paint scroll reset & hash alignment on initial load and route navigation
  useIsomorphicLayoutEffect(() => {
    cancelMobileGlide();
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
      emitScrollFrame(0, 0, 0);
      rafReset = requestAnimationFrame(() => {
        if (lenisRef.current) {
          lenisRef.current.resize();
          lenisRef.current.scrollTo(0, { immediate: true, force: true });
          if (!hasActiveScrollLock()) {
            lenisRef.current.start();
          }
        }
        window.scrollTo(0, 0);
        emitScrollFrame(0, 0, 0);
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
  }, [pathname, scrollToTarget, cancelMobileGlide]);

  return (
    <LenisContext.Provider value={lenisRef}>
      <SmoothScrollActionContext.Provider value={scrollToTarget}>
        {children}
      </SmoothScrollActionContext.Provider>
    </LenisContext.Provider>
  );
}
