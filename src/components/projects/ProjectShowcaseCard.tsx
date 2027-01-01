"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePortfolio } from "@/context/PortfolioContext";
import {
  formatDisplayHost,
  getDesignTool,
  getProjectSlug,
  getProjectStatusClass,
  getProjectTrack,
  isSafeEmbedUrl,
  isSafeExternalUrl,
} from "@/lib/projectSlug";
import { GitHubIcon } from "@/components/Icons";
import CascadeText from "@/components/ui/CascadeText";
import type { ProjectItem } from "@/types/portfolio";

export type ProjectCardVariant = "spotlight" | "webapp" | "design";

interface ProjectShowcaseCardProps {
  project: ProjectItem;
  variant: ProjectCardVariant;
  index: number;
  eagerImage?: boolean;
  isHorizontal?: boolean;
  onQuickPreview: (project: ProjectItem) => void;
}

function GitLabIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.955 13.587l-1.342-4.135-2.664-8.189c-.135-.423-.73-.423-.867 0L16.418 9.45H7.582L4.918 1.263c-.137-.423-.73-.423-.867 0L1.387 9.452.045 13.587c-.121.38.016.795.344 1.033l11.611 8.442 11.611-8.442c.328-.238.465-.653.344-1.033z" />
    </svg>
  );
}

/**
 * Reusable Dual-Track Project Showcase Card (Zero Duplication, Pure GPU 3D/4D)
 *
 * - `spotlight`: Full-width flagship editorial split card (browser mockup stage + engineering challenge/role brief).
 * - `webapp`: Engineering browser-framed card with live host readout, tech stack chips, and direct Case Study / Demo / Repo actions.
 * - `design`: Visual-first dark studio gallery card tailored for Figma UI/UX prototypes and Canva visual design pieces.
 */
