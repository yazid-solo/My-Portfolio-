"use client";

import { useEffect, useRef } from "react";
import { PROFILE } from "@/data/profile";
import { usePortfolio } from "@/context/PortfolioContext";
import PinnedStageMonitor from "@/components/ui/PinnedStageMonitor";
import StackingCardsDeck, { type StackingDeckItem } from "@/components/ui/StackingCardsDeck";

const HL_ICONS: Record<string, string> = {
  "Fokus Belajar": `<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="brain-g" cx="40%" cy="35%" r="60%"><stop offset="0%" stop-color="#c4b5fd"/><stop offset="100%" stop-color="#6d28d9"/></radialGradient></defs><circle cx="16" cy="16" r="14" fill="url(#brain-g)" opacity="0.15"/><path d="M10 13c0-3.3 2.7-6 6-6s6 2.7 6 6c0 2.2-1.2 4.1-3 5.2V21h-6v-2.8C11.2 17.1 10 15.2 10 13z" fill="#8b5cf6" opacity="0.9"/><rect x="13" y="21" width="6" height="2" rx="1" fill="#a78bfa"/><rect x="14" y="23" width="4" height="2" rx="1" fill="#7c3aed"/><circle cx="13" cy="13" r="1" fill="white" opacity="0.8"/><circle cx="19" cy="12" r="0.7" fill="white" opacity="0.6"/><path d="M13 16l2 2 4-4" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  "Pengembangan Web": `<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="monitor-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#67e8f9"/><stop offset="100%" stop-color="#0891b2"/></linearGradient><linearGradient id="screen-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0a1628"/><stop offset="100%" stop-color="#0e2847"/></linearGradient></defs><rect x="3" y="5" width="26" height="18" rx="3" fill="url(#monitor-g)" opacity="0.9"/><rect x="5" y="7" width="22" height="14" rx="1.5" fill="url(#screen-g)"/><rect x="11" y="23" width="10" height="2.5" rx="1" fill="#06b6d4" opacity="0.6"/><path d="M9 13l3 3-3 3" stroke="#00d4ff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><line x1="15" y1="17" x2="21" y2="17" stroke="#5eead4" stroke-width="1.8" stroke-linecap="round"/><circle cx="22" cy="11" r="1" fill="#22d3ee" opacity="0.9"/><circle cx="24" cy="11" r="1" fill="#f59e0b" opacity="0.9"/><circle cx="20" cy="11" r="1" fill="#f87171" opacity="0.9"/></svg>`,
  "UI & Graphic Design": `<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="pen-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fda4af"/><stop offset="100%" stop-color="#e11d48"/></linearGradient></defs><rect x="3" y="4" width="26" height="24" rx="4" fill="rgba(251,113,133,0.1)" stroke="#fb7185" stroke-width="1.2"/><rect x="6" y="8" width="10" height="6" rx="2" fill="#fb7185" opacity="0.7"/><rect x="18" y="8" width="8" height="2.5" rx="1.2" fill="#fda4af" opacity="0.8"/><rect x="18" y="12" width="5" height="2" rx="1" fill="#fda4af" opacity="0.5"/><rect x="6" y="17" width="20" height="1.5" rx="0.75" fill="#fb7185" opacity="0.4"/><rect x="6" y="20" width="15" height="1.5" rx="0.75" fill="#fb7185" opacity="0.3"/><rect x="6" y="23" width="18" height="1.5" rx="0.75" fill="#fb7185" opacity="0.25"/><circle cx="25" cy="25" r="4" fill="url(#pen-g)"/><path d="M23.5 26.5l3-3" stroke="white" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  "Problem Solving": `<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bulb-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde68a"/><stop offset="60%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs><circle cx="16" cy="16" r="13" fill="rgba(251,191,36,0.08)"/><path d="M16 5c-4.97 0-9 4.03-9 9 0 3.25 1.73 6.1 4.33 7.67V24h9.34v-2.33C23.27 20.1 25 17.25 25 14c0-4.97-4.03-9-9-9z" fill="url(#bulb-g)" opacity="0.9"/><rect x="13.5" y="24" width="5" height="1.5" rx="0.75" fill="#d97706" opacity="0.7"/><rect x="14" y="25.5" width="4" height="1.5" rx="0.75" fill="#b45309" opacity="0.6"/><path d="M13 14l2 2 4-4" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  "Office & Produktivitas": `<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="doc-g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6ee7b7"/><stop offset="100%" stop-color="#059669"/></linearGradient><linearGradient id="doc-g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#93c5fd"/><stop offset="100%" stop-color="#2563eb"/></linearGradient></defs><rect x="3" y="5" width="16" height="22" rx="3" fill="url(#doc-g1)" opacity="0.85"/><path d="M14 5v6h5" stroke="#047857" stroke-width="1.2" fill="none" stroke-linejoin="round"/><line x1="6" y1="14" x2="14" y2="14" stroke="white" stroke-width="1.5" stroke-linecap="round"/><line x1="6" y1="17" x2="13" y2="17" stroke="white" stroke-width="1.5" stroke-linecap="round"/><line x1="6" y1="20" x2="15" y2="20" stroke="white" stroke-width="1.2" stroke-linecap="round"/><rect x="14" y="14" width="15" height="14" rx="3" fill="url(#doc-g2)" opacity="0.9"/><path d="M19 19l2 2 4-4" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  "Backend & Database": `<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="db-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#93c5fd"/><stop offset="100%" stop-color="#3b82f6"/></linearGradient></defs><ellipse cx="16" cy="9" rx="10" ry="4" fill="url(#db-g)" opacity="0.9"/><path d="M6 9v7c0 2.2 4.5 4 10 4s10-1.8 10-4V9" stroke="#3b82f6" stroke-width="2" fill="none"/><path d="M6 16v7c0 2.2 4.5 4 10 4s10-1.8 10-4v-7" stroke="#3b82f6" stroke-width="2" fill="none"/><ellipse cx="16" cy="16" rx="10" ry="4" stroke="#60a5fa" stroke-width="1.5" fill="none" opacity="0.6"/></svg>`,
  "Modern Frontend": `<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="react-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#d8b4fe"/><stop offset="100%" stop-color="#a855f7"/></linearGradient></defs><circle cx="16" cy="16" r="3" fill="#c084fc"/><ellipse cx="16" cy="16" rx="12" ry="5" transform="rotate(30 16 16)" stroke="url(#react-g)" stroke-width="1.5" fill="none"/><ellipse cx="16" cy="16" rx="12" ry="5" transform="rotate(90 16 16)" stroke="url(#react-g)" stroke-width="1.5" fill="none"/><ellipse cx="16" cy="16" rx="12" ry="5" transform="rotate(150 16 16)" stroke="url(#react-g)" stroke-width="1.5" fill="none"/></svg>`,
  "Deployment & Docker": `<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="docker-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0ea5e9"/></linearGradient></defs><path d="M4 18c0 3.3 5 6 12 6s12-2.7 12-6c0-1.5-1.5-3-4-4H8c-2.5 1-4 2.5-4 4z" fill="url(#docker-g)" opacity="0.9"/><rect x="10" y="10" width="4" height="4" rx="1" fill="#38bdf8"/><rect x="15" y="10" width="4" height="4" rx="1" fill="#38bdf8"/><rect x="10" y="5" width="4" height="4" rx="1" fill="#38bdf8"/><circle cx="22" cy="18" r="1.5" fill="white" opacity="0.8"/></svg>`,
  "Integrasi AI": `<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="ai-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f9a8d4"/><stop offset="100%" stop-color="#ec4899"/></linearGradient></defs><rect x="2" y="6" width="28" height="20" rx="4" fill="rgba(236,72,153,0.1)" stroke="url(#ai-g)" stroke-width="2"/><circle cx="16" cy="16" r="14" fill="url(#ai-g)" opacity="0.1" /><path d="M12 2v4M20 2v4M12 26v4M20 26v4M2 12h4M2 20h4M26 12h4M26 20h4" stroke="url(#ai-g)" stroke-width="2" stroke-linecap="round"/><text x="16" y="21" font-family="var(--font-display, sans-serif)" font-weight="800" font-size="13" fill="url(#ai-g)" text-anchor="middle" letter-spacing="1">AI</text></svg>`,
};

export default function HighlightsSection() {
  const { d, t } = usePortfolio();
  const sectionRef = useRef<HTMLElement>(null);

  // Keep all 44 ambient card animations paused until this below-fold section enters viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let inView = false;
    let tabVisible = !document.hidden;

    const syncState = () => {
      el.classList.toggle("hl-paused", !inView || !tabVisible);
    };

    const io = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        if (!latest) return;
        let visible = latest.isIntersecting;
        if (!visible) {
          const rect = el.getBoundingClientRect();
          visible = rect.bottom > -120 && rect.top < window.innerHeight + 120;
        }
        inView = visible;
        syncState();
      },
      { rootMargin: "200px 0px", threshold: 0 }
    );
    io.observe(el);

    const onVis = () => {
      tabVisible = !document.hidden;
      syncState();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const pinSteps = PROFILE.highlights.map((h, i) => ({
    id: `hl-step-${i}`,
    title: t(h.title),
    sub: h.tags ? h.tags.slice(0, 2).map((tag) => t(tag)).join(" · ") : "",
    accent: h.accentColor || "#00d4ff",
  }));

  const deckItems: StackingDeckItem[] = PROFILE.highlights.map((h, i) => {
    const accent = h.accentColor || "#00d4ff";
    const glowC = h.glowColor || "rgba(0,212,255,0.3)";
    const titleKey = typeof h.title === "object" ? h.title.id : h.title;
    const subText = h.tags ? h.tags.slice(0, 2).map((tag) => t(tag)).join(" · ") : "";
    const pillarPrefix = t({ id: "Pilar", en: "Pillar" });

    return {
      id: `hl-step-${i}`,
      label: `${pillarPrefix} ${String(i + 1).padStart(2, "0")}`,
      subtitle: subText,
      title: t(h.title),
      description: t(h.desc),
      tags: h.tags?.map((tag) => t(tag)),
      imageUrl: h.image,
      accentColor: accent,
      glowColor: glowC,
      iconSvg: HL_ICONS[titleKey],
      pinSub: subText,
      action: {
        label: t({ id: "Lihat Proyek Terkait", en: "Explore Projects" }),
        href: "/projects",
      },
    };
  });

  return (
    <section
      ref={sectionRef}
      data-pinned-section="highlights"
      className="section-pad below-fold-section hl-paused pinned-section-shell"
      style={{ background: "var(--bg)" }}
    >
      <div className="pinned-bg-clip" aria-hidden="true">
        <div
          aria-hidden="true"
          data-parallax="-0.20"
          data-parallax-x="-0.05"
          data-parallax-max="44"
          data-parallax-scope="section"
          style={{ position: "absolute", top: "-120px", left: "-80px", width: "520px", height: "520px", background: "radial-gradient(circle, rgba(var(--accent-rgb), 0.06) 0%, transparent 68%)", zIndex: 0, pointerEvents: "none" }}
        />
        <div
          aria-hidden="true"
          data-parallax="0.14"
          data-parallax-x="0.05"
          data-parallax-max="36"
          data-parallax-scope="section"
          style={{ position: "absolute", bottom: "-100px", right: "-50px", width: "440px", height: "440px", background: "radial-gradient(circle, rgba(var(--accent-rgb), 0.04) 0%, transparent 68%)", zIndex: 0, pointerEvents: "none" }}
        />
      </div>

      <div className="container" style={{ position: "relative", zIndex: 2 }}>
        <div className="pinned-split-grid">
          <div className="pinned-sticky-col" data-pin-sticky="">
            <div className="reveal" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", position: "relative" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "3px", background: "linear-gradient(to bottom, transparent, var(--accent), transparent)", opacity: 0.6 }} />
              <div className="highlights-header-wrap" style={{ marginLeft: "1.25rem", borderLeft: "1px solid rgba(255,255,255,0.05)", paddingLeft: "1.25rem" }}>
                <div className="editorial-eyebrow" style={{ marginBottom: "1.1rem" }}>
                  <span className="editorial-eyebrow-rule" aria-hidden="true" />
                  <span className="editorial-eyebrow-text">
                    {d("idx_skill_pre", "Apa yang saya bawa")}
                  </span>
                </div>
                <h2 style={{ fontSize: "clamp(1.9rem,4.2vw,3rem)", fontWeight: 900, letterSpacing: "-0.035em", lineHeight: 1.05, marginBottom: "0.9rem" }}>
                  <span style={{ display: "block", color: "var(--text)" }} dangerouslySetInnerHTML={{ __html: d("idx_skill_h2_1", "Keahlian &amp;") }} />
                  <span style={{ display: "block", background: "linear-gradient(125deg,#ffffff 20%,var(--accent) 55%,#8b5cf6 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                    {d("idx_skill_h2_2", "Fokus Saya")}
                  </span>
                </h2>
                <p style={{ color: "#7a94b8", fontSize: "0.93rem", lineHeight: 1.78, maxWidth: "360px", margin: 0 }}>
                  {d("idx_focus_desc")}
                </p>
              </div>
            </div>

            <PinnedStageMonitor
              kicker={t({ id: "Pilar Aktif", en: "Active Pillar" })}
              steps={pinSteps}
              navAriaLabel={t({ id: "Navigasi pilar keahlian", en: "Focus pillars navigation" })}
            />
          </div>

          <StackingCardsDeck
            deckId="highlights"
            id="highlights-grid"
            items={deckItems}
            variant="editorial"
            itemRoleLabel={t({ id: "Pilar", en: "Pillar" })}
          />
        </div>
      </div>
    </section>
  );
}

