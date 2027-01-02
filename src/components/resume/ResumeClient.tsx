"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { PROFILE, PROJECTS } from "@/data/profile";
import { usePortfolio } from "@/context/PortfolioContext";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { useCountUpGroup } from "@/hooks/useCountUpGroup";
import { useSlidingPill } from "@/hooks/useSlidingPill";
import { BuildingIcon, CalendarIcon, CheckIcon, ChevronDownIcon, MapPinIcon } from "@/components/Icons";
import DropdownMenu from "@/components/ui/DropdownMenu";
import PinnedStageMonitor from "@/components/ui/PinnedStageMonitor";
import HorizontalScrollExhibition from "@/components/ui/HorizontalScrollExhibition";
import DepthStageBackdrop from "@/components/ui/DepthStageBackdrop";
import StackingCardsDeck from "@/components/ui/StackingCardsDeck";
import CascadeText from "@/components/ui/CascadeText";
import type { CertificateCategory } from "@/types/portfolio";

const COMPETENCIES = [
  {
    title: { id: "UI/UX Prototyping & Design Thinking", en: "UI/UX Prototyping & Design Thinking" },
    desc: {
      id: "Merancang alur dan antarmuka dari wireframe hingga interactive prototype dalam 3 proyek desain tim di Figma (Vareway, Warmindo, Warehouse).",
      en: "Designed user flows and interfaces from wireframes to interactive prototypes across 3 collaborative team projects in Figma (Vareway, Warmindo, Warehouse).",
    },
    tags: ["Figma", "Prototyping", "Design System"],
    accentLine: "linear-gradient(90deg,#8b5cf6,#a78bfa)",
    glow: "radial-gradient(ellipse at top left,rgba(139,92,246,0.18),transparent 65%)",
    iconBg: "rgba(139,92,246,0.18)",
    iconBorder: "rgba(139,92,246,0.3)",
    tagColor: "#a78bfa",
    tagBorder: "rgba(139,92,246,0.4)",
    tagBg: "rgba(139,92,246,0.1)",
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 9h1m5 0h1M9 15h6"/><circle cx="9" cy="9" r="1" fill="#a78bfa"/><circle cx="15" cy="9" r="1" fill="#a78bfa"/></svg>`,
  },
  {
    title: { id: "Administrative & Program Management", en: "Administrative & Program Management" },
    desc: {
      id: "Terbiasa menyusun penataan administrasi, pembuatan program kerja, serta manajemen sarana prasarana melalui pengalaman memimpin organisasi (IPNU & UKM).",
      en: "Experienced in organizing documentation, drafting annual work programs, and managing operational logistics through organizational leadership roles (IPNU & UKM).",
    },
    tags: ["Word/Docs", "Spreadsheet", "API Docs"],
    accentLine: "linear-gradient(90deg,#3b82f6,#60a5fa)",
    glow: "radial-gradient(ellipse at top left,rgba(59,130,246,0.18),transparent 65%)",
    iconBg: "rgba(59,130,246,0.18)",
    iconBorder: "rgba(59,130,246,0.3)",
    tagColor: "#60a5fa",
    tagBorder: "rgba(59,130,246,0.4)",
    tagBg: "rgba(59,130,246,0.1)",
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>`,
  },
  {
    title: { id: "Kolaborasi Tim & Git Workflow", en: "Collaborative Team & Git Workflow" },
    desc: {
      id: "Pengalaman membangun 5 proyek web kolaboratif (GitArch, CatatResik, Warehouse Management System, CMS Sibuku, dan CASHNOTE) bersama tim lintas peran menggunakan GitHub/GitLab branching dan code review.",
      en: "Built 5 collaborative web projects (GitArch, CatatResik, Warehouse Management System, CMS Sibuku, and CASHNOTE) across multi-role teams using GitHub/GitLab branching and code reviews.",
    },
    tags: ["GitHub & GitLab", "Teamwork", "Code Review"],
    accentLine: "linear-gradient(90deg,#10b981,#34d399)",
    glow: "radial-gradient(ellipse at top left,rgba(16,185,129,0.18),transparent 65%)",
    iconBg: "rgba(16,185,129,0.18)",
    iconBorder: "rgba(16,185,129,0.3)",
    tagColor: "#34d399",
    tagBorder: "rgba(16,185,129,0.4)",
    tagBg: "rgba(16,185,129,0.1)",
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  },
  {
    title: { id: "Modern Web & Agentic AI Integration", en: "Modern Web & Agentic AI Integration" },
    desc: {
      id: "Membangun aplikasi web modern (Next.js, React, TypeScript) sekaligus mengintegrasikan AI dan alur kerja Agentic AI ke dalam berbagai proyek webapp—mencakup pemrosesan multimodal, orkestrasi tool-calling, validasi deterministik, dan multi-provider AI gateway.",
      en: "Building modern web applications (Next.js, React, TypeScript) while integrating AI and Agentic AI workflows across web app projects—spanning multimodal input processing, tool-calling orchestration, deterministic validation, and multi-provider AI gateways.",
    },
    tags: ["Next.js", "Agentic AI", "AI Integration"],
    accentLine: "linear-gradient(90deg,#06b6d4,#22d3ee)",
    glow: "radial-gradient(ellipse at top left,rgba(6,182,212,0.18),transparent 65%)",
    iconBg: "rgba(6,182,212,0.18)",
    iconBorder: "rgba(6,182,212,0.3)",
    tagColor: "#22d3ee",
    tagBorder: "rgba(6,182,212,0.4)",
    tagBg: "rgba(6,182,212,0.1)",
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  },
  {
    title: { id: "Backend Architecture, Security & Testing", en: "Backend Architecture, Security & Testing" },
    desc: {
      id: "Merancang REST API FastAPI (Pydantic) dan Node.js (Express), skema PostgreSQL/MySQL, isolasi multi-tenant Supabase RLS, validasi webhook anti-SSRF, serta pengujian otomatis dengan pytest dan Postman.",
      en: "Architecting FastAPI (Pydantic) and Node.js (Express) REST APIs, PostgreSQL/MySQL schemas, Supabase RLS multi-tenant isolation, anti-SSRF webhook guards, and automated verification with pytest and Postman.",
    },
    tags: ["FastAPI", "Supabase RLS", "Pytest"],
    accentLine: "linear-gradient(90deg,#f59e0b,#fbbf24)",
    glow: "radial-gradient(ellipse at top left,rgba(245,158,11,0.18),transparent 65%)",
    iconBg: "rgba(245,158,11,0.18)",
    iconBorder: "rgba(245,158,11,0.3)",
    tagColor: "#fbbf24",
    tagBorder: "rgba(245,158,11,0.4)",
    tagBg: "rgba(245,158,11,0.1)",
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>`,
  },
  {
    title: { id: "Office & Digital Productivity", en: "Office & Digital Productivity" },
    desc: {
      id: "Mampu mengoperasikan Microsoft Word/Excel dan Google Workspace secara fasih untuk menyusun laporan organisasi dan dokumentasi proyek pengembangan.",
      en: "Proficient in Microsoft Word/Excel and Google Workspace for compiling organizational reports, structured data sheets, and project documentation.",
    },
    tags: ["MS Office", "Google Workspace"],
    accentLine: "linear-gradient(90deg,#f43f5e,#fb7185)",
    glow: "radial-gradient(ellipse at top left,rgba(244,63,94,0.18),transparent 65%)",
    iconBg: "rgba(244,63,94,0.18)",
    iconBorder: "rgba(244,63,94,0.3)",
    tagColor: "#fb7185",
    tagBorder: "rgba(244,63,94,0.4)",
    tagBg: "rgba(244,63,94,0.1)",
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fb7185" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/></svg>`,
  },
];

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function ResumeClient() {
  const { d, t, lang, openImageModal } = usePortfolio();
  const smoothScrollTo = useSmoothScroll();
  const cvInnerRef = useRef<HTMLDivElement>(null);
  const pendingSectionAnchorRef = useRef<{
    id: string;
    mode: "collapse" | "snap-top";
  } | null>(null);
  const resumeStatsRef = useRef<HTMLDivElement>(null);
  const resumeStatNumRefs = useRef<Array<HTMLDivElement | null>>([]);
  const certTabsRef = useRef<HTMLDivElement>(null);
  const certTabsPillRef = useRef<HTMLSpanElement>(null);

  const [trainingExpanded, setTrainingExpanded] = useState(false);
  const [certsExpanded, setCertsExpanded] = useState(false);
  const [certCategory, setCertCategory] = useState<"all" | CertificateCategory>("all");

  useCountUpGroup({
    containerRef: resumeStatsRef,
    itemRefs: resumeStatNumRefs,
    targets: [PROJECTS.length, PROFILE.certificates.length, PROFILE.experience.length],
    duration: 760,
    threshold: 0.1,
  });

  useSlidingPill({
    containerRef: certTabsRef,
    pillRef: certTabsPillRef,
    activeKey: certCategory,
    deps: [lang, certsExpanded],
  });

  // Pre-paint scroll stabilization after collapsing/expanding or switching Galeri <-> Grid:
  // prevents browser height-shrink from clamping scrollY down onto the Footer or next section.
  useIsomorphicLayoutEffect(() => {
    const pending = pendingSectionAnchorRef.current;
    if (!pending) return;
    pendingSectionAnchorRef.current = null;

    const targetEl = document.getElementById(pending.id);
    if (!targetEl) return;

    const vh = window.innerHeight || 1;
    const rect = targetEl.getBoundingClientRect();
    const secTopY = Math.max(0, Math.round(rect.top + window.scrollY - 108));

    if (pending.mode === "collapse") {
      // Keep viewport strictly inside the collapsed section BEFORE browser paints (0-frame flash of Footer/next section),
      // then glide smoothly up to the section header so the upward direction feels natural and clear.
      const collapsedBottomY = Math.max(
        secTopY,
        Math.round(rect.bottom + window.scrollY - vh + 72)
      );
      const startY = Math.min(window.scrollY, collapsedBottomY);
      if (window.scrollY > collapsedBottomY + 4) {
        smoothScrollTo(startY, { immediate: true, offset: 0 });
      }
      if (Math.abs(startY - secTopY) > 36) {
        requestAnimationFrame(() => {
          smoothScrollTo(pending.id, { offset: -108, duration: 0.72 });
        });
      } else {
        smoothScrollTo(secTopY, { immediate: true, offset: 0 });
      }
      return;
    }

    // Mode "snap-top": layout switched cleanly (e.g. Horizontal Gallery <-> Full Grid) — anchor right to section top
    smoothScrollTo(secTopY, { immediate: true, offset: 0 });
  }, [trainingExpanded, certsExpanded, certCategory, smoothScrollTo]);

  // Trigger fresh staggered reveal & horizontal/pinned recalculation on view or filter changes
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("portfolio:dom-updated", { detail: { resetVisible: false } })
    );
  }, [trainingExpanded, certsExpanded, certCategory]);

  const jumpToSectionId = (sectionId: string) => {
    smoothScrollTo(sectionId);
  };

  const resumeSectionOptions = [
    {
      id: "summary",
      label: d("res_prof_title", "Ringkasan Profil"),
      description: t({ id: "Ikhtisar & sorotan karier", en: "Overview & highlights" }),
      onSelect: () => jumpToSectionId("resume-summary-section"),
    },
    {
      id: "education",
      label: d("res_title_pendidikan", "Pendidikan"),
      description: t({ id: "UNU Yogyakarta (IPK 3,84) & SMK", en: "UNU Yogyakarta (GPA 3.84) & Vocational" }),
      badge: `${PROFILE.education.length}`,
      onSelect: () => jumpToSectionId("resume-education-section"),
    },
    {
      id: "skills",
      label: d("res_chart_t1", "Skill & Tools"),
      description: t({ id: "Teknologi & perangkat aktif", en: "Active stack & tools" }),
      badge: `${PROFILE.skills.reduce((sum, g) => sum + g.items.length, 0)}`,
      onSelect: () => jumpToSectionId("resume-skills-section"),
    },
    {
      id: "competencies",
      label: d("res_core_competencies", "Kompetensi Inti"),
      description: t({ id: "Pilar teknis & kolaborasi", en: "Core engineering pillars" }),
      badge: `${COMPETENCIES.length}`,
      onSelect: () => jumpToSectionId("resume-competencies-heading"),
    },
    {
      id: "training",
      label: d("res_hist_train", "Pelatihan & Bootcamp"),
      description: t({ id: "Bootcamp industri & kursus", en: "Bootcamps & structured courses" }),
      badge: `${PROFILE.training.length}`,
      onSelect: () => jumpToSectionId("training-section"),
    },
    {
      id: "experience",
      label: d("res_hist_work", "Riwayat Kerja & Magang"),
      description: t({ id: "Pengalaman praktik lapangan", en: "Field & internship history" }),
      badge: `${PROFILE.experience.length}`,
      onSelect: () => jumpToSectionId("resume-experience-section"),
    },
    {
      id: "certs",
      label: d("res_hist_cert", "Sertifikat & Penghargaan"),
      description: t({ id: "Pratinjau & dokumen PDF", en: "Previews & PDF credentials" }),
      badge: `${PROFILE.certificates.length}`,
      onSelect: () => jumpToSectionId("certs-section"),
    },
  ];

  // Pure declarative GPU particles (0 DOM mutations/sec, 0 GC stutters, auto-paused off-screen via .sec-offscreen)
  const cvAmbientParticles = [
    { size: 4, left: "16%", bottom: "10%", color: "var(--accent)", dur: "3.1s", delay: "-0.4s" },
    { size: 3, left: "34%", bottom: "18%", color: "#ffffff", dur: "2.7s", delay: "-1.2s" },
    { size: 5, left: "54%", bottom: "8%", color: "rgba(var(--accent-rgb),0.75)", dur: "3.5s", delay: "-2.1s" },
    { size: 3, left: "72%", bottom: "22%", color: "var(--accent)", dur: "2.9s", delay: "-0.8s" },
    { size: 4, left: "84%", bottom: "12%", color: "#ffffff", dur: "3.3s", delay: "-1.7s" },
    { size: 3, left: "44%", bottom: "24%", color: "rgba(var(--accent-rgb),0.7)", dur: "2.6s", delay: "-2.4s" },
  ];

  const certCounts = useMemo(() => {
    const counts = { all: PROFILE.certificates.length, bootcamp: 0, organization: 0, workshop: 0 };
    for (const c of PROFILE.certificates) {
      counts[c.category] += 1;
    }
    return counts;
  }, []);

  const filteredCerts = useMemo(() => {
    if (certCategory === "all") return PROFILE.certificates;
    return PROFILE.certificates.filter((c) => c.category === certCategory);
  }, [certCategory]);

  const visibleTrainings = trainingExpanded ? PROFILE.training : PROFILE.training.slice(0, 4);
  const visibleCerts =
    certCategory === "all" && !certsExpanded ? filteredCerts.slice(0, 6) : filteredCerts;

  const certTabs: { id: "all" | CertificateCategory; key: string; fallback: string; count: number }[] = [
    { id: "all", key: "res_cert_filter_all", fallback: "Semua", count: certCounts.all },
    { id: "bootcamp", key: "res_cert_filter_bootcamp", fallback: "Bootcamp & Sertifikasi", count: certCounts.bootcamp },
    { id: "organization", key: "res_cert_filter_org", fallback: "Organisasi & Pengalaman", count: certCounts.organization },
    { id: "workshop", key: "res_cert_filter_workshop", fallback: "Workshop & Seminar", count: certCounts.workshop },
  ];

  const primaryCvHref =
    lang === "en"
      ? "/assets/CV/CV_English_MuchamadYazidArdani.pdf?v=2027c"
      : "/assets/CV/CV_Utama_MuchamadYazidArdani.pdf?v=2027c";
  const secondaryCvHref =
    lang === "en"
      ? "/assets/CV/CV_Utama_MuchamadYazidArdani.pdf?v=2027c"
      : "/assets/CV/CV_English_MuchamadYazidArdani.pdf?v=2027c";

  return (
    <main id="main-content">
      {/* ========== COMPACT 4-LAYER EDITORIAL DEPTH HERO ========== */}
      <section
        className="depth-stage-shell"
        data-depth-stage="compact"
        style={{ padding: "calc(5rem + 68px) 0 3.75rem", background: "linear-gradient(180deg, var(--bg2) 0%, var(--bg2) 78%, var(--bg) 100%)", position: "relative", overflow: "hidden" }}
      >
        <DepthStageBackdrop
          watermark="CURRICULUM"
          watermarkSub="DOSSIER · 2027"
          align="right"
          nextBg="bg"
          compact
        />
        <div
          className="glow-blob"
          aria-hidden="true"
          data-parallax="-0.22"
          data-parallax-x="0.06"
          data-parallax-max="44"
          data-parallax-origin="top"
          data-parallax-scope="section"
          style={{ width: "450px", height: "450px", background: "rgba(var(--accent-rgb),0.07)", bottom: "-100px", right: "-100px" }}
        />
        <div
          className="glow-blob"
          aria-hidden="true"
          data-parallax="-0.13"
          data-parallax-x="-0.04"
          data-parallax-max="32"
          data-parallax-origin="top"
          data-parallax-scope="section"
          style={{ width: "300px", height: "300px", background: "rgba(var(--accent-rgb),0.04)", top: "-50px", left: "30%" }}
        />

        <div className="container depth-stage-container">
          <div className="robot-dock-anchor robot-dock-resume" data-robot-dock="resume" aria-hidden="true" />
          <div className="cv-hero-wrap">
            <div data-depth-layer="3" data-depth-y="0.14" data-depth-fade="0.26">
              <p className="section-label reveal">{d("res_prof_label", "Profil Profesional")}</p>
              <h1 className="section-title reveal" style={{ fontSize: "clamp(2rem,5vw,3.5rem)", marginBottom: "0.5rem" }}>
                Resume
              </h1>
              <div className="accent-line reveal" />
              <div className="reveal" style={{ marginTop: "1.1rem" }}>
                <DropdownMenu
                  triggerId="resume-jump-btn"
                  menuId="resume-jump-dropdown"
                  ariaLabel={t({ id: "Lompat ke bagian resume", en: "Jump to resume section" })}
                  triggerClassName="dd4d-pill-trigger"
                  heading={t({ id: "Navigasi Bagian", en: "Jump to Section" })}
                  align="left"
                  minWidth={264}
                  portal
                  roleVariant="menu"
                  options={resumeSectionOptions}
                  renderTrigger={() => (
                    <>
                      <span className="dd4d-trigger-lead">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <line x1="8" y1="6" x2="21" y2="6" />
                          <line x1="8" y1="12" x2="21" y2="12" />
                          <line x1="8" y1="18" x2="21" y2="18" />
                          <line x1="3" y1="6" x2="3.01" y2="6" />
                          <line x1="3" y1="12" x2="3.01" y2="12" />
                          <line x1="3" y1="18" x2="3.01" y2="18" />
                        </svg>
                        <span className="dd4d-trigger-value">
                          {t({ id: "Lompat ke Bagian", en: "Jump to Section" })}
                        </span>
                      </span>
                      <ChevronDownIcon size={13} className="dd4d-chevron" />
                    </>
                  )}
                />
              </div>
            </div>

            <div className="resume-cv-col depth-fg-elevated" style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "1.2rem" }}>
              <div
                className="cv-deco-zone reveal"
                data-parallax="0.07"
                data-parallax-max="18"
                data-parallax-origin="top"
                data-parallax-scope="section"
                data-parallax-desktop=""
              >
                <div className="cv-info-stack">
                  <div className="cv-badge">
                    <span>{d("res_cv_label", "File CV (PDF)")}</span>
                  </div>
                  <div className="cv-badge">
                    <span>{d("res_cv_update", "Diperbarui 2027")}</span>
                  </div>
                  <div className="cv-badge">
                    <span>{d("res_cv_click", "Klik untuk Pratinjau")}</span>
                  </div>
                </div>

                <div
                  className="cv-3d-card"
                  id="cv3dCard"
                  aria-hidden="true"
                  onMouseMove={(e) => {
                    if (
                      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
                      window.matchMedia("(prefers-reduced-motion: reduce)").matches
                    ) {
                      return;
                    }
                    const rect = e.currentTarget.getBoundingClientRect();
                    const dx = (e.clientX - (rect.left + rect.width / 2)) / 8;
                    const dy = (e.clientY - (rect.top + rect.height / 2)) / 8;
                    if (cvInnerRef.current) {
                      cvInnerRef.current.style.transform = `rotateY(${dx}deg) rotateX(${-dy}deg) translateZ(10px)`;
                      cvInnerRef.current.style.transition = "transform 0.1s ease";
                    }
                  }}
                  onMouseLeave={() => {
                    if (cvInnerRef.current) {
                      cvInnerRef.current.style.transform = "";
                      cvInnerRef.current.style.transition = "transform 0.5s ease";
                    }
                  }}
                >
                  <div className="cv-ring" />
                  <div className="cv-ring" />
                  <div className="cv-ring" />
                  <div className="cv-3d-inner" ref={cvInnerRef}>
                    <div className="cv-doc-icon" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="16" y1="13" x2="8" y2="13" />
                        <line x1="16" y1="17" x2="8" y2="17" />
                        <line x1="10" y1="9" x2="8" y2="9" />
                      </svg>
                    </div>
                    <div className="cv-label-tag">CV</div>
                    <div className="cv-lines">
                      <div className="cv-line" />
                      <div className="cv-line" />
                      <div className="cv-line" />
                      <div className="cv-line" />
                    </div>
                  </div>
                  <div className="cv-particles" id="cvParticles" aria-hidden="true">
                    {cvAmbientParticles.map((pt, idx) => (
                      <span
                        key={idx}
                        className="cv-particle"
                        style={{
                          width: `${pt.size}px`,
                          height: `${pt.size}px`,
                          left: pt.left,
                          bottom: pt.bottom,
                          background: pt.color,
                          animationDuration: pt.dur,
                          animationDelay: pt.delay,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", justifyContent: "flex-end" }}>
                <a
                  href={primaryCvHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary reveal resume-cv-btn"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  <CascadeText text={d("res_cv_download", "Unduh CV (ID)")} variant="ui" />
                </a>
                <a
                  href={secondaryCvHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost reveal resume-cv-btn"
                  style={{ fontSize: "0.84rem" }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                  <CascadeText
                    text={
                      lang === "en"
                        ? d("res_cv_download_id", "Indonesian CV (PDF)")
                        : d("res_cv_download_en", "CV Bahasa Inggris")
                    }
                    variant="ui"
                  />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== SUMMARY ========== */}
      <section id="resume-summary-section" style={{ padding: "3rem 0" }}>
        <div className="container">
          <div className="glass-card reveal resume-summary-card" data-parallax-emerge="" data-emerge-y="32" style={{ padding: 0, overflow: "hidden", border: "1px solid rgba(var(--accent-rgb),0.25)", boxShadow: "0 10px 24px rgba(0,0,0,0.32)" }}>
            <div className="resume-summary-header" style={{ padding: "1.8rem 2rem", background: "linear-gradient(110deg,rgba(var(--accent-rgb),0.18) 0%,rgba(var(--accent-rgb),0.04) 60%,transparent 100%)", borderBottom: "1px solid rgba(var(--accent-rgb),0.15)", display: "flex", alignItems: "center", gap: "1.2rem" }}>
              <div style={{ position: "relative", flexShrink: 0 }}>
                <div className="avatar-spin-ring" style={{ position: "absolute", inset: "-4px", borderRadius: "50%", background: "conic-gradient(from 0deg,var(--accent),transparent 60%,var(--accent))", animation: "spin 4s linear infinite", zIndex: 0 }} />
                <div style={{ position: "relative", zIndex: 1, width: "62px", height: "62px", borderRadius: "50%", background: "var(--bg2)", border: "2.5px solid var(--bg)", overflow: "hidden", boxShadow: "0 0 18px rgba(var(--accent-rgb),0.35)" }}>
                  <Image
                    src="/assets/Foto_Profil/foto profile.jpeg"
                    alt="Foto profil Muchamad Yazid Ardani"
                    width={62}
                    height={62}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </div>
                <span style={{ position: "absolute", bottom: "2px", right: "2px", width: "14px", height: "14px", background: "#22c55e", borderRadius: "50%", border: "2px solid var(--bg)", zIndex: 2, boxShadow: "0 0 6px rgba(34,197,94,0.6)" }} />
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <h2 style={{ fontSize: "1.25rem", fontWeight: 800, margin: "0 0 2px", letterSpacing: "-0.01em", color: "var(--text)" }}>
                  {d("res_prof_title", "Ringkasan Profil")}
                </h2>
                <p style={{ fontSize: "0.78rem", color: "var(--accent)", margin: 0, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                  {t({ id: "Muchamad Yazid Ardani · Ringkasan Profil", en: "Muchamad Yazid Ardani · Profile Summary" })}
                </p>
              </div>
              <div className="resume-summary-accent-bar" style={{ flexShrink: 0, width: "60px", height: "3px", borderRadius: "99px", background: "linear-gradient(90deg,var(--accent),transparent)" }} />
            </div>

            <div className="resume-summary-body" style={{ padding: "2rem 2.2rem" }}>
              <div className="resume-summary-grid" style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "2.5rem", alignItems: "start", marginBottom: "1.8rem" }}>
                <p style={{ fontSize: "1rem", color: "var(--text-muted)", lineHeight: 2, margin: 0, maxWidth: "760px" }}>
                  <span dangerouslySetInnerHTML={{ __html: d("res_prof_p1") }} />
                  <br />
                  <br />
                  <span dangerouslySetInnerHTML={{ __html: d("res_prof_p2") }} />
                </p>

                <div ref={resumeStatsRef} className="resume-summary-stats" style={{ display: "flex", flexDirection: "column", gap: "0.75rem", minWidth: "150px", flexShrink: 0 }}>
                  <div className="resume-stat-pill" style={{ textAlign: "center", padding: "0.9rem 1.2rem", borderRadius: "14px", background: "rgba(var(--accent-rgb),0.08)", border: "1px solid rgba(var(--accent-rgb),0.2)" }}>
                    <div
                      id="resume-stat-proyek"
                      ref={(el) => { resumeStatNumRefs.current[0] = el; }}
                      className="tabular-num"
                      style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--accent)", lineHeight: 1 }}
                    >
                      {PROJECTS.length}
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "4px", fontWeight: 500 }}>
                      {d("res_prof_stat1", "Total Proyek")}
                    </div>
                  </div>
                  <div className="resume-stat-pill" style={{ textAlign: "center", padding: "0.9rem 1.2rem", borderRadius: "14px", background: "rgba(139,92,246,0.09)", border: "1px solid rgba(139,92,246,0.2)" }}>
                    <div
                      id="resume-stat-sertifikat"
                      ref={(el) => { resumeStatNumRefs.current[1] = el; }}
                      className="tabular-num"
                      style={{ fontSize: "1.6rem", fontWeight: 800, color: "#a78bfa", lineHeight: 1 }}
                    >
                      {PROFILE.certificates.length}
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "4px", fontWeight: 500 }}>
                      {d("res_prof_stat2", "Sertifikat")}
                    </div>
                  </div>
                  <div className="resume-stat-pill" style={{ textAlign: "center", padding: "0.9rem 1.2rem", borderRadius: "14px", background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)" }}>
                    <div
                      id="resume-stat-pengalaman"
                      ref={(el) => { resumeStatNumRefs.current[2] = el; }}
                      className="tabular-num"
                      style={{ fontSize: "1.6rem", fontWeight: 800, color: "#4ade80", lineHeight: 1 }}
                    >
                      {PROFILE.experience.length}
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "4px", fontWeight: 500 }}>
                      {d("res_prof_stat3", "Pengalaman Kerja")}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ height: "1px", background: "linear-gradient(90deg,rgba(var(--accent-rgb),0.3),rgba(255,255,255,0.05),transparent)", marginBottom: "1.5rem" }} />

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
                {[
                  { key: "res_skill_fs", fallback: "Full-Stack Web (Next.js / React)", color: "#67e8f9", bg: "rgba(0,212,255,0.12)", border: "rgba(0,212,255,0.3)" },
                  { key: "res_skill_api", fallback: "Backend REST API (FastAPI / Express)", color: "#c4b5fd", bg: "rgba(139,92,246,0.12)", border: "rgba(139,92,246,0.3)" },
                  { key: "res_skill_fast", fallback: "PostgreSQL & Supabase RLS", color: "#fdba74", bg: "rgba(251,146,60,0.12)", border: "rgba(251,146,60,0.3)" },
                  { key: "res_skill_team", fallback: "Integrasi AI & Agentic AI", color: "#86efac", bg: "rgba(34,197,94,0.12)", border: "rgba(34,197,94,0.3)" },
                  { key: "res_skill_prob", fallback: "Pytest & Git/GitLab", color: "#f9a8d4", bg: "rgba(236,72,153,0.12)", border: "rgba(236,72,153,0.3)" },
                  { key: "res_skill_adapt", fallback: "Figma UI/UX & Office Expert", color: "#fde68a", bg: "rgba(251,191,36,0.12)", border: "rgba(251,191,36,0.3)" },
                ].map((b) => (
                  <span
                    key={b.key}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "7px",
                      padding: "8px 16px",
                      borderRadius: "12px",
                      background: b.bg,
                      border: `1px solid ${b.border}`,
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      color: b.color,
                    }}
                  >
                    <span>{d(b.key, b.fallback)}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== EDUCATION (Single Authoritative Timeline — Aligned with CV Page 1) ========== */}
      <section
        id="resume-education-section"
        className="section-pad"
        style={{ background: "linear-gradient(180deg, var(--bg) 0%, var(--bg2) 16%, var(--bg2) 84%, var(--bg) 100%)" }}
      >
        <div className="container" style={{ maxWidth: "1300px", margin: "0 auto" }}>
          <div className="reveal" data-parallax-emerge="" data-emerge-y="30" style={{ marginBottom: "2.75rem" }}>
            <p className="section-label">{d("res_sec_akademik", "Akademik")}</p>
            <h2 className="section-title">{d("res_title_pendidikan", "Pendidikan")}</h2>
            <div className="accent-line" />
          </div>

          <div id="resume-education-list" style={{ position: "relative", display: "block" }}>
            <div className="edu-line-3d" />
            <div style={{ display: "flex", flexDirection: "column", gap: "3rem" }}>
              {PROFILE.education.map((edu, i) => (
                <div key={i} className="reveal about-edu-item" style={{ position: "relative", paddingLeft: "4rem" }}>
                  <div className="edu-node-3d" />
                  <div className="about-edu-connector" style={{ position: "absolute", top: "3.4rem", left: "32px", width: "2rem", height: "6px", borderRadius: "6px", background: "linear-gradient(to right, var(--accent), transparent)", opacity: 0.9, zIndex: 1, boxShadow: "inset 0 1px 3px rgba(255,255,255,0.4), 0 4px 10px rgba(0,0,0,0.6)" }} />

                  <div className="edu-card-3d resume-edu-card">
                    <div
                      className="edu-image-wrap resume-edu-img media-zoom-trigger skel-media"
                      role="button"
                      tabIndex={0}
                      aria-label={t({ id: `Perbesar foto ${t(edu.institution)}`, en: `Enlarge photo of ${t(edu.institution)}` })}
                      style={{ flex: "0 0 auto", width: "100%", maxWidth: "260px", position: "relative", background: "var(--bg3)", minHeight: "200px", cursor: "pointer" }}
                      onClick={() => openImageModal(edu.image)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          openImageModal(edu.image);
                        }
                      }}
                      title={t({ id: "Klik untuk perbesar", en: "Click to enlarge" })}
                    >
                      <Image
                        src={edu.image}
                        alt={t(edu.institution)}
                        fill
                        sizes="260px"
                        style={{ objectFit: "cover", opacity: 0.9 }}
                        onLoad={(e) => e.currentTarget.parentElement?.setAttribute("data-loaded", "true")}
                      />
                    </div>

                    <div className="edu-content-wrap resume-edu-content" style={{ flex: "1 1 0%", padding: "2.4rem 2.2rem", display: "flex", flexDirection: "column", justifyContent: "center", position: "relative", zIndex: 2 }}>
                      <div
                        aria-hidden="true"
                        data-parallax="-0.10"
                        data-parallax-max="20"
                        data-parallax-scope="section"
                        style={{ position: "absolute", top: "-12px", right: "20px", fontSize: "8rem", fontWeight: 900, color: "var(--text)", opacity: 0.035, zIndex: 0, pointerEvents: "none", fontFamily: "var(--font-display)" }}
                      >
                        {i + 1}
                      </div>
                      <div style={{ position: "relative", zIndex: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.75rem", marginBottom: "0.9rem" }}>
                          <h3 style={{ fontSize: "1.45rem", fontWeight: 800, lineHeight: 1.3 }}>{t(edu.institution)}</h3>
                          <span style={{ fontSize: "0.76rem", fontFamily: "var(--font-mono)", color: "var(--accent)", background: "rgba(var(--accent-rgb),0.1)", padding: "6px 12px", borderRadius: "5px", border: "1px solid rgba(var(--accent-rgb),0.32)", whiteSpace: "nowrap", fontWeight: 700 }}>
                            {t(edu.period)}
                          </span>
                        </div>
                        <p style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--accent)", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "8px" }}>
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>
                          <span>{t(edu.degree)}</span>
                        </p>
                        <p style={{ fontSize: "0.935rem", color: "var(--text-dim)", lineHeight: 1.78, marginBottom: "1.5rem" }}>
                          {t(edu.desc)}
                        </p>
                        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.85rem" }}>
                          {edu.current ? (
                            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "0.74rem", fontFamily: "var(--font-mono)", letterSpacing: "0.06em", textTransform: "uppercase", color: "#34d399", background: "rgba(16,185,129,0.1)", padding: "6px 12px", borderRadius: "5px", fontWeight: 700, border: "1px solid rgba(16,185,129,0.28)", borderLeft: "2px solid #10b981" }}>
                              {d("lbl_in_progress", "Sedang Ditempuh")}
                            </span>
                          ) : (
                            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "0.74rem", fontFamily: "var(--font-mono)", letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--text-dim)", fontWeight: 600, padding: "6px 12px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "5px" }}>
                              <CheckIcon size={13} strokeWidth={2.5} />
                              <span>{d("lbl_graduated", "Lulus / Selesai")}</span>
                            </span>
                          )}
                          {edu.mapUrl && (
                            <a href={edu.mapUrl} target="_blank" rel="noopener noreferrer" className="action-chip-link" style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "0.75rem", fontFamily: "var(--font-mono)", color: "var(--accent)", border: "1px solid var(--border-accent)", padding: "6px 12px", borderRadius: "5px", textDecoration: "none", fontWeight: 600 }}>
                              <MapPinIcon size={13} strokeWidth={2.2} />
                              <span>{d("lbl_view_location", "Lihat Lokasi")}</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ========== SKILLS & COMPETENCIES ========== */}
      <section id="resume-skills-section" className="section-pad">
        <div className="container">
          <div className="reveal" style={{ marginBottom: "2.5rem" }}>
            <p className="section-label">{d("res_sec_kemampuan", "Kemampuan")}</p>
            <h2 className="section-title">{d("res_chart_t1", "Skill & Tools")}</h2>
            <div className="accent-line" />
            <p style={{ fontSize: "0.92rem", color: "var(--text-muted)", lineHeight: 1.65 }}>
              {d("res_chart_sub", "Teknologi dan perangkat yang aktif digunakan dalam pengembangan proyek nyata.")}
            </p>
          </div>

          <div id="resume-skills-container" className="resume-skills-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%, 280px), 1fr))", gap: "2rem" }}>
            {PROFILE.skills.map((group) => {
              const catKey = typeof group.category === "string" ? group.category : group.category.id;
              return (
                <div
                  key={catKey}
                  className="glass-card reveal"
                  style={{
                    padding: "1.5rem",
                    backgroundImage: group.image
                      ? `linear-gradient(135deg, rgba(8, 12, 20, 0.95) 0%, rgba(8, 12, 20, 0.8) 100%), url('${group.image}')`
                      : undefined,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    border: "1px solid rgba(255,255,255,0.1)",
                    boxShadow: "0 8px 22px rgba(0,0,0,0.3)",
                  }}
                >
                  <h3 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: "0.6rem", color: "var(--text)" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "22px", height: "22px", background: "rgba(var(--accent-rgb),0.14)", borderRadius: "6px", border: "1px solid rgba(var(--accent-rgb),0.28)" }}>
                      <span style={{ width: "6px", height: "6px", borderRadius: "2px", background: "var(--accent)" }} />
                    </span>
                    {t(group.category)}
                  </h3>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", marginTop: "0.5rem" }}>
                    {group.items.map((s) => (
                      <div
                        key={s.name}
                        className="skill-chip-pill"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "8px",
                          background: "rgba(255,255,255,0.04)",
                          border: "1px solid rgba(255,255,255,0.09)",
                          borderRadius: "10px",
                          padding: "7px 14px",
                        }}
                      >
                        {s.icon && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={s.icon}
                            alt={s.name}
                            width={20}
                            height={20}
                            loading="lazy"
                            decoding="async"
                            style={{
                              width: "20px",
                              height: "20px",
                              objectFit: "contain",
                              flexShrink: 0,
                              filter: s.filter || undefined,
                            }}
                          />
                        )}
                        <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "#e2e8f0", whiteSpace: "nowrap" }}>
                          {s.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div id="resume-competencies-heading" className="reveal" style={{ marginTop: "4.5rem", marginBottom: "-1rem", paddingLeft: "0.25rem", borderLeft: "4px solid var(--accent)", display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <h3 style={{ fontSize: "1.35rem", fontWeight: 800, color: "#fff", margin: "0 0 0.35rem 0.85rem" }}>
              {d("res_core_competencies", "Kompetensi Inti & Profesionalisme")}
            </h3>
            <p style={{ color: "rgba(200,210,230,0.8)", fontSize: "0.9rem", margin: "0 0 0 0.85rem" }}>
              {d("res_core_comp_desc", "Implementasi keahlian teknis dan organisasional dari pengalaman nyata di lapangan.")}
            </p>
          </div>

          <div id="competency-grid" className="reveal">
            {COMPETENCIES.map((c, idx) => (
              <div key={idx} className="comp-card" style={{ "--card-glow": c.glow } as React.CSSProperties}>
                <div className="comp-accent-line" style={{ background: c.accentLine }} />
                <div className="comp-icon-wrap" style={{ background: c.iconBg, border: `1px solid ${c.iconBorder}` }} dangerouslySetInnerHTML={{ __html: c.icon }} />
                <div className="comp-title">{t(c.title)}</div>
                <div className="comp-desc">{t(c.desc)}</div>
                <div className="comp-tag-row">
                  {c.tags.map((tag) => (
                    <span key={tag} className="comp-tag" style={{ color: c.tagColor, borderColor: c.tagBorder, background: c.tagBg }}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== TRAINING & BOOTCAMPS (Elevated Before Non-IT Field Internships) ========== */}
      <section
        id="training-section"
        data-pinned-section="resume-training"
        className="section-pad pinned-section-shell"
        style={{ background: "linear-gradient(180deg, var(--bg) 0%, var(--bg2) 16%, var(--bg2) 84%, var(--bg) 100%)" }}
      >
        <div className="container" style={{ maxWidth: "1300px", margin: "0 auto" }}>
          <div className="pinned-split-grid">
            <div className="pinned-sticky-col" data-pin-sticky="">
              <div className="reveal">
                <p className="section-label">{d("res_sec_belajar", "Pengalaman Belajar")}</p>
                <h2 className="section-title">
                  {d("res_hist_train", "Pelatihan & Bootcamp")}
                </h2>
                <div className="accent-line" />
              </div>
              <PinnedStageMonitor
                kicker={t({ id: "Pelatihan Aktif", en: "Active Training" })}
                navAriaLabel={t({ id: "Navigasi daftar pelatihan", en: "Training records navigation" })}
                steps={visibleTrainings.map((tr, idx) => ({
                  id: `training-step-${idx}`,
                  title: t(tr.title),
                  sub: `${tr.organizer} · ${t(tr.period)}`,
                }))}
              />
            </div>

            <div className="pinned-track-col">
              <div id="training-list" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                {visibleTrainings.map((tr, i) => (
                  <div
                    key={i}
                    id={`training-step-${i}`}
                    data-pin-step={String(i)}
                    data-pin-title={t(tr.title)}
                    data-pin-sub={`${tr.organizer} · ${t(tr.period)}`}
                    className="glass-card tilt-card training-card-item"
                style={{ padding: 0, position: "relative", overflow: "hidden", border: "1px solid rgba(0,212,255,0.2)", boxShadow: "0 8px 22px rgba(0,0,0,0.3)", borderRadius: "18px" }}
              >
                <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)", backgroundSize: "20px 20px", zIndex: 0, pointerEvents: "none", opacity: 0.6 }} />
                {tr.image && (
                  <div style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: "40%", backgroundImage: `url('${tr.image}')`, backgroundSize: "cover", backgroundPosition: "center", opacity: 0.1, zIndex: 0, maskImage: "linear-gradient(to right, transparent, black 60%)", WebkitMaskImage: "linear-gradient(to right, transparent, black 60%)" }} />
                )}

                <div className="training-card-body" style={{ padding: "1.75rem", position: "relative", zIndex: 2, display: "grid", gridTemplateColumns: "1fr auto", gap: "1.5rem", alignItems: "center" }}>
                  <div>
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.65rem", marginBottom: "0.75rem" }}>
                      <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--bg)", background: "var(--accent)", padding: "3px 10px", borderRadius: "6px" }}>
                        {t({ id: "PELATIHAN", en: "TRAINING" })}
                      </span>
                      <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
                        {t(tr.period)}
                      </span>
                    </div>
                    <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--text)", marginBottom: "0.4rem", lineHeight: 1.3 }}>
                      {t(tr.title)}
                    </h3>
                    <p style={{ fontSize: "0.875rem", fontWeight: 700, color: "var(--accent)", marginBottom: "1rem" }}>
                      {tr.organizer}
                    </p>
                    <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: 1.7, maxWidth: "600px", margin: 0 }}>
                      {t(tr.desc)}
                    </p>
                  </div>

                  <div className="training-card-btns" style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                    {tr.image && (
                      <button
                        type="button"
                        onClick={() => openImageModal(tr.image!)}
                        className="btn-ghost"
                        style={{ padding: "8px 14px", fontSize: "0.75rem" }}
                      >
                        {t({ id: "Lihat Sertifikat", en: "View Certificate" })}
                      </button>
                    )}
                    {tr.url && (
                      <a
                        href={tr.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary"
                        style={{ padding: "8px 14px", fontSize: "0.75rem" }}
                      >
                        {t({ id: "Buka PDF", en: "Open PDF" })}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {PROFILE.training.length > 4 && (
            <div id="training-btn-container" style={{ textAlign: "center", marginTop: "2rem" }}>
              <button
                type="button"
                onClick={() => {
                  if (trainingExpanded) {
                    pendingSectionAnchorRef.current = { id: "training-section", mode: "collapse" };
                    setTrainingExpanded(false);
                  } else {
                    setTrainingExpanded(true);
                  }
                }}
                className="btn-ghost"
                style={{ padding: "10px 24px", fontWeight: 600, borderRadius: "99px", display: "inline-flex", alignItems: "center", gap: "8px" }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d={trainingExpanded ? "M18 15l-6-6-6 6" : "M6 9l6 6 6-6"} />
                </svg>
                <CascadeText
                  text={
                    trainingExpanded
                      ? t({ id: "Tampilkan Lebih Sedikit", en: "Show Less" })
                      : `${t({ id: "Lihat Semua", en: "View All" })} (${PROFILE.training.length})`
                  }
                  variant="tight"
                />
              </button>
            </div>
          )}
            </div>
          </div>
        </div>
      </section>

      {/* ========== EXPERIENCE ========== */}
      <section
        id="resume-experience-section"
        data-pinned-section="resume-experience"
        className="section-pad pinned-section-shell"
      >
        <div className="container" style={{ maxWidth: "1300px", margin: "0 auto" }}>
          <div className="pinned-split-grid">
            <div className="pinned-sticky-col" data-pin-sticky="">
              <div className="reveal">
                <p className="section-label">{d("res_stat_exp", "Pengalaman")}</p>
                <h2 className="section-title">{d("res_hist_work", "Riwayat Kerja & Magang")}</h2>
                <div className="accent-line" />
              </div>
              <PinnedStageMonitor
                kicker={t({ id: "Pengalaman Aktif", en: "Active Record" })}
                navAriaLabel={t({ id: "Navigasi riwayat kerja", en: "Work experience navigation" })}
                steps={PROFILE.experience.map((exp, idx) => ({
                  id: `exp-step-${idx}`,
                  title: t(exp.role),
                  sub: `${t(exp.company)} · ${t(exp.period)}`,
                  accent: ["#00d4ff", "#a78bfa", "#34d399"][idx % 3],
                }))}
              />
            </div>

            <StackingCardsDeck
              deckId="resume-experience"
              id="experience-list"
              variant="experience"
              itemRoleLabel={t({ id: "Pengalaman", en: "Experience" })}
              items={PROFILE.experience.map((exp, idx) => {
                const expAccent = ["#00d4ff", "#a78bfa", "#34d399"][idx % 3];
                return {
                  id: `exp-step-${idx}`,
                  label: t(exp.period),
                  badge: t(exp.type),
                  subtitle: t(exp.company),
                  title: t(exp.role),
                  bullets: exp.tasks.map((task) => t(task)),
                  imageUrl: exp.image,
                  accentColor: expAccent,
                  glowColor: `${expAccent}44`,
                  pinSub: `${t(exp.company)} · ${t(exp.period)}`,
                  action: exp.mapUrl
                    ? {
                        label: d("lbl_view_location", "Lihat Lokasi"),
                        href: exp.mapUrl,
                        external: true,
                        icon: "map",
                      }
                    : undefined,
                };
              })}
            />
          </div>
        </div>
      </section>

      {/* ========== CERTIFICATES (Horizontal Exhibition + Expandable Full Grid) ========== */}
      {(() => {
        const useCertHorizontal = !certsExpanded && visibleCerts.length > 1;

        const certTabsBar = (
          <div
            ref={certTabsRef}
            role="tablist"
            className="mobile-snap-pills resume-cert-tabs sliding-pill-group"
            aria-label={t({ id: "Filter kategori sertifikat", en: "Filter certificates by category" })}
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.55rem",
              marginTop: "1.15rem",
            }}
          >
            <span ref={certTabsPillRef} className="filter-pill-slider" aria-hidden="true" />
            {certTabs.map((tab) => {
              const active = certCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    const sec = document.getElementById("certs-section");
                    if (sec && sec.getBoundingClientRect().top < -40) {
                      pendingSectionAnchorRef.current = { id: "certs-section", mode: "snap-top" };
                    }
                    setCertCategory(tab.id);
                    if (tab.id !== "all") setCertsExpanded(false);
                  }}
                  className={`filter-pill ${active ? "active" : ""}`}
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                >
                  <span>{d(tab.key, tab.fallback)}</span>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.72rem",
                      opacity: active ? 0.9 : 0.7,
                    }}
                  >
                    ({tab.count})
                  </span>
                </button>
              );
            })}
          </div>
        );

        const certExpandBtn =
          certCategory === "all" && filteredCerts.length > 6 ? (
            <div id="certs-btn-container" style={{ textAlign: "center", marginTop: useCertHorizontal ? "1rem" : "2.5rem", paddingBottom: useCertHorizontal ? "3rem" : 0 }}>
              <button
                type="button"
                onClick={() => {
                  pendingSectionAnchorRef.current = { id: "certs-section", mode: "snap-top" };
                  setCertsExpanded((prev) => !prev);
                }}
                className="btn-ghost"
                style={{ padding: "10px 24px", fontWeight: 600, borderRadius: "99px", display: "inline-flex", alignItems: "center", gap: "8px" }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d={certsExpanded ? "M18 15l-6-6-6 6" : "M6 9l6 6 6-6"} />
                </svg>
                <CascadeText
                  text={
                    certsExpanded
                      ? t({ id: "Tampilkan Lebih Sedikit", en: "Show Less" })
                      : `${t({ id: "Lihat Semua", en: "View All" })} (${filteredCerts.length})`
                  }
                  variant="tight"
                />
              </button>
            </div>
          ) : null;

        const renderCertCard = (c: (typeof PROFILE.certificates)[number], i: number, isHorizontal: boolean) => (
          <div
            key={`${certCategory}-${t(c.name)}-${i}`}
            data-hscroll-card={isHorizontal ? "" : undefined}
            className={`project-card tilt-card cert-card-item ${!isHorizontal ? "catalog-stagger-item" : ""}`.trim()}
            style={{
              display: "flex",
              background: "var(--surface2)",
              flexDirection: "column",
              height: "100%",
              cursor: "default",
              ["--stagger-i" as string]: Math.min(i, 7),
            }}
          >
            <div
              className="media-zoom-trigger skel-media"
              role="button"
              tabIndex={0}
              aria-label={t({ id: `Perbesar sertifikat ${t(c.name)}`, en: `Enlarge certificate ${t(c.name)}` })}
              style={{ flex: "0 0 auto", overflow: "hidden", height: "180px", position: "relative", background: "var(--bg3)", cursor: "pointer" }}
              onClick={() => openImageModal(c.image)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openImageModal(c.image);
                }
              }}
              title={t({ id: "Klik untuk perbesar sertifikat", en: "Click to enlarge certificate" })}
            >
              <Image
                src={c.image}
                alt={t(c.name)}
                fill
                quality={65}
                loading={i < 3 ? "eager" : "lazy"}
                sizes="(max-width: 640px) 84vw, (max-width: 1024px) 50vw, 340px"
                style={{ objectFit: "cover", opacity: 0.92 }}
                onLoad={(e) => e.currentTarget.parentElement?.setAttribute("data-loaded", "true")}
              />
              <div style={{ position: "absolute", top: "12px", right: "12px", background: "rgba(8,13,26,0.9)", padding: "4px 10px", borderRadius: "99px", fontSize: "0.74rem", fontFamily: "var(--font-mono)", fontWeight: 600, color: "#fff", border: "1px solid rgba(255,255,255,0.14)", display: "inline-flex", alignItems: "center", gap: "5px", pointerEvents: "none" }}>
                <CalendarIcon size={12} style={{ color: "var(--accent)", flexShrink: 0 }} />
                <span>{c.year}</span>
              </div>
            </div>

            <div style={{ flex: "1 1 auto", padding: "1.25rem", display: "flex", flexDirection: "column" }}>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 700, marginBottom: "0.35rem", lineHeight: 1.4 }}>
                {t(c.name)}
              </h3>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontFamily: "var(--font-mono)", display: "flex", alignItems: "center", gap: "6px", marginBottom: "1rem", flex: "1 1 auto" }}>
                <BuildingIcon size={13} style={{ color: "var(--accent)", flexShrink: 0 }} />
                <span>{c.issuer}</span>
              </p>

              {c.pdfUrl && (
                <div style={{ marginTop: "auto" }}>
                  <a
                    href={c.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="action-chip-link"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "0.75rem",
                      color: "var(--accent)",
                      border: "1px solid var(--border-accent)",
                      padding: "6px 12px",
                      borderRadius: "8px",
                      textDecoration: "none",
                      fontWeight: 600,
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="12" y1="18" x2="12" y2="12" />
                      <line x1="9" y1="15" x2="15" y2="15" />
                    </svg>
                    <CascadeText text={t({ id: "Buka PDF", en: "Open PDF" })} variant="tight" />
                  </a>
                </div>
              )}
            </div>
          </div>
        );

        if (useCertHorizontal) {
          return (
            <HorizontalScrollExhibition
              id="certs-section"
              sectionKey="resume-certs"
              trackId="certs-list"
              cardWidth="compact"
              itemCount={visibleCerts.length}
              style={{ background: "linear-gradient(180deg, var(--bg) 0%, var(--bg2) 16%, var(--bg2) 84%, var(--bg) 100%)" }}
              eyebrow={<p className="section-label">{d("res_sec_pencapaian", "Pencapaian")}</p>}
              title={
                <h2 className="section-title" style={{ marginBottom: "0.35rem" }}>
                  {d("res_hist_cert", "Sertifikat & Penghargaan")}
                </h2>
              }
              subtitle={<div className="accent-line" style={{ marginBottom: 0 }} />}
              showHud={false}
              belowHeader={certTabsBar}
              afterRunway={certExpandBtn}
              hintDesktop={t({ id: "Gulir atau geser menyamping untuk menelusuri sertifikat", en: "Scroll or drag sideways to browse certificates" })}
              hintMobile={t({ id: "Geser menyamping untuk melihat sertifikat", en: "Swipe sideways to browse certificates" })}
              prevAriaLabel={t({ id: "Sertifikat sebelumnya", en: "Previous certificate" })}
              nextAriaLabel={t({ id: "Sertifikat berikutnya", en: "Next certificate" })}
            >
              {visibleCerts.map((c, i) => renderCertCard(c, i, true))}
            </HorizontalScrollExhibition>
          );
        }

        return (
          <section id="certs-section" className="section-pad" style={{ background: "linear-gradient(180deg, var(--bg) 0%, var(--bg2) 16%, var(--bg2) 84%, var(--bg) 100%)" }}>
            <div className="container" style={{ maxWidth: "1300px", margin: "0 auto" }}>
              <div className="reveal" style={{ marginBottom: "0.75rem" }}>
                <p className="section-label">{d("res_sec_pencapaian", "Pencapaian")}</p>
                <h2 className="section-title">
                  {d("res_hist_cert", "Sertifikat & Penghargaan")}
                </h2>
                <div className="accent-line" />
              </div>

              <div style={{ marginBottom: "2rem" }}>{certTabsBar}</div>

              <div
                id="certs-list"
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit,minmax(min(100%, 280px), 1fr))",
                  gap: "1.5rem",
                }}
              >
                {visibleCerts.map((c, i) => renderCertCard(c, i, false))}
              </div>

              {certExpandBtn}
            </div>
          </section>
        );
      })()}

      {/* ========== CROSS-ROUTE PORTFOLIO & LEADERSHIP REFERENCE (Zero Duplication) ========== */}
      <section className="section-pad">
        <div className="container" style={{ maxWidth: "1300px", margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: "1.5rem" }}>
            <Link
              href="/projects"
              className="glass-card tilt-card reveal ct-trigger"
              style={{
                padding: "1.85rem 2rem",
                textDecoration: "none",
                color: "inherit",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "1rem",
                borderLeft: "3px solid var(--accent)",
              }}
            >
              <div>
                <p className="section-label" style={{ marginBottom: "0.45rem" }}>
                  {t({ id: "Katalog Karya Nyata", en: "Verified Project Catalog" })}
                </p>
                <h2 style={{ fontSize: "1.3rem", fontWeight: 800, margin: "0 0 0.55rem", color: "var(--text)" }}>
                  {t({ id: `${PROJECTS.length} Proyek Portofolio`, en: `${PROJECTS.length} Portfolio Projects` })}
                </h2>
                <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--text-muted)", lineHeight: 1.65 }}>
                  {t({
                    id: "Lihat studi kasus lengkap 9 aplikasi web (GitArch, CatatResik, WMS, JogjaCourt, CMS Sibuku, dll.) dan 6 desain UI/visual beserta demo langsung & repositori.",
                    en: "Explore full case studies across 9 web apps (GitArch, CatatResik, WMS, JogjaCourt, CMS Sibuku, etc.) and 6 UI/visual designs with live demos & repositories.",
                  })}
                </p>
              </div>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", fontWeight: 700, color: "var(--accent)", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                <CascadeText text={t({ id: "Buka Halaman Proyek", en: "Open Projects Page" })} variant="tight" hoverColor="#ffffff" />
                <span aria-hidden="true">→</span>
              </span>
            </Link>

            <Link
              href="/about#about-org-section"
              className="glass-card tilt-card reveal ct-trigger"
              style={{
                padding: "1.85rem 2rem",
                textDecoration: "none",
                color: "inherit",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "1rem",
                borderLeft: "3px solid #a78bfa",
              }}
            >
              <div>
                <p className="section-label" style={{ marginBottom: "0.45rem", color: "#c4b5fd" }}>
                  {t({ id: "Kepemimpinan & Komunitas", en: "Leadership & Community" })}
                </p>
                <h2 style={{ fontSize: "1.3rem", fontWeight: 800, margin: "0 0 0.55rem", color: "var(--text)" }}>
                  {t({ id: `${PROFILE.organization.length} Pengalaman Organisasi`, en: `${PROFILE.organization.length} Organizational Roles` })}
                </h2>
                <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--text-muted)", lineHeight: 1.65 }}>
                  {t({
                    id: "Rekam jejak kepemimpinan sebagai Ketua UKM Badminton UNU Yogyakarta, pengurus PAC IPNU Mantrijeron, Media UKM JQH IAC (2 periode), dan Ketua Irmas Darussalam.",
                    en: "Leadership record as Chair of UNU Yogyakarta Badminton Club, PAC IPNU Mantrijeron officer, UKM JQH IAC Media Officer (2 terms), and Chair of Irmas Darussalam.",
                  })}
                </p>
              </div>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", fontWeight: 700, color: "#c4b5fd", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                <CascadeText text={t({ id: "Lihat Organisasi di Tentang", en: "View Leadership on About" })} variant="tight" hoverColor="#ffffff" />
                <span aria-hidden="true">→</span>
              </span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

