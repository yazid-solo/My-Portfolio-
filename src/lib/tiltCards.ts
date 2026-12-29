/**
 * Centralized 3D/4D Gyroscopic Tilt Card Engine (Flat-Clipped Pure GPU — Zero White Seams)
 *
 * - Runs strictly on fine-pointer desktop mouse input (`hover: hover`, `pointer: fine`, `pointerType === "mouse"`).
 * - Respects `prefers-reduced-motion: reduce`, pauses & clears when tab is hidden, scrolling, or unmounted.
 * - O(1) delegated pointer tracking (zero per-card listeners, zero loop over card grids on pointermove).
 * - Locks untransformed base rect on hover entry (zero feedback jitter, zero layout reads while moving).
 * - Keeps `transform-style: flat` to eliminate Chromium/Safari `overflow: hidden` white-seam clipping bugs
 *   while creating authentic 4D multi-plane depth via additive CSS `translate` micro-parallax on focal badges/icons.
 * - Excludes form, map, modal, and long summary wrappers for crisp ergonomics.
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

interface TiltProfile {
  maxRx: number;
  maxRy: number;
  perspective: number;
  liftY: number;
  liftScale: number;
  pressScale: number;
  parallax: number;
}

interface TiltCardState {
  el: HTMLElement;
  profile: TiltProfile;
  // Untransformed viewport rect locked on hover entry (zero oscillation while tilted)
  baseLeft: number;
  baseTop: number;
  baseWidth: number;
  baseHeight: number;
  rectLocked: boolean;
  // Spring physics state (rx, ry with velocity for silky weighted rebound)
  rx: number;
  ry: number;
  vrx: number;
  vry: number;
  liftY: number;
  scale: number;
  px: number;
  py: number;
  // Targets
  trx: number;
  try_: number;
  tLiftY: number;
  tScale: number;
  tpx: number;
  tpy: number;
  active: boolean;
  pressed: boolean;
}

export const TILT_CARD_SELECTOR = [
  ".glass-card",
  ".project-card",
  ".hl-card-new",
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
].join(", ");

const COMPACT_PROFILE: TiltProfile = {
  maxRx: 6.8,
  maxRy: 7.5,
  perspective: 860,
  liftY: -4,
  liftScale: 1.02,
  pressScale: 0.982,
  parallax: 6,
};

const SHOWCASE_PROFILE: TiltProfile = {
  maxRx: 5.5,
  maxRy: 6.2,
  perspective: 980,
  liftY: -5,
  liftScale: 1.014,
  pressScale: 0.985,
  parallax: 6.5,
};

const ARCHITECTURAL_WIDE_PROFILE: TiltProfile = {
  maxRx: 2.6,
  maxRy: 3.2,
  perspective: 1280,
  liftY: -4,
  liftScale: 1.008,
  pressScale: 0.992,
  parallax: 4.5,
};

function isTiltExcluded(el: HTMLElement): boolean {
  return (
    el.classList.contains("hero-id-card") ||
    el.classList.contains("cs-spec-card") ||
    el.classList.contains("contact-form-card") ||
    el.classList.contains("contact-map-card") ||
    el.classList.contains("resume-summary-card") ||
    el.id === "modal-box"
  );
}

function isPressableCard(el: HTMLElement): boolean {
  return (
    el.tagName === "A" ||
    el.getAttribute("role") === "button" ||
    el.classList.contains("project-card") ||
    el.classList.contains("contact-item") ||
    el.classList.contains("social-3d")
  );
}

function resolveProfile(el: HTMLElement): TiltProfile {
  if (el.classList.contains("cs-browser-frame")) {
    return ARCHITECTURAL_WIDE_PROFILE;
  }
  if (
    el.classList.contains("about-hero-stat") ||
    el.classList.contains("resume-stat-pill") ||
    el.classList.contains("social-3d") ||
    el.classList.contains("about-stat-card") ||
    el.classList.contains("contact-item") ||
    el.id === "hero-stats"
  ) {
    return COMPACT_PROFILE;
  }
  if (
    el.classList.contains("hero-tagline-card") ||
    el.classList.contains("bio-para-card") ||
    el.classList.contains("edu-card-3d") ||
    el.classList.contains("resume-edu-card") ||
    el.classList.contains("resume-exp-card") ||
    el.classList.contains("training-card-item") ||
    el.classList.contains("cta-3d-card") ||
    el.classList.contains("cs-3d-card") ||
    el.classList.contains("footer-bento")
  ) {
    return ARCHITECTURAL_WIDE_PROFILE;
  }
  return SHOWCASE_PROFILE;
}

function clearTiltStyles(state: TiltCardState): void {
  const { el } = state;
  el.removeAttribute("data-tilt-active");
  el.style.removeProperty("--tilt-p");
  el.style.removeProperty("--tilt-rx");
  el.style.removeProperty("--tilt-ry");
  el.style.removeProperty("--tilt-y");
  el.style.removeProperty("--tilt-s");
  el.style.removeProperty("--tilt-px");
  el.style.removeProperty("--tilt-py");
  state.active = false;
  state.pressed = false;
  state.rectLocked = false;
  state.rx = 0;
  state.ry = 0;
  state.vrx = 0;
  state.vry = 0;
  state.liftY = 0;
  state.scale = 1;
  state.px = 0;
  state.py = 0;
  state.trx = 0;
  state.try_ = 0;
  state.tLiftY = 0;
  state.tScale = 1;
  state.tpx = 0;
  state.tpy = 0;
}

export type TiltController = MotionController;

export function initTiltCards(): TiltController {
  if (!canRunDesktopMotion()) return NOOP_MOTION_CONTROLLER;

  const stateMap = new Map<HTMLElement, TiltCardState>();
  const runningSet = new Set<TiltCardState>();
  let hoveredState: TiltCardState | null = null;
  let rafId: number | null = null;
  let lastTime = 0;
  let destroyed = false;

  const registerCard = (el: HTMLElement): TiltCardState | null => {
    if (isTiltExcluded(el)) return null;
    const existing = stateMap.get(el);
    if (existing) return existing;

    const profile = resolveProfile(el);
    el.classList.add("tilt-ready");

    const state: TiltCardState = {
      el,
      profile,
      baseLeft: 0,
      baseTop: 0,
      baseWidth: 0,
      baseHeight: 0,
      rectLocked: false,
      rx: 0,
      ry: 0,
      vrx: 0,
      vry: 0,
      liftY: 0,
      scale: 1,
      px: 0,
      py: 0,
      trx: 0,
      try_: 0,
      tLiftY: 0,
      tScale: 1,
      tpx: 0,
      tpy: 0,
      active: false,
      pressed: false,
    };
    stateMap.set(el, state);
    return state;
  };

  const lockUntransformedRect = (state: TiltCardState): void => {
    const r = state.el.getBoundingClientRect();
    state.baseLeft = r.left;
    state.baseTop = r.top;
    state.baseWidth = r.width;
    state.baseHeight = r.height;
    state.rectLocked = r.width > 0 && r.height > 0;
  };

  const scanCards = (): void => {
    if (destroyed) return;
    for (const [el, s] of stateMap.entries()) {
      if (!el.isConnected) {
        runningSet.delete(s);
        if (hoveredState === s) hoveredState = null;
        stateMap.delete(el);
      } else if (!s.active) {
        s.rectLocked = false;
      }
    }
    document.querySelectorAll<HTMLElement>(TILT_CARD_SELECTOR).forEach((el) => {
      registerCard(el);
    });
  };

  const writeVars = (s: TiltCardState): void => {
    const { el, profile } = s;
    if (!s.active) {
      el.setAttribute("data-tilt-active", "true");
      el.style.setProperty("--tilt-p", `${profile.perspective}px`);
      s.active = true;
    }
    el.style.setProperty("--tilt-rx", `${s.rx.toFixed(2)}deg`);
    el.style.setProperty("--tilt-ry", `${s.ry.toFixed(2)}deg`);
    el.style.setProperty("--tilt-y", `${s.liftY.toFixed(2)}px`);
    el.style.setProperty("--tilt-s", s.scale.toFixed(4));
    el.style.setProperty("--tilt-px", `${s.px.toFixed(2)}px`);
    el.style.setProperty("--tilt-py", `${s.py.toFixed(2)}px`);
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

    // Weighted studio-glass gyroscopic spring (frame-rate-independent across 60Hz/120Hz/144Hz)
    const stiffness = 0.2;
    const damping = Math.pow(0.68, dtScale);
    const auxEase = 1 - Math.pow(0.72, dtScale);

    for (const s of Array.from(runningSet)) {
      if (!s.el.isConnected) {
        runningSet.delete(s);
        continue;
      }

      const arx = (s.trx - s.rx) * stiffness;
      const ary = (s.try_ - s.ry) * stiffness;
      s.vrx = (s.vrx + arx * dtScale) * damping;
      s.vry = (s.vry + ary * dtScale) * damping;
      s.rx += s.vrx * dtScale;
      s.ry += s.vry * dtScale;

      s.liftY += (s.tLiftY - s.liftY) * auxEase;
      s.scale += (s.tScale - s.scale) * auxEase;
      s.px += (s.tpx - s.px) * auxEase;
      s.py += (s.tpy - s.py) * auxEase;

      const settledAtRest =
        s.trx === 0 &&
        s.try_ === 0 &&
        s.tLiftY === 0 &&
        s.tScale === 1 &&
        Math.abs(s.rx) < 0.06 &&
        Math.abs(s.ry) < 0.06 &&
        Math.abs(s.vrx) < 0.06 &&
        Math.abs(s.vry) < 0.06 &&
        Math.abs(s.liftY) < 0.08 &&
        Math.abs(s.scale - 1) < 0.0015 &&
        Math.abs(s.px) < 0.08 &&
        Math.abs(s.py) < 0.08;

      if (settledAtRest) {
        clearTiltStyles(s);
        runningSet.delete(s);
        continue;
      }

      writeVars(s);

      const settledAtTarget =
        Math.abs(s.trx - s.rx) < 0.05 &&
        Math.abs(s.try_ - s.ry) < 0.05 &&
        Math.abs(s.vrx) < 0.05 &&
        Math.abs(s.vry) < 0.05 &&
        Math.abs(s.tLiftY - s.liftY) < 0.06 &&
        Math.abs(s.tScale - s.scale) < 0.001 &&
        Math.abs(s.tpx - s.px) < 0.06 &&
        Math.abs(s.tpy - s.py) < 0.06;

      if (settledAtTarget) {
        s.rx = s.trx;
        s.ry = s.try_;
        s.vrx = 0;
        s.vry = 0;
        s.liftY = s.tLiftY;
        s.scale = s.tScale;
        s.px = s.tpx;
        s.py = s.tpy;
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

  const releaseState = (state: TiltCardState): void => {
    state.trx = 0;
    state.try_ = 0;
    state.tLiftY = 0;
    state.tScale = 1;
    state.tpx = 0;
    state.tpy = 0;
    state.pressed = false;
    state.rectLocked = false;
    if (state.active) {
      runningSet.add(state);
      ensureLoop();
    }
  };

  const applyPointerToState = (state: TiltCardState, clientX: number, clientY: number): void => {
    if (!state.rectLocked || state.baseWidth <= 0 || state.baseHeight <= 0) {
      lockUntransformedRect(state);
      if (!state.rectLocked) return;
    }

    const { profile, baseLeft, baseTop, baseWidth, baseHeight } = state;
    const nx = Math.max(-1, Math.min(1, ((clientX - baseLeft) / baseWidth) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((clientY - baseTop) / baseHeight) * 2 - 1));

    // Dimension-aware physical auto-dampening so corners never over-project on large cards
    const widthDamp = baseWidth > 380 ? Math.max(0.42, 380 / baseWidth) : 1;
    const heightDamp = baseHeight > 380 ? Math.max(0.45, 380 / baseHeight) : 1;
    const pressFactor = state.pressed ? 0.52 : 1;

    // Physically intuitive tilt: cursor near top pushes top corner back/toward viewer cleanly
    state.trx = -ny * profile.maxRx * heightDamp * pressFactor;
    state.try_ = nx * profile.maxRy * widthDamp * pressFactor;
    state.tLiftY = state.pressed ? -1 : profile.liftY;
    state.tScale = state.pressed ? profile.pressScale : profile.liftScale;
    state.tpx = nx * profile.parallax * widthDamp * pressFactor;
    state.tpy = ny * profile.parallax * heightDamp * pressFactor;

    runningSet.add(state);
    ensureLoop();
  };

  let pointerRaf = 0;
  let pendingMx = 0;
  let pendingMy = 0;
  let pendingTarget: EventTarget | null = null;

  const processPointerMove = (): void => {
    pointerRaf = 0;
    if (destroyed || document.hidden) return;

    const hitEl =
      pendingTarget instanceof Element
        ? pendingTarget.closest<HTMLElement>(TILT_CARD_SELECTOR)
        : null;

    let targetState: TiltCardState | null = null;
    if (hitEl && !isTiltExcluded(hitEl) && isElementRevealed(hitEl)) {
      targetState = stateMap.get(hitEl) || registerCard(hitEl);
    }

    if (hoveredState && hoveredState !== targetState) {
      releaseState(hoveredState);
    }
    hoveredState = targetState;

    if (targetState) {
      applyPointerToState(targetState, pendingMx, pendingMy);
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

  const onPointerDown = (e: PointerEvent): void => {
    if (e.pointerType !== "mouse" || !(e.target instanceof Element)) return;
    // Do not compress parent card when clicking an interactive inner button or link
    if (e.target.closest("button, a, input, textarea, select") !== hoveredState?.el && e.target.closest("button, a, input, textarea, select")) {
      return;
    }
    if (hoveredState && isPressableCard(hoveredState.el)) {
      hoveredState.pressed = true;
      applyPointerToState(hoveredState, e.clientX, e.clientY);
    }
  };

  const onPointerUp = (e: PointerEvent): void => {
    if (e.pointerType !== "mouse") return;
    if (hoveredState && hoveredState.pressed) {
      hoveredState.pressed = false;
      applyPointerToState(hoveredState, e.clientX, e.clientY);
    }
  };

  const releaseHovered = (): void => {
    if (hoveredState) {
      releaseState(hoveredState);
      hoveredState = null;
    }
  };

  const onPointerOut = (e: PointerEvent): void => {
    if (e.pointerType !== "mouse") return;
    if (e.relatedTarget === null || e.relatedTarget instanceof HTMLIFrameElement) {
      releaseHovered();
    }
  };

  const onScrollOrResize = (): void => {
    releaseHovered();
    for (const s of stateMap.values()) {
      s.rectLocked = false;
    }
  };

  const onVisibilityChange = (): void => {
    if (document.hidden) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      for (const s of stateMap.values()) {
        if (s.active) clearTiltStyles(s);
        s.rectLocked = false;
      }
      runningSet.clear();
      hoveredState = null;
    }
  };

  // Defer initial DOM scan until after Frame 1 hydration settles (0ms First Load impact)
  const bootRaf = requestAnimationFrame(() => {
    scanCards();
  });

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("pointerup", onPointerUp, { passive: true });
  window.addEventListener("pointercancel", releaseHovered, { passive: true });
  document.addEventListener("pointerout", onPointerOut, { passive: true });
  document.addEventListener("pointerleave", releaseHovered, { passive: true });
  window.addEventListener("blur", releaseHovered, { passive: true });
  const unsubScroll = subscribeScrollFrame(onScrollOrResize);
  const unsubResize = subscribeLayoutResize(onScrollOrResize);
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
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", releaseHovered);
      document.removeEventListener("pointerout", onPointerOut);
      document.removeEventListener("pointerleave", releaseHovered);
      window.removeEventListener("blur", releaseHovered);
      unsubScroll();
      unsubResize();
      document.removeEventListener("visibilitychange", onVisibilityChange);

      for (const s of stateMap.values()) {
        clearTiltStyles(s);
        s.el.classList.remove("tilt-ready");
      }
      stateMap.clear();
      runningSet.clear();
      hoveredState = null;
    },
  };
}
