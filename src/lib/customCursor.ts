/**
 * Centralized 3D/4D Architectural Precision Companion Cursor
 *
 * - Companion optic only: NEVER hides the native OS cursor so clicking, text selection,
 *   accessibility, and iframe embeds stay 100% crisp and reliable.
 * - Strictly desktop fine-pointer only (`canRunDesktopMotion()` + `pointerType === "mouse"`).
 *   Zero DOM injection and zero listeners on phones, tablets, or `prefers-reduced-motion: reduce`.
 * - Self-sleeping requestAnimationFrame loop (0% idle CPU/GPU once spring settles).
 * - Pure GPU compositor transforms (`translate3d`, `perspective`, `rotateX/Y`, `scale3d`, `opacity`).
 * - Zero `backdrop-filter: blur`, zero layout reads on `pointermove`, zero horizontal overflow.
 */

import {
  canRunDesktopMotion,
  computeDtScale,
  NOOP_MOTION_CONTROLLER,
  type MotionController,
} from "./motionGuards";

type CursorState = "default" | "action" | "zoom" | "view" | "drag" | "text" | "hidden";

const LAYER_ID = "c4d-cursor-layer";

const TEXT_INPUT_SELECTOR =
  'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, [contenteditable="true"]';

const ZOOM_SELECTOR = ".media-zoom-trigger, .hero-photo-3d, #global-image-modal img";

const ACTION_SELECTOR =
  'a[href], button, [role="menuitem"], [role="menuitemradio"], [role="tab"], .dd4d-trigger, .dd4d-item, .nav-link, .filter-pill, .action-chip-link, .btt-btn, .social-icon, .icon-btn, .splash-pill, .skill-chip-pill';

const IFRAME_ZONE_SELECTOR = "iframe, .contact-map-card, .contact-map-frame, .embed-iframe-frame";

function getLocalizedLabel(state: CursorState): string {
  const isEn = typeof document !== "undefined" && document.documentElement.lang === "en";
  if (state === "zoom") return isEn ? "ZOOM" : "PERBESAR";
  if (state === "view") return isEn ? "VIEW" : "DETAIL";
  if (state === "drag") return isEn ? "DRAG" : "GESER";
  return "";
}

function resolveCursorState(target: EventTarget | null): CursorState {
  if (!(target instanceof Element)) return "default";
  if (target.closest(IFRAME_ZONE_SELECTOR)) return "hidden";
  if (target.closest(TEXT_INPUT_SELECTOR)) return "text";
  if (target.closest(ZOOM_SELECTOR)) return "zoom";

  // Check concrete interactive controls first so buttons inside cards/carousel show crisp action reticle
  const actionEl = target.closest(ACTION_SELECTOR);
  if (actionEl) return "action";

  if (target.closest("#projects-grid .project-card")) return "view";
  if (target.closest("#featured-projects, .featured-carousel-stage")) return "drag";

  const roleBtn = target.closest('[role="button"]');
  if (roleBtn) return "action";

  return "default";
}

