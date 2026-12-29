/**
 * Centralized 3D/4D Scroll-Driven Stacking Cards Deck Engine (Zero Reflow, Zero Re-render, Pure GPU)
 *
 * - Drives smooth sticky card-deck stacking across Home Highlights, About Principles, and Resume Experience
 *   without adding external animation libraries or duplicate Lenis instances.
 * - Strict Read-Then-Write layout measurement on mount, resize, `fonts.ready`, and `portfolio:dom-updated`
 *   using non-sticky `.stack-card-sentinel` anchors (mathematically immune to sticky `getBoundingClientRect` drift).
 * - Zero layout reads during scroll, zero idle CPU/GPU (`0 RAF/s` when stationary), viewport-window culled,
 *   write-epsilon guarded, and 100% compositor-only (`transform: translate3d/scale3d` + `opacity`).
 * - Respects `prefers-reduced-motion: reduce` and cleans up every listener, attribute, and inline style on `destroy()`.
 */

import { type MotionController } from "./motionGuards";
import { subscribeScrollFrame } from "./scrollBus";
import { subscribeLayoutResize } from "./resizeBus";

interface StackCardEntry {
  slotEl: HTMLElement;
  cardEl: HTMLElement;
  mediaEl: HTMLElement | null;
  veilEl: HTMLElement | null;
  bodyEl: HTMLElement | null;
  slotTop: number;
  slotHeight: number;
  stickTop: number;
  lastScale: number;
  lastRecedeY: number;
  lastVeil: number;
  lastBodyOp: number;
  lastMediaScale: number;
  lastMediaOp: number;
  dirty: boolean;
}

interface StackDeckTrack {
  deckEl: HTMLElement;
  deckTop: number;
  deckBottom: number;
  cards: StackCardEntry[];
  lastFrontIdx: number;
}

const VIEWPORT_MARGIN_PX = 320;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  const inv = 1 - c;
  return 1 - inv * inv * inv;
}

function clearDeckDom(deck: StackDeckTrack): void {
  deck.deckEl.removeAttribute("data-stack-ready");
  for (let i = 0; i < deck.cards.length; i++) {
    const c = deck.cards[i];
    c.cardEl.removeAttribute("data-stack-front");
    c.cardEl.removeAttribute("data-stack-buried");
    c.cardEl.style.transform = "";
    if (c.veilEl) c.veilEl.style.opacity = "";
    if (c.bodyEl) c.bodyEl.style.opacity = "";
    if (c.mediaEl) {
      c.mediaEl.style.transform = "";
      c.mediaEl.style.opacity = "";
    }
  }
}

