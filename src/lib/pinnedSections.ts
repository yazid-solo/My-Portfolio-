/**
 * Centralized 3D/4D Scroll-Driven Pinned Section Storytelling Engine (Zero Reflow, Zero Re-render)
 *
 * - Drives live progress rails (`transform: scaleX/scaleY`), sticky stage elevation (`data-pin-stuck`),
 *   active chapter highlight (`data-pin-active`), and direct-DOM telemetry readouts (`textContent`)
 *   without triggering React re-renders or layout thrashing during scroll.
 * - Zero layout reads inside the scroll loop: caches section & step bounds strictly on mount,
 *   resize, `ResizeObserver(document.body)`, `fonts.ready`, and `portfolio:dom-updated`.
 * - Zero idle CPU/GPU: single passive scroll listener coalesced to one vsync `requestAnimationFrame`;
 *   sleeps immediately once scroll stops and skips sections outside the viewport window.
 * - Supports external sticky dock sync via `data-pin-dock-target="<id>"` (e.g. `/projects` filter bar).
 * - Respects `prefers-reduced-motion: reduce` (keeps semantic active step tracking clean without motion jank)
 *   and cleans up every listener, observer, attribute, and inline style on `destroy()`.
 */

import { type MotionController } from "./motionGuards";

interface PinnedStep {
  el: HTMLElement;
  top: number;
  height: number;
  mid: number;
  title: string;
  sub: string;
  accent: string;
}

interface PinnedSectionTrack {
  section: HTMLElement;
  secTop: number;
  secHeight: number;
  stickyEl: HTMLElement | null;
  stickyOverflowsViewport: boolean;
  dockEl: HTMLElement | null;
  dockTop: number;
  progressEls: Array<{ el: HTMLElement; vertical: boolean }>;
  currentEls: HTMLElement[];
  totalEls: HTMLElement[];
  titleEls: HTMLElement[];
  subEls: HTMLElement[];
  navItems: HTMLElement[];
  steps: PinnedStep[];
  lastProgress: number;
  lastActiveIdx: number;
  lastStuck: boolean | null;
}

const VIEWPORT_MARGIN_PX = 280;
const PROGRESS_EPSILON = 0.002;
const STICKY_TOP_OFFSET = 108;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function clearTrackDom(track: PinnedSectionTrack): void {
  track.section.removeAttribute("data-pinned-ready");
  if (track.stickyEl) {
    track.stickyEl.removeAttribute("data-pin-stuck");
    track.stickyEl.removeAttribute("data-pin-overflow");
    track.stickyEl.style.removeProperty("--pin-active-accent");
  }
  if (track.dockEl) {
    track.dockEl.removeAttribute("data-pin-stuck");
  }
  for (let i = 0; i < track.progressEls.length; i++) {
    track.progressEls[i].el.style.transform = "";
  }
  for (let i = 0; i < track.steps.length; i++) {
    track.steps[i].el.removeAttribute("data-pin-active");
  }
  for (let i = 0; i < track.navItems.length; i++) {
    track.navItems[i].removeAttribute("data-pin-active");
    track.navItems[i].removeAttribute("aria-current");
  }
}