export default function ProjectShowcaseCard({
  project,
  variant,
  index,
  eagerImage = false,
  isHorizontal = false,
  onQuickPreview,
}: ProjectShowcaseCardProps) {
  const { t } = usePortfolio();
  const titleText = t(project.title);
  const slug = getProjectSlug(project);
  const track = getProjectTrack(project);
  const hasDemo = isSafeExternalUrl(project.demo);
  const hasRepo = isSafeExternalUrl(project.github);
  const isGitLab = hasRepo && project.github.includes("gitlab");
  const hasEmbed = isSafeEmbedUrl(project.embed);
  const statusClass = getProjectStatusClass(project.status);
  const displayHost =
    formatDisplayHost(project.demo) ||
    formatDisplayHost(project.github) ||
    `${slug}.app`;
  const designTool = track === "design" ? getDesignTool(project) : null;
  const designAccent = designTool === "canva" ? "#2dd4bf" : "#a78bfa";
  const staggerStyle = !isHorizontal
    ? ({ ["--stagger-i" as string]: Math.min(index, 7) } as React.CSSProperties)
    : undefined;

  if (variant === "spotlight") {
    return (
      <article
        className="project-card tilt-card proj-spotlight-card catalog-stagger-item"
        style={staggerStyle}
      >
        <div className="proj-spotlight-top-strip" aria-hidden="true" />

        {/* Left: Browser-Framed Flagship Preview Stage */}
        <button
          type="button"
          className="proj-spotlight-media-btn"
          onClick={() => onQuickPreview(project)}
          aria-label={t({
            id: `Pratinjau cepat ${titleText}`,
            en: `Quick preview ${titleText}`,
          })}
        >
          <div className="pwc-chrome" aria-hidden="true">
            <span className="pwc-dots">
              <i />
              <i />
              <i />
            </span>
            <span className="pwc-url">{displayHost}</span>
            {hasDemo && (
              <span className="pwc-live-chip">
                <span className="pwc-live-dot" />
                LIVE
              </span>
            )}
          </div>
          <div className="proj-spotlight-img-stage skel-media">
            <Image
              src={project.image}
              alt={titleText}
              fill
              quality={80}
              loading="eager"
              sizes="(max-width: 960px) 100vw, 620px"
              style={{ objectFit: "cover" }}
              ref={(img) => {
                if (img && img.complete && img.naturalWidth > 0) {
                  img.parentElement?.setAttribute("data-loaded", "true");
                }
              }}
              onLoad={(e) => e.currentTarget.parentElement?.setAttribute("data-loaded", "true")}
            />
            <span className="proj-flagship-badge">
              {t({ id: "SOROTAN UTAMA · 01", en: "FLAGSHIP · 01" })}
            </span>
            <span className="pc-year">{project.year}</span>
            <span className="proj-quick-cue" aria-hidden="true">
              {t({ id: "Pratinjau Cepat", en: "Quick Preview" })} ↗
            </span>
          </div>
        </button>

        {/* Right: Engineering Brief & Direct Actions */}
        <div className="proj-spotlight-body">
          <div className="proj-spotlight-eyebrow">
            <span className="proj-track-dot" aria-hidden="true" />
            <span>{t({ id: "WEB APP · FULL-STACK & AI", en: "WEB APP · FULL-STACK & AI" })}</span>
            <span className={`status-badge ${statusClass}`}>
              {t(project.status)}
            </span>
          </div>

          <h3 className="proj-spotlight-title">{titleText}</h3>

          {project.role && (
            <p className="proj-spotlight-role">{t(project.role)}</p>
          )}

          <p className="proj-spotlight-desc">{t(project.desc)}</p>

          {project.challenge && (
            <div className="proj-spotlight-challenge">
              <span className="proj-challenge-label">
                {t({ id: "Arsitektur & Solusi", en: "Architecture & Solution" })}
              </span>
              <p className="proj-challenge-text">{t(project.challenge)}</p>
            </div>
          )}

          <div className="pc-tags proj-spotlight-tags">
            {project.tags.slice(0, 6).map((tag, ti) => (
              <span key={ti} className="project-tag">
                {t(tag)}
              </span>
            ))}
          </div>

          <div className="proj-card-actions proj-spotlight-actions">
            <Link href={`/projects/${slug}`} className="btn-primary proj-action-primary">
              <CascadeText text={t({ id: "Studi Kasus", en: "Case Study" })} variant="tight" />
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>

            {hasDemo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="proj-action-pill proj-action-live"
              >
                <CascadeText text="Live Demo" variant="tight" />
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </a>
            )}

            {hasRepo && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="proj-action-icon-btn"
                aria-label={`${isGitLab ? "GitLab" : "GitHub"} ${titleText}`}
                title={isGitLab ? "GitLab" : "GitHub"}
              >
                {isGitLab ? <GitLabIcon size={15} /> : <GitHubIcon size={15} />}
              </a>
            )}

            <button
              type="button"
              className="proj-action-pill"
              onClick={() => onQuickPreview(project)}
            >
              <CascadeText text={t({ id: "Ringkasan", en: "Quick View" })} variant="tight" />
            </button>
          </div>
        </div>
      </article>
    );
  }

  if (variant === "design") {
    const toolLabel =
      designTool === "canva"
        ? t({ id: "Visual Canva", en: "Canva Visual" })
        : t({ id: "UI/UX Figma", en: "Figma UI/UX" });

    return (
      <article
        data-hscroll-card={isHorizontal ? "" : undefined}
        className={`project-card tilt-card proj-design-card ${!isHorizontal ? "catalog-stagger-item" : ""}`.trim()}
        style={{
          ...staggerStyle,
          ["--design-accent" as string]: designAccent,
        }}
      >
        <div className="proj-design-top-bar" aria-hidden="true" />

        <button
          type="button"
          className="proj-media-trigger proj-design-stage skel-media"
          onClick={() => onQuickPreview(project)}
          aria-label={t({
            id: `Pratinjau desain ${titleText}`,
            en: `Preview design ${titleText}`,
          })}
        >
          <Image
            src={project.image}
            alt={titleText}
            fill
            quality={76}
            loading={eagerImage ? "eager" : "lazy"}
            sizes="(max-width: 640px) 90vw, (max-width: 1024px) 48vw, 400px"
            style={{ objectFit: "cover" }}
            ref={(img) => {
              if (img && img.complete && img.naturalWidth > 0) {
                img.parentElement?.setAttribute("data-loaded", "true");
              }
            }}
            onLoad={(e) => e.currentTarget.parentElement?.setAttribute("data-loaded", "true")}
          />
          <div className="proj-design-scrim" aria-hidden="true" />
          <span className="proj-tool-chip">{toolLabel}</span>
          <span className="pc-year">{project.year}</span>
          {hasEmbed && (
            <span className="proj-interactive-chip">
              <span className="proj-interactive-dot" aria-hidden="true" />
              {t({ id: "Interaktif", en: "Interactive" })}
            </span>
          )}
          <span className="proj-quick-cue" aria-hidden="true">
            {hasEmbed
              ? t({ id: "Buka Pratinjau Interaktif", en: "Open Interactive Preview" })
              : t({ id: "Lihat Detail Desain", en: "View Design Details" })}{" "}
            ↗
          </span>
        </button>

        <div className="pc-body proj-design-body">
          <div className="pc-title-row">
            <h3 className="pc-title">{titleText}</h3>
            <span className={`status-badge ${statusClass}`}>
              {t(project.status)}
            </span>
          </div>

          <p className="pc-desc proj-design-desc">{t(project.desc)}</p>

          <div className="pc-tags">
            {project.tags.slice(0, 3).map((tag, ti) => (
              <span key={ti} className="project-tag">
                {t(tag)}
              </span>
            ))}
          </div>

          <div className="proj-card-actions">
            <button
              type="button"
              className="proj-action-pill proj-action-design"
              onClick={() => onQuickPreview(project)}
            >
              <CascadeText
                text={
                  hasEmbed
                    ? t({ id: "Pratinjau Embed", en: "Live Preview" })
                    : t({ id: "Pratinjau", en: "Preview" })
                }
                variant="tight"
              />
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
            </button>

            <Link href={`/projects/${slug}`} className="proj-action-link">
              <CascadeText text={t({ id: "Detail", en: "Details" })} variant="tight" />
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </article>
    );
  }

  // Default: `webapp` Engineering Card
  const cardBadgeLabel = project.category === "fullstack" ? "Full-Stack" : "Web App";

  return (
    <article
      data-hscroll-card={isHorizontal ? "" : undefined}
      className={`project-card tilt-card proj-webapp-card ${!isHorizontal ? "catalog-stagger-item" : ""}`.trim()}
      style={staggerStyle}
    >
      <div className="pwc-chrome" aria-hidden="true">
        <span className="pwc-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="pwc-url">{displayHost}</span>
        {hasDemo && (
          <span className="pwc-live-chip">
            <span className="pwc-live-dot" />
            LIVE
          </span>
        )}
      </div>

      <button
        type="button"
        className="proj-media-trigger pc-img-wrapper skel-media"
        onClick={() => onQuickPreview(project)}
        aria-label={t({
          id: `Pratinjau cepat ${titleText}`,
          en: `Quick preview ${titleText}`,
        })}
      >
        <Image
          src={project.image}
          alt={titleText}
          fill
          quality={74}
          loading={eagerImage ? "eager" : "lazy"}
          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 48vw, 380px"
          style={{ objectFit: "cover" }}
          ref={(img) => {
            if (img && img.complete && img.naturalWidth > 0) {
              img.parentElement?.setAttribute("data-loaded", "true");
            }
          }}
          onLoad={(e) => e.currentTarget.parentElement?.setAttribute("data-loaded", "true")}
        />
        <span className="pc-category">{cardBadgeLabel}</span>
        <span className="pc-year">{project.year}</span>
        <span className="proj-quick-cue" aria-hidden="true">
          {t({ id: "Pratinjau", en: "Preview" })} ↗
        </span>
      </button>

      <div className="pc-body">
        <div className="pc-title-row">
          <h3 className="pc-title">{titleText}</h3>
          <span className={`status-badge ${statusClass}`}>
            {t(project.status)}
          </span>
        </div>

        <p className="pc-desc">{t(project.desc)}</p>

        <div className="pc-tags">
          {project.tags.slice(0, 4).map((tag, ti) => (
            <span key={ti} className="project-tag">
              {t(tag)}
            </span>
          ))}
        </div>

        <div className="proj-card-actions">
          <Link href={`/projects/${slug}`} className="proj-action-pill proj-action-case">
            <CascadeText text={t({ id: "Studi Kasus", en: "Case Study" })} variant="tight" />
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>

          <div className="proj-action-icon-group">
            {hasDemo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="proj-action-icon-btn proj-action-live-ico"
                aria-label={`Live Demo ${titleText}`}
                title="Live Demo"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                  <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </a>
            )}
            {hasRepo && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="proj-action-icon-btn"
                aria-label={`${isGitLab ? "GitLab" : "GitHub"} ${titleText}`}
                title={isGitLab ? "GitLab" : "GitHub"}
              >
                {isGitLab ? <GitLabIcon size={14} /> : <GitHubIcon size={14} />}
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
