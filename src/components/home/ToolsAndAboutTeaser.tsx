"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { PROFILE, PROJECTS } from "@/data/profile";
import { usePortfolio } from "@/context/PortfolioContext";
import { useCountUpGroup } from "@/hooks/useCountUpGroup";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import CascadeText from "@/components/ui/CascadeText";

interface TechStackMeta {
  track: { id: string; en: string };
  role: { id: string; en: string };
}

const TECH_STACK_META: Record<string, TechStackMeta> = {
  html5: { track: { id: "Markup", en: "Markup" }, role: { id: "Semantic Web", en: "Semantic Web" } },
  css3: { track: { id: "Styling", en: "Styling" }, role: { id: "Layout Responsif", en: "Responsive Layout" } },
  javascript: { track: { id: "Bahasa", en: "Language" }, role: { id: "ES6+ & Web APIs", en: "ES6+ & Web APIs" } },
  typescript: { track: { id: "Bahasa", en: "Language" }, role: { id: "Strict Type-Safe", en: "Strict Type-Safe" } },
  python: { track: { id: "Backend", en: "Backend" }, role: { id: "API & Automasi", en: "API & Automation" } },
  "next.js": { track: { id: "Frontend", en: "Frontend" }, role: { id: "App Router & SSR", en: "App Router & SSR" } },
  react: { track: { id: "Frontend", en: "Frontend" }, role: { id: "Arsitektur UI", en: "UI Architecture" } },
  "tailwind css": { track: { id: "Styling", en: "Styling" }, role: { id: "Sistem Desain", en: "Design System" } },
  bootstrap: { track: { id: "Styling", en: "Styling" }, role: { id: "Komponen UI", en: "UI Components" } },
  fastapi: { track: { id: "Backend", en: "Backend" }, role: { id: "REST API Engine", en: "REST API Engine" } },
  pydantic: { track: { id: "Backend", en: "Backend" }, role: { id: "Validasi Skema", en: "Schema Validation" } },
  vite: { track: { id: "Tooling", en: "Tooling" }, role: { id: "Fast Build Engine", en: "Fast Build Engine" } },
  zustand: { track: { id: "State", en: "State" }, role: { id: "Manajemen State", en: "State Management" } },
  "node.js": { track: { id: "Backend", en: "Backend" }, role: { id: "JS Runtime", en: "JS Runtime" } },
  "express.js": { track: { id: "Backend", en: "Backend" }, role: { id: "REST Middleware", en: "REST Middleware" } },
  mysql: { track: { id: "Database", en: "Database" }, role: { id: "Database Relasional", en: "Relational DB" } },
  postgresql: { track: { id: "Database", en: "Database" }, role: { id: "Database Relasional", en: "Relational DB" } },
  supabase: { track: { id: "Database", en: "Database" }, role: { id: "Auth & RLS DB", en: "Auth & RLS DB" } },
};

const DEFAULT_TECH_META: TechStackMeta = {
  track: { id: "Tech Stack", en: "Tech Stack" },
  role: { id: "Teknologi Inti", en: "Core Technology" },
};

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

