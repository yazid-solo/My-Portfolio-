/**
 * Centralized 3D/4D Multi-Layer Parallax & Depth-Sandwich Scrub Engine (Pure GPU, Zero Reflow)
 *
 * - Supports TWO seamlessly unified modes on the SAME single `scrollBus` + `resizeBus` loop:
 *   1. Continuous element parallax (`data-parallax="<speed>"`) for ambient halos, grids, and decorative accents.
 *   2. 4-Layer Theatrical Depth-Sandwich Scrub (`data-depth-stage` + `data-depth-layer="1|2|3|4"`):
 *      Inspired by Osmo's scroll-scrubbed depth planes (`70 / 55 / 40 / 10` ratio) while running 100% natively
 *      on Lenis/scrollBus with 0 extra dependencies, 0-frame phase lag, and 0 idle RAF.
 *      - Layer 1 (Far Backdrop): slowest recede + optional gentle dolly scale.
 *      - Layer 2 (Midground Watermark / Atmosphere): intermediate depth sink behind foreground.
 *      - Layer 3 (Focal Typography / Copy): sinks behind the rising foreground horizon ridge.
 *      - Layer 4 (Foreground Silhouette / Rising Curtain): stays anchored or rises gently into next section.
 * - Uses direct CSS individual `translate` & `scale` (and optional `opacity`) so existing `transform`
 *   animations (`reveal`, `sr4d`, `tilt-card`, `heroLandscapeDrift`) compose additively with ZERO conflict.
 * - Zero layout thrashing: measures bounds strictly on mount, resizeBus, fonts.ready, and `portfolio:dom-updated`.
 * - Respects `prefers-reduced-motion: reduce` completely and cleans up all inline styles on destroy.
 */

import {
  isReducedMotion,
  NOOP_MOTION_CONTROLLER,
  type MotionController,
} from "./motionGuards";
import { subscribeScrollFrame } from "./scrollBus";
import { subscribeLayoutResize } from "./resizeBus";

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

interface DepthStageLayer {
  el: HTMLElement;
  travelPx: number;
  scaleDelta: number;
  fadeStrength: number;
  lastY: number;
  lastScale: number;
  lastOpacity: number;
  lastHint: boolean;
  dirty: boolean;
}

interface DepthStage {
  stageTop: number;
  stageHeight: number;
  scrubDistance: number;
  layers: DepthStageLayer[];
}

interface EmergeLayer {
  el: HTMLElement;
  anchorTop: number;
  anchorHeight: number;
  travelPx: number;
  startScale: number;
  lastY: number;
  lastScale: number;
  lastHint: boolean;
  dirty: boolean;
}

const DEFAULT_MAX_PX = 40;
const VIEWPORT_MARGIN_PX = 240;
const WRITE_EPSILON_PX = 0.14;
const DESKTOP_MIN_WIDTH = 901;

// Osmo-inspired relative depth weights (Layer 1 slowest far BG -> Layer 4 rising foreground curtain)
const DEPTH_LAYER_DEFAULTS: Record<string, { yRatio: number; scaleDelta: number; fade: number }> = {
  "1": { yRatio: 0.34, scaleDelta: 0.055, fade: 0 },
  "2": { yRatio: 0.24, scaleDelta: 0.02, fade: 0.42 },
  "3": { yRatio: 0.15, scaleDelta: -0.018, fade: 0.32 },
  "4": { yRatio: -0.055, scaleDelta: 0, fade: 0 },
};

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
  if (vw <= 640 || (isCoarse && vw <= 768)) return 0.72;
  if (vw <= 900 || isCoarse) return 0.84;
  return 1;
}

function clearElementStyles(el: HTMLElement): void {
  el.removeAttribute("data-parallax-ready");
  el.style.translate = "";
}

function clearEmergeStyles(el: HTMLElement): void {
  el.removeAttribute("data-emerge-ready");
  el.style.translate = "";
  el.style.scale = "";
  el.style.willChange = "";
}

function clearDepthLayerStyles(el: HTMLElement): void {
  el.removeAttribute("data-depth-ready");
  el.style.translate = "";
  el.style.scale = "";
  el.style.opacity = "";
  el.style.willChange = "";
}