export function initCustomCursor(): MotionController {
  if (!canRunDesktopMotion()) return NOOP_MOTION_CONTROLLER;

  // Guard against duplicate layers across Fast Refresh or Strict Mode remounts
  const stale = document.getElementById(LAYER_ID);
  if (stale) stale.remove();

  const layer = document.createElement("div");
  layer.id = LAYER_ID;
  layer.className = "c4d-layer";
  layer.setAttribute("aria-hidden", "true");
  layer.dataset.state = "default";
  layer.dataset.visible = "false";
  layer.dataset.pressed = "false";

  const ringWrap = document.createElement("div");
  ringWrap.className = "c4d-ring-wrap";

  const ring = document.createElement("div");
  ring.className = "c4d-ring";
  ring.innerHTML =
    '<span class="c4d-reticle c4d-r1"></span><span class="c4d-reticle c4d-r2"></span><span class="c4d-reticle c4d-r3"></span><span class="c4d-reticle c4d-r4"></span>';
  ringWrap.appendChild(ring);

  const core = document.createElement("div");
  core.className = "c4d-core";

  const pill = document.createElement("div");
  pill.className = "c4d-pill";
  const pillText = document.createElement("span");
  pillText.className = "c4d-pill-text";
  pill.appendChild(pillText);

  const pulse = document.createElement("div");
  pulse.className = "c4d-pulse";
  const pulseRing = document.createElement("span");
  pulseRing.className = "c4d-pulse-ring";
  pulse.appendChild(pulseRing);

  layer.append(pulse, ringWrap, core, pill);
  document.body.appendChild(layer);

  let visible = false;
  let pressed = false;
  let currentState: CursorState = "default";
  let lastTarget: EventTarget | null = null;

  // Target pointer coordinates & damped follower state
  let tx = -120;
  let ty = -120;
  let rx = -120;
  let ry = -120;
  let vx = 0;
  let vy = 0;
  let tiltX = 0;
  let tiltY = 0;
  let pressScale = 1;
  let pillOffsetX = 22;
  let pillOffsetY = 20;

  let rafId = 0;
  let lastFrameTime = 0;
  let pulseTimer = 0;
  let destroyed = false;

  const setState = (next: CursorState) => {
    if (next === currentState) return;
    currentState = next;
    layer.dataset.state = next;
    const label = getLocalizedLabel(next);
    if (pillText.textContent !== label) {
      pillText.textContent = label;
    }
    pill.dataset.active = label ? "true" : "false";
  };

  const setVisible = (next: boolean) => {
    if (next === visible) return;
    visible = next;
    layer.dataset.visible = next ? "true" : "false";
  };

  const stopLoop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const tick = (now: number) => {
    rafId = 0;
    if (destroyed || document.hidden) return;

    const dt = lastFrameTime ? computeDtScale(now, lastFrameTime) : 1;
    lastFrameTime = now;

    // Frame-rate normalized exponential spring follow (smooth at 60Hz, 120Hz, 144Hz)
    const follow = 1 - Math.pow(1 - 0.24, dt);
    const dx = tx - rx;
    const dy = ty - ry;
    const stepX = dx * follow;
    const stepY = dy * follow;
    rx += stepX;
    ry += stepY;

    // Velocity tracking for 4D 3D-bank & directional kinetic glide
    const velLerp = 1 - Math.pow(1 - 0.3, dt);
    vx += (stepX / Math.max(dt, 0.25) - vx) * velLerp;
    vy += (stepY / Math.max(dt, 0.25) - vy) * velLerp;

    const targetTiltX = Math.max(-22, Math.min(22, -vy * 0.95));
    const targetTiltY = Math.max(-22, Math.min(22, vx * 0.95));
    tiltX += (targetTiltX - tiltX) * velLerp;
    tiltY += (targetTiltY - tiltY) * velLerp;

    const targetPressScale = pressed ? 0.78 : 1;
    pressScale += (targetPressScale - pressScale) * (1 - Math.pow(1 - 0.32, dt));

    const speed = Math.min(18, Math.hypot(vx, vy));
    const stretchX = currentState === "text" ? 1 : 1 + speed * 0.0085;
    const stretchY = currentState === "text" ? 1 : 1 - speed * 0.0045;

    // Core sits tightly on native pointer for zero-lag precision feel
    core.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale3d(${pressed ? 0.65 : 1}, ${pressed ? 0.65 : 1}, 1)`;

    // Outer 4D gimbal ring glides with 3D perspective banking and subtle velocity stretch
    ringWrap.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) perspective(420px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) scale3d(${(pressScale * stretchX).toFixed(3)}, ${(pressScale * stretchY).toFixed(3)}, 1)`;

    // Contextual pill stays cleanly clamped inside viewport edges
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const targetPillX = tx > vw - 126 ? -84 : 22;
    const targetPillY = ty > vh - 64 ? -34 : 20;
    pillOffsetX += (targetPillX - pillOffsetX) * velLerp;
    pillOffsetY += (targetPillY - pillOffsetY) * velLerp;
    pill.style.transform = `translate3d(${(rx + pillOffsetX).toFixed(1)}px, ${(ry + pillOffsetY).toFixed(1)}px, 0)`;

    // Self-sleep when converged so idle CPU/GPU usage drops strictly to 0%
    const settled =
      Math.abs(dx) < 0.08 &&
      Math.abs(dy) < 0.08 &&
      Math.abs(vx) < 0.06 &&
      Math.abs(vy) < 0.06 &&
      Math.abs(tiltX) < 0.08 &&
      Math.abs(tiltY) < 0.08 &&
      Math.abs(pressScale - targetPressScale) < 0.003;

    if (!settled && visible) {
      rafId = requestAnimationFrame(tick);
    } else {
      lastFrameTime = 0;
    }
  };

  const ensureLoop = () => {
    if (!rafId && !destroyed && !document.hidden) {
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    // Immediately hide companion cursor if a touchscreen or stylus interacts on hybrid devices
    if (e.pointerType !== "mouse") {
      setVisible(false);
      stopLoop();
      return;
    }

    const firstReveal = !visible;
    tx = e.clientX;
    ty = e.clientY;
    if (firstReveal) {
      rx = tx;
      ry = ty;
      vx = 0;
      vy = 0;
      tiltX = 0;
      tiltY = 0;
      setVisible(true);
    }

    if (e.target !== lastTarget) {
      lastTarget = e.target;
      setState(resolveCursorState(e.target));
    }
    ensureLoop();
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    pressed = true;
    layer.dataset.pressed = "true";
    tx = e.clientX;
    ty = e.clientY;

    // Trigger crisp single-shot GPU click ripple ring at exact click point
    pulse.classList.remove("is-pulsing");
    pulse.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
    // Trigger animation restart on next frame without forcing synchronous layout flush
    window.clearTimeout(pulseTimer);
    requestAnimationFrame(() => {
      if (!destroyed) {
        pulse.classList.add("is-pulsing");
        pulseTimer = window.setTimeout(() => {
          pulse.classList.remove("is-pulsing");
        }, 420);
      }
    });
    ensureLoop();
  };

  const onPointerUp = () => {
    if (!pressed) return;
    pressed = false;
    layer.dataset.pressed = "false";
    ensureLoop();
  };

  const onPointerLeaveWindow = () => {
    pressed = false;
    layer.dataset.pressed = "false";
    lastTarget = null;
    setState("hidden");
    setVisible(false);
    stopLoop();
  };

  const onPointerOut = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    // Fires cleanly when pointer leaves viewport (relatedTarget === null) or crosses into any <iframe>
    if (
      e.relatedTarget === null ||
      (e.relatedTarget instanceof Element && Boolean(e.relatedTarget.closest(IFRAME_ZONE_SELECTOR)))
    ) {
      onPointerLeaveWindow();
    }
  };

  const onPointerEnterCapture = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (e.target instanceof Element && e.target.tagName === "IFRAME") {
      onPointerLeaveWindow();
    }
  };

  const onVisibilityChange = () => {
    if (document.hidden) {
      stopLoop();
    }
  };

  document.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("pointerdown", onPointerDown, { passive: true });
  document.addEventListener("pointerout", onPointerOut, { passive: true });
  document.addEventListener("pointerenter", onPointerEnterCapture, { capture: true, passive: true });
  window.addEventListener("pointerup", onPointerUp, { passive: true });
  window.addEventListener("pointercancel", onPointerUp, { passive: true });
  document.documentElement.addEventListener("mouseleave", onPointerLeaveWindow);
  window.addEventListener("blur", onPointerLeaveWindow);
  document.addEventListener("visibilitychange", onVisibilityChange);

  return {
    refresh() {
      // Sync localized pill text after language switch and clear stale route target
      lastTarget = null;
      const label = getLocalizedLabel(currentState);
      if (pillText.textContent !== label) {
        pillText.textContent = label;
      }
      if (currentState !== "default" && visible) {
        const under = document.elementFromPoint(tx, ty);
        setState(resolveCursorState(under));
      }
    },
    destroy() {
      destroyed = true;
      stopLoop();
      window.clearTimeout(pulseTimer);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerout", onPointerOut);
      document.removeEventListener("pointerenter", onPointerEnterCapture, true);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      document.documentElement.removeEventListener("mouseleave", onPointerLeaveWindow);
      window.removeEventListener("blur", onPointerLeaveWindow);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      layer.remove();
    },
  };
}
