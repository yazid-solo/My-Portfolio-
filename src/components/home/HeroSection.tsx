"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { PROFILE, PROJECTS } from "@/data/profile";
import { usePortfolio } from "@/context/PortfolioContext";
import RobotScene from "./RobotScene";

const ROLES = [
  "Web Developer",
  "Informatics Student",
  "Frontend & API Builder",
  "UI/UX Enthusiast",
  "Problem Solver",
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
    { label: t({ id: "Proyek Portofolio", en: "Portfolio Projects" }), value: PROJECTS.length },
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

    let hasPlayedTypewriter = false;

    const triggerHeroArrival = () => {
      heroEl.classList.add("hero-in-view");
      if (!hasPlayedTypewriter) {
        hasPlayedTypewriter = true;
        playHeroEntrance();
      }
    };

    if (prefersReduced) {
      triggerHeroArrival();
    } else {
      const initialRect = heroEl.getBoundingClientRect();
      if (initialRect.top < window.innerHeight * 0.85 && initialRect.bottom > 0) {
        triggerHeroArrival();
      }
    }

    // Smooth "keluar masuk" arrival when scrolling down from #splash-intro into #hero (and graceful reset if scrolled back up to splash)
    const arrivalIo = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        if (!latest) return;
        if (latest.isIntersecting) {
          triggerHeroArrival();
        } else if (latest.boundingClientRect.top > window.innerHeight * 0.72) {
          heroEl.classList.remove("hero-in-view");
        }
      },
      { threshold: 0.14 }
    );
    arrivalIo.observe(heroEl);

    const enterIo = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        if (!latest) return;
        let nextVisible = latest.isIntersecting;
        if (!nextVisible) {
          const rect = heroEl.getBoundingClientRect();
          nextVisible = rect.bottom > -240 && rect.top < window.innerHeight + 240;
        }
        isHeroVisible = nextVisible;
        syncHeroAmbientState();
      },
      { rootMargin: "320px 0px", threshold: 0 }
    );
    enterIo.observe(heroEl);

    const onVis = () => syncHeroAmbientState();
    document.addEventListener("visibilitychange", onVis);

    return () => {
      stopAllTimers();
      arrivalIo.disconnect();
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
        const latest = entries[entries.length - 1];
        if (latest?.isIntersecting && !hasCounted) {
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

  // Continuous 60-120fps Hero nocturnal petals, twinkling stars & valley fireflies canvas
  // Never stops during scroll; pauses strictly when Hero is >320px off-screen or tab is hidden
  useEffect(() => {
    const canvas = canvasRef.current;
    const heroEl = heroRef.current;
    if (!canvas || !heroEl) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const measureFrame = () => canvas.parentElement || heroEl;
    let cssW = measureFrame().clientWidth || window.innerWidth;
    let cssH = measureFrame().clientHeight || window.innerHeight;

    const readAccent = () =>
      getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#00d4ff";
    let accent = readAccent();
    const mo = new MutationObserver(() => {
      accent = readAccent();
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-accent", "class"],
    });

    const isNarrow = cssW < 768;
    const starCount = isNarrow ? 22 : 42;
    const stars = Array.from({ length: starCount }, (_, idx) => ({
      x: Math.random() * cssW,
      y: Math.random() * cssH * 0.62,
      r: Math.random() * 1.45 + 0.55,
      baseAlpha: Math.random() * 0.5 + 0.3,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.032 + 0.016,
      sparkle: idx % 4 === 0,
      tinted: idx % 5 === 0,
    }));

    const petalCount = isNarrow ? 18 : 34;
    const petals = Array.from({ length: petalCount }, (_, idx) => {
      const depth = 0.55 + Math.random() * 0.85;
      return {
        x: Math.random() * cssW,
        y: Math.random() * cssH,
        size: (isNarrow ? 5.2 : 6.6) * depth + Math.random() * 3.4,
        vx: (0.95 + Math.random() * 0.95) * depth,
        vy: (0.28 + Math.random() * 0.42) * depth,
        swayAmp: (0.35 + Math.random() * 0.45) * depth,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.026 + Math.random() * 0.022,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.032,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.032 + Math.random() * 0.026,
        alpha: Math.min(0.92, 0.44 + Math.random() * 0.42 * depth),
        tone: idx % 4 === 0 ? "accent" : idx % 2 === 0 ? "silver" : "periwinkle",
      };
    });

    // Soft luminous fireflies drifting continuously across the lower misty valley
    const fireflyCount = isNarrow ? 10 : 18;
    const fireflies = Array.from({ length: fireflyCount }, (_, idx) => ({
      x: Math.random() * cssW,
      y: cssH * (0.45 + Math.random() * 0.52),
      r: Math.random() * 1.7 + 1.15,
      vx: (Math.random() - 0.3) * 0.34,
      vy: -(0.14 + Math.random() * 0.26),
      phase: Math.random() * Math.PI * 2,
      speed: 0.032 + Math.random() * 0.028,
      warm: idx % 3 === 0,
    }));

    const resize = () => {
      const prevW = cssW;
      const prevH = cssH;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const frame = measureFrame();
      cssW = frame.clientWidth || canvas.clientWidth || window.innerWidth;
      cssH = frame.clientHeight || canvas.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.floor(cssW * dpr));
      canvas.height = Math.max(1, Math.floor(cssH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Rescale particle coordinates smoothly whenever Hero height/width changes after hydration/fonts
      if (prevW > 0 && prevH > 0 && (Math.abs(cssW - prevW) > 4 || Math.abs(cssH - prevH) > 4)) {
        const sx = cssW / prevW;
        const sy = cssH / prevH;
        for (const s of stars) {
          s.x *= sx;
          s.y *= sy;
        }
        for (const p of petals) {
          p.x *= sx;
          p.y *= sy;
        }
        for (const f of fireflies) {
          f.x *= sx;
          f.y *= sy;
        }
      }
    };

    const renderFrame = (dtScale: number) => {
      ctx.clearRect(0, 0, cssW, cssH);

      // 1. Twinkling night sky stars & 4-point starlight glints
      for (const s of stars) {
        if (dtScale > 0) s.phase += s.speed * dtScale;
        const twinkle = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(s.phase));
        const alpha = s.baseAlpha * twinkle;
        ctx.fillStyle = s.tinted ? accent : "#eef6ff";
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.sparkle && twinkle > 0.62) {
          const arm = s.r * (2.6 + twinkle * 2.1);
          ctx.strokeStyle = s.tinted ? accent : "#ffffff";
          ctx.lineWidth = 0.7;
          ctx.globalAlpha = alpha * 0.7;
          ctx.beginPath();
          ctx.moveTo(s.x - arm, s.y);
          ctx.lineTo(s.x + arm, s.y);
          ctx.moveTo(s.x, s.y - arm);
          ctx.lineTo(s.x, s.y + arm);
          ctx.stroke();
        }
      }

      // 2. Soft luminous valley fireflies (2-ring alpha glow — zero shadowBlur, ultra-fast)
      for (const f of fireflies) {
        if (dtScale > 0) {
          f.phase += f.speed * dtScale;
          f.x += (f.vx + Math.sin(f.phase * 0.75) * 0.24) * dtScale;
          f.y += f.vy * dtScale;
          if (f.y < cssH * 0.42) {
            f.y = cssH * (0.9 + Math.random() * 0.08);
            f.x = Math.random() * cssW;
          }
          if (f.x < -12) f.x = cssW + 10;
          else if (f.x > cssW + 12) f.x = -10;
        }
        const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(f.phase));
        const glowColor = f.warm ? "#fef08a" : "#bae6fd";
        ctx.fillStyle = glowColor;
        ctx.globalAlpha = pulse * 0.24;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = f.warm ? "#fef9c3" : "#f0f9ff";
        ctx.globalAlpha = pulse * 0.9;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Wind-swept nocturnal botanical petals drifting nonstop on a night breeze
      for (const p of petals) {
        if (dtScale > 0) {
          p.swayPhase += p.swaySpeed * dtScale;
          p.flipPhase += p.flipSpeed * dtScale;
          p.rot += p.rotSpeed * dtScale;
          p.x += p.vx * dtScale;
          p.y += (p.vy + Math.sin(p.swayPhase) * p.swayAmp) * dtScale;

          if (p.x > cssW + 24) {
            p.x = -20;
            p.y = Math.random() * cssH * 0.9;
          }
          if (p.y > cssH + 24) {
            p.y = -18;
            p.x = Math.random() * cssW * 0.9;
          } else if (p.y < -28) {
            p.y = cssH + 16;
          }
        }

        const scaleY = 0.34 + 0.66 * Math.abs(Math.cos(p.flipPhase));
        const r = p.size;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, scaleY);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle =
          p.tone === "accent"
            ? accent
            : p.tone === "silver"
              ? "#eff6ff"
              : "#bfd9fa";
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.65);
        ctx.quadraticCurveTo(r * 0.95, -r * 0.25, r * 0.65, r * 0.55);
        ctx.quadraticCurveTo(0, r * 0.85, -r * 0.65, r * 0.45);
        ctx.quadraticCurveTo(-r * 0.95, -r * 0.25, 0, -r * 0.65);
        ctx.fill();
        ctx.restore();
      }

      ctx.globalAlpha = 1;
    };

    let inViewport = true;
    let tabVisible = !document.hidden;
    let lastTime = 0;
    let rafId: number | null = null;
    let cachedHeroTop = 0;
    let cachedHeroBottom = window.innerHeight || 900;
    let cachedVh = window.innerHeight || 900;

    const refreshHeroBounds = () => {
      const rect = heroEl.getBoundingClientRect();
      const scrollY = window.scrollY;
      cachedHeroTop = rect.top + scrollY;
      cachedHeroBottom = rect.bottom + scrollY;
      cachedVh = window.innerHeight || 900;
    };
    refreshHeroBounds();

    const isHeroOnScreen = () => {
      const scrollY = window.scrollY;
      return cachedHeroBottom > scrollY - 240 && cachedHeroTop < scrollY + cachedVh + 240;
    };

    // Continuous vsync-locked 60-120fps delta-normalized loop (NEVER pauses during scroll)
    const draw = (now: number) => {
      if (!inViewport || !tabVisible || prefersReduced) {
        rafId = null;
        return;
      }
      if (lastTime === 0) lastTime = now;
      const dtScale = Math.min(Math.max(now - lastTime, 0), 48) / 32;
      lastTime = now;
      renderFrame(dtScale);
      rafId = requestAnimationFrame(draw);
    };

    const syncLoop = () => {
      if (inViewport && tabVisible && !prefersReduced) {
        if (rafId === null) {
          lastTime = 0;
          rafId = requestAnimationFrame(draw);
        }
      } else if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onVisibilityChange = () => {
      tabVisible = !document.hidden;
      if (tabVisible) inViewport = isHeroOnScreen();
      syncLoop();
    };

    // Passive wake-up guard: zero work while running; immediately revives loop if user scrolls back toward Hero
    const onScrollWake = () => {
      if (rafId !== null || prefersReduced || !tabVisible) return;
      if (isHeroOnScreen()) {
        inViewport = true;
        syncLoop();
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        if (!latest) return;
        inViewport = latest.isIntersecting || isHeroOnScreen();
        syncLoop();
      },
      { rootMargin: "320px 0px", threshold: 0 }
    );
    io.observe(heroEl);

    const ro = new ResizeObserver(() => {
      refreshHeroBounds();
      resize();
      if (prefersReduced || rafId === null) renderFrame(0);
    });
    ro.observe(measureFrame());

    const onWindowResize = () => {
      refreshHeroBounds();
      resize();
    };

    window.addEventListener("resize", onWindowResize, { passive: true });
    window.addEventListener("scroll", onScrollWake, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    // Initialize crisp full-height canvas immediately on next animation frame and keep running smoothly
    const bootRaf = requestAnimationFrame(() => {
      accent = readAccent();
      resize();
      renderFrame(0);
      inViewport = isHeroOnScreen();
      syncLoop();
    });

    return () => {
      cancelAnimationFrame(bootRaf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", onWindowResize);
      window.removeEventListener("scroll", onScrollWake);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      id="hero"
      ref={heroRef}
      className="hero-scenic start-hero"
      style={{ minHeight: "100svh", display: "flex", alignItems: "center", position: "relative" }}
    >
      {/* Cinematic Dark Nocturnal Landscape Backdrop (Sticky 100svh on mobile/tablet so 9:16 portrait artwork NEVER stretches 9x!) */}
      <div className="hero-backdrop-track" aria-hidden="true">
        <div className="hero-backdrop-sticky">
          <div className="hero-backdrop">
            <div
              className="hero-backdrop-media"
              data-parallax="-0.14"
              data-parallax-max="36"
              data-parallax-origin="top"
              data-parallax-scope="section"
            >
              <picture className="hero-backdrop-picture">
                <source
                  media="(orientation: portrait)"
                  srcSet="/assets/hero-radiant-night-mobile.webp"
                  type="image/webp"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/hero-radiant-night-left.webp"
                  alt=""
                  fetchPriority="high"
                  decoding="async"
                  className="hero-backdrop-img"
                />
              </picture>
            </div>
            <div
              className="hero-mist-layer hero-mist-a"
              data-parallax="-0.09"
              data-parallax-x="0.04"
              data-parallax-max="28"
              data-parallax-origin="top"
              data-parallax-scope="section"
            />
            <div
              className="hero-mist-layer hero-mist-b"
              data-parallax="-0.04"
              data-parallax-x="-0.03"
              data-parallax-max="20"
              data-parallax-origin="top"
              data-parallax-scope="section"
            />
            <div className="hero-backdrop-scrim" />
          </div>
          <canvas id="hero-canvas" ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 2, pointerEvents: "none" }} />
        </div>
        <div className="hero-bottom-blend" />
      </div>

      {!isMobileRobot && (
        <div
          className="robot-desktop-slot"
          data-parallax="-0.06"
          data-parallax-max="22"
          data-parallax-origin="top"
          data-parallax-scope="section"
          data-parallax-desktop=""
        >
          <RobotScene isMobileLayout={false} />
        </div>
      )}

      <div className="container hero-content" style={{ position: "relative", zIndex: 10, paddingTop: "calc(5rem + 68px)", paddingBottom: "8rem" }}>
        <div className="hero-main-layout" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "3rem" }}>
          {/* Left Column */}
          <div className="hero-left-col">
            <div className="hero-badge">
              <span className="hero-badge-kicker">
                {t({ id: "Status", en: "Status" })}
              </span>
              <span className="hero-badge-sep" aria-hidden="true" />
              <span
                style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", letterSpacing: "0.05em", color: "var(--text)" }}
                dangerouslySetInnerHTML={{ __html: d("hero_status_pill", "Terbuka untuk Magang &amp; Kolaborasi") }}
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
                gap: "0.7rem",
              }}
            >
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.72rem",
                  color: "var(--text-dim)",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  fontWeight: 600,
                }}
              >
                <span style={{ width: "6px", height: "6px", borderRadius: "2px", background: "var(--accent)" }} />
                {t({ id: "Fokus", en: "Focus" })}
              </span>
              <span aria-hidden="true" style={{ width: "1px", height: "14px", background: "rgba(255,255,255,0.16)" }} />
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
              className="hero-tagline-card"
              style={{
                background: "rgba(10,16,32,0.86)",
                borderRadius: "18px",
                border: "1px solid rgba(255,255,255,0.07)",
                borderLeft: "3px solid var(--accent)",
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
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="8" rx="2" ry="2" /><rect x="2" y="14" width="20" height="8" rx="2" ry="2" /><line x1="6" y1="6" x2="6.01" y2="6" /><line x1="6" y1="18" x2="6.01" y2="18" /></svg> {t({ id: "Docker (Dasar)", en: "Docker Basics" })}
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "4px 10px", borderRadius: "8px", fontSize: "0.78rem", background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", color: "#34d399" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg> Office &amp; Data
                </span>
              </div>
            </div>

            {/* CTA */}
            <div className="hero-cta-row">
              <Link href="/projects" className="btn-primary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                </svg>
                <span>{t({ id: "Lihat Proyek", en: "View Projects" })}</span>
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
          <div className="hero-right-col">
            <div
              className="hanging-container hero-hanging-container"
              data-parallax="0.07"
              data-parallax-max="22"
              data-parallax-origin="top"
              data-parallax-scope="section"
              data-parallax-desktop=""
            >
              {/* Anchor Pin */}
              <div className="lanyard-anchor hero-lanyard-anchor">
                <div style={{ position: "absolute", top: "4px", left: "4px", width: "20px", height: "20px", background: "radial-gradient(circle, rgba(0,0,0,0.45) 35%, transparent 72%)", borderRadius: "50%" }} />
                <div style={{ width: "20px", height: "20px", background: "radial-gradient(circle at 35% 35%, #f8fafc, #cbd5e1, #64748b, #334155)", borderRadius: "50%", boxShadow: "inset 0 1px 2px rgba(255,255,255,0.9), 0 3px 6px rgba(0,0,0,0.5)", position: "relative", zIndex: 2 }}>
                  <div style={{ position: "absolute", top: "5px", left: "5px", width: "4px", height: "4px", background: "radial-gradient(circle, rgba(255,255,255,0.9) 0%, transparent 100%)", borderRadius: "50%" }} />
                </div>
                <div style={{ position: "absolute", top: "8px", left: "50%", transform: "translateX(-50%)", width: "24px", height: "14px", border: "4px solid #0284c7", borderBottom: "none", borderRadius: "12px 12px 0 0", zIndex: 1, boxShadow: "inset 0 2px 2px rgba(255,255,255,0.4), 0 -2px 4px rgba(0,0,0,0.4)" }} />
              </div>

              <div className="hanging-element hero-hanging-el">
                {/* Lanyard Straps */}
                <div className="lanyard hero-lanyard-straps">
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
                <div className="glass-card tilt-card hero-id-card" style={{ padding: "1.2rem", paddingTop: "2.2rem", borderRadius: "32px", position: "relative", background: "var(--surface2)", zIndex: 2, boxShadow: "0 25px 50px rgba(0,0,0,0.5)", borderTop: "1px solid rgba(255,255,255,0.3)" }}>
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
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(10,16,32,0.92)", padding: "5px 10px", borderRadius: "4px", border: "1px solid rgba(255,255,255,0.14)", borderLeft: "2px solid #10b981", fontFamily: "var(--font-mono)", fontSize: "0.7rem", fontWeight: 700, color: "#e2e8f0", marginBottom: "0.6rem", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                        Open to Work
                      </span>
                      <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.3rem", color: "var(--text)", lineHeight: 1.2, textShadow: "0 2px 4px rgba(0,0,0,0.2)" }}>
                        Informatics
                        <br />
                        <span style={{ color: "var(--accent)" }}>Web Dev</span>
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
                  <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-mono)", color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.06em", textAlign: "center" }}>
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div id="hero-scroll-indicator" style={{ position: "absolute", bottom: "2rem", left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem", zIndex: 10, opacity: 0 }}>
        <span style={{ fontSize: "0.75rem", color: "#cbd5e1", fontFamily: "var(--font-mono)", textShadow: "0 2px 10px rgba(4, 8, 20, 0.85)" }}>scroll</span>
        <div style={{ width: "1px", height: "40px", background: "linear-gradient(to bottom, var(--accent), transparent)", animation: "fadeDown 2s ease infinite" }} />
      </div>
    </section>
  );
}

