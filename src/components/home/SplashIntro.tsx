"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePortfolio } from "@/context/PortfolioContext";
import { useLenisInstance } from "@/components/SmoothScrollProvider";

interface SplashPillProps {
  href?: string;
  onClick?: () => void;
  primary?: boolean;
  children: React.ReactNode;
}

/** Rolling-label editorial outline pill inspired by the splash reference (pure GPU transform + left-to-right fill sweep) */
function SplashPill({ href, onClick, primary = false, children }: SplashPillProps) {
  const cls = `splash-pill ${primary ? "splash-pill-primary" : ""}`;
  const inner = (
    <>
      <span className="splash-pill-fill" aria-hidden="true" />
      <span className="splash-pill-label-mask">
        <span className="splash-pill-label-front">{children}</span>
        <span className="splash-pill-label-back" aria-hidden="true">
          {children}
        </span>
      </span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}

export default function SplashIntro() {
  const { d, t } = usePortfolio();
  const lenisRef = useLenisInstance();
  const sectionRef = useRef<HTMLElement>(null);
  const mediaParallaxRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [entered, setEntered] = useState(false);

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

  // Zero-re-render scroll-driven "keluar masuk" curtain parallax & dissolve into #hero
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    let lastProgress = -1;
    const smoothstep = (t: number) => {
      const c = Math.min(1, Math.max(0, t));
      return c * c * (3 - 2 * c);
    };

    // Single atomic RAF curtain for sticky #splash-intro (zero dual-RAF conflict with ClientEffects!)
    const updateScrollCurtain = () => {
      rafId = 0;
      const h = sectionEl.offsetHeight || window.innerHeight || 1;
      const y = window.scrollY;
      const raw = Math.min(1, Math.max(0, y / (h * 0.56)));
      if (Math.abs(raw - lastProgress) < 0.0005) return;
      lastProgress = raw;

      const eased = smoothstep(raw);
      const sectionOpacity = Math.max(0, 1 - eased);

      if (sectionOpacity >= 0.996) {
        sectionEl.style.opacity = "";
        sectionEl.style.pointerEvents = "";
      } else {
        sectionEl.style.opacity = sectionOpacity.toFixed(3);
        sectionEl.style.pointerEvents = sectionOpacity < 0.08 ? "none" : "";
      }

      if (contentRef.current) {
        if (eased <= 0.002) {
          contentRef.current.style.transform = "";
        } else {
          const lift = eased * 44;
          const scale = 1 - eased * 0.024;
          contentRef.current.style.transform = `translate3d(0, ${-lift.toFixed(2)}px, 0) scale3d(${scale.toFixed(4)}, ${scale.toFixed(4)}, 1)`;
        }
      }

      if (mediaParallaxRef.current) {
        if (eased <= 0.002) {
          mediaParallaxRef.current.style.transform = "";
        } else {
          const scale = 1 + eased * 0.065;
          mediaParallaxRef.current.style.transform = `scale3d(${scale.toFixed(4)}, ${scale.toFixed(4)}, 1)`;
        }
      }

      if (cueRef.current) {
        const cueOpacity = Math.max(0, 1 - raw * 2.4);
        cueRef.current.style.opacity = cueOpacity.toFixed(3);
        cueRef.current.style.transform = `translate3d(0, ${(-eased * 16).toFixed(2)}px, 0)`;
      }
    };

    const scheduleUpdate = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(updateScrollCurtain);
    };

    updateScrollCurtain();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      sectionEl.style.opacity = "";
      sectionEl.style.pointerEvents = "";
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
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

    // 1. Horizontal shimmering moonlight water ripples along the glowing bay reflection path (y: 57%..98%)
    const rippleCount = isNarrow ? 26 : 46;
    const ripples = Array.from({ length: rippleCount }, (_, idx) => {
      const depth = idx / Math.max(1, rippleCount - 1); // 0 = near horizon, 1 = close foreground water
      const centerRatio = isNarrow ? 0.62 : 0.705;
      const spread = (0.04 + depth * 0.14) * (idx % 3 === 0 ? 1.35 : 0.85);
      return {
        xRatio: centerRatio + (Math.random() - 0.5) * spread * 2,
        yRatio: 0.575 + depth * 0.39 + (Math.random() - 0.5) * 0.015,
        width: (10 + depth * 46) * (0.65 + Math.random() * 0.7),
        height: 1.1 + depth * 1.9,
        phase: Math.random() * Math.PI * 2,
        speed: 0.036 + Math.random() * 0.038,
        driftAmp: 4 + depth * 11,
        baseAlpha: 0.24 + (1 - Math.abs(depth - 0.55)) * 0.45,
        tone: idx % 5 === 0 ? "accent" : idx % 2 === 0 ? "white" : "cyan",
      };
    });

    // 2. Diamond-bright 4-point specular water sparkles flashing across the moonlit bay waves
    const glintCount = isNarrow ? 14 : 26;
    const waterGlints = Array.from({ length: glintCount }, (_, idx) => {
      const depth = Math.random();
      const centerRatio = isNarrow ? 0.62 : 0.705;
      const spread = 0.045 + depth * 0.16;
      return {
        xRatio: centerRatio + (Math.random() - 0.5) * spread * 2,
        yRatio: 0.59 + depth * 0.36,
        size: (isNarrow ? 2.4 : 3.1) + depth * 3.6,
        phase: Math.random() * Math.PI * 2,
        speed: 0.045 + Math.random() * 0.055,
        tinted: idx % 4 === 0,
      };
    });

    // 3. Distant warm coastal village lantern reflections shimmering vertically on calm cove water
    const lanternCount = isNarrow ? 4 : 7;
    const lanterns = Array.from({ length: lanternCount }, (_, idx) => ({
      xRatio: (isNarrow ? 0.32 : 0.41) + idx * (isNarrow ? 0.045 : 0.024) + (Math.random() - 0.5) * 0.01,
      yRatio: 0.66 + (idx % 3) * 0.028 + Math.random() * 0.025,
      width: 5 + Math.random() * 9,
      phase: Math.random() * Math.PI * 2,
      speed: 0.03 + Math.random() * 0.025,
    }));

    // 4. Twinkling night sky stars in the open sapphire sky
    const starCount = isNarrow ? 16 : 28;
    const stars = Array.from({ length: starCount }, (_, idx) => ({
      xRatio: 0.28 + Math.random() * 0.7,
      yRatio: 0.04 + Math.random() * 0.44,
      r: Math.random() * 1.25 + 0.45,
      baseAlpha: Math.random() * 0.45 + 0.25,
      phase: Math.random() * Math.PI * 2,
      speed: 0.022 + Math.random() * 0.02,
      sparkle: idx % 5 === 0,
    }));

    // 5. Gentle moonlit petals drifting softly from the stone archway vines toward the bay
    const petalCount = isNarrow ? 8 : 14;
    const petals = Array.from({ length: petalCount }, (_, idx) => {
      const depth = 0.6 + Math.random() * 0.75;
      return {
        x: Math.random() * cssW * 0.55,
        y: Math.random() * cssH * 0.85,
        size: (isNarrow ? 4.2 : 5.4) * depth + Math.random() * 2.2,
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
      cssW = sectionEl.clientWidth || canvas.clientWidth || window.innerWidth;
      cssH = sectionEl.clientHeight || canvas.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.floor(cssW * dpr));
      canvas.height = Math.max(1, Math.floor(cssH * dpr));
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

      // 1. Twinkling night sky stars
      for (const s of stars) {
        if (dtScale > 0) s.phase += s.speed * dtScale;
        const twinkle = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(s.phase));
        const alpha = s.baseAlpha * twinkle;
        const sx = s.xRatio * cssW;
        const sy = s.yRatio * cssH;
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
        const rx = r.xRatio * cssW + Math.cos(r.phase * 0.75) * r.driftAmp;
        const ry = r.yRatio * cssH;
        const halfW = r.width * (0.72 + 0.35 * glow) * 0.5;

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
        if (raw < 0.38) continue;
        const sparkle = Math.pow((raw - 0.38) / 0.62, 1.6);
        const gx = g.xRatio * cssW + Math.sin(g.phase * 0.5) * 5;
        const gy = g.yRatio * cssH;
        const armH = g.size * (1.8 + sparkle * 2.1);
        const armV = g.size * (0.85 + sparkle * 1.15);

        ctx.fillStyle = g.tinted ? accent : "#e0f2fe";
        ctx.globalAlpha = sparkle * 0.28;
        ctx.beginPath();
        ctx.arc(gx, gy, g.size * 1.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = g.tinted ? "#bae6fd" : "#ffffff";
        ctx.lineWidth = 0.9;
        ctx.globalAlpha = sparkle * 0.92;
        ctx.beginPath();
        ctx.moveTo(gx - armH, gy);
        ctx.lineTo(gx + armH, gy);
        ctx.moveTo(gx, gy - armV);
        ctx.lineTo(gx, gy + armV);
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.globalAlpha = sparkle;
        ctx.beginPath();
        ctx.arc(gx, gy, Math.max(0.9, g.size * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Warm village lantern reflections dancing gently on the sheltered bay water
      for (const l of lanterns) {
        if (dtScale > 0) l.phase += l.speed * dtScale;
        const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(l.phase));
        const lx = l.xRatio * cssW + Math.sin(l.phase * 0.9) * 3;
        const ly = l.yRatio * cssH;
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

    const isSplashOnScreen = () => {
      const h = sectionEl.offsetHeight || window.innerHeight || 1;
      if (window.scrollY > h * 0.85) return false;
      const rect = sectionEl.getBoundingClientRect();
      return rect.bottom > -240 && rect.top < window.innerHeight + 240;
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

    const onScrollSync = () => {
      if (prefersReduced || !tabVisible) return;
      const nextVisible = isSplashOnScreen();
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

    const ro = new ResizeObserver(() => {
      resize();
      if (prefersReduced || rafId === null) renderFrame(0);
    });
    ro.observe(sectionEl);

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", onScrollSync, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    const bootRaf = requestAnimationFrame(() => {
      accent = readAccent();
      resize();
      renderFrame(0);
      inViewport = isSplashOnScreen();
      syncLoop();
    });

    return () => {
      cancelAnimationFrame(bootRaf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScrollSync);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleEnterHero = () => {
    const heroEl = document.getElementById("hero");
    if (!heroEl) return;
    const lenis = lenisRef?.current;
    if (lenis) {
      lenis.scrollTo(heroEl, { duration: 1.25 });
    } else {
      heroEl.scrollIntoView({ block: "start" });
    }
  };

  return (
    <section
      id="splash-intro"
      ref={sectionRef}
      aria-label={t({ id: "Layar pembuka portofolio Muchamad Yazid Ardani", en: "Muchamad Yazid Ardani portfolio opening splash screen" })}
      className={`splash-intro-section ${entered ? "splash-entered" : ""}`}
    >
      {/* Moonlit Coastal Archway & Shimmering Bay Artwork (Pure GPU drift + scroll parallax) */}
      <div className="splash-backdrop" aria-hidden="true">
        <div ref={mediaParallaxRef} className="splash-backdrop-parallax">
          <div className="splash-backdrop-drift">
            <Image
              src="/assets/splash-moonlit-bay.webp"
              alt=""
              fill
              preload
              fetchPriority="high"
              sizes="100vw"
              quality={75}
              className="splash-backdrop-img"
            />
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

      {/* Editorial Typography & Rolling Pill Navigation (Upper-Right Starry Sky on Desktop, Clean Stack on Mobile) */}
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

          <div className="splash-reveal splash-pill-group" style={{ transitionDelay: "580ms" }}>
            <SplashPill primary onClick={handleEnterHero}>
              <span className="splash-pill-inline">
                <span>{d("splash_enter_cta", "Masuk ke Beranda")}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                  <path d="M12 5v14M5 12l7 7 7-7" />
                </svg>
              </span>
            </SplashPill>
            <SplashPill href="/projects">{d("nav_projects", "Proyek")}</SplashPill>
            <SplashPill href="/about">{d("nav_about", "Tentang")}</SplashPill>
            <SplashPill href="/resume">{d("nav_resume", "Resume")}</SplashPill>
            <SplashPill href="/contact">{d("nav_contact", "Kontak")}</SplashPill>
          </div>
        </div>
      </div>

      {/* Bottom Scroll-to-Hero Cue */}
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
    </section>
  );
}
