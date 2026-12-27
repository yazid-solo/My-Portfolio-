"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { usePortfolio } from "@/context/PortfolioContext";
import { initMagneticButtons } from "@/lib/magneticButtons";
import { initSpotlightCards } from "@/lib/spotlightCards";
import { initTiltCards } from "@/lib/tiltCards";

const STAR_SVG = `<svg viewBox="0 0 784.11 815.53"><path class="fil0" d="M392.05 0c-20.9,210.08 -184.06,378.41 -392.05,407.78 207.96,29.37 371.12,197.68 392.05,407.74 20.93,-210.06 184.09,-378.37 392.05,-407.74 -207.98,-29.38 -371.16,-197.69 -392.06,-407.78z"></path></svg>`;
const STARS_HTML = `
  <div class="btn-star star-1">${STAR_SVG}</div>
  <div class="btn-star star-2">${STAR_SVG}</div>
  <div class="btn-star star-3">${STAR_SVG}</div>
  <div class="btn-star star-4">${STAR_SVG}</div>
  <div class="btn-star star-5">${STAR_SVG}</div>
  <div class="btn-star star-6">${STAR_SVG}</div>
`;

const REVEAL_SELECTOR = ".reveal, .sr4d, .sr4d-left, .sr4d-right, .sr4d-zoom";

