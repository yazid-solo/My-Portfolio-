/**
 * Centralized 3D/4D Architectural Spotlight Card Engine (Pure GPU Compositor — Zero Repaint)
 *
 * - Runs strictly on fine-pointer desktop mouse input (`hover: hover`, `pointer: fine`, `pointerType === "mouse"`).
 * - Respects `prefers-reduced-motion: reduce`, pauses & clears when tab is hidden or unmounted.
 * - Zero per-card event listeners (delegated pointer/scroll/resize pipeline, O(1) idle CPU/GPU).
 * - Zero radial-gradient repaint per frame: moves pre-painted GPU orbs strictly via `translate3d` + `opacity`.
 * - Multi-card proximity border illumination (Linear/Raycast-grade 1px masked perimeter light) + liquid-lagged
 *   interior key light + counter-phase 4D caustic refraction depth.
 * - Lazily injects `.spot-rig` ONLY on first mouse proximity (0 extra DOM nodes on First Load & 0 on mobile).
 */

import {
  canRunDesktopMotion,
  computeDtScale,
  isElementRevealed,
  NOOP_MOTION_CONTROLLER,
  type MotionController,
} from "./motionGuards";
import { subscribeScrollFrame } from "./scrollBus";
import { subscribeLayoutResize } from "./resizeBus";

interface SpotlightTier {
  halo: number;
  rimSize: number;
  keySize: number;
  causticSize: number;
  surfaceMax: number;
  rimMax: number;
  allowSurface: boolean;
}

interface SpotlightCardState {
  el: HTMLElement;
  tier: SpotlightTier;
  accentRgb: string | null;
  rigInjected: boolean;
  // Cached untransformed viewport rect
  left: number;
  top: number;
  width: number;
  height: number;
  // Current smoothed optical state
  kx: number;
  ky: number;
  cx: number;
  cy: number;
  surfaceO: number;
  rimO: number;
  // Target optical state
  tkx: number;
  tky: number;
  tcx: number;
  tcy: number;
  tSurfaceO: number;
  tRimO: number;
  active: boolean;
}

export const SPOTLIGHT_CARD_SELECTOR = [
  ".glass-card",
  ".project-card",
  ".hl-card-new",
  ".stack-card-article",
  ".about-stat-card",
  ".about-hero-stat",
  ".bio-para-card",
  ".edu-card-3d",
  ".org-card-premium",
  ".cta-3d-card",
  ".cs-3d-card",
  ".comp-card",
  ".resume-stat-pill",
  ".footer-bento",
  ".hero-tagline-card",
  "#hero-stats",
  "#modal-box",
].join(", ");

const STANDARD_TIER: SpotlightTier = {
  halo: 130,
  rimSize: 320,
  keySize: 420,
  causticSize: 300,
  surfaceMax: 1,
  rimMax: 1,
  allowSurface: true,
};

const COMPACT_TIER: SpotlightTier = {
  halo: 95,
  rimSize: 220,
  keySize: 260,
  causticSize: 190,
  surfaceMax: 0.92,
  rimMax: 1,
  allowSurface: true,
};

const HERO_WIDE_TIER: SpotlightTier = {
  halo: 150,
  rimSize: 420,
  keySize: 540,
  causticSize: 380,
  surfaceMax: 0.9,
  rimMax: 1,
  allowSurface: true,
};

// Iframe-bearing or modal shells get crisp 1px perimeter rim illumination with zero interior tint
const RIM_ONLY_TIER: SpotlightTier = {
  halo: 135,
  rimSize: 380,
  keySize: 0,
  causticSize: 0,
  surfaceMax: 0,
  rimMax: 0.95,
  allowSurface: false,
};

function resolveTier(el: HTMLElement): SpotlightTier {
  if (el.classList.contains("contact-map-card") || el.id === "modal-box") {
    return RIM_ONLY_TIER;
  }
  if (
    el.classList.contains("cta-3d-card") ||
    el.classList.contains("cs-3d-card") ||
    el.classList.contains("cs-browser-frame") ||
    el.classList.contains("resume-summary-card") ||
    el.classList.contains("contact-form-card") ||
    el.classList.contains("edu-card-3d") ||
    el.classList.contains("resume-edu-card") ||
    el.classList.contains("resume-exp-card")
  ) {
    return HERO_WIDE_TIER;
  }
  if (
    el.classList.contains("about-hero-stat") ||
    el.classList.contains("resume-stat-pill") ||
    el.classList.contains("contact-item") ||
    el.classList.contains("social-3d") ||
    el.id === "hero-stats"
  ) {
    return COMPACT_TIER;
  }
  return STANDARD_TIER;
}

