"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { PROFILE, PROJECTS } from "@/data/profile";
import { usePortfolio } from "@/context/PortfolioContext";
import RobotScene from "./RobotScene";

const ROLES = [
  "Aspiring Web Developer",
  "Informatics Student",
  "Problem Solver",
  "Data Administration",
  "Ms. Office & Workspace",
  "API & Infrastructure",
  "UI/UX Enthusiast",
  "Tech Explorer",
  "AI Workflow Adopter",
];

export default function HeroSection() {
  const { d, t } = usePortfolio();
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const nameLine1Ref = useRef<HTMLSpanElement>(null);
  const nameLine2Ref = useRef<HTMLSpanElement>(null);
  const cursor1Ref = useRef<HTMLSpanElement>(null);
  const cursor2Ref = useRef<HTMLSpanElement>(null);
  const roleRowRef = useRef<HTMLDivElement>(null);
  const roleTextRef = useRef<HTMLSpanElement>(null);
  const statNumRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [isMobileRobot, setIsMobileRobot] = useState(false);

  const targetStats = [
    { label: t({ id: "Semester Aktif", en: "Active Semester" }), value: PROFILE.semester || 5 },
    { label: t({ id: "Proyek Personal", en: "Personal Projects" }), value: PROJECTS.length },
    { label: t({ id: "Pelatihan", en: "Training" }), value: PROFILE.training.length },
    { label: t({ id: "Sertifikat", en: "Certificates" }), value: PROFILE.certificates.length },
  ];

  // Responsive robot placement (<= 900px)
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 900px)");
    const check = (e: MediaQueryList | MediaQueryListEvent) => setIsMobileRobot(e.matches);
    check(mq);
    mq.addEventListener("change", check);
    return () => mq.removeEventListener("change", check);
  }, []);

  // Zero-re-render, vsync-locked RAF typewriter & role cycling via direct refs (0 timer jitter, pauses off-screen/hidden)
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const line1Text = "Muchamad";
    const line2Text = "Yazid Ardani";
    let typeRaf = 0;
    let cursorHideTimer = 0;
    let roleInterval = 0;
    let roleFadeTimer = 0;
    let roleIdx = 0;
    let isHeroVisible = true;

    const stopAllTimers = () => {
      cancelAnimationFrame(typeRaf);
      clearTimeout(cursorHideTimer);
      clearInterval(roleInterval);
      clearTimeout(roleFadeTimer);
    };

    const syncHeroAmbientState = () => {
      heroEl.classList.toggle("hero-paused", !isHeroVisible || document.hidden);
    };

    const startRoleCycle = () => {
      clearInterval(roleInterval);
      roleInterval = window.setInterval(() => {
        if (document.hidden || !isHeroVisible || !roleTextRef.current) return;
        const rt = roleTextRef.current;
        rt.style.opacity = "0";
        rt.style.transform = "translate3d(0, -6px, 0)";
        roleFadeTimer = window.setTimeout(() => {
          roleIdx = (roleIdx + 1) % ROLES.length;
          if (roleTextRef.current) {
            roleTextRef.current.textContent = ROLES[roleIdx];
            roleTextRef.current.style.opacity = "1";
            roleTextRef.current.style.transform = "translate3d(0, 0, 0)";
          }
        }, 250);
      }, 2600);
    };

    const playHeroEntrance = () => {
      stopAllTimers();
      heroEl.classList.add("start-hero");

      if (prefersReduced) {
        if (nameLine1Ref.current) nameLine1Ref.current.textContent = line1Text;
        if (nameLine2Ref.current) nameLine2Ref.current.textContent = line2Text;
        if (cursor1Ref.current) cursor1Ref.current.style.display = "none";
        if (cursor2Ref.current) cursor2Ref.current.style.display = "none";
        if (roleRowRef.current) {
          roleRowRef.current.style.opacity = "1";
          roleRowRef.current.style.transform = "none";
        }
        return;
      }

      if (nameLine1Ref.current) nameLine1Ref.current.textContent = "";
      if (nameLine2Ref.current) nameLine2Ref.current.textContent = "";
      if (cursor1Ref.current) cursor1Ref.current.style.display = "inline-block";
      if (cursor2Ref.current) cursor2Ref.current.style.display = "none";
      if (roleRowRef.current) {
        roleRowRef.current.style.opacity = "1";
        roleRowRef.current.style.transform = "none";
      }

      // Vsync-locked, delta-clamped character reveal (waits 2 settled frames so cold-load GC/paint NEVER skips letters!)
      const CHAR_MS_1 = 52;
      const LINE_BREAK_MS = 85;
      const CHAR_MS_2 = 46;
      const line1TotalMs = line1Text.length * CHAR_MS_1;
      const line2StartMs = line1TotalMs + LINE_BREAK_MS;
      let settledFrames = 0;
      let lastFrameTime = 0;
      let elapsed = 0;
      let lastIdx1 = 0;
      let lastIdx2 = 0;
      let switchedCursor = false;

      const tickType = (now: number) => {
        if (settledFrames < 2) {
          settledFrames += 1;
          lastFrameTime = now;
          typeRaf = requestAnimationFrame(tickType);
          return;
        }

        // Clamp delta <= 48ms so even a temporary OS/browser stall never jumps multiple letters in one frame
        const dt = Math.min(Math.max(0, now - lastFrameTime), 48);
        lastFrameTime = now;
        elapsed += dt;

        if (elapsed < line1TotalMs) {
          const nextIdx1 = Math.min(line1Text.length, Math.floor(elapsed / CHAR_MS_1) + 1);
          if (nextIdx1 !== lastIdx1) {
            lastIdx1 = nextIdx1;
            if (nameLine1Ref.current) nameLine1Ref.current.textContent = line1Text.slice(0, nextIdx1);
          }
          typeRaf = requestAnimationFrame(tickType);
          return;
        }

        if (lastIdx1 < line1Text.length) {
          lastIdx1 = line1Text.length;
          if (nameLine1Ref.current) nameLine1Ref.current.textContent = line1Text;
        }

        if (!switchedCursor) {
          switchedCursor = true;
          if (cursor1Ref.current) cursor1Ref.current.style.display = "none";
          if (cursor2Ref.current) cursor2Ref.current.style.display = "inline-block";
        }

        if (elapsed < line2StartMs) {
          typeRaf = requestAnimationFrame(tickType);
          return;
        }

        const nextIdx2 = Math.min(line2Text.length, Math.floor((elapsed - line2StartMs) / CHAR_MS_2) + 1);
        if (nextIdx2 !== lastIdx2) {
          lastIdx2 = nextIdx2;
          if (nameLine2Ref.current) nameLine2Ref.current.textContent = line2Text.slice(0, nextIdx2);
        }

        if (lastIdx2 < line2Text.length) {
          typeRaf = requestAnimationFrame(tickType);
        } else {
          cursorHideTimer = window.setTimeout(() => {
            if (cursor2Ref.current) cursor2Ref.current.style.display = "none";
            startRoleCycle();
          }, 240);
        }
      };

      typeRaf = requestAnimationFrame(tickType);
    };

    playHeroEntrance();

    const enterIo = new IntersectionObserver(
      (entries) => {
        isHeroVisible = entries[0]?.isIntersecting ?? false;
        syncHeroAmbientState();
      },
      { threshold: 0.01 }
    );
    enterIo.observe(heroEl);

    const onVis = () => syncHeroAmbientState();
    document.addEventListener("visibilitychange", onVis);

    return () => {
      stopAllTimers();
      enterIo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // Zero-re-render Hero stats count-up via direct refs (0 React re-renders during RAF!)
  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    let rafId = 0;
    let hasCounted = false;
    const targets = [
      PROFILE.semester || 5,
      PROJECTS.length,
      PROFILE.training.length,
      PROFILE.certificates.length,
    ];

    const lastWritten = [-1, -1, -1, -1];
    const writeNumbers = (vals: number[]) => {
      vals.forEach((v, i) => {
        if (lastWritten[i] === v) return;
        lastWritten[i] = v;
        const node = statNumRefs.current[i];
        if (node) node.textContent = String(v);
      });
    };

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      writeNumbers(targets);
      return;
    }

    const runCountUp = () => {
      if (rafId) cancelAnimationFrame(rafId);
      const start = performance.now();
      const duration = 900;
      const step = (now: number) => {
        const progress = Math.min((now - start) / duration, 1);
        const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        writeNumbers(targets.map((v) => Math.floor(v * ease)));
        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          writeNumbers(targets);
          rafId = 0;
        }
      };
      rafId = requestAnimationFrame(step);
    };

    const enterIo = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasCounted) {
          hasCounted = true;
          runCountUp();
          enterIo.disconnect();
        }
      },
      { threshold: 0.05 }
    );

    enterIo.observe(el);

    return () => {
      enterIo.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Hero particle constellation canvas (DPR capped <= 1.5, cached accent color, pauses off-screen & on hidden tab)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cssW = window.innerWidth;
    let cssH = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cssW = canvas.clientWidth || window.innerWidth;
      cssH = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    window.addEventListener("resize", resize, { passive: true });

    const readAccent = () =>
      getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#00d4ff";
    let accent = "#00d4ff";
    const mo = new MutationObserver(() => {
      accent = readAccent();
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-accent", "class"],
    });

    const particleCount = cssW < 768 ? 18 : 26;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * cssW,
      y: Math.random() * cssH,
      r: Math.random() * 1.5 + 0.5,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      opacity: Math.random() * 0.4 + 0.12,
    }));

    let inViewport = true;
    let tabVisible = !document.hidden;
    let isScrolling = false;
    let scrollTimer = 0;
    let lastDraw = 0;
    let rafId: number | null = null;

    const renderFrame = (advance: boolean) => {
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.fillStyle = accent;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 0.6;

      for (const p of particles) {
        if (advance) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0) p.x = cssW;
          else if (p.x > cssW) p.x = 0;
          if (p.y < 0) p.y = cssH;
          else if (p.y > cssH) p.y = 0;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.globalAlpha = p.opacity;
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 10000) {
            const dist = Math.sqrt(distSq);
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.globalAlpha = (1 - dist / 100) * 0.1;
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    const draw = (now: number) => {
      if (!inViewport || !tabVisible || isScrolling || prefersReduced) {
        rafId = null;
        return;
      }
      if (now - lastDraw >= 32) {
        lastDraw = now;
        renderFrame(true);
      }
      rafId = requestAnimationFrame(draw);
    };

    const syncLoop = () => {
      if (inViewport && tabVisible && !isScrolling && !prefersReduced) {
        if (rafId === null) rafId = requestAnimationFrame(draw);
      } else if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onPageScroll = () => {
      if (!isScrolling) {
        isScrolling = true;
        syncLoop();
      }
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        isScrolling = false;
        syncLoop();
      }, 150);
    };

    const onVisibilityChange = () => {
      tabVisible = !document.hidden;
      syncLoop();
    };

    const io = new IntersectionObserver(
      (entries) => {
        inViewport = entries[0]?.isIntersecting ?? false;
        syncLoop();
      },
      { threshold: 0 }
    );
    io.observe(canvas);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("scroll", onPageScroll, { passive: true });

    // Defer canvas sizing & startup until after Hero entrance settles so Frame 1 animations have 0 sync layout/reflow
    let canvasStartTimer = 0;
    let bootStaticTimer = 0;
    const initCanvasFrame = () => {
      accent = readAccent();
      resize();
      renderFrame(false);
    };
    if (prefersReduced) {
      bootStaticTimer = window.setTimeout(initCanvasFrame, 120);
    } else {
      bootStaticTimer = window.setTimeout(initCanvasFrame, 260);
      canvasStartTimer = window.setTimeout(() => {
        syncLoop();
      }, 750);
    }

    return () => {
      io.disconnect();
      mo.disconnect();
      window.clearTimeout(bootStaticTimer);
      window.clearTimeout(canvasStartTimer);
      window.clearTimeout(scrollTimer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("scroll", onPageScroll);
      window.removeEventListener("resize", resize);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      id="hero"
      ref={heroRef}
      className="grid-bg start-hero"
      style={{ minHeight: "100svh", display: "flex", alignItems: "center", position: "relative", overflow: "hidden", contain: "layout style paint" }}
    >
      <canvas id="hero-canvas" ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 0 }} />

      {!isMobileRobot && (
        <div className="robot-desktop-slot">
          <RobotScene isMobileLayout={false} />
        </div>
      )}

      <div className="glow-blob" style={{ width: "600px", height: "600px", background: "rgba(var(--accent-rgb),0.08)", top: "-100px", right: "-150px", zIndex: 1 }} />
      <div className="glow-blob" style={{ width: "400px", height: "400px", background: "rgba(var(--accent-rgb),0.05)", bottom: "-100px", left: "-100px", zIndex: 1 }} />

      <div className="container hero-content" style={{ position: "relative", zIndex: 10, paddingTop: "calc(5rem + 68px)", paddingBottom: "8rem" }}>
        <div className="hero-main-layout" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "3rem" }}>
          {/* Left Column */}
          <div style={{ maxWidth: "500px", flex: "1 1 280px", position: "relative", zIndex: 20, marginTop: "-2.5rem" }}>
            <div
              className="hero-badge"
              style={{
                background: "linear-gradient(135deg,rgba(var(--accent-rgb),0.12),rgba(139,92,246,0.08))",
                border: "1px solid rgba(var(--accent-rgb),0.35)",
                padding: "0.4rem 1.1rem 0.4rem 0.7rem",
                marginBottom: "1.75rem",
                boxShadow: "0 0 20px rgba(var(--accent-rgb),0.15)",
              }}
            >
              <span style={{ boxShadow: "0 0 8px var(--accent)" }} />
              <span
                style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", letterSpacing: "0.1em" }}
                dangerouslySetInnerHTML={{ __html: d("hero_status_pill", "Tersedia untuk Kolaborasi &amp; Belajar") }}
              />
            </div>

            {/* Name with Typewriter from Character 0 (Zero Flash, Zero CLS, Full SEO/A11y Text) */}
            <h1 aria-label="Muchamad Yazid Ardani" style={{ margin: "0 0 1.25rem 0" }}>
              <span className="sr-only">Muchamad Yazid Ardani</span>
              <span aria-hidden="true" style={{ display: "block", overflow: "hidden" }}>
                <span
                  className="hero-name"
                  style={{
                    display: "block",
                    marginBottom: 0,
                    color: "var(--text)",
                    minHeight: "1.12em",
                  }}
                >
                  <span id="hero-name-line1" ref={nameLine1Ref} />
                  <span
                    id="hero-name-cursor1"
                    ref={cursor1Ref}
                    style={{
                      display: "inline-block",
                      width: "4px",
                      height: "0.85em",
                      background: "var(--accent)",
                      verticalAlign: "middle",
                      marginLeft: "4px",
                      borderRadius: "2px",
                      animation: "cursorBlink 0.75s step-end infinite",
                      boxShadow: "0 0 10px var(--accent)",
                    }}
                  />
                </span>
              </span>
              <span aria-hidden="true" style={{ display: "block", overflow: "hidden", position: "relative" }}>
                <span className="hero-name" style={{ display: "block", marginBottom: 0, minHeight: "1.12em" }}>
                  <span
                    id="hero-name-line2"
                    ref={nameLine2Ref}
                    style={{
                      background: "linear-gradient(125deg,#ffffff 10%,var(--accent) 50%,#8b5cf6 95%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  />
                  <span
                    id="hero-name-cursor"
                    ref={cursor2Ref}
                    style={{
                      display: "none",
                      width: "4px",
                      height: "0.85em",
                      background: "var(--accent)",
                      verticalAlign: "middle",
                      marginLeft: "4px",
                      borderRadius: "2px",
                      animation: "cursorBlink 0.75s step-end infinite",
                      boxShadow: "0 0 10px var(--accent)",
                    }}
                  />
                </span>
              </span>
            </h1>

            {/* Animated Role Under Name */}
            <div
              id="hero-role-row"
              ref={roleRowRef}
              style={{
                marginBottom: "1.5rem",
                display: "flex",
                alignItems: "center",
                gap: "0.6rem",
              }}
            >
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "var(--text-dim)" }}>// currently:</span>
              <span
                id="hero-role-text"
                ref={roleTextRef}
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  color: "var(--accent)",
                  borderBottom: "1px dashed rgba(var(--accent-rgb),0.4)",
                  paddingBottom: "1px",
                  opacity: 1,
                  transform: "translate3d(0, 0, 0)",
                  transition: "opacity 0.25s ease, transform 0.25s ease",
                }}
              >
                {ROLES[0]}
              </span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "var(--text-dim)", animation: "cursorBlink 1.2s step-end infinite" }}>
                |
              </span>
            </div>

            {/* Tagline Card */}
            <div
              style={{
                background: "rgba(10,16,32,0.92)",
                borderRadius: "18px",
                border: "1px solid rgba(255,255,255,0.07)",
                borderLeft: "3px solid var(--accent)",
                padding: "1.5rem 1.6rem",
                boxShadow: "0 16px 40px rgba(0,0,0,0.5), inset 0 0 20px rgba(var(--accent-rgb),0.04)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "1px", background: "linear-gradient(90deg,rgba(var(--accent-rgb),0.9) 0%,transparent 50%)" }} />
              <div style={{ position: "absolute", bottom: "-40px", right: "-20px", width: "120px", height: "120px", background: "radial-gradient(circle,rgba(var(--accent-rgb),0.08),transparent 70%)", pointerEvents: "none" }} />

              <p
                style={{ margin: 0, color: "#c8d8f2", lineHeight: 1.9, fontSize: "0.95rem", fontWeight: 400 }}
                dangerouslySetInnerHTML={{ __html: d("hero_tagline") }}
              />

              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "1.2rem" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "4px 10px", borderRadius: "8px", fontSize: "0.78rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)", color: "#94a3b8" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg> Web Development
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "4px 10px", borderRadius: "8px", fontSize: "0.78rem", background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.2)", color: "#60a5fa" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" /></svg> API &amp; Database
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "4px 10px", borderRadius: "8px", fontSize: "0.78rem", background: "rgba(244,63,94,0.08)", border: "1px solid rgba(244,63,94,0.2)", color: "#fb7185" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="21" x2="9" y2="9" /></svg> UI/UX Design
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "4px 10px", borderRadius: "8px", fontSize: "0.78rem", background: "rgba(14,165,233,0.08)", border: "1px solid rgba(14,165,233,0.2)", color: "#38bdf8" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="8" rx="2" ry="2" /><rect x="2" y="14" width="20" height="8" rx="2" ry="2" /><line x1="6" y1="6" x2="6.01" y2="6" /><line x1="6" y1="18" x2="6.01" y2="18" /></svg> Docker Learner
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "4px 10px", borderRadius: "8px", fontSize: "0.78rem", background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", color: "#34d399" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg> Office &amp; Data
                </span>
              </div>
            </div>

            {/* CTA */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "2rem" }}>
              <Link href="/projects" className="btn-primary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                </svg>
                <span>{t({ id: "Lihat Projects", en: "View Projects" })}</span>
              </Link>
              <Link href="/contact" className="btn-ghost">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                </svg>
                <span>{t({ id: "Hubungi Saya", en: "Contact Me" })}</span>
              </Link>
            </div>
          </div>

          {isMobileRobot && <RobotScene isMobileLayout={true} />}

          {/* Right Column: Hanging Lanyard ID Card + Hero Stats */}
          <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: "1.5rem", zIndex: 10, position: "relative" }}>
            <div className="hanging-container hero-hanging-container" style={{ position: "relative", width: "320px", display: "flex", justifyContent: "center", perspective: "1500px" }}>
              {/* Anchor Pin */}
              <div className="lanyard-anchor" style={{ position: "absolute", top: "-150px", left: "50%", transform: "translate(-50%, -50%)", zIndex: 10, pointerEvents: "none" }}>
                <div style={{ position: "absolute", top: "4px", left: "4px", width: "20px", height: "20px", background: "radial-gradient(circle, rgba(0,0,0,0.45) 35%, transparent 72%)", borderRadius: "50%" }} />
                <div style={{ width: "20px", height: "20px", background: "radial-gradient(circle at 35% 35%, #f8fafc, #cbd5e1, #64748b, #334155)", borderRadius: "50%", boxShadow: "inset 0 1px 2px rgba(255,255,255,0.9), 0 3px 6px rgba(0,0,0,0.5)", position: "relative", zIndex: 2 }}>
                  <div style={{ position: "absolute", top: "5px", left: "5px", width: "4px", height: "4px", background: "radial-gradient(circle, rgba(255,255,255,0.9) 0%, transparent 100%)", borderRadius: "50%" }} />
                </div>
                <div style={{ position: "absolute", top: "8px", left: "50%", transform: "translateX(-50%)", width: "24px", height: "14px", border: "4px solid #0284c7", borderBottom: "none", borderRadius: "12px 12px 0 0", zIndex: 1, boxShadow: "inset 0 2px 2px rgba(255,255,255,0.4), 0 -2px 4px rgba(0,0,0,0.4)" }} />
              </div>

              <div className="hanging-element" style={{ position: "relative", width: "320px", display: "flex", flexDirection: "column", alignItems: "center", transformOrigin: "50% -150px", opacity: 0 }}>
                {/* Lanyard Straps */}
                <div className="lanyard" style={{ position: "absolute", top: "-150px", left: "50%", transform: "translateX(-50%)", width: "80px", height: "110px", pointerEvents: "none", zIndex: 1 }}>
                  <div style={{ position: "absolute", top: "8px", left: "28px", width: "4px", height: "calc(100% - 8px)", background: "linear-gradient(to bottom, #0284c7, #0ea5e9, #0f172a)", transformOrigin: "top center", transform: "rotate(-1.5deg)", boxShadow: "inset -1px 0 2px rgba(0,0,0,0.5), 0 0 10px rgba(2,132,199,0.3)" }} />
                  <div style={{ position: "absolute", top: "8px", right: "28px", width: "4px", height: "calc(100% - 8px)", background: "linear-gradient(to bottom, #0284c7, #0ea5e9, #0f172a)", transformOrigin: "top center", transform: "rotate(1.5deg)", boxShadow: "inset 1px 0 2px rgba(0,0,0,0.5), 0 0 10px rgba(2,132,199,0.3)" }} />
                </div>

                {/* Metal Clip */}
                <div className="id-clip-container" style={{ position: "absolute", top: "-40px", left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", zIndex: 5 }}>
                  <div style={{ width: "28px", height: "18px", border: "4px solid #cbd5e1", borderBottom: "none", borderRadius: "14px 14px 0 0", boxShadow: "inset 0 2px 4px rgba(255,255,255,0.9), 0 -2px 5px rgba(0,0,0,0.4)" }} />
                  <div style={{ width: "56px", height: "24px", background: "linear-gradient(135deg, #f8fafc 0%, #94a3b8 50%, #475569 100%)", borderRadius: "6px", boxShadow: "0 6px 12px rgba(0,0,0,0.5), inset 0 2px 4px rgba(255,255,255,0.9), inset 0 -2px 4px rgba(0,0,0,0.4)", display: "flex", justifyContent: "center", alignItems: "center", position: "relative", zIndex: 2, overflow: "hidden" }}>
                    <div style={{ position: "absolute", top: 0, left: "-150%", width: "50%", height: "100%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.8), transparent)", transform: "skewX(-20deg)", animation: "clipShine 5s infinite" }} />
                    <div style={{ width: "30px", height: "5px", background: "#1e293b", borderRadius: "2px", boxShadow: "0 1px 1px rgba(255,255,255,0.5)", overflow: "hidden", position: "relative" }}>
                      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 2px 3px rgba(0,0,0,0.9)" }} />
                    </div>
                  </div>
                  <div style={{ width: "24px", height: "24px", background: "linear-gradient(180deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.2) 60%, rgba(255,255,255,0) 100%)", borderLeft: "1px solid rgba(255,255,255,0.5)", borderRight: "1px solid rgba(255,255,255,0.5)", borderRadius: "3px", marginTop: "-2px", position: "relative", zIndex: 6, boxShadow: "0 4px 6px rgba(0,0,0,0.1)" }}>
                    <div style={{ position: "absolute", top: "6px", left: "50%", transform: "translateX(-50%)", width: "10px", height: "10px", background: "radial-gradient(circle at 35% 35%, #ffffff, #64748b, #1e293b)", borderRadius: "50%", boxShadow: "0 2px 4px rgba(0,0,0,0.6), inset 0 1px 1px rgba(255,255,255,0.9)" }} />
                  </div>
                </div>

                {/* ID Card */}
                <div className="glass-card tilt-card" style={{ width: "320px", padding: "1.2rem", paddingTop: "2.2rem", borderRadius: "32px", position: "relative", background: "var(--surface2)", zIndex: 2, boxShadow: "0 25px 50px rgba(0,0,0,0.5)", borderTop: "1px solid rgba(255,255,255,0.3)" }}>
                  <div style={{ position: "absolute", top: "12px", left: "50%", transform: "translateX(-50%)", width: "46px", height: "12px", background: "#020617", borderRadius: "6px", zIndex: 4, boxShadow: "inset 0 4px 6px rgba(0,0,0,1), 0 1px 2px rgba(255,255,255,0.1)", overflow: "hidden", display: "flex", justifyContent: "center" }}>
                    <div style={{ width: "22px", height: "12px", background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(255,255,255,0.15) 100%)" }} />
                  </div>

                  <div style={{ position: "relative", borderRadius: "22px", overflow: "hidden", aspectRatio: "3/4", background: "var(--bg3)" }}>
                    <Image
                      id="hero-photo"
                      src="/assets/Foto_Profil/foto-profile.png"
                      alt="Muchamad Yazid Ardani"
                      fill
                      preload
                      fetchPriority="high"
                      sizes="320px"
                      style={{ objectFit: "cover", transition: "transform 0.6s var(--ease)" }}
                    />
                    <div style={{ position: "absolute", inset: 0, border: "2px solid rgba(var(--accent-rgb),0.35)", borderRadius: "22px", pointerEvents: "none", zIndex: 2 }} />
                    <div style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: "60%", background: "linear-gradient(to top, var(--bg) 0%, transparent 100%)", pointerEvents: "none", zIndex: 1 }} />
                    <div style={{ position: "absolute", bottom: "18px", left: "18px", right: "18px", zIndex: 3 }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(10,16,32,0.9)", padding: "6px 12px", borderRadius: "99px", border: "1px solid var(--border-accent)", fontSize: "0.75rem", fontWeight: 700, color: "var(--text)", marginBottom: "0.6rem", letterSpacing: "0.02em", boxShadow: "0 4px 10px rgba(0,0,0,0.1)" }}>
                        <span style={{ display: "block", width: "8px", height: "8px", background: "#10b981", borderRadius: "50%", boxShadow: "0 0 10px #10b981", animation: "pulse-dot 2s infinite" }} />
                        Open to Work
                      </span>
                      <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.3rem", color: "var(--text)", lineHeight: 1.2, textShadow: "0 2px 4px rgba(0,0,0,0.2)" }}>
                        Informatics
                        <br />
                        <span style={{ color: "var(--accent)" }}>Learner</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ position: "absolute", top: "10%", left: "5%", right: "5%", bottom: "5%", background: "radial-gradient(closest-side, var(--accent) 0%, transparent 100%)", opacity: 0.2, borderRadius: "50%", zIndex: -1, pointerEvents: "none" }} />

            {/* Quick Stats */}
            <div id="hero-stats" ref={statsRef}>
              {targetStats.map((s, i) => (
                <div key={i} className="stat-item-premium">
                  {i > 0 && <div className="stat-item-divider" />}
                  <div
                    ref={(el) => {
                      statNumRefs.current[i] = el;
                    }}
                    style={{
                      fontSize: "1.8rem",
                      fontWeight: 800,
                      fontFamily: "var(--font-display)",
                      color: "var(--text)",
                      textShadow: "0 0 15px rgba(255,255,255,0.3)",
                      lineHeight: 1,
                      marginBottom: "0.3rem",
                    }}
                  >
                    {s.value}
                  </div>
                  <span style={{ fontSize: "0.72rem", fontFamily: "var(--font-mono)", color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.08em", textAlign: "center" }}>
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div id="hero-scroll-indicator" style={{ position: "absolute", bottom: "2rem", left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem", zIndex: 2, opacity: 0 }}>
        <span style={{ fontSize: "0.7rem", color: "var(--text-dim)", fontFamily: "var(--font-mono)" }}>scroll</span>
        <div style={{ width: "1px", height: "40px", background: "linear-gradient(to bottom, var(--accent), transparent)", animation: "fadeDown 2s ease infinite" }} />
      </div>
    </section>
  );
}

