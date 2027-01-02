"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { usePortfolio } from "@/context/PortfolioContext";
import { initMagneticButtons } from "@/lib/magneticButtons";
import { initSpotlightCards } from "@/lib/spotlightCards";
import { initTiltCards } from "@/lib/tiltCards";
import { initScrollReveal } from "@/lib/scrollReveal";
import { initCustomCursor } from "@/lib/customCursor";
import { initParallaxScroll } from "@/lib/parallaxScroll";
import { initPinnedSections } from "@/lib/pinnedSections";
import { initStackingCards } from "@/lib/stackingCards";
import { initHorizontalScroll } from "@/lib/horizontalScroll";
import { initPerspectiveTunnel } from "@/lib/perspectiveTunnel";
import { initScrollMorph } from "@/lib/scrollMorph";
import { subscribeScrollFrame } from "@/lib/scrollBus";
import { subscribeLayoutResize } from "@/lib/resizeBus";
import type { MotionController } from "@/lib/motionGuards";

const CULLED_ANIM_SELECTOR = [
  ".hl-card-new",
  ".glass-card",
  ".project-card",
  ".about-stat-card",
  ".about-hero-stat",
  ".bio-para-card",
  ".edu-card-3d",
  ".org-card-premium",
  ".cta-3d-card",
  ".cs-3d-card",
  ".comp-card",
  ".resume-stat-pill",
  ".footer-bento",
  ".cv-deco-zone",
  ".skel-media",
  ".skel-surface",
  ".accent-line",
].join(", ");

const STAR_SVG = `<svg viewBox="0 0 784.11 815.53"><path class="fil0" d="M392.05 0c-20.9,210.08 -184.06,378.41 -392.05,407.78 207.96,29.37 371.12,197.68 392.05,407.74 20.93,-210.06 184.09,-378.37 392.05,-407.74 -207.98,-29.38 -371.16,-197.69 -392.06,-407.78z"></path></svg>`;
const STARS_HTML = `
  <div class="btn-star star-1">${STAR_SVG}</div>
  <div class="btn-star star-2">${STAR_SVG}</div>
  <div class="btn-star star-3">${STAR_SVG}</div>
  <div class="btn-star star-4">${STAR_SVG}</div>
  <div class="btn-star star-5">${STAR_SVG}</div>
  <div class="btn-star star-6">${STAR_SVG}</div>
`;

