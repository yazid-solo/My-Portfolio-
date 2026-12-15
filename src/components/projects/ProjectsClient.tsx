"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { PROFILE, PROJECTS } from "@/data/profile";
import { usePortfolio } from "@/context/PortfolioContext";
import { useLenisInstance } from "@/components/SmoothScrollProvider";
import type { ProjectItem } from "@/types/portfolio";

const ALLOWED_EMBED_HOSTS = new Set(["embed.figma.com", "www.canva.com"]);

function isSafeEmbedUrl(raw?: string): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" && ALLOWED_EMBED_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

const CATEGORY_LABELS: Record<string, string> = {
  web: "Web Dev",
  fullstack: "Full-Stack",
  ui: "UI/UX & Design",
  mini: "Mini App",
};

export default function ProjectsClient() {
  const { d, t } = usePortfolio();
  const lenisRef = useLenisInstance();
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState<string>("");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const modalBoxRef = useRef<HTMLDivElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  const trimmedQuery = search.trim();

  const filteredProjects = useMemo(() => {
    const q = trimmedQuery.toLowerCase();
    const byCategory = PROJECTS.filter((p) => filter === "all" || p.category === filter);
    if (!q) return byCategory;

    const scored = byCategory
      .map((p) => {
        const title = t(p.title).toLowerCase();
        const titleWords = title.split(/[\s:/_-]+/).filter(Boolean);
        const tags = p.tags.map((tag) => t(tag).toLowerCase());
        const tagWords = tags.flatMap((tg) => tg.split(/[\s./_-]+/).filter(Boolean));
        const categoryLabel = (CATEGORY_LABELS[p.category] || "").toLowerCase();
        const year = String(p.year || "").toLowerCase();
        const desc = t(p.desc).toLowerCase();

        let score = 0;
        if (q.length === 1) {
          // Single-letter search: match word prefixes only so letters buried inside common tags (e.g. FastAPI/Supabase) don't flood the top row
          if (title.startsWith(q)) score = 100;
          else if (titleWords.some((w) => w.startsWith(q))) score = 80;
          else if (tags.some((tg) => tg.startsWith(q)) || tagWords.some((w) => w.startsWith(q))) score = 45;
        } else {
          if (title.startsWith(q)) score = 100;
          else if (titleWords.some((w) => w.startsWith(q))) score = 85;
          else if (title.includes(q)) score = 70;
          else if (tags.some((tg) => tg.startsWith(q)) || tagWords.some((w) => w.startsWith(q))) score = 55;
          else if (tags.some((tg) => tg.includes(q)) || categoryLabel.includes(q) || year.includes(q)) score = 40;
          else if (desc.includes(q)) score = 20;
        }
        return { project: p, score };
      })
      .filter((item) => item.score > 0);

    scored.sort((a, b) => b.score - a.score);
    return scored.map((item) => item.project);
  }, [filter, trimmedQuery, t]);

  // Re-trigger fresh staggered entrance when category filter or search query changes
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("portfolio:dom-updated", { detail: { resetVisible: false } })
    );
  }, [filter, search]);

  // Lock body & Lenis scroll, trap Tab focus, & handle Escape when project modal is open
  useEffect(() => {
    if (!selectedProject) {
      document.body.style.overflow = "";
      return;
    }
    prevFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    lenisRef?.current?.stop();

    const closeBtn = modalBoxRef.current?.querySelector<HTMLElement>(".modal-close-btn");
    closeBtn?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProject(null);
        return;
      }
      if (e.key === "Tab" && modalBoxRef.current) {
        const focusables = Array.from(
          modalBoxRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      lenisRef?.current?.start();
      document.removeEventListener("keydown", onKeyDown);
      prevFocusRef.current?.focus();
    };
  }, [selectedProject, lenisRef]);

  const pills = [
    { id: "all", key: "prj_filter_all", fallback: "Semua" },
    { id: "web", key: "prj_filter_web", fallback: "Web Dev" },
    { id: "ui", key: "prj_filter_ui_d", fallback: "UI Design" },
    { id: "mini", key: "prj_filter_mini", fallback: "Mini Apps" },
  ];

  return (
    <>
      <main id="main-content">
        {/* ========== PAGE HERO ========== */}
        <section style={{ padding: "calc(5rem + 68px) 0 3rem", background: "var(--bg2)", position: "relative", overflow: "hidden" }}>
          <div className="glow-blob" style={{ width: "500px", height: "500px", background: "rgba(var(--accent-rgb),0.07)", top: "-150px", left: "-100px" }} />
          <div className="container" style={{ position: "relative", zIndex: 1 }}>
            <p className="section-label reveal">{d("prj_karya_label", "Karya Saya")}</p>
            <h1 className="section-title reveal" style={{ fontSize: "clamp(2rem,5vw,3.5rem)", marginBottom: "0.5rem" }}>
              Projects
            </h1>
            <div className="accent-line reveal" />
            <p className="reveal" style={{ color: "var(--text-muted)", maxWidth: "520px", lineHeight: 1.8, fontSize: "0.925rem" }}>
              {d(
                "prj_hero_desc",
                "Kumpulan studi kasus, proyek personal, dan eksplorasi teknologi. Dibangun untuk memecahkan masalah nyata melalui desain dan barisan kode."
              )}
            </p>
          </div>
        </section>

        {/* ========== FILTER & SEARCH ========== */}
        <section style={{ padding: "2.5rem 0", borderBottom: "1px solid var(--border)", position: "sticky", top: "68px", zIndex: 50, background: "var(--bg)" }}>
          <div className="container">
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {pills.map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setFilter(pill.id)}
                    className={`filter-pill ${filter === pill.id ? "active" : ""}`}
                  >
                    {d(pill.key, pill.fallback)}
                  </button>
                ))}
              </div>

              <div className="premium-search-wrapper" style={{ position: "relative", display: "flex", alignItems: "center", gap: "0.5rem", zIndex: 10 }}>
                <input
                  ref={searchInputRef}
                  id="project-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={d("prj_search_placeholder", "Search here...")}
                  className="premium-search-input"
                  aria-label="Cari project"
                  autoComplete="off"
                />
                <button
                  type="button"
                  className="premium-search-btn"
                  aria-label={t({ id: "Fokus pencarian proyek", en: "Focus project search" })}
                  onClick={() => searchInputRef.current?.focus()}
                  style={{ cursor: "pointer" }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.2" style={{ transform: "rotate(-45deg)" }}>
                    <circle cx="11" cy="11" r="7" />
                    <line x1="20" y1="20" x2="16.3" y2="16.3" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ========== PROJECTS GRID ========== */}
        <section className="section-pad">
          <div className="container">
            <h2
              style={{
                position: "absolute",
                width: "1px",
                height: "1px",
                padding: 0,
                margin: "-1px",
                overflow: "hidden",
                clip: "rect(0, 0, 0, 0)",
                whiteSpace: "nowrap",
                border: 0,
              }}
            >
              {t({ id: "Daftar Proyek", en: "Project Catalog" })}
            </h2>
            {trimmedQuery && (
              <div
                aria-live="polite"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "0.75rem",
                  marginBottom: "1.5rem",
                  padding: "0.65rem 1rem",
                  borderRadius: "12px",
                  background: "rgba(var(--accent-rgb), 0.06)",
                  border: "1px solid rgba(var(--accent-rgb), 0.18)",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.8rem",
                  color: "var(--text-muted)",
                }}
              >
                <span>
                  {t({
                    id: `Menampilkan ${filteredProjects.length} proyek untuk "${trimmedQuery}"`,
                    en: `Showing ${filteredProjects.length} projects for "${trimmedQuery}"`,
                  })}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    searchInputRef.current?.focus();
                  }}
                  style={{
                    background: "transparent",
                    border: "1px solid var(--border)",
                    color: "var(--accent)",
                    borderRadius: "99px",
                    padding: "0.25rem 0.75rem",
                    fontSize: "0.75rem",
                    fontFamily: "var(--font-mono)",
                    cursor: "pointer",
                  }}
                >
                  {t({ id: "Reset", en: "Clear" })}
                </button>
              </div>
            )}
            <div
              id="projects-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill,minmax(min(100%, 300px), 1fr))",
                gap: "1.25rem",
              }}
            >
              {filteredProjects.length === 0 ? (
                <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "3rem", color: "var(--text-dim)" }}>
                  <p style={{ marginBottom: "1rem" }}>
                    {t({ id: "Tidak ada proyek yang ditemukan.", en: "No matching projects found." })}
                  </p>
                  {trimmedQuery && (
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => {
                        setSearch("");
                        searchInputRef.current?.focus();
                      }}
                    >
                      {t({ id: "Reset Pencarian", en: "Reset Search" })}
                    </button>
                  )}
                </div>
              ) : (
                filteredProjects.map((p) => {
                  const categoryLabel = CATEGORY_LABELS[p.category] || "Project";
                  const isDone = (typeof p.status === "object" ? p.status.id : p.status) === "Selesai";

                  return (
                    <div
                      key={`${filter}-${p.id}`}
                      className="project-card tilt-card"
                      onClick={() => setSelectedProject(p)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedProject(p);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-label={`Lihat detail ${t(p.title)}`}
                    >
                      <div className="pc-img-wrapper">
                        <Image
                          src={p.image}
                          alt={t(p.title)}
                          fill
                          quality={72}
                          loading="eager"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
                          style={{ objectFit: "cover" }}
                        />
                        <span className="pc-category">{categoryLabel}</span>
                        <span className="pc-year">{p.year}</span>
                        <div className="pc-arrow-hint">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M7 17L17 7M17 7H7M17 7v10" />
                          </svg>
                        </div>
                      </div>
                      <div className="pc-body">
                        <div className="pc-title-row">
                          <h3 className="pc-title">{t(p.title)}</h3>
                          <span className={`status-badge ${isDone ? "status-done" : "status-wip"}`}>
                            {t(p.status)}
                          </span>
                        </div>
                        <p className="pc-desc">{t(p.desc).substring(0, 110)}...</p>
                        <div className="pc-tags">
                          {p.tags.slice(0, 4).map((tag, ti) => (
                            <span key={ti} className="project-tag">
                              {t(tag)}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* ========== COMING SOON TEASER ========== */}
        <section style={{ padding: "4rem 0 6rem" }} className="grid-bg">
          <div className="container" style={{ textAlign: "center" }}>
            <div className="reveal cs-3d-card">
              <div className="cs-real-bg" />
              <div className="cs-bg-glow" />
              <div className="cs-content-wrap">
                <div className="cs-floating-orb">
                  <div className="cs-orb-ring cs-ring-1" />
                  <div className="cs-orb-ring cs-ring-2" />
                  <div className="cs-orb-core">
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="cs-orb-icon">
                      <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" />
                      <polyline points="8 10 5 12 8 14" />
                      <polyline points="16 10 19 12 16 14" />
                      <line x1="14" y1="8" x2="10" y2="16" />
                    </svg>
                  </div>
                </div>

                <h2 className="cs-title">{d("prj_coming_soon", "Lebih Banyak Project Coming Soon")}</h2>
                <p className="cs-desc">
                  {d(
                    "prj_hero_repo",
                    "Saya terus belajar dan mengeksplorasi tantangan pengembangan perangkat lunak baru. Follow GitHub saya untuk update kode dan teknologi terbaru."
                  )}
                </p>

                <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="cs-btn-github">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                  </svg>
                  <span>{d("prj_view_github", "Lihat GitHub Repository")}</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ========== PROJECT MODAL ========== */}
      <div
        id="project-modal"
        data-lenis-prevent
        className={selectedProject ? "open" : ""}
        role={selectedProject ? "dialog" : undefined}
        aria-modal={selectedProject ? true : undefined}
        aria-hidden={!selectedProject}
        aria-label="Detail project"
        onClick={(e) => {
          if (e.target === e.currentTarget) setSelectedProject(null);
        }}
      >
        <div id="modal-box" ref={modalBoxRef}>
          {selectedProject && (() => {
            const p = selectedProject;
            const hasDemo = Boolean(p.demo && p.demo !== "#");
            const hasGithub = Boolean(p.github && p.github !== "#");
            const isGitLab = hasGithub && p.github.includes("gitlab");
            const isDone = (typeof p.status === "object" ? p.status.id : p.status) === "Selesai";
            const categoryLabel = CATEGORY_LABELS[p.category] || "Project";

            return (
              <>
                <div className="modal-img-header">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt={t(p.title)} width={800} height={450} loading="lazy" decoding="async" />
                  <span className="modal-category-chip">{categoryLabel}</span>
                  <span className="modal-year-chip">{p.year}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    className="modal-close-btn"
                    aria-label="Tutup modal"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>

                <div className="modal-body">
                  <div className="modal-stagger modal-title-row">
                    <h2 className="modal-title">{t(p.title)}</h2>
                    <span className={`status-badge ${isDone ? "status-done" : "status-wip"}`}>
                      {t(p.status)}
                    </span>
                  </div>
                  <p className="modal-stagger modal-desc">{t(p.desc)}</p>

                  {isSafeEmbedUrl(p.embed) && (
                    <div className="modal-stagger" style={{ marginBottom: "1.4rem" }}>
                      <div className="modal-section-label">Interactive Preview</div>
                      <div style={{ position: "relative", width: "100%", paddingBottom: "56.25%", height: 0, overflow: "hidden", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.1)", background: "#070b13", boxShadow: "0 12px 40px rgba(0,0,0,0.55)" }}>
                        <iframe
                          src={p.embed}
                          title={`Preview ${t(p.title)}`}
                          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: 0 }}
                          sandbox="allow-scripts allow-same-origin allow-popups allow-presentation"
                          referrerPolicy="no-referrer"
                          allowFullScreen
                          loading="lazy"
                        />
                      </div>
                    </div>
                  )}

                  <div className="modal-stagger" style={{ marginBottom: "1.4rem" }}>
                    <div className="modal-section-label">{t({ id: "Fitur Utama", en: "Key Features" })}</div>
                    <ul className="modal-feature-list">
                      {p.features.map((f, fi) => (
                        <li key={fi} className="modal-feature-item">
                          <span className="fi-dot" />
                          {t(f)}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="modal-stagger" style={{ marginBottom: "1.5rem" }}>
                    <div className="modal-section-label">Tech Stack</div>
                    <div className="modal-tags-wrapper">
                      {p.tags.map((tag, ti) => (
                        <span key={ti} className="modal-tag">
                          {t(tag)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="modal-stagger modal-cta-row">
                    {hasDemo ? (
                      <a href={p.demo} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ flex: 1, justifyContent: "center" }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                          <polyline points="15 3 21 3 21 9" />
                          <line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                        Live Demo
                      </a>
                    ) : !(p.category === "ui" || p.embed) ? (
                      <button
                        type="button"
                        disabled
                        style={{ flex: 1, justifyContent: "center", padding: "0.6rem 1rem", borderRadius: "10px", border: "1px dashed rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.02)", color: "var(--text-dim)", fontSize: "0.875rem", cursor: "not-allowed", display: "flex", alignItems: "center", gap: "6px" }}
                      >
                        {t({ id: "Demo Belum Tersedia", en: "Demo Unavailable" })}
                      </button>
                    ) : null}

                    {hasGithub ? (
                      <a href={p.github} target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ flex: 1, justifyContent: "center" }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                          {isGitLab ? (
                            <path d="M23.955 13.587l-1.342-4.135-2.664-8.189c-.135-.423-.73-.423-.867 0L16.418 9.45H7.582L4.918 1.263c-.137-.423-.73-.423-.867 0L1.387 9.452.045 13.587c-.121.38.016.795.344 1.033l11.611 8.442 11.611-8.442c.328-.238.465-.653.344-1.033z" />
                          ) : (
                            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                          )}
                        </svg>
                        {isGitLab ? t({ id: "Lihat GitLab", en: "View GitLab" }) : t({ id: "Lihat GitHub", en: "View GitHub" })}
                      </a>
                    ) : !(p.category === "ui" || p.embed) ? (
                      <button
                        type="button"
                        disabled
                        style={{ flex: 1, justifyContent: "center", padding: "0.6rem 1rem", borderRadius: "10px", border: "1px dashed rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.02)", color: "var(--text-dim)", fontSize: "0.875rem", cursor: "not-allowed", display: "flex", alignItems: "center", gap: "6px" }}
                      >
                        Repositori Privat
                      </button>
                    ) : null}
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      </div>
    </>
  );
}

