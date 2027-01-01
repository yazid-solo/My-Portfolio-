/**
 * Centralized 3D/4D Scroll-Driven Horizontal Exhibition Engine (Pure GPU, Zero Reflow)
 *
 * - Desktop (`>= 1024px`, `vh >= 600px`, fine pointer, `!prefers-reduced-motion`):
 *   Maps vertical scroll travel across a dynamically sized sticky runway directly to
 *   pure-GPU horizontal `translate3d(-x, 0, 0)` on the card rail (zero layout reads during scroll,
 *   zero React re-renders, sleeps immediately when idle).
 * - Mobile, Tablet, Short Landscape & Reduced Motion (`mode = "native"`):
 *   Releases the vertical runway completely and runs silky native CSS Scroll-Snap horizontal swipe
 *   (`overflow-x: auto; scroll-snap-type: x mandatory;`) with synchronized progress rail & live counter.
 * - Zero ResizeObserver feedback loops: caches track/viewport dimensions and writes runway height
 *   strictly when layout geometry genuinely changes.
 * - Cleans up all listeners, RAFs, observers, and inline styles on `destroy()`.
 */

import { isReducedMotion, type MotionController } from "./motionGuards";
import { subscribeScrollFrame } from "./scrollBus";
import { subscribeLayoutResize } from "./resizeBus";

interface HorizontalTrackState {
  section: HTMLElement;
  runway: HTMLElement;
  sticky: HTMLElement;
  viewport: HTMLElement;
  track: HTMLElement;
  cards: HTMLElement[];
  progressEl: HTMLElement | null;
  currentEl: HTMLElement | null;
  totalEl: HTMLElement | null;
  prevBtn: HTMLButtonElement | null;
  nextBtn: HTMLButtonElement | null;
  mode: "pinned" | "native";
  runwayTop: number;
  scrollRange: number;
  maxX: number;
  writtenRunwayH: number;
  lastX: number;
  lastProgress: number;
  lastActiveIdx: number;
  lastStuck: boolean | null;
  nativeScrollRaf: number;
  onNativeScroll: (() => void) | null;
}

const DESKTOP_MIN_W = 1024;
const DESKTOP_MIN_H = 600;
const VIEWPORT_MARGIN_PX = 280;
const X_EPSILON = 0.18;
const PROGRESS_EPSILON = 0.002;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function syncHud(
  st: HorizontalTrackState,
  progress: number,
  activeIdx: number,
  force = false
): void {
  if (force || Math.abs(progress - st.lastProgress) >= PROGRESS_EPSILON) {
    st.lastProgress = progress;
    if (st.progressEl) {
      st.progressEl.style.transform = `scaleX(${Math.max(0.02, progress).toFixed(4)})`;
    }
  }

  if (force || activeIdx !== st.lastActiveIdx) {
    const prevIdx = st.lastActiveIdx;
    st.lastActiveIdx = activeIdx;
    st.section.dataset.hsActiveIdx = String(activeIdx);

    if (prevIdx >= 0 && prevIdx < st.cards.length) {
      st.cards[prevIdx].setAttribute("data-hs-active", "false");
    }
    if (activeIdx >= 0 && activeIdx < st.cards.length) {
      st.cards[activeIdx].setAttribute("data-hs-active", "true");
    }
    if (st.currentEl) {
      st.currentEl.textContent = pad2(activeIdx + 1);
    }
    if (st.prevBtn) {
      st.prevBtn.disabled = activeIdx <= 0;
    }
    if (st.nextBtn) {
      st.nextBtn.disabled = activeIdx >= Math.max(0, st.cards.length - 1);
    }
  }
}

function detachNativeListener(st: HorizontalTrackState): void {
  if (st.nativeScrollRaf) {
    cancelAnimationFrame(st.nativeScrollRaf);
    st.nativeScrollRaf = 0;
  }
  if (st.onNativeScroll) {
    st.viewport.removeEventListener("scroll", st.onNativeScroll);
    st.onNativeScroll = null;
  }
}