const SOFTWARE_TOOL_META: Record<string, TechStackMeta> = {
  figma: { track: { id: "UI / UX", en: "UI / UX" }, role: { id: "Prototipe UI", en: "UI Prototyping" } },
  git: { track: { id: "Versi", en: "VCS" }, role: { id: "Branch & Sync", en: "Branch & Sync" } },
  github: { track: { id: "Kolaborasi", en: "Collab" }, role: { id: "Repo & PR Flow", en: "Repo & PR Flow" } },
  gitlab: { track: { id: "Kolaborasi", en: "Collab" }, role: { id: "CI & Review", en: "CI & Review" } },
  vercel: { track: { id: "Deploy", en: "Deploy" }, role: { id: "Next.js Cloud", en: "Next.js Cloud" } },
  netlify: { track: { id: "Deploy", en: "Deploy" }, role: { id: "Static & PWA", en: "Static & PWA" } },
  postman: { track: { id: "Testing", en: "Testing" }, role: { id: "Debug REST API", en: "REST Debugging" } },
  canva: { track: { id: "Visual", en: "Visual" }, role: { id: "Poster & Grafis", en: "Posters & Assets" } },
  photoshop: { track: { id: "Visual", en: "Visual" }, role: { id: "Edit & Retouch", en: "Image Editing" } },
  "ms excel": { track: { id: "Office", en: "Office" }, role: { id: "Pivot & Data", en: "Pivot & Data" } },
  "ms word": { track: { id: "Office", en: "Office" }, role: { id: "Dokumentasi", en: "Documentation" } },
  "ms powerpoint": { track: { id: "Office", en: "Office" }, role: { id: "Presentasi", en: "Presentations" } },
  pytest: { track: { id: "Testing", en: "Testing" }, role: { id: "Unit Test API", en: "API Unit Tests" } },
  docker: { track: { id: "DevOps", en: "DevOps" }, role: { id: "Container Dasar", en: "Basic Containers" } },
  swagger: { track: { id: "API Docs", en: "API Docs" }, role: { id: "Spec OpenAPI", en: "OpenAPI Spec" } },
  phpmyadmin: { track: { id: "DB Tool", en: "DB Tool" }, role: { id: "Admin MySQL", en: "MySQL Admin" } },
  "google colab": { track: { id: "Notebook", en: "Notebook" }, role: { id: "Cloud Python", en: "Cloud Python" } },
  capcut: { track: { id: "Media", en: "Media" }, role: { id: "Editing Video", en: "Video Editing" } },
  chatgpt: { track: { id: "AI Tool", en: "AI Tool" }, role: { id: "Riset & Prompt", en: "Research & Code" } },
  "github copilot": { track: { id: "AI Coding", en: "AI Coding" }, role: { id: "Pair Assistant", en: "Pair Assistant" } },
  claude: { track: { id: "AI Tool", en: "AI Tool" }, role: { id: "Analisis Kode", en: "Code Reasoning" } },
  "google gemini": { track: { id: "AI Stack", en: "AI Stack" }, role: { id: "Integrasi Web AI", en: "Web AI API" } },
  "antigravity ide": { track: { id: "AI IDE", en: "AI IDE" }, role: { id: "Alur Agentic", en: "Agentic Flow" } },
  kiro: { track: { id: "AI IDE", en: "AI IDE" }, role: { id: "Spec-Driven Dev", en: "Spec-Driven Dev" } },
  stitch: { track: { id: "UI AI", en: "UI AI" }, role: { id: "Eksplorasi UI", en: "UI Exploration" } },
};

const DEFAULT_SOFTWARE_META: TechStackMeta = {
  track: { id: "Tools", en: "Tools" },
  role: { id: "Alur Kerja", en: "Workflow Tool" },
};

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

