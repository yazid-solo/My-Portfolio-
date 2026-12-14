"use client";

import React from "react";
import { PROFILE } from "@/data/profile";
import { usePortfolio } from "@/context/PortfolioContext";

const HL_ICONS: Record<string, string> = {
  "Fokus Belajar": `<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="brain-g" cx="40%" cy="35%" r="60%"><stop offset="0%" stop-color="#c4b5fd"/><stop offset="100%" stop-color="#6d28d9"/></radialGradient></defs><circle cx="16" cy="16" r="14" fill="url(#brain-g)" opacity="0.15"/><path d="M10 13c0-3.3 2.7-6 6-6s6 2.7 6 6c0 2.2-1.2 4.1-3 5.2V21h-6v-2.8C11.2 17.1 10 15.2 10 13z" fill="#8b5cf6" opacity="0.9"/><rect x="13" y="21" width="6" height="2" rx="1" fill="#a78bfa"/><rect x="14" y="23" width="4" height="2" rx="1" fill="#7c3aed"/><circle cx="13" cy="13" r="1" fill="white" opacity="0.8"/><circle cx="19" cy="12" r="0.7" fill="white" opacity="0.6"/><path d="M13 16l2 2 4-4" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  "Full-Stack Web Dev": `<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="monitor-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#67e8f9"/><stop offset="100%" stop-color="#0891b2"/></linearGradient><linearGradient id="screen-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0a1628"/><stop offset="100%" stop-color="#0e2847"/></linearGradient></defs><rect x="3" y="5" width="26" height="18" rx="3" fill="url(#monitor-g)" opacity="0.9"/><rect x="5" y="7" width="22" height="14" rx="1.5" fill="url(#screen-g)"/><rect x="11" y="23" width="10" height="2.5" rx="1" fill="#06b6d4" opacity="0.6"/><path d="M9 13l3 3-3 3" stroke="#00d4ff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><line x1="15" y1="17" x2="21" y2="17" stroke="#5eead4" stroke-width="1.8" stroke-linecap="round"/><circle cx="22" cy="11" r="1" fill="#22d3ee" opacity="0.9"/><circle cx="24" cy="11" r="1" fill="#f59e0b" opacity="0.9"/><circle cx="20" cy="11" r="1" fill="#f87171" opacity="0.9"/></svg>`,
  "UI & Graphic Design": `<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="pen-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fda4af"/><stop offset="100%" stop-color="#e11d48"/></linearGradient></defs><rect x="3" y="4" width="26" height="24" rx="4" fill="rgba(251,113,133,0.1)" stroke="#fb7185" stroke-width="1.2"/><rect x="6" y="8" width="10" height="6" rx="2" fill="#fb7185" opacity="0.7"/><rect x="18" y="8" width="8" height="2.5" rx="1.2" fill="#fda4af" opacity="0.8"/><rect x="18" y="12" width="5" height="2" rx="1" fill="#fda4af" opacity="0.5"/><rect x="6" y="17" width="20" height="1.5" rx="0.75" fill="#fb7185" opacity="0.4"/><rect x="6" y="20" width="15" height="1.5" rx="0.75" fill="#fb7185" opacity="0.3"/><rect x="6" y="23" width="18" height="1.5" rx="0.75" fill="#fb7185" opacity="0.25"/><circle cx="25" cy="25" r="4" fill="url(#pen-g)"/><path d="M23.5 26.5l3-3" stroke="white" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  "Problem Solving": `<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bulb-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde68a"/><stop offset="60%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs><circle cx="16" cy="16" r="13" fill="rgba(251,191,36,0.08)"/><path d="M16 5c-4.97 0-9 4.03-9 9 0 3.25 1.73 6.1 4.33 7.67V24h9.34v-2.33C23.27 20.1 25 17.25 25 14c0-4.97-4.03-9-9-9z" fill="url(#bulb-g)" opacity="0.9"/><rect x="13.5" y="24" width="5" height="1.5" rx="0.75" fill="#d97706" opacity="0.7"/><rect x="14" y="25.5" width="4" height="1.5" rx="0.75" fill="#b45309" opacity="0.6"/><path d="M13 14l2 2 4-4" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  "Office & Produktivitas": `<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="doc-g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6ee7b7"/><stop offset="100%" stop-color="#059669"/></linearGradient><linearGradient id="doc-g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#93c5fd"/><stop offset="100%" stop-color="#2563eb"/></linearGradient></defs><rect x="3" y="5" width="16" height="22" rx="3" fill="url(#doc-g1)" opacity="0.85"/><path d="M14 5v6h5" stroke="#047857" stroke-width="1.2" fill="none" stroke-linejoin="round"/><line x1="6" y1="14" x2="14" y2="14" stroke="white" stroke-width="1.5" stroke-linecap="round"/><line x1="6" y1="17" x2="13" y2="17" stroke="white" stroke-width="1.5" stroke-linecap="round"/><line x1="6" y1="20" x2="15" y2="20" stroke="white" stroke-width="1.2" stroke-linecap="round"/><rect x="14" y="14" width="15" height="14" rx="3" fill="url(#doc-g2)" opacity="0.9"/><path d="M19 19l2 2 4-4" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  "Backend & Database": `<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="db-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#93c5fd"/><stop offset="100%" stop-color="#3b82f6"/></linearGradient></defs><ellipse cx="16" cy="9" rx="10" ry="4" fill="url(#db-g)" opacity="0.9"/><path d="M6 9v7c0 2.2 4.5 4 10 4s10-1.8 10-4V9" stroke="#3b82f6" stroke-width="2" fill="none"/><path d="M6 16v7c0 2.2 4.5 4 10 4s10-1.8 10-4v-7" stroke="#3b82f6" stroke-width="2" fill="none"/><ellipse cx="16" cy="16" rx="10" ry="4" stroke="#60a5fa" stroke-width="1.5" fill="none" opacity="0.6"/></svg>`,
  "Modern Frontend": `<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="react-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#d8b4fe"/><stop offset="100%" stop-color="#a855f7"/></linearGradient></defs><circle cx="16" cy="16" r="3" fill="#c084fc"/><ellipse cx="16" cy="16" rx="12" ry="5" transform="rotate(30 16 16)" stroke="url(#react-g)" stroke-width="1.5" fill="none"/><ellipse cx="16" cy="16" rx="12" ry="5" transform="rotate(90 16 16)" stroke="url(#react-g)" stroke-width="1.5" fill="none"/><ellipse cx="16" cy="16" rx="12" ry="5" transform="rotate(150 16 16)" stroke="url(#react-g)" stroke-width="1.5" fill="none"/></svg>`,
  "Eksplorasi DevOps": `<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="docker-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0ea5e9"/></linearGradient></defs><path d="M4 18c0 3.3 5 6 12 6s12-2.7 12-6c0-1.5-1.5-3-4-4H8c-2.5 1-4 2.5-4 4z" fill="url(#docker-g)" opacity="0.9"/><rect x="10" y="10" width="4" height="4" rx="1" fill="#38bdf8"/><rect x="15" y="10" width="4" height="4" rx="1" fill="#38bdf8"/><rect x="10" y="5" width="4" height="4" rx="1" fill="#38bdf8"/><circle cx="22" cy="18" r="1.5" fill="white" opacity="0.8"/></svg>`,
  "Integrasi AI": `<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="ai-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f9a8d4"/><stop offset="100%" stop-color="#ec4899"/></linearGradient></defs><rect x="2" y="6" width="28" height="20" rx="4" fill="rgba(236,72,153,0.1)" stroke="url(#ai-g)" stroke-width="2"/><circle cx="16" cy="16" r="14" fill="url(#ai-g)" opacity="0.1" /><path d="M12 2v4M20 2v4M12 26v4M20 26v4M2 12h4M2 20h4M26 12h4M26 20h4" stroke="url(#ai-g)" stroke-width="2" stroke-linecap="round"/><text x="16" y="21" font-family="var(--font-display, sans-serif)" font-weight="800" font-size="13" fill="url(#ai-g)" text-anchor="middle" letter-spacing="1">AI</text></svg>`,
};

export default function HighlightsSection() {
  const { d, t } = usePortfolio();

  const levelLabels = [
    "",
    t({ id: "PEMULA", en: "BEGINNER" }),
    t({ id: "DASAR", en: "BASIC" }),
    t({ id: "MENENGAH", en: "INTERMEDIATE" }),
    t({ id: "MAHIR", en: "ADVANCED" }),
    t({ id: "EXPERT", en: "EXPERT" }),
  ];
  const levelPct = [0, 20, 40, 60, 80, 100];

  return (
    <section className="section-pad" style={{ position: "relative", overflow: "hidden", background: "var(--bg)" }}>
      <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "1px", background: "linear-gradient(90deg, transparent 0%, rgba(var(--accent-rgb), 0.2) 50%, transparent 100%)", zIndex: 5 }} />
      <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: "30%", height: "1px", background: "linear-gradient(90deg, transparent 0%, rgba(var(--accent-rgb), 0.6) 50%, transparent 100%)", zIndex: 5, boxShadow: "0 0 15px rgba(var(--accent-rgb), 0.6)" }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(0, 212, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 212, 255, 0.03) 1px, transparent 1px)", backgroundSize: "50px 50px", backgroundPosition: "center center", zIndex: 0, maskImage: "linear-gradient(to bottom, transparent 0%, black 15%, transparent 85%)", WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 15%, transparent 85%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: "-150px", left: "-100px", width: "500px", height: "500px", background: "radial-gradient(circle, rgba(var(--accent-rgb), 0.06) 0%, transparent 70%)", zIndex: 0, pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: "-100px", right: "-50px", width: "400px", height: "400px", background: "radial-gradient(circle, rgba(var(--accent-rgb), 0.03) 0%, transparent 70%)", zIndex: 0, pointerEvents: "none" }} />

      <div className="container" style={{ position: "relative", zIndex: 2 }}>
        <div className="reveal" style={{ marginBottom: "4.5rem", display: "flex", flexDirection: "column", alignItems: "flex-start", position: "relative" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "3px", background: "linear-gradient(to bottom, transparent, var(--accent), transparent)", opacity: 0.6 }} />
          <div style={{ marginLeft: "1.5rem", borderLeft: "1px solid rgba(255,255,255,0.05)", paddingLeft: "1.5rem" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "10px", padding: "6px 14px", background: "rgba(var(--accent-rgb), 0.05)", border: "1px solid rgba(var(--accent-rgb), 0.15)", borderRadius: "50px", marginBottom: "1.25rem" }}>
              <span style={{ width: "8px", height: "8px", background: "var(--accent)", borderRadius: "50%", boxShadow: "0 0 10px var(--accent)", animation: "pulse-dot 2s infinite" }} />
              <span style={{ fontSize: "0.72rem", fontFamily: "var(--font-mono)", color: "var(--accent)", letterSpacing: "0.25em", textTransform: "uppercase", fontWeight: 600 }}>
                {d("idx_skill_pre", "Apa yang saya bawa")}
              </span>
            </div>
            <h2 style={{ fontSize: "clamp(2rem,5vw,3.2rem)", fontWeight: 900, letterSpacing: "-0.035em", lineHeight: 1.05, marginBottom: "1rem" }}>
              <span style={{ display: "block", color: "var(--text)" }} dangerouslySetInnerHTML={{ __html: d("idx_skill_h2_1", "Keahlian &amp;") }} />
              <span style={{ display: "block", background: "linear-gradient(125deg,#ffffff 20%,var(--accent) 55%,#8b5cf6 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                {d("idx_skill_h2_2", "Fokus Saya")}
              </span>
            </h2>
            <p style={{ color: "#7a94b8", fontSize: "0.95rem", lineHeight: 1.8, maxWidth: "460px" }}>
              {d("idx_focus_desc")}
            </p>
          </div>
        </div>

        <div id="highlights-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.5rem" }}>
          {PROFILE.highlights.map((h, i) => {
            const accent = h.accentColor || "#00d4ff";
            const glowC = h.glowColor || "rgba(0,212,255,0.3)";
            const borderH = h.borderHover || "rgba(0,212,255,0.4)";
            const titleKey = typeof h.title === "object" ? h.title.id : h.title;
            const svgIcon = HL_ICONS[titleKey];
            const pct = h.progress || (h.level === 3 ? (i % 2 === 0 ? 55 : 50) : levelPct[h.level || 0]) || 60;
            const particles = [
              { size: 4, top: "12%", left: "80%", dur: "3.2s", delay: "0s", color: accent },
              { size: 3, top: "70%", left: "88%", dur: "4.5s", delay: "1.1s", color: accent },
              { size: 5, top: "40%", left: "92%", dur: "2.8s", delay: "0.5s", color: glowC },
            ];

            return (
              <div
                key={i}
                className="hl-card-new"
                style={{
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: "24px",
                  padding: "1.8rem 1.65rem 1.6rem",
                  background: "linear-gradient(145deg,rgba(15,22,41,0.96) 0%,rgba(8,13,26,0.99) 100%)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  cursor: "default",
                  transition: "transform 0.4s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.4s ease, border-color 0.35s ease",
                  animationDelay: `${i * 130}ms`,
                  boxShadow: "0 8px 32px rgba(0,0,0,0.35)",
                }}
                onMouseEnter={(e) => {
                  const card = e.currentTarget;
                  card.style.transform = "translateY(-10px) scale(1.025)";
                  card.style.boxShadow = `0 30px 60px rgba(0,0,0,0.55), 0 0 40px ${glowC.replace("0.3", "0.18")}`;
                  card.style.borderColor = borderH;
                }}
                onMouseLeave={(e) => {
                  const card = e.currentTarget;
                  card.style.transform = "translateY(0) scale(1)";
                  card.style.boxShadow = "0 8px 32px rgba(0,0,0,0.35)";
                  card.style.borderColor = "rgba(255,255,255,0.08)";
                }}
              >
                <div className="hl-shimmer-line" />
                {particles.map((p, pi) => (
                  <div
                    key={pi}
                    className="hl-particle"
                    style={{
                      width: `${p.size}px`,
                      height: `${p.size}px`,
                      top: p.top,
                      left: p.left,
                      background: p.color,
                      filter: "blur(1px)",
                      animationDuration: p.dur,
                      animationDelay: p.delay,
                      opacity: 0.5,
                    }}
                  />
                ))}
                <div className="hl-top-bar" style={{ position: "absolute", top: 0, left: 0, right: 0, height: "2px", background: `linear-gradient(90deg,transparent 0%,${accent} 40%,${accent} 60%,transparent 100%)`, opacity: 0.6 }} />
                <div className="hl-bg-glow-new" style={{ position: "absolute", top: "-50px", right: "-50px", width: "200px", height: "200px", borderRadius: "50%", background: `radial-gradient(circle,${glowC} 0%,transparent 70%)`, filter: "blur(30px)", opacity: 0.12, pointerEvents: "none" }} />
                <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.013) 1px,transparent 1px), linear-gradient(90deg,rgba(255,255,255,0.013) 1px,transparent 1px)", backgroundSize: "28px 28px", pointerEvents: "none", borderRadius: "24px" }} />
                {h.image && (
                  <>
                    <div style={{ position: "absolute", inset: 0, backgroundImage: `url('${h.image}')`, backgroundSize: "cover", backgroundPosition: "center", opacity: 0.3, zIndex: 0, borderRadius: "24px" }} />
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(150deg,rgba(8,13,26,0.82) 0%,rgba(8,13,26,0.55) 100%)", zIndex: 0, borderRadius: "24px" }} />
                  </>
                )}

                <div style={{ position: "relative", zIndex: 3 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "1.3rem" }}>
                    <div
                      className="hl-icon-new"
                      style={
                        {
                          width: "64px",
                          height: "64px",
                          borderRadius: "18px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "linear-gradient(135deg,rgba(30,41,59,0.9) 0%,rgba(10,15,25,0.95) 100%)",
                          border: "1px solid rgba(255,255,255,0.1)",
                          borderTopColor: "rgba(255,255,255,0.3)",
                          borderLeftColor: "rgba(255,255,255,0.2)",
                          boxShadow: `0 10px 20px rgba(0,0,0,0.6), inset 0 2px 5px rgba(255,255,255,0.15), inset 0 -4px 15px rgba(0,0,0,0.5), 0 0 15px ${glowC}`,
                          "--glow-c": glowC,
                          position: "relative",
                          overflow: "hidden",
                          transformStyle: "preserve-3d",
                          perspective: "1000px",
                        } as React.CSSProperties
                      }
                    >
                      <div style={{ position: "absolute", top: 0, left: "-100%", width: "50%", height: "100%", background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.25),transparent)", transform: "skewX(-25deg)", animation: "hlIconSweep 4s infinite linear" }} />
                      {svgIcon ? (
                        <div
                          style={{ transform: "translateZ(20px)", filter: "drop-shadow(0 8px 12px rgba(0,0,0,0.8))", animation: "hlAmbientFloat 3s infinite alternate ease-in-out" }}
                          dangerouslySetInnerHTML={{ __html: svgIcon }}
                        />
                      ) : (
                        <span style={{ fontSize: "1.6rem" }}>{h.icon}</span>
                      )}
                    </div>

                    {h.level !== undefined && (
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "5px 11px", borderRadius: "99px", background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(8px)" }}>
                        <div style={{ display: "flex", gap: "3px" }}>
                          {[1, 2, 3, 4, 5].map((n) => (
                            <div
                              key={n}
                              style={{
                                width: "5px",
                                height: "5px",
                                borderRadius: "50%",
                                background: n <= (h.level || 0) ? accent : "rgba(255,255,255,0.12)",
                                boxShadow: n <= (h.level || 0) ? `0 0 5px ${glowC}` : "none",
                              }}
                            />
                          ))}
                        </div>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.6rem", fontWeight: 700, color: accent, letterSpacing: "0.1em" }}>
                          {levelLabels[h.level] || ""}
                        </span>
                      </div>
                    )}
                  </div>

                  <h3 style={{ fontSize: "1.1rem", fontWeight: 900, marginBottom: "0.55rem", letterSpacing: "-0.025em", color: "#ffffff", lineHeight: 1.2, textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
                    {t(h.title)}
                  </h3>
                  <p style={{ fontSize: "0.835rem", color: "#94adc8", lineHeight: 1.75, fontWeight: 400, marginBottom: "1.25rem" }}>
                    {t(h.desc)}
                  </p>

                  {h.level !== undefined && (
                    <div style={{ marginBottom: "1rem" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.6rem", color: "rgba(255,255,255,0.35)", letterSpacing: "0.08em" }}>
                          {t({ id: "PROGRES", en: "PROGRESS" })}
                        </span>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.6rem", fontWeight: 700, color: accent }}>
                          {pct}%
                        </span>
                      </div>
                      <div style={{ height: "4px", borderRadius: "99px", background: "rgba(255,255,255,0.06)", overflow: "hidden", boxShadow: "inset 0 1px 2px rgba(0,0,0,0.3)" }}>
                        <div className="hl-bar-fill-new" style={{ height: "100%", borderRadius: "99px", width: `${pct}%`, background: `linear-gradient(90deg,${accent},${glowC})`, boxShadow: `0 0 8px ${glowC}` }} />
                      </div>
                    </div>
                  )}

                  {h.tags && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                      {h.tags.map((tag, ti) => (
                        <span
                          key={ti}
                          style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: "0.6rem",
                            fontWeight: 700,
                            padding: "4px 10px",
                            borderRadius: "8px",
                            background: "rgba(255,255,255,0.04)",
                            border: "1px solid rgba(255,255,255,0.1)",
                            color: "rgba(255,255,255,0.7)",
                            letterSpacing: "0.07em",
                            textTransform: "uppercase",
                          }}
                        >
                          {t(tag)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