export function initParallaxScroll(): MotionController {
  if (typeof window === "undefined" || isReducedMotion()) {
    return NOOP_MOTION_CONTROLLER;
  }

  let layers: ParallaxLayer[] = [];
  let depthStages: DepthStage[] = [];
  let emergeLayers: EmergeLayer[] = [];
  let trackedElements = new Set<HTMLElement>();
  let trackedDepthElements = new Set<HTMLElement>();
  let trackedEmergeElements = new Set<HTMLElement>();
  let remeasureTimer = 0;
  let destroyed = false;
  let cachedVh = window.innerHeight || 1;
  let tabHidden = document.hidden;

  const paintFrame = (scrollY = window.scrollY) => {
    if (
      destroyed ||
      tabHidden ||
      (layers.length === 0 && depthStages.length === 0 && emergeLayers.length === 0)
    ) {
      return;
    }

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

    // 4-Layer Theatrical Depth-Sandwich Scrub (start: "0% 0%", end: "100% 0%", scrub: 0)
    for (let s = 0; s < depthStages.length; s++) {
      const stage = depthStages[s];
      const stageBottom = stage.stageTop + stage.stageHeight;
      const inWindow = stageBottom >= viewTop && stage.stageTop <= viewBottom;
      const clampedRaw = clamp((scrollY - stage.stageTop) / stage.scrubDistance, 0, 1);
      // Snap micro-settle values (<= 0.8%) cleanly back to rest so returning to y = 0 leaves 0 stale transforms
      const rawProgress = clampedRaw <= 0.008 ? 0 : clampedRaw;
      const atRest = rawProgress === 0;

      for (let j = 0; j < stage.layers.length; j++) {
        const dl = stage.layers[j];
        if (!inWindow && !dl.dirty) {
          if (dl.lastHint) {
            dl.lastHint = false;
            dl.el.style.willChange = "";
          }
          continue;
        }

        // Promote GPU raster lock strictly while actively scrubbing inside viewport (0 idle VRAM at rest/offscreen)
        const wantHint = inWindow && rawProgress > 0 && rawProgress < 0.996;
        if (wantHint !== dl.lastHint) {
          dl.lastHint = wantHint;
          if (!wantHint) {
            dl.el.style.willChange = "";
          } else if (dl.scaleDelta !== 0 && dl.fadeStrength > 0) {
            dl.el.style.willChange = "translate, scale, opacity";
          } else if (dl.scaleDelta !== 0) {
            dl.el.style.willChange = "translate, scale";
          } else if (dl.fadeStrength > 0) {
            dl.el.style.willChange = "translate, opacity";
          } else {
            dl.el.style.willChange = "translate";
          }
        }

        const nextY = atRest ? 0 : rawProgress * dl.travelPx;
        if (dl.dirty || (atRest && dl.lastY !== 0) || Math.abs(nextY - dl.lastY) >= WRITE_EPSILON_PX) {
          dl.lastY = nextY;
          dl.el.style.translate = atRest || Math.abs(nextY) < 0.08 ? "" : `0px ${nextY.toFixed(2)}px 0px`;
        }

        if (dl.scaleDelta !== 0) {
          const nextScale = atRest ? 1 : 1 + rawProgress * dl.scaleDelta;
          if (dl.dirty || (atRest && dl.lastScale !== 1) || Math.abs(nextScale - dl.lastScale) >= 0.0008) {
            dl.lastScale = nextScale;
            dl.el.style.scale = atRest || Math.abs(nextScale - 1) < 0.0005 ? "" : nextScale.toFixed(4);
          }
        }

        if (dl.fadeStrength > 0) {
          const nextOpacity = atRest ? 1 : clamp(1 - rawProgress * dl.fadeStrength, 0.12, 1);
          if (dl.dirty || (atRest && dl.lastOpacity !== 1) || Math.abs(nextOpacity - dl.lastOpacity) >= 0.004) {
            dl.lastOpacity = nextOpacity;
            dl.el.style.opacity = atRest || nextOpacity >= 0.996 ? "" : nextOpacity.toFixed(3);
          }
        }

        dl.dirty = false;
      }
    }

    // 3. Continuous Scroll-Emergence Parallax (`data-parallax-emerge`) — Desktop & Mobile parity
    for (let e = 0; e < emergeLayers.length; e++) {
      const em = emergeLayers[e];
      const emBottom = em.anchorTop + em.anchorHeight;
      const inWindow = emBottom >= viewTop && em.anchorTop <= viewBottom;
      if (!inWindow && !em.dirty) {
        if (em.lastHint) {
          em.lastHint = false;
          em.el.style.willChange = "";
        }
        continue;
      }

      const enterStart = em.anchorTop - vh * 1.02;
      const enterEnd = em.anchorTop - vh * 0.5;
      const raw = clamp((scrollY - enterStart) / Math.max(150, enterEnd - enterStart), 0, 1);
      const settled = raw >= 0.992;
      const inv = 1 - raw;
      const eased = settled ? 1 : 1 - inv * inv * inv;

      const wantHint = inWindow && raw > 0.004 && !settled;
      if (wantHint !== em.lastHint) {
        em.lastHint = wantHint;
        em.el.style.willChange = wantHint ? "translate, scale" : "";
      }

      const nextY = settled ? 0 : (1 - eased) * em.travelPx;
      const nextScale = settled ? 1 : em.startScale + (1 - em.startScale) * eased;

      if (em.dirty || (settled && em.lastY !== 0) || Math.abs(nextY - em.lastY) >= WRITE_EPSILON_PX) {
        em.lastY = nextY;
        em.el.style.translate = settled || Math.abs(nextY) < 0.08 ? "" : `0px ${nextY.toFixed(2)}px 0px`;
      }
      if (em.dirty || (settled && em.lastScale !== 1) || Math.abs(nextScale - em.lastScale) >= 0.0008) {
        em.lastScale = nextScale;
        em.el.style.scale = settled || Math.abs(nextScale - 1) < 0.0005 ? "" : nextScale.toFixed(4);
      }

      em.dirty = false;
    }
  };

  const schedulePaint = () => {
    if (
      destroyed ||
      tabHidden ||
      (layers.length === 0 && depthStages.length === 0 && emergeLayers.length === 0)
    ) {
      return;
    }
    paintFrame(window.scrollY);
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

    // Collect 4-layer Depth-Sandwich stages in the SAME read-then-write layout pass (0 extra reflows!)
    const stageEls = Array.from(document.querySelectorAll<HTMLElement>("[data-depth-stage]"));
    const nextTrackedDepth = new Set<HTMLElement>();
    const rawStages: Array<{
      stageEl: HTMLElement;
      mode: string;
      layerEls: HTMLElement[];
    }> = [];

    for (let i = 0; i < stageEls.length; i++) {
      const stageEl = stageEls[i];
      const layerEls = Array.from(stageEl.querySelectorAll<HTMLElement>("[data-depth-layer]"));
      if (layerEls.length === 0) continue;
      rawStages.push({
        stageEl,
        mode: stageEl.getAttribute("data-depth-stage") || "compact",
        layerEls,
      });
      for (let j = 0; j < layerEls.length; j++) {
        nextTrackedDepth.add(layerEls[j]);
      }
    }

    // Strict Read-Then-Write batch: measure every unique anchor & stage once before mutating any inline styles
    const anchorRectCache = new Map<HTMLElement, DOMRect>();
    const collapsedLayerFlags = new Array<boolean>(activeEntries.length);
    for (let i = 0; i < activeEntries.length; i++) {
      const { el, anchor } = activeEntries[i];
      if (!anchorRectCache.has(anchor)) {
        anchorRectCache.set(anchor, anchor.getBoundingClientRect());
      }
      // Guard: never apply `translate` to a 0x0 unpositioned wrapper (creates a collapsed containing block for absolute children).
      // Skip offsetWidth/offsetHeight inside content-visibility:auto sections so Chromium never forces eager off-screen layout.
      const insideCvAuto = Boolean(el.closest(".cv-auto-carousel, .cv-auto-marquee, .cv-auto-footer"));
      collapsedLayerFlags[i] =
        !insideCvAuto && el !== anchor && el.offsetWidth === 0 && el.offsetHeight === 0;
    }

    for (let i = 0; i < rawStages.length; i++) {
      const { stageEl } = rawStages[i];
      if (!anchorRectCache.has(stageEl)) {
        anchorRectCache.set(stageEl, stageEl.getBoundingClientRect());
      }
    }

    // Collect Scroll-Emergence Parallax targets in the SAME read-then-write pass (0 extra reflows!)
    const emergeNodes = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax-emerge]"));
    const nextTrackedEmerge = new Set<HTMLElement>();
    for (let i = 0; i < emergeNodes.length; i++) {
      const el = emergeNodes[i];
      nextTrackedEmerge.add(el);
      if (!anchorRectCache.has(el)) {
        anchorRectCache.set(el, el.getBoundingClientRect());
      }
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

    trackedDepthElements.forEach((prevEl) => {
      if (!nextTrackedDepth.has(prevEl) && prevEl.isConnected) {
        clearDepthLayerStyles(prevEl);
      }
    });
    trackedDepthElements = nextTrackedDepth;

    trackedEmergeElements.forEach((prevEl) => {
      if (!nextTrackedEmerge.has(prevEl) && prevEl.isConnected) {
        clearEmergeStyles(prevEl);
      }
    });
    trackedEmergeElements = nextTrackedEmerge;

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

    const nextDepthStages: DepthStage[] = [];
    const depthAmplitude = vh < 540 ? scale * 0.55 : scale;

    for (let i = 0; i < rawStages.length; i++) {
      const { stageEl, mode, layerEls } = rawStages[i];
      const rect = anchorRectCache.get(stageEl);
      if (!rect || rect.height < 40) continue;

      const stageTop = rect.top + scrollY;
      const stageHeight = rect.height;
      // Full scrub window matches stage height (clamped so compact headers still scrub smoothly over ~340-520px)
      const scrubDistance = Math.max(260, stageHeight);
      // Use a capped reference span so tall stages (/about) keep exact 4-layer relative speed separation
      const referenceSpan = Math.min(
        stageHeight,
        mode === "case" ? 480 : mode === "about" ? 460 : 400
      );

      const stageLayers: DepthStageLayer[] = [];
      for (let j = 0; j < layerEls.length; j++) {
        const el = layerEls[j];
        const key = el.getAttribute("data-depth-layer") || "2";
        const preset = DEPTH_LAYER_DEFAULTS[key] || DEPTH_LAYER_DEFAULTS["2"];
        const customY = el.getAttribute("data-depth-y");
        const customScale = el.getAttribute("data-depth-scale");
        const customFade = el.getAttribute("data-depth-fade");

        const yRatio = customY !== null ? parseFinite(customY, preset.yRatio) : preset.yRatio;
        const scaleDelta =
          (customScale !== null ? parseFinite(customScale, preset.scaleDelta) : preset.scaleDelta) *
          depthAmplitude;
        const fadeStrength =
          customFade !== null ? parseFinite(customFade, preset.fade) : preset.fade;

        const travelPx = clamp(yRatio * referenceSpan * depthAmplitude, -180, 180);
        el.setAttribute("data-depth-ready", "true");

        stageLayers.push({
          el,
          travelPx,
          scaleDelta,
          fadeStrength,
          lastY: Number.NaN,
          lastScale: Number.NaN,
          lastOpacity: Number.NaN,
          lastHint: false,
          dirty: true,
        });
      }

      if (stageLayers.length > 0) {
        nextDepthStages.push({
          stageTop,
          stageHeight,
          scrubDistance,
          layers: stageLayers,
        });
      }
    }

    const nextEmergeLayers: EmergeLayer[] = [];
    for (let i = 0; i < emergeNodes.length; i++) {
      const el = emergeNodes[i];
      const rect = anchorRectCache.get(el);
      if (!rect || (rect.width === 0 && rect.height === 0)) {
        clearEmergeStyles(el);
        continue;
      }
      const existingY = parseCurrentTranslateY(el);
      const anchorTop = rect.top + scrollY - existingY;
      const rawTravel = Math.max(12, Math.abs(parseFinite(el.getAttribute("data-emerge-y"), 34)));
      const travelPx = clamp(rawTravel * scale, 12, 46);
      const startScale = clamp(parseFinite(el.getAttribute("data-emerge-scale"), 0.955), 0.9, 0.99);
      el.setAttribute("data-emerge-ready", "true");

      nextEmergeLayers.push({
        el,
        anchorTop,
        anchorHeight: rect.height,
        travelPx,
        startScale,
        lastY: Number.NaN,
        lastScale: Number.NaN,
        lastHint: false,
        dirty: true,
      });
    }

    layers = nextLayers;
    depthStages = nextDepthStages;
    emergeLayers = nextEmergeLayers;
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

  const unsubscribeResize = subscribeLayoutResize(scheduleRemeasure);

  if (document.fonts && document.fonts.status !== "loaded" && typeof document.fonts.ready?.then === "function") {
    document.fonts.ready.then(() => {
      if (!destroyed) scheduleRemeasure();
    });
  }

  const unsubscribeScroll = subscribeScrollFrame(({ scrollY }) => {
    paintFrame(scrollY);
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
      trackedElements.forEach((el) => {
        if (el.isConnected) clearElementStyles(el);
      });
      trackedDepthElements.forEach((el) => {
        if (el.isConnected) clearDepthLayerStyles(el);
      });
      trackedEmergeElements.forEach((el) => {
        if (el.isConnected) clearEmergeStyles(el);
      });
      trackedElements.clear();
      trackedDepthElements.clear();
      trackedEmergeElements.clear();
      layers = [];
      depthStages = [];
      emergeLayers = [];
    },
  };
}
