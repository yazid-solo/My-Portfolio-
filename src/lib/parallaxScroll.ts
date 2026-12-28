/**
 * Centralized 3D/4D Multi-Layer Parallax Scrolling Engine (Pure GPU, Zero Reflow)
 *
 * - Creates authentic multi-plane scroll depth (slow receding background, medium midground,
 *   faster foreground) via direct non-inherited CSS individual `el.style.translate` (`Xpx Ypx 0px`)
 *   so existing `transform` animations (`heroLandscapeDrift`, `heroMistDrift`, `floatStat`,
 *   `reveal`, `sr4d`, `tilt-card`) compose additively with ZERO descendant style invalidation.
 * - Zero layout thrashing: measures section/element document bounds strictly on mount, resize,
 *   and `portfolio:dom-updated` — ZERO `getBoundingClientRect()` calls inside the scroll loop.
 * - Zero idle CPU/GPU: single passive scroll listener coalesced to one vsync `requestAnimationFrame`;
 *   sleeps immediately when scrolling stops and skips layers outside the viewport window.
 * - Responsive & seam-safe: scales amplitude gently for tablets/phones and clamps travel against
 *   short viewport heights so backgrounds never expose empty seams and mobile stacks never collide.
 * - Respects `prefers-reduced-motion: reduce` completely and cleans up all inline styles on destroy.
 *
 * Data attributes:
 * - `data-parallax="<speed>"`       Vertical depth speed (negative = slower/farther BG, positive = faster/nearer FG)
 * - `data-parallax-x="<speed>"`     Optional subtle horizontal drift speed for ambient light halos
 * - `data-parallax-max="<px>"`      Maximum travel clamp in desktop px (default: 40)
 * - `data-parallax-origin="top"`    Anchor zero-offset at section top (`scrollY === anchorTop`) instead of viewport center
 * - `data-parallax-scope="section"` Synchronize progress to the enclosing `<section>` (handles sticky wrappers & offset halos)
 * - `data-parallax-desktop`         Apply only on desktop viewports (> 900px) so compact mobile stacks stay rock-solid
 */

import {
  isReducedMotion,
  NOOP_MOTION_CONTROLLER,
  type MotionController,
} from "./motionGuards";

interface ParallaxLayer {
  el: HTMLElement;
  anchorTop: number;
  anchorHeight: number;
  speedY: number;
  speedX: number;
  maxPx: number;
  originTop: boolean;
  lastY: number;
  lastX: number;
  dirty: boolean;
}

const DEFAULT_MAX_PX = 40;
const VIEWPORT_MARGIN_PX = 240;
const WRITE_EPSILON_PX = 0.14;
const DESKTOP_MIN_WIDTH = 901;

function clamp(val: number, min: number, max: number): number {
  return val < min ? min : val > max ? max : val;
}

function parseFinite(raw: string | null, fallback = 0): number {
  if (!raw) return fallback;
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) ? n : fallback;
}

function parseCurrentTranslateY(el: HTMLElement): number {
  const raw = el.style.translate;
  if (!raw) return 0;
  const parts = raw.trim().split(/\s+/);
  return parts.length >= 2 ? parseFinite(parts[1], 0) : 0;
}

function getViewportScale(vw: number, isCoarse: boolean): number {
  if (vw <= 640 || (isCoarse && vw <= 768)) return 0.42;
  if (vw <= 900 || isCoarse) return 0.62;
  return 1;
}

function clearElementStyles(el: HTMLElement): void {
  el.removeAttribute("data-parallax-ready");
  el.style.translate = "";
}

