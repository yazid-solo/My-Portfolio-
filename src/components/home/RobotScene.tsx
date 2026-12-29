"use client";

import React, { useEffect, useImperativeHandle, useRef } from "react";
import { subscribeScrollFrame } from "@/lib/scrollBus";
import { subscribeLayoutResize } from "@/lib/resizeBus";

export interface RobotRigHandle {
  svg: SVGSVGElement | null;
  gaitRoot: SVGGElement | null;
  body: SVGGElement | null;
  head: SVGGElement | null;
  antenna: SVGGElement | null;
  armL: SVGGElement | null;
  armR: SVGGElement | null;
  legL: SVGGElement | null;
  legR: SVGGElement | null;
  footL: SVGGElement | null;
  footR: SVGGElement | null;
  laptop: SVGGElement | null;
  shadow: SVGGElement | null;
  stepPulseL: SVGEllipseElement | null;
  stepPulseR: SVGEllipseElement | null;
  pupilL: SVGCircleElement | null;
  pupilR: SVGCircleElement | null;
  hlL: SVGCircleElement | null;
  hlR: SVGCircleElement | null;
  mouthText: SVGTextElement | null;
  setMouthLabel: (label: string) => void;
  setFloatingPaused: (paused: boolean) => void;
  resetJoints: () => void;
}

interface RobotSceneProps {
  isMobileLayout: boolean;
  companionMode?: boolean;
  idPrefix?: string;
  mouthLabel?: string;
  walkingActiveRef?: React.RefObject<boolean>;
  rigRef?: React.Ref<RobotRigHandle>;
}

