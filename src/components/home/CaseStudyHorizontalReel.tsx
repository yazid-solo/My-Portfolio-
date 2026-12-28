"use client";

import Link from "next/link";
import Image from "next/image";
import { PROJECTS } from "@/data/profile";
import { usePortfolio } from "@/context/PortfolioContext";
import HorizontalScrollExhibition from "@/components/ui/HorizontalScrollExhibition";

const CATEGORY_BADGES: Record<string, string> = {
  web: "Web Dev",
  fullstack: "Full-Stack",
  ui: "UI/UX & Design",
  mini: "Mini App",
};

export default function CaseStudyHorizontalReel() {
  const { t } = usePortfolio();

  // Top 6 verified projects with documented real engineering challenges & solutions
  const caseStudies = PROJECTS.filter((p) => Boolean(p.challenge)).slice(0, 6);

  return (
    <HorizontalScrollExhibition
      id="case-studies-reel"
      sectionKey="home-case-studies"
      cardWidth="wide"
      itemCount={caseStudies.length}
      style={{
        background: "linear-gradient(180deg, var(--bg) 0%, #091124 22%, #091124 78%, var(--bg) 100%)",
      }}
      bgDecor={
        <>
          <div
            data-parallax="-0.16"
            data-parallax-x="-0.04"
            data-parallax-max="38"
            data-parallax-scope="section"
            style={{
              position: "absolute",
              top: "-90px",
              left: "8%",
              width: "480px",
              height: "480px",
              background: "radial-gradient(circle, rgba(var(--accent-rgb), 0.065) 0%, transparent 66%)",
              pointerEvents: "none",
            }}
          />
          <div
            data-parallax="0.12"
            data-parallax-x="0.04"
            data-parallax-max="32"
            data-parallax-scope="section"
            style={{
              position: "absolute",
              bottom: "-90px",
              right: "6%",
              width: "420px",
              height: "420px",
              background: "radial-gradient(circle, rgba(139, 92, 246, 0.055) 0%, transparent 66%)",
              pointerEvents: "none",
            }}
          />
        </>
      }
      eyebrow={
        <div className="editorial-eyebrow" style={{ marginBottom: "0.75rem" }}>
          <span className="editorial-eyebrow-rule" aria-hidden="true" />
          <span className="editorial-eyebrow-text">
            {t({ id: "Sorotan Studi Kasus", en: "Case Study Reel" })}
          </span>
        </div>
      }
      title={
        <h2 style={{ fontSize: "clamp(1.85rem, 4.2vw, 2.85rem)", fontWeight: 900, letterSpacing: "-0.032em", lineHeight: 1.06, margin: "0 0 0.5rem 0" }}>
          <span style={{ color: "var(--text)" }}>
            {t({ id: "Arsitektur & ", en: "Engineering & " })}
          </span>
          <span style={{ background: "linear-gradient(120deg, var(--accent), #8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
            {t({ id: "Solusi Nyata", en: "Case Studies" })}
          </span>
        </h2>
      }
      subtitle={
        <p style={{ color: "#8da3c4", fontSize: "0.92rem", lineHeight: 1.65, margin: 0, maxWidth: "520px" }}>
          {t({
            id: "Ringkasan tantangan teknis, peran pengerjaan, dan pendekatan solusi pada proyek web serta desain pilihan.",
            en: "Technical challenges, individual ownership, and practical architecture decisions across selected web and design builds.",
          })}
        </p>
      }
      headerRight={
        <Link href="/projects" className="btn-ghost" style={{ display: "inline-flex", alignItems: "center", gap: "7px", padding: "0.55rem 1.05rem", fontSize: "0.82rem", whiteSpace: "nowrap" }}>
          <span>{t({ id: "Semua Proyek", en: "All Projects" })}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </Link>
      }
      hintDesktop={t({ id: "Gulir untuk menelusuri horizontal", en: "Scroll to glide horizontally" })}
      hintMobile={t({ id: "Geser menyamping untuk menjelajah", en: "Swipe sideways to explore" })}
      prevAriaLabel={t({ id: "Studi kasus sebelumnya", en: "Previous case study" })}
      nextAriaLabel={t({ id: "Studi kasus berikutnya", en: "Next case study" })}
    >
      {caseStudies.map((p, idx) => {
        const hasDemo = Boolean(p.demo && p.demo !== "#");
        const hasGithub = Boolean(p.github && p.github !== "#");
        const catLabel = CATEGORY_BADGES[p.category] || "Project";

        return (
          <article
            key={p.id}
            data-hscroll-card=""
            className="cs-reel-card glass-card tilt-card"
          >
            <div className="cs-reel-media">
              <Image
                src={p.image}
                alt={t(p.title)}
                fill
                quality={70}
                loading="lazy"
                sizes="(max-width: 640px) 84vw, 540px"
                style={{ objectFit: "cover" }}
              />
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(180deg, rgba(8,13,26,0.18) 0%, rgba(8,13,26,0.78) 100%)",
                }}
              />
              <div style={{ position: "absolute", top: "12px", left: "14px", display: "inline-flex", alignItems: "center", gap: "6px", padding: "4px 10px", borderRadius: "99px", background: "rgba(8,13,26,0.88)", border: "1px solid rgba(255,255,255,0.14)", fontFamily: "var(--font-mono)", fontSize: "0.7rem", fontWeight: 700, color: "var(--accent)", letterSpacing: "0.08em" }}>
                <span>{String(idx + 1).padStart(2, "0")}</span>
                <span aria-hidden="true" style={{ opacity: 0.4 }}>·</span>
                <span style={{ color: "#e2e8f0" }}>{catLabel}</span>
              </div>
              <span style={{ position: "absolute", top: "12px", right: "14px", padding: "4px 10px", borderRadius: "99px", background: "rgba(8,13,26,0.88)", border: "1px solid rgba(255,255,255,0.12)", fontFamily: "var(--font-mono)", fontSize: "0.7rem", fontWeight: 600, color: "#cbd5e1" }}>
                {p.year}
              </span>
            </div>

            <div className="cs-reel-body">
              <div>
                <h3 style={{ fontSize: "1.18rem", fontWeight: 800, color: "var(--text)", letterSpacing: "-0.02em", lineHeight: 1.25, margin: "0 0 0.35rem 0" }}>
                  {t(p.title)}
                </h3>
                {p.role && (
                  <p style={{ margin: 0, fontFamily: "var(--font-mono)", fontSize: "0.73rem", color: "var(--accent)", fontWeight: 600 }}>
                    {t(p.role)}
                  </p>
                )}
              </div>

              {p.challenge && (
                <div className="cs-reel-challenge">
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.66rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-dim)", marginBottom: "0.3rem" }}>
                    {t({ id: "Tantangan & Solusi", en: "Challenge & Solution" })}
                  </div>
                  <p style={{ margin: 0, fontSize: "0.82rem", color: "#bfd0e8", lineHeight: 1.62, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                    {t(p.challenge)}
                  </p>
                </div>
              )}

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.38rem" }}>
                {p.tags.slice(0, 4).map((tag, ti) => (
                  <span
                    key={ti}
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.7rem",
                      fontWeight: 600,
                      padding: "3px 9px",
                      borderRadius: "7px",
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.09)",
                      color: "#cbd5e1",
                    }}
                  >
                    {t(tag)}
                  </span>
                ))}
              </div>

              <div style={{ marginTop: "auto", paddingTop: "0.45rem", display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                {hasDemo && (
                  <a
                    href={p.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="action-chip-link"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "7px 13px",
                      borderRadius: "8px",
                      background: "rgba(var(--accent-rgb), 0.14)",
                      border: "1px solid rgba(var(--accent-rgb), 0.36)",
                      color: "var(--accent)",
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.74rem",
                      fontWeight: 700,
                      textDecoration: "none",
                    }}
                  >
                    <span>{t({ id: "Live Demo", en: "Live Demo" })}</span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                      <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                      <polyline points="15 3 21 3 21 9" />
                      <line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                  </a>
                )}
                {hasGithub && (
                  <a
                    href={p.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="action-chip-link"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "7px 13px",
                      borderRadius: "8px",
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      color: "var(--text)",
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.74rem",
                      fontWeight: 600,
                      textDecoration: "none",
                    }}
                  >
                    <span>GitHub</span>
                  </a>
                )}
                <Link
                  href="/projects"
                  className="editorial-inline-link"
                  style={{
                    marginLeft: "auto",
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.74rem",
                    fontWeight: 600,
                    color: "var(--text-muted)",
                    textDecoration: "none",
                  }}
                >
                  {t({ id: "Detail Katalog", en: "Full Catalog" })}
                </Link>
              </div>
            </div>
          </article>
        );
      })}
    </HorizontalScrollExhibition>
  );
}
