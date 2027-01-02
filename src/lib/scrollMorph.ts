/**
 * Native 4D Scroll-Morph Ring-to-Rainbow-Arch Engine (Pure GPU, Zero Dependencies, Zero Reflow)
 *
 * - Powers the 25 Software & Tools showcase across Desktop, Short Laptops, Tablets, AND Mobile:
 *   1. Entrance Ribbon/Wave -> 360° Orbital Circle surrounding center typography (`p: 0.00 -> 0.16`)
 *   2. Theatrical Scroll Morph from Circle -> Convex Rainbow Bottom Arch (`p: 0.16 -> 0.42`)
 *   3. Smooth Bounded Arch Sweep browsing all 25 tools over the glowing apex (`p: 0.42 -> 0.90`)
 *   4. Graceful Parallax Exit into the next section (`p: 0.90 -> 1.00`)
 * - 100% pure GPU compositor (`translate3d`, `rotate`, `scale3d`, `opacity`), 0 React re-renders during scroll,
 *   0 wheel/touch hijacking (driven naturally by Lenis/OS scroll via `scrollBus` + `resizeBus`),
 *   auto-sleeping desktop mouse parallax, and off-screen card culling.
 * - Falls back cleanly to a calm responsive static strip under `prefers-reduced-motion: reduce`.
 */

import { isReducedMotion, type MotionController } from "./motionGuards";
import { subscribeScrollFrame } from "./scrollBus";
import { subscribeLayoutResize } from "./resizeBus";

interface MorphCardNode {
  el: HTMLElement;
  index: number;
  lastVisible: boolean;
  lastApex: boolean;
}

interface MorphInstance {
  section: HTMLElement;
  runway: HTMLElement;
  stage: HTMLElement;
  ringGuide: HTMLElement | null;
  gridBg: HTMLElement | null;
  introText: HTMLElement | null;
  arcHeader: HTMLElement | null;
  cards: MorphCardNode[];
  mode: "morph" | "static";
  runwayTop: number;
  scrollRange: number;
  stageW: number;
  stageH: number;
  lastProgress: number;
  lastInWindow: boolean;
  targetPx: number;
  curPx: number;
  pointerRaf: number;
  onPointerMove: ((e: PointerEvent) => void) | null;
  onPointerLeave: (() => void) | null;
}