function parseColorToRgbTuple(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const v = raw.trim();
  if (!v || v.includes("var(") || v === "transparent" || v === "none") return null;

  // Match hex (#rgb or #rrggbb)
  const hexMatch = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    // Ignore near-neutral dark/white borders so only true semantic accents override theme --accent-rgb
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    if (max - min < 36) return null;
    return `${r}, ${g}, ${b}`;
  }

  // Match rgb(...) or rgba(...)
  const rgbMatch = v.match(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i);
  if (rgbMatch) {
    const r = Number(rgbMatch[1]);
    const g = Number(rgbMatch[2]);
    const b = Number(rgbMatch[3]);
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    if (max - min < 36) return null;
    return `${r}, ${g}, ${b}`;
  }

  return null;
}

function extractCardAccentRgb(el: HTMLElement): string | null {
  const inline = el.style;
  const candidates = [
    inline.getPropertyValue("--c"),
    inline.getPropertyValue("--sc"),
    inline.getPropertyValue("--hl-border-hover"),
    inline.getPropertyValue("--card-glow"),
    inline.borderTopColor,
    inline.borderLeftColor,
  ];
  for (const c of candidates) {
    const parsed = parseColorToRgbTuple(c);
    if (parsed) return parsed;
  }
  return null;
}

function ensureRigNode(state: SpotlightCardState): void {
  if (state.rigInjected) return;
  const { el, tier, accentRgb } = state;

  if (el.querySelector(":scope > .spot-rig")) {
    state.rigInjected = true;
    return;
  }

  const rig = document.createElement("span");
  rig.className = "spot-rig";
  rig.setAttribute("aria-hidden", "true");

  if (accentRgb) {
    el.style.setProperty("--spot-rgb", accentRgb);
  }

  if (tier.allowSurface) {
    const surface = document.createElement("span");
    surface.className = "spot-surface";

    const keyOrb = document.createElement("span");
    keyOrb.className = "spot-orb-key";
    keyOrb.style.width = `${tier.keySize}px`;
    keyOrb.style.height = `${tier.keySize}px`;

    const causticOrb = document.createElement("span");
    causticOrb.className = "spot-orb-caustic";
    causticOrb.style.width = `${tier.causticSize}px`;
    causticOrb.style.height = `${tier.causticSize}px`;

    surface.appendChild(keyOrb);
    surface.appendChild(causticOrb);
    rig.appendChild(surface);
  }

  const rim = document.createElement("span");
  rim.className = "spot-rim";

  const rimOrb = document.createElement("span");
  rimOrb.className = "spot-rim-orb";
  rimOrb.style.width = `${tier.rimSize}px`;
  rimOrb.style.height = `${tier.rimSize}px`;

  rim.appendChild(rimOrb);
  rig.appendChild(rim);

  el.prepend(rig);
  state.rigInjected = true;
}

function clearCardStyles(state: SpotlightCardState): void {
  const { el } = state;
  el.removeAttribute("data-spot-active");
  el.style.removeProperty("--spot-kx");
  el.style.removeProperty("--spot-ky");
  el.style.removeProperty("--spot-cx");
  el.style.removeProperty("--spot-cy");
  el.style.removeProperty("--spot-rx");
  el.style.removeProperty("--spot-ry");
  el.style.removeProperty("--spot-o");
  el.style.removeProperty("--spot-ro");
  state.active = false;
  state.surfaceO = 0;
  state.rimO = 0;
  state.tSurfaceO = 0;
  state.tRimO = 0;
}

export type SpotlightController = MotionController;

