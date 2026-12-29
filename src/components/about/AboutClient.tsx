"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { PROFILE, PROJECTS } from "@/data/profile";
import { usePortfolio } from "@/context/PortfolioContext";
import { useCountUpGroup } from "@/hooks/useCountUpGroup";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { ChevronDownIcon, MailIcon, MapPinIcon } from "@/components/Icons";
import DropdownMenu from "@/components/ui/DropdownMenu";
import PinnedStageMonitor from "@/components/ui/PinnedStageMonitor";
import HorizontalScrollExhibition from "@/components/ui/HorizontalScrollExhibition";
import DepthStageBackdrop from "@/components/ui/DepthStageBackdrop";

const CORE_VALUES = [
  {
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>`,
    title: "Terus Belajar",
    desc: "Membiasakan diri belajar dari dokumentasi resmi, studi kasus proyek, dan evaluasi kode secara rutin.",
    bg: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80",
    color: "#00d4ff",
  },
  {
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
    title: "Kerja Tim",
    desc: "Pernah memimpin organisasi, saya memahami pentingnya kolaborasi, empati, dan komunikasi efektif.",
    bg: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&q=80",
    color: "#a78bfa",
  },
  {
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`,
    title: "Adaptif",
    desc: "Terbiasa menyesuaikan diri dengan kebutuhan proyek dan perangkat baru melalui latihan langsung dan ketekunan.",
    bg: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&q=80",
    color: "#fbbf24",
  },
  {
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>`,
    title: "Sistematis & Terstruktur",
    desc: "Berbekal kecakapan administratif dan manajerial, saya memastikan setiap kode, dokumentasi, dan pelaporan data terkelola secara rapi dan profesional.",
    bg: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=600&q=80",
    color: "#10b981",
  },
  {
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`,
    title: "Problem Solver",
    desc: "Berorientasi pada solusi. Saya melihat error sebagai tantangan menarik, bukan hambatan yang menghentikan.",
    bg: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&q=80",
    color: "#f43f5e",
  },
  {
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>`,
    title: "Pemikiran Analitis",
    desc: "Membongkar masalah sistem kompleks menjadi bagian kecil yang dapat dikelola, dan dieksekusi secara terstruktur.",
    bg: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=600&q=80",
    color: "#3b82f6",
  },
  {
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>`,
    title: "Alur Kerja Terukur",
    desc: "Menggunakan alat bantu pengembangan modern, termasuk AI secara selektif, untuk riset dokumentasi dan pengecekan bug tanpa melewatkan pemahaman kode.",
    bg: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=600&q=80",
    color: "#a855f7",
  },
  {
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line></svg>`,
    title: "Fokus Pengguna (UI/UX)",
    desc: "Mengutamakan antarmuka yang mudah dipahami, responsif di berbagai ukuran layar, dan nyaman digunakan sehari-hari.",
    bg: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=600&q=80",
    color: "#f97316",
  },
  {
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>`,
    title: "Administrasi Office",
    desc: "Terampil mengoperasikan Microsoft Office (Word, Excel, PowerPoint) untuk menyusun dokumentasi, pelaporan, dan pengelolaan data administratif secara efisien.",
    bg: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&q=80",
    color: "#14b8a6",
  },
];