const VIEWPORT_MARGIN_PX = 300;
const DEG_TO_RAD = Math.PI / 180;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(v: number): number {
  const c = clamp01(v);
  return c * c * (3 - 2 * c);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function detachPointer(inst: MorphInstance): void {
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

function clearInstanceStyles(inst: MorphInstance): void {
  detachPointer(inst);
  inst.section.removeAttribute("data-morph-mode");
  inst.section.removeAttribute("data-morph-ready");
  if (inst.ringGuide) {
    inst.ringGuide.style.transform = "";
    inst.ringGuide.style.opacity = "";
  }
  if (inst.gridBg) inst.gridBg.style.transform = "";
  if (inst.introText) {
    inst.introText.style.transform = "";
    inst.introText.style.opacity = "";
  }
  if (inst.arcHeader) {
    inst.arcHeader.style.transform = "";
    inst.arcHeader.style.opacity = "";
  }
  for (let i = 0; i < inst.cards.length; i++) {
    const c = inst.cards[i].el;
    c.style.transform = "";
    c.style.opacity = "";
    c.style.visibility = "";
    c.style.pointerEvents = "";
    c.removeAttribute("data-morph-apex");
  }
}

export function initScrollMorph(): MotionController {
  if (typeof window === "undefined") {
    return { refresh: () => {}, destroy: () => {} };
  }

  let instances: MorphInstance[] = [];
  let remeasureTimer = 0;
  let destroyed = false;
  let tabHidden = document.hidden;
  let cachedVh = window.innerHeight || 1;

  const paintInstance = (inst: MorphInstance, scrollY: number, force = false) => {
    if (destroyed || tabHidden || inst.mode !== "morph") return;

    const vh = cachedVh;
    const viewTop = scrollY - VIEWPORT_MARGIN_PX;
    const viewBottom = scrollY + vh + VIEWPORT_MARGIN_PX;
    const runwayBottom = inst.runwayTop + inst.scrollRange + vh;
    const inWindow = runwayBottom >= viewTop && inst.runwayTop <= viewBottom;
    inst.lastInWindow = inWindow;

    if (!inWindow && !force && inst.lastProgress >= 0) return;

    const p = clamp01((scrollY - inst.runwayTop) / inst.scrollRange);
    if (!force && Math.abs(p - inst.lastProgress) < 0.0004 && inst.pointerRaf === 0) {
      return;
    }
    inst.lastProgress = p;

    const vw = inst.stageW;
    const isMobile = vw < 768;
    const isShortLaptop = !isMobile && vh < 680;
    const total = inst.cards.length;

    // 4-stage timeline across p in [0, 1]
    const formT = smoothstep(p / 0.16);
    const morphT = smoothstep((p - 0.16) / 0.26);
    const sweepT = clamp01((p - 0.42) / 0.48);
    const exitT = smoothstep((p - 0.9) / 0.1);

    const pxShift = inst.curPx * morphT;

    // 1. Subtle background dot-grid & orbital guide ring parallax
    if (inst.gridBg) {
      const gridScale = 1 + p * 0.07;
      inst.gridBg.style.transform = `translate3d(${(-pxShift * 0.24).toFixed(1)}px, ${(p * -18).toFixed(1)}px, 0) scale3d(${gridScale.toFixed(4)}, ${gridScale.toFixed(4)}, 1)`;
    }
    if (inst.ringGuide) {
      const ringScale = lerp(0.78, 1.0, formT) + morphT * 0.48;
      const ringOp = (0.28 + formT * 0.52) * (1 - morphT * 0.85) * (1 - exitT);
      inst.ringGuide.style.transform = `translate3d(0, ${(isShortLaptop ? 16 : 6).toFixed(1)}px, 0) scale3d(${ringScale.toFixed(4)}, ${ringScale.toFixed(4)}, 1) rotateZ(${(p * 32).toFixed(2)}deg)`;
      inst.ringGuide.style.opacity = clamp01(ringOp).toFixed(3);
    }

    // 2. Center circle intro typography (visible during line->circle, dissolves cleanly as arch forms)
    if (inst.introText) {
      const introIn = 0.72 + formT * 0.28;
      const introOut = 1 - smoothstep((morphT - 0.05) / 0.55);
      const introOp = clamp01(introIn * introOut);
      const introY = (1 - formT) * 14 - morphT * 28;
      const introScale = 0.94 + formT * 0.06 - morphT * 0.06;
      inst.introText.style.opacity = introOp.toFixed(3);
      inst.introText.style.transform = `translate3d(0, ${introY.toFixed(1)}px, 0) scale3d(${introScale.toFixed(4)}, ${introScale.toFixed(4)}, 1)`;
    }

    // 3. Top Rainbow-Arch editorial header (glides in smoothly as arch completes, parallax-exits at end)
    if (inst.arcHeader) {
      const hdrIn = smoothstep((morphT - 0.52) / 0.46);
      const hdrOp = clamp01(hdrIn * (1 - exitT * 0.78));
      const hdrY = (1 - hdrIn) * 26 - exitT * 26;
      const hdrScale = 0.955 + hdrIn * 0.045;
      inst.arcHeader.style.opacity = hdrOp.toFixed(3);
      inst.arcHeader.style.transform = `translate3d(0, ${hdrY.toFixed(1)}px, 0) scale3d(${hdrScale.toFixed(4)}, ${hdrScale.toFixed(4)}, 1)`;
    }

    // 4. Card Coordinates: Wave Line -> 360° Orbital Circle -> Convex Rainbow Bottom Arch + Sweep
    // Cards are authored at peak native 1:1 Arch Apex resolution in CSS and scaled <= 1.0 so icons & text stay razor-sharp.
    const minDim = Math.min(vw, vh);
    const circleRadius = isMobile
      ? Math.min(vw * 0.39, vh * 0.23, 148)
      : isShortLaptop
        ? Math.min(vw * 0.27, vh * 0.305, 182)
        : Math.min(minDim * 0.33, 290);
    const circleCenterY = isShortLaptop ? 22 : isMobile ? 8 : 14;

    const lineSpacing = isMobile ? 46 : isShortLaptop ? 58 : 68;
    const waveAmp = isMobile ? 16 : 24;

    const arcRadius = isMobile
      ? vw * 1.38
      : isShortLaptop
        ? Math.min(vw, vh * 1.65) * 0.94
        : Math.min(vw, vh * 1.45) * 0.98;
    const arcApexY = isMobile
      ? vh * 0.105
      : isShortLaptop
        ? vh * 0.165
        : vh * 0.12;
    const arcCenterY = arcApexY + arcRadius;

    // Wide enough arc spread so cards never collide while keeping an unmistakable rainbow curve
    const spreadAngle = isMobile ? 228 : isShortLaptop ? 172 : 158;
    const step = total > 1 ? spreadAngle / (total - 1) : 0;
    const sweepRatio = isMobile ? 0.44 : 0.42;
    const sweepStartOffset = spreadAngle * sweepRatio;
    const sweepEndOffset = -spreadAngle * sweepRatio;
    const boundedRot = lerp(sweepStartOffset, sweepEndOffset, sweepT);
    const circleScale = isMobile ? 0.56 : isShortLaptop ? 0.58 : 0.6;
    const baseArcScale = 0.88;
    const halfCullDeg = isMobile ? 42 : isShortLaptop ? 52 : 56;
    const apexThreshold = Math.max(3.6, step * 0.55);

    for (let i = 0; i < total; i++) {
      const card = inst.cards[i];

      // Stage A: Kinetic Wave Line
      const lineX = (i - (total - 1) / 2) * lineSpacing;
      const lineY = Math.sin(i * 0.62) * waveAmp + circleCenterY;
      const lineRot = Math.cos(i * 0.62) * 5;
      const lineInBounds = Math.abs(lineX) <= vw * 0.62;
      const lineOp = lineInBounds ? 0.92 : 0;

      // Stage B: 360° Orbital Circle
      const circleDeg = (i / total) * 360 - 90;
      const circleRad = circleDeg * DEG_TO_RAD;
      const circleX = Math.cos(circleRad) * circleRadius;
      const circleY = Math.sin(circleRad) * circleRadius + circleCenterY;
      const circleRot = circleDeg + 90;

      // Interpolate Wave Line -> 360° Orbital Circle
      const preX = lerp(lineX, circleX, formT);
      const preY = lerp(lineY, circleY, formT);
      const preRot = lerp(lineRot, circleRot, formT);
      const preScale = lerp(0.52, circleScale, formT);
      const preOp = lerp(lineOp, 1.0, formT);

      // Stage C: Convex Rainbow Bottom Arch + Sweep Rotation + Depth-Staggered Parallax Exit
      const startDeg = -90 - spreadAngle / 2;
      const currentArcDeg = startDeg + i * step + boundedRot;
      const arcRad = currentArcDeg * DEG_TO_RAD;
      const distFromApex = Math.abs(currentArcDeg + 90);
      const apexBoost = Math.max(0, 1 - distFromApex / 22);
      const signedAngle = currentArcDeg + 90;
      const exitSpreadX = signedAngle * exitT * (isMobile ? 0.85 : 1.35);
      const exitDropY = exitT * (30 + (1 - apexBoost) * 28);

      const arcX = Math.cos(arcRad) * arcRadius + pxShift + exitSpreadX;
      const arcY =
        Math.sin(arcRad) * arcRadius +
        arcCenterY -
        apexBoost * (isMobile ? 10 : 16) +
        exitDropY;
      const arcRot = signedAngle * (1 + exitT * 0.12);
      const arcScale = baseArcScale + apexBoost * 0.12 - exitT * 0.06;

      let arcOp = 1;
      if (distFromApex > halfCullDeg - 14) {
        arcOp = clamp01(1 - (distFromApex - (halfCullDeg - 14)) / 14);
      }

      // Final Morph Interpolation (Circle -> Rainbow Arch) + Graceful Exit Fade
      const finalX = lerp(preX, arcX, morphT);
      const finalY = lerp(preY, arcY, morphT);
      const finalRot = lerp(preRot, arcRot, morphT);
      const finalScale = lerp(preScale, arcScale, morphT);
      const finalOp = clamp01(lerp(preOp, arcOp, morphT) * (1 - exitT * 0.82));

      const isVisible = finalOp > 0.015;
      if (!isVisible) {
        if (card.lastVisible || force) {
          card.lastVisible = false;
          card.el.style.opacity = "0";
          card.el.style.visibility = "hidden";
          card.el.style.pointerEvents = "none";
        }
        if (card.lastApex || force) {
          card.lastApex = false;
          card.el.removeAttribute("data-morph-apex");
        }
        continue;
      }

      if (!card.lastVisible || force) {
        card.lastVisible = true;
        card.el.style.visibility = "visible";
        card.el.style.pointerEvents = "auto";
      }

      const isApex = morphT > 0.72 && exitT < 0.75 && distFromApex < apexThreshold;
      if (card.lastApex !== isApex || force) {
        card.lastApex = isApex;
        if (isApex) card.el.setAttribute("data-morph-apex", "true");
        else card.el.removeAttribute("data-morph-apex");
      }

      card.el.style.transform = `translate3d(calc(-50% + ${finalX.toFixed(1)}px), calc(-50% + ${finalY.toFixed(1)}px), 0) rotate(${finalRot.toFixed(2)}deg) scale3d(${finalScale.toFixed(4)}, ${finalScale.toFixed(4)}, 1)`;
      card.el.style.opacity = finalOp.toFixed(3);
    }
  };

  const paintAll = (scrollY = window.scrollY, force = false) => {
    if (destroyed || tabHidden || instances.length === 0) return;
    for (let i = 0; i < instances.length; i++) {
      paintInstance(instances[i], scrollY, force);
    }
  };

  const attachPointerParallax = (inst: MorphInstance) => {
    const stepPointer = () => {
      inst.pointerRaf = 0;
      if (destroyed || tabHidden || inst.mode !== "morph" || !inst.lastInWindow) return;

      const dx = inst.targetPx - inst.curPx;
      inst.curPx += dx * 0.09;
      paintInstance(inst, window.scrollY, true);

      if (Math.abs(dx) > 0.15) {
        inst.pointerRaf = requestAnimationFrame(stepPointer);
      } else {
        inst.curPx = inst.targetPx;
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
      const norm = (e.clientX / Math.max(1, inst.stageW)) * 2 - 1;
      inst.targetPx = norm * 48;
      wakePointer();
    };
    inst.onPointerLeave = () => {
      inst.targetPx = 0;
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
    const allowMorph = !reduced && vh >= 420;

    for (let i = 0; i < instances.length; i++) {
      detachPointer(instances[i]);
    }

    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-morph-section]"));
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
    const measured: Array<{
      section: HTMLElement;
      runway: HTMLElement;
      stage: HTMLElement;
      runwayTop: number;
      runwayH: number;
    }> = [];

    for (let i = 0; i < sections.length; i++) {
      const section = sections[i];
      const runway = section.querySelector<HTMLElement>("[data-morph-runway]");
      const stage = section.querySelector<HTMLElement>("[data-morph-stage]");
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

    const nextInstances: MorphInstance[] = [];
    for (let i = 0; i < measured.length; i++) {
      const m = measured[i];
      const { section, runway, stage } = m;
      const cardEls = Array.from(stage.querySelectorAll<HTMLElement>("[data-morph-card]"));
      const cards: MorphCardNode[] = cardEls.map((el, idx) => ({
        el,
        index: idx,
        lastVisible: true,
        lastApex: false,
      }));

      const inst: MorphInstance = {
        section,
        runway,
        stage,
        ringGuide: stage.querySelector<HTMLElement>("[data-morph-ring]"),
        gridBg: stage.querySelector<HTMLElement>("[data-morph-grid]"),
        introText: stage.querySelector<HTMLElement>("[data-morph-intro]"),
        arcHeader: stage.querySelector<HTMLElement>("[data-morph-header]"),
        cards,
        mode: allowMorph && cards.length >= 4 ? "morph" : "static",
        runwayTop: m.runwayTop,
        scrollRange: Math.max(1, m.runwayH - vh),
        stageW: vw,
        stageH: vh,
        lastProgress: -1,
        lastInWindow: false,
        targetPx: 0,
        curPx: 0,
        pointerRaf: 0,
        onPointerMove: null,
        onPointerLeave: null,
      };

      section.setAttribute("data-morph-ready", "true");
      section.setAttribute("data-morph-mode", inst.mode);

      if (inst.mode === "morph") {
        if (!isCoarse && vw >= 768) {
          attachPointerParallax(inst);
        }
      } else {
        clearInstanceStyles(inst);
        section.setAttribute("data-morph-ready", "true");
        section.setAttribute("data-morph-mode", "static");
      }

      nextInstances.push(inst);
    }

    instances = nextInstances;

    requestAnimationFrame(() => {
      if (destroyed) return;
      const y = window.scrollY;
      for (let i = 0; i < instances.length; i++) {
        const inst = instances[i];
        if (inst.mode !== "morph") continue;
        const rect = inst.runway.getBoundingClientRect();
        inst.runwayTop = rect.top + y;
        inst.scrollRange = Math.max(1, rect.height - cachedVh);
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
