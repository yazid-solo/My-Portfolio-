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
  getProjectTrack,
  isSafeEmbedUrl,
  isSafeExternalUrl,
  type DesignSubTrack,
} from "@/lib/projectSlug";
import { ChevronDownIcon, GitHubIcon } from "@/components/Icons";
import DropdownMenu from "@/components/ui/DropdownMenu";
import HorizontalScrollExhibition from "@/components/ui/HorizontalScrollExhibition";
import DepthStageBackdrop from "@/components/ui/DepthStageBackdrop";
import ProjectShowcaseCard from "@/components/projects/ProjectShowcaseCard";
import type { ProjectItem } from "@/types/portfolio";

type ProjectSortMode = "featured" | "newest" | "oldest" | "alpha";
type ProjectFilterMode = "all" | "webapp" | "design";

function parseProjectYear(raw?: string, bound: "max" | "min" = "max"): number {
  const matches = String(raw || "").match(/\d{4}/g);
  if (!matches || matches.length === 0) return 0;
  const nums = matches.map(Number);
  return bound === "max" ? Math.max(...nums) : Math.min(...nums);
}

export default function ProjectsClient() {
  const { d, t, lang } = usePortfolio();
  const [filter, setFilter] = useState<ProjectFilterMode>("all");
  const [designSub, setDesignSub] = useState<DesignSubTrack>("all");
  const [sortBy, setSortBy] = useState<ProjectSortMode>("featured");
  const [viewMode, setViewMode] = useState<"grid" | "gallery">("grid");
  const [search, setSearch] = useState<string>("");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [mounted, setMounted] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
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

  const trimmedQuery = search.trim();

  const filteredProjects = useMemo(() => {
    const q = trimmedQuery.toLowerCase();
    const byTrack = PROJECTS.filter((p) => {
      const track = getProjectTrack(p);
      if (filter === "webapp") return track === "webapp";
      if (filter === "design") {
        if (track !== "design") return false;
        if (designSub !== "all") return getDesignTool(p) === designSub;
        return true;
      }
      return true;
    });

    const compareBySort = (a: ProjectItem, b: ProjectItem): number => {
      if (sortBy === "newest") {
        const diff = parseProjectYear(b.year, "max") - parseProjectYear(a.year, "max");
        if (diff !== 0) return diff;
      } else if (sortBy === "oldest") {
        const diff = parseProjectYear(a.year, "min") - parseProjectYear(b.year, "min");
        if (diff !== 0) return diff;
      } else if (sortBy === "alpha") {
        return t(a.title).localeCompare(t(b.title), undefined, { sensitivity: "base" });
      }
      return 0;
    };

    if (!q) {
      return sortBy === "featured" ? byTrack : [...byTrack].sort(compareBySort);
    }

    const scored = byTrack
      .map((p) => {
        const title = t(p.title).toLowerCase();
        const titleWords = title.split(/[\s:/_-]+/).filter(Boolean);
        const tags = p.tags.map((tag) => t(tag).toLowerCase());
        const tagWords = tags.flatMap((tg) => tg.split(/[\s./_-]+/).filter(Boolean));
        const categoryLabel = (PROJECT_CATEGORY_LABELS[p.category] || "").toLowerCase();
        const trackKeywords = getProjectTrack(p) === "design" ? "desain design ui ux" : "webapp pemrograman web app";
        const year = String(p.year || "").toLowerCase();
        const desc = t(p.desc).toLowerCase();
        const roleText = p.role ? t(p.role).toLowerCase() : "";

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
          else if (
            tags.some((tg) => tg.includes(q)) ||
            categoryLabel.includes(q) ||
            trackKeywords.includes(q) ||
            year.includes(q) ||
            roleText.includes(q)
          ) {
            score = 40;
          } else if (desc.includes(q)) {
            score = 20;
          }
        }
        return { project: p, score };
      })
      .filter((item) => item.score > 0);

    scored.sort((a, b) => b.score - a.score || compareBySort(a.project, b.project));
    return scored.map((item) => item.project);
  }, [filter, designSub, sortBy, trimmedQuery, t]);

  // Re-trigger fresh staggered entrance & horizontal/pinned recalculation on filter/sort/view changes
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("portfolio:dom-updated", { detail: { resetVisible: false } })
    );
  }, [filter, designSub, sortBy, search, viewMode]);

  const sortLabels: Record<ProjectSortMode, string> = {
    featured: t({ id: "Unggulan", en: "Featured" }),
    newest: t({ id: "Terbaru", en: "Newest" }),
    oldest: t({ id: "Terlama", en: "Oldest" }),
    alpha: t({ id: "Judul A-Z", en: "Title A-Z" }),
  };

  const sortOptions = [
    {
      id: "featured",
      label: sortLabels.featured,
      description: t({ id: "Urutan pilihan kurasi", en: "Curated showcase order" }),
      active: sortBy === "featured",
      onSelect: () => setSortBy("featured"),
    },
    {
      id: "newest",
      label: sortLabels.newest,
      description: t({ id: "Tahun pengerjaan terbaru", en: "Latest project year first" }),
      active: sortBy === "newest",
      onSelect: () => setSortBy("newest"),
    },
    {
      id: "oldest",
      label: sortLabels.oldest,
      description: t({ id: "Urutan kronologis awal", en: "Earliest project year first" }),
      active: sortBy === "oldest",
      onSelect: () => setSortBy("oldest"),
    },
    {
      id: "alpha",
      label: sortLabels.alpha,
      description: t({ id: "Urutkan berdasarkan abjad", en: "Alphabetical by title" }),
      active: sortBy === "alpha",
      onSelect: () => setSortBy("alpha"),
    },
  ];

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
                  "Kumpulan proyek web, desain antarmuka, dan mini app yang saya kerjakan, baik secara mandiri, bersama tim, maupun dalam kompetisi."
                )}
              </p>
            </div>
          </div>
        </section>

        {/* ========== FILTER & SEARCH ========== */}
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

              <div className="projects-tools-group">
                <div className="premium-search-wrapper" style={{ position: "relative", display: "flex", alignItems: "center", gap: "0.5rem", zIndex: 10 }}>
                  <input
                    ref={searchInputRef}
                    id="project-search"
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={d("prj_search_placeholder", "Search here...")}
                    className="premium-search-input"
                    aria-label={t({ id: "Cari proyek", en: "Search projects" })}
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

                <DropdownMenu
                  triggerId="projects-sort-btn"
                  menuId="projects-sort-dropdown"
                  ariaLabel={t({ id: "Urutkan daftar proyek", en: "Sort projects" })}
                  triggerClassName="dd4d-pill-trigger"
                  heading={t({ id: "Urutkan Proyek", en: "Sort Projects" })}
                  align="right"
                  minWidth={232}
                  options={sortOptions}
                  renderTrigger={() => (
                    <>
                      <span className="dd4d-trigger-lead">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M3 6h18" />
                          <path d="M7 12h10" />
                          <path d="M10 18h4" />
                        </svg>
                        <span className="dd4d-trigger-kicker">{t({ id: "Urut:", en: "Sort:" })}</span>
                        <span className="dd4d-trigger-value">{sortLabels[sortBy]}</span>
                      </span>
                      <ChevronDownIcon size={13} className="dd4d-chevron" />
                    </>
                  )}
                />

                <div
                  className="view-mode-switch"
                  role="group"
                  aria-label={t({ id: "Mode tampilan katalog proyek", en: "Project catalog display mode" })}
                >
                  <button
                    type="button"
                    className={`view-mode-btn ${viewMode === "grid" ? "active" : ""}`}
                    aria-pressed={viewMode === "grid"}
                    onClick={() => setViewMode("grid")}
                  >
                    Grid
                  </button>
                  <button
                    type="button"
                    className={`view-mode-btn ${viewMode === "gallery" ? "active" : ""}`}
                    aria-pressed={viewMode === "gallery"}
                    onClick={() => setViewMode("gallery")}
                  >
                    {t({ id: "Galeri", en: "Reel" })}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="projects-dock-rail" aria-hidden="true">
            <span className="projects-dock-rail-fill" data-pin-progress="" />
          </div>
        </section>

        {/* ========== DUAL-TRACK STUDIO SHOWCASE (Grid or 4D Horizontal Reel) ========== */}
        {(() => {
          const isCuratedDualTrack =
            viewMode === "grid" && filter === "all" && !trimmedQuery && sortBy === "featured";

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

          if (viewMode === "gallery" && filteredProjects.length > 0) {
            return (
              <HorizontalScrollExhibition
                sectionKey="projects-reel"
                trackId="projects-grid"
                cardWidth="compact"
                itemCount={filteredProjects.length}
                eyebrow={
                  <p className="section-label" style={{ marginBottom: "0.35rem" }}>
                    {t({ id: "Pameran Horizontal", en: "Horizontal Reel" })}
                  </p>
                }
                title={
                  <h2 className="section-title" style={{ fontSize: "clamp(1.5rem, 3vw, 2.2rem)", marginBottom: 0 }}>
                    {t({
                      id: `${filteredProjects.length} Proyek Terkurasi`,
                      en: `${filteredProjects.length} Curated Projects`,
                    })}
                  </h2>
                }
                hintDesktop={t({ id: "Gulir untuk menelusuri proyek horizontal", en: "Scroll to glide through projects" })}
                hintMobile={t({ id: "Geser menyamping untuk melihat proyek", en: "Swipe sideways to browse projects" })}
                prevAriaLabel={t({ id: "Proyek sebelumnya", en: "Previous project" })}
                nextAriaLabel={t({ id: "Proyek berikutnya", en: "Next project" })}
              >
                {filteredProjects.map((p, idx) => (
                  <ProjectShowcaseCard
                    key={`reel-${filter}-${designSub}-${sortBy}-${p.id}`}
                    project={p}
                    variant={getProjectTrack(p) === "design" ? "design" : "webapp"}
                    index={idx}
                    eagerImage={idx < 3}
                    isHorizontal
                    onQuickPreview={setSelectedProject}
                  />
                ))}
              </HorizontalScrollExhibition>
            );
          }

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

                {trimmedQuery && (
                  <div aria-live="polite" className="proj-search-banner">
                    <span>
                      {t({
                        id: `Menampilkan ${filteredProjects.length} proyek untuk "${trimmedQuery}"`,
                        en: `Showing ${filteredProjects.length} projects for "${trimmedQuery}"`,
                      })}
                    </span>
                    <button
                      type="button"
                      className="action-chip-link proj-search-reset"
                      onClick={() => {
                        setSearch("");
                        searchInputRef.current?.focus();
                      }}
                    >
                      {t({ id: "Reset", en: "Clear" })}
                    </button>
                  </div>
                )}

                {filteredProjects.length === 0 ? (
                  <div id="projects-grid" className="proj-empty-state">
                    <p style={{ marginBottom: "1rem" }}>
                      {t({ id: "Tidak ada proyek yang ditemukan.", en: "No matching projects found." })}
                    </p>
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => {
                        setSearch("");
                        setFilter("all");
                        setDesignSub("all");
                        searchInputRef.current?.focus();
                      }}
                    >
                      {t({ id: "Reset Filter & Pencarian", en: "Reset Filters & Search" })}
                    </button>
                  </div>
                ) : isCuratedDualTrack ? (
                  <div id="projects-grid" className="proj-dual-track-wrap">
                    {/* ── TRACK 01: WEB APP & ENGINEERING (8) ── */}
                    <div className="proj-track-block">
                      <div className="proj-track-header">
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
                          <span>{t({ id: "Fokus Web App", en: "Only Web Apps" })}</span>
                          <span aria-hidden="true">→</span>
                        </button>
                      </div>

                      {/* Flagship Spotlight Row (CatatResik) */}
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

                      {/* Remaining 7 Web App Cards */}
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

                    {/* ── TRACK 02: UI/UX & VISUAL DESIGN (7) ── */}
                    <div className="proj-track-block">
                      <div className="proj-track-header">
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
                      <div className="proj-track-header">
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

                      {!trimmedQuery && sortBy === "featured" && filteredProjects[0]?.id === 15 ? (
                        <>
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
                                key={`web-only-${sortBy}-${p.id}`}
                                project={p}
                                variant="webapp"
                                index={idx + 1}
                                eagerImage={idx < 2}
                                onQuickPreview={setSelectedProject}
                              />
                            ))}
                          </div>
                        </>
                      ) : (
                        <div className="proj-webapp-grid">
                          {filteredProjects.map((p, idx) => (
                            <ProjectShowcaseCard
                              key={`web-flat-${sortBy}-${p.id}`}
                              project={p}
                              variant="webapp"
                              index={idx}
                              eagerImage={idx < 3}
                              onQuickPreview={setSelectedProject}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ) : filter === "design" ? (
                  <div id="projects-grid" className="proj-dual-track-wrap">
                    <div className="proj-track-block">
                      <div className="proj-track-header">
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
                            key={`des-only-${designSub}-${sortBy}-${p.id}`}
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
                ) : (
                  <div id="projects-grid" className="proj-webapp-grid">
                    {filteredProjects.map((p, idx) => (
                      <ProjectShowcaseCard
                        key={`search-${filter}-${sortBy}-${p.id}`}
                        project={p}
                        variant={getProjectTrack(p) === "design" ? "design" : "webapp"}
                        index={idx}
                        eagerImage={idx < 3}
                        onQuickPreview={setSelectedProject}
                      />
                    ))}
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
                const isDone = (typeof p.status === "object" ? p.status.id : p.status) === "Selesai";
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
                        <span className={`status-badge ${isDone ? "status-done" : "status-wip"}`}>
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