export default function ClientEffects() {
  const pathname = usePathname();
  const { lang } = usePortfolio();
  const cursorControllerRef = useRef<MotionController | null>(null);

  // Persistent 4D companion cursor across route transitions (zero flash or teleport on navigation)
  useEffect(() => {
    const controller = initCustomCursor();
    cursorControllerRef.current = controller;
    return () => {
      controller.destroy();
      cursorControllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    cursorControllerRef.current?.refresh();
  }, [pathname, lang]);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 1. Button Stars Injection (deferred until after Frame 1 Hero entrance settles)
    const injectStars = () => {
      document.querySelectorAll(".btn-primary").forEach((btn) => {
        if (!btn.querySelector(".btn-star")) {
          btn.insertAdjacentHTML("beforeend", STARS_HTML);
        }
      });
    };

    // 2. Background Tab Battery Guard (pauses shimmers only when tab is hidden; never freezes visible cards)
    const onVisibilityChange = () => {
      document.documentElement.classList.toggle("shimmer-paused", document.hidden);
    };
    onVisibilityChange();
    document.addEventListener("visibilitychange", onVisibilityChange);

    // 3. Pause CSS animations inside sections > 300px away AND individual cards/media > 160px away from viewport
    //    Forward iteration applies latest batched entry per target with zero Map/closure GC overhead during fast scroll.
    const sectionVisibilityObserver = !prefersReduced
      ? new IntersectionObserver(
          (entries) => {
            for (let i = 0; i < entries.length; i++) {
              const entry = entries[i];
              const off = !entry.isIntersecting;
              if (entry.target.classList.contains("sec-offscreen") !== off) {
                entry.target.classList.toggle("sec-offscreen", off);
              }
            }
          },
          { rootMargin: "300px 0px", threshold: 0 }
        )
      : null;

    const cardVisibilityObserver = !prefersReduced
      ? new IntersectionObserver(
          (entries) => {
            for (let i = 0; i < entries.length; i++) {
              const entry = entries[i];
              const off = !entry.isIntersecting;
              if (entry.target.classList.contains("card-offscreen") !== off) {
                entry.target.classList.toggle("card-offscreen", off);
              }
            }
          },
          { rootMargin: "160px 0px", threshold: 0 }
        )
      : null;

    const observedSections = new WeakSet<Element>();
    const observedCards = new WeakSet<Element>();
    interface CrossfadeEntry {
      el: HTMLElement;
      inner: HTMLElement | null;
      docTop: number;
      height: number;
      isTopPageHeader: boolean;
      isHeroAfterSplash: boolean;
      isPinnedSection: boolean;
    }
    let crossfadeEntries: CrossfadeEntry[] = [];
    let splashElRef: HTMLElement | null = null;
    let cachedVh = window.innerHeight || 1;
    let cachedDocH = cachedVh;
    let cachedSplashH = 0;
    let crossfadeCache = new WeakMap<HTMLElement, { vis: number; dy: number }>();
    let layoutMeasureTimer = 0;

    const smoothstep = (t: number) => {
      const c = Math.min(1, Math.max(0, t));
      return c * c * (3 - 2 * c);
    };

    const collectCrossfadeTargets = () => {
      crossfadeCache = new WeakMap<HTMLElement, { vis: number; dy: number }>();
      splashElRef = document.getElementById("splash-intro");
      const hasSplash = Boolean(splashElRef);
      const scrollY = window.scrollY;
      cachedVh = window.innerHeight || 1;
      cachedDocH = document.documentElement.scrollHeight || cachedVh;
      cachedSplashH = splashElRef ? splashElRef.offsetHeight || cachedVh : 0;

      const targets = Array.from(
        document.querySelectorAll<HTMLElement>(
          "main > section:not(#splash-intro):not(.projects-filter-bar), footer.pro-footer"
        )
      );
      crossfadeEntries = targets.map((el, idx) => {
        const inner = el.querySelector<HTMLElement>(":scope > .container, :scope > .footer-inner");
        const rect = el.getBoundingClientRect();
        return {
          el,
          inner,
          docTop: rect.top + scrollY,
          height: rect.height,
          isTopPageHeader: !hasSplash && idx === 0,
          isHeroAfterSplash: hasSplash && el.id === "hero",
          isPinnedSection:
            el.hasAttribute("data-pinned-section") ||
            el.hasAttribute("data-hscroll-section") ||
            el.hasAttribute("data-depth-stage") ||
            el.hasAttribute("data-tunnel-section") ||
            el.hasAttribute("data-morph-section"),
        };
      });
    };

    // Seamless zero-gap bidirectional scroll crossfade synced to scrollBus (0-frame lag, ZERO layout reads during scroll!)
    // Note: Per-card Scroll Reveal is owned exclusively by scrollReveal.ts (never prematurely wipes out below-fold rows!)
    const updateSectionCrossfade = (scrollY = window.scrollY) => {
      if (prefersReduced || crossfadeEntries.length === 0) return;

      const vh = cachedVh;
      const remainingBottom = Math.max(0, cachedDocH - (scrollY + vh));
      const splashH = cachedSplashH;

      for (let i = 0; i < crossfadeEntries.length; i++) {
        const { el, inner, docTop, height, isTopPageHeader, isHeroAfterSplash, isPinnedSection } = crossfadeEntries[i];
        const top = docTop - scrollY;
        const bottom = top + height;
        const prev = crossfadeCache.get(el);

        // Skip sections far outside viewport once already settled at hidden state (0 wasted GPU/DOM work)
        if ((bottom < -220 || top > vh + 220) && prev && prev.vis <= 0.002) {
          continue;
        }

        // Tall non-pinned catalogs (> 1.45x viewport) skip inner transform to prevent multi-megapixel GPU layer thrash
        const skipInnerShift = isPinnedSection || height > vh * 1.45;

        let vis = 1;
        let dy = 0;

        if (isHeroAfterSplash && splashH > 0) {
          // Keep #hero section opaque so its curved leading horizon ridge rises solidly as ONE connected sheet (never a translucent cut box!)
          const heroIn = smoothstep((scrollY - splashH * 0.14) / Math.max(1, splashH * 0.44));
          const exitUp = smoothstep((vh * 0.32 - bottom) / Math.max(1, vh * 0.34));
          vis = Math.max(0, Math.min(1, 1 - exitUp));
          dy = (1 - heroIn) * 20 - exitUp * 14;
          if (inner) {
            inner.style.opacity = heroIn >= 0.996 ? "" : heroIn.toFixed(3);
          }
        } else if (!(isTopPageHeader && scrollY <= 4)) {
          // Keep the central reading band 100% opaque (opacity: 1) and crossfade smoothly right at viewport edges
          const exitStart = isTopPageHeader ? vh * 0.28 : vh * 0.22;
          const exitSpan = isTopPageHeader ? vh * 0.28 : vh * 0.22;
          const exitUp = smoothstep((exitStart - bottom) / Math.max(1, exitSpan));

          let exitDown = isTopPageHeader ? 0 : smoothstep((top - vh * 0.86) / Math.max(1, vh * 0.18));

          if (bottom <= vh + 64 && remainingBottom < vh * 0.38) {
            const endFactor = smoothstep(1 - remainingBottom / Math.max(1, vh * 0.38));
            exitDown *= 1 - endFactor;
          }

          vis = Math.max(0, Math.min(1, (1 - exitUp) * (1 - exitDown)));
          dy = skipInnerShift ? 0 : exitDown * 12 - exitUp * 10;
        }

        if (prev && Math.abs(prev.vis - vis) < 0.0025 && Math.abs(prev.dy - dy) < 0.12) {
          continue;
        }
        crossfadeCache.set(el, { vis, dy });

        if (vis >= 0.996 && Math.abs(dy) < 0.2) {
          el.style.opacity = "";
          el.style.pointerEvents = "";
          if (inner) {
            inner.style.transform = "";
            if (isHeroAfterSplash) inner.style.opacity = "";
          }
        } else {
          el.style.opacity = vis.toFixed(3);
          el.style.pointerEvents = vis < 0.08 ? "none" : "";
          if (inner) {
            inner.style.transform = skipInnerShift ? "" : `translate3d(0, ${dy.toFixed(2)}px, 0)`;
          }
        }
      }
    };

    const scheduleCrossfade = () => {
      if (prefersReduced) return;
      updateSectionCrossfade(window.scrollY);
    };

    const scheduleLayoutRemeasure = () => {
      if (prefersReduced) return;
      window.clearTimeout(layoutMeasureTimer);
      layoutMeasureTimer = window.setTimeout(() => {
        collectCrossfadeTargets();
        scheduleCrossfade();
      }, 60);
    };

    const observeVisibility = () => {
      if (sectionVisibilityObserver) {
        document.querySelectorAll<HTMLElement>("main > section, footer.pro-footer").forEach((sec) => {
          if (!observedSections.has(sec)) {
            observedSections.add(sec);
            sectionVisibilityObserver.observe(sec);
          }
        });
      }
      if (cardVisibilityObserver) {
        document.querySelectorAll<HTMLElement>(CULLED_ANIM_SELECTOR).forEach((el) => {
          if (observedCards.has(el)) return;
          if (el.closest("#hero, #splash-intro, #navbar")) return;
          observedCards.add(el);
          cardVisibilityObserver.observe(el);
        });
      }
    };

    const observeSections = () => {
      if (!prefersReduced) collectCrossfadeTargets();
      observeVisibility();
    };

    // Attach lightweight visibility observers immediately without forcing synchronous layout during React hydration
    observeVisibility();

    // 4. Modular Interactive & Editorial Motion Engines (Zero Duplication, Yielded Boot to Eliminate Hydration TBT)
    let unmounted = false;
    const scrollRevealController = initScrollReveal();
    const magneticController = initMagneticButtons();
    const spotlightController = initSpotlightCards();
    const tiltController = initTiltCards();

    let horizontalController: MotionController | null = null;
    let tunnelController: MotionController | null = null;
    let morphController: MotionController | null = null;
    let parallaxController: MotionController | null = null;
    let pinnedController: MotionController | null = null;
    let stackingController: MotionController | null = null;
    let unsubscribeCrossfade: (() => void) | null = null;
    let unsubscribeLayoutResize: (() => void) | null = null;
    let stage1Done = false;
    let stage2Done = false;
    let stage3Done = false;
    let stage4Done = false;
    let stageTimer = 0;
    let starsTimer = 0;

    const bootStage1 = () => {
      if (stage1Done || unmounted) return;
      stage1Done = true;
      if (!prefersReduced) {
        collectCrossfadeTargets();
        updateSectionCrossfade(window.scrollY);
        unsubscribeLayoutResize = subscribeLayoutResize(scheduleLayoutRemeasure);
        unsubscribeCrossfade = subscribeScrollFrame(({ scrollY }) => {
          updateSectionCrossfade(scrollY);
        });
      }
    };

    const bootStage2 = () => {
      if (stage2Done || unmounted) return;
      stage2Done = true;
      horizontalController = initHorizontalScroll();
      tunnelController = initPerspectiveTunnel();
      morphController = initScrollMorph();
      parallaxController = initParallaxScroll();
    };

    const bootStage3 = () => {
      if (stage3Done || unmounted) return;
      stage3Done = true;
      pinnedController = initPinnedSections();
    };

    const bootStage4 = () => {
      if (stage4Done || unmounted) return;
      stage4Done = true;
      stackingController = initStackingCards();
    };

    const bootAllNow = () => {
      window.clearTimeout(stageTimer);
      bootStage1();
      bootStage2();
      bootStage3();
      bootStage4();
      window.removeEventListener("scroll", bootAllNow);
      if (!starsTimer) {
        starsTimer = window.setTimeout(() => {
          if (!unmounted) injectStars();
        }, 60);
      }
    };

    // Yield each layout-measuring scroll engine into its own macrotask so no style write forces
    // a synchronous reflow in the next engine (wakes immediately on early scroll with 0-frame lag!)
    window.addEventListener("scroll", bootAllNow, { passive: true, once: true });
    const stages = [bootStage1, bootStage2, bootStage3, bootStage4];
    let stageIdx = 0;
    const runNextStage = () => {
      if (unmounted) return;
      if (stageIdx < stages.length) {
        stages[stageIdx++]();
        if (stageIdx < stages.length) {
          stageTimer = window.setTimeout(runNextStage, 40);
        } else {
          window.removeEventListener("scroll", bootAllNow);
          starsTimer = window.setTimeout(() => {
            if (!unmounted) injectStars();
          }, 48);
        }
      }
    };
    stageTimer = window.setTimeout(runNextStage, 64);

    let domUpdatedRaf = 0;
    const onDomUpdated = () => {
      bootAllNow();
      injectStars();
      scrollRevealController.refresh();
      horizontalController?.refresh();
      tunnelController?.refresh();
      morphController?.refresh();
      observeSections();
      scheduleCrossfade();
      parallaxController?.refresh();
      pinnedController?.refresh();
      stackingController?.refresh();
      magneticController.refresh();
      spotlightController.refresh();
      tiltController.refresh();
      // Second-frame settle after any HorizontalScroll runway height commit so below-section bounds stay exact
      cancelAnimationFrame(domUpdatedRaf);
      domUpdatedRaf = requestAnimationFrame(() => {
        if (unmounted) return;
        observeSections();
        scheduleCrossfade();
        parallaxController?.refresh();
        pinnedController?.refresh();
        stackingController?.refresh();
        scrollRevealController.revealInViewportNow();
      });
    };
    window.addEventListener("portfolio:dom-updated", onDomUpdated);

    // Only schedule a lightweight crossfade re-measure if fonts were still loading at mount time
    if (document.fonts && document.fonts.status !== "loaded" && typeof document.fonts.ready?.then === "function") {
      document.fonts.ready.then(() => {
        if (!unmounted && stage1Done) {
          scheduleLayoutRemeasure();
        }
      });
    }

    return () => {
      unmounted = true;
      window.clearTimeout(stageTimer);
      window.clearTimeout(starsTimer);
      cancelAnimationFrame(domUpdatedRaf);
      window.removeEventListener("scroll", bootAllNow);
      scrollRevealController.destroy();
      horizontalController?.destroy();
      tunnelController?.destroy();
      morphController?.destroy();
      parallaxController?.destroy();
      pinnedController?.destroy();
      stackingController?.destroy();
      magneticController.destroy();
      spotlightController.destroy();
      tiltController.destroy();
      window.clearTimeout(layoutMeasureTimer);
      unsubscribeCrossfade?.();
      unsubscribeLayoutResize?.();
      crossfadeEntries.forEach(({ el, inner }) => {
        el.style.opacity = "";
        el.style.transform = "";
        el.style.pointerEvents = "";
        if (inner) {
          inner.style.transform = "";
          inner.style.opacity = "";
        }
      });
      sectionVisibilityObserver?.disconnect();
      cardVisibilityObserver?.disconnect();
      document.querySelectorAll<HTMLElement>(".sec-offscreen").forEach((sec) => {
        sec.classList.remove("sec-offscreen");
      });
      document.querySelectorAll<HTMLElement>(".card-offscreen").forEach((card) => {
        card.classList.remove("card-offscreen");
      });
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("portfolio:dom-updated", onDomUpdated);
    };
  }, [pathname, lang]);

  return null;
}
