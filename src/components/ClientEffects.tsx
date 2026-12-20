"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { usePortfolio } from "@/context/PortfolioContext";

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
    const observeSections = () => {
      if (!sectionVisibilityObserver) return;
      document.querySelectorAll<HTMLElement>("main section, footer").forEach((sec) => {
        if (!observedSections.has(sec)) {
          observedSections.add(sec);
          sectionVisibilityObserver.observe(sec);
        }
      });
    };
    observeSections();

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

    const onDomUpdated = (e: Event) => {
      const resetAll = Boolean((e as CustomEvent<{ resetVisible?: boolean }>).detail?.resetVisible);
      injectStars();
      registerAndPlay(resetAll);
      observeSections();
      attachScrollSweep();
    };
    window.addEventListener("portfolio:dom-updated", onDomUpdated);

    const starsTimer = window.setTimeout(() => {
      injectStars();
    }, 550);

    const safetyTimer = window.setTimeout(() => {
      registerAndPlay(false);
      observeSections();
      runViewportSafetySweep();
    }, 650);

    return () => {
      window.clearTimeout(starsTimer);
      window.clearTimeout(safetyTimer);
      window.clearTimeout(scrollSweepTimer);
      cancelAnimationFrame(resetRaf);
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