export function initStackingCards(): MotionController {
  if (typeof window === "undefined") {
    return { refresh: () => {}, destroy: () => {} };
  }

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let decks: StackDeckTrack[] = [];
  let remeasureTimer = 0;
  let destroyed = false;
  let cachedVh = window.innerHeight || 1;
  let cachedNarrow = window.innerWidth <= 900;
  let tabHidden = document.hidden;

  const paintFrame = (scrollY = window.scrollY) => {
    if (destroyed || tabHidden || prefersReduced || decks.length === 0) return;

    const vh = cachedVh;
    const viewTop = scrollY - VIEWPORT_MARGIN_PX;
    const viewBottom = scrollY + vh + VIEWPORT_MARGIN_PX;
    const scalePerCard = cachedNarrow ? 0.024 : 0.03;
    const liftPerCard = cachedNarrow ? 2.4 : 3.2;

    for (let d = 0; d < decks.length; d++) {
      const deck = decks[d];
      const inWindow = deck.deckBottom >= viewTop && deck.deckTop <= viewBottom;
      const cards = deck.cards;
      const total = cards.length;
      if (total === 0) continue;

      let frontIdx = 0;

      for (let i = 0; i < total; i++) {
        const c = cards[i];
        if (!inWindow && !c.dirty) continue;

        // 1. Entrance media dolly-zoom & clarity (mirrors reference localProgress ['start end', 'start start'])
        if (c.mediaEl) {
          const enterStart = c.slotTop - vh * 0.96;
          const enterEnd = c.slotTop - c.stickTop;
          const localP = easeOutCubic((scrollY - enterStart) / Math.max(1, enterEnd - enterStart));
          const mediaScale = 1.14 - 0.14 * localP;
          const mediaOp = 0.28 + 0.22 * localP;

          if (c.dirty || Math.abs(mediaScale - c.lastMediaScale) >= 0.0015) {
            c.lastMediaScale = mediaScale;
            c.mediaEl.style.transform =
              mediaScale <= 1.001
                ? ""
                : `scale3d(${mediaScale.toFixed(4)}, ${mediaScale.toFixed(4)}, 1)`;
          }
          if (c.dirty || Math.abs(mediaOp - c.lastMediaOp) >= 0.005) {
            c.lastMediaOp = mediaOp;
            c.mediaEl.style.opacity = mediaOp.toFixed(3);
          }
        }

        // 2. Continuous fractional depth count of newer cards stacking over card i
        let coveredDepth = 0;
        if (i < total - 1) {
          for (let j = i + 1; j < total; j++) {
            const nextCard = cards[j];
            const approachSpan = Math.max(140, Math.min(vh * 0.72, nextCard.slotHeight * 0.95));
            const coverStart = nextCard.slotTop - approachSpan;
            const coverEnd = nextCard.slotTop - nextCard.stickTop;
            const coverP = smoothstep((scrollY - coverStart) / Math.max(1, coverEnd - coverStart));
            if (coverP > 0) {
              coveredDepth += coverP;
            } else {
              // Slots are monotonic in Y, so no later card can have started covering yet
              break;
            }
          }
        }

        // Track front-most card in the deck (first card not substantially covered)
        if (coveredDepth < 0.45 && scrollY >= c.slotTop - vh * 0.65) {
          frontIdx = i;
        }

        const effectiveDepth = Math.min(coveredDepth, 5.2);
        const targetScale = 1 - effectiveDepth * scalePerCard;
        const targetRecedeY = -effectiveDepth * liftPerCard;
        const targetVeil = Math.min(0.66, effectiveDepth * 0.165);
        const targetBodyOp = Math.max(0.24, 1 - effectiveDepth * 0.25);

        if (
          c.dirty ||
          Math.abs(targetScale - c.lastScale) >= 0.0008 ||
          Math.abs(targetRecedeY - c.lastRecedeY) >= 0.12
        ) {
          c.lastScale = targetScale;
          c.lastRecedeY = targetRecedeY;
          c.cardEl.style.transform =
            effectiveDepth <= 0.002
              ? ""
              : `translate3d(0, ${targetRecedeY.toFixed(2)}px, 0) scale3d(${targetScale.toFixed(4)}, ${targetScale.toFixed(4)}, 1)`;
        }

        if (c.veilEl && (c.dirty || Math.abs(targetVeil - c.lastVeil) >= 0.005)) {
          c.lastVeil = targetVeil;
          c.veilEl.style.opacity = targetVeil <= 0.003 ? "" : targetVeil.toFixed(3);
        }

        if (c.bodyEl && (c.dirty || Math.abs(targetBodyOp - c.lastBodyOp) >= 0.005)) {
          c.lastBodyOp = targetBodyOp;
          c.bodyEl.style.opacity = targetBodyOp >= 0.995 ? "" : targetBodyOp.toFixed(3);
        }

        const isBuried = coveredDepth >= 0.85;
        if (isBuried) c.cardEl.setAttribute("data-stack-buried", "true");
        else c.cardEl.removeAttribute("data-stack-buried");

        c.dirty = false;
      }

      if (inWindow && frontIdx !== deck.lastFrontIdx) {
        deck.lastFrontIdx = frontIdx;
        for (let i = 0; i < total; i++) {
          cards[i].cardEl.setAttribute("data-stack-front", i === frontIdx ? "true" : "false");
        }
      }
    }
  };

  const schedulePaint = () => {
    if (destroyed || tabHidden || prefersReduced || decks.length === 0) return;
    paintFrame(window.scrollY);
  };

  const collectAndMeasure = () => {
    if (destroyed) return;
    cachedVh = window.innerHeight || 1;
    cachedNarrow = window.innerWidth <= 900;
    const scrollY = window.scrollY;

    const deckEls = Array.from(document.querySelectorAll<HTMLElement>("[data-stack-deck]"));
    const nextDeckSet = new Set(deckEls);

    for (let i = 0; i < decks.length; i++) {
      if (!nextDeckSet.has(decks[i].deckEl) && decks[i].deckEl.isConnected) {
        clearDeckDom(decks[i]);
      }
    }

    if (prefersReduced) {
      decks = [];
      return;
    }

    // Strict Read pass first: measure all sentinels & slots before any DOM writes
    const measuredDecks: StackDeckTrack[] = [];

    for (let d = 0; d < deckEls.length; d++) {
      const deckEl = deckEls[d];
      const deckRect = deckEl.getBoundingClientRect();
      const sentinels = Array.from(deckEl.querySelectorAll<HTMLElement>("[data-stack-sentinel]"));
      const slots = Array.from(deckEl.querySelectorAll<HTMLElement>("[data-stack-slot]"));
      const count = Math.min(sentinels.length, slots.length);
      if (count === 0) continue;

      const cards: StackCardEntry[] = [];
      for (let i = 0; i < count; i++) {
        const sentinel = sentinels[i];
        const slotEl = slots[i];
        const cardEl = slotEl.querySelector<HTMLElement>("[data-stack-card]");
        if (!cardEl) continue;

        const sRect = sentinel.getBoundingClientRect();
        const stickTop = Number.parseFloat(window.getComputedStyle(slotEl).top) || 108;

        cards.push({
          slotEl,
          cardEl,
          mediaEl: cardEl.querySelector<HTMLElement>("[data-stack-media]"),
          veilEl: cardEl.querySelector<HTMLElement>("[data-stack-veil]"),
          bodyEl: cardEl.querySelector<HTMLElement>("[data-stack-body]"),
          slotTop: sRect.top + scrollY,
          slotHeight: slotEl.offsetHeight || 420,
          stickTop,
          lastScale: Number.NaN,
          lastRecedeY: Number.NaN,
          lastVeil: Number.NaN,
          lastBodyOp: Number.NaN,
          lastMediaScale: Number.NaN,
          lastMediaOp: Number.NaN,
          dirty: true,
        });
      }

      if (cards.length > 0) {
        measuredDecks.push({
          deckEl,
          deckTop: deckRect.top + scrollY,
          deckBottom: deckRect.bottom + scrollY,
          cards,
          lastFrontIdx: -1,
        });
      }
    }

    // Write pass
    for (let d = 0; d < measuredDecks.length; d++) {
      measuredDecks[d].deckEl.setAttribute("data-stack-ready", "true");
    }

    decks = measuredDecks;
    paintFrame();
  };

  const scheduleRemeasure = () => {
    if (destroyed) return;
    window.clearTimeout(remeasureTimer);
    remeasureTimer = window.setTimeout(collectAndMeasure, 80);
  };

  const onVisibilityChange = () => {
    tabHidden = document.hidden;
    if (!tabHidden) schedulePaint();
  };

  collectAndMeasure();

  const unsubscribeResize = subscribeLayoutResize(scheduleRemeasure);
  const unsubscribeScroll = subscribeScrollFrame(({ scrollY }) => {
    paintFrame(scrollY);
  });
  document.addEventListener("visibilitychange", onVisibilityChange);

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (!destroyed) scheduleRemeasure();
    });
  }

  return {
    refresh: scheduleRemeasure,
    destroy: () => {
      destroyed = true;
      window.clearTimeout(remeasureTimer);
      unsubscribeResize();
      unsubscribeScroll();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      for (let i = 0; i < decks.length; i++) {
        clearDeckDom(decks[i]);
      }
      decks = [];
    },
  };
}
