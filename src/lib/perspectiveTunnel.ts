/**
 * Native 4D Spatial Perspective Tunnel Engine (Pure GPU, Zero Dependencies, Zero Reflow)
 *
 * - Desktop & Short Laptops (`vw >= 1024px`, `vh >= 480px`, fine pointer, `!prefers-reduced-motion`):
 *   Drives a sticky 100svh 3D perspective corridor directly from the single unified `scrollBus`
 *   (0-frame sync with Lenis, 0 React re-renders, 0 layout reads during scroll).
 *   12 signature tool cards glide along a golden-angle (137.5°) Z-space spiral around the anchor
 *   typography with layered orbital depth-ring parallax and auto-sleeping mouse camera parallax.
 * - Mobile, Tablet & Reduced Motion (`data-tunnel-mode="compact"`):
 *   Releases the sticky scroll runway completely and falls back cleanly to a lightweight native
 *   CSS scroll-snap card rail + full dual-row marquee (0 touch scroll trapping).
 * - Cleans up all listeners, RAFs, and inline transforms on `destroy()`.
 */

import { isReducedMotion, type MotionController } from "./motionGuards";
import { subscribeScrollFrame } from "./scrollBus";
import { subscribeLayoutResize } from "./resizeBus";

interface TunnelCardNode {
  el: HTMLElement;
  index: number;
  name: string;
  angleCos: number;
  angleSin: number;
  radiusFactorX: number;
  radiusFactorY: number;
  rotationZ: number;
  lastVisible: boolean;
}

interface TunnelInstance {
  section: HTMLElement;
  runway: HTMLElement;
  stage: HTMLElement;
  anchor: HTMLElement | null;
  gridBg: HTMLElement | null;
  ringInner: HTMLElement | null;
  ringOuter: HTMLElement | null;
  prompt: HTMLElement | null;
  progressEl: HTMLElement | null;
  activeIdxEl: HTMLElement | null;
  activeNameEl: HTMLElement | null;
  cards: TunnelCardNode[];
  mode: "spatial" | "compact";
  runwayTop: number;
  scrollRange: number;
  stageW: number;
  stageH: number;
  lastProgress: number;
  lastActiveIdx: number;
  lastInWindow: boolean;
  targetPx: number;
  targetPy: number;
  curPx: number;
  curPy: number;
  pointerRaf: number;
  onPointerMove: ((e: PointerEvent) => void) | null;
  onPointerLeave: (() => void) | null;
}

const DESKTOP_MIN_W = 1024;
const DESKTOP_MIN_H = 480;
const FAR_Z = -1550;
const NEAR_Z = 480;
const VIEWPORT_MARGIN_PX = 280;
const GOLDEN_ANGLE_RAD = 137.5 * (Math.PI / 180);

