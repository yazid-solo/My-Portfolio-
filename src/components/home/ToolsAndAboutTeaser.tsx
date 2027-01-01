"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { PROFILE, PROJECTS } from "@/data/profile";
import { usePortfolio } from "@/context/PortfolioContext";
import { useCountUpGroup } from "@/hooks/useCountUpGroup";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import CascadeText from "@/components/ui/CascadeText";
import type { ToolItem } from "@/types/portfolio";

interface TunnelToolMeta {
  name: string;
  track: { id: string; en: string };
  role: { id: string; en: string };
}

const TUNNEL_CORE_STACK: TunnelToolMeta[] = [
  { name: "Next.js", track: { id: "Frontend", en: "Frontend" }, role: { id: "App Router & SSR", en: "App Router & SSR" } },
  { name: "React", track: { id: "Frontend", en: "Frontend" }, role: { id: "Arsitektur UI", en: "UI Architecture" } },
  { name: "TypeScript", track: { id: "Bahasa", en: "Language" }, role: { id: "Strict Type-Safe", en: "Strict Type-Safe" } },
  { name: "Tailwind CSS", track: { id: "Styling", en: "Styling" }, role: { id: "Sistem Desain", en: "Design System" } },
  { name: "Python", track: { id: "Backend", en: "Backend" }, role: { id: "API & Automasi", en: "API & Automation" } },
  { name: "FastAPI", track: { id: "Backend", en: "Backend" }, role: { id: "REST API Engine", en: "REST API Engine" } },
  { name: "PostgreSQL", track: { id: "Database", en: "Database" }, role: { id: "Database Relasional", en: "Relational DB" } },
  { name: "Supabase", track: { id: "Database", en: "Database" }, role: { id: "Auth & RLS DB", en: "Auth & RLS DB" } },
  { name: "Docker", track: { id: "DevOps", en: "DevOps" }, role: { id: "Container Dasar", en: "Container Basics" } },
  { name: "Figma", track: { id: "Desain", en: "Design" }, role: { id: "Prototipe UI/UX", en: "UI/UX Prototyping" } },
  { name: "Google Gemini", track: { id: "AI Stack", en: "AI Stack" }, role: { id: "Integrasi AI Web", en: "Web AI Integration" } },
  { name: "Antigravity IDE", track: { id: "AI IDE", en: "AI IDE" }, role: { id: "Workflow Agentic", en: "Agentic Workflow" } },
];