function clearTrackState(st: HorizontalTrackState): void {
  detachNativeListener(st);
  st.section.removeAttribute("data-hscroll-mode");
  st.section.removeAttribute("data-hscroll-ready");
  delete st.section.dataset.hsRunwayTop;
  delete st.section.dataset.hsScrollRange;
  delete st.section.dataset.hsMaxX;
  delete st.section.dataset.hsActiveIdx;
  st.runway.style.height = "";
  st.sticky.removeAttribute("data-hscroll-stuck");
  st.track.style.transform = "";
  if (st.progressEl) st.progressEl.style.transform = "";
  for (let i = 0; i < st.cards.length; i++) {
    st.cards[i].removeAttribute("data-hs-active");
  }
}

export function initHorizontalScroll(): MotionController {
  if (typeof window === "undefined") {
    return { refresh: () => {}, destroy: () => {} };
  }

  let states: HorizontalTrackState[] = [];
  let remeasureTimer = 0;
  let destroyed = false;
  let cachedVh = window.innerHeight || 1;
  let tabHidden = document.hidden;
  let selfMutating = false;

  const paintPinnedFrame = (scrollY = window.scrollY) => {
    if (destroyed || tabHidden || states.length === 0) return;

    const vh = cachedVh;
    const viewTop = scrollY - VIEWPORT_MARGIN_PX;
    const viewBottom = scrollY + vh + VIEWPORT_MARGIN_PX;

    for (let i = 0; i < states.length; i++) {
      const st = states[i];
      if (st.mode !== "pinned") continue;

      const runwayBottom = st.runwayTop + st.scrollRange + vh;
      const inWindow = runwayBottom >= viewTop && st.runwayTop <= viewBottom;
      if (!inWindow && st.lastActiveIdx !== -1) continue;

      const stuck = scrollY >= st.runwayTop - 4 && scrollY <= st.runwayTop + st.scrollRange + 4;
      if (st.lastStuck !== stuck) {
        st.lastStuck = stuck;
        st.sticky.setAttribute("data-hscroll-stuck", stuck ? "true" : "false");
      }

      const progress = clamp01((scrollY - st.runwayTop) / st.scrollRange);
      const nextX = progress * st.maxX;

      if (st.lastActiveIdx === -1 || Math.abs(nextX - st.lastX) >= X_EPSILON) {
        st.lastX = nextX;
        st.track.style.transform = `translate3d(${(-nextX).toFixed(2)}px, 0, 0)`;
      }

      const count = st.cards.length;
      const activeIdx =
        count > 1 ? Math.min(count - 1, Math.max(0, Math.round(progress * (count - 1)))) : 0;
      syncHud(st, progress, activeIdx);
    }
  };

  const schedulePaint = () => {
    if (destroyed || tabHidden) return;
    paintPinnedFrame(window.scrollY);
  };

  const collectAndMeasure = () => {
    if (destroyed) return;
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 1;
    cachedVh = vh;
    const reduced = isReducedMotion();
    const isCoarse =
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(hover: none)").matches;
    const allowPinned = vw >= DESKTOP_MIN_W && vh >= DESKTOP_MIN_H && !isCoarse && !reduced;

    // Clean up existing native scroll listeners before rebuilding state list
    const prevHeightBySection = new Map<HTMLElement, number>();
    for (let i = 0; i < states.length; i++) {
      detachNativeListener(states[i]);
      prevHeightBySection.set(states[i].section, states[i].writtenRunwayH);
    }

    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-hscroll-section]"));
    const nextSectionSet = new Set(sections);
    for (let i = 0; i < states.length; i++) {
      if (!nextSectionSet.has(states[i].section) && states[i].section.isConnected) {
        clearTrackState(states[i]);
      }
    }

    if (sections.length === 0) {
      states = [];
      return;
    }

    const nextStates: HorizontalTrackState[] = [];
    selfMutating = true;

    // Strict Read pass first: measure ALL tracks & sticky heights before any DOM/style writes (0 forced reflows!)
    const rawMeasured: Array<{
      section: HTMLElement;
      runway: HTMLElement;
      sticky: HTMLElement;
      viewport: HTMLElement;
      track: HTMLElement;
      cards: HTMLElement[];
      progressEl: HTMLElement | null;
      currentEl: HTMLElement | null;
      totalEl: HTMLElement | null;
      prevBtn: HTMLButtonElement | null;
      nextBtn: HTMLButtonElement | null;
      maxX: number;
      usePinned: boolean;
      stickyH: number;
    }> = [];

    for (let i = 0; i < sections.length; i++) {
      const section = sections[i];
      const runway = section.querySelector<HTMLElement>("[data-hscroll-runway]");
      const sticky = section.querySelector<HTMLElement>("[data-hscroll-sticky]");
      const viewport = section.querySelector<HTMLElement>("[data-hscroll-viewport]");
      const track = section.querySelector<HTMLElement>("[data-hscroll-track]");
      if (!runway || !sticky || !viewport || !track) continue;

      const cards = Array.from(track.querySelectorAll<HTMLElement>(":scope > [data-hscroll-card]"));
      const progressEl = section.querySelector<HTMLElement>("[data-hscroll-progress]");
      const currentEl = section.querySelector<HTMLElement>("[data-hscroll-current]");
      const totalEl = section.querySelector<HTMLElement>("[data-hscroll-total]");
      const prevBtn = section.querySelector<HTMLButtonElement>("[data-hscroll-prev]");
      const nextBtn = section.querySelector<HTMLButtonElement>("[data-hscroll-next]");

      const trackWidth = track.scrollWidth;
      const viewportWidth = viewport.clientWidth;
      const maxX = Math.max(0, trackWidth - viewportWidth);
      const usePinned = allowPinned && cards.length >= 2 && maxX > 24;
      const stickyH = usePinned ? Math.max(vh, sticky.offsetHeight || vh) : vh;

      rawMeasured.push({
        section,
        runway,
        sticky,
        viewport,
        track,
        cards,
        progressEl,
        currentEl,
        totalEl,
        prevBtn,
        nextBtn,
        maxX,
        usePinned,
        stickyH,
      });
    }

    let anyRunwayMutated = false;

    // Write pass: apply attributes & runway heights without interleaving layout reads
    for (let i = 0; i < rawMeasured.length; i++) {
      const m = rawMeasured[i];
      const { section, runway, sticky, viewport, track, cards, progressEl, currentEl, totalEl, prevBtn, nextBtn, maxX, usePinned, stickyH } = m;

      if (totalEl) {
        totalEl.textContent = pad2(Math.max(1, cards.length));
      }

      const st: HorizontalTrackState = {
        section,
        runway,
        sticky,
        viewport,
        track,
        cards,
        progressEl,
        currentEl,
        totalEl,
        prevBtn,
        nextBtn,
        mode: usePinned ? "pinned" : "native",
        runwayTop: 0,
        scrollRange: 1,
        maxX,
        writtenRunwayH: prevHeightBySection.get(section) || 0,
        lastX: Number.NaN,
        lastProgress: -1,
        lastActiveIdx: -1,
        lastStuck: null,
        nativeScrollRaf: 0,
        onNativeScroll: null,
      };

      section.setAttribute("data-hscroll-ready", "true");
      section.setAttribute("data-hscroll-mode", st.mode);
      for (let c = 0; c < cards.length; c++) {
        cards[c].setAttribute("data-hs-active", c === 0 ? "true" : "false");
      }

      if (usePinned) {
        // Balanced vertical-to-horizontal scroll distance (brisk, never sluggish)
        const extraScroll = Math.round(Math.min(maxX * 0.92, Math.max(maxX * 0.68, 2100)));
        const targetRunwayH = Math.round(stickyH + extraScroll);
        if (Math.abs(targetRunwayH - st.writtenRunwayH) >= 2) {
          st.writtenRunwayH = targetRunwayH;
          runway.style.height = `${targetRunwayH}px`;
          anyRunwayMutated = true;
        }
        // Reset any leftover native scrollLeft when resizing from tablet -> desktop
        if (viewport.scrollLeft !== 0) viewport.scrollLeft = 0;
      } else {
        if (st.writtenRunwayH !== 0 || runway.style.height !== "") {
          st.writtenRunwayH = 0;
          runway.style.height = "";
          anyRunwayMutated = true;
        }
        track.style.transform = "";
        sticky.removeAttribute("data-hscroll-stuck");
        delete section.dataset.hsRunwayTop;
        delete section.dataset.hsScrollRange;
        delete section.dataset.hsMaxX;

        const syncNative = () => {
          st.nativeScrollRaf = 0;
          const nativeMax = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
          const p = nativeMax > 0 ? clamp01(viewport.scrollLeft / nativeMax) : 0;
          const idx =
            cards.length > 1
              ? Math.min(cards.length - 1, Math.max(0, Math.round(p * (cards.length - 1))))
              : 0;
          syncHud(st, p, idx);
        };
        const onNative = () => {
          if (st.nativeScrollRaf) return;
          st.nativeScrollRaf = requestAnimationFrame(syncNative);
        };
        st.onNativeScroll = onNative;
        viewport.addEventListener("scroll", onNative, { passive: true });
        syncHud(st, 0, 0, true);
      }

      nextStates.push(st);
    }

    const finalizePinnedBounds = () => {
      if (destroyed) return;
      const scrollYNow = window.scrollY;
      for (let i = 0; i < nextStates.length; i++) {
        const st = nextStates[i];
        if (st.mode !== "pinned") continue;
        const rect = st.runway.getBoundingClientRect();
        st.runwayTop = rect.top + scrollYNow;
        st.scrollRange = Math.max(1, rect.height - vh);
        st.section.dataset.hsRunwayTop = String(Math.round(st.runwayTop));
        st.section.dataset.hsScrollRange = String(Math.round(st.scrollRange));
        st.section.dataset.hsMaxX = String(Math.round(st.maxX));
      }
      states = nextStates;
      paintPinnedFrame();
    };

    if (anyRunwayMutated) {
      // Let the browser commit runway height writes before reading final bounds (0 synchronous forced reflow!)
      requestAnimationFrame(finalizePinnedBounds);
    } else {
      finalizePinnedBounds();
    }

    window.setTimeout(() => {
      selfMutating = false;
    }, 60);
  };

  const scheduleRemeasure = () => {
    if (destroyed || selfMutating) return;
    window.clearTimeout(remeasureTimer);
    remeasureTimer = window.setTimeout(collectAndMeasure, 90);
  };

  const onVisibilityChange = () => {
    tabHidden = document.hidden;
    if (!tabHidden) schedulePaint();
  };

  collectAndMeasure();

  const unsubscribeResize = subscribeLayoutResize(scheduleRemeasure);

  if (document.fonts && document.fonts.status !== "loaded" && typeof document.fonts.ready?.then === "function") {
    document.fonts.ready.then(() => {
      if (!destroyed) scheduleRemeasure();
    });
  }

  const unsubscribeScroll = subscribeScrollFrame(({ scrollY }) => {
    paintPinnedFrame(scrollY);
  });
  document.addEventListener("visibilitychange", onVisibilityChange);

  return {
    refresh: () => {
      if (!destroyed) collectAndMeasure();
    },
    destroy: () => {
      destroyed = true;
      window.clearTimeout(remeasureTimer);
      unsubscribeScroll();
      unsubscribeResize();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      for (let i = 0; i < states.length; i++) {
        if (states[i].section.isConnected) clearTrackState(states[i]);
      }
      states = [];
    },
  };
}
