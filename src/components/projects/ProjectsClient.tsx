"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { PROFILE, PROJECTS } from "@/data/profile";
import { usePortfolio } from "@/context/PortfolioContext";
import { useModalA11y } from "@/hooks/useModalA11y";
import { useSheetDrag } from "@/hooks/useSheetDrag";
import { useSlidingPill } from "@/hooks/useSlidingPill";
import {
  PROJECT_CATEGORY_LABELS,
  getDesignTool,
  getProjectSlug,
  getProjectStatusClass,
  getProjectTrack,
  isSafeEmbedUrl,
  isSafeExternalUrl,
  type DesignSubTrack,
} from "@/lib/projectSlug";
import { GitHubIcon } from "@/components/Icons";
import DepthStageBackdrop from "@/components/ui/DepthStageBackdrop";
import CascadeText from "@/components/ui/CascadeText";
import ProjectShowcaseCard from "@/components/projects/ProjectShowcaseCard";
import type { ProjectItem } from "@/types/portfolio";

type ProjectFilterMode = "all" | "webapp" | "design";

export default function ProjectsClient() {
  const { d, t, lang } = usePortfolio();
  const [filter, setFilter] = useState<ProjectFilterMode>("all");
  const [designSub, setDesignSub] = useState<DesignSubTrack>("all");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [mounted, setMounted] = useState(false);
  const filterBarRef = useRef<HTMLDivElement>(null);
  const filterPillSliderRef = useRef<HTMLSpanElement>(null);
  const modalOverlayRef = useRef<HTMLDivElement>(null);
  const modalBoxRef = useRef<HTMLDivElement>(null);

  const trackCounts = useMemo(() => {
    let webapp = 0;
    let design = 0;
    let figma = 0;
    let canva = 0;
    for (const p of PROJECTS) {
      if (getProjectTrack(p) === "design") {
        design++;
        if (getDesignTool(p) === "canva") canva++;
        else figma++;
      } else {
        webapp++;
      }
    }
    return { all: PROJECTS.length, webapp, design, figma, canva };
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Support deep-opening a project modal via `?open=<id>` or Command Palette custom event
  useEffect(() => {
    const openById = (rawId: string | null) => {
      if (!rawId) return;
      const found = PROJECTS.find((p) => String(p.id) === rawId);
      if (found) setSelectedProject(found);
    };

    const params = new URLSearchParams(window.location.search);
    const initialId = params.get("open");
    if (initialId) {
      openById(initialId);
      params.delete("open");
      const nextUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ""}${window.location.hash}`;
      window.history.replaceState(null, "", nextUrl);
    }

    const onOpenEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ id?: string | number }>).detail;
      if (detail?.id !== undefined) openById(String(detail.id));
    };
    window.addEventListener("portfolio:open-project", onOpenEvent);
    return () => window.removeEventListener("portfolio:open-project", onOpenEvent);
  }, []);

  useSlidingPill({
    containerRef: filterBarRef,
    pillRef: filterPillSliderRef,
    activeKey: filter,
    deps: [lang],
  });

  const filteredProjects = useMemo(() => {
    return PROJECTS.filter((p) => {
      const track = getProjectTrack(p);
      if (filter === "webapp") return track === "webapp";
      if (filter === "design") {
        if (track !== "design") return false;
        if (designSub !== "all") return getDesignTool(p) === designSub;
        return true;
      }
      return true;
    });
  }, [filter, designSub]);

  // Re-trigger fresh staggered entrance & pinned recalculation on filter changes
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("portfolio:dom-updated", { detail: { resetVisible: false } })
    );
  }, [filter, designSub]);

  // Unified modal Escape, focus trap, scroll lock, and focus restoration
  useModalA11y({
    isOpen: Boolean(selectedProject),
    onClose: () => setSelectedProject(null),
    containerRef: modalBoxRef,
    initialFocusSelector: ".modal-close-btn",
  });

  // Mobile bottom-sheet touch swipe-to-dismiss (handle or top scroll edge, zero desktop impact)
  useSheetDrag({
    enabled: Boolean(selectedProject),
    sheetRef: modalBoxRef,
    backdropRef: modalOverlayRef,
    onDismiss: () => setSelectedProject(null),
    axis: "sheet",
  });

  const pills: Array<{ id: ProjectFilterMode; key: string; fallback: string; count: number }> = [
    { id: "all", key: "prj_filter_all", fallback: "Semua", count: trackCounts.all },
    { id: "webapp", key: "prj_filter_web", fallback: "Web App", count: trackCounts.webapp },
    { id: "design", key: "prj_filter_ui_d", fallback: "Desain", count: trackCounts.design },
  ];

  const designSubPills: Array<{ id: DesignSubTrack; label: string; count: number }> = [
    { id: "all", label: t({ id: "Semua Desain", en: "All Design" }), count: trackCounts.design },
    { id: "figma", label: t({ id: "UI/UX Figma", en: "Figma UI/UX" }), count: trackCounts.figma },
    { id: "canva", label: t({ id: "Grafis Canva", en: "Canva Visual" }), count: trackCounts.canva },
  ];

  const handleSelectTrack = (next: ProjectFilterMode) => {
    setFilter(next);
    if (next === "webapp") setDesignSub("all");
  };

  return (
    <>
      <main id="main-content">
        {/* ========== COMPACT 4-LAYER EDITORIAL DEPTH HERO ========== */}
        <section
          className="depth-stage-shell"
          data-depth-stage="compact"
          style={{ padding: "calc(5rem + 68px) 0 3.6rem", background: "linear-gradient(180deg, var(--bg2) 0%, var(--bg2) 78%, var(--bg) 100%)", position: "relative", overflow: "hidden" }}
        >
          <DepthStageBackdrop
            watermark="ARCHIVE"
            watermarkSub={`${trackCounts.webapp} WEB APPS · ${trackCounts.design} DESIGNS`}
            align="right"
            nextBg="bg"
            compact
          />
          <div
            className="glow-blob"
            aria-hidden="true"
            data-parallax="-0.22"
            data-parallax-x="-0.05"
            data-parallax-max="44"
            data-parallax-origin="top"
            data-parallax-scope="section"
            style={{ width: "500px", height: "500px", background: "rgba(var(--accent-rgb),0.07)", top: "-150px", left: "-100px" }}
          />
          <div
            className="glow-blob"
            aria-hidden="true"
            data-parallax="-0.13"
            data-parallax-x="0.05"
            data-parallax-max="32"
            data-parallax-origin="top"
            data-parallax-scope="section"
            style={{ width: "340px", height: "340px", background: "rgba(139,92,246,0.055)", bottom: "-110px", right: "-80px" }}
          />
          <div className="container depth-stage-container">
            <div className="robot-dock-anchor robot-dock-projects" data-robot-dock="projects" aria-hidden="true" />
            <div data-depth-layer="3" data-depth-y="0.14" data-depth-fade="0.26">
              <p className="section-label reveal">{d("prj_karya_label", "Karya Saya")}</p>
              <h1 className="section-title reveal" style={{ fontSize: "clamp(2rem,5vw,3.5rem)", marginBottom: "0.5rem" }}>
                {d("nav_projects", "Proyek")}
              </h1>
              <div className="accent-line reveal" />
              <p className="reveal" style={{ color: "var(--text-muted)", maxWidth: "520px", lineHeight: 1.8, fontSize: "0.925rem" }}>
                {d(
                  "prj_hero_desc",
                  "Kumpulan proyek aplikasi web, backend API, dan desain antarmuka maupun visual yang saya kerjakan secara mandiri, bersama tim, maupun dalam kompetisi."
                )}
              </p>
            </div>
          </div>
        </section>

        {/* ========== CATEGORY FILTER ========== */}
        <section id="projects-filter-bar" className="projects-filter-bar">
          <div className="container">
            <div className="projects-filter-inner">
              <div id="filter-bar" ref={filterBarRef} className="projects-filter-pills mobile-snap-pills sliding-pill-group">
                <span ref={filterPillSliderRef} className="filter-pill-slider" aria-hidden="true" />
                {pills.map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => handleSelectTrack(pill.id)}
                    className={`filter-pill ${filter === pill.id ? "active" : ""}`}
                    aria-pressed={filter === pill.id}
                  >
                    <span>{d(pill.key, pill.fallback)}</span>
                    <span className="filter-pill-count tabular-num">{pill.count}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="projects-dock-rail" aria-hidden="true">
            <span className="projects-dock-rail-fill" data-pin-progress="" />
          </div>
        </section>

        {/* ========== DUAL-TRACK STUDIO SHOWCASE ========== */}
        {(() => {
          const webAppList = filteredProjects.filter((p) => getProjectTrack(p) === "webapp");
          const designListAll = filteredProjects.filter((p) => getProjectTrack(p) === "design");
          const visibleDesignInAll =
            designSub === "all"
              ? designListAll
              : designListAll.filter((p) => getDesignTool(p) === designSub);

          const renderDesignSubChips = () => (
            <div
              className="proj-subfilter-row"
              role="group"
              aria-label={t({ id: "Filter kategori desain", en: "Design discipline filter" })}
            >
              {designSubPills.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setDesignSub(sub.id)}
                  className={`proj-subfilter-chip ${designSub === sub.id ? "active" : ""}`}
                  aria-pressed={designSub === sub.id}
                >
                  <span>{sub.label}</span>
                  <span className="proj-subfilter-count tabular-num">{sub.count}</span>
                </button>
              ))}
            </div>
          );

          return (
            <section
              className="section-pad pinned-section-shell"
              data-pinned-section="projects-catalog"
              data-pin-dock-target="projects-filter-bar"
            >
              <div className="container">
                <h2 className="sr-only">
                  {t({ id: "Daftar Proyek", en: "Project Catalog" })}
                </h2>

                {filteredProjects.length === 0 ? (
                  <div id="projects-grid" className="proj-empty-state">
                    <p style={{ marginBottom: "1rem" }}>
                      {t({ id: "Tidak ada proyek yang ditemukan.", en: "No matching projects found." })}
                    </p>
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => {
                        setFilter("all");
                        setDesignSub("all");
                      }}
                    >
                      {t({ id: "Reset Filter", en: "Reset Filters" })}
                    </button>
                  </div>
                ) : filter === "all" ? (
                  <div id="projects-grid" className="proj-dual-track-wrap">
                    {/* ── TRACK 01: WEB APP & ENGINEERING ── */}
                    <div className="proj-track-block">
                      <div className="proj-track-header" data-parallax-emerge="" data-emerge-y="30">
                        <div className="proj-track-title-group">
                          <div className="proj-track-eyebrow">
                            <span className="proj-track-num">01</span>
                            <span className="proj-track-sep" aria-hidden="true">/</span>
                            <span>{t({ id: "PEMROGRAMAN & WEB APP", en: "WEB APP & ENGINEERING" })}</span>
                            <span className="proj-track-count-pill tabular-num">
                              {String(webAppList.length).padStart(2, "0")}{" "}
                              {t({ id: "Proyek", en: "Apps" })}
                            </span>
                          </div>
                          <h2 className="proj-track-heading">
                            {t({ id: "Aplikasi Web & Sistem", en: "Web Applications & Systems" })}
                          </h2>
                          <p className="proj-track-sub">
                            {t({
                              id: "Aplikasi web full-stack, integrasi REST API, database relasional, dan PWA yang siap digunakan.",
                              en: "Full-stack web apps, REST API integrations, relational databases, and production-ready PWAs.",
                            })}
                          </p>
                        </div>

                        <button
                          type="button"
                          className="proj-track-focus-btn"
                          onClick={() => handleSelectTrack("webapp")}
                        >
                          <CascadeText text={t({ id: "Fokus Web App", en: "Only Web Apps" })} variant="tight" />
                          <span aria-hidden="true">→</span>
                        </button>
                      </div>

                      {/* Flagship Spotlight Row */}
                      {webAppList[0] && (
                        <div className="proj-spotlight-slot">
                          <ProjectShowcaseCard
                            key={`spot-${webAppList[0].id}`}
                            project={webAppList[0]}
                            variant="spotlight"
                            index={0}
                            eagerImage
                            onQuickPreview={setSelectedProject}
                          />
                        </div>
                      )}

                      {/* Remaining Web App Cards */}
                      <div className="proj-webapp-grid">
                        {webAppList.slice(1).map((p, idx) => (
                          <ProjectShowcaseCard
                            key={`web-${p.id}`}
                            project={p}
                            variant="webapp"
                            index={idx + 1}
                            eagerImage={idx < 2}
                            onQuickPreview={setSelectedProject}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Architectural Divider */}
                    <div className="proj-track-divider" aria-hidden="true">
                      <span className="proj-track-divider-line" />
                      <span className="proj-track-divider-node" />
                      <span className="proj-track-divider-line" />
                    </div>

                    {/* ── TRACK 02: UI/UX & VISUAL DESIGN ── */}
                    <div className="proj-track-block">
                      <div className="proj-track-header" data-parallax-emerge="" data-emerge-y="30">
                        <div className="proj-track-title-group">
                          <div className="proj-track-eyebrow proj-eyebrow-design">
                            <span className="proj-track-num">02</span>
                            <span className="proj-track-sep" aria-hidden="true">/</span>
                            <span>{t({ id: "UI/UX & DESAIN VISUAL", en: "UI/UX & VISUAL DESIGN" })}</span>
                            <span className="proj-track-count-pill tabular-num">
                              {String(visibleDesignInAll.length).padStart(2, "0")}{" "}
                              {t({ id: "Karya", en: "Works" })}
                            </span>
                          </div>
                          <h2 className="proj-track-heading">
                            {t({ id: "Galeri Desain & Prototipe", en: "Design & Prototype Studio" })}
                          </h2>
                          <p className="proj-track-sub">
                            {t({
                              id: "Prototipe interaktif Figma, sistem desain produk digital, serta poster, infografis, dan sertifikat acara.",
                              en: "Interactive Figma prototypes, digital product design systems, plus event posters, infographics, and certificates.",
                            })}
                          </p>
                        </div>

                        {renderDesignSubChips()}
                      </div>

                      <div className="proj-design-grid">
                        {visibleDesignInAll.map((p, idx) => (
                          <ProjectShowcaseCard
                            key={`des-${designSub}-${p.id}`}
                            project={p}
                            variant="design"
                            index={idx}
                            onQuickPreview={setSelectedProject}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ) : filter === "webapp" ? (
                  <div id="projects-grid" className="proj-dual-track-wrap">
                    <div className="proj-track-block">
                      <div className="proj-track-header" data-parallax-emerge="" data-emerge-y="30">
                        <div className="proj-track-title-group">
                          <div className="proj-track-eyebrow">
                            <span className="proj-track-num">01</span>
                            <span className="proj-track-sep" aria-hidden="true">/</span>
                            <span>{t({ id: "PEMROGRAMAN & WEB APP", en: "WEB APP & ENGINEERING" })}</span>
                            <span className="proj-track-count-pill tabular-num">
                              {String(filteredProjects.length).padStart(2, "0")}{" "}
                              {t({ id: "Proyek", en: "Apps" })}
                            </span>
                          </div>
                          <h2 className="proj-track-heading">
                            {t({ id: "Aplikasi Web & Sistem", en: "Web Applications & Systems" })}
                          </h2>
                        </div>
                      </div>

                      <div className="proj-spotlight-slot">
                        <ProjectShowcaseCard
                          key={`spot-only-${filteredProjects[0].id}`}
                          project={filteredProjects[0]}
                          variant="spotlight"
                          index={0}
                          eagerImage
                          onQuickPreview={setSelectedProject}
                        />
                      </div>
                      <div className="proj-webapp-grid">
                        {filteredProjects.slice(1).map((p, idx) => (
                          <ProjectShowcaseCard
                            key={`web-only-${p.id}`}
                            project={p}
                            variant="webapp"
                            index={idx + 1}
                            eagerImage={idx < 2}
                            onQuickPreview={setSelectedProject}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div id="projects-grid" className="proj-dual-track-wrap">
                    <div className="proj-track-block">
                      <div className="proj-track-header" data-parallax-emerge="" data-emerge-y="30">
                        <div className="proj-track-title-group">
                          <div className="proj-track-eyebrow proj-eyebrow-design">
                            <span className="proj-track-num">02</span>
                            <span className="proj-track-sep" aria-hidden="true">/</span>
                            <span>{t({ id: "UI/UX & DESAIN VISUAL", en: "UI/UX & VISUAL DESIGN" })}</span>
                            <span className="proj-track-count-pill tabular-num">
                              {String(filteredProjects.length).padStart(2, "0")}{" "}
                              {t({ id: "Karya", en: "Works" })}
                            </span>
                          </div>
                          <h2 className="proj-track-heading">
                            {t({ id: "Galeri Desain & Prototipe", en: "Design & Prototype Studio" })}
                          </h2>
                        </div>

                        {renderDesignSubChips()}
                      </div>

                      <div className="proj-design-grid">
                        {filteredProjects.map((p, idx) => (
                          <ProjectShowcaseCard
                            key={`des-only-${designSub}-${p.id}`}
                            project={p}
                            variant="design"
                            index={idx}
                            eagerImage={idx < 3}
                            onQuickPreview={setSelectedProject}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>
          );
        })()}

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
                  <GitHubIcon size={20} />
                  <span>{d("prj_view_github", "Lihat GitHub Repository")}</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ========== PROJECT MODAL (Portaled to document.body so Navbar never overlaps!) ========== */}
      {mounted &&
        createPortal(
          <div
            ref={modalOverlayRef}
            id="project-modal"
            data-lenis-prevent
            className={selectedProject ? "open" : ""}
            role={selectedProject ? "dialog" : undefined}
            aria-modal={selectedProject ? true : undefined}
            aria-hidden={!selectedProject}
            aria-label={t({ id: "Detail proyek", en: "Project details" })}
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedProject(null);
            }}
          >
            <div id="modal-box" ref={modalBoxRef}>
              {selectedProject && (() => {
                const p = selectedProject;
                const hasDemo = isSafeExternalUrl(p.demo);
                const hasGithub = isSafeExternalUrl(p.github);
                const isGitLab = hasGithub && p.github.includes("gitlab");
                const statusClass = getProjectStatusClass(p.status);
                const categoryLabel = PROJECT_CATEGORY_LABELS[p.category] || "Project";
                const projectSlug = getProjectSlug(p);

                return (
                  <>
                    <div className="modal-sheet-handle" data-sheet-handle="" aria-hidden="true">
                      <span className="sheet-grab-pill" />
                    </div>
                    <div className="modal-img-header skel-media">
                      <Image
                        src={p.image}
                        alt={t(p.title)}
                        fill
                        quality={75}
                        sizes="(max-width: 768px) 100vw, 760px"
                        style={{ objectFit: "cover" }}
                        onLoad={(e) => e.currentTarget.parentElement?.setAttribute("data-loaded", "true")}
                      />
                      <span className="modal-category-chip">{categoryLabel}</span>
                      <span className="modal-year-chip">{p.year}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedProject(null)}
                        className="modal-close-btn"
                        aria-label={t({ id: "Tutup modal", en: "Close modal" })}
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
                        <span className={`status-badge ${statusClass}`}>
                          {t(p.status)}
                        </span>
                      </div>

                      {p.role && (
                        <div className="modal-stagger" style={{ marginBottom: "0.9rem" }}>
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "8px",
                              padding: "6px 12px",
                              borderRadius: "10px",
                              background: "rgba(var(--accent-rgb), 0.08)",
                              border: "1px solid rgba(var(--accent-rgb), 0.25)",
                              fontSize: "0.78rem",
                              fontWeight: 600,
                              color: "var(--text)",
                            }}
                          >
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--accent)", fontWeight: 700, whiteSpace: "nowrap", flexShrink: 0 }}>
                              {t({ id: "Peran", en: "Role" })}
                            </span>
                            <span aria-hidden="true" style={{ width: "1px", height: "12px", background: "rgba(var(--accent-rgb), 0.35)", flexShrink: 0 }} />
                            <span>{t(p.role)}</span>
                          </span>
                        </div>
                      )}

                      <p className="modal-stagger modal-desc">{t(p.desc)}</p>

                      {p.challenge && (
                        <div
                          className="modal-stagger"
                          style={{
                            marginBottom: "1.4rem",
                            padding: "0.95rem 1.1rem",
                            borderRadius: "12px",
                            background: "rgba(255,255,255,0.03)",
                            border: "1px solid rgba(255,255,255,0.08)",
                            borderLeft: "3px solid var(--accent)",
                          }}
                        >
                          <div className="modal-section-label" style={{ marginBottom: "0.45rem" }}>
                            {t({ id: "Tantangan & Solusi Teknis", en: "Technical Challenge & Solution" })}
                          </div>
                          <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--text-muted)", lineHeight: 1.7 }}>
                            {t(p.challenge)}
                          </p>
                        </div>
                      )}

                      {isSafeEmbedUrl(p.embed) && (
                        <div className="modal-stagger" style={{ marginBottom: "1.4rem" }}>
                          <div className="modal-section-label">{t({ id: "Pratinjau Interaktif", en: "Interactive Preview" })}</div>
                          <div className="embed-iframe-frame" style={{ position: "relative", width: "100%", paddingBottom: "56.25%", height: 0, overflow: "hidden", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.1)", background: "#070b13", boxShadow: "0 12px 40px rgba(0,0,0,0.55)" }}>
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
                        <Link
                          href={`/projects/${projectSlug}`}
                          onClick={() => setSelectedProject(null)}
                          className="btn-ghost modal-case-study-link"
                          style={{ flex: "1 1 100%", justifyContent: "center" }}
                        >
                          <span>{t({ id: "Buka Studi Kasus Penuh", en: "Open Full Case Study" })}</span>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                            <path d="M5 12h14M12 5l7 7-7 7" />
                          </svg>
                        </Link>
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
                            {isGitLab ? (
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path d="M23.955 13.587l-1.342-4.135-2.664-8.189c-.135-.423-.73-.423-.867 0L16.418 9.45H7.582L4.918 1.263c-.137-.423-.73-.423-.867 0L1.387 9.452.045 13.587c-.121.38.016.795.344 1.033l11.611 8.442 11.611-8.442c.328-.238.465-.653.344-1.033z" />
                              </svg>
                            ) : (
                              <GitHubIcon size={14} />
                            )}
                            {isGitLab ? t({ id: "Lihat GitLab", en: "View GitLab" }) : t({ id: "Lihat GitHub", en: "View GitHub" })}
                          </a>
                        ) : !(p.category === "ui" || p.embed) ? (
                          <button
                            type="button"
                            disabled
                            style={{ flex: 1, justifyContent: "center", padding: "0.6rem 1rem", borderRadius: "10px", border: "1px dashed rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.02)", color: "var(--text-dim)", fontSize: "0.875rem", cursor: "not-allowed", display: "flex", alignItems: "center", gap: "6px" }}
                          >
                            {t({ id: "Repositori Privat", en: "Private Repository" })}
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

