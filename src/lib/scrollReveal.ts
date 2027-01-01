/**
 * Centralized 3D/4D Architectural Editorial Scroll Reveal Engine
 *
 * - Pure GPU compositor transitions (`transform` + `opacity`, zero `filter: blur`, zero layout thrashing).
 * - Strict `once: true` per element (never flickers or re-hides cards on reverse scroll).
 * - True row-aware visual-order batch stagger using pre-computed `IntersectionObserverEntry.boundingClientRect`
 *   (0 forced reflows; automatically adapts to 4-col, 3-col, 2-col tablet, and 1-col mobile).
 * - Clears `transition-delay` via `.sr-settled` after entrance finishes so subsequent hover/tilt/spotlight
 *   interactions respond with 0ms latency across every column.
 * - Unwraps nested card grids inside `.reveal` wrappers so every stat/competency/bio/contact card cascades individually.
 * - Instant Frame-1 entrance for above-the-fold subpage headers (optimal LCP), while below-the-fold rows
 *   genuinely wait for scroll entry.
 * - Respects `prefers-reduced-motion: reduce` completely and cleans up all observers/timers on unmount.
 */

import { type MotionController } from "./motionGuards";
import { subscribeScrollFrame } from "./scrollBus";

export const REVEAL_SELECTOR = ".reveal, .sr4d, .sr4d-left, .sr4d-right, .sr4d-zoom";

const AUTO_TAG_RULES: ReadonlyArray<{ sel: string; cls: string }> = [
  { sel: ".glass-card:not(#hero .glass-card)", cls: "sr4d" },
  { sel: ".project-card", cls: "sr4d" },
  { sel: ".about-stat-card", cls: "sr4d" },
  { sel: ".about-hero-stat", cls: "sr4d-zoom" },
  { sel: ".bio-para-card", cls: "sr4d" },
  { sel: ".hl-card-new", cls: "sr4d" },
  { sel: ".comp-card", cls: "sr4d" },
  { sel: ".cv-deco-zone", cls: "sr4d-right" },
  { sel: ".org-card-premium", cls: "sr4d" },
  { sel: ".edu-card-3d", cls: "sr4d" },
  { sel: ".resume-edu-card", cls: "sr4d" },
  { sel: ".timeline-item", cls: "sr4d" },
  { sel: ".contact-item", cls: "sr4d" },
  { sel: ".social-3d", cls: "sr4d-zoom" },
];

// Wrapper containers whose child cards should cascade individually instead of popping as one flat block
const CASCADE_WRAPPER_SELECTORS = [
  ".about-hero-stats-row",
  "#competency-grid",
  ".about-teaser-stats",
  "#bio-paragraphs",
];

// Containers whose direct card children can animate independently even when a pure layout wrapper has `.reveal`
const ALLOW_NESTED_CARD_PARENTS =
  ".about-hero-stats-row, .about-teaser-stats, #competency-grid, #bio-paragraphs, .contact-grid";

export interface ScrollRevealController extends MotionController {
  revealInViewportNow: () => void;
}

