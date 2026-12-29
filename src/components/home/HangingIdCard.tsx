"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { PROFILE } from "@/data/profile";
import { usePortfolio } from "@/context/PortfolioContext";
import QrCodeSvg from "@/components/ui/QrCodeSvg";
import CopyButton from "@/components/ui/CopyButton";
import { subscribeScrollFrame } from "@/lib/scrollBus";

type QrTargetKey = "linkedin" | "whatsapp";

const QR_TARGETS: Record<
  QrTargetKey,
  {
    label: string;
    url: string;
    hintId: string;
    hintEn: string;
  }
> = {
  linkedin: {
    label: "LinkedIn",
    url: PROFILE.linkedin,
    hintId: "Pindai untuk profil LinkedIn",
    hintEn: "Scan for LinkedIn profile",
  },
  whatsapp: {
    label: "WhatsApp",
    url: PROFILE.whatsapp,
    hintId: "Pindai untuk chat WhatsApp",
    hintEn: "Scan for WhatsApp chat",
  },
};

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function isBackFacingAngle(deg: number): boolean {
  const norm = ((deg % 360) + 360) % 360;
  return norm > 90 && norm < 270;
}

export default function HangingIdCard() {
  const { t } = usePortfolio();
  const uid = useId().replace(/:/g, "");
  const [flipped, setFlipped] = useState(false);
  const [qrTarget, setQrTarget] = useState<QrTargetKey>("linkedin");
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const cardBodyRef = useRef<HTMLDivElement>(null);
  const glareFrontRef = useRef<HTMLDivElement>(null);
  const glareBackRef = useRef<HTMLDivElement>(null);
  const strapShadowRef = useRef<SVGPathElement>(null);
  const strapBodyRef = useRef<SVGPathElement>(null);
  const strapEdgeRef = useRef<SVGPathElement>(null);
  const strapTextPathRef = useRef<SVGPathElement>(null);

  const flipTriggerRef = useRef<((toBack: boolean) => void) | null>(null);
  const flippedRef = useRef(false);

  useEffect(() => {
    flippedRef.current = flipped;
  }, [flipped]);

  // Real-time 4-node Verlet curved lanyard + rigid-body 3D press-pass physics (0% idle CPU when settled)
  useEffect(() => {
    const stage = stageRef.current;
    const rig = rigRef.current;
    const cardBody = cardBodyRef.current;
    if (!stage || !rig || !cardBody) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isNarrow = () => window.matchMedia("(max-width: 900px)").matches;
    const getAnchorY = () => (isNarrow() ? -102 : -392);

    let anchorY = getAnchorY();
    let restLen = Math.abs(anchorY);

    // 4-node flexible rope from ceiling anchor (0, anchorY) down to clip pivot (x, y)
    const nodes = [
      { x: 0, y: anchorY, ox: 0, oy: anchorY },
      { x: 0, y: anchorY * 0.66, ox: 0, oy: anchorY * 0.66 },
      { x: 0, y: anchorY * 0.33, ox: 0, oy: anchorY * 0.33 },
      { x: 0, y: 0, ox: 0, oy: 0 },
    ];

    // Card rigid-body state (pivot = clip ring at 50% 0px)
    let cardX = 0;
    let cardY = 0;
    let vx = 0;
    let vy = 0;
    let rotZ = 0;
    let vRotZ = 0;
    let spinY = 0;
    let vSpinY = 0;
    let targetSpinY: number | null = 0;
    let rotX = 0;
    let targetRotX = 0;
    let hoverTiltY = 0;
    let targetHoverTiltY = 0;
    let glarePos = 0;
    let glareAlpha = 0;
    let targetGlareAlpha = 0;

    let dragging = false;
    let dragMode: "none" | "pending" | "active" = "none";
    let dragMoved = false;
    let activePointerId: number | null = null;
    let pointerType = "mouse";
    let startClientX = 0;
    let startClientY = 0;
    let lastClientX = 0;
    let startCardX = 0;
    let startCardY = 0;
    let dragTargetX = 0;
    let dragTargetY = 0;

    let rafId: number | null = null;
    let lastTime = 0;
    let idleClock = 0;
    let inViewport = true;

    const writeStrapPath = () => {
      // Smooth cubic Bezier along flexible Verlet nodes from ceiling anchor to live clip attachment
      const p0 = nodes[0];
      const p1 = nodes[1];
      const p2 = nodes[2];
      const p3 = nodes[3];
      const d = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} C ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}, ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`;
      if (strapShadowRef.current) strapShadowRef.current.setAttribute("d", d);
      if (strapBodyRef.current) strapBodyRef.current.setAttribute("d", d);
      if (strapEdgeRef.current) strapEdgeRef.current.setAttribute("d", d);
      if (strapTextPathRef.current) strapTextPathRef.current.setAttribute("d", d);
    };

    const solveRope = (dt: number) => {
      anchorY = getAnchorY();
      restLen = Math.abs(anchorY);
      const segLen = restLen / 3;
      const g = 1480 * dt * dt;

      // Pin endpoints
      nodes[0].x = 0;
      nodes[0].y = anchorY;
      nodes[3].x = cardX;
      nodes[3].y = cardY;

      // Integrate interior flexible cloth nodes
      for (let i = 1; i <= 2; i++) {
        const n = nodes[i];
        const dx = (n.x - n.ox) * 0.92;
        const dy = (n.y - n.oy) * 0.92;
        n.ox = n.x;
        n.oy = n.y;
        n.x += dx;
        n.y += dy + g;
      }

      // Distance constraints (keeps ribbon realistic & taut without rubber stretch artifacts)
      for (let iter = 0; iter < 6; iter++) {
        nodes[0].x = 0;
        nodes[0].y = anchorY;
        nodes[3].x = cardX;
        nodes[3].y = cardY;

        for (let i = 0; i < 3; i++) {
          const a = nodes[i];
          const b = nodes[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          const diff = (dist - segLen) / dist;
          const aFixed = i === 0;
          const bFixed = i + 1 === 3;
          if (!aFixed && !bFixed) {
            a.x += dx * diff * 0.5;
            a.y += dy * diff * 0.5;
            b.x -= dx * diff * 0.5;
            b.y -= dy * diff * 0.5;
          } else if (!aFixed) {
            a.x += dx * diff;
            a.y += dy * diff;
          } else if (!bFixed) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          }
        }
      }
      writeStrapPath();
    };

    const syncBackState = (deg: number) => {
      const nextBack = isBackFacingAngle(deg);
      if (nextBack !== flippedRef.current) {
        flippedRef.current = nextBack;
        setFlipped(nextBack);
      }
    };

    const applyDom = () => {
      const totalY = spinY + hoverTiltY;
      rig.style.transform = `translate3d(${cardX.toFixed(2)}px, ${cardY.toFixed(2)}px, 0) rotateZ(${rotZ.toFixed(2)}deg)`;
      cardBody.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${totalY.toFixed(2)}deg)`;

      const gTransform = `translate3d(${glarePos.toFixed(1)}%, 0, 0) skewX(-20deg)`;
      const gOp = glareAlpha.toFixed(3);
      if (glareFrontRef.current) {
        glareFrontRef.current.style.opacity = gOp;
        glareFrontRef.current.style.transform = gTransform;
      }
      if (glareBackRef.current) {
        glareBackRef.current.style.opacity = (glareAlpha * 0.55).toFixed(3);
        glareBackRef.current.style.transform = gTransform;
      }
      syncBackState(totalY);
    };

    const stepPhysics = (now: number) => {
      if (document.hidden || !inViewport) {
        rafId = null;
        return;
      }
      if (lastTime === 0) lastTime = now;
      const dt = Math.min(Math.max(now - lastTime, 4), 34) / 1000;
      lastTime = now;
      idleClock += dt;

      anchorY = getAnchorY();
      restLen = Math.abs(anchorY);

      if (dragging) {
        const follow = 1 - Math.exp(-26 * dt);
        const prevX = cardX;
        const prevY = cardY;
        cardX += (dragTargetX - cardX) * follow;
        cardY += (dragTargetY - cardY) * follow;
        vx = (cardX - prevX) / Math.max(dt, 0.008);
        vy = (cardY - prevY) / Math.max(dt, 0.008);

        // Card tilts naturally along lanyard pull angle (up to ~76deg just like reference video!)
        const pullAngle = (-Math.atan2(cardX, Math.max(36, cardY - anchorY)) * 180) / Math.PI;
        const targetZ = clamp(pullAngle * 1.18 - vx * 0.018, -78, 78);
        const zFollow = 1 - Math.exp(-16 * dt);
        const prevZ = rotZ;
        rotZ += (targetZ - rotZ) * zFollow;
        vRotZ = (rotZ - prevZ) / Math.max(dt, 0.008);

        // Free 3D angular spin momentum while flicking sideways
        spinY += vSpinY * dt;
        vSpinY *= Math.exp(-6.2 * dt);

        targetRotX = clamp(-cardY * 0.14, -14, 14);
        targetGlareAlpha = 0.28;
        glarePos = clamp(cardX * 0.42 + (spinY % 180) * 0.25, -80, 80);
      } else {
        // Underdamped rope-pendulum return physics (whips back & oscillates smoothly!)
        const kPos = 86;
        const cPos = 6.2;
        const ax = -kPos * cardX - cPos * vx;
        const ay = -kPos * 1.35 * cardY - cPos * 1.3 * vy;
        vx += ax * dt;
        vy += ay * dt;
        cardX += vx * dt;
        cardY += vy * dt;

        // Soft radial rope length clamp so card swings in a real circular pendulum arc
        const dxAnchor = cardX;
        const dyAnchor = cardY - anchorY;
        const distAnchor = Math.hypot(dxAnchor, dyAnchor) || 1;
        const maxArc = restLen * 1.05;
        if (distAnchor > maxArc) {
          const pullScale = maxArc / distAnchor;
          cardX = dxAnchor * pullScale;
          cardY = anchorY + dyAnchor * pullScale;
        }

        // Pendulum tilt coupled to rope angle & horizontal velocity
        const ropeAngle = (-Math.atan2(cardX, Math.max(48, cardY - anchorY)) * 180) / Math.PI;
        const kAng = 68;
        const cAng = 5.4;
        const aRot = kAng * (ropeAngle * 1.12 - rotZ) - cAng * vRotZ - vx * 0.095;
        vRotZ += aRot * dt;
        rotZ += vRotZ * dt;

        // 3D Y-axis free spin coast -> smooth magnetic settle onto Front (0) or Back (180)
        if (targetSpinY === null) {
          spinY += vSpinY * dt;
          vSpinY *= Math.exp(-3.4 * dt);
          if (Math.abs(vSpinY) < 42) {
            targetSpinY = Math.round(spinY / 180) * 180;
          }
        } else {
          const kSpin = 92;
          const cSpin = 12.8;
          const aSpin = kSpin * (targetSpinY - spinY) - cSpin * vSpinY;
          vSpinY += aSpin * dt;
          spinY += vSpinY * dt;
        }

        // Subtle dynamic specular glare following card rotation
        const dynSpeed = Math.abs(vx) * 0.0005 + Math.abs(vSpinY) * 0.0012;
        if (targetGlareAlpha < 0.05) {
          glareAlpha += (clamp(dynSpeed, 0, 0.24) - glareAlpha) * (1 - Math.exp(-8 * dt));
        }
        glarePos = clamp(Math.sin((spinY * Math.PI) / 180) * 75 + rotZ * 1.4, -85, 85);
      }

      const tiltFollow = 1 - Math.exp(-12 * dt);
      rotX += (targetRotX - rotX) * tiltFollow;
      hoverTiltY += (targetHoverTiltY - hoverTiltY) * tiltFollow;
      if (targetGlareAlpha >= 0.05 || dragging) {
        glareAlpha += (targetGlareAlpha - glareAlpha) * tiltFollow;
      }

      solveRope(dt);
      applyDom();

      const spinSettled =
        targetSpinY !== null &&
        Math.abs(targetSpinY - spinY) < 0.12 &&
        Math.abs(vSpinY) < 0.5;

      const settled =
        !dragging &&
        spinSettled &&
        Math.abs(cardX) < 0.12 &&
        Math.abs(cardY) < 0.12 &&
        Math.abs(vx) < 0.6 &&
        Math.abs(vy) < 0.6 &&
        Math.abs(rotZ) < 0.08 &&
        Math.abs(vRotZ) < 0.4 &&
        Math.abs(rotX - targetRotX) < 0.06 &&
        Math.abs(hoverTiltY - targetHoverTiltY) < 0.06 &&
        Math.abs(glareAlpha - targetGlareAlpha) < 0.01 &&
        idleClock > 0.35;

      if (settled) {
        cardX = 0;
        cardY = 0;
        vx = 0;
        vy = 0;
        rotZ = 0;
        vRotZ = 0;
        if (targetSpinY !== null) {
          spinY = ((targetSpinY % 360) + 360) % 360;
          targetSpinY = spinY;
        }
        vSpinY = 0;
        rotX = targetRotX;
        hoverTiltY = targetHoverTiltY;
        glareAlpha = targetGlareAlpha;
        nodes[1].x = 0;
        nodes[1].y = anchorY * 0.66;
        nodes[2].x = 0;
        nodes[2].y = anchorY * 0.33;
        nodes[3].x = 0;
        nodes[3].y = 0;
        writeStrapPath();
        applyDom();
        rafId = null;
        return;
      }

      rafId = requestAnimationFrame(stepPhysics);
    };

    const wake = () => {
      if (prefersReduced) return;
      if (rafId === null && !document.hidden && inViewport) {
        lastTime = 0;
        idleClock = 0;
        rafId = requestAnimationFrame(stepPhysics);
      }
    };

    flipTriggerRef.current = (toBack: boolean) => {
      if (prefersReduced) {
        spinY = toBack ? 180 : 0;
        targetSpinY = spinY;
        hoverTiltY = 0;
        targetHoverTiltY = 0;
        rotX = 0;
        targetRotX = 0;
        applyDom();
        return;
      }
      const baseTurn = Math.floor(spinY / 360) * 360;
      const desired = toBack ? baseTurn + 180 : baseTurn + (spinY - baseTurn > 180 ? 360 : 0);
      targetSpinY = desired;
      vSpinY = toBack ? 320 : -320;
      // Add a tiny natural lanyard impulse when flipping the badge
      vx += toBack ? 42 : -42;
      targetHoverTiltY = 0;
      targetRotX = 0;
      wake();
    };

    // Initial authentic drop-in swing from above (runs smoothly as soon as Hero enters viewport)
    let hasDroppedIn = false;
    const triggerDropIn = () => {
      if (hasDroppedIn) return;
      hasDroppedIn = true;
      if (prefersReduced) {
        writeStrapPath();
        applyDom();
        return;
      }
      const narrow = isNarrow();
      cardX = narrow ? 12 : 24;
      cardY = narrow ? -44 : -68;
      vx = narrow ? -48 : -88;
      vy = narrow ? 120 : 175;
      rotZ = narrow ? -7 : -12;
      vRotZ = narrow ? 26 : 42;
      spinY = narrow ? -20 : -34;
      vSpinY = narrow ? 90 : 135;
      targetSpinY = 0;
      nodes[1].x = cardX * 0.4;
      nodes[2].x = cardX * 0.75;
      solveRope(0.016);
      applyDom();
      wake();
    };

    writeStrapPath();
    applyDom();
    const initRect = stage.getBoundingClientRect();
    if (initRect.bottom > -120 && initRect.top < window.innerHeight + 120) {
      inViewport = true;
      triggerDropIn();
    } else {
      inViewport = false;
    }

    let cachedCardRect: { left: number; top: number; width: number; height: number } | null = null;
    let windowDragListenersAttached = false;

    const detachWindowDragListeners = () => {
      if (!windowDragListenersAttached) return;
      windowDragListenersAttached = false;
      window.removeEventListener("pointermove", onWindowDragMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
    };

    const attachWindowDragListeners = () => {
      if (windowDragListenersAttached) return;
      windowDragListenersAttached = true;
      window.addEventListener("pointermove", onWindowDragMove, { passive: true });
      window.addEventListener("pointerup", onPointerUp, { passive: true });
      window.addEventListener("pointercancel", onPointerCancel, { passive: true });
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, [data-no-drag]")) return;

      pointerType = e.pointerType;
      activePointerId = e.pointerId;
      startClientX = e.clientX;
      startClientY = e.clientY;
      lastClientX = e.clientX;
      startCardX = cardX;
      startCardY = cardY;
      dragTargetX = cardX;
      dragTargetY = cardY;
      dragMoved = false;

      if (e.pointerType === "mouse") {
        e.preventDefault();
        dragging = true;
        dragMode = "active";
        targetSpinY = null;
        setIsDragging(true);
        try {
          cardBody.setPointerCapture(e.pointerId);
        } catch {}
        attachWindowDragListeners();
        wake();
      } else {
        // Touch: wait for directional intent so vertical page scrolling is NEVER blocked!
        dragMode = "pending";
        attachWindowDragListeners();
      }
    };

    // Window-scoped pointermove runs ONLY during active drag/touch-disambiguation (0 global listeners while idle!)
    const onWindowDragMove = (e: PointerEvent) => {
      // Touch directional disambiguation (horizontal drags swing/spin card; vertical drags scroll page)
      if (dragMode === "pending" && e.pointerId === activePointerId) {
        const dx = e.clientX - startClientX;
        const dy = e.clientY - startClientY;
        if (Math.abs(dy) > 9 && Math.abs(dy) > Math.abs(dx)) {
          dragMode = "none";
          activePointerId = null;
          detachWindowDragListeners();
          return;
        }
        if (Math.abs(dx) > 8 && Math.abs(dx) >= Math.abs(dy) * 1.15) {
          dragMode = "active";
          dragging = true;
          dragMoved = true;
          targetSpinY = null;
          setIsDragging(true);
          try {
            cardBody.setPointerCapture(e.pointerId);
          } catch {}
          wake();
        } else {
          return;
        }
      }

      if (dragging && e.pointerId === activePointerId) {
        const dx = e.clientX - startClientX;
        const dy = e.clientY - startClientY;
        const stepX = e.clientX - lastClientX;
        lastClientX = e.clientX;
        if (Math.hypot(dx, dy) > 7) dragMoved = true;

        const narrow = isNarrow();
        const maxX = narrow ? 92 : 185;
        const maxUp = narrow ? 42 : 96;
        const maxDown = narrow ? 46 : 86;

        dragTargetX = clamp(startCardX + dx * 0.92, -maxX, maxX);
        dragTargetY = clamp(startCardY + dy * (narrow ? 0.45 : 0.78), -maxUp, maxDown);

        // Quick horizontal swipe injects natural 3D spin momentum just like the reference video
        vSpinY = clamp(vSpinY + stepX * 3.4, -680, 680);
        wake();
      }
    };

    const onCardPointerEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || prefersReduced) return;
      const r = cardBody.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        cachedCardRect = { left: r.left, top: r.top, width: r.width, height: r.height };
      }
    };

    // Card-scoped mouse hover tilt using cached rect (0 global pointermove overhead & 0 layout reads per pixel!)
    const onCardHoverMove = (e: PointerEvent) => {
      if (dragging || e.pointerType !== "mouse" || prefersReduced) return;
      if (!cachedCardRect) {
        const r = cardBody.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;
        cachedCardRect = { left: r.left, top: r.top, width: r.width, height: r.height };
      }
      const nx = clamp(((e.clientX - cachedCardRect.left) / cachedCardRect.width) * 2 - 1, -1, 1);
      const ny = clamp(((e.clientY - cachedCardRect.top) / cachedCardRect.height) * 2 - 1, -1, 1);
      const factor = flippedRef.current ? 0.3 : 1;
      targetRotX = -ny * 7.5 * factor;
      targetHoverTiltY = nx * 9.5 * factor;
      targetGlareAlpha = flippedRef.current ? 0.08 : 0.22;
      glarePos = nx * 62;
      wake();
    };

    const finishPointer = (e: PointerEvent, allowClickFlip: boolean) => {
      if (activePointerId !== null && e.pointerId !== activePointerId) return;

      const wasPendingTap = dragMode === "pending";
      const wasDragging = dragging;
      dragging = false;
      dragMode = "none";
      activePointerId = null;
      cachedCardRect = null;
      detachWindowDragListeners();
      if (wasDragging) setIsDragging(false);

      try {
        if (cardBody.hasPointerCapture(e.pointerId)) {
          cardBody.releasePointerCapture(e.pointerId);
        }
      } catch {}

      if (allowClickFlip && ((wasDragging && !dragMoved) || (wasPendingTap && pointerType !== "mouse"))) {
        flipTriggerRef.current?.(!flippedRef.current);
        return;
      }

      if (wasDragging) {
        // Release: let spin momentum coast and settle on nearest front/back face
        targetSpinY = Math.abs(vSpinY) > 150 ? null : Math.round(spinY / 180) * 180;
        targetRotX = 0;
        targetGlareAlpha = 0;
        wake();
      }
    };

    const onPointerUp = (e: PointerEvent) => finishPointer(e, true);
    const onPointerCancel = (e: PointerEvent) => finishPointer(e, false);

    const onPointerLeave = (e: PointerEvent) => {
      cachedCardRect = null;
      if (dragging || e.pointerType !== "mouse") return;
      targetRotX = 0;
      targetHoverTiltY = 0;
      targetGlareAlpha = 0;
      wake();
    };

    const onResize = () => {
      cachedCardRect = null;
      anchorY = getAnchorY();
      restLen = Math.abs(anchorY);
      nodes[0].y = anchorY;
      if (!dragging && rafId === null) {
        nodes[1].x = 0;
        nodes[1].y = anchorY * 0.66;
        nodes[2].x = 0;
        nodes[2].y = anchorY * 0.33;
        nodes[3].x = 0;
        nodes[3].y = 0;
        writeStrapPath();
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        if (!latest) return;
        const rect = stage.getBoundingClientRect();
        inViewport = latest.isIntersecting || (rect.bottom > -80 && rect.top < window.innerHeight + 60);
        if (inViewport) {
          if (!hasDroppedIn) triggerDropIn();
          else wake();
        } else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { rootMargin: "40px 0px", threshold: 0 }
    );
    io.observe(stage);

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (inViewport) {
        wake();
      }
    };

    const unsubScroll = subscribeScrollFrame(() => {
      cachedCardRect = null;
    });

    cardBody.addEventListener("pointerdown", onPointerDown);
    cardBody.addEventListener("pointerenter", onCardPointerEnter, { passive: true });
    cardBody.addEventListener("pointermove", onCardHoverMove, { passive: true });
    cardBody.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      io.disconnect();
      unsubScroll();
      detachWindowDragListeners();
      cardBody.removeEventListener("pointerdown", onPointerDown);
      cardBody.removeEventListener("pointerenter", onCardPointerEnter);
      cardBody.removeEventListener("pointermove", onCardHoverMove);
      cardBody.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      flipTriggerRef.current = null;
    };
  }, []);

  const activeQr = QR_TARGETS[qrTarget];
  const strapPathId = `lanyard-text-path-${uid}`;
  const strapFadeId = `lanyard-top-fade-${uid}`;
  const strapMaskId = `lanyard-top-mask-${uid}`;

  return (
    <div
      ref={stageRef}
      className={`hanging-container hero-hanging-container id-pass-stage ${isDragging ? "is-dragging" : ""} ${flipped ? "is-flipped" : ""}`.trim()}
      data-parallax="0.03"
      data-parallax-max="8"
      data-parallax-origin="top"
      data-parallax-scope="section"
      data-parallax-desktop=""
    >
      {/* Pure-GPU Ambient Night-Breeze Pendulum Sway Wrapper (pauses while dragging, flipped to QR, or off-screen) */}
      <div className="id-pass-breeze">
      {/* Live Flexible Curved Black Cloth Lanyard Ribbon (SVG driven by Verlet rope solver) */}
      <svg
        className="id-live-strap-svg"
        viewBox="-240 -428 480 508"
        aria-hidden="true"
      >
        <defs>
          <path id={strapPathId} ref={strapTextPathRef} d="M 0 -392 C 0 -261, 0 -130, 0 0" />
          <linearGradient id={strapFadeId} x1="0" y1="-392" x2="0" y2="-240" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="48%" stopColor="#ffffff" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
          </linearGradient>
          <mask id={strapMaskId} maskUnits="userSpaceOnUse" x="-240" y="-428" width="480" height="528">
            <rect x="-240" y="-428" width="480" height="188" fill={`url(#${strapFadeId})`} />
            <rect x="-240" y="-240" width="480" height="340" fill="#ffffff" />
          </mask>
        </defs>
        <g mask={`url(#${strapMaskId})`}>
          {/* Soft depth shadow */}
          <path
            ref={strapShadowRef}
            d="M 0 -392 C 0 -261, 0 -130, 0 0"
            fill="none"
            stroke="rgba(0, 0, 0, 0.55)"
            strokeWidth="30"
            strokeLinecap="round"
            transform="translate(4, 6)"
          />
          {/* Matte Jet-Black Cloth Lanyard */}
          <path
            ref={strapBodyRef}
            d="M 0 -392 C 0 -261, 0 -130, 0 0"
            fill="none"
            stroke="#0c1018"
            strokeWidth="26"
            strokeLinecap="butt"
          />
          {/* Subtle stitched center highlight */}
          <path
            ref={strapEdgeRef}
            d="M 0 -392 C 0 -261, 0 -130, 0 0"
            fill="none"
            stroke="rgba(255, 255, 255, 0.14)"
            strokeWidth="22"
            strokeDasharray="1 5"
            strokeLinecap="butt"
          />
          {/* Subtle Printed Typography Following the Live Curve */}
          <text className="id-strap-print-text" dy="3.5">
            <textPath href={`#${strapPathId}`} startOffset="64%" textAnchor="middle">
              YAZID.DEV · INFORMATICS · UNU YOGYAKARTA
            </textPath>
          </text>
        </g>
      </svg>

      {/* Rigid-Body Card Rig (transform-origin at 50% 0px so metal clasp NEVER detaches from lanyard!) */}
      <div ref={rigRef} className="id-pass-rig">
        {/* Metallic Swivel Clasp / Alligator Clip locked to punch slot */}
        <div className="id-pass-clasp" aria-hidden="true">
          <div className="id-pass-clasp-collar" />
          <div className="id-pass-clasp-ring" />
          <div className="id-pass-clasp-jaw">
            <span className="id-pass-clasp-glint" />
            <span className="id-pass-clasp-rivet" />
          </div>
        </div>

        {/* Subtle Out-of-Phase Wind Flutter & 3D Air-Draft Wrapper */}
        <div className="id-pass-twist">
        {/* 3D Dual-Sided Press-Pass Card */}
        <div ref={cardBodyRef} className="id-pass-3d-body">
          {/* ===================== FRONT FACE (Matches Reference Video Press-Pass) ===================== */}
          <div className="hero-id-card id-pass-face id-pass-front" aria-hidden={flipped}>
            <div ref={glareFrontRef} className="id-pass-glare" aria-hidden="true" />

            {/* Oval Punch Slot */}
            <div className="id-pass-slot" aria-hidden="true" />

            {/* Graphic Split Background (Crisp Off-White Top + Angled Jet-Black Bottom) */}
            <div className="id-pass-bg-diag" aria-hidden="true" />
            <div className="id-pass-bg-grid" aria-hidden="true" />

            {/* Top Header Row: Kicker + Giant DEVELOPER + Campus Emblem */}
            <header className="id-pass-front-head">
              <div className="id-pass-title-stack">
                <span className="id-pass-kicker">WEB</span>
                <span className="id-pass-big-title">DEVELOPER</span>
              </div>
              <div className="id-pass-crest" aria-hidden="true">
                <span className="id-pass-crest-top">UNU</span>
                <span className="id-pass-crest-bot">TI</span>
              </div>
            </header>

            {/* Center Stage: Portrait + White Nameplate + Right Vertical Rotated Strip */}
            <div className="id-pass-front-main">
              <div className="id-pass-portrait-col">
                <div className="id-pass-portrait-box">
                  <Image
                    id="hero-photo"
                    src="/assets/Foto_Profil/foto-profile.png"
                    alt="Muchamad Yazid Ardani"
                    fill
                    preload
                    fetchPriority="high"
                    draggable={false}
                    sizes="286px"
                    style={{ objectFit: "cover", objectPosition: "center 18%" }}
                  />
                  <div className="id-pass-portrait-fade" aria-hidden="true" />
                </div>

                {/* Solid White Editorial Name Plate (Exact Match to Reference Video) */}
                <div className="id-pass-nameplate">
                  <span className="id-pass-name-text">MUCHAMAD YAZID ARDANI</span>
                </div>
                <div className="id-pass-submeta">
                  <span>OPEN TO WORK</span>
                  <span aria-hidden="true">·</span>
                  <span>SEM. {PROFILE.semester}</span>
                </div>
              </div>

              {/* Iconic Vertical Rotated Right Strip (Matches "TEKNIK JARINGAN" layout in video) */}
              <div className="id-pass-vertical-rail" aria-hidden="true">
                <span className="id-pass-vertical-text">TEKNIK INFORMATIKA</span>
              </div>
            </div>

            {/* Bottom Jet-Black PORTFOLIO Bar + Subtle QR Flip Trigger */}
            <footer className="id-pass-front-foot">
              <div className="id-pass-foot-brand">
                <span className="id-pass-foot-mark" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="16 18 22 12 16 6" />
                    <polyline points="8 6 2 12 8 18" />
                  </svg>
                </span>
                <span className="id-pass-foot-word">PORTFOLIO</span>
              </div>

              <button
                type="button"
                className="id-pass-flip-pill"
                aria-pressed={flipped}
                tabIndex={flipped ? -1 : 0}
                aria-label={t({
                  id: "Balik kartu ID untuk melihat QR code",
                  en: "Flip ID card to view scannable QR code",
                })}
                onClick={(e) => {
                  e.stopPropagation();
                  flipTriggerRef.current?.(true);
                }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <path d="M14 14h3v3h-3zM19 14h2v2M14 19h2v2M19 19h2v2" />
                </svg>
                <span>QR</span>
              </button>
            </footer>
          </div>

          {/* ===================== BACK FACE (Exact Match to Video Frame 00:06) ===================== */}
          <div className="hero-id-card id-pass-face id-pass-back" aria-hidden={!flipped}>
            <div ref={glareBackRef} className="id-pass-glare" aria-hidden="true" />
            <div className="id-pass-slot is-back-slot" aria-hidden="true" />

            {/* White Top Header Strip: SCAN HERE + Campus Crest */}
            <header className="id-pass-back-head">
              <div className="id-pass-scan-lead">
                <span className="id-pass-scan-label">SCAN HERE</span>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 7l10 10M17 7v10H7" />
                </svg>
              </div>
              <div className="id-pass-back-org">
                <div className="id-pass-crest is-mini" aria-hidden="true">
                  <span>UNU</span>
                </div>
                <div className="id-pass-org-lines">
                  <span className="id-pass-org-main">UNU YOGYA</span>
                  <span className="id-pass-org-sub">INFORMATIKA</span>
                </div>
              </div>
            </header>

            {/* Jet-Black Main Body: Framed CONNECT WITH ME QR Box + Vertical Right Strip */}
            <div className="id-pass-back-main">
              <div className="id-pass-qr-col">
                <div className="id-pass-qr-frame" data-no-drag="">
                  <div className="id-pass-qr-frame-title">CONNECT WITH ME</div>
                  <div className="id-pass-qr-box">
                    <QrCodeSvg
                      value={activeQr.url}
                      label={t({
                        id: `Kode QR ${activeQr.label} Muchamad Yazid Ardani`,
                        en: `Scannable ${activeQr.label} QR code for Muchamad Yazid Ardani`,
                      })}
                    />
                  </div>
                  <div
                    className="id-pass-qr-switch"
                    role="tablist"
                    aria-label={t({ id: "Pilih tujuan QR code", en: "Select QR code destination" })}
                  >
                    {(["linkedin", "whatsapp"] as QrTargetKey[]).map((key) => {
                      const active = qrTarget === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          tabIndex={flipped ? 0 : -1}
                          className={`id-pass-qr-tab ${active ? "active" : ""}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setQrTarget(key);
                          }}
                        >
                          {QR_TARGETS[key].label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <p className="id-pass-qr-hint">
                  {t({ id: activeQr.hintId, en: activeQr.hintEn })}
                </p>
              </div>

              <div className="id-pass-vertical-rail is-back" aria-hidden="true">
                <span className="id-pass-vertical-text is-back">MUCHAMAD YAZID ARDANI</span>
              </div>
            </div>

            {/* Bottom Back Identity & Quick Actions */}
            <footer className="id-pass-back-foot" data-no-drag="">
              <div className="id-pass-back-name">MUCHAMAD YAZID ARDANI</div>
              <div className="id-pass-back-actions">
                <a
                  href={activeQr.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={flipped ? 0 : -1}
                  className="id-pass-action-link"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span>{activeQr.label}</span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
                    <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                </a>
                <div onClick={(e) => e.stopPropagation()} style={{ display: "inline-flex" }}>
                  <CopyButton
                    value={activeQr.url}
                    tabIndex={flipped ? 0 : -1}
                    toastMessage={t({
                      id: `Tautan ${activeQr.label} tersalin`,
                      en: `${activeQr.label} link copied`,
                    })}
                    ariaLabel={t({
                      id: `Salin tautan ${activeQr.label}`,
                      en: `Copy ${activeQr.label} link`,
                    })}
                    className="id-pass-copy-btn"
                  />
                </div>
                <button
                  type="button"
                  className="id-pass-flip-pill is-back"
                  aria-pressed={flipped}
                  tabIndex={flipped ? 0 : -1}
                  aria-label={t({
                    id: "Balik kartu ID ke sisi depan",
                    en: "Flip ID card back to front",
                  })}
                  onClick={(e) => {
                    e.stopPropagation();
                    flipTriggerRef.current?.(false);
                  }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                  <span>{t({ id: "Depan", en: "Front" })}</span>
                </button>
              </div>
            </footer>
          </div>
        </div>
        </div>
      </div>
      </div>

      {/* Subtle Interaction Hint */}
      <div className="id-card-interaction-cue" aria-hidden="true">
        <span className="id-cue-desktop">
          {flipped
            ? t({ id: "Geser untuk putar · Klik untuk kembali", en: "Drag to spin · Click to return" })
            : t({ id: "Tarik & ayun kartu · Klik untuk balik QR", en: "Pull & swing card · Click for QR" })}
        </span>
        <span className="id-cue-mobile">
          {flipped
            ? t({ id: "Geser atau ketuk untuk sisi depan", en: "Swipe or tap for front" })
            : t({ id: "Geser untuk ayun · Ketuk untuk QR", en: "Swipe to swing · Tap for QR" })}
        </span>
      </div>
    </div>
  );
}