export default function ClientEffects() {
  const pathname = usePathname();
  const { lang } = usePortfolio();

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ── 1. Button Stars Injection (deferred until after Frame 1 Hero entrance settles) ──
    const injectStars = () => {
      document.querySelectorAll(".btn-primary").forEach((btn) => {
        if (!btn.querySelector(".btn-star")) {
          btn.insertAdjacentHTML("beforeend", STARS_HTML);
        }
      });
    };

    // ── 2. Zero-Reflow Scroll-Follow Smooth Editorial Reveal Engine ──
    // - Never calls offsetHeight or getBoundingClientRect() on mount so below-fold content-visibility:auto sections stay dormant (0ms layout cost on first load!).
    // - Relies purely on asynchronous IntersectionObserver to reveal elements cleanly when they enter 60px into the viewport.
    const autoTagRules: Array<{ sel: string; cls: string }> = [
      { sel: ".glass-card:not(#hero .glass-card)", cls: "sr4d" },
      { sel: ".project-card", cls: "sr4d" },
      { sel: ".about-stat-card", cls: "sr4d" },
      { sel: ".about-hero-stat", cls: "sr4d" },
      { sel: ".hl-card-new", cls: "sr4d" },
      { sel: ".comp-card", cls: "sr4d" },
      { sel: ".cv-deco-zone", cls: "sr4d-right" },
      { sel: ".org-card-premium", cls: "sr4d" },
      { sel: ".edu-card-3d", cls: "sr4d" },
      { sel: ".resume-edu-card", cls: "sr4d" },
      { sel: ".timeline-item", cls: "sr4d" },
    ];

    const hasRevealAncestor = (el: HTMLElement): boolean => {
      const parent = el.parentElement;
      return Boolean(parent && parent.closest(REVEAL_SELECTOR));
    };

    const tagElements = () => {
      if (prefersReduced) return;
      for (const { sel, cls } of autoTagRules) {
        document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
          if (el.closest("#hero")) return;
          if (el.matches(REVEAL_SELECTOR)) return;
          if (hasRevealAncestor(el)) return;
          el.classList.add(cls);
        });
      }

      // Rhythmic sibling stagger (1..4 max) for smooth row-by-row cascade on scroll
      const seenParents = new Set<Element>();
      document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach((el) => {
        const parent = el.parentElement;
        if (!parent || seenParents.has(parent)) return;
        seenParents.add(parent);
        let idx = 0;
        Array.from(parent.children).forEach((child) => {
          if (child instanceof HTMLElement && child.matches(REVEAL_SELECTOR)) {
            if (!child.hasAttribute("data-delay")) {
              child.setAttribute("data-delay", String((idx % 4) + 1));
            }
            idx += 1;
          }
        });
      });
    };

    const observedSet = new WeakSet<Element>();
    let resetRaf = 0;
    let scrollSweepTimer = 0;

    // ── 3. Background Tab Battery Guard (pauses shimmers only when tab is hidden; never freezes visible cards!) ──
    const onVisibilityChange = () => {
      document.documentElement.classList.toggle("shimmer-paused", document.hidden);
    };
    onVisibilityChange();
    document.addEventListener("visibilitychange", onVisibilityChange);

    const revealNow = (el: HTMLElement) => {
      el.classList.remove("sr-resetting");
      el.classList.add("visible", "sr-visible");
      enterObserver.unobserve(el);
    };

    // Trigger cleanly when element enters viewport (never pre-revealed off-screen, zero sync layout on mount!)
    const enterObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            revealNow(entry.target as HTMLElement);
          }
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px -24px 0px" }
    );

    let scrollListenerActive = false;

    const detachScrollSweep = () => {
      if (scrollListenerActive) {
        scrollListenerActive = false;
        window.removeEventListener("scroll", onScrollScheduleSweep);
        window.clearTimeout(scrollSweepTimer);
      }
    };

    const attachScrollSweep = () => {
      if (!scrollListenerActive && !prefersReduced) {
        scrollListenerActive = true;
        window.addEventListener("scroll", onScrollScheduleSweep, { passive: true });
      }
    };

    const runViewportSafetySweep = () => {
      const vh = window.innerHeight;
      const heroEl = document.getElementById("hero");
      if (heroEl && !heroEl.classList.contains("start-hero")) {
        const hRect = heroEl.getBoundingClientRect();
        if (hRect.top < vh && hRect.bottom > 0) {
          heroEl.classList.add("start-hero");
        }
      }
      const unrevealed = document.querySelectorAll<HTMLElement>(
        ".reveal:not(.visible), .sr4d:not(.sr-visible), .sr4d-left:not(.sr-visible), .sr4d-right:not(.sr-visible), .sr4d-zoom:not(.sr-visible)"
      );
      if (unrevealed.length === 0) {
        detachScrollSweep();
        return;
      }

      const nearBottom = window.scrollY + vh >= document.documentElement.scrollHeight - 80;
      const bottomLimit = nearBottom ? vh + 60 : vh - 20;
      const toShow: HTMLElement[] = [];
      unrevealed.forEach((el) => {
        const rect = el.getBoundingClientRect();
        // Skip genuinely hidden elements (display: none), but ALWAYS reveal elements already scrolled past or inside viewport
        if (rect.width === 0 && rect.height === 0) return;
        if (rect.top < bottomLimit) {
          toShow.push(el);
        }
      });
      toShow.forEach(revealNow);
      if (toShow.length === unrevealed.length) {
        detachScrollSweep();
      }
    };

    // Pause CSS animations inside sections > 300px away from viewport (huge GPU fill-rate win, zero visible pause!)
    const sectionVisibilityObserver = !prefersReduced
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              entry.target.classList.toggle("sec-offscreen", !entry.isIntersecting);
            }
          },
          { rootMargin: "300px 0px", threshold: 0 }
        )
      : null;

    const observedSections = new WeakSet<Element>();
    interface CrossfadeEntry {
      el: HTMLElement;
      inner: HTMLElement | null;
      isTopPageHeader: boolean;
      isHeroAfterSplash: boolean;
    }
    let crossfadeEntries: CrossfadeEntry[] = [];
    let splashElRef: HTMLElement | null = null;
    let crossfadeCache = new WeakMap<HTMLElement, { vis: number; dy: number }>();
    const sectionRevealedSet = new WeakSet<HTMLElement>();
    let crossfadeRaf = 0;
    let layoutMeasureTimer = 0;

    const smoothstep = (t: number) => {
      const c = Math.min(1, Math.max(0, t));
      return c * c * (3 - 2 * c);
    };

    const collectCrossfadeTargets = () => {
      crossfadeCache = new WeakMap<HTMLElement, { vis: number; dy: number }>();
      splashElRef = document.getElementById("splash-intro");
      const hasSplash = Boolean(splashElRef);
      const targets = Array.from(
        document.querySelectorAll<HTMLElement>(
          "main > section:not(#splash-intro):not(.projects-filter-bar), footer"
        )
      );
      crossfadeEntries = targets.map((el, idx) => {
        const inner = el.querySelector<HTMLElement>(":scope > .container, :scope > .footer-inner");
        return {
          el,
          inner,
          isTopPageHeader: !hasSplash && idx === 0,
          isHeroAfterSplash: hasSplash && el.id === "hero",
        };
      });
    };

    // Seamless zero-gap bidirectional scroll crossfade (strict Read-Then-Write batch — 0 layout thrashing, 0 stale heights!):
    // - Sticky #splash-intro manages its own dissolve cleanly before #hero emerges (zero double-vision text overlap).
    // - Outer <section> crossfades via pure opacity (never shifts outer background box — 0 horizontal cracks!).
    // - Inner .container glides subtly in Y and auto-reveals inner .reveal/.sr4d cards in sync (0 blank dark screens!).
    const updateSectionCrossfade = () => {
      crossfadeRaf = 0;
      if (prefersReduced || crossfadeEntries.length === 0) return;

      // Batch 1: Read all live viewport metrics BEFORE any DOM writes (immune to dynamic accordions/filters/mobile URL bar)
      const vh = window.innerHeight || 1;
      const scrollY = window.scrollY;
      const docH = document.documentElement.scrollHeight;
      const remainingBottom = Math.max(0, docH - (scrollY + vh));
      const splashH = splashElRef ? splashElRef.offsetHeight || vh : 0;
      const rects = crossfadeEntries.map((entry) => entry.el.getBoundingClientRect());

      // Batch 2: Compute & apply pure GPU opacity + inner Y glide
      for (let i = 0; i < crossfadeEntries.length; i++) {
        const { el, inner, isTopPageHeader, isHeroAfterSplash } = crossfadeEntries[i];
        const rect = rects[i];
        const top = rect.top;
        const bottom = rect.bottom;

        let vis = 1;
        let dy = 0;

        if (isHeroAfterSplash && splashH > 0) {
          // Wait until #splash-intro has cleanly dissolved before bringing #hero in (zero text ghosting)
          const heroIn = smoothstep((scrollY - splashH * 0.28) / Math.max(1, splashH * 0.36));
          const exitUp = smoothstep((vh * 0.34 - bottom) / Math.max(1, vh * 0.32));
          vis = Math.max(0, Math.min(1, heroIn * (1 - exitUp)));
          dy = (1 - heroIn) * 24 - exitUp * 18;
        } else if (!(isTopPageHeader && scrollY <= 4)) {
          // Outgoing upward: stay 100% crisp while readable, then dissolve cleanly as bottom exits top edge
          const exitStart = isTopPageHeader ? vh * 0.44 : vh * 0.36;
          const exitSpan = isTopPageHeader ? vh * 0.42 : vh * 0.34;
          const exitUp = smoothstep((exitStart - bottom) / Math.max(1, exitSpan));

          // Incoming from bottom / leaving downward: 100% bright once top rises past 72% of viewport (never dims initial page content!)
          let exitDown = isTopPageHeader ? 0 : smoothstep((top - vh * 0.72) / Math.max(1, vh * 0.3));

          // Ensure final sections & Footer always reach 100% crisp visibility near the bottom of the document
          if (bottom <= vh + 64 && remainingBottom < vh * 0.38) {
            const endFactor = smoothstep(1 - remainingBottom / Math.max(1, vh * 0.38));
            exitDown *= 1 - endFactor;
          }

          vis = Math.max(0, Math.min(1, (1 - exitUp) * (1 - exitDown)));
          dy = exitDown * 22 - exitUp * 18;
        }

        // Sync inner card reveal as soon as section emerges so cards never double-fade late
        if (vis > 0.08 && !sectionRevealedSet.has(el)) {
          sectionRevealedSet.add(el);
          el.querySelectorAll<HTMLElement>(
            ".reveal:not(.visible), .sr4d:not(.sr-visible), .sr4d-left:not(.sr-visible), .sr4d-right:not(.sr-visible), .sr4d-zoom:not(.sr-visible)"
          ).forEach(revealNow);
        }

        const prev = crossfadeCache.get(el);
        if (prev && Math.abs(prev.vis - vis) < 0.002 && Math.abs(prev.dy - dy) < 0.1) {
          continue;
        }
        crossfadeCache.set(el, { vis, dy });

        if (vis >= 0.996 && Math.abs(dy) < 0.2) {
          el.style.opacity = "";
          el.style.pointerEvents = "";
          if (inner) inner.style.transform = "";
        } else {
          el.style.opacity = vis.toFixed(3);
          el.style.pointerEvents = vis < 0.08 ? "none" : "";
          if (inner) {
            inner.style.transform = `translate3d(0, ${dy.toFixed(2)}px, 0)`;
          }
        }
      }
    };

    const scheduleCrossfade = () => {
      if (prefersReduced || crossfadeRaf) return;
      crossfadeRaf = requestAnimationFrame(updateSectionCrossfade);
    };

    const scheduleLayoutRemeasure = () => {
      if (prefersReduced) return;
      window.clearTimeout(layoutMeasureTimer);
      layoutMeasureTimer = window.setTimeout(() => {
        collectCrossfadeTargets();
        scheduleCrossfade();
      }, 60);
    };

    const bodyResizeObserver = !prefersReduced
      ? new ResizeObserver(scheduleLayoutRemeasure)
      : null;

    const observeSections = () => {
      if (!prefersReduced) collectCrossfadeTargets();
      if (!sectionVisibilityObserver) return;
      document.querySelectorAll<HTMLElement>("main section, footer").forEach((sec) => {
        if (!observedSections.has(sec)) {
          observedSections.add(sec);
          sectionVisibilityObserver.observe(sec);
        }
      });
    };
    observeSections();
    if (!prefersReduced) {
      updateSectionCrossfade();
      bodyResizeObserver?.observe(document.body);
      window.addEventListener("scroll", scheduleCrossfade, { passive: true });
      window.addEventListener("resize", scheduleLayoutRemeasure, { passive: true });
    }

    function onScrollScheduleSweep() {
      window.clearTimeout(scrollSweepTimer);
      scrollSweepTimer = window.setTimeout(runViewportSafetySweep, 120);
    }

    const registerAndPlay = (replayVisible: boolean) => {
      tagElements();
      const targets = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));

      if (prefersReduced) {
        targets.forEach((el) => el.classList.add("visible", "sr-visible"));
        return;
      }

      const toReset: HTMLElement[] = [];

      for (const el of targets) {
        const alreadyShown = el.classList.contains("visible") && el.classList.contains("sr-visible");
        if (replayVisible && alreadyShown) {
          toReset.push(el);
        }
        if (!observedSet.has(el) || (replayVisible && alreadyShown)) {
          observedSet.add(el);
          enterObserver.observe(el);
        }
      }

      if (toReset.length > 0) {
        toReset.forEach((el) => {
          el.classList.add("sr-resetting");
          el.classList.remove("visible", "sr-visible");
        });
        cancelAnimationFrame(resetRaf);
        resetRaf = requestAnimationFrame(() => {
          toReset.forEach((el) => el.classList.remove("sr-resetting"));
        });
      }
    };

    // Observe cleanly without touching layout properties during Frame 1 hydration!
    registerAndPlay(true);
    attachScrollSweep();
    const magneticController = initMagneticButtons();
    const spotlightController = initSpotlightCards();
    const tiltController = initTiltCards();

    const onDomUpdated = (e: Event) => {
      const resetAll = Boolean((e as CustomEvent<{ resetVisible?: boolean }>).detail?.resetVisible);
      injectStars();
      registerAndPlay(resetAll);
      observeSections();
      scheduleCrossfade();
      attachScrollSweep();
      magneticController.refresh();
      spotlightController.refresh();
      tiltController.refresh();
    };
    window.addEventListener("portfolio:dom-updated", onDomUpdated);

    const starsTimer = window.setTimeout(() => {
      injectStars();
      magneticController.refresh();
      spotlightController.refresh();
      tiltController.refresh();
    }, 550);

    const safetyTimer = window.setTimeout(() => {
      registerAndPlay(false);
      observeSections();
      scheduleCrossfade();
      runViewportSafetySweep();
      magneticController.refresh();
      spotlightController.refresh();
      tiltController.refresh();
    }, 650);

    return () => {
      magneticController.destroy();
      spotlightController.destroy();
      tiltController.destroy();
      window.clearTimeout(starsTimer);
      window.clearTimeout(safetyTimer);
      window.clearTimeout(scrollSweepTimer);
      window.clearTimeout(layoutMeasureTimer);
      cancelAnimationFrame(resetRaf);
      cancelAnimationFrame(crossfadeRaf);
      bodyResizeObserver?.disconnect();
      window.removeEventListener("scroll", scheduleCrossfade);
      window.removeEventListener("resize", scheduleLayoutRemeasure);
      crossfadeEntries.forEach(({ el, inner }) => {
        el.style.opacity = "";
        el.style.transform = "";
        el.style.pointerEvents = "";
        if (inner) inner.style.transform = "";
      });
      enterObserver.disconnect();
      sectionVisibilityObserver?.disconnect();
      document.querySelectorAll<HTMLElement>(".sec-offscreen").forEach((sec) => {
        sec.classList.remove("sec-offscreen");
      });
      document.removeEventListener("visibilitychange", onVisibilityChange);
      detachScrollSweep();
      window.removeEventListener("portfolio:dom-updated", onDomUpdated);
    };
  }, [pathname, lang]);

  return null;
}