export function initSpotlightCards(): SpotlightController {
  if (!canRunDesktopMotion()) return NOOP_MOTION_CONTROLLER;

  const stateMap = new Map<HTMLElement, SpotlightCardState>();
  const runningSet = new Set<SpotlightCardState>();
  const litSet = new Set<SpotlightCardState>();
  let rectsDirty = true;
  let scrollQuietUntil = 0;
  let rafId: number | null = null;
  let lastTime = 0;
  let destroyed = false;

  const registerCard = (el: HTMLElement): SpotlightCardState => {
    const existing = stateMap.get(el);
    if (existing) return existing;

    const tier = resolveTier(el);
    const accentRgb = extractCardAccentRgb(el);
    el.classList.add("spotlight-card");

    const state: SpotlightCardState = {
      el,
      tier,
      accentRgb,
      rigInjected: false,
      left: 0,
      top: 0,
      width: 0,
      height: 0,
      kx: 0,
      ky: 0,
      cx: 0,
      cy: 0,
      surfaceO: 0,
      rimO: 0,
      tkx: 0,
      tky: 0,
      tcx: 0,
      tcy: 0,
      tSurfaceO: 0,
      tRimO: 0,
      active: false,
    };
    stateMap.set(el, state);
    return state;
  };

  const measureSingleCard = (state: SpotlightCardState): void => {
    const r = state.el.getBoundingClientRect();
    state.left = r.left;
    state.top = r.top;
    state.width = r.width;
    state.height = r.height;
  };

  const refreshAllRects = (): void => {
    rectsDirty = false;
    const vh = window.innerHeight || 1;
    for (const [el, state] of stateMap.entries()) {
      if (!el.isConnected) {
        runningSet.delete(state);
        litSet.delete(state);
        stateMap.delete(el);
        continue;
      }
      if (!isElementRevealed(el)) {
        state.width = 0;
        state.height = 0;
        continue;
      }
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0 || r.bottom < -220 || r.top > vh + 220) {
        state.width = 0;
        state.height = 0;
        continue;
      }
      state.left = r.left;
      state.top = r.top;
      state.width = r.width;
      state.height = r.height;
    }
  };

  const scanCards = (): void => {
    if (destroyed) return;
    document.querySelectorAll<HTMLElement>(SPOTLIGHT_CARD_SELECTOR).forEach((el) => {
      registerCard(el);
    });
    rectsDirty = true;
  };

  const writeVars = (s: SpotlightCardState): void => {
    const { el, tier } = s;
    if (!s.rigInjected) ensureRigNode(s);
    if (!s.active) {
      el.setAttribute("data-spot-active", "true");
      s.active = true;
    }

    const rimHalf = tier.rimSize * 0.5;
    el.style.setProperty("--spot-rx", `${(s.kx - rimHalf).toFixed(1)}px`);
    el.style.setProperty("--spot-ry", `${(s.ky - rimHalf).toFixed(1)}px`);
    el.style.setProperty("--spot-ro", s.rimO.toFixed(3));

    if (tier.allowSurface) {
      const keyHalf = tier.keySize * 0.5;
      const causticHalf = tier.causticSize * 0.5;
      el.style.setProperty("--spot-kx", `${(s.kx - keyHalf).toFixed(1)}px`);
      el.style.setProperty("--spot-ky", `${(s.ky - keyHalf).toFixed(1)}px`);
      el.style.setProperty("--spot-cx", `${(s.cx - causticHalf).toFixed(1)}px`);
      el.style.setProperty("--spot-cy", `${(s.cy - causticHalf).toFixed(1)}px`);
      el.style.setProperty("--spot-o", s.surfaceO.toFixed(3));
    }
  };

  const tick = (now: number): void => {
    if (destroyed || document.hidden || runningSet.size === 0) {
      rafId = null;
      lastTime = 0;
      return;
    }

    if (lastTime === 0) lastTime = now;
    const dtScale = computeDtScale(now, lastTime);
    lastTime = now;

    // Silky frame-rate-independent optical lag (60Hz / 120Hz / 144Hz identical liquid glide)
    const posEase = 1 - Math.pow(0.74, dtScale);
    const causticEase = 1 - Math.pow(0.84, dtScale);
    const fadeEase = 1 - Math.pow(0.72, dtScale);

    for (const s of Array.from(runningSet)) {
      if (!s.el.isConnected) {
        runningSet.delete(s);
        litSet.delete(s);
        continue;
      }

      s.kx += (s.tkx - s.kx) * posEase;
      s.ky += (s.tky - s.ky) * posEase;
      s.cx += (s.tcx - s.cx) * causticEase;
      s.cy += (s.tcy - s.cy) * causticEase;
      s.surfaceO += (s.tSurfaceO - s.surfaceO) * fadeEase;
      s.rimO += (s.tRimO - s.rimO) * fadeEase;

      const extinguished =
        s.tSurfaceO === 0 &&
        s.tRimO === 0 &&
        s.surfaceO < 0.008 &&
        s.rimO < 0.008;

      if (extinguished) {
        clearCardStyles(s);
        runningSet.delete(s);
        litSet.delete(s);
        continue;
      }

      writeVars(s);

      const converged =
        Math.abs(s.tkx - s.kx) < 0.35 &&
        Math.abs(s.tky - s.ky) < 0.35 &&
        Math.abs(s.tcx - s.cx) < 0.45 &&
        Math.abs(s.tcy - s.cy) < 0.45 &&
        Math.abs(s.tSurfaceO - s.surfaceO) < 0.008 &&
        Math.abs(s.tRimO - s.rimO) < 0.008;

      if (converged) {
        s.kx = s.tkx;
        s.ky = s.tky;
        s.cx = s.tcx;
        s.cy = s.tcy;
        s.surfaceO = s.tSurfaceO;
        s.rimO = s.tRimO;
        writeVars(s);
        runningSet.delete(s);
      }
    }

    if (runningSet.size > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
      lastTime = 0;
    }
  };

  const ensureLoop = (): void => {
    if (rafId === null && !destroyed && !document.hidden && runningSet.size > 0) {
      lastTime = 0;
      rafId = requestAnimationFrame(tick);
    }
  };

  const dimCard = (s: SpotlightCardState): void => {
    s.tSurfaceO = 0;
    s.tRimO = 0;
    if (s.active || s.surfaceO > 0.008 || s.rimO > 0.008) {
      runningSet.add(s);
      ensureLoop();
    } else {
      litSet.delete(s);
    }
  };

  let pointerRaf = 0;
  let pendingMx = 0;
  let pendingMy = 0;
  let pendingTarget: EventTarget | null = null;

  const processPointerMove = (): void => {
    pointerRaf = 0;
    if (destroyed || document.hidden) return;
    // Skip spotlight geometry reads during active scroll bursts (eliminates forced sync reflow if cursor shifts while scrolling)
    if (performance.now() < scrollQuietUntil) return;

    const mx = pendingMx;
    const my = pendingMy;
    const target = pendingTarget;

    // Auto-discover dynamically mounted/filtered/expanded cards (e.g. #modal-box, /projects filter, /resume expand)
    // Self-heal ONLY the hovered card when stale (never invalidate all 40+ sibling rects on a single hover!)
    if (target instanceof Element) {
      const directEl = target.closest<HTMLElement>(SPOTLIGHT_CARD_SELECTOR);
      if (directEl) {
        const directState = stateMap.get(directEl) || registerCard(directEl);
        if (!rectsDirty) {
          const staleBox =
            directState.width <= 0 ||
            directState.height <= 0 ||
            mx < directState.left - 3 ||
            mx > directState.left + directState.width + 3 ||
            my < directState.top - 3 ||
            my > directState.top + directState.height + 3;
          if (staleBox) {
            measureSingleCard(directState);
          }
        }
      }
    }

    if (rectsDirty) refreshAllRects();

    const nextLit = new Set<SpotlightCardState>();

    for (const state of stateMap.values()) {
      if (state.width <= 0 || state.height <= 0) continue;
      if (!isElementRevealed(state.el)) continue;

      const halo = state.tier.halo;
      if (
        mx < state.left - halo ||
        mx > state.left + state.width + halo ||
        my < state.top - halo ||
        my > state.top + state.height + halo
      ) {
        continue;
      }

      const edgeDx = Math.max(0, Math.max(state.left - mx, mx - (state.left + state.width)));
      const edgeDy = Math.max(0, Math.max(state.top - my, my - (state.top + state.height)));
      const edgeDist = Math.hypot(edgeDx, edgeDy);
      if (edgeDist > halo) continue;

      const isInside = edgeDist <= 0;
      const prox = isInside ? 1 : Math.max(0, 1 - edgeDist / halo);
      const smoothProx = prox * prox * (3 - 2 * prox);

      // Local pointer coordinates relative to card top-left (allowed slightly outside for continuous edge light sweep)
      const localX = mx - state.left;
      const localY = my - state.top;
      // 4D counter-phase caustic refraction glides softly across opposite quadrant for true optical glass depth
      const causticX = state.width * 0.5 + (state.width * 0.5 - localX) * 0.62;
      const causticY = state.height * 0.5 + (state.height * 0.5 - localY) * 0.62;

      const wasDark = !state.active && state.rimO < 0.02 && state.surfaceO < 0.02;
      if (wasDark) {
        // Snap orb instantly on fresh entry so light blooms cleanly right at the pointer without streaking from (0,0)
        state.kx = localX;
        state.ky = localY;
        state.cx = causticX;
        state.cy = causticY;
      }

      state.tkx = localX;
      state.tky = localY;
      state.tcx = causticX;
      state.tcy = causticY;
      state.tRimO = smoothProx * state.tier.rimMax;
      state.tSurfaceO = state.tier.allowSurface
        ? (isInside ? state.tier.surfaceMax : smoothProx * 0.22 * state.tier.surfaceMax)
        : 0;

      nextLit.add(state);
      litSet.add(state);
      runningSet.add(state);
    }

    // Smoothly extinguish cards that are no longer within proximity
    for (const prev of Array.from(litSet)) {
      if (!nextLit.has(prev)) {
        dimCard(prev);
      }
    }

    if (runningSet.size > 0) {
      ensureLoop();
    }
  };

  const onPointerMove = (e: PointerEvent): void => {
    if (e.pointerType !== "mouse" || document.hidden) return;
    pendingMx = e.clientX;
    pendingMy = e.clientY;
    pendingTarget = e.target;
    if (pointerRaf === 0) {
      pointerRaf = requestAnimationFrame(processPointerMove);
    }
  };

  const dimAll = (): void => {
    for (const s of Array.from(litSet)) {
      dimCard(s);
    }
  };

  const onPointerOut = (e: PointerEvent): void => {
    if (e.pointerType !== "mouse") return;
    if (e.relatedTarget === null || e.relatedTarget instanceof HTMLIFrameElement) {
      dimAll();
    }
  };

  const markDirty = (): void => {
    rectsDirty = true;
    dimAll();
  };

  const markScrollDirty = (): void => {
    scrollQuietUntil = performance.now() + 120;
    if (!rectsDirty) rectsDirty = true;
    if (litSet.size > 0) dimAll();
  };

  const onVisibilityChange = (): void => {
    if (document.hidden) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      for (const s of stateMap.values()) {
        if (s.active) clearCardStyles(s);
      }
      runningSet.clear();
      litSet.clear();
      rectsDirty = true;
    }
  };

  // Defer initial DOM catalog scan until after Frame 1 hydration settles (0ms First Load penalty)
  const bootRaf = requestAnimationFrame(() => {
    scanCards();
  });

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("pointerout", onPointerOut, { passive: true });
  document.addEventListener("pointerleave", dimAll, { passive: true });
  window.addEventListener("blur", dimAll, { passive: true });
  const unsubScroll = subscribeScrollFrame(markScrollDirty);
  const unsubResize = subscribeLayoutResize(markDirty);
  document.addEventListener("visibilitychange", onVisibilityChange);

  return {
    refresh: () => {
      scanCards();
    },
    destroy: () => {
      destroyed = true;
      cancelAnimationFrame(bootRaf);
      cancelAnimationFrame(pointerRaf);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerout", onPointerOut);
      document.removeEventListener("pointerleave", dimAll);
      window.removeEventListener("blur", dimAll);
      unsubScroll();
      unsubResize();
      document.removeEventListener("visibilitychange", onVisibilityChange);

      for (const s of stateMap.values()) {
        clearCardStyles(s);
        s.el.classList.remove("spotlight-card");
        s.el.style.removeProperty("--spot-rgb");
        s.el.querySelector(":scope > .spot-rig")?.remove();
      }
      stateMap.clear();
      runningSet.clear();
      litSet.clear();
    },
  };
}
