"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import CascadeText from "@/components/ui/CascadeText";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { PROJECTS } from "@/data/profile";
import { usePortfolio } from "@/context/PortfolioContext";
import { getProjectSlug, getProjectStatusClass } from "@/lib/projectSlug";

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
      const vw = window.innerWidth;
      const cardWidthWithGap = vw < 480 ? 308 : vw < 768 ? 344 : 400;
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
    let isVisible = false;
    let isTabVisible = !document.hidden;
    let resumeTimer = 0;
    let dragResetTimer = 0;
    let lastTime = 0;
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

    const isCarouselOnScreen = () => {
      const rect = el.getBoundingClientRect();
      return rect.bottom > -260 && rect.top < window.innerHeight + 260;
    };

    // Continuous 60-120fps delta-normalized loop (NEVER pauses during scroll; identical smooth velocity on 60Hz/120Hz/144Hz!)
    const tick = (now: number) => {
      if (!isVisible || !isTabVisible) {
        rafId = null;
        return;
      }
      if (lastTime === 0) lastTime = now;
      const dtScale = Math.min(Math.max(now - lastTime, 0), 48) / 16.6667;
      lastTime = now;

      if (!paused && !dragging && !prefersReduced) {
        targetRotRef.current -= 0.14 * dtScale;
      }
      const diff = targetRotRef.current - currentRotRef.current;
      if (prefersReduced && !dragging && Math.abs(diff) < 0.02) {
        currentRotRef.current = targetRotRef.current;
        updateCards();
        rafId = null;
        return;
      }
      const lerpFactor = 1 - Math.pow(0.9, Math.max(dtScale, 0.25));
      currentRotRef.current += diff * lerpFactor;
      updateCards();
      rafId = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (isVisible && isTabVisible) {
        if (rafId === null) {
          lastTime = 0;
          rafId = requestAnimationFrame(tick);
        }
      } else if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) isVisible = isCarouselOnScreen();
      syncLoop();
    };

    // Pre-warm 3D cylinder geometry well before section enters viewport (0ms layout/GPU spike at section boundary)
    const warmIo = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        if (!latest?.isIntersecting) return;
        if (!radiusApplied) {
          applyRadius();
          updateCards();
        }
        warmIo.disconnect();
      },
      { rootMargin: "900px 0px", threshold: 0 }
    );
    warmIo.observe(el);

    // Activate 60-120fps rotation loop only when carousel is near viewport
    const io = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        if (!latest) return;
        const rect = latest.boundingClientRect;
        isVisible =
          latest.isIntersecting || (rect.bottom > -260 && rect.top < window.innerHeight + 260);
        if (isVisible && !radiusApplied) {
          applyRadius();
          updateCards();
        }
        syncLoop();
      },
      { rootMargin: "280px 0px", threshold: 0 }
    );
    io.observe(el);
    document.addEventListener("visibilitychange", onVisibilityChange);

    rotateByRef.current = (delta: number) => {
      if (!radiusApplied) applyRadius();
      // Snap cleanly to the exact centered card index so Prev/Next never stop mid-gap with clipped cards
      const nearestIdx = Math.round(targetRotRef.current / stepAngle);
      const dir = delta >= 0 ? 1 : -1;
      targetRotRef.current = (nearestIdx + dir) * stepAngle;
      paused = true;
      clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        paused = false;
      }, 2400);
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

    let docDragListenersAttached = false;
    const detachDocDrag = () => {
      if (!docDragListenersAttached) return;
      docDragListenersAttached = false;
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };
    const attachDocDrag = () => {
      if (docDragListenersAttached) return;
      docDragListenersAttached = true;
      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
    };

    const onMouseDown = (e: MouseEvent) => {
      dragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartRot = targetRotRef.current;
      el.style.cursor = "grabbing";
      attachDocDrag();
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
      detachDocDrag();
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
    let touchStartTime = 0;
    let touchLastDelta = 0;
    let isScrolling: boolean | null = null;

    const onTouchStart = (e: TouchEvent) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchStartRot = targetRotRef.current;
      touchStartTime = e.timeStamp;
      touchLastDelta = 0;
      dragMoved = false;
      isScrolling = null;
      pause();
    };
    const onTouchMove = (e: TouchEvent) => {
      if (isScrolling === null) {
        const dx = Math.abs(e.touches[0].clientX - touchStartX);
        const dy = Math.abs(e.touches[0].clientY - touchStartY);
        if (dx > dy && dx > 4) isScrolling = false;
        else if (dy > dx && dy > 4) isScrolling = true;
      }
      if (isScrolling === false) {
        const delta = e.touches[0].clientX - touchStartX;
        touchLastDelta = delta;
        if (Math.abs(delta) > 8) dragMoved = true;
        targetRotRef.current = touchStartRot + delta * 0.4;
        syncLoop();
      }
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (isScrolling === false) {
        const dt = Math.max(1, e.timeStamp - touchStartTime);
        const flickBias =
          Math.abs(touchLastDelta) > 26 && dt < 280
            ? Math.sign(touchLastDelta) * 0.35 * stepAngle
            : 0;
        targetRotRef.current = Math.round((targetRotRef.current + flickBias) / stepAngle) * stepAngle;
        syncLoop();
      }
      resume();
      window.clearTimeout(dragResetTimer);
      dragResetTimer = window.setTimeout(() => {
        dragMoved = false;
      }, 60);
    };

    const onResize = () => {
      if (radiusApplied) applyRadius();
    };

    el.addEventListener("mousedown", onMouseDown);
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: true });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    (el as HTMLDivElement & { __wasDragged?: () => boolean }).__wasDragged = () => dragMoved;

    return () => {
      warmIo.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      clearTimeout(resumeTimer);
      clearTimeout(dragResetTimer);
      if (rafId !== null) cancelAnimationFrame(rafId);
      detachDocDrag();
      el.removeEventListener("mousedown", onMouseDown);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section
      className="section-pad below-fold-section cv-auto-carousel"
      style={{
        position: "relative",
        overflow: "hidden",
        background: "linear-gradient(180deg, var(--bg) 0%, var(--bg2) 22%, var(--bg2) 78%, var(--bg) 100%)",
      }}
    >
      <div
        aria-hidden="true"
        data-parallax="-0.18"
        data-parallax-x="0.05"
        data-parallax-max="42"
        data-parallax-scope="section"
        style={{ position: "absolute", top: "-80px", right: "10%", width: "500px", height: "500px", background: "radial-gradient(circle,rgba(var(--accent-rgb),0.06),transparent 65%)", pointerEvents: "none" }}
      />
      <div
        aria-hidden="true"
        data-parallax="0.14"
        data-parallax-x="-0.05"
        data-parallax-max="34"
        data-parallax-scope="section"
        style={{ position: "absolute", bottom: "-60px", left: "5%", width: "400px", height: "400px", background: "radial-gradient(circle,rgba(139,92,246,0.05),transparent 65%)", pointerEvents: "none" }}
      />

      <div className="container" style={{ position: "relative", zIndex: 2 }}>
        <div className="reveal" data-parallax-emerge="" data-emerge-y="32" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1.5rem", marginBottom: "3rem" }}>
          <div>
            <div className="editorial-eyebrow" style={{ marginBottom: "0.9rem" }}>
              <span className="editorial-eyebrow-rule" aria-hidden="true" />
              <span className="editorial-eyebrow-text">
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
            <CascadeText text={d("idx_proj_btn", "Lihat Semua")} variant="ui" />
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        <div className="reveal featured-carousel-bleed" data-parallax-emerge="" data-emerge-y="38" data-emerge-scale="0.95" style={{ position: "relative" }}>
          <div className="featured-fade-mask left" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "76px", background: "linear-gradient(to right, rgba(14, 21, 39, 0.94), transparent)", zIndex: 5, pointerEvents: "none" }} />
          <div className="featured-fade-mask right" style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "76px", background: "linear-gradient(to left, rgba(14, 21, 39, 0.94), transparent)", zIndex: 5, pointerEvents: "none" }} />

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
                height: "560px",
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
                  height: "456px",
                  transformStyle: "preserve-3d",
                }}
              >
                {PROJECTS.map((p, i) => {
                  const glow = GLOW_COLORS[i % GLOW_COLORS.length];
                  const border = BORDER_COLORS[i % BORDER_COLORS.length];
                  const num = String(i + 1).padStart(2, "0");
                  const statusClass = getProjectStatusClass(p.status);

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
                          if (!wasDragged) router.push(`/projects/${getProjectSlug(p)}`);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            router.push(`/projects/${getProjectSlug(p)}`);
                          }
                        }}
                        style={{
                          width: "100%",
                          height: "100%",
                          cursor: "pointer",
                          position: "relative",
                          display: "flex",
                          flexDirection: "column",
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
                        <div className="proj-card-img-box skel-media" style={{ position: "relative", height: "194px", flexShrink: 0, overflow: "hidden" }}>
                          <Image
                            src={p.image}
                            alt={t(p.title)}
                            fill
                            quality={70}
                            sizes="320px"
                            style={{ objectFit: "cover" }}
                            onLoad={(e) => e.currentTarget.parentElement?.setAttribute("data-loaded", "true")}
                          />
                          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom,rgba(4,8,18,0.22) 0%,transparent 34%,rgba(4,8,18,0.85) 78%,rgba(4,8,18,1) 100%)", zIndex: 1 }} />
                          <div style={{ position: "absolute", top: "12px", left: "12px", zIndex: 3, fontFamily: "var(--font-mono)", fontSize: "0.72rem", fontWeight: 700, color: "rgba(241,245,249,0.92)", letterSpacing: "0.08em", padding: "3px 8px", borderRadius: "99px", background: "rgba(8, 13, 26, 0.78)", border: "1px solid rgba(255,255,255,0.14)" }}>
                            {num}
                          </div>
                          <div style={{ position: "absolute", top: "12px", right: "12px", zIndex: 3 }}>
                            <span className={`status-badge ${statusClass}`} style={{ background: "rgba(15, 23, 42, 0.88)", fontSize: "0.74rem" }}>
                              {t(p.status)}
                            </span>
                          </div>
                          <div style={{ position: "absolute", bottom: "12px", left: "14px", zIndex: 3 }}>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", padding: "3px 9px", borderRadius: "99px", background: "rgba(15, 23, 42, 0.88)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.88)" }}>
                              {p.category || "web"}
                            </span>
                          </div>
                        </div>

                        <div className="proj-card-body" style={{ padding: "1.05rem 1.2rem 1.15rem", position: "relative", zIndex: 2, flex: "1 1 auto", minHeight: 0, display: "flex", flexDirection: "column" }}>
                          <h3 style={{ fontSize: "1.05rem", fontWeight: 800, lineHeight: 1.3, color: "#fff", marginBottom: "0.45rem", letterSpacing: "-0.01em", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                            {t(p.title)}
                          </h3>
                          <p style={{ fontSize: "0.82rem", color: "#8da3c4", lineHeight: 1.6, marginBottom: "0.75rem", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                            {t(p.desc)}
                          </p>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "5px", alignItems: "center", marginTop: "auto", paddingTop: "0.25rem" }}>
                            {p.tags.slice(0, 3).map((tag, ti) => (
                              <span
                                key={ti}
                                style={{
                                  fontFamily: "var(--font-mono)",
                                  fontSize: "0.69rem",
                                  fontWeight: 600,
                                  padding: "3px 7px",
                                  borderRadius: "6px",
                                  background: "rgba(255,255,255,0.05)",
                                  border: "1px solid rgba(255,255,255,0.1)",
                                  color: "#cbd5e1",
                                  letterSpacing: "0.03em",
                                  textTransform: "uppercase",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {t(tag)}
                              </span>
                            ))}
                            <span style={{ marginLeft: "auto", fontSize: "0.74rem", color: "#94a3b8", fontWeight: 700, flexShrink: 0, whiteSpace: "nowrap" }}>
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

