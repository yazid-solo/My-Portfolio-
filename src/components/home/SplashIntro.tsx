"use client";

import { useEffect, useRef, useState } from "react";
import { PROFILE, PROJECTS } from "@/data/profile";
import { usePortfolio } from "@/context/PortfolioContext";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { useCountUpGroup } from "@/hooks/useCountUpGroup";
import { subscribeScrollFrame } from "@/lib/scrollBus";
import { subscribeLayoutResize } from "@/lib/resizeBus";

export default function SplashIntro() {
  const { d, t } = usePortfolio();
  const smoothScrollTo = useSmoothScroll();
  const sectionRef = useRef<HTMLElement>(null);
  const mediaParallaxRef = useRef<HTMLDivElement>(null);
  const curtainRidgeRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const statNumRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [entered, setEntered] = useState(false);

  const targetStats = [
    { label: t({ id: "Semester Aktif", en: "Active Semester" }), value: PROFILE.semester || 5 },
    { label: t({ id: "Proyek Portofolio", en: "Portfolio Projects" }), value: PROJECTS.length },
    { label: t({ id: "Pelatihan", en: "Training" }), value: PROFILE.training.length },
    { label: t({ id: "Sertifikat", en: "Certificates" }), value: PROFILE.certificates.length },
  ];

  // Shared zero-re-render viewport stat count-up (0 React re-renders during RAF)
  useCountUpGroup({
    containerRef: statsRef,
    itemRefs: statNumRefs,
    targets: [
      PROFILE.semester || 5,
      PROJECTS.length,
      PROFILE.training.length,
      PROFILE.certificates.length,
    ],
    duration: 900,
    threshold: 0.05,
  });

  // Trigger opening editorial stagger entrance cleanly on first settled paint
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setEntered(true);
      return;
    }
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setEntered(true);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, []);

  // Zero-re-render 4-Layer Theatrical Depth-Sandwich Scrub into #hero (0-frame lag via scrollBus)
  // Layer 1 (Bay Artwork) slowest -> Layer 2 (Water Canvas) mid -> Layer 3 (Title & Stats) sinks behind -> Layer 4 (Nocturnal Ridge Curtain) rises cleanly
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let lastProgress = -1;
    let cachedH = sectionEl.offsetHeight || window.innerHeight || 1;
    let cachedNarrow = window.innerWidth <= 640;
    const smoothstep = (t: number) => {
      const c = Math.min(1, Math.max(0, t));
      return c * c * (3 - 2 * c);
    };

    const updateScrollCurtain = (y = window.scrollY) => {
      const h = cachedH;
      const raw = Math.min(1, Math.max(0, y / (h * 0.74)));
      if (Math.abs(raw - lastProgress) < 0.0005) return;
      lastProgress = raw;

      const eased = smoothstep(raw);
      const amp = cachedNarrow ? 0.56 : 1;
      // Keep backdrop alive while #hero rises smoothly into view, then fade out cleanly before full lock
      const dissolve = smoothstep((raw - 0.18) / 0.82);
      const sectionOpacity = Math.max(0, 1 - dissolve);

      if (sectionOpacity >= 0.996) {
        sectionEl.style.opacity = "";
        sectionEl.style.pointerEvents = "";
      } else {
        sectionEl.style.opacity = sectionOpacity.toFixed(3);
        sectionEl.style.pointerEvents = sectionOpacity < 0.08 ? "none" : "";
      }

      // Layer 1 (70% depth ratio): Far coastal bay artwork holds back + cinematic dolly scale
      if (mediaParallaxRef.current) {
        if (eased <= 0.002) {
          mediaParallaxRef.current.style.transform = "";
        } else {
          const farY = eased * 64 * amp;
          const scale = 1 + eased * 0.085 * amp;
          mediaParallaxRef.current.style.transform = `translate3d(0, ${farY.toFixed(2)}px, 0) scale3d(${scale.toFixed(4)}, ${scale.toFixed(4)}, 1)`;
        }
      }

      // Layer 2 (55% depth ratio): Shimmering moonlight water glints & petals separate in mid-plane
      if (canvasRef.current) {
        if (eased <= 0.002) {
          canvasRef.current.style.transform = "";
        } else {
          const midY = eased * 38 * amp;
          canvasRef.current.style.transform = `translate3d(0, ${midY.toFixed(2)}px, 0)`;
        }
      }

      // Layer 3 (40% depth ratio): Editorial title + glowing stats sink gracefully behind rising ridge
      if (contentRef.current) {
        if (eased <= 0.002) {
          contentRef.current.style.transform = "";
          contentRef.current.style.opacity = "";
        } else {
          const sinkY = eased * 30 * amp;
          const scale = 1 - eased * 0.028 * amp;
          const contentOpacity = Math.max(0, 1 - smoothstep(raw * 1.65));
          contentRef.current.style.transform = `translate3d(0, ${sinkY.toFixed(2)}px, 0) scale3d(${scale.toFixed(4)}, ${scale.toFixed(4)}, 1)`;
          contentRef.current.style.opacity = contentOpacity.toFixed(3);
        }
      }

      // Layer 4 (10% depth ratio): Sculpted nocturnal silhouette ridge rises like a dark theater curtain
      if (curtainRidgeRef.current) {
        if (eased <= 0.002) {
          curtainRidgeRef.current.style.transform = "";
        } else {
          const riseY = -eased * 88 * amp;
          const stretchY = 1 + eased * 0.42 * amp;
          curtainRidgeRef.current.style.transform = `translate3d(0, ${riseY.toFixed(2)}px, 0) scale3d(1, ${stretchY.toFixed(4)}, 1)`;
        }
      }

      if (cueRef.current) {
        const cueOpacity = Math.max(0, 1 - raw * 3.2);
        cueRef.current.style.opacity = cueOpacity.toFixed(3);
        cueRef.current.style.transform = `translate3d(0, ${(-eased * 18).toFixed(2)}px, 0)`;
      }
    };

    const onResize = () => {
      cachedH = sectionEl.offsetHeight || window.innerHeight || 1;
      cachedNarrow = window.innerWidth <= 640;
      lastProgress = -1;
      updateScrollCurtain(window.scrollY);
    };

    updateScrollCurtain(window.scrollY);
    const unsubScroll = subscribeScrollFrame(({ scrollY }) => {
      updateScrollCurtain(scrollY);
    });
    const unsubResize = subscribeLayoutResize(onResize);
    return () => {
      unsubScroll();
      unsubResize();
      sectionEl.style.opacity = "";
      sectionEl.style.pointerEvents = "";
      if (mediaParallaxRef.current) mediaParallaxRef.current.style.transform = "";
      if (canvasRef.current) canvasRef.current.style.transform = "";
      if (contentRef.current) {
        contentRef.current.style.transform = "";
        contentRef.current.style.opacity = "";
      }
      if (curtainRidgeRef.current) curtainRidgeRef.current.style.transform = "";
    };
  }, []);

  // Continuous 60-120fps shimmering moonlit water glints, starry sky, village reflections & breeze petals
  // Follows AGENTS.md anti-freeze rules: never pauses during scroll, reads latest IntersectionObserver entry + rect check
  useEffect(() => {
    const canvas = canvasRef.current;
    const sectionEl = sectionRef.current;
    if (!canvas || !sectionEl) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cssW = sectionEl.clientWidth || window.innerWidth;
    let cssH = sectionEl.clientHeight || window.innerHeight;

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
    let isPortrait = cssH > cssW;

    // 1. Horizontal shimmering moonlight water ripples (normalized offsets around the dynamic moonlight reflection center)
    const rippleCount = isNarrow ? 24 : 44;
    const ripples = Array.from({ length: rippleCount }, (_, idx) => {
      const depth = idx / Math.max(1, rippleCount - 1); // 0 = near horizon, 1 = close foreground water
      const spread = (0.04 + depth * 0.13) * (idx % 3 === 0 ? 1.25 : 0.82);
      return {
        xOffset: (Math.random() - 0.5) * spread * 2,
        depth,
        yJitter: (Math.random() - 0.5) * 0.014,
        width: (8 + depth * 36) * (0.65 + Math.random() * 0.65),
        height: 1.0 + depth * 1.6,
        phase: Math.random() * Math.PI * 2,
        speed: 0.036 + Math.random() * 0.038,
        driftAmp: 3.5 + depth * 9,
        baseAlpha: 0.24 + (1 - Math.abs(depth - 0.55)) * 0.42,
        tone: idx % 5 === 0 ? "accent" : idx % 2 === 0 ? "white" : "cyan",
      };
    });

    // 2. Diamond-bright 4-point specular water sparkles flashing across the moonlit bay waves
    const glintCount = isNarrow ? 12 : 24;
    const waterGlints = Array.from({ length: glintCount }, (_, idx) => {
      const depth = Math.random();
      const spread = 0.04 + depth * 0.14;
      return {
        xOffset: (Math.random() - 0.5) * spread * 2,
        depth,
        size: (isNarrow ? 2.1 : 2.9) + depth * 3.1,
        phase: Math.random() * Math.PI * 2,
        speed: 0.045 + Math.random() * 0.055,
        tinted: idx % 4 === 0,
      };
    });

    // 3. Distant warm coastal village lantern reflections shimmering on calm cove water
    const lanternCount = isNarrow ? 4 : 7;
    const lanterns = Array.from({ length: lanternCount }, (_, idx) => ({
      idx,
      jitterX: (Math.random() - 0.5) * 0.01,
      jitterY: (idx % 3) * 0.022 + Math.random() * 0.018,
      width: 4.5 + Math.random() * 8,
      phase: Math.random() * Math.PI * 2,
      speed: 0.03 + Math.random() * 0.025,
    }));

    // 4. Twinkling night sky stars in the open sapphire sky
    const starCount = isNarrow ? 16 : 28;
    const stars = Array.from({ length: starCount }, (_, idx) => ({
      xSeed: Math.random(),
      ySeed: Math.random(),
      r: Math.random() * 1.2 + 0.45,
      baseAlpha: Math.random() * 0.45 + 0.25,
      phase: Math.random() * Math.PI * 2,
      speed: 0.022 + Math.random() * 0.02,
      sparkle: idx % 5 === 0,
    }));

    // 5. Gentle moonlit petals drifting softly from the stone archway vines toward the bay
    const petalCount = isNarrow ? 7 : 14;
    const petals = Array.from({ length: petalCount }, (_, idx) => {
      const depth = 0.6 + Math.random() * 0.75;
      return {
        x: Math.random() * cssW * 0.55,
        y: Math.random() * cssH * 0.85,
        size: (isNarrow ? 3.8 : 5.2) * depth + Math.random() * 2,
        vx: (0.45 + Math.random() * 0.55) * depth,
        vy: (0.14 + Math.random() * 0.26) * depth,
        swayAmp: (0.22 + Math.random() * 0.3) * depth,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.024 + Math.random() * 0.018,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.026,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.026 + Math.random() * 0.02,
        alpha: 0.32 + Math.random() * 0.38 * depth,
        accented: idx % 4 === 0,
      };
    });

    const resize = () => {
      const prevW = cssW;
      const prevH = cssH;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const nextCssW = sectionEl.clientWidth || canvas.clientWidth || window.innerWidth;
      const nextCssH = sectionEl.clientHeight || canvas.clientHeight || window.innerHeight;
      const nextPxW = Math.max(1, Math.floor(nextCssW * dpr));
      const nextPxH = Math.max(1, Math.floor(nextCssH * dpr));
      if (canvas.width === nextPxW && canvas.height === nextPxH) {
        cssW = nextCssW;
        cssH = nextCssH;
        isPortrait = cssH > cssW;
        return;
      }
      cssW = nextCssW;
      cssH = nextCssH;
      isPortrait = cssH > cssW;
      canvas.width = nextPxW;
      canvas.height = nextPxH;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (prevW > 0 && prevH > 0 && (Math.abs(cssW - prevW) > 4 || Math.abs(cssH - prevH) > 4)) {
        const sx = cssW / prevW;
        const sy = cssH / prevH;
        for (const p of petals) {
          p.x *= sx;
          p.y *= sy;
        }
      }
    };

    const renderFrame = (dtScale: number) => {
      ctx.clearRect(0, 0, cssW, cssH);

      // Dynamically align water shimmer & sky stars with Portrait (mobile/tablet) vs Landscape (desktop) artwork
      const waterCenterX = isPortrait ? 0.74 : 0.705;
      const waterTopY = isPortrait ? 0.605 : 0.575;
      const waterSpanY = isPortrait ? 0.28 : 0.39;
      const lanternBaseX = isPortrait ? 0.44 : 0.41;
      const lanternStepX = isPortrait ? 0.032 : 0.024;
      const lanternBaseY = isPortrait ? 0.625 : 0.66;
      const starMinX = isPortrait ? 0.06 : 0.28;
      const starSpanX = isPortrait ? 0.88 : 0.7;
      const starSpanY = isPortrait ? 0.38 : 0.44;

      // 1. Twinkling night sky stars
      for (const s of stars) {
        if (dtScale > 0) s.phase += s.speed * dtScale;
        const twinkle = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(s.phase));
        const alpha = s.baseAlpha * twinkle;
        const sx = (starMinX + s.xSeed * starSpanX) * cssW;
        const sy = (0.04 + s.ySeed * starSpanY) * cssH;
        ctx.fillStyle = "#eef6ff";
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.sparkle && twinkle > 0.68) {
          const arm = s.r * (2.5 + twinkle * 1.8);
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 0.65;
          ctx.globalAlpha = alpha * 0.65;
          ctx.beginPath();
          ctx.moveTo(sx - arm, sy);
          ctx.lineTo(sx + arm, sy);
          ctx.moveTo(sx, sy - arm);
          ctx.lineTo(sx, sy + arm);
          ctx.stroke();
        }
      }

      // 2. Living horizontal shimmering moonlight water ripples
      for (const r of ripples) {
        if (dtScale > 0) r.phase += r.speed * dtScale;
        const wave = Math.sin(r.phase);
        const glow = 0.25 + 0.75 * (0.5 + 0.5 * wave);
        const rx = (waterCenterX + r.xOffset * (isPortrait ? 0.72 : 1)) * cssW + Math.cos(r.phase * 0.75) * r.driftAmp;
        const ry = (waterTopY + r.depth * waterSpanY + r.yJitter) * cssH;
        const halfW = r.width * (isPortrait ? 0.78 : 1) * (0.72 + 0.35 * glow) * 0.5;

        ctx.fillStyle =
          r.tone === "accent"
            ? accent
            : r.tone === "white"
              ? "#f0f9ff"
              : "#7dd3fc";
        ctx.globalAlpha = r.baseAlpha * glow;
        ctx.beginPath();
        ctx.ellipse(rx, ry, halfW, r.height * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Sparkling diamond-bright specular flashes across the water surface
      for (const g of waterGlints) {
        if (dtScale > 0) g.phase += g.speed * dtScale;
        const raw = 0.5 + 0.5 * Math.sin(g.phase);
        if (raw < 0.4) continue;
        const sparkle = Math.pow((raw - 0.4) / 0.6, 1.6);
        const gx = (waterCenterX + g.xOffset * (isPortrait ? 0.72 : 1)) * cssW + Math.sin(g.phase * 0.5) * 4;
        const gy = (waterTopY + 0.015 + g.depth * (waterSpanY - 0.03)) * cssH;
        const armH = g.size * (1.7 + sparkle * 1.9);
        const armV = g.size * (0.8 + sparkle * 1.05);

        ctx.fillStyle = g.tinted ? accent : "#e0f2fe";
        ctx.globalAlpha = sparkle * 0.26;
        ctx.beginPath();
        ctx.arc(gx, gy, g.size * 1.65, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = g.tinted ? "#bae6fd" : "#ffffff";
        ctx.lineWidth = 0.85;
        ctx.globalAlpha = sparkle * 0.9;
        ctx.beginPath();
        ctx.moveTo(gx - armH, gy);
        ctx.lineTo(gx + armH, gy);
        ctx.moveTo(gx, gy - armV);
        ctx.lineTo(gx, gy + armV);
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.globalAlpha = sparkle;
        ctx.beginPath();
        ctx.arc(gx, gy, Math.max(0.85, g.size * 0.34), 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Warm village lantern reflections dancing gently on the sheltered bay water
      for (const l of lanterns) {
        if (dtScale > 0) l.phase += l.speed * dtScale;
        const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(l.phase));
        const lx = (lanternBaseX + l.idx * lanternStepX + l.jitterX) * cssW + Math.sin(l.phase * 0.9) * 2.5;
        const ly = (lanternBaseY + l.jitterY) * cssH;
        ctx.fillStyle = "#fde68a";
        ctx.globalAlpha = pulse * 0.42;
        ctx.beginPath();
        ctx.ellipse(lx, ly, l.width * (0.7 + pulse * 0.35), 1.3, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Delicate moonlit petals drifting gently from the left archway toward the bay
      for (const p of petals) {
        if (dtScale > 0) {
          p.swayPhase += p.swaySpeed * dtScale;
          p.flipPhase += p.flipSpeed * dtScale;
          p.rot += p.rotSpeed * dtScale;
          p.x += p.vx * dtScale;
          p.y += (p.vy + Math.sin(p.swayPhase) * p.swayAmp) * dtScale;

          if (p.x > cssW + 20) {
            p.x = -16 + Math.random() * cssW * 0.22;
            p.y = Math.random() * cssH * 0.72;
          }
          if (p.y > cssH + 20) {
            p.y = -14;
            p.x = Math.random() * cssW * 0.4;
          }
        }

        const scaleY = 0.36 + 0.64 * Math.abs(Math.cos(p.flipPhase));
        const r = p.size;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, scaleY);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.accented ? accent : "#e0f2fe";
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.65);
        ctx.quadraticCurveTo(r * 0.9, -r * 0.25, r * 0.6, r * 0.55);
        ctx.quadraticCurveTo(0, r * 0.85, -r * 0.6, r * 0.45);
        ctx.quadraticCurveTo(-r * 0.9, -r * 0.25, 0, -r * 0.65);
        ctx.fill();
        ctx.restore();
      }

      ctx.globalAlpha = 1;
    };

    let inViewport = true;
    let tabVisible = !document.hidden;
    let lastTime = 0;
    let rafId: number | null = null;
    let cachedSectionH = sectionEl.offsetHeight || window.innerHeight || 1;

    const refreshSplashBounds = () => {
      cachedSectionH = sectionEl.offsetHeight || window.innerHeight || 1;
    };

    const isSplashOnScreen = (y = window.scrollY) => {
      // Splash curtain dissolves cleanly to opacity 0 at 0.44 * H; stop canvas right after 0.50 * H (0 overlap waste)
      return y <= cachedSectionH * 0.5;
    };

    const syncPausedClass = () => {
      sectionEl.classList.toggle("splash-paused", !inViewport || !tabVisible);
    };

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
      syncPausedClass();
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
      if (tabVisible) inViewport = isSplashOnScreen();
      syncLoop();
    };

    const onScrollSync = (y: number) => {
      if (prefersReduced || !tabVisible) return;
      const nextVisible = isSplashOnScreen(y);
      if (nextVisible !== inViewport) {
        inViewport = nextVisible;
        syncLoop();
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        if (!latest) return;
        inViewport = latest.isIntersecting && isSplashOnScreen();
        syncLoop();
      },
      { rootMargin: "320px 0px", threshold: 0 }
    );
    io.observe(sectionEl);

    let resizeDebounceTimer = 0;
    const ro = new ResizeObserver(() => {
      refreshSplashBounds();
      const nextW = sectionEl.clientWidth || window.innerWidth;
      const nextH = sectionEl.clientHeight || window.innerHeight;
      const widthChanged = Math.abs(nextW - cssW) > 4;
      const minorMobileHeightJitter = !widthChanged && Math.abs(nextH - cssH) < 96;
      if (minorMobileHeightJitter) {
        window.clearTimeout(resizeDebounceTimer);
        resizeDebounceTimer = window.setTimeout(() => {
          resize();
          if (prefersReduced || rafId === null) renderFrame(0);
        }, 90);
        return;
      }
      window.clearTimeout(resizeDebounceTimer);
      resize();
      if (prefersReduced || rafId === null) renderFrame(0);
    });
    ro.observe(sectionEl);

    const unsubCanvasScroll = subscribeScrollFrame(({ scrollY }) => onScrollSync(scrollY));
    document.addEventListener("visibilitychange", onVisibilityChange);

    const bootRaf = requestAnimationFrame(() => {
      accent = readAccent();
      refreshSplashBounds();
      resize();
      renderFrame(0);
      inViewport = isSplashOnScreen();
      syncLoop();
    });

    return () => {
      cancelAnimationFrame(bootRaf);
      window.clearTimeout(resizeDebounceTimer);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      unsubCanvasScroll();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleEnterHero = () => {
    smoothScrollTo("hero", { offset: 0, duration: 1.2 });
  };

  return (
    <section
      id="splash-intro"
      ref={sectionRef}
      aria-label={t({ id: "Layar pembuka portofolio Muchamad Yazid Ardani", en: "Muchamad Yazid Ardani portfolio opening splash screen" })}
      className={`splash-intro-section ${entered ? "splash-entered" : ""}`}
    >
      {/* Moonlit Coastal Archway & Shimmering Bay Artwork (Art-Directed Portrait & Landscape WebP — Zero Cropping!) */}
      <div className="splash-backdrop" aria-hidden="true">
        <div ref={mediaParallaxRef} className="splash-backdrop-parallax">
          <div className="splash-backdrop-drift">
            <picture className="splash-backdrop-picture">
              <source
                media="(orientation: portrait)"
                srcSet="/assets/splash-moonlit-bay-mobile.webp"
                type="image/webp"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/splash-moonlit-bay.webp"
                alt=""
                fetchPriority="high"
                decoding="async"
                className="splash-backdrop-img"
              />
            </picture>
          </div>
        </div>
        <div className="splash-moonbeam-veil" />
        <div className="splash-water-glow" />
        <div className="splash-backdrop-scrim" />
      </div>

      {/* Real-Time Shimmering Moonlight Water, Sparkles, Stars & Archway Petals */}
      <canvas
        id="splash-canvas"
        ref={canvasRef}
        aria-hidden="true"
        className="splash-canvas"
      />

      {/* Editorial Typography & Rolling Pill Navigation (In-Flow Flex Column so Scroll Cue NEVER overlaps Pills on any screen!) */}
      <div className="container splash-stage">
        <div ref={contentRef} className="splash-content-block">
          <div className="splash-reveal" style={{ transitionDelay: "80ms" }}>
            <div className="splash-kicker-row">
              <span className="splash-kicker-rule" aria-hidden="true" />
              <span className="splash-kicker-text">
                {d("splash_kicker", "PORTOFOLIO · YOGYAKARTA")}
              </span>
            </div>
          </div>

          <h2 className="splash-headline">
            <span className="splash-reveal splash-headline-line1" style={{ transitionDelay: "200ms" }}>
              Muchamad Yazid Ardani
            </span>
            <span className="splash-reveal splash-headline-line2" style={{ transitionDelay: "330ms" }}>
              {d("splash_role_line", "Web Developer & UI/UX")}
            </span>
          </h2>

          <p className="splash-reveal splash-subtitle" style={{ transitionDelay: "460ms" }}>
            {d(
              "splash_desc",
              "Mahasiswa Teknik Informatika UNU Yogyakarta yang membangun aplikasi web modern, API & database terstruktur, serta antarmuka yang bersih dan responsif."
            )}
          </p>

          <div className="splash-reveal splash-stats-wrap" style={{ transitionDelay: "580ms" }}>
            <div id="hero-stats" ref={statsRef}>
              {targetStats.map((s, i) => (
                <div key={i} className="stat-item-premium">
                  {i > 0 && <div className="stat-item-divider" />}
                  <div
                    ref={(el) => {
                      statNumRefs.current[i] = el;
                    }}
                    className="stat-num-val"
                    style={{
                      fontSize: "1.8rem",
                      fontWeight: 800,
                      fontFamily: "var(--font-display)",
                      color: "var(--text)",
                      textShadow: "0 2px 12px rgba(4, 8, 20, 0.85), 0 0 15px rgba(255,255,255,0.28)",
                      lineHeight: 1,
                      marginBottom: "0.3rem",
                    }}
                  >
                    {s.value}
                  </div>
                  <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-mono)", color: "#cbd5e1", textShadow: "0 1px 6px rgba(4, 8, 20, 0.9)", textTransform: "uppercase", letterSpacing: "0.06em", textAlign: "center" }}>
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Scroll-to-Hero Cue (Flex-aligned below content — mathematically impossible to overlap pills!) */}
        <button
          type="button"
          onClick={handleEnterHero}
          aria-label={d("splash_enter_cta", "Masuk ke Beranda")}
          className="splash-scroll-cue-btn"
        >
          <span ref={cueRef} className="splash-scroll-cue">
            <span className="splash-scroll-cue-text">{d("splash_scroll_hint", "Scroll ke bawah")}</span>
            <span className="splash-scroll-cue-line" aria-hidden="true" />
          </span>
        </button>
      </div>
      {/* Layer 4: Rising Nocturnal Horizon Silhouette Curtain (swallows Splash smoothly into Hero) */}
      <div ref={curtainRidgeRef} className="splash-depth-curtain" aria-hidden="true">
        <svg
          className="splash-depth-ridge"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          focusable="false"
        >
          <path
            d="M0 120 L0 84 Q 210 38 490 66 T 1040 52 Q 1260 36 1440 68 L1440 120 Z"
            fill="var(--bg)"
          />
          <path
            d="M0 84 Q 210 38 490 66 T 1040 52 Q 1260 36 1440 68"
            fill="none"
            stroke="rgba(var(--accent-rgb), 0.32)"
            strokeWidth="1.25"
          />
        </svg>
        <div className="splash-depth-fade" />
      </div>
    </section>
  );
}
