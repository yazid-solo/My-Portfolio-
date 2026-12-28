"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { PROFILE, PROJECTS } from "@/data/profile";
import { usePortfolio } from "@/context/PortfolioContext";
import type { ToolItem } from "@/types/portfolio";

const TECH_STACK_NAMES = new Set([
  "html5",
  "css3",
  "javascript",
  "typescript",
  "python",
  "next.js",
  "react",
  "tailwind css",
  "fastapi",
  "vite",
  "node.js",
  "mysql",
  "postgresql",
  "supabase",
]);

function parseInlineStyle(styleStr?: string): React.CSSProperties | undefined {
  if (!styleStr) return undefined;
  const out: Record<string, string> = {};
  for (const part of styleStr.split(";")) {
    const [k, v] = part.split(":");
    if (k && v) {
      const camel = k.trim().replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
      out[camel] = v.trim();
    }
  }
  return out as React.CSSProperties;
}

function MarqueeRow({ items, direction }: { items: ToolItem[]; direction: "left" | "right" }) {
  const rowRef = useRef<HTMLDivElement>(null);

  // Build one base group (~22 items, ~2,880px CSS width — well below 8,192px/16,384px GPU texture caps even at 2x DPI)
  const baseGroup = items.length < 16 ? [...items, ...items] : items;

  // Auto-pause marquee animation when off-screen or tab is hidden (0% idle GPU usage)
  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    let inView = false;
    let tabVisible = !document.hidden;

    const syncState = () => {
      el.classList.toggle("marquee-paused", !inView || !tabVisible);
    };

    const io = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        if (!latest) return;
        let visible = latest.isIntersecting;
        if (!visible) {
          const rect = el.getBoundingClientRect();
          visible = rect.bottom > -120 && rect.top < window.innerHeight + 120;
        }
        inView = visible;
        syncState();
      },
      { rootMargin: "200px 0px", threshold: 0 }
    );
    io.observe(el);

    const onVisibility = () => {
      tabVisible = !document.hidden;
      syncState();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const trackClass = direction === "left" ? "marquee-group-left" : "marquee-group-right";

  const renderGroup = (suffix: string, hidden: boolean) => (
    <div className={`marquee-group ${trackClass}`} aria-hidden={hidden || undefined}>
      {baseGroup.map((tool, idx) => (
        <div
          key={`${suffix}-${tool.name}-${idx}`}
          className="tool-item"
          style={{ "--tool-color": tool.color || "var(--accent)" } as React.CSSProperties}
        >
          <div className="tool-glow" style={{ background: tool.color || "var(--accent)" }} />
          <div className="tool-icon-ring">
            <div className="tool-icon-inner">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={tool.icon}
                alt={hidden ? "" : tool.name}
                loading="lazy"
                decoding="async"
                width={26}
                height={26}
                style={parseInlineStyle(tool.style)}
              />
            </div>
          </div>
          <span className="tool-name">{tool.name}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div ref={rowRef} className="marquee-row marquee-paused">
      {renderGroup("a", false)}
      {renderGroup("b", true)}
    </div>
  );
}

export function ToolsMarqueeSection() {
  const { d } = usePortfolio();
  const row1 = PROFILE.tools.filter((t) => TECH_STACK_NAMES.has(t.name.toLowerCase()));
  const row2 = PROFILE.tools.filter((t) => !TECH_STACK_NAMES.has(t.name.toLowerCase()));

  return (
    <section
      className="section-pad below-fold-section"
      style={{
        position: "relative",
        overflow: "hidden",
        background: "linear-gradient(180deg, var(--bg) 0%, #0b1326 24%, #0b1326 76%, var(--bg) 100%)",
      }}
    >
      <div
        aria-hidden="true"
        data-parallax="-0.14"
        data-parallax-max="32"
        data-parallax-scope="section"
        style={{ position: "absolute", inset: "-48px 0", background: "radial-gradient(ellipse 68% 54% at 50% 45%, rgba(var(--accent-rgb), 0.07) 0%, transparent 72%)", pointerEvents: "none", zIndex: 0 }}
      />

      <div className="container" style={{ position: "relative", zIndex: 2 }}>
        <div className="reveal" style={{ textAlign: "center", marginBottom: "3.5rem" }}>
          <p className="section-label" style={{ textShadow: "0 0 12px rgba(0,212,255,0.8)", fontWeight: 800, letterSpacing: "0.2em" }}>
            {d("idx_skills_label", "SKILLS")}
          </p>
          <h2 className="section-title" style={{ textShadow: "0 5px 25px rgba(0,0,0,0.9)", fontWeight: 900 }}>
            {d("idx_skills_title", "Teknologi & Tools")}
          </h2>
          <div className="accent-line" style={{ margin: "0.75rem auto 0", boxShadow: "0 0 15px var(--accent)", height: "4px" }} />
        </div>
        <div className="gallery-nav-wrapper reveal" style={{ marginBottom: "2rem" }}>
          <div className="marquee-wrapper" style={{ padding: "1rem 0", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.75rem", margin: "0 0 0.65rem 0" }}>
              <span aria-hidden="true" style={{ height: "1px", width: "36px", flexShrink: 1, minWidth: "16px", background: "linear-gradient(90deg, transparent, rgba(var(--accent-rgb), 0.55))" }} />
              <p style={{ color: "var(--text-muted)", fontSize: "0.74rem", fontFamily: "var(--font-mono)", letterSpacing: "0.14em", textTransform: "uppercase", margin: 0, fontWeight: 600, textAlign: "center" }}>
                {d("idx_skills_stack", "Tech Stack")}
              </p>
              <span aria-hidden="true" style={{ height: "1px", width: "36px", flexShrink: 1, minWidth: "16px", background: "linear-gradient(90deg, rgba(var(--accent-rgb), 0.55), transparent)" }} />
            </div>
            <MarqueeRow items={row1} direction="left" />

            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.75rem", margin: "1.6rem 0 0.65rem 0" }}>
              <span aria-hidden="true" style={{ height: "1px", width: "36px", flexShrink: 1, minWidth: "16px", background: "linear-gradient(90deg, transparent, rgba(var(--accent-rgb), 0.55))" }} />
              <p style={{ color: "var(--text-muted)", fontSize: "0.74rem", fontFamily: "var(--font-mono)", letterSpacing: "0.14em", textTransform: "uppercase", margin: 0, fontWeight: 600, textAlign: "center" }}>
                {d("idx_skills_soft", "Software & Tools")}
              </p>
              <span aria-hidden="true" style={{ height: "1px", width: "36px", flexShrink: 1, minWidth: "16px", background: "linear-gradient(90deg, rgba(var(--accent-rgb), 0.55), transparent)" }} />
            </div>
            <MarqueeRow items={row2} direction="right" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutTeaserSection() {
  const { d } = usePortfolio();
  const statsWrapRef = useRef<HTMLDivElement>(null);
  const statRefs = useRef<Array<HTMLDivElement | null>>([]);
  const targets = [
    PROFILE.semester || 5,
    PROJECTS.length,
    PROFILE.certificates.length,
    PROFILE.organization.length,
    PROFILE.training.length,
  ];

  // Zero-re-render viewport stat count-up via direct refs (0 React re-renders during scroll!)
  useEffect(() => {
    const el = statsWrapRef.current;
    if (!el) return;

    const writeCounts = (vals: number[]) => {
      vals.forEach((v, i) => {
        const node = statRefs.current[i];
        if (node) node.textContent = String(v);
      });
    };

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      writeCounts(targets);
      return;
    }

    let rafId = 0;
    let active = false;

    const runCount = () => {
      if (rafId) cancelAnimationFrame(rafId);
      const start = performance.now();
      const duration = 1350;
      const tick = (now: number) => {
        const p = Math.min((now - start) / duration, 1);
        const ease = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
        writeCounts(targets.map((v) => Math.round(v * ease)));
        if (p < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = 0;
        }
      };
      rafId = requestAnimationFrame(tick);
    };

    const enterIo = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        if (latest?.isIntersecting && !active) {
          active = true;
          runCount();
          enterIo.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    enterIo.observe(el);
    return () => {
      enterIo.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section
      data-pinned-section="about-teaser"
      className="section-pad about-teaser-section below-fold-section pinned-section-shell"
      style={{
        background: "linear-gradient(180deg, var(--bg) 0%, var(--bg2) 18%, var(--bg2) 82%, var(--bg) 100%)",
      }}
    >
      <div className="pinned-bg-clip" aria-hidden="true">
        <div
          aria-hidden="true"
          data-parallax="-0.18"
          data-parallax-x="-0.05"
          data-parallax-max="40"
          data-parallax-scope="section"
          style={{ position: "absolute", top: "-100px", left: "-100px", width: "460px", height: "460px", background: "radial-gradient(circle, rgba(var(--accent-rgb),0.09) 0%, transparent 68%)", pointerEvents: "none", zIndex: 0 }}
        />
        <div
          aria-hidden="true"
          data-parallax="0.14"
          data-parallax-x="0.05"
          data-parallax-max="34"
          data-parallax-scope="section"
          style={{ position: "absolute", bottom: "-80px", right: "-80px", width: "420px", height: "420px", background: "radial-gradient(circle, rgba(var(--accent-rgb),0.07) 0%, transparent 68%)", pointerEvents: "none", zIndex: 0 }}
        />
      </div>

      <div className="container" style={{ position: "relative", zIndex: 1 }}>
        <div className="about-teaser-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5rem", alignItems: "start" }}>
          {/* Left: Pinned Narrative Stage */}
          <div className="reveal pinned-sticky-col" data-pin-sticky="">
            <p className="section-label" style={{ textShadow: "0 0 10px rgba(var(--accent-rgb),0.6)", letterSpacing: "0.15em", fontWeight: 700 }}>
              {d("idx_about_label", "Tentang Saya")}
            </p>
            <h2
              className="section-title"
              style={{ lineHeight: 1.15, textShadow: "0 5px 20px rgba(0,0,0,0.9)", fontWeight: 800 }}
              dangerouslySetInnerHTML={{ __html: d("idx_about_title") }}
            />
            <div className="accent-line" style={{ boxShadow: "0 0 15px var(--accent)", height: "3px" }} />
            <p
              style={{ color: "var(--text-muted)", lineHeight: 1.85, marginBottom: "2rem", fontSize: "0.95rem", maxWidth: "440px", textShadow: "0 2px 5px rgba(0,0,0,0.8)" }}
              dangerouslySetInnerHTML={{ __html: d("idx_about_desc") }}
            />

            <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem", marginBottom: "2rem" }}>
              {[
                {
                  key: "idx_hero_li1",
                  color: "rgba(234,179,8,0.85)",
                  stroke: "#fbbf24",
                  svg: (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="16 18 22 12 16 6" />
                      <polyline points="8 6 2 12 8 18" />
                    </svg>
                  ),
                },
                {
                  key: "idx_hero_li2",
                  color: "rgba(0,212,255,0.85)",
                  stroke: "#22d3ee",
                  svg: (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="2" y="3" width="20" height="14" rx="2" />
                      <line x1="8" y1="21" x2="16" y2="21" />
                      <line x1="12" y1="17" x2="12" y2="21" />
                    </svg>
                  ),
                },
                {
                  key: "idx_hero_li3",
                  color: "rgba(59,130,246,0.85)",
                  stroke: "#60a5fa",
                  svg: (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                    </svg>
                  ),
                },
                {
                  key: "idx_hero_li4",
                  color: "rgba(16,185,129,0.85)",
                  stroke: "#34d399",
                  svg: (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  ),
                },
              ].map((item) => (
                <div key={item.key} style={{ display: "flex", alignItems: "center", gap: "0.75rem", fontSize: "0.85rem", color: "var(--text-muted)" }}>
                  <span style={{ width: "36px", height: "36px", borderRadius: "10px", background: "linear-gradient(145deg, rgba(30,41,59,0.8), rgba(15,23,42,0.9))", border: "1px solid rgba(255,255,255,0.08)", borderTopColor: "rgba(255,255,255,0.2)", boxShadow: "0 4px 12px rgba(0,0,0,0.5), inset 0 2px 4px rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, position: "relative", overflow: "hidden", color: item.stroke }}>
                    <span style={{ position: "absolute", top: 0, left: "20%", width: "60%", height: "2px", background: `radial-gradient(circle, ${item.color} 0%, transparent 100%)` }} />
                    {item.svg}
                  </span>
                  <span>{d(item.key)}</span>
                </div>
              ))}
            </div>

            <Link href="/about" className="btn-primary" style={{ gap: "10px" }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4l3 3" />
              </svg>
              <span>{d("idx_hero_btn", "Baca Selengkapnya")}</span>
            </Link>

            <div className="pinned-inline-rail" aria-hidden="true">
              <span className="pinned-inline-rail-fill" data-pin-progress="" />
            </div>
          </div>

          {/* Right: Stat Cards */}
          <div className="reveal reveal-delay-2" ref={statsWrapRef}>
            <div className="about-teaser-stats" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div className="about-stat-card glass-card" data-pin-step="0" style={{ "--c": "var(--accent)" } as React.CSSProperties}>
                <div className="about-stat-bg-glow" style={{ background: "var(--accent)" }} />
                <div className="stat-number about-count" id="stat-semester" ref={(el) => { statRefs.current[0] = el; }}>{targets[0]}</div>
                <div className="about-stat-label">{d("idx_stat_sem", "Semester Aktif")}</div>
                <div style={{ marginTop: "0.75rem", fontSize: "0.75rem", fontWeight: 600, color: "#06b6d4", background: "rgba(6,182,212,0.1)", border: "1px solid rgba(6,182,212,0.2)", padding: "4px 8px", borderRadius: "99px", display: "inline-block" }}>
                  {d("idx_stat_sem_sub", "Mahasiswa Aktif")}
                </div>
              </div>

              <div className="about-stat-card glass-card" data-pin-step="1" style={{ "--c": "#f59e0b" } as React.CSSProperties}>
                <div className="about-stat-bg-glow" style={{ background: "#f59e0b" }} />
                <div className="stat-number about-count" id="stat-project" ref={(el) => { statRefs.current[1] = el; }}>{targets[1]}</div>
                <div className="about-stat-label">{d("idx_stat_proj", "Proyek Portofolio")}</div>
                <div style={{ marginTop: "0.75rem", fontSize: "0.75rem", fontWeight: 600, color: "#f59e0b", background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)", padding: "4px 8px", borderRadius: "99px", display: "inline-block" }}>
                  {d("idx_stat_proj_sub", "Web, UI & Mini Apps")}
                </div>
              </div>

              <div className="about-stat-card glass-card" data-pin-step="2" style={{ "--c": "#10b981" } as React.CSSProperties}>
                <div className="about-stat-bg-glow" style={{ background: "#10b981" }} />
                <div className="stat-number about-count" id="stat-cert" ref={(el) => { statRefs.current[2] = el; }}>{targets[2]}</div>
                <div className="about-stat-label">{d("idx_stat_cert", "Sertifikat")}</div>
                <div style={{ marginTop: "0.75rem", fontSize: "0.75rem", fontWeight: 600, color: "#10b981", background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", padding: "4px 8px", borderRadius: "99px", display: "inline-block" }}>
                  {d("idx_stat_cert_sub", "Tervalidasi Resmi")}
                </div>
              </div>

              <div className="about-stat-card glass-card" data-pin-step="3" style={{ "--c": "#8b5cf6" } as React.CSSProperties}>
                <div className="about-stat-bg-glow" style={{ background: "#8b5cf6" }} />
                <div className="stat-number about-count" id="stat-org" ref={(el) => { statRefs.current[3] = el; }}>{targets[3]}</div>
                <div className="about-stat-label">{d("idx_stat_org", "Organisasi")}</div>
                <div style={{ marginTop: "0.75rem", fontSize: "0.75rem", fontWeight: 600, color: "#c4b5fd", background: "rgba(139,92,246,0.12)", border: "1px solid rgba(139,92,246,0.28)", padding: "4px 8px", borderRadius: "99px", display: "inline-block" }}>
                  {d("idx_stat_org_sub", "Aktif Berpartisipasi")}
                </div>
              </div>

              <Link
                href="/resume#training-section"
                data-pin-step="4"
                className="about-stat-card glass-card"
                style={{ "--c": "#ef4444", gridColumn: "1 / -1", cursor: "pointer", textDecoration: "none", color: "inherit" } as React.CSSProperties}
              >
                <div className="about-stat-bg-glow" style={{ background: "#ef4444" }} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", width: "100%", flexWrap: "wrap", gap: "0.75rem" }}>
                  <div>
                    <div className="stat-number about-count" id="stat-training" ref={(el) => { statRefs.current[4] = el; }}>{targets[4]}</div>
                    <div className="about-stat-label">{d("idx_stat_train", "Pelatihan yang Diikuti")}</div>
                  </div>
                  <div className="stat-detail-chip" style={{ background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.2)", borderRadius: "99px", padding: "4px 12px", fontSize: "0.75rem", fontWeight: 700, color: "#fca5a5", display: "flex", alignItems: "center", gap: "4px", marginTop: "0.5rem", position: "relative", zIndex: 2 }}>
                    <span>{d("idx_stat_detail", "Lihat Detail")}</span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
                <div style={{ marginTop: "1rem", position: "relative", zIndex: 2, fontSize: "0.75rem", fontWeight: 600, color: "#fca5a5", background: "rgba(239, 68, 68, 0.12)", border: "1px solid rgba(239, 68, 68, 0.28)", padding: "4px 8px", borderRadius: "99px", display: "inline-block" }}>
                  {d("idx_skill_t2", "Selalu Mengasah Skill")}
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