export default function AboutClient() {
  const { d, t, lang, openImageModal } = usePortfolio();
  const smoothScrollTo = useSmoothScroll();
  const bioHeadingWrapRef = useRef<HTMLDivElement>(null);
  const bioHeadingTextRef = useRef<HTMLSpanElement>(null);
  const aboutStatsRef = useRef<HTMLDivElement>(null);
  const aboutStatNumRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [bioTypingDone, setBioTypingDone] = useState(false);

  useCountUpGroup({
    containerRef: aboutStatsRef,
    itemRefs: aboutStatNumRefs,
    targets: [PROFILE.semester || 5, PROJECTS.length, PROFILE.certificates.length],
    prefixes: ["Sem. ", "", ""],
    duration: 760,
    threshold: 0.1,
  });

  const jumpToAboutSection = (sectionId: string) => {
    smoothScrollTo(sectionId);
  };

  const aboutSectionOptions = [
    {
      id: "bio",
      label: d("abt_hello_yazid", "Latar Belakang"),
      description: t({ id: "Profil singkat & kemampuan bahasa", en: "Bio narrative & languages" }),
      onSelect: () => jumpToAboutSection("about-bio-section"),
    },
    {
      id: "values",
      label: d("abt_prin_h2", "Nilai yang Saya Pegang"),
      description: t({ id: "Prinsip kerja & pola kolaborasi", en: "Core engineering principles" }),
      badge: `${CORE_VALUES.length}`,
      onSelect: () => jumpToAboutSection("about-values-section"),
    },
    {
      id: "education",
      label: d("abt_edu_h2", "Riwayat Pendidikan"),
      description: t({ id: "UNU Yogyakarta & SMK vokasi", en: "University & vocational track" }),
      badge: `${PROFILE.education.length}`,
      onSelect: () => jumpToAboutSection("about-education-section"),
    },
    {
      id: "org",
      label: d("abt_org_h2", "Pengalaman Organisasi"),
      description: t({ id: "Kepemimpinan IPNU & UKM", en: "Leadership in IPNU & UKM" }),
      badge: `${PROFILE.organization.length}`,
      onSelect: () => jumpToAboutSection("about-org-section"),
    },
  ];

  const targetGreeting = d("abt_hello_yazid", "Halo, saya Yazid").trim();

  // Zero-re-render repeatable Typewriter for Bio heading (mutates textContent via ref, 0 per-char React re-renders!)
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      if (bioHeadingTextRef.current) bioHeadingTextRef.current.textContent = targetGreeting;
      setBioTypingDone(true);
      return;
    }

    const wrap = bioHeadingWrapRef.current;
    let active = false;
    let timer = 0;

    const startTyping = () => {
      if (active) return;
      active = true;
      clearTimeout(timer);
      setBioTypingDone(false);
      if (bioHeadingTextRef.current) bioHeadingTextRef.current.textContent = "";
      let idx = 0;
      const step = () => {
        if (idx < targetGreeting.length) {
          idx += 1;
          if (bioHeadingTextRef.current) {
            bioHeadingTextRef.current.textContent = targetGreeting.slice(0, idx);
          }
          timer = window.setTimeout(step, idx > 15 ? 80 : 48);
        } else {
          timer = window.setTimeout(() => setBioTypingDone(true), 220);
        }
      };
      timer = window.setTimeout(step, 140);
    };

    if (!wrap) {
      startTyping();
      return () => clearTimeout(timer);
    }

    const enterIo = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        if (latest?.isIntersecting && !active) {
          startTyping();
          enterIo.disconnect();
        }
      },
      { threshold: 0.05 }
    );

    enterIo.observe(wrap);

    return () => {
      enterIo.disconnect();
      clearTimeout(timer);
    };
  }, [lang, targetGreeting]);

  const sortedOrg = useMemo(() => {
    return [...PROFILE.organization].sort((a, b) => {
      const getScore = (val: typeof a.period) => {
        const str = typeof val === "object" ? val.id || "" : val || "";
        if (str.toLowerCase().includes("sekarang")) return 9999;
        const m = str.match(/\d{4}/g);
        return m ? Math.max(...m.map(Number)) : 0;
      };
      return getScore(b.period) - getScore(a.period);
    });
  }, []);

  const bioChapters = [
    { key: "abt_new_p1", label: t({ id: "Latar Akademik", en: "Academic Background" }), bg: "rgba(var(--accent-rgb),0.04)", border: "rgba(var(--accent-rgb),0.12)", left: "var(--accent)", accentHex: "#00d4ff", glow: "rgba(var(--accent-rgb),0.08)" },
    { key: "abt_new_p2", label: t({ id: "Kebiasaan Kerja & Tim", en: "Work Habits & Teamwork" }), bg: "rgba(139,92,246,0.04)", border: "rgba(139,92,246,0.12)", left: "#8b5cf6", accentHex: "#8b5cf6", glow: "rgba(139,92,246,0.08)" },
    { key: "abt_new_p3", label: t({ id: "Fokus Software Engineering", en: "Software Engineering Focus" }), bg: "rgba(16,185,129,0.04)", border: "rgba(16,185,129,0.12)", left: "#10b981", accentHex: "#10b981", glow: "rgba(16,185,129,0.08)" },
    { key: "abt_new_p4", label: t({ id: "Administrasi & Alur Kerja", en: "Administration & Workflow" }), bg: "rgba(251,146,60,0.04)", border: "rgba(251,146,60,0.12)", left: "#fb923c", accentHex: "#fb923c", glow: "rgba(251,146,60,0.08)" },
  ];

  const bioPinSteps = [
    ...bioChapters.map((ch, idx) => ({
      id: `about-bio-step-${idx}`,
      title: ch.label,
      accent: ch.accentHex,
    })),
    {
      id: "about-bio-step-4",
      title: d("abt_lang_h3", "Bahasa"),
      accent: "#00d4ff",
    },
  ];

  return (
    <main id="main-content">
      {/* ========== 4-LAYER EDITORIAL DEPTH HERO ========== */}
      <section
        id="about-hero"
        className="depth-stage-shell"
        data-depth-stage="about"
        style={{
          padding: "calc(5.5rem + 68px) 0 4.85rem",
          background: "linear-gradient(180deg, var(--bg2) 0%, var(--bg2) 78%, var(--bg) 100%)",
          position: "relative",
          overflow: "hidden",
          minHeight: "340px",
          display: "flex",
          alignItems: "center",
        }}
      >
        <DepthStageBackdrop
          watermark="YAZID"
          watermarkSub="INFORMATICS · YOGYAKARTA"
          align="right"
          nextBg="bg"
        />
        <div
          className="glow-blob"
          aria-hidden="true"
          data-parallax="-0.22"
          data-parallax-x="0.06"
          data-parallax-max="46"
          data-parallax-origin="top"
          data-parallax-scope="section"
          style={{ width: "600px", height: "600px", background: "rgba(var(--accent-rgb),0.08)", top: "-160px", right: "-140px", zIndex: 0 }}
        />
        <div
          className="glow-blob"
          aria-hidden="true"
          data-parallax="-0.14"
          data-parallax-x="-0.05"
          data-parallax-max="34"
          data-parallax-origin="top"
          data-parallax-scope="section"
          style={{ width: "300px", height: "300px", background: "rgba(139,92,246,0.06)", bottom: "-80px", left: "-60px", zIndex: 0 }}
        />

        <div
          aria-hidden="true"
          data-parallax="-0.18"
          data-parallax-max="32"
          data-parallax-origin="top"
          data-parallax-scope="section"
          style={{ position: "absolute", top: "30%", right: "18%", width: "10px", height: "10px", borderRadius: "50%", background: "var(--accent)", opacity: 0.5, animation: "heroOrb1 5s ease-in-out infinite", zIndex: 0, boxShadow: "0 0 12px var(--accent)" }}
        />
        <div
          aria-hidden="true"
          data-parallax="0.10"
          data-parallax-max="22"
          data-parallax-origin="top"
          data-parallax-scope="section"
          style={{ position: "absolute", top: "60%", right: "30%", width: "6px", height: "6px", borderRadius: "50%", background: "#8b5cf6", opacity: 0.4, animation: "heroOrb2 7s ease-in-out infinite", zIndex: 0, boxShadow: "0 0 8px #8b5cf6" }}
        />
        <div
          aria-hidden="true"
          data-parallax="-0.10"
          data-parallax-max="24"
          data-parallax-origin="top"
          data-parallax-scope="section"
          style={{ position: "absolute", top: "20%", left: "40%", width: "4px", height: "4px", borderRadius: "50%", background: "#10b981", opacity: 0.5, animation: "heroOrb1 6s ease-in-out infinite reverse", zIndex: 0, boxShadow: "0 0 6px #10b981" }}
        />

        <div className="container depth-stage-container" style={{ width: "100%" }}>
          <div className="robot-dock-anchor robot-dock-about" data-robot-dock="about" aria-hidden="true" />
          <div
            className="reveal depth-fg-elevated"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "0.75rem",
              marginBottom: "1.5rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--text-dim)" }}>
              <Link href="/" className="editorial-inline-link" style={{ color: "var(--text-dim)", textDecoration: "none" }}>
                {d("nav_home", "Beranda")}
              </Link>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 18l6-6-6-6" />
              </svg>
              <span style={{ color: "var(--accent)" }}>{d("nav_about", "Tentang")}</span>
            </div>

            <DropdownMenu
              triggerId="about-jump-btn"
              menuId="about-jump-dropdown"
              ariaLabel={t({ id: "Lompat ke bagian profil", en: "Jump to about section" })}
              triggerClassName="dd4d-pill-trigger"
              heading={t({ id: "Bagian Profil", en: "Profile Sections" })}
              align="right"
              minWidth={254}
              portal
              roleVariant="menu"
              options={aboutSectionOptions}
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
                      {t({ id: "Navigasi Cepat", en: "Quick Jump" })}
                    </span>
                  </span>
                  <ChevronDownIcon size={13} className="dd4d-chevron" />
                </>
              )}
            />
          </div>

          {/* Layer 3: Narrative Heading & Lead Copy (sinks smoothly behind Layer 4 horizon & foreground stats) */}
          <div data-depth-layer="3" data-depth-y="0.15" data-depth-fade="0.30">
            <div className="reveal editorial-eyebrow" style={{ marginBottom: "1.25rem" }}>
              <span className="editorial-eyebrow-rule" aria-hidden="true" />
              <span className="editorial-eyebrow-text">
                {d("abt_badge", "mengenal saya")}
              </span>
            </div>

            <h1 className="reveal" style={{ fontSize: "clamp(2.5rem,6vw,4.2rem)", fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 1.05, marginBottom: "1rem" }}>
              <span style={{ display: "block", color: "var(--text)" }}>{d("abt_h1", "Tentang")}</span>
              <span style={{ display: "block", background: "linear-gradient(125deg,#ffffff 20%,var(--accent) 55%,#8b5cf6 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                Yazid Ardani
              </span>
            </h1>

            <p
              className="reveal"
              style={{ color: "#93afd4", maxWidth: "520px", lineHeight: 1.85, fontSize: "1rem", fontWeight: 400, marginBottom: "2.5rem" }}
              dangerouslySetInnerHTML={{ __html: d("abt_hero_p") }}
            />
          </div>

          {/* Foreground Layer 4 Stats Row (glides crisply in front of receding headline & watermark) */}
          <div
            ref={aboutStatsRef}
            className="reveal about-hero-stats-row depth-fg-elevated"
            data-depth-layer="4"
            data-depth-y="-0.035"
            style={{ display: "flex", flexWrap: "wrap", gap: "1.2rem" }}
          >
            <div className="about-hero-stat tilt-card" style={{ "--sc": "#00d4ff" } as React.CSSProperties}>
              <span
                ref={(el) => { aboutStatNumRefs.current[0] = el; }}
                className="about-hero-stat-num tabular-num"
                style={{ color: "#00d4ff" }}
              >
                Sem. {PROFILE.semester}
              </span>
              <span className="about-hero-stat-label">{d("abt_stat1_lbl", "Informatika")}</span>
            </div>
            <div className="about-hero-stat tilt-card" style={{ "--sc": "#8b5cf6" } as React.CSSProperties}>
              <span
                ref={(el) => { aboutStatNumRefs.current[1] = el; }}
                className="about-hero-stat-num tabular-num"
                style={{ color: "#8b5cf6" }}
              >
                {PROJECTS.length}
              </span>
              <span className="about-hero-stat-label">{d("abt_stat2_lbl", "Proyek Portofolio")}</span>
            </div>
            <div className="about-hero-stat tilt-card" style={{ "--sc": "#10b981" } as React.CSSProperties}>
              <span
                ref={(el) => { aboutStatNumRefs.current[2] = el; }}
                className="about-hero-stat-num tabular-num"
                style={{ color: "#10b981" }}
              >
                {PROFILE.certificates.length}
              </span>
              <span className="about-hero-stat-label">{d("abt_stat3_lbl", "Sertifikat Terverifikasi")}</span>
            </div>
            <div className="about-hero-stat tilt-card" style={{ "--sc": "#f59e0b" } as React.CSSProperties}>
              <span className="about-hero-stat-num" style={{ color: "#f59e0b" }}>Open</span>
              <span className="about-hero-stat-label">{t({ id: "Magang & Kolaborasi", en: "Internships & Collab" })}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ========== BIO SECTION ========== */}
      <section id="about-bio-section" data-pinned-section="about-bio" className="section-pad pinned-section-shell">
        <div className="container">
          <div className="about-grid" style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "4rem", alignItems: "start" }}>
            {/* Pinned Avatar, Identity & Chapter Monitor */}
            <div
              className="reveal about-avatar-col pinned-sticky-col"
              data-pin-sticky=""
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.15rem", width: "min(100%, 316px)", minWidth: "min(100%, 296px)" }}
            >
              <div className="avatar-ring about-avatar-outer" style={{ width: "184px", height: "184px", position: "relative" }}>
                <div className="avatar-spin-ring" style={{ position: "absolute", inset: "-6px", borderRadius: "50%", background: "conic-gradient(from 0deg, transparent 0%, var(--accent) 50%, transparent 100%)", animation: "spin 4s linear infinite", opacity: 0.6, zIndex: 0 }} />
                <div className="about-avatar-inner" style={{ position: "relative", zIndex: 1, width: "184px", height: "184px", borderRadius: "50%", background: "linear-gradient(135deg,var(--bg3),var(--bg2))", border: "4px solid rgba(var(--accent-rgb),0.8)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", boxShadow: "0 15px 40px rgba(0,0,0,0.6), inset 0 0 30px rgba(var(--accent-rgb),0.4)" }}>
                  <Image
                    src="/assets/Foto_Profil/foto yazid.jpeg"
                    alt="Foto profil Muchamad Yazid Ardani"
                    width={184}
                    height={184}
                    preload
                    fetchPriority="high"
                    style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.05) saturate(1.1)", borderRadius: "50%" }}
                  />
                </div>
              </div>

              <div className="glass-card" style={{ padding: "1.35rem 1.4rem", width: "100%", textAlign: "center", boxShadow: "0 12px 26px rgba(0,0,0,0.4)", border: "1px solid rgba(var(--accent-rgb),0.25)", position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "4px", background: "linear-gradient(90deg,transparent,var(--accent),transparent)" }} />
                <h2 style={{ fontSize: "1.28rem", fontWeight: 800, marginBottom: "0.35rem", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
                  {PROFILE.name}
                </h2>
                <div style={{ display: "inline-block", padding: "5px 14px", background: "rgba(var(--accent-rgb),0.08)", border: "1px solid rgba(var(--accent-rgb),0.2)", borderRadius: "50px", marginBottom: "1.05rem", boxShadow: "inset 0 0 10px rgba(var(--accent-rgb),0.05)" }}>
                  <p style={{ fontSize: "0.72rem", color: "var(--accent)", fontFamily: "var(--font-mono)", margin: 0, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" }}>
                    Web Developer · UI/UX Enthusiast
                  </p>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.52rem" }}>
                  <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", fontSize: "0.82rem", color: "var(--text-muted)", background: "rgba(255,255,255,0.03)", padding: "0.58rem 0.85rem", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <MapPinIcon size={16} style={{ color: "var(--accent)", flexShrink: 0 }} />
                    <span style={{ fontWeight: 500 }}>{PROFILE.location}</span>
                  </div>
                  <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", fontSize: "0.82rem", color: "var(--text-muted)", background: "rgba(255,255,255,0.03)", padding: "0.58rem 0.85rem", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" style={{ flexShrink: 0 }}><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.07 1.18 2 2 0 012.03 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.61 6.61l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" /></svg>
                    <span style={{ fontWeight: 500 }}>{PROFILE.phone}</span>
                  </div>
                  <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", fontSize: "0.82rem", color: "var(--text-muted)", background: "rgba(255,255,255,0.03)", padding: "0.58rem 0.85rem", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <MailIcon size={16} style={{ color: "var(--accent)", flexShrink: 0 }} />
                    <span style={{ fontWeight: 500 }}>{PROFILE.email}</span>
                  </div>
                </div>

                <Link href="/contact" className="btn-primary" style={{ marginTop: "1.15rem", width: "100%", justifyContent: "center", fontSize: "0.86rem", padding: "0.76rem", fontWeight: 700, boxShadow: "0 10px 25px rgba(var(--accent-rgb),0.4)" }}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                  <span>{d("abt_contact", "Hubungi Saya")}</span>
                </Link>
              </div>

              <PinnedStageMonitor
                compact
                kicker={t({ id: "Bab Profil", en: "Story Chapter" })}
                navAriaLabel={t({ id: "Navigasi bab profil", en: "Profile chapters navigation" })}
                steps={bioPinSteps}
              />
            </div>

            {/* Bio Text & Languages */}
            <div>
              <div className="reveal" ref={bioHeadingWrapRef}>
                <div style={{ marginBottom: "1.5rem" }}>
                  <h2 className="bio-heading-typewriter" style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: 0, letterSpacing: "-0.02em" }}>
                    <span id="bio-heading" ref={bioHeadingTextRef}>{targetGreeting}</span>
                    {bioTypingDone && (
                      <span
                        aria-hidden="true"
                        style={{ color: "var(--accent)", marginLeft: "1px" }}
                      >
                        .
                      </span>
                    )}
                  </h2>
                  {!bioTypingDone && (
                    <div
                      id="bio-cursor"
                      style={{
                        width: "3px",
                        height: "2rem",
                        display: "inline-block",
                        background: "var(--accent)",
                        verticalAlign: "middle",
                        animation: "cursorBlink 0.8s step-end infinite",
                        marginLeft: "3px",
                        borderRadius: "2px",
                      }}
                    />
                  )}
                </div>

                <div
                  id="bio-paragraphs"
                  style={{
                    opacity: 1,
                    transform: "none",
                  }}
                >
                  {bioChapters.map((p, idx) => (
                    <div
                      key={p.key}
                      id={`about-bio-step-${idx}`}
                      data-pin-step={String(idx)}
                      data-pin-title={p.label}
                      data-pin-accent={p.accentHex}
                      className="bio-para-card"
                      style={{
                        marginBottom: idx === 3 ? "1.5rem" : "1rem",
                        padding: "1.1rem 1.25rem",
                        borderRadius: "14px",
                        background: p.bg,
                        border: `1px solid ${p.border}`,
                        borderLeft: `3px solid ${p.left}`,
                        position: "relative",
                        overflow: "hidden",
                      }}
                    >
                      <div style={{ position: "absolute", top: 0, right: 0, width: "80px", height: "80px", background: `radial-gradient(circle,${p.glow},transparent 70%)`, pointerEvents: "none" }} />
                      <p
                        style={{ color: "#c8d6f0", lineHeight: 1.95, fontSize: "0.95rem", fontWeight: 400, margin: 0 }}
                        dangerouslySetInnerHTML={{ __html: d(p.key) }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Languages */}
              <div
                id="about-bio-step-4"
                data-pin-step="4"
                data-pin-title={d("abt_lang_h3", "Bahasa")}
                data-pin-accent="#00d4ff"
                className="glass-card reveal"
                style={{ padding: "1.25rem" }}
              >
                <h3 style={{ fontSize: "0.85rem", fontFamily: "var(--font-mono)", color: "var(--accent)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "0.75rem" }}>
                  {d("abt_lang_h3", "Bahasa")}
                </h3>
                <div id="lang-list" style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                  {PROFILE.languages.map((l) => {
                    const langLabel = t(l.lang);
                    const rawLevel = t(l.level);
                    const lvl = rawLevel.toLowerCase();
                    let color = "#f59e0b";
                    let rgb = "245,158,11";
                    if (lvl.includes("native") || lvl.includes("fasih") || lvl.includes("ibu")) {
                      color = "#10b981";
                      rgb = "16,185,129";
                    } else if (lvl.includes("menengah") || lvl.includes("intermediate") || lvl.includes("teknis") || lvl.includes("technical")) {
                      color = "#3b82f6";
                      rgb = "59,130,246";
                    }

                    return (
                      <div
                        key={langLabel}
                        style={{
                          position: "relative",
                          overflow: "hidden",
                          padding: "1rem 1.15rem",
                          borderRadius: "14px",
                          background: "linear-gradient(145deg, rgba(255,255,255,0.05), rgba(0,0,0,0.2))",
                          border: "1px solid rgba(255,255,255,0.08)",
                          boxShadow: "4px 4px 10px rgba(0,0,0,0.3), inset 1px 1px 2px rgba(255,255,255,0.1)",
                        }}
                      >
                        <div style={{ position: "absolute", top: "-30%", right: "-5%", width: "90px", height: "90px", background: `radial-gradient(circle, rgba(${rgb},0.15), transparent 70%)`, borderRadius: "50%", pointerEvents: "none" }} />
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", position: "relative", zIndex: 2 }}>
                          <span style={{ fontSize: "0.95rem", fontWeight: 700, color: "#fff", letterSpacing: "0.3px" }}>{langLabel}</span>
                          <span style={{ fontSize: "0.75rem", padding: "0.25rem 0.65rem", borderRadius: "20px", background: `rgba(${rgb},0.1)`, color, border: `1px solid rgba(${rgb},0.3)`, fontFamily: "var(--font-mono)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                            {rawLevel}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== VALUES ========== */}
      <section
        id="about-values-section"
        data-pinned-section="about-values"
        className="section-pad pinned-section-shell"
        style={{ background: "linear-gradient(180deg, var(--bg) 0%, var(--bg2) 16%, var(--bg2) 84%, var(--bg) 100%)" }}
      >
        <div className="container">
          <div className="pinned-split-grid">
            <div className="pinned-sticky-col" data-pin-sticky="">
              <div className="reveal">
                <p className="section-label">{d("abt_prin_lbl", "Prinsip Saya")}</p>
                <h2 className="section-title">{d("abt_prin_h2", "Nilai yang Saya Pegang")}</h2>
                <div className="accent-line" />
              </div>
              <PinnedStageMonitor
                kicker={t({ id: "Prinsip Aktif", en: "Active Principle" })}
                navAriaLabel={t({ id: "Navigasi prinsip kerja", en: "Core principles navigation" })}
                steps={CORE_VALUES.map((v, idx) => ({
                  id: `value-step-${idx}`,
                  title: d(`abt_val${idx + 1}_title`, v.title),
                  accent: v.color,
                }))}
              />
            </div>

            <div id="values-grid" className="pinned-track-col pinned-values-grid">
              {CORE_VALUES.map((v, i) => (
                <div
                  key={i}
                  id={`value-step-${i}`}
                  data-pin-step={String(i)}
                  data-pin-title={d(`abt_val${i + 1}_title`, v.title)}
                  data-pin-accent={v.color}
                  className="glass-card tilt-card reveal"
                style={{
                  padding: 0,
                  position: "relative",
                  overflow: "hidden",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderTop: `3px solid ${v.color}`,
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                  boxShadow: "0 10px 24px rgba(0,0,0,0.34)",
                }}
              >
                <div style={{ position: "absolute", inset: 0, backgroundImage: `url('${v.bg}')`, backgroundSize: "cover", backgroundPosition: "center", opacity: 0.25, zIndex: 0 }} />
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, rgba(8,12,20,0.5) 0%, rgba(8,12,20,0.85) 100%)", zIndex: 1 }} />
                <div className="about-value-inner" style={{ position: "relative", zIndex: 2, padding: "2rem 1.8rem", display: "flex", flexDirection: "column", height: "100%" }}>
                  <div
                    style={{
                      width: "56px",
                      height: "56px",
                      borderRadius: "14px",
                      background: "linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.02))",
                      border: "1px solid rgba(255,255,255,0.15)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: "1.5rem",
                      color: v.color,
                      boxShadow: `0 8px 20px rgba(0,0,0,0.3), inset 0 0 15px ${v.color}22`,
                    }}
                    dangerouslySetInnerHTML={{ __html: v.icon }}
                  />
                  <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#fff", marginBottom: "0.75rem", letterSpacing: "-0.01em" }}>
                    {d(`abt_val${i + 1}_title`, v.title)}
                  </h3>
                  <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", lineHeight: 1.75, margin: 0, flexGrow: 1 }}>
                    {d(`abt_val${i + 1}_desc`, v.desc)}
                  </p>
                </div>
              </div>
            ))}
            </div>
          </div>
        </div>
      </section>

      {/* ========== EDUCATION TIMELINE ========== */}
      <section id="about-education-section" className="section-pad">
        <div className="container">
          <div style={{ maxWidth: "720px", margin: "0 auto" }}>
            <div className="reveal" style={{ marginBottom: "3rem" }}>
              <p className="section-label">{d("abt_edu_lbl", "Latar Belakang")}</p>
              <h2 className="section-title">{d("abt_edu_h2", "Riwayat Pendidikan")}</h2>
              <div className="accent-line" />
            </div>
            <div id="education-timeline" style={{ display: "block", position: "relative" }}>
              <div className="edu-line-3d" />
              <div style={{ display: "flex", flexDirection: "column", gap: "3.5rem" }}>
                {PROFILE.education.map((edu, i) => (
                  <div key={i} className="reveal about-edu-item" style={{ position: "relative", paddingLeft: "4rem" }}>
                    <div className="edu-node-3d" />
                    <div className="about-edu-connector" style={{ position: "absolute", top: "3.4rem", left: "32px", width: "2rem", height: "6px", borderRadius: "6px", background: "linear-gradient(to right, var(--accent), transparent)", opacity: 0.9, zIndex: 1, boxShadow: "inset 0 1px 3px rgba(255,255,255,0.4), 0 4px 10px rgba(0,0,0,0.6)" }} />

                    <div className="edu-card-3d">
                      <div
                        className="edu-image-wrap media-zoom-trigger skel-media"
                        role="button"
                        tabIndex={0}
                        aria-label={t({ id: `Perbesar foto ${t(edu.institution)}`, en: `Enlarge photo of ${t(edu.institution)}` })}
                        style={{ flex: "0 0 auto", width: "100%", maxWidth: "270px", minHeight: "220px", cursor: "pointer" }}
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
                          sizes="270px"
                          style={{ objectFit: "cover", opacity: 0.9 }}
                          onLoad={(e) => e.currentTarget.parentElement?.setAttribute("data-loaded", "true")}
                        />
                      </div>

                      <div className="edu-content-wrap" style={{ flex: "1 1 0%", padding: "2.8rem 2.4rem", display: "flex", flexDirection: "column", justifyContent: "center", position: "relative", zIndex: 2 }}>
                        <div
                          aria-hidden="true"
                          data-parallax="-0.10"
                          data-parallax-max="20"
                          data-parallax-scope="section"
                          style={{ position: "absolute", top: "-15px", right: "20px", fontSize: "9rem", fontWeight: 900, color: "var(--text)", opacity: 0.04, zIndex: 0, pointerEvents: "none", fontFamily: "var(--font-display)" }}
                        >
                          {i + 1}
                        </div>
                        <div style={{ position: "relative", zIndex: 1 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.8rem", marginBottom: "1.2rem" }}>
                            <h3 style={{ fontSize: "1.65rem", fontWeight: 800, lineHeight: 1.3 }}>{t(edu.institution)}</h3>
                            <span style={{ fontSize: "0.78rem", fontFamily: "var(--font-mono)", color: "var(--accent)", background: "rgba(var(--accent-rgb),0.1)", padding: "7px 14px", borderRadius: "5px", border: "1px solid rgba(var(--accent-rgb),0.32)", whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", gap: "8px", fontWeight: 700 }}>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                              {t(edu.period)}
                            </span>
                          </div>
                          <p style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--accent)", marginBottom: "1.4rem", display: "flex", alignItems: "center", gap: "8px" }}>
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>
                            {t(edu.degree)}
                          </p>
                          <p style={{ fontSize: "1rem", color: "var(--text-dim)", lineHeight: 1.8, marginBottom: "2rem" }}>{t(edu.desc)}</p>

                          <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
                            {edu.current ? (
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "0.78rem", fontFamily: "var(--font-mono)", letterSpacing: "0.06em", textTransform: "uppercase", color: "#34d399", background: "rgba(16,185,129,0.1)", padding: "8px 14px", borderRadius: "5px", fontWeight: 700, border: "1px solid rgba(16,185,129,0.28)", borderLeft: "2px solid #10b981" }}>
                                {d("lbl_in_progress", "Sedang Ditempuh")}
                              </span>
                            ) : (
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "0.78rem", fontFamily: "var(--font-mono)", letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--text-dim)", fontWeight: 600, padding: "8px 14px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.14)", borderRadius: "5px" }}>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>
                                {d("lbl_graduated", "Lulus / Selesai")}
                              </span>
                            )}
                            {edu.mapUrl && (
                              <a href={edu.mapUrl} target="_blank" rel="noopener noreferrer" className="action-chip-link" style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "0.8rem", fontFamily: "var(--font-mono)", color: "var(--accent)", border: "1px solid rgba(var(--accent-rgb),0.35)", background: "rgba(var(--accent-rgb),0.08)", padding: "8px 14px", borderRadius: "5px", textDecoration: "none", fontWeight: 700 }}>
                                <MapPinIcon size={15} strokeWidth={2.2} />
                                {d("lbl_view_location", "Lihat Lokasi")}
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
        </div>
      </section>

      {/* ========== ORGANIZATION (4D Horizontal Exhibition) ========== */}
      <HorizontalScrollExhibition
        id="about-org-section"
        sectionKey="about-org"
        trackId="org-list"
        cardWidth="medium"
        itemCount={sortedOrg.length}
        style={{ background: "linear-gradient(180deg, var(--bg) 0%, var(--bg2) 16%, var(--bg2) 84%, var(--bg) 100%)" }}
        eyebrow={<p className="section-label">{d("abt_org_lbl", "Kepemimpinan")}</p>}
        title={<h2 className="section-title" style={{ marginBottom: "0.35rem" }}>{d("abt_org_h2", "Pengalaman Organisasi")}</h2>}
        subtitle={<div className="accent-line" style={{ marginBottom: 0 }} />}
        hintDesktop={t({ id: "Gulir untuk menelusuri riwayat organisasi", en: "Scroll to browse leadership timeline" })}
        hintMobile={t({ id: "Geser menyamping untuk melihat seluruh organisasi", en: "Swipe sideways to browse all roles" })}
        prevAriaLabel={t({ id: "Organisasi sebelumnya", en: "Previous organization" })}
        nextAriaLabel={t({ id: "Organisasi berikutnya", en: "Next organization" })}
      >
        {sortedOrg.map((o, i) => (
          <div
            key={i}
            data-hscroll-card=""
            className="org-card-premium"
            style={{
              position: "relative",
              background: "linear-gradient(145deg, rgba(15,22,41,0.9) 0%, rgba(8,13,26,0.95) 100%)",
              borderRadius: "24px",
              padding: "2.15rem",
              overflow: "hidden",
              border: "1px solid rgba(255,255,255,0.08)",
              borderTop: "1px solid rgba(255,255,255,0.2)",
              borderLeft: "1px solid rgba(255,255,255,0.15)",
              boxShadow: "0 10px 24px rgba(0,0,0,0.38)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              minHeight: "300px",
              zIndex: 1,
            }}
          >
            <div className="org-hover-glow" style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(var(--accent-rgb),0.25) 0%, transparent 70%)", opacity: 0, zIndex: 0, transition: "opacity 0.6s ease", pointerEvents: "none" }} />
            {o.image && (
              <div className="org-bg-img" style={{ position: "absolute", inset: 0, backgroundImage: `url('${o.image}')`, backgroundSize: "cover", backgroundPosition: "center", opacity: 0.24, zIndex: 0, transition: "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.5s ease" }} />
            )}
            <div className="org-gradient-overlay" style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(8,13,26,0.98) 5%, rgba(15,22,41,0.85) 40%, rgba(15,23,42,0.4) 100%)", zIndex: 1, pointerEvents: "none" }} />

            <div className="org-content-wrap" style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", gap: "1.35rem", alignItems: "flex-start" }}>
              <div className="about-org-header" style={{ display: "flex", justifyContent: "flex-start", alignItems: "center", gap: "1.1rem", width: "100%" }}>
                <div className="org-icon-container" style={{ flexShrink: 0 }}>
                  <div className="org-icon-wrap about-org-icon-box" style={{ width: "64px", height: "64px", borderRadius: "18px", background: "linear-gradient(135deg, rgba(30,41,59,0.9), rgba(10,15,25,0.95))", border: "1px solid rgba(255,255,255,0.1)", borderTopColor: "rgba(255,255,255,0.3)", borderLeftColor: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 12px 25px rgba(0,0,0,0.6), 0 0 15px rgba(var(--accent-rgb),0.3)", position: "relative", overflow: "hidden" }}>
                    {o.icon ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={o.icon} alt={t(o.org)} width={44} height={44} loading="lazy" decoding="async" style={{ width: "65%", height: "65%", objectFit: "contain" }} />
                    ) : (
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                      </svg>
                    )}
                  </div>
                </div>

                <div style={{ flex: "1 1 0%", minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.45rem", marginBottom: "0.3rem" }}>
                    <h3 className="org-role-title" style={{ fontSize: "1.22rem", fontWeight: 800, color: "#fff", margin: 0, lineHeight: 1.2 }}>
                      {t(o.role)}
                    </h3>
                    <span className="org-badge" style={{ fontSize: "0.73rem", fontFamily: "var(--font-mono)", fontWeight: 800, color: "var(--accent)", background: "rgba(var(--accent-rgb),0.15)", border: "1px solid rgba(var(--accent-rgb),0.4)", padding: "4px 11px", borderRadius: "99px", whiteSpace: "nowrap" }}>
                      {t(o.period)}
                    </span>
                  </div>
                  <p style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--accent)", margin: 0, fontFamily: "var(--font-mono)" }}>
                    {t(o.org)}
                  </p>
                </div>
              </div>

              <div style={{ width: "100%" }}>
                <div className="org-desc-box" style={{ paddingLeft: "1.1rem", borderLeft: "3px solid var(--accent)", position: "relative", borderRadius: "0 8px 8px 0", overflow: "hidden", width: "100%" }}>
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(var(--accent-rgb),0.1) 0%, transparent 100%)", zIndex: 0, pointerEvents: "none" }} />
                  <p style={{ position: "relative", zIndex: 1, fontSize: "0.92rem", lineHeight: 1.68, color: "rgba(255,255,255,0.9)", margin: 0, fontWeight: 500 }}>
                    {t(o.desc)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </HorizontalScrollExhibition>

      {/* ========== CTA ========== */}
      <section className="section-pad">
        <div className="container">
          <div className="reveal cta-3d-card">
            <div className="cta-real-bg" />
            <div className="cta-bg-glow" />
            <div className="cta-grid-bg" />

            <div className="cta-content-wrap">
              <div className="cta-floating-orb">
                <div className="orb-ring ring-1" />
                <div className="orb-ring ring-2" />
                <div className="orb-core">
                  <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="orb-icon">
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                  </svg>
                </div>
              </div>

              <h2 className="cta-title">{d("abt_cta_h2", "Tertarik Berkolaborasi?")}</h2>
              <p className="cta-desc">{d("abt_cta_p")}</p>

              <div className="cta-action-group">
                <Link href="/contact" className="cta-btn-primary">
                  <span>{d("abt_contact", "Hubungi Saya")}</span>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </Link>
                <Link href="/resume" className="cta-btn-ghost">
                  <span>{d("abt_cta_btn2", "Lihat Resume Resmi")}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

