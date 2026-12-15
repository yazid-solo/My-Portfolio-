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
const NESTED_ITEM_SELECTOR =
  ".reveal, .sr4d, .sr4d-left, .sr4d-right, .sr4d-zoom, .glass-card, .project-card, .about-stat-card, .about-hero-stat, .hl-card-new, .comp-card, .org-card-premium, .edu-card-3d, .resume-edu-card, .timeline-item";

export default function ClientEffects() {
  const pathname = usePathname();
  const { lang } = usePortfolio();

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ── 1. Button Stars Injection (once per button) ──
    const injectStars = () => {
      document.querySelectorAll(".btn-primary").forEach((btn) => {
        if (!btn.querySelector(".btn-star")) {
          btn.insertAdjacentHTML("beforeend", STARS_HTML);
        }
      });
    };
    injectStars();

    // ── 2. True Scroll-Follow Smooth Editorial Reveal Engine ──
    // - Elements below the fold stay hidden until they actually scroll 60px into the visible viewport.
    // - Above-the-fold elements on route open play a fresh smooth entrance.
    // - Once revealed (once: true per route visit), cards stay calm (transform: none) when scrolling back up.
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

      const maxAutoHeight = window.innerHeight * 0.85;
      document
        .querySelectorAll<HTMLElement>("section:not(#hero) > .container > *:not(.gallery-nav-wrapper)")
        .forEach((el) => {
          if (el.matches(REVEAL_SELECTOR)) return;
          if (el.querySelector(NESTED_ITEM_SELECTOR)) return;
          if (el.offsetHeight > maxAutoHeight) return;
          el.classList.add("sr4d");
        });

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
    let mountRaf1 = 0;
    let mountRaf2 = 0;
    let resetRaf = 0;
    let scrollSweepTimer = 0;

    const revealNow = (el: HTMLElement) => {
      el.classList.remove("sr-resetting");
      el.classList.add("visible", "sr-visible");
      enterObserver.unobserve(el);
    };

    // Trigger ONLY after an element genuinely enters 60px into the visible viewport (never pre-revealed off-screen!)
    const enterObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            revealNow(entry.target as HTMLElement);
          }
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px -60px 0px" }
    );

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
      if (unrevealed.length === 0) return;

      const toShow: HTMLElement[] = [];
      unrevealed.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh - 40 && rect.bottom > 20 && rect.height > 0) {
          toShow.push(el);
        }
      });
      toShow.forEach(revealNow);
    };

    const onScrollScheduleSweep = () => {
      window.clearTimeout(scrollSweepTimer);
      scrollSweepTimer = window.setTimeout(runViewportSafetySweep, 140);
    };

    const registerAndPlay = (replayVisible: boolean) => {
      tagElements();
      const targets = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));

      if (prefersReduced) {
        targets.forEach((el) => el.classList.add("visible", "sr-visible"));
        return;
      }

      const vh = window.innerHeight;
      const inViewNow: HTMLElement[] = [];
      const toResetBelow: HTMLElement[] = [];

      // Single read pass (zero layout thrashing)
      const measured = targets.map((el) => ({ el, rect: el.getBoundingClientRect() }));

      for (const { el, rect } of measured) {
        const alreadyShown = el.classList.contains("visible") && el.classList.contains("sr-visible");
        const isOnScreen = rect.top < vh - 40 && rect.bottom > 0 && rect.height > 0;

        if (isOnScreen) {
          if (replayVisible || !alreadyShown) {
            inViewNow.push(el);
          }
        } else {
          // On a fresh route visit, reset persistent layout blocks (e.g. Footer) below the fold so they reveal on scroll again
          if (replayVisible && alreadyShown) {
            toResetBelow.push(el);
          }
          if (!observedSet.has(el)) {
            observedSet.add(el);
            enterObserver.observe(el);
          }
        }
      }

      if (toResetBelow.length > 0) {
        toResetBelow.forEach((el) => {
          el.classList.add("sr-resetting");
          el.classList.remove("visible", "sr-visible");
        });
        cancelAnimationFrame(resetRaf);
        resetRaf = requestAnimationFrame(() => {
          toResetBelow.forEach((el) => el.classList.remove("sr-resetting"));
        });
      }

      if (inViewNow.length > 0) {
        inViewNow.forEach((el) => {
          el.classList.add("sr-resetting");
          el.classList.remove("visible", "sr-visible");
        });
        cancelAnimationFrame(mountRaf1);
        cancelAnimationFrame(mountRaf2);
        mountRaf1 = requestAnimationFrame(() => {
          inViewNow.forEach((el) => el.classList.remove("sr-resetting"));
          mountRaf2 = requestAnimationFrame(() => {
            inViewNow.forEach(revealNow);
          });
        });
      }
    };

    // On initial mount / route arrival: animate elements currently in view, keep everything below waiting for scroll!
    registerAndPlay(true);
    window.addEventListener("scroll", onScrollScheduleSweep, { passive: true });

    const onDomUpdated = (e: Event) => {
      const resetAll = Boolean((e as CustomEvent<{ resetVisible?: boolean }>).detail?.resetVisible);
      injectStars();
      registerAndPlay(resetAll);
    };
    window.addEventListener("portfolio:dom-updated", onDomUpdated);

    const safetyTimer = window.setTimeout(() => {
      injectStars();
      registerAndPlay(false);
      runViewportSafetySweep();
    }, 260);

    return () => {
      window.clearTimeout(safetyTimer);
      window.clearTimeout(scrollSweepTimer);
      cancelAnimationFrame(mountRaf1);
      cancelAnimationFrame(mountRaf2);
      cancelAnimationFrame(resetRaf);
      enterObserver.disconnect();
      window.removeEventListener("scroll", onScrollScheduleSweep);
      window.removeEventListener("portfolio:dom-updated", onDomUpdated);
    };
  }, [pathname, lang]);

  return null;
}
