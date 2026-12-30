/**
 * Centralized 3D/4D Magnetic Button Physics Engine
 *
 * - Runs strictly on fine-pointer desktop mouse input (`hover: hover`, `pointer: fine`, `pointerType === "mouse"`).
 * - Respects `prefers-reduced-motion: reduce` and pauses/cleans up when tab is hidden or unmounted.
 * - Zero per-button event listeners (delegated pointer/scroll/resize pipeline, O(1) idle CPU/GPU).
 * - Uses CSS individual `translate` + additive 3D `perspective/rotateX/rotateY` + inner micro-parallax
 *   + cursor-tracked GPU radial glint (never breaks existing `::before`/`::after`, `.btn-star`, or `.gallery-nav-btn`).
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

interface MagneticProfile {
  maxX: number;
  maxY: number;
  halo: number;
  maxRx: number;
  maxRy: number;
  innerRatio: number;
  liftScale: number;
  pressScale: number;
  glintSize: number;
  allowGlint: boolean;
}

interface MagneticSpringState {
  el: HTMLElement;
  profile: MagneticProfile;
  // Cached untransformed viewport rect (invalidated on scroll/resize/DOM updates)
  baseLeft: number;
  baseTop: number;
  width: number;
  height: number;
  // Current physics state
  x: number;
  y: number;
  vx: number;
  vy: number;
  rx: number;
  ry: number;
  scale: number;
  glow: number;
  gx: number;
  gy: number;
  // Target physics state
  tx: number;
  ty: number;
  trx: number;
  try_: number;
  tScale: number;
  tGlow: number;
  tgx: number;
  tgy: number;
  active: boolean;
  pressed: boolean;
}

export const MAGNETIC_BUTTON_SELECTOR = [
  ".btn-primary",
  ".btn-ghost",
  ".cta-btn-primary",
  ".cta-btn-ghost",
  ".btn-footer-collab",
  ".cs-btn-github",
  ".btt-btn",
  ".btt-orb",
  ".filter-pill",
  ".gallery-nav-btn",
  ".social-icon",
  ".icon-btn",
  ".nav-status-badge",
  ".footer-status-pill",
  ".premium-search-btn",
  ".modal-close-btn",
].join(", ");

const CTA_PROFILE: MagneticProfile = {
  maxX: 11,
  maxY: 8,
  halo: 30,
  maxRx: 8,
  maxRy: 9,
  innerRatio: 0.36,
  liftScale: 1.03,
  pressScale: 0.965,
  glintSize: 140,
  allowGlint: true,
};

const PILL_PROFILE: MagneticProfile = {
  maxX: 8,
  maxY: 6,
  halo: 18,
  maxRx: 6,
  maxRy: 7,
  innerRatio: 0.32,
  liftScale: 1.025,
  pressScale: 0.965,
  glintSize: 116,
  allowGlint: true,
};

const ICON_PROFILE: MagneticProfile = {
  maxX: 6,
  maxY: 6,
  halo: 14,
  maxRx: 10,
  maxRy: 10,
  innerRatio: 0.4,
  liftScale: 1.07,
  pressScale: 0.93,
  glintSize: 82,
  allowGlint: true,
};

function resolveProfile(el: HTMLElement): MagneticProfile {
  if (
    el.classList.contains("gallery-nav-btn") ||
    el.classList.contains("social-icon") ||
    el.classList.contains("icon-btn") ||
    el.classList.contains("btt-orb") ||
    el.classList.contains("premium-search-btn") ||
    el.classList.contains("modal-close-btn")
  ) {
    return ICON_PROFILE;
  }
  if (
    el.classList.contains("filter-pill") ||
    el.classList.contains("nav-status-badge") ||
    el.classList.contains("footer-status-pill")
  ) {
    return PILL_PROFILE;
  }
  return CTA_PROFILE;
}

function isDisabledControl(el: HTMLElement): boolean {
  if (el instanceof HTMLButtonElement && el.disabled) return true;
  if (el.getAttribute("aria-disabled") === "true") return true;
  return false;
}

function isElementInteractiveNow(el: HTMLElement): boolean {
  if (isDisabledControl(el)) return false;
  return isElementRevealed(el);
}

function ensureGlintNode(el: HTMLElement, profile: MagneticProfile): void {
  if (!profile.allowGlint) return;
  // .btt-btn & .btt-orb render dedicated circular visuals; keep their DOM clean
  if (el.classList.contains("btt-btn") || el.classList.contains("btt-orb")) return;
  if (el.querySelector(":scope > .mag-glint-clip")) return;

  const clip = document.createElement("span");
  clip.className = "mag-glint-clip";
  clip.setAttribute("aria-hidden", "true");

  const orb = document.createElement("span");
  orb.className = "mag-glint-orb";
  orb.style.width = `${profile.glintSize}px`;
  orb.style.height = `${profile.glintSize}px`;

  clip.appendChild(orb);
  el.prepend(clip);
}

function clearElementStyles(state: MagneticSpringState): void {
  const { el } = state;
  el.removeAttribute("data-mag-active");
  el.style.removeProperty("--mag-x");
  el.style.removeProperty("--mag-y");
  el.style.removeProperty("--mag-rx");
  el.style.removeProperty("--mag-ry");
  el.style.removeProperty("--mag-s");
  el.style.removeProperty("--mag-ix");
  el.style.removeProperty("--mag-iy");
  el.style.removeProperty("--mag-gx");
  el.style.removeProperty("--mag-gy");
  el.style.removeProperty("--mag-glow");
  state.active = false;
  state.pressed = false;
  state.x = 0;
  state.y = 0;
  state.vx = 0;
  state.vy = 0;
  state.rx = 0;
  state.ry = 0;
  state.scale = 1;
  state.glow = 0;
  state.tx = 0;
  state.ty = 0;
  state.trx = 0;
  state.try_ = 0;
  state.tScale = 1;
  state.tGlow = 0;
}

export type MagneticController = MotionController;

export function initMagneticButtons(): MagneticController {
  if (!canRunDesktopMotion()) return NOOP_MOTION_CONTROLLER;

  const stateMap = new Map<HTMLElement, MagneticSpringState>();
  const runningSet = new Set<MagneticSpringState>();
  let focusedState: MagneticSpringState | null = null;
  let rectsDirty = true;
  let scrollQuietUntil = 0;
  let rafId: number | null = null;
  let lastTime = 0;
  let destroyed = false;

  const registerElement = (el: HTMLElement): MagneticSpringState | null => {
    if (isDisabledControl(el)) return null;
    const existing = stateMap.get(el);
    if (existing) return existing;

    const profile = resolveProfile(el);
    el.classList.add("magnetic-btn");
    ensureGlintNode(el, profile);

    const state: MagneticSpringState = {
      el,
      profile,
      baseLeft: 0,
      baseTop: 0,
      width: 0,
      height: 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rx: 0,
      ry: 0,
      scale: 1,
      glow: 0,
      gx: 0,
      gy: 0,
      tx: 0,
      ty: 0,
      trx: 0,
      try_: 0,
      tScale: 1,
      tGlow: 0,
      tgx: 0,
      tgy: 0,
      active: false,
      pressed: false,
    };
    stateMap.set(el, state);
    return state;
  };

  const measureStateRect = (state: MagneticSpringState): void => {
    const r = state.el.getBoundingClientRect();
    state.width = r.width;
    state.height = r.height;
    // Subtract live magnetic offset so base coordinates NEVER feedback-oscillate while pulling
    state.baseLeft = r.left - state.x;
    state.baseTop = r.top - state.y;
  };

  const refreshAllRects = (): void => {
    rectsDirty = false;
    const vh = window.innerHeight || 1;
    for (const [el, state] of stateMap.entries()) {
      if (!el.isConnected) {
        runningSet.delete(state);
        if (focusedState === state) focusedState = null;
        stateMap.delete(el);
        continue;
      }
      if (!isElementInteractiveNow(el)) {
        state.width = 0;
        state.height = 0;
        continue;
      }
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0 || r.bottom < -200 || r.top > vh + 200) {
        state.width = 0;
        state.height = 0;
        continue;
      }
      state.width = r.width;
      state.height = r.height;
      state.baseLeft = r.left - state.x;
      state.baseTop = r.top - state.y;
    }
  };

  const scanTargets = (): void => {
    if (destroyed) return;
    document.querySelectorAll<HTMLElement>(MAGNETIC_BUTTON_SELECTOR).forEach((el) => {
      registerElement(el);
    });
    rectsDirty = true;
  };

  const releaseState = (state: MagneticSpringState): void => {
    state.tx = 0;
    state.ty = 0;
    state.trx = 0;
    state.try_ = 0;
    state.tScale = 1;
    state.tGlow = 0;
    state.pressed = false;
    if (state.active) {
      runningSet.add(state);
      ensureLoop();
    }
  };

  const writeVars = (s: MagneticSpringState): void => {
    const { el, profile } = s;
    if (!s.active) {
      el.setAttribute("data-mag-active", "true");
      s.active = true;
    }
    el.style.setProperty("--mag-x", `${s.x.toFixed(2)}px`);
    el.style.setProperty("--mag-y", `${s.y.toFixed(2)}px`);
    el.style.setProperty("--mag-rx", `${s.rx.toFixed(2)}deg`);
    el.style.setProperty("--mag-ry", `${s.ry.toFixed(2)}deg`);
    el.style.setProperty("--mag-s", s.scale.toFixed(4));
    el.style.setProperty("--mag-ix", `${(s.x * profile.innerRatio).toFixed(2)}px`);
    el.style.setProperty("--mag-iy", `${(s.y * profile.innerRatio).toFixed(2)}px`);

    if (profile.allowGlint && !el.classList.contains("btt-btn") && !el.classList.contains("btt-orb")) {
      const half = profile.glintSize * 0.5;
      el.style.setProperty("--mag-gx", `${(s.gx - half).toFixed(1)}px`);
      el.style.setProperty("--mag-gy", `${(s.gy - half).toFixed(1)}px`);
      el.style.setProperty("--mag-glow", s.glow.toFixed(3));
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

    // Frame-rate-independent elastic spring constants (identical feel on 60Hz, 120Hz, 144Hz)
    const stiffness = 0.24;
    const damping = Math.pow(0.68, dtScale);
    const rotEase = 1 - Math.pow(0.72, dtScale);
    const glowEase = 1 - Math.pow(0.68, dtScale);

    for (const s of Array.from(runningSet)) {
      if (!s.el.isConnected) {
        runningSet.delete(s);
        continue;
      }

      const ax = (s.tx - s.x) * stiffness;
      const ay = (s.ty - s.y) * stiffness;
      s.vx = (s.vx + ax * dtScale) * damping;
      s.vy = (s.vy + ay * dtScale) * damping;
      s.x += s.vx * dtScale;
      s.y += s.vy * dtScale;

      s.rx += (s.trx - s.rx) * rotEase;
      s.ry += (s.try_ - s.ry) * rotEase;
      s.scale += (s.tScale - s.scale) * rotEase;
      s.glow += (s.tGlow - s.glow) * glowEase;
      s.gx += (s.tgx - s.gx) * glowEase;
      s.gy += (s.tgy - s.gy) * glowEase;

      const settledAtRest =
        s.tx === 0 &&
        s.ty === 0 &&
        s.tGlow === 0 &&
        Math.abs(s.x) < 0.08 &&
        Math.abs(s.y) < 0.08 &&
        Math.abs(s.vx) < 0.08 &&
        Math.abs(s.vy) < 0.08 &&
        Math.abs(s.rx) < 0.08 &&
        Math.abs(s.ry) < 0.08 &&
        Math.abs(s.scale - 1) < 0.002 &&
        s.glow < 0.015;

      if (settledAtRest) {
        clearElementStyles(s);
        runningSet.delete(s);
        continue;
      }

      writeVars(s);

      // Sleep individual spring once converged at target while pointer stays still
      const settledAtTarget =
        Math.abs(s.tx - s.x) < 0.04 &&
        Math.abs(s.ty - s.y) < 0.04 &&
        Math.abs(s.vx) < 0.04 &&
        Math.abs(s.vy) < 0.04 &&
        Math.abs(s.trx - s.rx) < 0.04 &&
        Math.abs(s.try_ - s.ry) < 0.04 &&
        Math.abs(s.tScale - s.scale) < 0.001 &&
        Math.abs(s.tGlow - s.glow) < 0.01;

      if (settledAtTarget) {
        s.x = s.tx;
        s.y = s.ty;
        s.vx = 0;
        s.vy = 0;
        s.rx = s.trx;
        s.ry = s.try_;
        s.scale = s.tScale;
        s.glow = s.tGlow;
        s.gx = s.tgx;
        s.gy = s.tgy;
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

  const applyPointerToState = (state: MagneticSpringState, clientX: number, clientY: number): void => {
    const { profile, baseLeft, baseTop, width, height } = state;
    const cx = baseLeft + width * 0.5;
    const cy = baseTop + height * 0.5;
    const dx = clientX - cx;
    const dy = clientY - cy;

    // Distance from pointer to button's outer box edge (0 when inside button)
    const edgeDx = Math.max(0, Math.abs(dx) - width * 0.5);
    const edgeDy = Math.max(0, Math.abs(dy) - height * 0.5);
    const edgeDist = Math.hypot(edgeDx, edgeDy);

    // Smooth proximity falloff: 1.0 inside button -> 0.0 at outer halo edge
    const proximity = edgeDist <= 0 ? 1 : Math.max(0, 1 - edgeDist / profile.halo);
    const easedProx = proximity * proximity * (3 - 2 * proximity);

    // Normalize pointer position relative to half-extents (clamped to [-1, 1])
    const normX = Math.max(-1, Math.min(1, dx / Math.max(1, width * 0.5 + profile.halo * 0.45)));
    const normY = Math.max(-1, Math.min(1, dy / Math.max(1, height * 0.5 + profile.halo * 0.45)));

    // Gently reduce horizontal tilt on very wide buttons (e.g. full-width mobile/form CTAs) so they never twist awkwardly
    const widthDampen = width > 220 ? Math.max(0.45, 220 / width) : 1;
    const pressFactor = state.pressed ? 0.55 : 1;

    state.tx = normX * profile.maxX * easedProx * pressFactor;
    state.ty = normY * profile.maxY * easedProx * pressFactor;
    state.trx = -normY * profile.maxRx * easedProx * pressFactor;
    state.try_ = normX * profile.maxRy * widthDampen * easedProx * pressFactor;
    state.tScale = state.pressed
      ? profile.pressScale
      : 1 + (profile.liftScale - 1) * easedProx;

    // Local coordinates inside the button for specular glint orb
    const localX = Math.max(0, Math.min(width, clientX - baseLeft));
    const localY = Math.max(0, Math.min(height, clientY - baseTop));
    if (state.glow < 0.02) {
      // Snap glint instantly on fresh entry so it doesn't streak across from (0,0)
      state.gx = localX;
      state.gy = localY;
    }
    state.tgx = localX;
    state.tgy = localY;
    state.tGlow = edgeDist <= 0 ? (state.pressed ? 0.65 : 1) : easedProx * 0.52;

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
    // Defer button rect re-measurement until active scroll settles (zero forced reflow if cursor drifts mid-scroll)
    if (performance.now() < scrollQuietUntil) return;

    const mx = pendingMx;
    const my = pendingMy;
    const target = pendingTarget;

    // Auto-discover dynamically mounted/portaled magnetic buttons (e.g. inside #project-modal)
    // Batched layout reads: skip per-element measure when a full refreshAllRects() pass is already pending
    if (target instanceof Element) {
      const directEl = target.closest<HTMLElement>(MAGNETIC_BUTTON_SELECTOR);
      if (directEl) {
        const directState = stateMap.get(directEl) || registerElement(directEl);
        if (directState && !rectsDirty) {
          const outOfCachedBox =
            directState.width <= 0 ||
            directState.height <= 0 ||
            mx < directState.baseLeft - 2 ||
            mx > directState.baseLeft + directState.width + 2 ||
            my < directState.baseTop - 2 ||
            my > directState.baseTop + directState.height + 2;
          if (outOfCachedBox) {
            measureStateRect(directState);
          }
        }
      }
    }

    if (rectsDirty) refreshAllRects();

    let best: MagneticSpringState | null = null;
    let bestScore = Infinity;

    for (const state of stateMap.values()) {
      if (state.width <= 0 || state.height <= 0) continue;
      if (!isElementInteractiveNow(state.el)) continue;

      const halo = state.profile.halo;
      const insideX = mx >= state.baseLeft - halo && mx <= state.baseLeft + state.width + halo;
      const insideY = my >= state.baseTop - halo && my <= state.baseTop + state.height + halo;
      if (!insideX || !insideY) continue;

      const edgeDx = Math.max(0, Math.max(state.baseLeft - mx, mx - (state.baseLeft + state.width)));
      const edgeDy = Math.max(0, Math.max(state.baseTop - my, my - (state.baseTop + state.height)));
      const edgeDist = Math.hypot(edgeDx, edgeDy);
      if (edgeDist > halo) continue;

      // Direct hit inside button ALWAYS beats outer halo of a neighbor; tie-break by distance to center
      const centerDist = Math.hypot(
        mx - (state.baseLeft + state.width * 0.5),
        my - (state.baseTop + state.height * 0.5)
      );
      const score = edgeDist * 1000 + centerDist;
      if (score < bestScore) {
        bestScore = score;
        best = state;
      }
    }

    if (focusedState && focusedState !== best) {
      releaseState(focusedState);
    }
    focusedState = best;

    if (best) {
      applyPointerToState(best, mx, my);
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
    if (e.pointerType !== "mouse") return;
    if (!(e.target instanceof Element)) return;
    const btn = e.target.closest<HTMLElement>(MAGNETIC_BUTTON_SELECTOR);
    if (!btn) return;
    const state = stateMap.get(btn) || registerElement(btn);
    if (!state || !isElementInteractiveNow(btn)) return;
    if (state.width <= 0) measureStateRect(state);
    focusedState = state;
    state.pressed = true;
    applyPointerToState(state, e.clientX, e.clientY);
  };

  const onPointerUp = (e: PointerEvent): void => {
    if (e.pointerType !== "mouse") return;
    if (focusedState && focusedState.pressed) {
      focusedState.pressed = false;
      applyPointerToState(focusedState, e.clientX, e.clientY);
    }
  };

  const releaseAll = (): void => {
    if (focusedState) {
      releaseState(focusedState);
      focusedState = null;
    }
  };

  const markDirty = (): void => {
    rectsDirty = true;
    if (focusedState) {
      releaseState(focusedState);
      focusedState = null;
    }
  };

  const markScrollDirty = (): void => {
    scrollQuietUntil = performance.now() + 120;
    if (!rectsDirty) rectsDirty = true;
    if (focusedState) {
      releaseState(focusedState);
      focusedState = null;
    }
  };

  const onVisibilityChange = (): void => {
    if (document.hidden) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      for (const s of stateMap.values()) {
        if (s.active) clearElementStyles(s);
      }
      runningSet.clear();
      focusedState = null;
      rectsDirty = true;
    }
  };

  // Defer initial DOM scan until after Frame 1 hydration settles
  const bootRaf = requestAnimationFrame(() => {
    scanTargets();
  });

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("pointerup", onPointerUp, { passive: true });
  window.addEventListener("pointercancel", releaseAll, { passive: true });
  document.addEventListener("pointerleave", releaseAll, { passive: true });
  window.addEventListener("blur", releaseAll, { passive: true });
  const unsubScroll = subscribeScrollFrame(markScrollDirty);
  const unsubResize = subscribeLayoutResize(markDirty);
  document.addEventListener("visibilitychange", onVisibilityChange);

  return {
    refresh: () => {
      scanTargets();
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
      window.removeEventListener("pointercancel", releaseAll);
      document.removeEventListener("pointerleave", releaseAll);
      window.removeEventListener("blur", releaseAll);
      unsubScroll();
      unsubResize();
      document.removeEventListener("visibilitychange", onVisibilityChange);

      for (const s of stateMap.values()) {
        clearElementStyles(s);
        s.el.classList.remove("magnetic-btn");
        s.el.querySelector(":scope > .mag-glint-clip")?.remove();
      }
      stateMap.clear();
      runningSet.clear();
      focusedState = null;
    },
  };
}
