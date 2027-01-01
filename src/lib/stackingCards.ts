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
  slotTop: number;
  slotHeight: number;
  stickTop: number;
  lastScale: number;
  lastRecedeY: number;
  lastVeil: number;
  lastMediaScale: number;
  lastMediaOp: number;
  lastBuried: boolean | null;
  lastOccluded: boolean | null;
  lastCardHint: boolean;
  lastMediaHint: boolean;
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
const MAX_ACTIVE_DEPTH = 3.0;
const OCCLUDE_DEPTH = 3.4;
const REST_TRANSFORM = "translate3d(0, 0, 0)";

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
    c.cardEl.removeAttribute("data-stack-occluded");
    c.cardEl.style.transform = "";
    c.cardEl.style.willChange = "";
    if (c.veilEl) c.veilEl.style.opacity = "";
    if (c.mediaEl) {
      c.mediaEl.style.transform = "";
      c.mediaEl.style.opacity = "";
      c.mediaEl.style.willChange = "";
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
    const scalePerCard = cachedNarrow ? 0.024 : 0.032;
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
        if (!inWindow && !c.dirty) {
          if (c.lastCardHint) {
            c.lastCardHint = false;
            c.cardEl.style.willChange = "";
          }
          if (c.lastMediaHint && c.mediaEl) {
            c.lastMediaHint = false;
            c.mediaEl.style.willChange = "";
          }
          continue;
        }

        // 1. Continuous fractional depth count of newer cards stacking over card i (bounded O(1) active window!)
        let coveredDepth = 0;
        if (i < total - 1) {
          const maxCheck = Math.min(total, i + 5);
          for (let j = i + 1; j < maxCheck; j++) {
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

        // Occlude cards buried >= 3.4 layers deep so Chromium never overdraws/re-rasters 9 full overlapping cards at once
        const isOccluded = coveredDepth >= OCCLUDE_DEPTH;
        if (c.dirty || c.lastOccluded !== isOccluded) {
          c.lastOccluded = isOccluded;
          if (isOccluded) c.cardEl.setAttribute("data-stack-occluded", "true");
          else c.cardEl.removeAttribute("data-stack-occluded");
        }

        // 2. Entrance media dolly-zoom strictly during arrival on desktop (mobile keeps static artwork for 60fps touch)
        if (c.mediaEl) {
          if (cachedNarrow) {
            if (c.lastMediaHint) {
              c.lastMediaHint = false;
              c.mediaEl.style.willChange = "";
            }
            if (c.dirty || c.lastMediaScale !== 1) {
              c.lastMediaScale = 1;
              c.mediaEl.style.transform = "";
            }
            if (c.dirty || c.lastMediaOp !== 0.44) {
              c.lastMediaOp = 0.44;
              c.mediaEl.style.opacity = "0.44";
            }
          } else if (isOccluded) {
            if (c.lastMediaHint) {
              c.lastMediaHint = false;
              c.mediaEl.style.willChange = "";
            }
          } else {
            const enterStart = c.slotTop - vh * 0.96;
            const enterEnd = c.slotTop - c.stickTop;
            const localP =
              coveredDepth > 0.01
                ? 1
                : easeOutCubic((scrollY - enterStart) / Math.max(1, enterEnd - enterStart));
            const mediaScale = 1.09 - 0.09 * localP;
            const mediaOp = 0.3 + 0.2 * localP;

            // Lock raster scale on GPU strictly while the single entering image is scaling (0 idle will-change!)
            const wantMediaHint = inWindow && coveredDepth <= 0.01 && localP > 0.005 && localP < 0.995;
            if (wantMediaHint !== c.lastMediaHint) {
              c.lastMediaHint = wantMediaHint;
              c.mediaEl.style.willChange = wantMediaHint ? "transform" : "";
            }

            if (c.dirty || Math.abs(mediaScale - c.lastMediaScale) >= 0.002) {
              c.lastMediaScale = mediaScale;
              c.mediaEl.style.transform =
                mediaScale <= 1.001
                  ? REST_TRANSFORM
                  : `translate3d(0, 0, 0) scale3d(${mediaScale.toFixed(4)}, ${mediaScale.toFixed(4)}, 1)`;
            }
            if (c.dirty || Math.abs(mediaOp - c.lastMediaOp) >= 0.008) {
              c.lastMediaOp = mediaOp;
              c.mediaEl.style.opacity = mediaOp.toFixed(3);
            }
          }
        }

        // Cap active receding depth at 3.0 strata -> deeply buried cards freeze cleanly (0 DOM writes, 0 raster churn!)
        const effectiveDepth = Math.min(coveredDepth, MAX_ACTIVE_DEPTH);
        const targetScale = 1 - effectiveDepth * scalePerCard;
        const targetRecedeY = -effectiveDepth * liftPerCard;
        const targetVeil = Math.min(0.66, effectiveDepth * 0.22);

        // Lock GPU texture raster scale strictly on the 2-3 actively scaling cards (eliminates 100% of scale re-rasterization!)
        const wantCardHint =
          inWindow && !isOccluded && effectiveDepth > 0.002 && effectiveDepth < MAX_ACTIVE_DEPTH - 0.01;
        if (wantCardHint !== c.lastCardHint) {
          c.lastCardHint = wantCardHint;
          c.cardEl.style.willChange = wantCardHint ? "transform" : "";
        }

        if (
          c.dirty ||
          Math.abs(targetScale - c.lastScale) >= 0.0012 ||
          Math.abs(targetRecedeY - c.lastRecedeY) >= 0.16
        ) {
          c.lastScale = targetScale;
          c.lastRecedeY = targetRecedeY;
          c.cardEl.style.transform =
            effectiveDepth <= 0.002
              ? REST_TRANSFORM
              : `translate3d(0, ${targetRecedeY.toFixed(2)}px, 0) scale3d(${targetScale.toFixed(4)}, ${targetScale.toFixed(4)}, 1)`;
        }

        if (c.veilEl && (c.dirty || Math.abs(targetVeil - c.lastVeil) >= 0.008)) {
          c.lastVeil = targetVeil;
          c.veilEl.style.opacity = targetVeil <= 0.004 ? "0" : targetVeil.toFixed(3);
        }

        const isBuried = coveredDepth >= 0.85;
        if (c.dirty || c.lastBuried !== isBuried) {
          c.lastBuried = isBuried;
          if (isBuried) c.cardEl.setAttribute("data-stack-buried", "true");
          else c.cardEl.removeAttribute("data-stack-buried");
        }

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
          slotTop: sRect.top + scrollY,
          slotHeight: slotEl.offsetHeight || 420,
          stickTop,
          lastScale: Number.NaN,
          lastRecedeY: Number.NaN,
          lastVeil: Number.NaN,
          lastMediaScale: Number.NaN,
          lastMediaOp: Number.NaN,
          lastBuried: null,
          lastOccluded: null,
          lastCardHint: false,
          lastMediaHint: false,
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

  if (document.fonts && document.fonts.status !== "loaded" && typeof document.fonts.ready?.then === "function") {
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
