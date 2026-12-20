"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { PROJECTS } from "@/data/profile";
import { usePortfolio } from "@/context/PortfolioContext";

const GLOW_COLORS = [
  "rgba(0,212,255,0.6)",
  "rgba(139,92,246,0.6)",
  "rgba(244,63,94,0.6)",
  "rgba(20,184,166,0.6)",
  "rgba(245,158,11,0.6)",
  "rgba(16,185,129,0.6)",
];
const BORDER_COLORS = [
  "rgba(0,212,255,0.3)",
  "rgba(139,92,246,0.3)",
  "rgba(244,63,94,0.3)",
  "rgba(20,184,166,0.3)",
  "rgba(245,158,11,0.3)",
  "rgba(16,185,129,0.3)",
];

export default function FeaturedProjectsCarousel() {
  const router = useRouter();
  const { d, t } = usePortfolio();
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const targetRotRef = useRef(0);
  const currentRotRef = useRef(0);
  const rotateByRef = useRef<(delta: number) => void>((delta) => {
    targetRotRef.current += delta;
  });
  const anglePerItem = 360 / PROJECTS.length;

  useEffect(() => {
    const el = containerRef.current;
    const scroller = scrollerRef.current;
    if (!el || !scroller) return;

    const numItems = PROJECTS.length;
    const stepAngle = 360 / numItems;
    const getRadius = () => {
      const cardWidthWithGap = window.innerWidth < 768 ? 340 : 400;
      return Math.max(380, Math.round(cardWidthWithGap / 2 / Math.tan(Math.PI / numItems)));
    };
    let radius = getRadius();

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = Array.from(scroller.querySelectorAll<HTMLElement>(".gallery-item-3d"));
    const itemAngles = items.map((_, idx) => idx * stepAngle);
    const itemCards = items.map((item) => item.querySelector<HTMLElement>(".proj-card-4d"));
    const itemInteractive = items.map(() => false);
    const itemVisible = items.map((_, idx) => {
      const a = idx * stepAngle;
      return Math.min(a, 360 - a) <= 95;
    });
    const itemLastOpacity = items.map(() => -1);

    let radiusApplied = false;
    const applyRadius = () => {
      radius = getRadius();
      radiusApplied = true;
      items.forEach((item, idx) => {
        const angle = itemAngles[idx];
        item.style.transform = `rotateY(${angle}deg) translateZ(${radius}px)`;
      });
    };

    let dragging = false;
    let dragMoved = false;
    let dragStartX = 0;
    let dragStartRot = 0;
    let paused = false;
    let isScrollingPage = false;
    let isVisible = false;
    let isTabVisible = !document.hidden;
    let resumeTimer = 0;
    let scrollResumeTimer = 0;
    let dragResetTimer = 0;
    let rafId: number | null = null;

    const updateCards = () => {
      scroller.style.transform = `translateZ(${-radius}px) rotateY(${currentRotRef.current}deg)`;
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const rel = (itemAngles[i] + currentRotRef.current + 3600000) % 360;
        const norm = Math.abs(rel > 180 ? 360 - rel : rel);
        // Hide rear-facing cards (> 95deg) so mirrored back text never bleeds through and GPU overdraw is halved
        const isFront = norm <= 95;
        if (itemVisible[i] !== isFront) {
          itemVisible[i] = isFront;
          item.style.visibility = isFront ? "visible" : "hidden";
        }
        const opacity = isFront ? Math.max(0.18, 1 - norm / 115) : 0;
        if (Math.abs(itemLastOpacity[i] - opacity) >= 0.015) {
          itemLastOpacity[i] = opacity;
          item.style.opacity = opacity.toFixed(2);
        }
        // Only expose comfortably front-facing cards (<= 65deg) to pointer & keyboard focus
        const canInteract = isFront && norm <= 65 && opacity >= 0.55;
        if (itemInteractive[i] !== canInteract) {
          itemInteractive[i] = canInteract;
          item.style.pointerEvents = canInteract ? "auto" : "none";
          item.setAttribute("aria-hidden", canInteract ? "false" : "true");
          const card = itemCards[i];
          if (card) card.tabIndex = canInteract ? 0 : -1;
        }
      }
    };

    const tick = () => {
      if (!isVisible || !isTabVisible || isScrollingPage) {
        rafId = null;
        return;
      }
      if (!paused && !dragging && !prefersReduced) {
        targetRotRef.current -= 0.18;
      }
      const diff = targetRotRef.current - currentRotRef.current;
      if (prefersReduced && !dragging && Math.abs(diff) < 0.02) {
        currentRotRef.current = targetRotRef.current;
        updateCards();
        rafId = null;
        return;
      }
      currentRotRef.current += diff * 0.1;
      updateCards();
      rafId = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (isVisible && isTabVisible && !isScrollingPage) {
        if (rafId === null) rafId = requestAnimationFrame(tick);
      } else if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onPageScroll = () => {
      if (!isScrollingPage) {
        isScrollingPage = true;
        syncLoop();
      }
      window.clearTimeout(scrollResumeTimer);
      scrollResumeTimer = window.setTimeout(() => {
        isScrollingPage = false;
        syncLoop();
      }, 140);
    };

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      syncLoop();
    };

    // Defer 3D cylinder geometry & RAF loop until carousel approaches viewport (0ms layout/GPU cost on Hero first load!)
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        if (isVisible && !radiusApplied) {
          applyRadius();
          updateCards();
        }
        syncLoop();
      },
      { rootMargin: "250px 0px", threshold: 0.01 }
    );
    io.observe(el);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("scroll", onPageScroll, { passive: true });

    rotateByRef.current = (delta: number) => {
      if (!radiusApplied) applyRadius();
      targetRotRef.current += delta;
      if (prefersReduced) {
        currentRotRef.current = targetRotRef.current;
        updateCards();
      } else {
        syncLoop();
      }
    };

    const pause = () => {
      paused = true;
      clearTimeout(resumeTimer);
    };
    const resume = () => {
      clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        paused = false;
      }, 1200);
    };

    const onMouseDown = (e: MouseEvent) => {
      dragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartRot = targetRotRef.current;
      el.style.cursor = "grabbing";
      pause();
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!dragging) return;
      const delta = e.clientX - dragStartX;
      if (Math.abs(delta) > 5) dragMoved = true;
      targetRotRef.current = dragStartRot + delta * 0.3;
      syncLoop();
    };
    const onMouseUp = () => {
      if (!dragging) return;
      dragging = false;
      el.style.cursor = "grab";
      resume();
      window.clearTimeout(dragResetTimer);
      dragResetTimer = window.setTimeout(() => {
        dragMoved = false;
      }, 50);
    };

    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartRot = 0;
    let isScrolling: boolean | null = null;

    const onTouchStart = (e: TouchEvent) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchStartRot = targetRotRef.current;
      isScrolling = null;
      pause();
    };
    const onTouchMove = (e: TouchEvent) => {
      if (isScrolling === null) {
        const dx = Math.abs(e.touches[0].clientX - touchStartX);
        const dy = Math.abs(e.touches[0].clientY - touchStartY);
        if (dx > dy) isScrolling = false;
        else if (dy > dx) isScrolling = true;
      }
      if (isScrolling === false) {
        const delta = e.touches[0].clientX - touchStartX;
        targetRotRef.current = touchStartRot + delta * 0.4;
        syncLoop();
      }
    };

    const onResize = () => {
      if (radiusApplied) applyRadius();
    };

    el.addEventListener("mousedown", onMouseDown);
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: true });
    el.addEventListener("touchend", resume);
    window.addEventListener("resize", onResize, { passive: true });

    (el as HTMLDivElement & { __wasDragged?: () => boolean }).__wasDragged = () => dragMoved;

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("scroll", onPageScroll);
      clearTimeout(resumeTimer);
      clearTimeout(scrollResumeTimer);
      clearTimeout(dragResetTimer);
      if (rafId !== null) cancelAnimationFrame(rafId);
      el.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", resume);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section
      className="section-pad below-fold-section"
      style={{
        position: "relative",
        overflow: "hidden",
        background: "linear-gradient(180deg,var(--bg) 0%,var(--bg2) 50%,var(--bg) 100%)",
        containIntrinsicSize: "auto 900px",
      }}
    >
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(var(--accent-rgb),0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(var(--accent-rgb),0.02) 1px,transparent 1px)", backgroundSize: "56px 56px", maskImage: "linear-gradient(to bottom,transparent,black 20%,black 80%,transparent)", WebkitMaskImage: "linear-gradient(to bottom,transparent,black 20%,black 80%,transparent)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: "-80px", right: "10%", width: "500px", height: "500px", background: "radial-gradient(circle,rgba(var(--accent-rgb),0.07),transparent 65%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: "-60px", left: "5%", width: "400px", height: "400px", background: "radial-gradient(circle,rgba(139,92,246,0.05),transparent 65%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "1px", background: "linear-gradient(90deg,transparent,rgba(var(--accent-rgb),0.5),transparent)" }} />

      <div className="container" style={{ position: "relative", zIndex: 2 }}>
        <div className="reveal" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1.5rem", marginBottom: "3rem" }}>
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "4px 14px", background: "rgba(var(--accent-rgb),0.07)", border: "1px solid rgba(var(--accent-rgb),0.18)", borderRadius: "99px", marginBottom: "0.9rem" }}>
              <svg width="10" height="10" viewBox="0 0 10 10" fill="var(--accent)">
                <circle cx="5" cy="5" r="5" />
              </svg>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--accent)", letterSpacing: "0.18em", textTransform: "uppercase", fontWeight: 600 }}>
                {d("idx_skill_post", "Portfolio")}
              </span>
            </div>
            <h2 style={{ fontSize: "clamp(1.9rem,4.5vw,3rem)", fontWeight: 900, letterSpacing: "-0.03em", lineHeight: 1.05, marginBottom: "0.6rem" }}>
              <span style={{ color: "var(--text)" }}>{d("idx_proj_title1", "Proyek ")}</span>
              <span style={{ background: "linear-gradient(120deg,var(--accent),#8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                {d("idx_proj_title2", "Pilihan")}
              </span>
            </h2>
            <p style={{ color: "#8da3c4", fontSize: "0.94rem", lineHeight: 1.65 }}>
              {d("idx_proj_desc", "Karya terpilih dari proyek individu, kolaborasi tim, dan kompetisi.")}
            </p>
          </div>
          <Link href="/projects" className="btn-ghost" style={{ display: "inline-flex", alignItems: "center", gap: "8px", whiteSpace: "nowrap" }}>
            <span>{d("idx_proj_btn", "Lihat Semua")}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        <div className="reveal" style={{ position: "relative" }}>
          <div className="featured-fade-mask left" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "80px", background: "linear-gradient(to right,var(--bg2),transparent)", zIndex: 5, pointerEvents: "none" }} />
          <div className="featured-fade-mask right" style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "80px", background: "linear-gradient(to left,var(--bg),transparent)", zIndex: 5, pointerEvents: "none" }} />

          <div className="gallery-nav-wrapper">
            <div
              id="featured-projects"
              ref={containerRef}
              className="auto-scroll-gallery featured-carousel-stage"
              role="region"
              aria-roledescription="carousel"
              aria-label={t({ id: "Karusel proyek pilihan", en: "Featured projects carousel" })}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  rotateByRef.current(anglePerItem);
                } else if (e.key === "ArrowRight") {
                  e.preventDefault();
                  rotateByRef.current(-anglePerItem);
                }
              }}
              style={{
                position: "relative",
                overflow: "hidden",
                width: "100%",
                height: "550px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                perspective: "2000px",
                cursor: "grab",
                userSelect: "none",
              }}
            >
              <div
                ref={scrollerRef}
                className="proj-scroller-3d"
                style={{
                  position: "relative",
                  width: "320px",
                  height: "420px",
                  transformStyle: "preserve-3d",
                }}
              >
                {PROJECTS.map((p, i) => {
                  const glow = GLOW_COLORS[i % GLOW_COLORS.length];
                  const border = BORDER_COLORS[i % BORDER_COLORS.length];
                  const num = String(i + 1).padStart(2, "0");
                  const isDone = (typeof p.status === "object" ? p.status.id : p.status) === "Selesai";

                  const initAngle = i * anglePerItem;
                  const initNorm = Math.min(initAngle, 360 - initAngle);
                  const initFront = initNorm <= 95;
                  const initOpacity = initFront ? Math.max(0.18, 1 - initNorm / 115) : 0;
                  const initInteractive = initFront && initNorm <= 65 && initOpacity >= 0.55;

                  return (
                    <div
                      key={p.id}
                      className="gallery-item-3d"
                      data-angle={initAngle}
                      aria-hidden={!initInteractive}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        transformOrigin: "center center",
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        visibility: initFront ? "visible" : "hidden",
                        opacity: initOpacity,
                        pointerEvents: initInteractive ? "auto" : "none",
                      }}
                    >
                      <div
                        className="proj-card-4d"
                        role="button"
                        tabIndex={initInteractive ? 0 : -1}
                        aria-label={t({ id: `Lihat proyek ${t(p.title)}`, en: `View project ${t(p.title)}` })}
                        onClick={() => {
                          const wasDragged = (containerRef.current as (HTMLDivElement & { __wasDragged?: () => boolean }) | null)?.__wasDragged?.();
                          if (!wasDragged) router.push("/projects");
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            router.push("/projects");
                          }
                        }}
                        style={{
                          width: "100%",
                          height: "100%",
                          cursor: "pointer",
                          position: "relative",
                          borderRadius: "20px",
                          overflow: "hidden",
                          background: "#0a101f",
                          border: "1px solid rgba(255,255,255,0.07)",
                          boxShadow: "0 12px 36px rgba(0,0,0,0.4)",
                          transition: "transform 0.4s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.4s ease, border-color 0.4s ease",
                        }}
                        onMouseEnter={(e) => {
                          if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
                          e.currentTarget.style.transform = "translateY(-10px) scale(1.02)";
                          e.currentTarget.style.boxShadow = `0 28px 60px rgba(0,0,0,0.6), 0 0 30px ${glow.replace("0.6", "0.2")}`;
                          e.currentTarget.style.borderColor = border;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = "";
                          e.currentTarget.style.boxShadow = "0 12px 36px rgba(0,0,0,0.4)";
                          e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)";
                        }}
                      >
                        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "2px", background: `linear-gradient(90deg,transparent,${glow},transparent)`, zIndex: 5 }} />
                        <div style={{ position: "relative", height: "200px", overflow: "hidden" }}>
                          <Image
                            src={p.image}
                            alt={t(p.title)}
                            fill
                            quality={70}
                            sizes="320px"
                            style={{ objectFit: "cover" }}
                          />
                          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom,transparent 30%,rgba(4,8,18,0.85) 75%,rgba(4,8,18,1) 100%)", zIndex: 1 }} />
                          <div style={{ position: "absolute", top: "12px", left: "14px", zIndex: 3, fontFamily: "var(--font-mono)", fontSize: "0.75rem", fontWeight: 700, color: "rgba(255,255,255,0.6)", letterSpacing: "0.08em" }}>
                            {num}
                          </div>
                          <div style={{ position: "absolute", top: "12px", right: "12px", zIndex: 3 }}>
                            <span className={`status-badge ${isDone ? "status-done" : "status-wip"}`} style={{ background: "rgba(15, 23, 42, 0.85)", fontSize: "0.75rem" }}>
                              {t(p.status)}
                            </span>
                          </div>
                          <div style={{ position: "absolute", bottom: "14px", left: "14px", zIndex: 3 }}>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", padding: "3px 9px", borderRadius: "99px", background: "rgba(15, 23, 42, 0.85)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.85)" }}>
                              {p.category || "web"}
                            </span>
                          </div>
                        </div>

                        <div style={{ padding: "1.1rem 1.25rem 1.25rem", position: "relative", zIndex: 2 }}>
                          <h3 style={{ fontSize: "1.1rem", fontWeight: 800, lineHeight: 1.3, color: "#fff", marginBottom: "0.5rem", letterSpacing: "-0.01em" }}>
                            {t(p.title)}
                          </h3>
                          <p style={{ fontSize: "0.82rem", color: "#8da3c4", lineHeight: 1.65, marginBottom: "0.9rem" }}>
                            {t(p.desc).substring(0, 90)}...
                          </p>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "5px", alignItems: "center" }}>
                            {p.tags.slice(0, 3).map((tag, ti) => (
                              <span
                                key={ti}
                                style={{
                                  fontFamily: "var(--font-mono)",
                                  fontSize: "0.72rem",
                                  fontWeight: 600,
                                  padding: "3px 8px",
                                  borderRadius: "6px",
                                  background: "rgba(255,255,255,0.05)",
                                  border: "1px solid rgba(255,255,255,0.1)",
                                  color: "#cbd5e1",
                                  letterSpacing: "0.04em",
                                  textTransform: "uppercase",
                                }}
                              >
                                {t(tag)}
                              </span>
                            ))}
                            <span style={{ marginLeft: "auto", fontSize: "0.75rem", color: "#94a3b8", fontWeight: 700 }}>
                              {p.year}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              className="gallery-nav-btn left"
              id="btn-prev-projects"
              aria-label={t({ id: "Proyek sebelumnya", en: "Previous project" })}
              onClick={() => {
                rotateByRef.current(anglePerItem);
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              className="gallery-nav-btn right"
              id="btn-next-projects"
              aria-label={t({ id: "Proyek berikutnya", en: "Next project" })}
              onClick={() => {
                rotateByRef.current(-anglePerItem);
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