export function initParallaxScroll(): MotionController {
  if (typeof window === "undefined" || isReducedMotion()) {
    return NOOP_MOTION_CONTROLLER;
  }

  let layers: ParallaxLayer[] = [];
  let trackedElements = new Set<HTMLElement>();
  let scrollRaf = 0;
  let remeasureTimer = 0;
  let destroyed = false;
  let cachedVh = window.innerHeight || 1;
  let tabHidden = document.hidden;

  const paintFrame = () => {
    scrollRaf = 0;
    if (destroyed || tabHidden || layers.length === 0) return;

    const scrollY = window.scrollY;
    const vh = cachedVh;
    const viewTop = scrollY - VIEWPORT_MARGIN_PX;
    const viewBottom = scrollY + vh + VIEWPORT_MARGIN_PX;
    const viewCenter = scrollY + vh * 0.5;

    for (let i = 0; i < layers.length; i++) {
      const layer = layers[i];
      const anchorBottom = layer.anchorTop + layer.anchorHeight;
      const inWindow = anchorBottom >= viewTop && layer.anchorTop <= viewBottom;
      if (!inWindow && !layer.dirty) continue;

      const delta = layer.originTop
        ? scrollY - layer.anchorTop
        : viewCenter - (layer.anchorTop + layer.anchorHeight * 0.5);

      // Negative speed = slower/receding BG (+Y when scrolling down); positive speed = faster/nearer FG (-Y when scrolling down)
      const nextY = clamp(-layer.speedY * delta, -layer.maxPx, layer.maxPx);
      const nextX =
        layer.speedX !== 0
          ? clamp(-layer.speedX * delta, -layer.maxPx * 0.65, layer.maxPx * 0.65)
          : 0;

      const yChanged = layer.dirty || Math.abs(nextY - layer.lastY) >= WRITE_EPSILON_PX;
      const xChanged = layer.speedX !== 0 && (layer.dirty || Math.abs(nextX - layer.lastX) >= WRITE_EPSILON_PX);

      if (yChanged || xChanged) {
        layer.lastY = nextY;
        layer.lastX = nextX;
        layer.el.style.translate =
          layer.speedX !== 0
            ? `${nextX.toFixed(2)}px ${nextY.toFixed(2)}px 0px`
            : `0px ${nextY.toFixed(2)}px 0px`;
      }

      layer.dirty = false;
    }
  };

  const schedulePaint = () => {
    if (destroyed || tabHidden || scrollRaf !== 0 || layers.length === 0) return;
    scrollRaf = requestAnimationFrame(paintFrame);
  };

  const collectAndMeasure = () => {
    if (destroyed) return;
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 1;
    cachedVh = vh;
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    const isDesktop = vw >= DESKTOP_MIN_WIDTH && !isCoarse;
    const scale = getViewportScale(vw, isCoarse);
    const shortViewportCap = vh < 560 ? Math.max(12, Math.round(vh * 0.045)) : Infinity;
    const scrollY = window.scrollY;

    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    const nextTracked = new Set<HTMLElement>();
    const activeEntries: Array<{
      el: HTMLElement;
      anchor: HTMLElement;
      speedY: number;
      speedX: number;
      maxPx: number;
      originTop: boolean;
    }> = [];
    const inactiveNodes: HTMLElement[] = [];

    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      const speedY = parseFinite(el.getAttribute("data-parallax"), 0);
      const speedX = parseFinite(el.getAttribute("data-parallax-x"), 0);
      const desktopOnly = el.hasAttribute("data-parallax-desktop");

      if ((speedY === 0 && speedX === 0) || (desktopOnly && !isDesktop)) {
        inactiveNodes.push(el);
        continue;
      }

      const rawMax = Math.max(4, Math.abs(parseFinite(el.getAttribute("data-parallax-max"), DEFAULT_MAX_PX)));
      const scaledMax = Math.min(rawMax * scale, shortViewportCap);
      const scope = el.getAttribute("data-parallax-scope");
      const anchor =
        scope === "section"
          ? el.closest<HTMLElement>("section, footer") || el.parentElement || el
          : el;

      activeEntries.push({
        el,
        anchor,
        speedY,
        speedX,
        maxPx: scaledMax,
        originTop: el.getAttribute("data-parallax-origin") === "top",
      });
      nextTracked.add(el);
    }

    // Strict Read-Then-Write batch: measure every unique anchor once before mutating any inline styles
    const anchorRectCache = new Map<HTMLElement, DOMRect>();
    const collapsedLayerFlags = new Array<boolean>(activeEntries.length);
    for (let i = 0; i < activeEntries.length; i++) {
      const { el, anchor } = activeEntries[i];
      if (!anchorRectCache.has(anchor)) {
        anchorRectCache.set(anchor, anchor.getBoundingClientRect());
      }
      // Guard: never apply `translate` to a 0x0 unpositioned wrapper (creates a collapsed containing block for absolute children)
      collapsedLayerFlags[i] =
        el !== anchor && el.offsetWidth === 0 && el.offsetHeight === 0;
    }

    // Release elements removed from DOM or disabled on current breakpoint
    trackedElements.forEach((prevEl) => {
      if (!nextTracked.has(prevEl) && prevEl.isConnected) {
        clearElementStyles(prevEl);
      }
    });
    for (let i = 0; i < inactiveNodes.length; i++) {
      clearElementStyles(inactiveNodes[i]);
    }
    trackedElements = nextTracked;

    const nextLayers: ParallaxLayer[] = [];
    for (let i = 0; i < activeEntries.length; i++) {
      const item = activeEntries[i];
      const rect = anchorRectCache.get(item.anchor);
      if (collapsedLayerFlags[i] || !rect || (rect.width === 0 && rect.height === 0)) {
        clearElementStyles(item.el);
        continue;
      }

      // If anchoring directly to the element itself, subtract any existing Y translate so re-measure never drifts
      const existingY = item.anchor === item.el ? parseCurrentTranslateY(item.el) : 0;
      const anchorTop = rect.top + scrollY - existingY;
      const anchorHeight = rect.height;

      item.el.setAttribute("data-parallax-ready", "true");

      nextLayers.push({
        el: item.el,
        anchorTop,
        anchorHeight,
        speedY: item.speedY,
        speedX: item.speedX,
        maxPx: item.maxPx,
        originTop: item.originTop,
        lastY: Number.NaN,
        lastX: Number.NaN,
        dirty: true,
      });
    }

    layers = nextLayers;
    paintFrame();
  };

  const scheduleRemeasure = () => {
    if (destroyed) return;
    window.clearTimeout(remeasureTimer);
    remeasureTimer = window.setTimeout(collectAndMeasure, 75);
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
      trackedElements.forEach((el) => {
        if (el.isConnected) clearElementStyles(el);
      });
      trackedElements.clear();
      layers = [];
    },
  };
}