export function ToolsMarqueeSection() {
  const { d, t } = usePortfolio();
  const smoothScrollTo = useSmoothScroll();
  const tunnelSecRef = useRef<HTMLElement>(null);
  const [flippedIdx, setFlippedIdx] = useState<number | null>(null);

  const techStackItems = PROFILE.tools.filter((item) => TECH_STACK_NAMES.has(item.name.toLowerCase()));
  const softwareToolItems = PROFILE.tools.filter((item) => !TECH_STACK_NAMES.has(item.name.toLowerCase()));

  const tunnelCards = techStackItems.map((tool) => {
    const meta = TECH_STACK_META[tool.name.toLowerCase()] || DEFAULT_TECH_META;
    return { ...meta, name: tool.name, tool };
  });

  const morphCards = softwareToolItems.map((tool) => {
    const meta = SOFTWARE_TOOL_META[tool.name.toLowerCase()] || DEFAULT_SOFTWARE_META;
    return { ...meta, name: tool.name, tool };
  });

  const seedOffset = tunnelCards.length > 14 ? 0.045 : 0.065;

  const handleCardJump = (idx: number) => {
    const sec = tunnelSecRef.current;
    if (!sec || sec.getAttribute("data-tunnel-mode") !== "spatial") return;
    const isMobile = window.innerWidth < 768;
    const span = isMobile
      ? tunnelCards.length > 14
        ? 0.24
        : 0.34
      : tunnelCards.length > 14
        ? 0.3
        : 0.44;
    const targetMapped =
      tunnelCards.length > 1
        ? (idx / tunnelCards.length) * (1 - span) + span * 0.56
        : 0.5;
    const frac = Math.min(0.98, Math.max(0.02, (targetMapped - seedOffset) / (1 - seedOffset)));
    const runway = sec.querySelector<HTMLElement>("[data-tunnel-runway]");
    const liveTop = runway
      ? runway.getBoundingClientRect().top + window.scrollY
      : Number.parseFloat(sec.dataset.tunnelRunwayTop || "0");
    const liveRange = runway
      ? Math.max(1, runway.offsetHeight - window.innerHeight)
      : Number.parseFloat(sec.dataset.tunnelScrollRange || "1");
    smoothScrollTo(Math.round(liveTop + frac * liveRange), {
      duration: 0.78,
    });
  };

  return (
    <>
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
        {/* ========== ACT 1: 4D SPATIAL PERSPECTIVE TUNNEL (Exclusively ALL 18 Tech Stack) ========== */}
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
                {d("idx_skills_label", "SKILLS")} · {d("idx_skills_stack", "TECH STACK")} ({tunnelCards.length})
              </p>
              <h2 className="section-title tunnel-heading">
                {d("idx_skills_title", "Teknologi & Tools")}
              </h2>
              <div className="accent-line tunnel-accent-line" />
            </div>

            {/* Layer 3: 3D Z-Space Spatial Spiral Tech Stack Cards (Desktop & Mobile 3D Z-flight; Reduced-Motion: Snap Rail) */}
            <div className="tunnel-cards-plane" role="list" aria-label={t({ id: `${tunnelCards.length} Tech Stack pemrograman`, en: `${tunnelCards.length} Tech Stack technologies` })}>
              {tunnelCards.map((entry, idx) => {
                const idxStr = String(idx + 1).padStart(2, "0");
                const color = entry.tool.color || "var(--accent)";
                return (
                  <div
                    key={entry.name}
                    role="listitem"
                    data-tunnel-card=""
                    className="tunnel-card-slot"
                    style={{ ["--tool-color" as string]: color, zIndex: idx + 1 } as React.CSSProperties}
                  >
                    <button
                      type="button"
                      className="tunnel-card-surface"
                      onClick={() => handleCardJump(idx)}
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
          </div>
        </div>
      </section>

      {/* ========== ACT 2: 4D SCROLL-MORPH ORBITAL RING -> CONVEX RAINBOW ARCH (Exclusively ALL 25 Software & Tools) ========== */}
      <section
        id="software-tools-section"
        data-morph-section="software-morph"
        className="tools-morph-section below-fold-section"
        style={{
          position: "relative",
          background: "linear-gradient(180deg, var(--bg) 0%, #091224 14%, #0b1428 86%, var(--bg) 100%)",
        }}
      >
        <div className="morph-runway" data-morph-runway="">
          <div className="morph-stage" data-morph-stage="">
            {/* Layer 0: Parallax Blueprint Grid, Nebula Glow & Orbital Guide */}
            <div className="morph-bg-grid" data-morph-grid="" aria-hidden="true" />
            <div className="morph-bg-aura" aria-hidden="true" />
            <div className="morph-ring-guide" data-morph-ring="" aria-hidden="true" />

            {/* Layer 1: Circle-Phase Centered Typography (dissolves cleanly as Ring morphs to Rainbow Arch) */}
            <div className="morph-intro-anchor" data-morph-intro="">
              <p className="section-label morph-eyebrow">
                {d("idx_skills_soft", "Perangkat Lunak & Tools")} ({morphCards.length})
              </p>
              <h2 className="section-title morph-intro-heading">
                {t({ id: "Ekosistem Kerja Digital", en: "Digital Workflow Stack" })}
              </h2>
              <div className="accent-line morph-accent-line" />
              <p className="morph-intro-cue">
                {t({ id: "Gulir untuk membuka lengkung 3D", en: "Scroll to unfold the 3D arch" })}
              </p>
            </div>

            {/* Layer 2: Arch-Phase Editorial Header (glides smoothly into top canvas as Rainbow Arch forms) */}
            <div className="morph-arc-header" data-morph-header="">
              <p className="section-label morph-eyebrow">
                {d("idx_skills_soft", "Perangkat Lunak & Tools")} · {morphCards.length}
              </p>
              <h2 className="section-title morph-arc-heading">
                {t({ id: "Alat Desain, Deploy & AI", en: "Design, Deploy & AI Tools" })}
              </h2>
              <p className="morph-arc-sub">
                {t({
                  id: "Arahkan kursor atau ketuk kartu untuk membalik detail peran setiap perangkat.",
                  en: "Hover or tap any card to flip and inspect each tool's workflow role.",
                })}
              </p>
            </div>

            {/* Layer 3: 25 Pure-GPU 3D Flip Cards (Wave Line -> 360° Ring -> Rainbow Bottom Arch Sweep -> Parallax Exit) */}
            <div
              className="morph-cards-plane"
              role="list"
              aria-label={t({
                id: `${morphCards.length} Perangkat Lunak dan Tools`,
                en: `${morphCards.length} Software and Workflow Tools`,
              })}
            >
              {morphCards.map((entry, idx) => {
                const idxStr = String(idx + 1).padStart(2, "0");
                const color = entry.tool.color || "var(--accent)";
                const isFlipped = flippedIdx === idx;
                return (
                  <div
                    key={entry.name}
                    role="listitem"
                    data-morph-card=""
                    data-flipped={isFlipped ? "true" : undefined}
                    className="morph-card-slot"
                    style={{ ["--tool-color" as string]: color, zIndex: idx + 1 } as React.CSSProperties}
                  >
                    <button
                      type="button"
                      className={`morph-card-btn${isFlipped ? " is-flipped" : ""}`}
                      onClick={() => setFlippedIdx((prev) => (prev === idx ? null : idx))}
                      aria-pressed={isFlipped}
                      aria-label={`${entry.name} — ${t(entry.track)} · ${t(entry.role)}`}
                    >
                      <span className="morph-card-inner">
                        {/* Front Face */}
                        <span className="morph-card-face morph-face-front">
                          <span className="morph-card-topline" aria-hidden="true" />
                          <span className="morph-card-halo" aria-hidden="true" />
                          <span className="morph-card-index tabular-num">{idxStr}</span>
                          <span className="morph-card-medallion">
                            <span className="morph-card-medallion-inner">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={entry.tool.icon}
                                alt={entry.name}
                                loading="lazy"
                                decoding="async"
                                width={28}
                                height={28}
                                style={parseInlineStyle(entry.tool.style)}
                              />
                            </span>
                          </span>
                          <span className="morph-card-name">{entry.name}</span>
                        </span>

                        {/* Back Face (3D Flip Detail) */}
                        <span className="morph-card-face morph-face-back">
                          <span className="morph-card-topline" aria-hidden="true" />
                          <span className="morph-back-track">{t(entry.track)}</span>
                          <span className="morph-back-title">{entry.name}</span>
                          <span className="morph-back-divider" aria-hidden="true" />
                          <span className="morph-back-role">{t(entry.role)}</span>
                        </span>
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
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
          <div className="reveal reveal-delay-2" data-parallax-emerge="" data-emerge-y="34" ref={statsWrapRef}>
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

