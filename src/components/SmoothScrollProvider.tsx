"use client";

import React, { createContext, useContext, useEffect, useRef } from "react";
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

export default function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const firstMountRef = useRef(true);

  useEffect(() => {
    ensureScrollTrigger();

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let refreshTimer = 0;
    const scheduleRefresh = () => {
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 220);
    };

    let lenis: Lenis | null = null;
    let onTick: ((time: number) => void) | null = null;

    if (!prefersReduced) {
      lenis = new Lenis({
        autoRaf: false,
        smoothWheel: true,
        syncTouch: false,
        autoToggle: true,
        lerp: 0.1,
      });
      lenisRef.current = lenis;

      lenis.on("scroll", ScrollTrigger.update);
      onTick = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);
    }

    // Refresh ScrollTrigger once fonts finish loading
    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) scheduleRefresh();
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
        lenis.destroy();
      }
      lenisRef.current = null;
    };
  }, []);

  // Reset / sync scroll position & refresh triggers cleanly on route navigation
  useEffect(() => {
    ensureScrollTrigger();
    if (firstMountRef.current) {
      firstMountRef.current = false;
      return;
    }

    const hash = window.location.hash;
    const lenis = lenisRef.current;
    if (hash) {
      const target = document.querySelector<HTMLElement>(hash);
      if (target) {
        if (lenis) lenis.scrollTo(target, { offset: -80 });
        else target.scrollIntoView({ block: "start" });
      }
    } else if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }

    const timer = window.setTimeout(() => {
      lenisRef.current?.resize();
      ScrollTrigger.refresh();
    }, 180);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  return <LenisContext.Provider value={lenisRef}>{children}</LenisContext.Provider>;
}