const TECH_STACK_NAMES = new Set([
  "html5",
  "css3",
  "javascript",
  "typescript",
  "python",
  "next.js",
  "react",
  "tailwind css",
  "bootstrap",
  "fastapi",
  "pydantic",
  "vite",
  "zustand",
  "node.js",
  "express.js",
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
          const rect = latest.boundingClientRect;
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
  const { d, t } = usePortfolio();
  const smoothScrollTo = useSmoothScroll();
  const tunnelSecRef = useRef<HTMLElement>(null);

  const row1 = PROFILE.tools.filter((item) => TECH_STACK_NAMES.has(item.name.toLowerCase()));
  const row2 = PROFILE.tools.filter((item) => !TECH_STACK_NAMES.has(item.name.toLowerCase()));

  const toolMap = new Map(PROFILE.tools.map((item) => [item.name.toLowerCase(), item]));
  const tunnelCards = TUNNEL_CORE_STACK.map((meta) => {
    const found = toolMap.get(meta.name.toLowerCase());
    return found ? { ...meta, tool: found } : null;
  }).filter((entry): entry is TunnelToolMeta & { tool: ToolItem } => entry !== null);

  const jumpTunnelToFraction = (frac: number) => {
    const sec = tunnelSecRef.current;
    if (!sec || sec.getAttribute("data-tunnel-mode") !== "spatial") return;
    const runway = sec.querySelector<HTMLElement>("[data-tunnel-runway]");
    const liveTop = runway
      ? runway.getBoundingClientRect().top + window.scrollY
      : Number.parseFloat(sec.dataset.tunnelRunwayTop || "0");
    const liveRange = runway
      ? Math.max(1, runway.offsetHeight - window.innerHeight)
      : Number.parseFloat(sec.dataset.tunnelScrollRange || "1");
    smoothScrollTo(Math.round(liveTop + Math.min(1, Math.max(0, frac)) * liveRange), {
      duration: 0.78,
    });
  };

  const handleRailClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = (e.clientX - rect.left) / Math.max(1, rect.width);
    jumpTunnelToFraction(frac);
  };

  const totalPadded = String(tunnelCards.length).padStart(2, "0");

  return (
    <section
      id="skills-tools-section"
      ref={tunnelSecRef}
      data-tunnel-section="skills-tunnel"
      className="tools-tunnel-section below-fold-section"
      style={{
        position: "relative",
        background: "linear-gradient(180deg, var(--bg) 0%, #091122 14%, #0b1326 84%, var(--bg) 100%)",
      }}
    >
      {/* ========== PART 1: 4D SPATIAL PERSPECTIVE TUNNEL (12 Core Tools in Z-Space) ========== */}
      <div className="tunnel-runway" data-tunnel-runway="">
        <div className="tunnel-stage" data-tunnel-stage="">
          {/* Layer 0: Atmospheric Blueprint Dot-Grid & Radial Nebula Aura */}
          <div className="tunnel-bg-grid" data-tunnel-grid="" aria-hidden="true" />
          <div className="tunnel-bg-aura" aria-hidden="true" />

          {/* Layer 1: Concentric 3D Orbital Depth Rings (Counter-Rotating Scroll Parallax) */}
          <div className="tunnel-ring tunnel-ring-inner" data-tunnel-ring-inner="" aria-hidden="true" />
          <div className="tunnel-ring tunnel-ring-outer" data-tunnel-ring-outer="" aria-hidden="true" />

          {/* Layer 2: Central Anchor Editorial Typography */}
          <div className="tunnel-anchor" data-tunnel-anchor="">
            <p className="section-label tunnel-eyebrow">
              {d("idx_skills_label", "SKILLS")} · 3D STACK CORRIDOR
            </p>
            <h2 className="section-title tunnel-heading">
              {d("idx_skills_title", "Teknologi & Tools")}
            </h2>
            <div className="accent-line tunnel-accent-line" />
            <p className="tunnel-lead tunnel-lead-desktop">
              {t({
                id: "Gulir untuk menembus 12 teknologi inti dalam ruang perspektif 3D — diikuti katalog lengkap 43 stack & tools aktif di bawah.",
                en: "Scroll to fly through 12 core technologies in 3D perspective space — followed by the complete 43-tool active stack below.",
              })}
            </p>
            <p className="tunnel-lead tunnel-lead-mobile">
              {t({
                id: "Geser menyamping untuk melihat 12 teknologi inti — diikuti katalog lengkap 43 stack & tools aktif di bawah.",
                en: "Swipe sideways to explore 12 core technologies — followed by the complete 43-tool active stack below.",
              })}
            </p>
          </div>

          {/* Layer 3: 3D Z-Space Spatial Spiral Tool Cards (Desktop: Z-flight | Mobile/Touch: Snap Rail) */}
          <div className="tunnel-cards-plane" role="list" aria-label={t({ id: "12 teknologi inti", en: "12 core technologies" })}>
            {tunnelCards.map((entry, idx) => {
              const idxStr = String(idx + 1).padStart(2, "0");
              const color = entry.tool.color || "var(--accent)";
              const focusFrac =
                tunnelCards.length > 1
                  ? Math.min(0.98, Math.max(0.02, ((idx / tunnelCards.length) * (1 - 0.44) + 0.24 - 0.065) / 0.935))
                  : 0.5;
              return (
                <div
                  key={entry.name}
                  role="listitem"
                  data-tunnel-card=""
                  data-tunnel-name={entry.name}
                  className="tunnel-card-slot"
                  style={{ ["--tool-color" as string]: color, zIndex: idx + 1 } as React.CSSProperties}
                >
                  <button
                    type="button"
                    className="tunnel-card-surface"
                    onClick={() => jumpTunnelToFraction(focusFrac)}
                    aria-label={`${entry.name} — ${t(entry.role)}`}
                  >
                    <span className="tunnel-card-topline" aria-hidden="true" />
                    <span className="tunnel-card-halo" aria-hidden="true" />

                    <div className="tunnel-card-head">
                      <span className="tunnel-card-track">{t(entry.track)}</span>
                      <span className="tunnel-card-idx tabular-num">{idxStr}</span>
                    </div>

                    <div className="tunnel-card-medallion">
                      <div className="tunnel-card-medallion-inner">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={entry.tool.icon}
                          alt={entry.name}
                          loading="lazy"
                          decoding="async"
                          width={40}
                          height={40}
                          style={parseInlineStyle(entry.tool.style)}
                        />
                      </div>
                    </div>

                    <div className="tunnel-card-foot">
                      <span className="tunnel-card-title">{entry.name}</span>
                      <span className="tunnel-card-role">{t(entry.role)}</span>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Layer 4: Desktop Warp Telemetry HUD & Clickable Progress Rail */}
          <div className="container tunnel-hud">
            <div className="tunnel-hud-meta">
              <span className="tunnel-hud-count tabular-num">
                <span data-tunnel-active-idx="">01</span>
                <span className="tunnel-hud-sep" aria-hidden="true">/</span>
                <span>{totalPadded}</span>
              </span>
              <span className="tunnel-hud-dot" aria-hidden="true" />
              <span className="tunnel-hud-active" data-tunnel-active-name="">
                {tunnelCards[0]?.name || "Next.js"}
              </span>
            </div>

            <div
              className="tunnel-rail"
              onClick={handleRailClick}
              role="presentation"
              title={t({ id: "Klik untuk melompat di lorong 3D", en: "Click to jump along the 3D tunnel" })}
            >
              <span className="tunnel-rail-fill" data-tunnel-progress="" />
            </div>

            <div className="tunnel-prompt" data-tunnel-prompt="" aria-hidden="true">
              <span>{t({ id: "Gulir untuk terbang", en: "Scroll to fly" })}</span>
              <span className="tunnel-prompt-line" />
            </div>
          </div>
        </div>
      </div>

      {/* ========== PART 2: COMPLETE 43-TOOL DUAL-ROW MARQUEE DECK (100% Preserved + Parallax) ========== */}
      <div className="tools-marquee-deck cv-auto-marquee">
        <div
          aria-hidden="true"
          data-parallax="-0.10"
          data-parallax-max="24"
          data-parallax-scope="section"
          style={{ position: "absolute", inset: "-32px 0", background: "radial-gradient(ellipse 68% 54% at 50% 45%, rgba(var(--accent-rgb), 0.06) 0%, transparent 72%)", pointerEvents: "none", zIndex: 0 }}
        />

        <div className="container" style={{ position: "relative", zIndex: 2 }}>
          <div className="tools-deck-badge-row reveal">
            <span className="tools-deck-pill">
              <span className="tools-deck-pill-dot" aria-hidden="true" />
              <span>
                {t({
                  id: `Katalog Lengkap · ${PROFILE.tools.length} Teknologi & Perangkat Aktif`,
                  en: `Complete Catalog · ${PROFILE.tools.length} Active Technologies & Tools`,
                })}
              </span>
            </span>
          </div>

          <div className="gallery-nav-wrapper reveal" style={{ marginBottom: "1rem" }}>
            <div className="marquee-wrapper" style={{ padding: "0.75rem 0 1rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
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
      </div>
    </section>
  );
}

export function AboutTeaserSection() {
  const { d, t, lang } = usePortfolio();
  const statsWrapRef = useRef<HTMLDivElement>(null);
  const statRefs = useRef<Array<HTMLDivElement | null>>([]);
  const webAppCount = PROJECTS.filter((p) => p.category === "web").length;
  const designCount = PROJECTS.length - webAppCount;
  const targets = [
    webAppCount,
    designCount,
    PROFILE.organization.length,
    PROFILE.training.length,
  ];

  // Shared zero-re-render viewport stat count-up (0 React re-renders during scroll)
  useCountUpGroup({
    containerRef: statsWrapRef,
    itemRefs: statRefs,
    targets,
    duration: 1200,
    threshold: 0.12,
    rootMargin: "0px 0px -40px 0px",
  });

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
              <CascadeText text={d("idx_hero_btn", "Baca Selengkapnya")} variant="ui" />
            </Link>

            <div className="pinned-inline-rail" aria-hidden="true">
              <span className="pinned-inline-rail-fill" data-pin-progress="" />
            </div>
          </div>

          {/* Right: Differentiated Proof Highlights (Complements Splash totals without repeating the exact same 4 counters) */}
          <div className="reveal reveal-delay-2" ref={statsWrapRef}>
            <div className="about-teaser-stats" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <Link
                href="/resume#resume-education-section"
                className="about-stat-card glass-card"
                data-pin-step="0"
                style={{ "--c": "var(--accent)", textDecoration: "none", color: "inherit" } as React.CSSProperties}
              >
                <div className="about-stat-bg-glow" style={{ background: "var(--accent)" }} />
                <div className="stat-number about-count tabular-num" id="stat-gpa">
                  {lang === "en" ? "3.84" : "3,84"}
                </div>
                <div className="about-stat-label">{t({ id: "IPK Akademik / 4,00", en: "Academic GPA / 4.00" })}</div>
                <div style={{ marginTop: "0.75rem", fontSize: "0.75rem", fontWeight: 600, color: "#06b6d4", background: "rgba(6,182,212,0.1)", border: "1px solid rgba(6,182,212,0.2)", padding: "4px 8px", borderRadius: "99px", display: "inline-block" }}>
                  {t({ id: `UNU Yogyakarta · Sem. ${PROFILE.semester}`, en: `UNU Yogyakarta · Sem. ${PROFILE.semester}` })}
                </div>
              </Link>

              <Link
                href="/projects"
                className="about-stat-card glass-card"
                data-pin-step="1"
                style={{ "--c": "#f59e0b", textDecoration: "none", color: "inherit" } as React.CSSProperties}
              >
                <div className="about-stat-bg-glow" style={{ background: "#f59e0b" }} />
                <div className="stat-number about-count" id="stat-project" ref={(el) => { statRefs.current[0] = el; }}>{targets[0]}</div>
                <div className="about-stat-label">{t({ id: "Aplikasi Web Nyata", en: "Real Web Apps" })}</div>
                <div style={{ marginTop: "0.75rem", fontSize: "0.75rem", fontWeight: 600, color: "#f59e0b", background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)", padding: "4px 8px", borderRadius: "99px", display: "inline-block" }}>
                  {t({ id: "Full-Stack, API & AI", en: "Full-Stack, API & AI" })}
                </div>
              </Link>

              <Link
                href="/projects"
                className="about-stat-card glass-card"
                data-pin-step="2"
                style={{ "--c": "#10b981", textDecoration: "none", color: "inherit" } as React.CSSProperties}
              >
                <div className="about-stat-bg-glow" style={{ background: "#10b981" }} />
                <div className="stat-number about-count" id="stat-design" ref={(el) => { statRefs.current[1] = el; }}>{targets[1]}</div>
                <div className="about-stat-label">{t({ id: "Desain UI & Visual", en: "UI & Visual Designs" })}</div>
                <div style={{ marginTop: "0.75rem", fontSize: "0.75rem", fontWeight: 600, color: "#10b981", background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", padding: "4px 8px", borderRadius: "99px", display: "inline-block" }}>
                  {t({ id: "Figma, Poster & Infografis", en: "Figma, Posters & Infographics" })}
                </div>
              </Link>

              <Link
                href="/about#about-org-section"
                className="about-stat-card glass-card"
                data-pin-step="3"
                style={{ "--c": "#8b5cf6", textDecoration: "none", color: "inherit" } as React.CSSProperties}
              >
                <div className="about-stat-bg-glow" style={{ background: "#8b5cf6" }} />
                <div className="stat-number about-count" id="stat-org" ref={(el) => { statRefs.current[2] = el; }}>{targets[2]}</div>
                <div className="about-stat-label">{t({ id: "Peran Organisasi", en: "Leadership Roles" })}</div>
                <div style={{ marginTop: "0.75rem", fontSize: "0.75rem", fontWeight: 600, color: "#c4b5fd", background: "rgba(139,92,246,0.12)", border: "1px solid rgba(139,92,246,0.28)", padding: "4px 8px", borderRadius: "99px", display: "inline-block" }}>
                  {t({ id: "Ketua UKM & Pengurus", en: "Club Chair & Officer" })}
                </div>
              </Link>

              <Link
                href="/resume#training-section"
                data-pin-step="4"
                className="about-stat-card glass-card"
                style={{ "--c": "#ef4444", gridColumn: "1 / -1", cursor: "pointer", textDecoration: "none", color: "inherit" } as React.CSSProperties}
              >
                <div className="about-stat-bg-glow" style={{ background: "#ef4444" }} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", width: "100%", flexWrap: "wrap", gap: "0.75rem" }}>
                  <div>
                    <div className="stat-number about-count" id="stat-training" ref={(el) => { statRefs.current[3] = el; }}>{targets[3]}</div>
                    <div className="about-stat-label">{d("idx_stat_train", "Pelatihan & Bootcamp")}</div>
                  </div>
                  <div className="stat-detail-chip" style={{ background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.2)", borderRadius: "99px", padding: "4px 12px", fontSize: "0.75rem", fontWeight: 700, color: "#fca5a5", display: "flex", alignItems: "center", gap: "4px", marginTop: "0.5rem", position: "relative", zIndex: 2 }}>
                    <span>{d("idx_stat_detail", "Lihat Detail")}</span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
                <div style={{ marginTop: "1rem", position: "relative", zIndex: 2, fontSize: "0.75rem", fontWeight: 600, color: "#fca5a5", background: "rgba(239, 68, 68, 0.12)", border: "1px solid rgba(239, 68, 68, 0.28)", padding: "4px 8px", borderRadius: "99px", display: "inline-block" }}>
                  {t({ id: "Predikat Excellent · Stechoq Bootcamp UGM", en: "Excellent Predicate · Stechoq Bootcamp UGM" })}
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

