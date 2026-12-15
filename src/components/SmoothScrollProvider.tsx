"use client";

import React, { createContext, useContext, useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let pluginRegistered = false;
function ensureScrollTrigger() {
  if (!pluginRegistered && typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    pluginRegistered = true;
  }
}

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
    ensureScrollTrigger();

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let refreshTimer = 0;
    const scheduleRefresh = () => {
      if (ScrollTrigger.getAll().length === 0) return;
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        if (ScrollTrigger.getAll().length > 0) {
          ScrollTrigger.refresh();
        }
      }, 240);
    };

    const syncProgressBar = (ratio: number) => {
      const bar = document.getElementById("scroll-progress");
      if (bar) {
        bar.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
      }
    };

    let lenis: Lenis | null = null;
    let onTick: ((time: number) => void) | null = null;
    let onLenisScroll: ((e: Lenis) => void) | null = null;

    if (!prefersReduced) {
      lenis = new Lenis({
        autoRaf: false,
        smoothWheel: true,
        syncTouch: false,
        autoToggle: true,
        lerp: 0.16,
        wheelMultiplier: 1,
      });
      lenisRef.current = lenis;

      onLenisScroll = (instance: Lenis) => {
        if (ScrollTrigger.getAll().length > 0) {
          ScrollTrigger.update();
        }
        syncProgressBar(instance.progress || 0);
      };
      lenis.on("scroll", ScrollTrigger.update);
      lenis.on("scroll", onLenisScroll);

      onTick = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);
    }

    // Refresh ScrollTrigger only if active triggers exist after fonts load
    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          lenis?.resize();
          scheduleRefresh();
        }
      });
    }

    // Debounced body height observer (handles expandable lists, search filters, tabs)
    let lastBodyHeight = document.body.offsetHeight;
    const ro = new ResizeObserver(() => {
      const nextH = document.body.offsetHeight;
      if (Math.abs(nextH - lastBodyHeight) > 8) {
        lastBodyHeight = nextH;
        lenis?.resize();
        scheduleRefresh();
      }
    });
    ro.observe(document.body);

    return () => {
      cancelled = true;
      window.clearTimeout(refreshTimer);
      ro.disconnect();
      if (onTick) {
        gsap.ticker.remove(onTick);
      }
      if (lenis) {
        lenis.off("scroll", ScrollTrigger.update);
        if (onLenisScroll) lenis.off("scroll", onLenisScroll);
        lenis.destroy();
      }
      lenisRef.current = null;
    };
  }, []);

  // Pre-paint scroll reset on route navigation (stops Lenis momentum so it NEVER yanks new route back to old scrollY!)
  useIsomorphicLayoutEffect(() => {
    ensureScrollTrigger();
    if (firstMountRef.current) {
      firstMountRef.current = false;
      return;
    }

    const hash = window.location.hash;
    const lenis = lenisRef.current;
    const bar = document.getElementById("scroll-progress");
    let rafReset = 0;

    if (hash) {
      const target = document.querySelector<HTMLElement>(hash);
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
      if (ScrollTrigger.getAll().length > 0) {
        ScrollTrigger.refresh();
      }
    }, 160);

    return () => {
      cancelAnimationFrame(rafReset);
      window.clearTimeout(timer);
    };
  }, [pathname]);

  return <LenisContext.Provider value={lenisRef}>{children}</LenisContext.Provider>;
}
