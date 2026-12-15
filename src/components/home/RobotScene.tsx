"use client";

import React, { useEffect, useRef } from "react";

interface RobotSceneProps {
  isMobileLayout: boolean;
}

export default function RobotScene({ isMobileLayout }: RobotSceneProps) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const armLRef = useRef<SVGGElement>(null);
  const armRRef = useRef<SVGGElement>(null);
  const pupilLRef = useRef<SVGCircleElement>(null);
  const pupilRRef = useRef<SVGCircleElement>(null);
  const hlLRef = useRef<SVGCircleElement>(null);
  const hlRRef = useRef<SVGCircleElement>(null);
  const rippleRef = useRef<HTMLDivElement>(null);
  const clickTimerRef = useRef<number>(0);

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
    let booted = false;
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let rafId: number | null = null;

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

    const startLoop = () => {
      if (prefersReduced || !supportsHover || !booted || !isVisible || !isTabVisible) return;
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

    let t1 = 0;
    let t2 = 0;

    const playEntrance = () => {
      clearTimeout(t1);
      clearTimeout(t2);
      booted = false;
      if (prefersReduced) {
        svg.style.opacity = "1";
        booted = true;
        return;
      }
      svg.style.animation = "none";
      svg.style.opacity = "0";
      t1 = window.setTimeout(() => {
        svg.style.animation = "robotMaterialize 1.45s cubic-bezier(0.25,0.46,0.45,0.94) both";
        svg.style.opacity = "1";
      }, 90);
      t2 = window.setTimeout(() => {
        svg.style.animation = "robotAutoFloat 6s ease-in-out infinite";
        booted = true;
        updateCenter();
      }, 1550);
    };

    playEntrance();

    let wasOffScreen = false;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        if (!isVisible) {
          stopLoop();
        } else if (wasOffScreen || svg.style.opacity === "0") {
          wasOffScreen = false;
          playEntrance();
        }
      },
      { threshold: 0.01 }
    );
    const resetIo = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) {
          wasOffScreen = true;
          clearTimeout(t1);
          clearTimeout(t2);
          svg.style.animation = "none";
          svg.style.opacity = "0";
        }
      },
      { threshold: 0, rootMargin: "65px 0px 65px 0px" }
    );
    io.observe(scene);
    resetIo.observe(scene);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (!isTabVisible) stopLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const onMouseMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      startLoop();
    };

    if (!prefersReduced && supportsHover) {
      document.addEventListener("mousemove", onMouseMove, { passive: true });
      window.addEventListener("scroll", markCenterDirty, { passive: true });
      window.addEventListener("resize", markCenterDirty, { passive: true });
    }

    function tick() {
      if (!isVisible || !isTabVisible || !svg) {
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
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(clickTimerRef.current);
      io.disconnect();
      resetIo.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("scroll", markCenterDirty);
      window.removeEventListener("resize", markCenterDirty);
      stopLoop();
    };
  }, []);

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
      ripple.style.transition = "none";
      ripple.style.opacity = "1";
      ripple.style.transform = "scale(0)";
      requestAnimationFrame(() => {
        ripple.style.transition = "transform 0.8s ease-out, opacity 0.8s ease-out";
        ripple.style.transform = "scale(6)";
        ripple.style.opacity = "0";
      });
    }
  };

  const containerStyle: React.CSSProperties = isMobileLayout
    ? {
        width: "min(100%, 420px)",
        height: "auto",
        margin: "0 auto",
        zIndex: 5,
        pointerEvents: "none",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: "1200px",
        opacity: 0,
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
        opacity: 0,
      };

  return (
    <div id="robot-scene" ref={sceneRef} style={containerStyle}>
      <svg
        id="robot-svg"
        ref={svgRef}
        onClick={handleRobotClick}
        viewBox="0 0 420 520"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          width: "82%",
          height: "auto",
          cursor: "pointer",
          pointerEvents: "all",
          transformOrigin: "center center",
          opacity: 0,
        }}
      >
        <defs>
          <linearGradient id="bodyGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0d1b2a" />
            <stop offset="100%" stopColor="#1a2744" />
          </linearGradient>
          <linearGradient id="headGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e3a5f" />
            <stop offset="100%" stopColor="#0d1b2a" />
          </linearGradient>
          <linearGradient id="laptopGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0d1b2a" />
            <stop offset="100%" stopColor="#162032" />
          </linearGradient>
          <linearGradient id="screenGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#001a33" />
            <stop offset="100%" stopColor="#003366" />
          </linearGradient>
          <radialGradient id="robotAmbientGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(0,212,255,0.22)" />
            <stop offset="55%" stopColor="rgba(0,212,255,0.06)" />
            <stop offset="100%" stopColor="rgba(0,212,255,0)" />
          </radialGradient>
          <radialGradient id="eyeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="40%" stopColor="#00d4ff" />
            <stop offset="100%" stopColor="#0055aa" />
          </radialGradient>
        </defs>

        <circle cx="210" cy="260" r="195" fill="url(#robotAmbientGlow)" pointerEvents="none" />

        <g id="particles" opacity="0.5">
          <circle cx="50" cy="80" r="3" fill="#00d4ff" opacity="0.6">
            <animate attributeName="opacity" values="0.6;0.1;0.6" dur="2.3s" repeatCount="indefinite" />
          </circle>
          <circle cx="370" cy="60" r="2" fill="#00d4ff" opacity="0.4">
            <animate attributeName="opacity" values="0.4;0.9;0.4" dur="1.8s" repeatCount="indefinite" />
          </circle>
          <circle cx="40" cy="380" r="4" fill="#00aaff" opacity="0.3">
            <animate attributeName="opacity" values="0.3;0.7;0.3" dur="3.1s" repeatCount="indefinite" />
          </circle>
          <circle cx="390" cy="420" r="2.5" fill="#00d4ff" opacity="0.5">
            <animate attributeName="opacity" values="0.5;0.1;0.5" dur="2.5s" repeatCount="indefinite" />
          </circle>
          <circle cx="200" cy="30" r="2" fill="#00ffcc" opacity="0.4">
            <animate attributeName="opacity" values="0.4;0.8;0.4" dur="1.5s" repeatCount="indefinite" />
          </circle>
          <circle cx="80" cy="200" r="1.5" fill="#00d4ff" opacity="0.5">
            <animate attributeName="opacity" values="0.5;0;0.5" dur="2.2s" repeatCount="indefinite" />
          </circle>
        </g>

        <ellipse cx="210" cy="500" rx="90" ry="14" fill="rgba(0,212,255,0.1)" />

        <g id="robot-body" ref={bodyRef} style={{ transformOrigin: "210px 300px" }}>
          <rect x="130" y="230" width="160" height="140" rx="22" fill="url(#bodyGrad)" stroke="rgba(0,212,255,0.5)" strokeWidth="1.5" />
          <rect x="148" y="252" width="44" height="28" rx="6" fill="rgba(0,212,255,0.06)" stroke="rgba(0,212,255,0.3)" strokeWidth="1" />
          <circle cx="170" cy="266" r="8" fill="rgba(0,212,255,0.1)" stroke="rgba(0,212,255,0.5)" strokeWidth="1" />
          <circle cx="170" cy="266" r="4" fill="#00d4ff" opacity="0.7">
            <animate attributeName="opacity" values="0.7;0.2;0.7" dur="2s" repeatCount="indefinite" />
          </circle>
          <rect x="210" y="252" width="64" height="28" rx="6" fill="rgba(0,212,255,0.06)" stroke="rgba(0,212,255,0.2)" strokeWidth="1" />
          <line x1="220" y1="260" x2="265" y2="260" stroke="rgba(0,212,255,0.4)" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="220" y1="268" x2="252" y2="268" stroke="rgba(0,212,255,0.25)" strokeWidth="1" strokeLinecap="round" />
          <rect x="148" y="295" width="124" height="3" rx="2" fill="rgba(0,212,255,0.2)" />
          <rect id="energy-bar" x="148" y="295" width="80" height="3" rx="2" fill="#00d4ff" opacity="0.8">
            <animate attributeName="width" values="40;124;40" dur="3s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.8;0.4;0.8" dur="3s" repeatCount="indefinite" />
          </rect>
          <rect x="145" y="320" width="130" height="40" rx="8" fill="rgba(0,25,50,0.8)" stroke="rgba(0,212,255,0.2)" strokeWidth="1" />
          <circle cx="175" cy="340" r="5" fill="rgba(0,255,136,0.3)" stroke="#00ff88" strokeWidth="1" />
          <circle cx="175" cy="340" r="2.5" fill="#00ff88">
            <animate attributeName="opacity" values="1;0.3;1" dur="1.8s" repeatCount="indefinite" />
          </circle>
          <circle cx="210" cy="340" r="5" fill="rgba(0,212,255,0.3)" stroke="#00d4ff" strokeWidth="1" />
          <circle cx="210" cy="340" r="2.5" fill="#00d4ff">
            <animate attributeName="opacity" values="1;0.3;1" dur="2.3s" repeatCount="indefinite" />
          </circle>
          <rect x="155" y="360" width="110" height="20" rx="10" fill="#0a1628" stroke="rgba(0,212,255,0.3)" strokeWidth="1" />
          <rect x="152" y="378" width="42" height="80" rx="12" fill="url(#bodyGrad)" stroke="rgba(0,212,255,0.3)" strokeWidth="1" />
          <rect x="158" y="440" width="32" height="20" rx="8" fill="#0d1b2a" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
          <ellipse cx="174" cy="464" rx="22" ry="9" fill="#0d1b2a" stroke="rgba(0,212,255,0.4)" strokeWidth="1.5" />
          <rect x="226" y="378" width="42" height="80" rx="12" fill="url(#bodyGrad)" stroke="rgba(0,212,255,0.3)" strokeWidth="1" />
          <rect x="230" y="440" width="32" height="20" rx="8" fill="#0d1b2a" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
          <ellipse cx="246" cy="464" rx="22" ry="9" fill="#0d1b2a" stroke="rgba(0,212,255,0.4)" strokeWidth="1.5" />
          <rect x="100" y="234" width="35" height="22" rx="8" fill="#0d2040" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
          <rect x="285" y="234" width="35" height="22" rx="8" fill="#0d2040" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />

          <g id="arm-left" ref={armLRef} style={{ transformOrigin: "117px 245px" }}>
            <rect x="65" y="240" width="55" height="22" rx="11" fill="url(#bodyGrad)" stroke="rgba(0,212,255,0.35)" strokeWidth="1" transform="rotate(30 65 240)" />
            <circle cx="100" cy="285" r="11" fill="#0d1b2a" stroke="rgba(0,212,255,0.5)" strokeWidth="1.5" />
            <circle cx="100" cy="285" r="5" fill="rgba(0,212,255,0.2)" stroke="rgba(0,212,255,0.5)" strokeWidth="1" />
            <rect x="75" y="282" width="50" height="20" rx="10" fill="url(#bodyGrad)" stroke="rgba(0,212,255,0.35)" strokeWidth="1" transform="rotate(55 98 285)" />
            <ellipse cx="82" cy="330" rx="16" ry="11" fill="#0d2040" stroke="rgba(0,212,255,0.45)" strokeWidth="1.5" />
          </g>

          <g id="arm-right" ref={armRRef} style={{ transformOrigin: "303px 245px" }}>
            <rect x="300" y="240" width="55" height="22" rx="11" fill="url(#bodyGrad)" stroke="rgba(0,212,255,0.35)" strokeWidth="1" transform="rotate(-30 300 240)" />
            <circle cx="320" cy="285" r="11" fill="#0d1b2a" stroke="rgba(0,212,255,0.5)" strokeWidth="1.5" />
            <circle cx="320" cy="285" r="5" fill="rgba(0,212,255,0.2)" stroke="rgba(0,212,255,0.5)" strokeWidth="1" />
            <rect x="295" y="282" width="50" height="20" rx="10" fill="url(#bodyGrad)" stroke="rgba(0,212,255,0.35)" strokeWidth="1" transform="rotate(-55 322 285)" />
            <ellipse cx="338" cy="330" rx="16" ry="11" fill="#0d2040" stroke="rgba(0,212,255,0.45)" strokeWidth="1.5" />
          </g>

          <g id="laptop-group" style={{ transformOrigin: "210px 360px" }}>
            <rect x="100" y="355" width="220" height="14" rx="4" fill="url(#laptopGrad)" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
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
            <g id="screen-lid" transform="rotate(-100 210 340)">
              <rect x="118" y="220" width="184" height="120" rx="8" fill="url(#laptopGrad)" stroke="rgba(0,212,255,0.5)" strokeWidth="1.5" />
              <rect x="126" y="228" width="168" height="104" rx="4" fill="url(#screenGrad)" />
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
                <rect x="181" y="320" width="5" height="7" rx="1" fill="#00d4ff">
                  <animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite" />
                </rect>
              </g>
              <rect x="126" y="228" width="168" height="104" rx="4" fill="rgba(0,150,255,0.04)" pointerEvents="none" />
              <circle cx="210" cy="233" r="2.5" fill="#333" stroke="rgba(0,212,255,0.3)" strokeWidth="0.5" />
              <circle cx="210" cy="233" r="1" fill="#00d4ff" opacity="0.6">
                <animate attributeName="opacity" values="0.6;0.1;0.6" dur="3s" repeatCount="indefinite" />
              </circle>
            </g>
          </g>
          <circle cx="140" cy="235" r="3.5" fill="#0d1b2a" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
          <circle cx="280" cy="235" r="3.5" fill="#0d1b2a" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
        </g>

        <rect x="196" y="212" width="28" height="22" rx="6" fill="#091524" stroke="rgba(0,212,255,0.35)" strokeWidth="1" />
        <rect x="201" y="216" width="18" height="14" rx="4" fill="rgba(0,212,255,0.05)" stroke="rgba(0,212,255,0.15)" strokeWidth="0.5" />

        <g id="robot-head" ref={headRef} style={{ transformOrigin: "210px 170px" }}>
          <rect x="145" y="100" width="130" height="115" rx="22" fill="url(#headGrad)" stroke="rgba(0,212,255,0.55)" strokeWidth="1.8" />
          <rect x="170" y="97" width="80" height="8" rx="4" fill="#0d2040" stroke="rgba(0,212,255,0.3)" strokeWidth="1" />
          <line x1="210" y1="97" x2="210" y2="70" stroke="rgba(0,212,255,0.5)" strokeWidth="2" strokeLinecap="round" />
          <circle cx="210" cy="65" r="6" fill="#0d1b2a" stroke="#00d4ff" strokeWidth="1.5" />
          <circle cx="210" cy="65" r="3" fill="#00d4ff">
            <animate attributeName="r" values="3;5;3" dur="1.5s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;0.3;1" dur="1.5s" repeatCount="indefinite" />
          </circle>
          <rect x="132" y="128" width="16" height="40" rx="6" fill="#091524" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
          <rect x="136" y="135" width="8" height="8" rx="2" fill="rgba(0,212,255,0.2)" stroke="rgba(0,212,255,0.4)" strokeWidth="0.5" />
          <rect x="136" y="148" width="8" height="6" rx="2" fill="rgba(0,212,255,0.1)" stroke="rgba(0,212,255,0.25)" strokeWidth="0.5" />
          <rect x="272" y="128" width="16" height="40" rx="6" fill="#091524" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
          <rect x="276" y="135" width="8" height="8" rx="2" fill="rgba(0,212,255,0.2)" stroke="rgba(0,212,255,0.4)" strokeWidth="0.5" />
          <rect x="276" y="148" width="8" height="6" rx="2" fill="rgba(0,212,255,0.1)" stroke="rgba(0,212,255,0.25)" strokeWidth="0.5" />

          <rect x="163" y="132" width="38" height="28" rx="10" fill="#000a18" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
          <rect x="219" y="132" width="38" height="28" rx="10" fill="#000a18" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
          <ellipse cx="182" cy="146" rx="13" ry="10" fill="url(#eyeGlow)">
            <animate attributeName="rx" values="13;11;13" dur="3s" repeatCount="indefinite" />
          </ellipse>
          <ellipse cx="238" cy="146" rx="13" ry="10" fill="url(#eyeGlow)">
            <animate attributeName="rx" values="13;11;13" dur="3s" repeatCount="indefinite" />
          </ellipse>
          <circle id="pupil-l" ref={pupilLRef} cx="182" cy="146" r="5" fill="rgba(0,0,30,0.9)" />
          <circle id="pupil-l-hl" ref={hlLRef} cx="184" cy="144" r="2" fill="rgba(255,255,255,0.6)" />
          <circle id="pupil-r" ref={pupilRRef} cx="238" cy="146" r="5" fill="rgba(0,0,30,0.9)" />
          <circle id="pupil-r-hl" ref={hlRRef} cx="240" cy="144" r="2" fill="rgba(255,255,255,0.6)" />

          <rect x="172" y="178" width="76" height="20" rx="6" fill="#000" stroke="rgba(0,212,255,0.35)" strokeWidth="1" />
          <clipPath id="mouthClip">
            <rect x="174" y="180" width="72" height="16" rx="4" />
          </clipPath>
          <g clipPath="url(#mouthClip)">
            <text x="175" y="192" fontFamily="monospace" fontSize="8" fill="#00d4ff" opacity="0.85">
              Hello World!  &lt;Code /&gt;  Yazid.dev  OK!
              <animate attributeName="x" values="175;-60;175" dur="6s" repeatCount="indefinite" />
            </text>
          </g>
          <rect x="155" y="105" width="110" height="40" rx="14" fill="rgba(255,255,255,0.03)" pointerEvents="none" />
        </g>

        <ellipse cx="210" cy="498" rx="100" ry="16" fill="none" stroke="rgba(0,212,255,0.2)" strokeWidth="2">
          <animate attributeName="rx" values="100;120;100" dur="3s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.8;0.3;0.8" dur="3s" repeatCount="indefinite" />
        </ellipse>
      </svg>

      <div
        id="robot-ripple"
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