export default function RobotScene({
  isMobileLayout,
  companionMode = false,
  idPrefix,
  mouthLabel = "<Yazid.dev />",
  walkingActiveRef,
  rigRef,
}: RobotSceneProps) {
  const prefix = idPrefix || (companionMode ? "cmp" : isMobileLayout ? "mob" : "hero");

  const sceneRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const gaitRootRef = useRef<SVGGElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const antennaRef = useRef<SVGGElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const armLRef = useRef<SVGGElement>(null);
  const armRRef = useRef<SVGGElement>(null);
  const legLRef = useRef<SVGGElement>(null);
  const legRRef = useRef<SVGGElement>(null);
  const footLRef = useRef<SVGGElement>(null);
  const footRRef = useRef<SVGGElement>(null);
  const laptopRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGGElement>(null);
  const stepPulseLRef = useRef<SVGEllipseElement>(null);
  const stepPulseRRef = useRef<SVGEllipseElement>(null);
  const pupilLRef = useRef<SVGCircleElement>(null);
  const pupilRRef = useRef<SVGCircleElement>(null);
  const hlLRef = useRef<SVGCircleElement>(null);
  const hlRRef = useRef<SVGCircleElement>(null);
  const mouthTextRef = useRef<SVGTextElement>(null);
  const rippleRef = useRef<HTMLDivElement>(null);
  const clickTimerRef = useRef<number>(0);
  const rippleRafRef = useRef<number>(0);
  const externalFloatPausedRef = useRef<boolean>(false);

  useImperativeHandle(
    rigRef,
    () => ({
      get svg() {
        return svgRef.current;
      },
      get gaitRoot() {
        return gaitRootRef.current;
      },
      get body() {
        return bodyRef.current;
      },
      get head() {
        return headRef.current;
      },
      get antenna() {
        return antennaRef.current;
      },
      get armL() {
        return armLRef.current;
      },
      get armR() {
        return armRRef.current;
      },
      get legL() {
        return legLRef.current;
      },
      get legR() {
        return legRRef.current;
      },
      get footL() {
        return footLRef.current;
      },
      get footR() {
        return footRRef.current;
      },
      get laptop() {
        return laptopRef.current;
      },
      get shadow() {
        return shadowRef.current;
      },
      get stepPulseL() {
        return stepPulseLRef.current;
      },
      get stepPulseR() {
        return stepPulseRRef.current;
      },
      get pupilL() {
        return pupilLRef.current;
      },
      get pupilR() {
        return pupilRRef.current;
      },
      get hlL() {
        return hlLRef.current;
      },
      get hlR() {
        return hlRRef.current;
      },
      get mouthText() {
        return mouthTextRef.current;
      },
      setMouthLabel(label: string) {
        if (mouthTextRef.current) {
          mouthTextRef.current.textContent = label;
        }
      },
      setFloatingPaused(paused: boolean) {
        externalFloatPausedRef.current = paused;
        if (svgRef.current) {
          // `animation: none` pins the float offset at exactly 0 while walking or hidden;
          // clearing it restarts the float from 0, so there is never a positional pop.
          svgRef.current.style.animation = paused ? "none" : "";
          svgRef.current.style.animationPlayState = paused || document.hidden ? "paused" : "running";
        }
      },
      resetJoints() {
        if (gaitRootRef.current) gaitRootRef.current.style.transform = "";
        if (bodyRef.current) bodyRef.current.style.transform = "";
        if (headRef.current) headRef.current.style.transform = "";
        if (antennaRef.current) antennaRef.current.style.transform = "";
        if (armLRef.current) armLRef.current.style.transform = "";
        if (armRRef.current) armRRef.current.style.transform = "";
        if (legLRef.current) legLRef.current.style.transform = "";
        if (legRRef.current) legRRef.current.style.transform = "";
        if (footLRef.current) footLRef.current.style.transform = "";
        if (footRRef.current) footRRef.current.style.transform = "";
        if (laptopRef.current) {
          laptopRef.current.style.transform = "";
          laptopRef.current.style.opacity = "";
        }
        if (shadowRef.current) {
          shadowRef.current.style.transform = "";
          shadowRef.current.style.opacity = "";
        }
        if (stepPulseLRef.current) {
          stepPulseLRef.current.style.opacity = "0";
          stepPulseLRef.current.style.transform = "";
        }
        if (stepPulseRRef.current) {
          stepPulseRRef.current.style.opacity = "0";
          stepPulseRRef.current.style.transform = "";
        }
        if (pupilLRef.current) {
          pupilLRef.current.setAttribute("cx", "182");
          pupilLRef.current.setAttribute("cy", "146");
        }
        if (hlLRef.current) {
          hlLRef.current.setAttribute("cx", "184");
          hlLRef.current.setAttribute("cy", "144");
        }
        if (pupilRRef.current) {
          pupilRRef.current.setAttribute("cx", "238");
          pupilRRef.current.setAttribute("cy", "146");
        }
        if (hlRRef.current) {
          hlRRef.current.setAttribute("cx", "240");
          hlRRef.current.setAttribute("cy", "144");
        }
      },
    }),
    []
  );

  useEffect(() => {
    const svg = svgRef.current;
    const scene = sceneRef.current;
    if (!svg || !scene) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let centerX = window.innerWidth / 2;
    let centerY = window.innerHeight / 2;
    let centerDirty = true;
    let headRX = 0;
    let headRY = 0;
    let bodyRY = 0;
    let booted = companionMode || prefersReduced;
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let rafId: number | null = null;
    let bootTimer = 0;

    const updateCenter = () => {
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      centerX = rect.left + rect.width / 2;
      centerY = rect.top + rect.height / 2;
      centerDirty = false;
    };
    const markCenterDirty = () => {
      centerDirty = true;
    };

    const syncFloatState = () => {
      const paused = externalFloatPausedRef.current || !isVisible || !isTabVisible;
      svg.style.animationPlayState = paused ? "paused" : "running";
    };

    const startLoop = () => {
      if (
        prefersReduced ||
        !supportsHover ||
        !booted ||
        !isVisible ||
        !isTabVisible ||
        walkingActiveRef?.current
      ) {
        return;
      }
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    if (!booted) {
      bootTimer = window.setTimeout(() => {
        booted = true;
        centerDirty = true;
      }, 1050);
    }

    const io = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        if (!latest) return;
        let visible = latest.isIntersecting;
        if (!visible) {
          const rect = scene.getBoundingClientRect();
          visible = rect.bottom > -180 && rect.top < window.innerHeight + 180;
        }
        isVisible = visible;
        syncFloatState();
        if (!isVisible) {
          stopLoop();
        }
      },
      { rootMargin: "240px 0px", threshold: 0 }
    );
    io.observe(scene);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      syncFloatState();
      if (!isTabVisible) stopLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const onMouseMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!isVisible || !isTabVisible || walkingActiveRef?.current) return;
      startLoop();
    };

    let unsubScroll: (() => void) | null = null;
    let unsubResize: (() => void) | null = null;

    if (!prefersReduced && supportsHover) {
      document.addEventListener("mousemove", onMouseMove, { passive: true });
      unsubScroll = subscribeScrollFrame(() => {
        if (isVisible) markCenterDirty();
      });
      unsubResize = subscribeLayoutResize(markCenterDirty);
    }

    function tick() {
      if (!isVisible || !isTabVisible || !svg || walkingActiveRef?.current) {
        rafId = null;
        return;
      }
      if (centerDirty) updateCenter();

      const dx = mx - centerX;
      const dy = my - centerY;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const normX = dx / dist;
      const normY = dy / dist;

      const targetRX = normY * 12;
      const targetRY = normX * 15;
      const targetBodyRY = normX * 5;

      headRX += (targetRX - headRX) * 0.1;
      headRY += (targetRY - headRY) * 0.1;
      bodyRY += (targetBodyRY - bodyRY) * 0.06;

      if (headRef.current) headRef.current.style.transform = `rotateX(${headRX}deg) rotateY(${headRY}deg)`;
      if (bodyRef.current) bodyRef.current.style.transform = `rotateY(${bodyRY}deg)`;
      if (armLRef.current) armLRef.current.style.transform = `rotate(${normX * -6}deg)`;
      if (armRRef.current) armRRef.current.style.transform = `rotate(${normX * 6}deg)`;

      const maxP = 4;
      const pxL = Math.max(-maxP, Math.min(maxP, normX * maxP));
      const pyL = Math.max(-maxP, Math.min(maxP, normY * maxP));
      if (pupilLRef.current) {
        pupilLRef.current.setAttribute("cx", String(182 + pxL));
        pupilLRef.current.setAttribute("cy", String(146 + pyL));
      }
      if (hlLRef.current) {
        hlLRef.current.setAttribute("cx", String(184 + pxL));
        hlLRef.current.setAttribute("cy", String(144 + pyL));
      }
      if (pupilRRef.current) {
        pupilRRef.current.setAttribute("cx", String(238 + pxL));
        pupilRRef.current.setAttribute("cy", String(146 + pyL));
      }
      if (hlRRef.current) {
        hlRRef.current.setAttribute("cx", String(240 + pxL));
        hlRRef.current.setAttribute("cy", String(144 + pyL));
      }

      // Auto-sleep RAF once converged (0% idle CPU/GPU until next mousemove!)
      if (
        Math.abs(targetRX - headRX) < 0.03 &&
        Math.abs(targetRY - headRY) < 0.03 &&
        Math.abs(targetBodyRY - bodyRY) < 0.03
      ) {
        rafId = null;
        return;
      }

      rafId = requestAnimationFrame(tick);
    }

    return () => {
      clearTimeout(bootTimer);
      clearTimeout(clickTimerRef.current);
      cancelAnimationFrame(rippleRafRef.current);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.removeEventListener("mousemove", onMouseMove);
      unsubScroll?.();
      unsubResize?.();
      stopLoop();
    };
  }, [companionMode, walkingActiveRef]);

  const handleRobotClick = () => {
    const svg = svgRef.current;
    const ripple = rippleRef.current;
    if (!svg) return;
    clearTimeout(clickTimerRef.current);
    svg.style.transform = "scale(1.04)";
    clickTimerRef.current = window.setTimeout(() => {
      if (svgRef.current) {
        svgRef.current.style.transform = "";
      }
    }, 320);
    if (ripple) {
      cancelAnimationFrame(rippleRafRef.current);
      ripple.style.transition = "none";
      ripple.style.opacity = "1";
      ripple.style.transform = "scale(0)";
      rippleRafRef.current = requestAnimationFrame(() => {
        ripple.style.transition = "transform 0.8s ease-out, opacity 0.8s ease-out";
        ripple.style.transform = "scale(6)";
        ripple.style.opacity = "0";
      });
    }
  };

  const containerStyle: React.CSSProperties = companionMode
    ? {
        position: "relative",
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: "1200px",
      }
    : isMobileLayout
      ? {
          width: "min(100%, 260px)",
          height: "auto",
          margin: "0 auto",
          zIndex: 5,
          pointerEvents: "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          perspective: "1200px",
        }
      : {
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          width: "620px",
          height: "700px",
          zIndex: 5,
          pointerEvents: "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          perspective: "1200px",
        };

  const bodyGradId = `${prefix}-bodyGrad`;
  const headGradId = `${prefix}-headGrad`;
  const laptopGradId = `${prefix}-laptopGrad`;
  const screenGradId = `${prefix}-screenGrad`;
  const ambientGlowId = `${prefix}-robotAmbientGlow`;
  const eyeGlowId = `${prefix}-eyeGlow`;
  const mouthClipId = `${prefix}-mouthClip`;

  return (
    <div
      id={companionMode ? "route-robot-scene" : "robot-scene"}
      className={
        companionMode
          ? "robot-scene-companion"
          : isMobileLayout
            ? "robot-scene-mobile"
            : "robot-scene-desktop"
      }
      ref={sceneRef}
      aria-hidden="true"
      style={containerStyle}
    >
      <svg
        id={companionMode ? "route-robot-svg" : "robot-svg"}
        className="robot-svg-animated"
        ref={svgRef}
        onClick={handleRobotClick}
        viewBox="0 0 420 520"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          width: companionMode ? "100%" : "82%",
          height: "auto",
          cursor: "pointer",
          // Companion: only painted robot parts catch clicks, so the empty box never blocks the page underneath
          pointerEvents: companionMode ? "none" : "all",
          transformOrigin: "center center",
          overflow: "visible",
        }}
      >
        <defs>
          <linearGradient id={bodyGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0d1b2a" />
            <stop offset="100%" stopColor="#1a2744" />
          </linearGradient>
          <linearGradient id={headGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e3a5f" />
            <stop offset="100%" stopColor="#0d1b2a" />
          </linearGradient>
          <linearGradient id={laptopGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0d1b2a" />
            <stop offset="100%" stopColor="#162032" />
          </linearGradient>
          <linearGradient id={screenGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#001a33" />
            <stop offset="100%" stopColor="#003366" />
          </linearGradient>
          <radialGradient id={ambientGlowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(0,212,255,0.22)" />
            <stop offset="55%" stopColor="rgba(0,212,255,0.06)" />
            <stop offset="100%" stopColor="rgba(0,212,255,0)" />
          </radialGradient>
          <radialGradient id={eyeGlowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="40%" stopColor="#00d4ff" />
            <stop offset="100%" stopColor="#0055aa" />
          </radialGradient>
        </defs>

        <circle cx="210" cy="260" r="195" fill={`url(#${ambientGlowId})`} pointerEvents="none" />

        <g opacity="0.5">
          <circle cx="50" cy="80" r="3" fill="#00d4ff" opacity="0.55" />
          <circle cx="370" cy="60" r="2" fill="#00d4ff" opacity="0.5" />
          <circle cx="40" cy="380" r="4" fill="#00aaff" opacity="0.38" />
          <circle cx="390" cy="420" r="2.5" fill="#00d4ff" opacity="0.45" />
          <circle cx="200" cy="30" r="2" fill="#00ffcc" opacity="0.5" />
          <circle cx="80" cy="200" r="1.5" fill="#00d4ff" opacity="0.42" />
        </g>

        {/* Ground contact shadow & subtle footstep pulses */}
        <g ref={shadowRef} style={{ transformOrigin: "210px 498px" }}>
          <ellipse cx="210" cy="500" rx="90" ry="14" fill="rgba(0,212,255,0.1)" />
          <ellipse cx="210" cy="498" rx="108" ry="16" fill="none" stroke="rgba(0,212,255,0.22)" strokeWidth="2" />
        </g>
        <ellipse
          ref={stepPulseLRef}
          cx="174"
          cy="474"
          rx="26"
          ry="7"
          fill="none"
          stroke="rgba(0,212,255,0.68)"
          strokeWidth="1.6"
          style={{ transformOrigin: "174px 474px", opacity: 0, pointerEvents: "none" }}
        />
        <ellipse
          ref={stepPulseRRef}
          cx="246"
          cy="474"
          rx="26"
          ry="7"
          fill="none"
          stroke="rgba(0,212,255,0.68)"
          strokeWidth="1.6"
          style={{ transformOrigin: "246px 474px", opacity: 0, pointerEvents: "none" }}
        />

        {/* Biomechanical Gait Root: forward lean + double-frequency walk bob */}
        <g
          ref={gaitRootRef}
          style={{ transformOrigin: "210px 468px" }}
          pointerEvents={companionMode ? "visiblePainted" : undefined}
        >
          <g ref={bodyRef} style={{ transformOrigin: "210px 300px" }}>
            {/* Articulated Left Leg (hip pivot 173, 378) */}
            <g ref={legLRef} style={{ transformOrigin: "173px 378px" }}>
              <rect x="152" y="378" width="42" height="80" rx="12" fill={`url(#${bodyGradId})`} stroke="rgba(0,212,255,0.3)" strokeWidth="1" />
              <rect x="158" y="440" width="32" height="20" rx="8" fill="#0d1b2a" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
              <g ref={footLRef} style={{ transformOrigin: "174px 456px" }}>
                <ellipse cx="174" cy="464" rx="22" ry="9" fill="#0d1b2a" stroke="rgba(0,212,255,0.4)" strokeWidth="1.5" />
              </g>
            </g>

            {/* Articulated Right Leg (hip pivot 247, 378) */}
            <g ref={legRRef} style={{ transformOrigin: "247px 378px" }}>
              <rect x="226" y="378" width="42" height="80" rx="12" fill={`url(#${bodyGradId})`} stroke="rgba(0,212,255,0.3)" strokeWidth="1" />
              <rect x="230" y="440" width="32" height="20" rx="8" fill="#0d1b2a" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
              <g ref={footRRef} style={{ transformOrigin: "246px 456px" }}>
                <ellipse cx="246" cy="464" rx="22" ry="9" fill="#0d1b2a" stroke="rgba(0,212,255,0.4)" strokeWidth="1.5" />
              </g>
            </g>

            {/* Torso */}
            <rect x="130" y="230" width="160" height="140" rx="22" fill={`url(#${bodyGradId})`} stroke="rgba(0,212,255,0.5)" strokeWidth="1.5" />
            <rect x="148" y="252" width="44" height="28" rx="6" fill="rgba(0,212,255,0.06)" stroke="rgba(0,212,255,0.3)" strokeWidth="1" />
            <circle cx="170" cy="266" r="8" fill="rgba(0,212,255,0.1)" stroke="rgba(0,212,255,0.5)" strokeWidth="1" />
            <circle cx="170" cy="266" r="4" fill="#00d4ff" opacity="0.75" />
            <rect x="210" y="252" width="64" height="28" rx="6" fill="rgba(0,212,255,0.06)" stroke="rgba(0,212,255,0.2)" strokeWidth="1" />
            <line x1="220" y1="260" x2="265" y2="260" stroke="rgba(0,212,255,0.4)" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="220" y1="268" x2="252" y2="268" stroke="rgba(0,212,255,0.25)" strokeWidth="1" strokeLinecap="round" />
            <rect x="148" y="295" width="124" height="3" rx="2" fill="rgba(0,212,255,0.2)" />
            <rect x="148" y="295" width="88" height="3" rx="2" fill="#00d4ff" opacity="0.82" />
            <rect x="145" y="320" width="130" height="40" rx="8" fill="rgba(0,25,50,0.8)" stroke="rgba(0,212,255,0.2)" strokeWidth="1" />
            <circle cx="175" cy="340" r="5" fill="rgba(0,255,136,0.3)" stroke="#00ff88" strokeWidth="1" />
            <circle cx="175" cy="340" r="2.5" fill="#00ff88" />
            <circle cx="210" cy="340" r="5" fill="rgba(0,212,255,0.3)" stroke="#00d4ff" strokeWidth="1" />
            <circle cx="210" cy="340" r="2.5" fill="#00d4ff" />
            <rect x="155" y="360" width="110" height="20" rx="10" fill="#0a1628" stroke="rgba(0,212,255,0.3)" strokeWidth="1" />

            <rect x="100" y="234" width="35" height="22" rx="8" fill="#0d2040" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
            <rect x="285" y="234" width="35" height="22" rx="8" fill="#0d2040" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />

            {/* Articulated Left Arm */}
            <g ref={armLRef} style={{ transformOrigin: "117px 245px" }}>
              <rect x="65" y="240" width="55" height="22" rx="11" fill={`url(#${bodyGradId})`} stroke="rgba(0,212,255,0.35)" strokeWidth="1" transform="rotate(30 65 240)" />
              <circle cx="100" cy="285" r="11" fill="#0d1b2a" stroke="rgba(0,212,255,0.5)" strokeWidth="1.5" />
              <circle cx="100" cy="285" r="5" fill="rgba(0,212,255,0.2)" stroke="rgba(0,212,255,0.5)" strokeWidth="1" />
              <rect x="75" y="282" width="50" height="20" rx="10" fill={`url(#${bodyGradId})`} stroke="rgba(0,212,255,0.35)" strokeWidth="1" transform="rotate(55 98 285)" />
              <ellipse cx="82" cy="330" rx="16" ry="11" fill="#0d2040" stroke="rgba(0,212,255,0.45)" strokeWidth="1.5" />
            </g>

            {/* Articulated Right Arm */}
            <g ref={armRRef} style={{ transformOrigin: "303px 245px" }}>
              <rect x="300" y="240" width="55" height="22" rx="11" fill={`url(#${bodyGradId})`} stroke="rgba(0,212,255,0.35)" strokeWidth="1" transform="rotate(-30 300 240)" />
              <circle cx="320" cy="285" r="11" fill="#0d1b2a" stroke="rgba(0,212,255,0.5)" strokeWidth="1.5" />
              <circle cx="320" cy="285" r="5" fill="rgba(0,212,255,0.2)" stroke="rgba(0,212,255,0.5)" strokeWidth="1" />
              <rect x="295" y="282" width="50" height="20" rx="10" fill={`url(#${bodyGradId})`} stroke="rgba(0,212,255,0.35)" strokeWidth="1" transform="rotate(-55 322 285)" />
              <ellipse cx="338" cy="330" rx="16" ry="11" fill="#0d2040" stroke="rgba(0,212,255,0.45)" strokeWidth="1.5" />
            </g>

            {/* Floating Coding Laptop (gently tucks while walking, opens on idle stop) */}
            <g ref={laptopRef} style={{ transformOrigin: "210px 360px" }}>
              <rect x="100" y="355" width="220" height="14" rx="4" fill={`url(#${laptopGradId})`} stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
              <rect x="108" y="356" width="204" height="6" rx="2" fill="rgba(0,212,255,0.04)" />
              <rect x="115" y="340" width="190" height="18" rx="3" fill="#0a1628" stroke="rgba(0,212,255,0.25)" strokeWidth="1" />
              <rect x="125" y="344" width="170" height="8" rx="2" fill="rgba(0,212,255,0.05)" stroke="rgba(0,212,255,0.1)" strokeWidth="0.5" />
              <g opacity="0.4" fill="rgba(0,212,255,0.5)">
                <rect x="128" y="346" width="6" height="4" rx="1" />
                <rect x="138" y="346" width="6" height="4" rx="1" />
                <rect x="148" y="346" width="6" height="4" rx="1" />
                <rect x="158" y="346" width="6" height="4" rx="1" />
                <rect x="168" y="346" width="12" height="4" rx="1" />
                <rect x="184" y="346" width="6" height="4" rx="1" />
                <rect x="194" y="346" width="6" height="4" rx="1" />
                <rect x="204" y="346" width="6" height="4" rx="1" />
                <rect x="214" y="346" width="6" height="4" rx="1" />
                <rect x="224" y="346" width="6" height="4" rx="1" />
                <rect x="234" y="346" width="6" height="4" rx="1" />
                <rect x="244" y="346" width="6" height="4" rx="1" />
                <rect x="254" y="346" width="14" height="4" rx="1" />
              </g>
              <g transform="rotate(-100 210 340)">
                <rect x="118" y="220" width="184" height="120" rx="8" fill={`url(#${laptopGradId})`} stroke="rgba(0,212,255,0.5)" strokeWidth="1.5" />
                <rect x="126" y="228" width="168" height="104" rx="4" fill={`url(#${screenGradId})`} />
                <g opacity="0.9" fontFamily="monospace" fontSize="6.5">
                  <text x="135" y="245" fill="#c678dd">&lt;html&gt;</text>
                  <text x="135" y="254" fill="#98c379">  &lt;head&gt;</text>
                  <text x="135" y="263" fill="#61afef">    name:</text>
                  <text x="165" y="263" fill="#e5c07b">&quot;Yazid&quot;</text>
                  <text x="135" y="272" fill="#98c379">  &lt;/head&gt;</text>
                  <text x="135" y="281" fill="#e06c75">  &lt;body&gt;</text>
                  <text x="135" y="290" fill="#61afef">    skills:</text>
                  <text x="135" y="299" fill="#56b6c2">      [&quot;dev&quot;</text>
                  <text x="135" y="308" fill="#56b6c2">       &quot;ui&quot;]</text>
                  <text x="135" y="317" fill="#e06c75">  &lt;/body&gt;</text>
                  <text x="135" y="326" fill="#c678dd">&lt;/html&gt;</text>
                  <rect x="181" y="320" width="5" height="7" rx="1" fill="#00d4ff" />
                </g>
                <rect x="126" y="228" width="168" height="104" rx="4" fill="rgba(0,150,255,0.04)" pointerEvents="none" />
                <circle cx="210" cy="233" r="2.5" fill="#333" stroke="rgba(0,212,255,0.3)" strokeWidth="0.5" />
                <circle cx="210" cy="233" r="1" fill="#00d4ff" opacity="0.6" />
              </g>
            </g>
            <circle cx="140" cy="235" r="3.5" fill="#0d1b2a" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
            <circle cx="280" cy="235" r="3.5" fill="#0d1b2a" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
          </g>

          {/* Neck */}
          <rect x="196" y="212" width="28" height="22" rx="6" fill="#091524" stroke="rgba(0,212,255,0.35)" strokeWidth="1" />
          <rect x="201" y="216" width="18" height="14" rx="4" fill="rgba(0,212,255,0.05)" stroke="rgba(0,212,255,0.15)" strokeWidth="0.5" />

          {/* Articulated Head + Secondary-Motion Antenna */}
          <g ref={headRef} style={{ transformOrigin: "210px 170px" }}>
            <g ref={antennaRef} style={{ transformOrigin: "210px 97px" }}>
              <line x1="210" y1="97" x2="210" y2="70" stroke="rgba(0,212,255,0.5)" strokeWidth="2" strokeLinecap="round" />
              <circle cx="210" cy="65" r="6" fill="#0d1b2a" stroke="#00d4ff" strokeWidth="1.5" />
              <circle cx="210" cy="65" r="3.5" fill="#00d4ff" opacity="0.9" />
            </g>
            <rect x="145" y="100" width="130" height="115" rx="22" fill={`url(#${headGradId})`} stroke="rgba(0,212,255,0.55)" strokeWidth="1.8" />
            <rect x="170" y="97" width="80" height="8" rx="4" fill="#0d2040" stroke="rgba(0,212,255,0.3)" strokeWidth="1" />
            <rect x="132" y="128" width="16" height="40" rx="6" fill="#091524" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
            <rect x="136" y="135" width="8" height="8" rx="2" fill="rgba(0,212,255,0.2)" stroke="rgba(0,212,255,0.4)" strokeWidth="0.5" />
            <rect x="136" y="148" width="8" height="6" rx="2" fill="rgba(0,212,255,0.1)" stroke="rgba(0,212,255,0.25)" strokeWidth="0.5" />
            <rect x="272" y="128" width="16" height="40" rx="6" fill="#091524" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
            <rect x="276" y="135" width="8" height="8" rx="2" fill="rgba(0,212,255,0.2)" stroke="rgba(0,212,255,0.4)" strokeWidth="0.5" />
            <rect x="276" y="148" width="8" height="6" rx="2" fill="rgba(0,212,255,0.1)" stroke="rgba(0,212,255,0.25)" strokeWidth="0.5" />

            <rect x="163" y="132" width="38" height="28" rx="10" fill="#000a18" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
            <rect x="219" y="132" width="38" height="28" rx="10" fill="#000a18" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
            <ellipse cx="182" cy="146" rx="13" ry="10" fill={`url(#${eyeGlowId})`} />
            <ellipse cx="238" cy="146" rx="13" ry="10" fill={`url(#${eyeGlowId})`} />
            <circle ref={pupilLRef} cx="182" cy="146" r="5" fill="rgba(0,0,30,0.9)" />
            <circle ref={hlLRef} cx="184" cy="144" r="2" fill="rgba(255,255,255,0.6)" />
            <circle ref={pupilRRef} cx="238" cy="146" r="5" fill="rgba(0,0,30,0.9)" />
            <circle ref={hlRRef} cx="240" cy="144" r="2" fill="rgba(255,255,255,0.6)" />

            <rect x="172" y="178" width="76" height="20" rx="6" fill="#000" stroke="rgba(0,212,255,0.35)" strokeWidth="1" />
            <clipPath id={mouthClipId}>
              <rect x="174" y="180" width="72" height="16" rx="4" />
            </clipPath>
            <g clipPath={`url(#${mouthClipId})`}>
              <text
                ref={mouthTextRef}
                x="210"
                y="191"
                textAnchor="middle"
                fontFamily="monospace"
                fontSize="7.5"
                fill="#00d4ff"
                opacity="0.92"
              >
                {mouthLabel}
              </text>
            </g>
            <rect x="155" y="105" width="110" height="40" rx="14" fill="rgba(255,255,255,0.03)" pointerEvents="none" />
          </g>
        </g>
      </svg>

      <div
        ref={rippleRef}
        style={{
          position: "absolute",
          borderRadius: "50%",
          pointerEvents: "none",
          border: "2px solid rgba(0,212,255,0.8)",
          width: "60px",
          height: "60px",
          opacity: 0,
          transform: "scale(0)",
          top: "50%",
          left: "50%",
          margin: "-30px 0 0 -30px",
        }}
      />
    </div>
  );
}