function getStaggerSpan(total: number): number {
  return total > 14 ? 0.3 : 0.44;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function detachPointer(inst: TunnelInstance): void {
  if (inst.pointerRaf) {
    cancelAnimationFrame(inst.pointerRaf);
    inst.pointerRaf = 0;
  }
  if (inst.onPointerMove) {
    inst.stage.removeEventListener("pointermove", inst.onPointerMove);
    inst.onPointerMove = null;
  }
  if (inst.onPointerLeave) {
    inst.stage.removeEventListener("pointerleave", inst.onPointerLeave);
    inst.onPointerLeave = null;
  }
}

function clearInstanceStyles(inst: TunnelInstance): void {
  detachPointer(inst);
  inst.section.removeAttribute("data-tunnel-mode");
  inst.section.removeAttribute("data-tunnel-ready");
  delete inst.section.dataset.tunnelRunwayTop;
  delete inst.section.dataset.tunnelScrollRange;
  if (inst.anchor) {
    inst.anchor.style.transform = "";
    inst.anchor.style.opacity = "";
  }
  if (inst.gridBg) inst.gridBg.style.transform = "";
  if (inst.ringInner) inst.ringInner.style.transform = "";
  if (inst.ringOuter) inst.ringOuter.style.transform = "";
  if (inst.prompt) inst.prompt.style.opacity = "";
  if (inst.progressEl) inst.progressEl.style.transform = "";
  for (let i = 0; i < inst.cards.length; i++) {
    const c = inst.cards[i].el;
    c.style.transform = "";
    c.style.opacity = "";
    c.style.visibility = "";
    c.style.pointerEvents = "";
  }
}

export function initPerspectiveTunnel(): MotionController {
  if (typeof window === "undefined") {
    return { refresh: () => {}, destroy: () => {} };
  }

  let instances: TunnelInstance[] = [];
  let remeasureTimer = 0;
  let destroyed = false;
  let tabHidden = document.hidden;
  let cachedVh = window.innerHeight || 1;

  const paintInstance = (inst: TunnelInstance, scrollY: number, force = false) => {
    if (destroyed || tabHidden || inst.mode !== "spatial") return;

    const vh = cachedVh;
    const viewTop = scrollY - VIEWPORT_MARGIN_PX;
    const viewBottom = scrollY + vh + VIEWPORT_MARGIN_PX;
    const runwayBottom = inst.runwayTop + inst.scrollRange + vh;
    const inWindow = runwayBottom >= viewTop && inst.runwayTop <= viewBottom;
    inst.lastInWindow = inWindow;

    if (!inWindow && !force && inst.lastProgress >= 0) return;

    const progress = clamp01((scrollY - inst.runwayTop) / inst.scrollRange);
    const px = inst.curPx;
    const py = inst.curPy;

    if (!force && Math.abs(progress - inst.lastProgress) < 0.0004 && inst.pointerRaf === 0) {
      return;
    }
    inst.lastProgress = progress;

    // 1. Background grid & concentric orbital depth rings (layered depth parallax)
    if (inst.gridBg) {
      const gridScale = 1 + progress * 0.09;
      inst.gridBg.style.transform = `translate3d(${(-px * 12).toFixed(1)}px, ${(-py * 10).toFixed(1)}px, 0) scale3d(${gridScale.toFixed(4)}, ${gridScale.toFixed(4)}, 1)`;
    }
    if (inst.ringInner) {
      const innerScale = 0.84 + progress * 0.36;
      const innerRot = progress * 26;
      inst.ringInner.style.transform = `translate3d(${(-px * 18).toFixed(1)}px, ${(-py * 14).toFixed(1)}px, 0) scale3d(${innerScale.toFixed(4)}, ${innerScale.toFixed(4)}, 1) rotateZ(${innerRot.toFixed(2)}deg)`;
    }
    if (inst.ringOuter) {
      const outerScale = 0.92 + progress * 0.24;
      const outerRot = -progress * 18;
      inst.ringOuter.style.transform = `translate3d(${(px * 12).toFixed(1)}px, ${(py * 10).toFixed(1)}px, 0) scale3d(${outerScale.toFixed(4)}, ${outerScale.toFixed(4)}, 1) rotateZ(${outerRot.toFixed(2)}deg)`;
    }

    // 2. Central anchor typography scale & smooth entrance/exit crossfade
    if (inst.anchor) {
      const titleScale =
        progress <= 0.5
          ? 0.86 + (progress / 0.5) * 0.14
          : 1.0 + ((progress - 0.5) / 0.5) * 0.2;
      let titleOpacity = 1;
      if (progress < 0.1) {
        titleOpacity = 0.82 + (progress / 0.1) * 0.18;
      } else if (progress > 0.84) {
        titleOpacity = Math.max(0.12, 1 - ((progress - 0.84) / 0.16) * 0.88);
      }
      inst.anchor.style.transform = `translate3d(${(-px * 8).toFixed(1)}px, ${(-py * 6).toFixed(1)}px, 0) scale3d(${titleScale.toFixed(4)}, ${titleScale.toFixed(4)}, 1)`;
      inst.anchor.style.opacity = titleOpacity.toFixed(3);
    }

    // 3. Bottom scroll prompt fade-out
    if (inst.prompt) {
      const promptOp = progress <= 0.14 ? 1 - progress / 0.14 : 0;
      inst.prompt.style.opacity = promptOp.toFixed(3);
    }

    // 4. Warp HUD progress bar
    if (inst.progressEl) {
      inst.progressEl.style.transform = `scaleX(${Math.max(0.03, progress).toFixed(4)})`;
    }

    // 5. 3D Z-Space Spatial Spiral Cards (pure GPU translate3d + rotateZ + opacity)
    // Scale stagger span cleanly for 18 Tech Stack cards (~6-8 simultaneous visible cards, never crowded)
    const total = inst.cards.length;
    const staggerSpan = getStaggerSpan(total);
    const seedOffset = total > 14 ? 0.045 : 0.065;
    const mappedP = seedOffset + progress * (1 - seedOffset);
    const halfSpreadW = inst.stageW;
    const halfSpreadH = inst.stageH;
    const panStrength = inst.stageH < 640 ? 28 : 42;
    let closestIdx = 0;
    let closestDist = 999;

    for (let i = 0; i < total; i++) {
      const card = inst.cards[i];
      const start = total > 1 ? (i / total) * (1 - staggerSpan) : 0;
      const localP = (mappedP - start) / staggerSpan;

      if (localP <= 0.002 || localP >= 0.998) {
        if (card.lastVisible || force) {
          card.lastVisible = false;
          card.el.style.opacity = "0";
          card.el.style.visibility = "hidden";
          card.el.style.pointerEvents = "none";
        }
        continue;
      }

      const z = FAR_Z + localP * (NEAR_Z - FAR_Z);
      let op = 1;
      if (localP < 0.18) {
        op = localP / 0.18;
      } else if (localP > 0.8) {
        op = Math.max(0, 1 - (localP - 0.8) / 0.18);
      }

      const offsetX = card.angleCos * (halfSpreadW * card.radiusFactorX) - px * panStrength;
      const offsetY = card.angleSin * (halfSpreadH * card.radiusFactorY) - py * panStrength;

      if (!card.lastVisible || force) {
        card.lastVisible = true;
        card.el.style.visibility = "visible";
        card.el.style.pointerEvents = "auto";
      }
      card.el.style.transform = `translate3d(calc(-50% + ${offsetX.toFixed(1)}px), calc(-50% + ${offsetY.toFixed(1)}px), ${z.toFixed(1)}px) rotateZ(${card.rotationZ.toFixed(1)}deg)`;
      card.el.style.opacity = op.toFixed(3);

      const dist = Math.abs(localP - 0.56);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    }

    if (closestIdx !== inst.lastActiveIdx || force) {
      inst.lastActiveIdx = closestIdx;
      if (inst.activeIdxEl) inst.activeIdxEl.textContent = pad2(closestIdx + 1);
      if (inst.activeNameEl && inst.cards[closestIdx]) {
        inst.activeNameEl.textContent = inst.cards[closestIdx].name;
      }
    }
  };

  const paintAll = (scrollY = window.scrollY, force = false) => {
    if (destroyed || tabHidden || instances.length === 0) return;
    for (let i = 0; i < instances.length; i++) {
      paintInstance(instances[i], scrollY, force);
    }
  };

  const attachPointerCamera = (inst: TunnelInstance) => {
    const stepPointer = () => {
      inst.pointerRaf = 0;
      if (destroyed || tabHidden || inst.mode !== "spatial" || !inst.lastInWindow) return;

      const dx = inst.targetPx - inst.curPx;
      const dy = inst.targetPy - inst.curPy;
      inst.curPx += dx * 0.095;
      inst.curPy += dy * 0.095;

      paintInstance(inst, window.scrollY, true);

      if (Math.abs(dx) > 0.0012 || Math.abs(dy) > 0.0012) {
        inst.pointerRaf = requestAnimationFrame(stepPointer);
      } else {
        inst.curPx = inst.targetPx;
        inst.curPy = inst.targetPy;
        paintInstance(inst, window.scrollY, true);
      }
    };

    const wakePointer = () => {
      if (!inst.pointerRaf && inst.lastInWindow && !tabHidden && !destroyed) {
        inst.pointerRaf = requestAnimationFrame(stepPointer);
      }
    };

    inst.onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !inst.lastInWindow) return;
      inst.targetPx = (e.clientX / Math.max(1, inst.stageW) - 0.5) * 2;
      inst.targetPy = (e.clientY / Math.max(1, inst.stageH) - 0.5) * 2;
      wakePointer();
    };
    inst.onPointerLeave = () => {
      inst.targetPx = 0;
      inst.targetPy = 0;
      wakePointer();
    };

    inst.stage.addEventListener("pointermove", inst.onPointerMove, { passive: true });
    inst.stage.addEventListener("pointerleave", inst.onPointerLeave, { passive: true });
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
    const allowSpatial = vw >= DESKTOP_MIN_W && vh >= DESKTOP_MIN_H && !isCoarse && !reduced;

    for (let i = 0; i < instances.length; i++) {
      detachPointer(instances[i]);
    }

    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-tunnel-section]"));
    const nextSet = new Set(sections);
    for (let i = 0; i < instances.length; i++) {
      if (!nextSet.has(instances[i].section) && instances[i].section.isConnected) {
        clearInstanceStyles(instances[i]);
      }
    }

    if (sections.length === 0) {
      instances = [];
      return;
    }

    const scrollYNow = window.scrollY;
    const nextInstances: TunnelInstance[] = [];

    // Read pass: measure all runway rects cleanly before writing attributes (0 forced reflow!)
    const measured: Array<{
      section: HTMLElement;
      runway: HTMLElement;
      stage: HTMLElement;
      runwayTop: number;
      runwayH: number;
    }> = [];

    for (let i = 0; i < sections.length; i++) {
      const section = sections[i];
      const runway = section.querySelector<HTMLElement>("[data-tunnel-runway]");
      const stage = section.querySelector<HTMLElement>("[data-tunnel-stage]");
      if (!runway || !stage) continue;
      const rect = runway.getBoundingClientRect();
      measured.push({
        section,
        runway,
        stage,
        runwayTop: rect.top + scrollYNow,
        runwayH: rect.height,
      });
    }

    // Write pass: bind state & attributes cleanly
    for (let i = 0; i < measured.length; i++) {
      const m = measured[i];
      const { section, runway, stage } = m;
      const cardEls = Array.from(stage.querySelectorAll<HTMLElement>("[data-tunnel-card]"));
      const cards: TunnelCardNode[] = cardEls.map((el, idx) => {
        const angle = idx * GOLDEN_ANGLE_RAD;
        return {
          el,
          index: idx,
          name: el.dataset.tunnelName || "",
          angleCos: Math.cos(angle),
          angleSin: Math.sin(angle),
          radiusFactorX: 0.295 + (idx % 3) * 0.072,
          radiusFactorY: (vh < 650 ? 0.22 : 0.25) + (idx % 2) * (vh < 650 ? 0.068 : 0.082),
          rotationZ: (idx % 2 === 0 ? 1 : -1) * (2.8 + (idx % 5) * 1.65),
          lastVisible: true,
        };
      });

      const inst: TunnelInstance = {
        section,
        runway,
        stage,
        anchor: stage.querySelector<HTMLElement>("[data-tunnel-anchor]"),
        gridBg: stage.querySelector<HTMLElement>("[data-tunnel-grid]"),
        ringInner: stage.querySelector<HTMLElement>("[data-tunnel-ring-inner]"),
        ringOuter: stage.querySelector<HTMLElement>("[data-tunnel-ring-outer]"),
        prompt: stage.querySelector<HTMLElement>("[data-tunnel-prompt]"),
        progressEl: stage.querySelector<HTMLElement>("[data-tunnel-progress]"),
        activeIdxEl: stage.querySelector<HTMLElement>("[data-tunnel-active-idx]"),
        activeNameEl: stage.querySelector<HTMLElement>("[data-tunnel-active-name]"),
        cards,
        mode: allowSpatial && cards.length >= 2 ? "spatial" : "compact",
        runwayTop: m.runwayTop,
        scrollRange: Math.max(1, m.runwayH - vh),
        stageW: vw,
        stageH: vh,
        lastProgress: -1,
        lastActiveIdx: -1,
        lastInWindow: false,
        targetPx: 0,
        targetPy: 0,
        curPx: 0,
        curPy: 0,
        pointerRaf: 0,
        onPointerMove: null,
        onPointerLeave: null,
      };

      section.setAttribute("data-tunnel-ready", "true");
      section.setAttribute("data-tunnel-mode", inst.mode);

      if (inst.mode === "spatial") {
        section.dataset.tunnelRunwayTop = String(Math.round(inst.runwayTop));
        section.dataset.tunnelScrollRange = String(Math.round(inst.scrollRange));
        attachPointerCamera(inst);
      } else {
        clearInstanceStyles(inst);
        section.setAttribute("data-tunnel-ready", "true");
        section.setAttribute("data-tunnel-mode", "compact");
      }

      nextInstances.push(inst);
    }

    instances = nextInstances;

    // Re-read final bounds on next animation frame after data-tunnel-mode CSS settles (0 forced reflow)
    requestAnimationFrame(() => {
      if (destroyed) return;
      const y = window.scrollY;
      for (let i = 0; i < instances.length; i++) {
        const inst = instances[i];
        if (inst.mode !== "spatial") continue;
        const rect = inst.runway.getBoundingClientRect();
        inst.runwayTop = rect.top + y;
        inst.scrollRange = Math.max(1, rect.height - cachedVh);
        inst.section.dataset.tunnelRunwayTop = String(Math.round(inst.runwayTop));
        inst.section.dataset.tunnelScrollRange = String(Math.round(inst.scrollRange));
      }
      paintAll(y, true);
    });
  };

  const scheduleRemeasure = () => {
    if (destroyed) return;
    window.clearTimeout(remeasureTimer);
    remeasureTimer = window.setTimeout(collectAndMeasure, 90);
  };

  const onVisibilityChange = () => {
    tabHidden = document.hidden;
    if (!tabHidden) paintAll(window.scrollY, true);
  };

  collectAndMeasure();

  const unsubscribeResize = subscribeLayoutResize(scheduleRemeasure);
  const unsubscribeScroll = subscribeScrollFrame(({ scrollY }) => {
    paintAll(scrollY, false);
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
      for (let i = 0; i < instances.length; i++) {
        if (instances[i].section.isConnected) clearInstanceStyles(instances[i]);
      }
      instances = [];
    },
  };
}