export function initScrollReveal(): ScrollRevealController {
  const noop: ScrollRevealController = {
    refresh: () => {},
    destroy: () => {},
    revealInViewportNow: () => {},
  };
  if (typeof window === "undefined") return noop;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const observedSet = new WeakSet<Element>();
  const revealedSet = new WeakSet<Element>();
  const settleTimers = new Set<number>();
  let scrollSweepTimer = 0;
  let unsubscribeScrollSweep: (() => void) | null = null;
  let bootRaf = 0;
  let refreshRaf = 0;
  let destroyed = false;

  const markSettledLater = (el: HTMLElement, delayMs: number): void => {
    const waitMs = Math.min(1150, delayMs + 760);
    const tid = window.setTimeout(() => {
      settleTimers.delete(tid);
      if (!destroyed && el.isConnected) {
        el.classList.add("sr-settled");
        el.style.removeProperty("--sr-delay");
      }
    }, waitMs);
    settleTimers.add(tid);
  };

  const revealElement = (el: HTMLElement, delayMs: number): void => {
    if (revealedSet.has(el)) return;
    revealedSet.add(el);
    enterObserver.unobserve(el);

    if (prefersReduced) {
      el.classList.remove("sr-resetting");
      el.classList.add("visible", "sr-visible", "sr-settled");
      return;
    }

    if (delayMs > 0) {
      el.style.setProperty("--sr-delay", `${delayMs}ms`);
    } else {
      el.style.removeProperty("--sr-delay");
    }

    el.classList.remove("sr-resetting");
    el.classList.add("visible", "sr-visible");
    markSettledLater(el, delayMs);
  };

  // Sort a batch of newly entering elements in crisp visual reading order (row-by-row, left-to-right)
  const revealSortedBatch = (items: Array<{ el: HTMLElement; top: number; left: number }>): void => {
    if (items.length === 0) return;

    items.sort((a, b) => {
      // Group elements within 44px vertical band into the same visual row
      if (Math.abs(a.top - b.top) > 44) return a.top - b.top;
      return a.left - b.left;
    });

    const isNarrow = window.innerWidth <= 640;
    const stepMs = isNarrow ? 45 : 70;
    const maxDelayMs = isNarrow ? 180 : 350;

    items.forEach((item, idx) => {
      const delayMs = items.length === 1 ? 0 : Math.min(idx * stepMs, maxDelayMs);
      revealElement(item.el, delayMs);
    });
  };

  const hasBlockingRevealAncestor = (el: HTMLElement): boolean => {
    const parent = el.parentElement;
    if (!parent) return false;
    const ancestor = parent.closest<HTMLElement>(REVEAL_SELECTOR);
    if (!ancestor) return false;
    // Never unblock a real visual card ancestor (e.g. .resume-summary-card) — only pure layout wrappers
    if (ancestor.classList.contains("glass-card") || ancestor.classList.contains("project-card")) {
      return true;
    }
    // Allow individual card cascades inside designated multi-card grids/groups
    if (parent.matches(ALLOW_NESTED_CARD_PARENTS) || el.closest(ALLOW_NESTED_CARD_PARENTS)) {
      ancestor.classList.add("visible", "sr-visible", "sr-settled");
      return false;
    }
    return true;
  };

  const tagElements = (): void => {
    // Ensure multi-card wrapper containers don't swallow individual child card cascades
    for (const sel of CASCADE_WRAPPER_SELECTORS) {
      document.querySelectorAll<HTMLElement>(sel).forEach((wrap) => {
        if (wrap.matches(REVEAL_SELECTOR)) {
          wrap.classList.add("visible", "sr-visible", "sr-settled");
        }
      });
    }

    if (prefersReduced) return;

    for (const { sel, cls } of AUTO_TAG_RULES) {
      document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
        if (el.closest("#hero, #splash-intro, [data-hscroll-track]")) return;
        if (el.matches(REVEAL_SELECTOR)) return;
        if (hasBlockingRevealAncestor(el)) return;
        el.classList.add(cls);
      });
    }
  };

  // Single asynchronous IntersectionObserver with zero forced reflow (uses entry.boundingClientRect)
  const enterObserver = new IntersectionObserver(
    (entries) => {
      if (destroyed) return;
      const batch: Array<{ el: HTMLElement; top: number; left: number }> = [];
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const target = entry.target as HTMLElement;
        if (revealedSet.has(target)) {
          enterObserver.unobserve(target);
          continue;
        }
        batch.push({
          el: target,
          top: entry.boundingClientRect.top,
          left: entry.boundingClientRect.left,
        });
      }
      if (batch.length > 0) {
        revealSortedBatch(batch);
      }
    },
    { threshold: 0.04, rootMargin: "0px 0px -36px 0px" }
  );

  const detachScrollSweep = (): void => {
    if (unsubscribeScrollSweep) {
      unsubscribeScrollSweep();
      unsubscribeScrollSweep = null;
      window.clearTimeout(scrollSweepTimer);
    }
  };

  const attachScrollSweep = (): void => {
    if (!unsubscribeScrollSweep && !prefersReduced && !destroyed) {
      unsubscribeScrollSweep = subscribeScrollFrame(onScrollScheduleSweep);
    }
  };

  // Viewport safety net: catches ultra-fast scrolls & bottom-of-page elements without ever revealing far-below cards
  const revealInViewportNow = (): void => {
    if (destroyed) return;
    const scrollY = window.scrollY;
    // At rest on the Home splash screen, all `.sr4d` items sit below the fold and are tracked by IntersectionObserver
    // with zero forced reflow; skipping getBoundingClientRect preserves `content-visibility: auto` on below-fold sections.
    if (scrollY < 24 && document.getElementById("splash-intro")) {
      return;
    }

    const vh = window.innerHeight || 1;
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

    const nearBottom = scrollY + vh >= document.documentElement.scrollHeight - 80;
    const bottomLimit = nearBottom ? vh + 40 : vh - 24;
    const batch: Array<{ el: HTMLElement; top: number; left: number }> = [];

    unrevealed.forEach((el) => {
      if (el.closest("#hero, #splash-intro")) return;
      const rect = el.getBoundingClientRect();
      // Skip display:none elements
      if (rect.width === 0 && rect.height === 0) return;
      // Reveal strictly elements already scrolled past or genuinely inside viewport
      if (rect.top < bottomLimit) {
        batch.push({ el, top: rect.top, left: rect.left });
      }
    });

    if (batch.length > 0) {
      revealSortedBatch(batch);
    }
    if (batch.length >= unrevealed.length) {
      detachScrollSweep();
    }
  };

  function onScrollScheduleSweep(): void {
    window.clearTimeout(scrollSweepTimer);
    scrollSweepTimer = window.setTimeout(revealInViewportNow, 220);
  }

  const registerTargets = (): void => {
    if (destroyed) return;
    tagElements();
    const targets = document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR);

    if (prefersReduced) {
      targets.forEach((el) => {
        el.classList.remove("sr-resetting");
        el.classList.add("visible", "sr-visible", "sr-settled");
        revealedSet.add(el);
      });
      return;
    }

    let hasUnrevealed = false;
    targets.forEach((el) => {
      if (el.closest("#hero, #splash-intro")) return;
      if (revealedSet.has(el) || (el.classList.contains("visible") && el.classList.contains("sr-visible"))) {
        revealedSet.add(el);
        return;
      }
      hasUnrevealed = true;
      if (!observedSet.has(el)) {
        observedSet.add(el);
        enterObserver.observe(el);
      }
    });

    if (hasUnrevealed) {
      attachScrollSweep();
    } else {
      detachScrollSweep();
    }
  };

  // Register observers immediately on mount (zero sync layout read).
  // IntersectionObserver reveals above-the-fold items on Frame 1 with zero forced reflow; only run the
  // bounding-rect fallback sweep immediately if the browser restored a mid-page scroll position.
  registerTargets();
  if (window.scrollY >= 24) {
    bootRaf = requestAnimationFrame(() => {
      if (!destroyed) revealInViewportNow();
    });
  }

  return {
    refresh: () => {
      registerTargets();
      if (window.scrollY >= 24) {
        cancelAnimationFrame(refreshRaf);
        refreshRaf = requestAnimationFrame(() => {
          if (!destroyed) revealInViewportNow();
        });
      }
    },
    revealInViewportNow,
    destroy: () => {
      destroyed = true;
      cancelAnimationFrame(bootRaf);
      cancelAnimationFrame(refreshRaf);
      detachScrollSweep();
      enterObserver.disconnect();
      for (const tid of settleTimers) {
        window.clearTimeout(tid);
      }
      settleTimers.clear();
    },
  };
}
