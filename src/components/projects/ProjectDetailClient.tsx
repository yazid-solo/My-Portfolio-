"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePortfolio } from "@/context/PortfolioContext";
import {
  PROJECT_CATEGORY_LABELS,
  SITE_BASE_URL,
  findProjectBySlug,
  formatDisplayHost,
  getAdjacentProjects,
  getProjectSlug,
  getProjectStatusClass,
  isSafeEmbedUrl,
  isSafeExternalUrl,
} from "@/lib/projectSlug";
import { GitHubIcon, ZoomInIcon } from "@/components/Icons";
import CopyButton from "@/components/ui/CopyButton";
import DepthStageBackdrop from "@/components/ui/DepthStageBackdrop";
import CascadeText from "@/components/ui/CascadeText";

interface ProjectDetailClientProps {
  slug: string;
}

export default function ProjectDetailClient({ slug }: ProjectDetailClientProps) {
  const { t, openImageModal } = usePortfolio();
  const [deviceMode, setDeviceMode] = useState<"desktop" | "mobile">("desktop");

  const project = findProjectBySlug(slug);
  if (!project) return null;

  const { prev, next, index } = getAdjacentProjects(slug);
  const titleText = t(project.title);
  const descText = t(project.desc);
  const categoryLabel = PROJECT_CATEGORY_LABELS[project.category] || "Project";
  const statusClass = getProjectStatusClass(project.status);
  const hasDemo = isSafeExternalUrl(project.demo);
  const hasGithub = isSafeExternalUrl(project.github);
  const hasEmbed = isSafeEmbedUrl(project.embed);
  const isGitLab = hasGithub && project.github.includes("gitlab");
  const isInteractiveWeb = project.category === "web" || project.category === "fullstack" || project.category === "mini";
  const displayHost =
    formatDisplayHost(project.demo) ||
    (hasEmbed && project.embed?.includes("figma.com")
      ? "figma.com / interactive-prototype"
      : hasEmbed && project.embed?.includes("canva.com")
        ? "canva.com / visual-canvas"
        : `portfolio-yazid-ardani.vercel.app/projects/${slug}`);

  const canonicalUrl = `${SITE_BASE_URL}/projects/${slug}`;
  const caseNumber = String(index + 1).padStart(2, "0");

  return (
    <main id="main-content">
      {/* ========== CASE STUDY 4-LAYER DEPTH HERO HEADER ========== */}
      <section className="cs-detail-hero depth-stage-shell" data-depth-stage="case">
        <DepthStageBackdrop
          watermark={caseNumber}
          watermarkSub={`CASE · ${categoryLabel.toUpperCase()}`}
          align="right"
          coverImage={project.image}
          nextBg="bg"
        />
        <div
          className="glow-blob"
          aria-hidden="true"
          data-parallax="-0.18"
          data-parallax-x="-0.04"
          data-parallax-max="36"
          data-parallax-origin="top"
          data-parallax-scope="section"
          style={{ width: "480px", height: "480px", background: "rgba(var(--accent-rgb),0.075)", top: "-160px", left: "-120px" }}
        />
        <div
          className="glow-blob"
          aria-hidden="true"
          data-parallax="-0.11"
          data-parallax-x="0.04"
          data-parallax-max="28"
          data-parallax-origin="top"
          data-parallax-scope="section"
          style={{ width: "320px", height: "320px", background: "rgba(139,92,246,0.06)", bottom: "-120px", right: "-70px" }}
        />

        <div className="container depth-stage-container">
          <div className="robot-dock-anchor robot-dock-project-detail" data-robot-dock="project-detail" aria-hidden="true" />

          {/* Breadcrumb + Back Link */}
          <nav className="cs-breadcrumb reveal depth-fg-elevated" aria-label={t({ id: "Navigasi halaman", en: "Breadcrumb" })}>
            <Link href="/projects" className="cs-back-pill">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              <span>{t({ id: "Semua Proyek", en: "All Projects" })}</span>
            </Link>
            <span className="cs-crumb-sep" aria-hidden="true">/</span>
            <span className="cs-crumb-current">{titleText}</span>
          </nav>

          {/* Layer 3: Editorial Meta Badges + Case Title (sinks smoothly behind Layer 4 horizon & browser frame) */}
          <div className="cs-hero-copy" data-depth-layer="3" data-depth-y="0.16" data-depth-fade="0.28">
            <div className="cs-meta-chips reveal">
              <span className="cs-case-num">CASE · {caseNumber}</span>
              <span className="cs-cat-pill">{categoryLabel}</span>
              <span className="cs-year-pill">{project.year}</span>
              <span className={`status-badge ${statusClass}`}>
                {t(project.status)}
              </span>
            </div>

            <h1 className="cs-detail-title reveal">{titleText}</h1>
            <div className="accent-line reveal" />

            {project.role && (
              <div className="cs-role-pill reveal">
                <span className="cs-role-kicker">{t({ id: "Peran", en: "Role" })}</span>
                <span className="cs-role-sep" aria-hidden="true" />
                <span className="cs-role-val">{t(project.role)}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ========== 3D/4D BROWSER & DEVICE PREVIEW STAGE ========== */}
      <section className="cs-stage-section">
        <div className="container">
          <div
            className="cs-browser-frame glass-card reveal"
            data-parallax="0.045"
            data-parallax-max="16"
            data-parallax-origin="top"
            data-parallax-scope="section"
            data-parallax-desktop=""
          >
            {/* Crafted Dark Studio Window Bar */}
            <div className="cs-browser-chrome">
              <div className="cs-browser-dots" aria-hidden="true">
                <span className="cs-dot cs-dot-close" />
                <span className="cs-dot cs-dot-min" />
                <span className="cs-dot cs-dot-max" />
              </div>

              <div className="cs-browser-address" title={displayHost}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <span className="cs-address-text">{displayHost}</span>
              </div>

              <div className="cs-browser-controls">
                {isInteractiveWeb && (
                  <div
                    className="cs-device-toggle"
                    role="group"
                    aria-label={t({ id: "Mode bingkai pratinjau", en: "Preview frame mode" })}
                  >
                    <button
                      type="button"
                      className={`cs-device-btn ${deviceMode === "desktop" ? "active" : ""}`}
                      aria-pressed={deviceMode === "desktop"}
                      onClick={() => setDeviceMode("desktop")}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <rect x="2" y="3" width="20" height="14" rx="2" />
                        <line x1="8" y1="21" x2="16" y2="21" />
                        <line x1="12" y1="17" x2="12" y2="21" />
                      </svg>
                      <span>Desktop</span>
                    </button>
                    <button
                      type="button"
                      className={`cs-device-btn ${deviceMode === "mobile" ? "active" : ""}`}
                      aria-pressed={deviceMode === "mobile"}
                      onClick={() => setDeviceMode("mobile")}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <rect x="6" y="2" width="12" height="20" rx="2.5" />
                        <line x1="12" y1="18" x2="12.01" y2="18" />
                      </svg>
                      <span>Mobile</span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  className="cs-zoom-trigger"
                  onClick={() => openImageModal(project.image)}
                  aria-label={t({
                    id: `Perbesar pratinjau ${titleText}`,
                    en: `Zoom preview for ${titleText}`,
                  })}
                >
                  <ZoomInIcon size={14} />
                  <span>{t({ id: "Perbesar", en: "Zoom" })}</span>
                </button>
              </div>
            </div>

            {/* Viewport Surface (Desktop Widescreen or Sleek Mobile Bezel Mockup) */}
            <div className={`cs-browser-viewport ${deviceMode === "mobile" && isInteractiveWeb ? "is-mobile-frame" : ""}`.trim()}>
              {deviceMode === "mobile" && isInteractiveWeb ? (
                <div className="cs-mobile-mockup-stage">
                  <div className="cs-phone-chassis">
                    <div className="cs-phone-notch" aria-hidden="true" />
                    <div className="cs-phone-url-bar" aria-hidden="true">{displayHost}</div>
                    <button
                      type="button"
                      className="cs-phone-screen skel-media"
                      onClick={() => openImageModal(project.image)}
                      aria-label={t({
                        id: `Buka pratinjau penuh ${titleText}`,
                        en: `Open full preview of ${titleText}`,
                      })}
                    >
                      <Image
                        src={project.image}
                        alt={titleText}
                        fill
                        quality={75}
                        preload
                        fetchPriority="high"
                        sizes="(max-width: 640px) 84vw, 320px"
                        style={{ objectFit: "contain", padding: "8px" }}
                        onLoad={(e) => e.currentTarget.parentElement?.setAttribute("data-loaded", "true")}
                      />
                    </button>
                    <div className="cs-phone-home-bar" aria-hidden="true" />
                  </div>
                  <div className="cs-mobile-mockup-aside">
                    <span className="cs-aside-eyebrow">
                      {t({ id: "Desain Responsif", en: "Responsive Viewport" })}
                    </span>
                    <h2 className="cs-aside-heading">{titleText}</h2>
                    <p className="cs-aside-desc">
                      {t({
                        id: "Antarmuka dirancang agar tetap rapi pada layar ponsel maupun desktop. Klik layar pratinjau untuk memperbesar gambar hingga 2x.",
                        en: "Built to remain crisp and structured across phone and desktop viewports. Click the device screen to inspect at 2x zoom.",
                      })}
                    </p>
                    {hasDemo && (
                      <a
                        href={project.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary"
                        style={{ alignSelf: "flex-start" }}
                      >
                        <CascadeText text={t({ id: "Buka Aplikasi Langsung", en: "Open Live App" })} variant="ui" />
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                          <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                          <polyline points="15 3 21 3 21 9" />
                          <line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="cs-desktop-canvas skel-media"
                  onClick={() => openImageModal(project.image)}
                  aria-label={t({
                    id: `Buka gambar penuh ${titleText} di lightbox`,
                    en: `Open full screenshot of ${titleText} in lightbox`,
                  })}
                >
                  <Image
                    src={project.image}
                    alt={titleText}
                    fill
                    quality={75}
                    preload
                    fetchPriority="high"
                    sizes="(max-width: 768px) 94vw, 1120px"
                    style={{ objectFit: "cover", objectPosition: "center top" }}
                    onLoad={(e) => e.currentTarget.parentElement?.setAttribute("data-loaded", "true")}
                  />
                  <span className="cs-canvas-zoom-hint" aria-hidden="true">
                    <ZoomInIcon size={15} />
                    <span>{t({ id: "Klik untuk perbesar 2x", en: "Click for 2x zoom" })}</span>
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ========== CASE STUDY NARRATIVE & SPEC SIDEBAR ========== */}
      <section className="cs-body-section">
        <div className="container">
          <div className="cs-content-grid">
            {/* Main Editorial Column */}
            <div className="cs-narrative-col">
              {/* 01 · Overview */}
              <article className="cs-panel reveal">
                <div className="cs-panel-header">
                  <span className="cs-panel-index">01</span>
                  <h2 className="cs-panel-title">
                    {t({ id: "Ringkasan Proyek", en: "Project Overview" })}
                  </h2>
                </div>
                <p className="cs-panel-prose">{descText}</p>
              </article>

              {/* 02 · Technical Challenge & Solution */}
              {project.challenge && (
                <article className="cs-panel cs-challenge-panel reveal">
                  <div className="cs-panel-header">
                    <span className="cs-panel-index">02</span>
                    <h2 className="cs-panel-title">
                      {t({ id: "Tantangan & Solusi Teknis", en: "Technical Challenge & Solution" })}
                    </h2>
                  </div>
                  <p className="cs-panel-prose">{t(project.challenge)}</p>
                </article>
              )}

              {/* Interactive Figma / Canva Prototype */}
              {hasEmbed && (
                <article className="cs-panel reveal">
                  <div className="cs-panel-header">
                    <span className="cs-panel-index">{project.challenge ? "03" : "02"}</span>
                    <h2 className="cs-panel-title">
                      {t({ id: "Pratinjau Interaktif", en: "Interactive Prototype" })}
                    </h2>
                  </div>
                  <div className="cs-embed-wrap">
                    <iframe
                      src={project.embed}
                      title={`Interactive preview for ${titleText}`}
                      className="cs-embed-iframe"
                      sandbox="allow-scripts allow-same-origin allow-popups allow-presentation"
                      referrerPolicy="no-referrer"
                      allowFullScreen
                      loading="lazy"
                    />
                  </div>
                </article>
              )}

              {/* Key Features & Deliverables */}
              <article className="cs-panel reveal">
                <div className="cs-panel-header">
                  <span className="cs-panel-index">
                    {project.challenge && hasEmbed ? "04" : project.challenge || hasEmbed ? "03" : "02"}
                  </span>
                  <h2 className="cs-panel-title">
                    {t({ id: "Fitur & Cakupan Utama", en: "Key Features & Deliverables" })}
                  </h2>
                </div>
                <ol className="cs-feature-grid">
                  {project.features.map((feat, idx) => (
                    <li key={idx} className="cs-feature-card">
                      <span className="cs-feature-num" aria-hidden="true">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="cs-feature-text">{t(feat)}</span>
                    </li>
                  ))}
                </ol>
              </article>
            </div>

            {/* Sticky Technical Spec & Actions Sidebar */}
            <aside className="cs-sidebar-col" aria-label={t({ id: "Spesifikasi dan tautan proyek", en: "Project specifications and links" })}>
              <div className="cs-spec-card glass-card reveal">
                <div className="cs-spec-heading">
                  {t({ id: "Spesifikasi Proyek", en: "Project Specs" })}
                </div>

                <dl className="cs-spec-list">
                  <div className="cs-spec-row">
                    <dt>{t({ id: "Kategori", en: "Category" })}</dt>
                    <dd>{categoryLabel}</dd>
                  </div>
                  <div className="cs-spec-row">
                    <dt>{t({ id: "Tahun", en: "Year" })}</dt>
                    <dd className="cs-mono-val">{project.year}</dd>
                  </div>
                  <div className="cs-spec-row">
                    <dt>{t({ id: "Status", en: "Status" })}</dt>
                    <dd>{t(project.status)}</dd>
                  </div>
                  {project.role && (
                    <div className="cs-spec-row">
                      <dt>{t({ id: "Peran", en: "Role" })}</dt>
                      <dd>{t(project.role)}</dd>
                    </div>
                  )}
                </dl>

                <div className="cs-spec-divider" />

                <div className="cs-spec-subheading">Tech Stack</div>
                <div className="cs-stack-chips">
                  {project.tags.map((tag, idx) => (
                    <span key={idx} className="modal-tag">
                      {t(tag)}
                    </span>
                  ))}
                </div>

                <div className="cs-spec-divider" />

                {/* Action CTAs */}
                <div className="cs-action-stack">
                  {hasDemo && (
                    <a
                      href={project.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary cs-action-full"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                        <polyline points="15 3 21 3 21 9" />
                        <line x1="10" y1="14" x2="21" y2="3" />
                      </svg>
                      <CascadeText text="Live Demo" variant="ui" />
                    </a>
                  )}

                  {hasGithub && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost cs-action-full"
                    >
                      {isGitLab ? (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M23.955 13.587l-1.342-4.135-2.664-8.189c-.135-.423-.73-.423-.867 0L16.418 9.45H7.582L4.918 1.263c-.137-.423-.73-.423-.867 0L1.387 9.452.045 13.587c-.121.38.016.795.344 1.033l11.611 8.442 11.611-8.442c.328-.238.465-.653.344-1.033z" />
                        </svg>
                      ) : (
                        <GitHubIcon size={15} />
                      )}
                      <CascadeText
                        text={
                          isGitLab
                            ? t({ id: "Lihat Repositori GitLab", en: "View GitLab Repo" })
                            : t({ id: "Lihat Repositori GitHub", en: "View GitHub Repo" })
                        }
                        variant="ui"
                      />
                    </a>
                  )}

                  <CopyButton
                    value={canonicalUrl}
                    toastMessage={t({
                      id: "Tautan studi kasus tersalin",
                      en: "Case study link copied",
                    })}
                    ariaLabel={t({
                      id: `Salin tautan studi kasus ${titleText}`,
                      en: `Copy case study link for ${titleText}`,
                    })}
                    label={t({ id: "Salin Tautan Studi Kasus", en: "Copy Case Study Link" })}
                    copiedLabel={t({ id: "Tautan Tersalin", en: "Link Copied" })}
                    className="cs-copy-link-btn"
                  />
                </div>

                {/* Direct Contact Nudge */}
                <div className="cs-sidebar-nudge">
                  <p>
                    {t({
                      id: "Ingin membahas arsitektur proyek ini atau peluang magang?",
                      en: "Want to discuss this project architecture or an internship role?",
                    })}
                  </p>
                  <Link href="/contact" className="cs-nudge-link">
                    <CascadeText text={t({ id: "Hubungi Saya", en: "Get in Touch" })} variant="tight" hoverColor="#ffffff" />
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ========== PREVIOUS / NEXT CASE STUDY PAGER ========== */}
      <section className="cs-pager-section">
        <div className="container">
          <div className="cs-pager-grid">
            <Link href={`/projects/${getProjectSlug(prev)}`} className="cs-pager-card glass-card">
              <div className="cs-pager-thumb skel-media">
                <Image
                  src={prev.image}
                  alt={t(prev.title)}
                  fill
                  quality={70}
                  sizes="112px"
                  style={{ objectFit: "cover" }}
                  onLoad={(e) => e.currentTarget.parentElement?.setAttribute("data-loaded", "true")}
                />
              </div>
              <div className="cs-pager-meta">
                <span className="cs-pager-kicker">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                  <span>{t({ id: "Proyek Sebelumnya", en: "Previous Project" })}</span>
                </span>
                <span className="cs-pager-title">{t(prev.title)}</span>
                <span className="cs-pager-sub">
                  {PROJECT_CATEGORY_LABELS[prev.category] || "Project"} · {prev.year}
                </span>
              </div>
            </Link>

            <Link href={`/projects/${getProjectSlug(next)}`} className="cs-pager-card cs-pager-next glass-card">
              <div className="cs-pager-meta">
                <span className="cs-pager-kicker">
                  <span>{t({ id: "Proyek Berikutnya", en: "Next Project" })}</span>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </span>
                <span className="cs-pager-title">{t(next.title)}</span>
                <span className="cs-pager-sub">
                  {PROJECT_CATEGORY_LABELS[next.category] || "Project"} · {next.year}
                </span>
              </div>
              <div className="cs-pager-thumb skel-media">
                <Image
                  src={next.image}
                  alt={t(next.title)}
                  fill
                  quality={70}
                  sizes="112px"
                  style={{ objectFit: "cover" }}
                  onLoad={(e) => e.currentTarget.parentElement?.setAttribute("data-loaded", "true")}
                />
              </div>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
