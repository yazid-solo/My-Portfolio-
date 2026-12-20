"use client";

import React, { createContext, useContext, useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

const LenisContext = createContext<React.RefObject<Lenis | null> | null>(null);

export function useLenisInstance(): React.RefObject<Lenis | null> | null {
  return useContext(LenisContext);
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const firstMountRef = useRef(true);

  useEffect(() => {
    // Safety sweep: clear any stale inline overflow lock on <html>
    document.documentElement.style.removeProperty("overflow");

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouchDevice =
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(hover: none)").matches;

    const progressBar = document.getElementById("scroll-progress");
    let lastProgress = -1;
    const syncProgressBar = (ratio: number) => {
      const clamped = Math.min(1, Math.max(0, ratio));
      if (Math.abs(clamped - lastProgress) < 0.0005) return;
      lastProgress = clamped;
      if (progressBar) {
        progressBar.style.transform = `scaleX(${clamped})`;
      }
    };

    const syncNativeProgress = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      syncProgressBar(total > 0 ? window.scrollY / total : 0);
    };

    // On touch-primary mobile/tablet devices (phones, iPads, Android browsers), preserve 100% native OS touch scroll
    if (prefersReduced || isTouchDevice) {
      syncNativeProgress();
      window.addEventListener("scroll", syncNativeProgress, { passive: true });
      return () => {
        window.removeEventListener("scroll", syncNativeProgress);
      };
    }

    let lenis: Lenis | null = null;
    let rafId = 0;
    let resizeDebounceTimer = 0;
    let onLenisScroll: ((e: Lenis) => void) | null = null;
    let onVisibilityChange: (() => void) | null = null;

    lenis = new Lenis({
      autoRaf: false,
      smoothWheel: true,
      syncTouch: false,
      autoToggle: false,
      lerp: 0.11,
      wheelMultiplier: 0.95,
    });
    lenisRef.current = lenis;

    onLenisScroll = (instance: Lenis) => {
      syncProgressBar(instance.progress || 0);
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

    // Re-sync scroll bounds once fonts finish loading
    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          lenis?.resize();
        }
      });
    }

    // Debounced body height observer using ResizeObserver entry dimensions (zero forced sync offsetHeight reflow on mount!)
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
      window.clearTimeout(resizeDebounceTimer);
      ro.disconnect();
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
    };
  }, []);

  // Pre-paint scroll reset on route navigation (stops Lenis momentum so it NEVER yanks new route back to old scrollY!)
  useIsomorphicLayoutEffect(() => {
    if (firstMountRef.current) {
      firstMountRef.current = false;
      return;
    }

    const hash = window.location.hash;
    const lenis = lenisRef.current;
    const bar = document.getElementById("scroll-progress");
    let rafReset = 0;

    if (hash && hash.length > 1) {
      let target: HTMLElement | null = null;
      try {
        target = document.getElementById(decodeURIComponent(hash.slice(1)));
      } catch {
        target = document.getElementById(hash.slice(1));
      }
      if (target) {
        if (lenis) lenis.scrollTo(target, { offset: -80 });
        else target.scrollIntoView({ block: "start" });
      }
    } else {
      if (bar) bar.style.transform = "scaleX(0)";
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
          lenisRef.current.start();
        }
        window.scrollTo(0, 0);
      });
    }

    const timer = window.setTimeout(() => {
      lenisRef.current?.resize();
    }, 160);

    return () => {
      cancelAnimationFrame(rafReset);
      window.clearTimeout(timer);
      lenisRef.current?.start();
    };
  }, [pathname]);

  return <LenisContext.Provider value={lenisRef}>{children}</LenisContext.Provider>;
}