export function initPinnedSections(): MotionController {
  if (typeof window === "undefined") {
    return { refresh: () => {}, destroy: () => {} };
  }

  let tracks: PinnedSectionTrack[] = [];
  let scrollRaf = 0;
  let remeasureTimer = 0;
  let destroyed = false;
  let cachedVh = window.innerHeight || 1;
  let tabHidden = document.hidden;

  const paintFrame = () => {
    scrollRaf = 0;
    if (destroyed || tabHidden || tracks.length === 0) return;

    const scrollY = window.scrollY;
    const vh = cachedVh;
    const viewTop = scrollY - VIEWPORT_MARGIN_PX;
    const viewBottom = scrollY + vh + VIEWPORT_MARGIN_PX;
    const focalY = scrollY + vh * 0.36;

    for (let t = 0; t < tracks.length; t++) {
      const tr = tracks[t];
      const secBottom = tr.secTop + tr.secHeight;
      const inWindow = secBottom >= viewTop && tr.secTop <= viewBottom;
      if (!inWindow && tr.lastActiveIdx !== -1) continue;

      // 1. Sticky engagement state (active while user is travelling inside the pinned section)
      const triggerTop = tr.dockEl ? tr.dockTop : tr.secTop;
      const triggerOffset = tr.dockEl ? 74 : STICKY_TOP_OFFSET;
      const stuck =
        scrollY + triggerOffset >= triggerTop &&
        scrollY + triggerOffset < secBottom - 120;

      if (tr.lastStuck !== stuck) {
        tr.lastStuck = stuck;
        const val = stuck ? "true" : "false";
        if (tr.stickyEl) tr.stickyEl.setAttribute("data-pin-stuck", val);
        if (tr.dockEl) tr.dockEl.setAttribute("data-pin-stuck", val);
      }

      // 2. Smooth 0..1 scroll progress through the section
      let progress = 0;
      if (tr.steps.length >= 2) {
        const firstMid = tr.steps[0].mid;
        const lastMid = tr.steps[tr.steps.length - 1].mid;
        const span = Math.max(1, lastMid - firstMid);
        progress = clamp01((focalY - firstMid) / span);
      } else {
        const span = Math.max(1, tr.secHeight - vh * 0.55);
        progress = clamp01((scrollY + STICKY_TOP_OFFSET - tr.secTop) / span);
      }

      if (Math.abs(progress - tr.lastProgress) >= PROGRESS_EPSILON) {
        tr.lastProgress = progress;
        const visualScale = Math.max(0.02, progress).toFixed(4);
        for (let p = 0; p < tr.progressEls.length; p++) {
          const item = tr.progressEls[p];
          item.el.style.transform = item.vertical
            ? `scaleY(${visualScale})`
            : `scaleX(${visualScale})`;
        }
      }

      // 3. Active chapter / step resolution (nearest step to editorial focal band)
      if (tr.steps.length > 0) {
        let nextIdx = 0;
        if (focalY <= tr.steps[0].mid) {
          nextIdx = 0;
        } else if (focalY >= tr.steps[tr.steps.length - 1].mid) {
          nextIdx = tr.steps.length - 1;
        } else {
          let bestDist = Infinity;
          for (let s = 0; s < tr.steps.length; s++) {
            const dist = Math.abs(tr.steps[s].mid - focalY);
            if (dist < bestDist) {
              bestDist = dist;
              nextIdx = s;
            }
          }
        }

        if (nextIdx !== tr.lastActiveIdx) {
          const prevIdx = tr.lastActiveIdx;
          tr.lastActiveIdx = nextIdx;

          if (prevIdx >= 0 && prevIdx < tr.steps.length) {
            tr.steps[prevIdx].el.setAttribute("data-pin-active", "false");
          }
          const activeStep = tr.steps[nextIdx];
          activeStep.el.setAttribute("data-pin-active", "true");

          // Synchronize clickable chapter nav items
          for (let n = 0; n < tr.navItems.length; n++) {
            const nav = tr.navItems[n];
            const isActive = n === nextIdx;
            nav.setAttribute("data-pin-active", isActive ? "true" : "false");
            if (isActive) nav.setAttribute("aria-current", "step");
            else nav.removeAttribute("aria-current");
          }

          // Direct-DOM live telemetry updates (0 React re-renders)
          const idxText = pad2(nextIdx + 1);
          for (let i = 0; i < tr.currentEls.length; i++) {
            tr.currentEls[i].textContent = idxText;
          }
          if (activeStep.title) {
            for (let i = 0; i < tr.titleEls.length; i++) {
              tr.titleEls[i].textContent = activeStep.title;
            }
          }
          if (tr.subEls.length > 0) {
            for (let i = 0; i < tr.subEls.length; i++) {
              tr.subEls[i].textContent = activeStep.sub;
            }
          }
          if (tr.stickyEl && activeStep.accent) {
            tr.stickyEl.style.setProperty("--pin-active-accent", activeStep.accent);
          }
        }
      }
    }
  };

  const schedulePaint = () => {
    if (destroyed || tabHidden || scrollRaf !== 0 || tracks.length === 0) return;
    scrollRaf = requestAnimationFrame(paintFrame);
  };

  const collectAndMeasure = () => {
    if (destroyed) return;
    cachedVh = window.innerHeight || 1;
    const scrollY = window.scrollY;

    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-pinned-section]"));

    // Release previous tracks cleanly if sections changed
    const nextSectionSet = new Set(sections);
    for (let i = 0; i < tracks.length; i++) {
      if (!nextSectionSet.has(tracks[i].section) && tracks[i].section.isConnected) {
        clearTrackDom(tracks[i]);
      }
    }

    // Strict Read pass first: gather DOM nodes & measure every section/step rect before writing attributes
    const rawTracks = sections.map((section) => {
      const stickyEl = section.querySelector<HTMLElement>("[data-pin-sticky]");
      const dockTargetId = section.getAttribute("data-pin-dock-target");
      const dockEl = dockTargetId ? document.getElementById(dockTargetId) : null;

      const progressSet = new Set<HTMLElement>(
        Array.from(section.querySelectorAll<HTMLElement>("[data-pin-progress]"))
      );
      if (dockEl) {
        dockEl
          .querySelectorAll<HTMLElement>("[data-pin-progress]")
          .forEach((el) => progressSet.add(el));
      }
      const progressEls = Array.from(progressSet).map((el) => ({
        el,
        vertical: el.getAttribute("data-pin-axis") === "y",
      }));

      const stepNodes = Array.from(section.querySelectorAll<HTMLElement>("[data-pin-step]"));
      const secRect = section.getBoundingClientRect();
      // Compute natural non-sticky top from the normal-flow section immediately below so re-measuring while stuck stays exact
      const dockTop = dockEl
        ? Math.max(0, secRect.top + scrollY - dockEl.offsetHeight)
        : secRect.top + scrollY;
      const stickyHeight = stickyEl ? stickyEl.offsetHeight : 0;
      const stickyTopPx = stickyEl
        ? Number.parseFloat(window.getComputedStyle(stickyEl).top) || STICKY_TOP_OFFSET
        : STICKY_TOP_OFFSET;
      const stickyOverflowsViewport =
        Boolean(stickyEl) && stickyHeight > cachedVh - stickyTopPx + 12;
      const steps: PinnedStep[] = stepNodes.map((el) => {
        const r = el.getBoundingClientRect();
        const top = r.top + scrollY;
        return {
          el,
          top,
          height: r.height,
          mid: top + r.height * 0.45,
          title: el.getAttribute("data-pin-title") || "",
          sub: el.getAttribute("data-pin-sub") || "",
          accent: el.getAttribute("data-pin-accent") || "",
        };
      });

      return {
        section,
        secTop: secRect.top + scrollY,
        secHeight: secRect.height,
        stickyEl,
        stickyOverflowsViewport,
        dockEl,
        dockTop,
        progressEls,
        currentEls: Array.from(section.querySelectorAll<HTMLElement>("[data-pin-current]")),
        totalEls: Array.from(section.querySelectorAll<HTMLElement>("[data-pin-total]")),
        titleEls: Array.from(section.querySelectorAll<HTMLElement>("[data-pin-active-title]")),
        subEls: Array.from(section.querySelectorAll<HTMLElement>("[data-pin-active-sub]")),
        navItems: Array.from(section.querySelectorAll<HTMLElement>("[data-pin-nav-item]")),
        steps,
        lastProgress: -1,
        lastActiveIdx: -1,
        lastStuck: null as boolean | null,
      };
    });

    // Write pass: initialize baseline attributes and total counts
    for (let i = 0; i < rawTracks.length; i++) {
      const tr = rawTracks[i];
      tr.section.setAttribute("data-pinned-ready", "true");
      if (tr.stickyEl) {
        if (tr.stickyOverflowsViewport) {
          tr.stickyEl.setAttribute("data-pin-overflow", "true");
        } else {
          tr.stickyEl.removeAttribute("data-pin-overflow");
        }
      }
      const totalStr = pad2(tr.steps.length);
      for (let t = 0; t < tr.totalEls.length; t++) {
        tr.totalEls[t].textContent = totalStr;
      }
      for (let s = 0; s < tr.steps.length; s++) {
        tr.steps[s].el.setAttribute("data-pin-active", s === 0 ? "true" : "false");
      }
    }

    tracks = rawTracks;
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

  const bodyResizeObserver =
    typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleRemeasure) : null;
  bodyResizeObserver?.observe(document.body);

  if (document.fonts && typeof document.fonts.ready?.then === "function") {
    document.fonts.ready.then(() => {
      if (!destroyed) scheduleRemeasure();
    });
  }

  window.addEventListener("scroll", schedulePaint, { passive: true });
  window.addEventListener("resize", scheduleRemeasure, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);

  return {
    refresh: () => {
      if (!destroyed) collectAndMeasure();
    },
    destroy: () => {
      destroyed = true;
      window.clearTimeout(remeasureTimer);
      if (scrollRaf !== 0) {
        cancelAnimationFrame(scrollRaf);
        scrollRaf = 0;
      }
      bodyResizeObserver?.disconnect();
      window.removeEventListener("scroll", schedulePaint);
      window.removeEventListener("resize", scheduleRemeasure);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      for (let i = 0; i < tracks.length; i++) {
        if (tracks[i].section.isConnected) clearTrackDom(tracks[i]);
      }
      tracks = [];
    },
  };
}
