"use client";

import { useEffect, useRef, useState } from "react";
import { PROFILE } from "@/data/profile";
import { usePortfolio } from "@/context/PortfolioContext";
import { AlertCircleIcon, CheckCircleIcon, ChevronDownIcon, GitHubIcon, MailIcon, MapPinIcon } from "@/components/Icons";
import DropdownMenu from "@/components/ui/DropdownMenu";
import CopyButton from "@/components/ui/CopyButton";
import DepthStageBackdrop from "@/components/ui/DepthStageBackdrop";
import CascadeText from "@/components/ui/CascadeText";

const COOLDOWN_MS = 30_000;
const COOLDOWN_STORAGE_KEY = "pf-contact-last-sent";
const SUBMIT_TIMEOUT_MS = 10_000;

// Strip invisible zero-width, Unicode Bidi override, and non-printable control chars (anti-spoofing & anti-indirect AI prompt injection)
function stripInvisibleChars(raw: string): string {
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, "");
}

// Neutralize spreadsheet formula triggers (=, +, -, @, tab) to prevent CSV/Formula Injection on Formspree exports
function neutralizeFormulaPrefix(value: string): string {
  return /^[=+\-@\t]/.test(value) ? `'${value}` : value;
}

export default function ContactClient() {
  const { d, t, lang } = usePortfolio();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; type: "error" | "success" } | null>(null);
  const [mapInView, setMapInView] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const lastSubmittedAtRef = useRef<number>(0);
  const feedbackTimerRef = useRef<number>(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const mapWrapRef = useRef<HTMLDivElement>(null);

  // Hydrate persistent rate-limit timestamp & clean up timers/in-flight requests on unmount
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(COOLDOWN_STORAGE_KEY) || "0");
      if (Number.isFinite(saved) && saved > 0) {
        lastSubmittedAtRef.current = saved;
      }
    } catch {}
    return () => {
      window.clearTimeout(feedbackTimerRef.current);
      abortControllerRef.current?.abort();
    };
  }, []);

  // Reset map skeleton cleanly when language switches map locale
  useEffect(() => {
    setMapLoaded(false);
  }, [lang]);

  // Lazy-mount heavy Google Maps iframe only when approaching viewport (rootMargin: 250px, CLS = 0)
  useEffect(() => {
    const el = mapWrapRef.current;
    if (!el || mapInView) return;
    const io = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        if (latest?.isIntersecting) {
          setMapInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "250px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mapInView]);

  const recordSubmission = () => {
    const now = Date.now();
    lastSubmittedAtRef.current = now;
    try {
      localStorage.setItem(COOLDOWN_STORAGE_KEY, String(now));
    } catch {}
  };

  const showMsg = (text: string, type: "error" | "success") => {
    setFeedback({ text, type });
    window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 5000);
  };

  const sanitizeHeaderLine = (raw: string, maxLen: number) =>
    stripInvisibleChars(raw).replace(/[\r\n]+/g, " ").trim().slice(0, maxLen);

  const validate = () => {
    // Silent anti-bot honeypot trap
    if (honeypot.trim().length > 0) {
      resetForm();
      return null;
    }

    // Persistent rate-limit cooldown (anti-spam / double-fire, survives page reload)
    const elapsed = Date.now() - lastSubmittedAtRef.current;
    if (lastSubmittedAtRef.current > 0 && elapsed < COOLDOWN_MS) {
      const waitSec = Math.ceil((COOLDOWN_MS - elapsed) / 1000);
      showMsg(
        lang === "en"
          ? `Please wait ${waitSec}s before sending another message.`
          : `Mohon tunggu ${waitSec} detik sebelum mengirim pesan berikutnya.`,
        "error"
      );
      return null;
    }

    const cleanName = sanitizeHeaderLine(name, 100);
    const cleanEmail = sanitizeHeaderLine(email, 150);
    const cleanSubject = sanitizeHeaderLine(subject, 150) || "-";
    const cleanMsg = stripInvisibleChars(message).trim().slice(0, 3000);

    if (!cleanName || !cleanEmail || !cleanMsg) {
      showMsg(
        lang === "en"
          ? "All fields are required (except Subject)!"
          : "Semua field wajib diisi (kecuali Subjek)!",
        "error"
      );
      return null;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      showMsg(lang === "en" ? "Invalid email format." : "Format email tidak valid.", "error");
      return null;
    }
    return { name: cleanName, email: cleanEmail, subject: cleanSubject, msg: cleanMsg };
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setSelectedTopic("");
    setSubject("");
    setMessage("");
    setHoneypot("");
  };

  const inquiryTopics = [
    {
      id: "internship",
      label: t({ id: "Peluang Magang (Internship)", en: "Internship Opportunity" }),
      description: t({ id: "Posisi magang Web Dev / UI-UX", en: "Web Dev or UI/UX internship role" }),
    },
    {
      id: "entry-level",
      label: t({ id: "Posisi Entry-Level / Junior Web Dev", en: "Entry-Level / Junior Web Dev" }),
      description: t({ id: "Rekrutmen tim produk atau software", en: "Product or software team hiring" }),
    },
    {
      id: "collab",
      label: t({ id: "Kolaborasi Proyek Web", en: "Web Project Collaboration" }),
      description: t({ id: "Pengembangan aplikasi atau API", en: "Web application or API build" }),
    },
    {
      id: "uiux",
      label: t({ id: "Desain UI/UX & Prototype", en: "UI/UX Design & Prototyping" }),
      description: t({ id: "Wireframe, Figma, atau redesign UI", en: "Wireframes, Figma, or UI redesign" }),
    },
    {
      id: "general",
      label: t({ id: "Diskusi Umum / Lainnya", en: "General Inquiry / Other" }),
      description: t({ id: "Pertanyaan teknis atau jejaring", en: "Technical questions or networking" }),
    },
  ];

  const activeTopicLabel = inquiryTopics.find((item) => item.id === selectedTopic)?.label || "";

  const handleSendWhatsApp = () => {
    const data = validate();
    if (!data) return;
    recordSubmission();
    const text =
      lang === "en"
        ? `Hello Yazid, I am ${data.name}.\nEmail: ${data.email}\nTopic: ${data.subject}\n\nMessage:\n${data.msg}`
        : `Halo Yazid, saya ${data.name}.\nEmail saya: ${data.email}\nTopik: ${data.subject}\n\nPesan:\n${data.msg}`;
    window.open(`${PROFILE.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    showMsg(
      `${lang === "en" ? "Redirecting to WhatsApp. Thank you, " : "Mengalihkan ke WhatsApp. Terima kasih, "}${data.name}.`,
      "success"
    );
    resetForm();
  };

  const handleSendEmail = async () => {
    if (sendingEmail) return;
    const data = validate();
    if (!data) return;
    setSendingEmail(true);
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS);
    try {
      // Explicitly delimit untrusted visitor content, neutralize delimiter breakouts & CSV formula prefixes
      const safeName = neutralizeFormulaPrefix(data.name);
      const safeSubject = neutralizeFormulaPrefix(data.subject);
      const cleanBody = data.msg.replace(/\[\/?PESAN PENGUNJUNG[^\]]*\]/gi, "");
      const safeMsg = `[PESAN PENGUNJUNG | DATA EKSTERNAL]\n${neutralizeFormulaPrefix(cleanBody)}\n[/PESAN PENGUNJUNG]`;

      const res = await fetch("https://formspree.io/f/mrpzznvj", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          name: safeName,
          email: data.email,
          subject: safeSubject,
          message: safeMsg,
          _gotcha: honeypot,
        }),
      });
      if (res.ok) {
        recordSubmission();
        showMsg(
          lang === "en" ? "Message sent successfully. I will reply shortly." : "Pesan berhasil dikirim. Saya akan segera membalasnya.",
          "success"
        );
        resetForm();
      } else {
        throw new Error("Formspree fallback");
      }
    } catch {
      recordSubmission();
      const body =
        lang === "en"
          ? `Name: ${data.name}\nEmail: ${data.email}\n\nMessage:\n${data.msg}`
          : `Nama: ${data.name}\nEmail: ${data.email}\n\nPesan:\n${data.msg}`;
      const subj =
        lang === "en"
          ? `Message from ${data.name}${data.subject !== "-" ? ` | ${data.subject}` : ""}`
          : `Pesan dari ${data.name}${data.subject !== "-" ? ` | ${data.subject}` : ""}`;
      const mailtoLink = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailtoLink;
      showMsg(
        lang === "en" ? "Opening your email client." : "Membuka klien email Anda.",
        "success"
      );
      resetForm();
    } finally {
      window.clearTimeout(timeoutId);
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setSendingEmail(false);
    }
  };

  const mapLocale = lang === "en" ? "en" : "id";
  // Privacy-safe general district map pin (does not expose exact personal residence)
  const mapSrc = `https://maps.google.com/maps?q=Banyuraden,+Gamping,+Sleman,+Yogyakarta&hl=${mapLocale}&z=14&output=embed`;

  return (
    <main id="main-content">
      {/* ========== COMPACT 4-LAYER EDITORIAL DEPTH HERO ========== */}
      <section
        className="depth-stage-shell"
        data-depth-stage="compact"
        style={{ padding: "calc(6rem + 68px) 0 4.65rem", background: "linear-gradient(180deg, var(--bg) 0%, var(--bg) 82%, var(--bg2) 100%)", position: "relative", overflow: "hidden" }}
      >
        <DepthStageBackdrop
          watermark="CONNECT"
          align="center"
          nextBg="bg2"
          compact
        />
        <div
          className="glow-blob"
          aria-hidden="true"
          data-parallax="-0.22"
          data-parallax-x="0.06"
          data-parallax-max="46"
          data-parallax-origin="top"
          data-parallax-scope="section"
          style={{ width: "600px", height: "600px", background: "radial-gradient(circle, rgba(var(--accent-rgb),0.07) 0%, transparent 60%)", top: "-200px", right: "-200px", animation: "floatStat 12s ease-in-out infinite" }}
        />
        <div
          className="glow-blob"
          aria-hidden="true"
          data-parallax="-0.14"
          data-parallax-x="-0.05"
          data-parallax-max="34"
          data-parallax-origin="top"
          data-parallax-scope="section"
          style={{ width: "400px", height: "400px", background: "radial-gradient(circle, rgba(139,92,246,0.05) 0%, transparent 60%)", bottom: "-100px", left: "-100px", animation: "floatStat 15s ease-in-out infinite reverse" }}
        />

        <div className="container depth-stage-container" style={{ textAlign: "center" }}>
          <div className="robot-dock-anchor robot-dock-contact" data-robot-dock="contact" aria-hidden="true" />
          <div data-depth-layer="3" data-depth-y="0.14" data-depth-fade="0.28">
            <div className="reveal editorial-eyebrow" style={{ marginBottom: "1.35rem", justifyContent: "center" }}>
              <span className="editorial-eyebrow-rule" aria-hidden="true" />
              <span className="editorial-eyebrow-text">
                {d("abt_cta_btn", "Mari Berkolaborasi")}
              </span>
              <span className="editorial-eyebrow-rule" aria-hidden="true" />
            </div>
            <h1
              className="section-title reveal"
              style={{ fontSize: "clamp(2.5rem,7vw,4.5rem)", marginBottom: "1rem", lineHeight: 1.1, letterSpacing: "-0.03em" }}
              dangerouslySetInnerHTML={{
                __html: d("con_hero_title", 'Hubungi <span style="color:var(--accent);">Saya</span>'),
              }}
            />
            <p className="reveal reveal-delay-1" style={{ color: "var(--text-muted)", maxWidth: "550px", margin: "1.5rem auto 0", lineHeight: 1.7, fontSize: "1.05rem" }}>
              {d("con_hero_desc", "Terbuka untuk diskusi pengembangan teknologi, kolaborasi proyek, atau peluang magang yang menantang.")}
            </p>
          </div>
        </div>
      </section>

      {/* ========== CONTACT SECTION ========== */}
      <section
        data-pinned-section="contact-desk"
        className="section-pad pinned-section-shell"
        style={{ background: "var(--bg2)" }}
      >
        <div className="container">
          <div className="contact-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr", gap: "4rem", alignItems: "start" }}>
            {/* LEFT: Pinned Contact Channels & Social Links */}
            <div
              className="pinned-sticky-col"
              data-pin-sticky=""
              style={{ display: "flex", flexDirection: "column", gap: "2rem" }}
            >
              <div className="glass-card reveal" style={{ padding: "1.5rem", borderLeft: "3px solid #10b981", background: "rgba(255,255,255,0.02)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.55rem" }}>
                  <span aria-hidden="true" style={{ width: "2px", height: "13px", background: "#10b981", flexShrink: 0 }} />
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.74rem", fontWeight: 700, color: "#34d399", letterSpacing: "0.14em", textTransform: "uppercase" }}>
                    {d("con_status_avail", "Tersedia")}
                  </span>
                </div>
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
                  {d("con_status_desc", "Terbuka untuk proyek kolaborasi, diskusi teknologi, serta peluang magang atau proyek freelance.")}
                </p>
              </div>

              <div className="reveal reveal-delay-1" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div className="glass-card contact-item contact-channel-card" style={{ padding: "1.1rem 1.25rem", display: "flex", alignItems: "center", gap: "0.75rem", border: "1px solid rgba(255,255,255,0.06)" }}>
                  <a href={`mailto:${PROFILE.email}`} className="contact-channel-link">
                    <div className="contact-icon-box" style={{ width: "45px", height: "45px", borderRadius: "12px", background: "rgba(var(--accent-rgb),0.08)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: "var(--accent)" }}>
                      <MailIcon size={18} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.15rem" }}>Email</div>
                      <div className="contact-channel-val">{PROFILE.email}</div>
                    </div>
                  </a>
                  <CopyButton
                    id="copy-contact-email"
                    value={PROFILE.email}
                    label={t({ id: "Salin", en: "Copy" })}
                    copiedLabel={t({ id: "Tersalin", en: "Copied" })}
                    ariaLabel={t({ id: "Salin alamat email", en: "Copy email address" })}
                    toastMessage={t({ id: "Email tersalin ke clipboard", en: "Email copied to clipboard" })}
                  />
                </div>

                <div className="glass-card contact-item contact-channel-card" style={{ padding: "1.1rem 1.25rem", display: "flex", alignItems: "center", gap: "0.75rem", border: "1px solid rgba(255,255,255,0.06)" }}>
                  <a href={PROFILE.whatsapp} target="_blank" rel="noopener noreferrer" className="contact-channel-link">
                    <div className="contact-icon-box" style={{ width: "45px", height: "45px", borderRadius: "12px", background: "rgba(16,185,129,0.08)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="#10b981"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.15rem" }}>WhatsApp</div>
                      <div className="contact-channel-val">{PROFILE.phone}</div>
                    </div>
                  </a>
                  <CopyButton
                    id="copy-contact-phone"
                    value={PROFILE.phone}
                    label={t({ id: "Salin", en: "Copy" })}
                    copiedLabel={t({ id: "Tersalin", en: "Copied" })}
                    ariaLabel={t({ id: "Salin nomor WhatsApp", en: "Copy WhatsApp number" })}
                    toastMessage={t({ id: "Nomor WhatsApp tersalin", en: "WhatsApp number copied" })}
                  />
                </div>
              </div>

              <div className="reveal reveal-delay-2">
                <h2 style={{ fontSize: "0.8rem", color: "var(--text-muted)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "1rem" }}>
                  {t({ id: "Media Sosial", en: "Social Media" })}
                </h2>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="glass-card tilt-card social-3d" style={{ padding: "1rem", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "0.5rem", textDecoration: "none", color: "inherit", textAlign: "center" }}>
                    <div className="social-icon-box" style={{ color: "var(--text)" }}><GitHubIcon size={24} /></div>
                    <div style={{ fontSize: "0.8rem", fontWeight: 500 }}>GitHub</div>
                  </a>
                  <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="glass-card tilt-card social-3d" style={{ padding: "1rem", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "0.5rem", textDecoration: "none", color: "inherit", textAlign: "center" }}>
                    <div className="social-icon-box" style={{ color: "#0a66c2" }}><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z" /><circle cx="4" cy="4" r="2" /></svg></div>
                    <div style={{ fontSize: "0.8rem", fontWeight: 500 }}>LinkedIn</div>
                  </a>
                </div>
              </div>

              <div className="pinned-inline-rail" aria-hidden="true" style={{ marginTop: 0 }}>
                <span className="pinned-inline-rail-fill" data-pin-progress="" />
              </div>
            </div>

            {/* RIGHT: Modern Contact Form */}
            <div className="reveal reveal-delay-1">
              <div className="glass-card tilt-card contact-form-card" style={{ padding: "2.5rem", border: "1px solid rgba(255,255,255,0.05)" }}>
                <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.5rem", letterSpacing: "-0.02em" }}>
                  {d("con_send_msg", "Kirim Pesan")}
                </h2>
                <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: "2rem", lineHeight: 1.6 }}>
                  {d(
                    "con_form_desc",
                    "Punya kebutuhan magang, posisi entry-level, atau kolaborasi proyek web & backend? Pilih topik cepat atau tuliskan detail singkat Anda di bawah agar saya bisa langsung merespons."
                  )}
                </p>

                <form id="contact-form" onSubmit={(e) => e.preventDefault()} noValidate style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                  {/* Anti-bot Honeypot (hidden from humans & assistive tech) */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      left: "-9999px",
                      width: "1px",
                      height: "1px",
                      overflow: "hidden",
                      opacity: 0,
                      pointerEvents: "none",
                    }}
                  >
                    <label htmlFor="f-website">Website</label>
                    <input
                      type="text"
                      id="f-website"
                      name="_gotcha"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>
                  <div className="form-row-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                    <div className="modern-input-group">
                      <input
                        type="text"
                        id="f-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="modern-input"
                        placeholder=" "
                        required
                        autoComplete="name"
                      />
                      <label className="modern-label" htmlFor="f-name">{d("con_form_name", "Nama Lengkap")}</label>
                    </div>
                    <div className="modern-input-group">
                      <input
                        type="email"
                        id="f-email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="modern-input"
                        placeholder=" "
                        required
                        autoComplete="email"
                      />
                      <label className="modern-label" htmlFor="f-email">{d("con_form_email", "Alamat Email")}</label>
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                    <span
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        color: "var(--text-dim)",
                      }}
                    >
                      {t({ id: "Pilih Topik Cepat (Opsional)", en: "Quick Topic Selector (Optional)" })}
                    </span>
                    <DropdownMenu
                      triggerId="contact-topic-btn"
                      menuId="contact-topic-dropdown"
                      ariaLabel={t({ id: "Pilih topik pesan", en: "Select inquiry topic" })}
                      wrapperClassName="dd4d-full"
                      triggerClassName="dd4d-field-trigger"
                      heading={t({ id: "Kategori Keperluan", en: "Inquiry Category" })}
                      align="left"
                      minWidth={260}
                      matchTriggerWidth
                      portal
                      options={inquiryTopics.map((topic) => ({
                        id: topic.id,
                        label: topic.label,
                        description: topic.description,
                        active: selectedTopic === topic.id,
                        onSelect: () => {
                          setSelectedTopic(topic.id);
                          setSubject(topic.label);
                        },
                      }))}
                      renderTrigger={() => (
                        <>
                          <span className="dd4d-field-val">
                            {activeTopicLabel ? (
                              <span>{activeTopicLabel}</span>
                            ) : (
                              <span className="dd4d-field-placeholder">
                                {t({
                                  id: "Pilih topik magang, proyek, atau diskusi...",
                                  en: "Choose internship, project, or general topic...",
                                })}
                              </span>
                            )}
                          </span>
                          <ChevronDownIcon size={15} className="dd4d-chevron" />
                        </>
                      )}
                    />
                  </div>

                  <div className="modern-input-group">
                    <input
                      type="text"
                      id="f-subject"
                      value={subject}
                      onChange={(e) => {
                        setSubject(e.target.value);
                        if (selectedTopic && e.target.value !== activeTopicLabel) {
                          setSelectedTopic("");
                        }
                      }}
                      className="modern-input"
                      placeholder=" "
                    />
                    <label className="modern-label" htmlFor="f-subject">{d("con_lbl_sub", "Subjek (Opsional)")}</label>
                  </div>

                  <div className="modern-input-group">
                    <textarea
                      id="f-msg"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="modern-input"
                      placeholder=" "
                      rows={4}
                      required
                      style={{ resize: "vertical", minHeight: "120px" }}
                    />
                    <label className="modern-label" htmlFor="f-msg">{d("con_lbl_msg", "Pesan Anda")}</label>
                  </div>

                  {feedback && (
                    <p
                      id="form-msg"
                      role="status"
                      aria-live="polite"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.6rem",
                        fontSize: "0.85rem",
                        padding: "0.75rem 1rem",
                        borderRadius: "10px",
                        color: feedback.type === "error" ? "#f87171" : "#34d399",
                        background: feedback.type === "error" ? "rgba(248,113,113,0.08)" : "rgba(52,211,153,0.08)",
                        border: `1px solid ${feedback.type === "error" ? "rgba(248,113,113,0.25)" : "rgba(52,211,153,0.25)"}`,
                      }}
                    >
                      {feedback.type === "error" ? (
                        <AlertCircleIcon size={16} style={{ flexShrink: 0 }} />
                      ) : (
                        <CheckCircleIcon size={16} style={{ flexShrink: 0 }} />
                      )}
                      <span>{feedback.text}</span>
                    </p>
                  )}

                  <div className="contact-submit-row" style={{ display: "flex", gap: "1rem", marginTop: "0.5rem", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      id="btn-send-wa"
                      onClick={handleSendWhatsApp}
                      className="btn-primary"
                      style={{ flex: 1, justifyContent: "center", padding: "1rem", fontSize: "0.9rem", fontWeight: 600, background: "#047857", borderColor: "#047857", color: "#ffffff", borderRadius: "10px" }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: "8px" }}>
                        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                      </svg>
                      <CascadeText text={d("con_btn_wa", "Kirim via WA")} variant="ui" hoverColor="#a7f3d0" />
                    </button>
                    <button
                      type="button"
                      id="btn-send-email"
                      disabled={sendingEmail}
                      onClick={handleSendEmail}
                      className="btn-ghost"
                      style={{ flex: 1, justifyContent: "center", padding: "1rem", fontSize: "0.9rem", fontWeight: 600, border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", background: "rgba(255,255,255,0.03)" }}
                    >
                      <MailIcon size={18} style={{ marginRight: "8px" }} />
                      <CascadeText
                        text={
                          sendingEmail
                            ? lang === "en"
                              ? "Sending..."
                              : "Mengirim..."
                            : d("con_btn_email", "Kirim Email")
                        }
                        variant="ui"
                      />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== 3D MAP CARD ========== */}
      <section style={{ padding: "4rem 0 6rem", background: "linear-gradient(180deg, var(--bg2) 0%, var(--bg2) 78%, var(--bg) 100%)" }}>
        <div className="container reveal" data-parallax-emerge="" data-emerge-y="34" data-emerge-scale="0.95">
          <div className="glass-card tilt-card contact-map-card" style={{ padding: "1.5rem", overflow: "hidden", border: "1px solid rgba(255,255,255,0.05)", position: "relative" }}>
            <div className="contact-map-badge" style={{ position: "absolute", top: "2.5rem", left: "2.5rem", background: "rgba(15,23,42,0.92)", padding: "1rem 1.5rem", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.12)", display: "flex", alignItems: "center", gap: "1rem", pointerEvents: "none", zIndex: 10 }}>
              <MapPinIcon size={20} style={{ color: "var(--accent)", flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: "0.1rem" }}>
                  {d("con_card_loc", "Lokasi")}
                </div>
                <div style={{ fontSize: "0.95rem", fontWeight: 600, color: "#fff" }}>{PROFILE.location}</div>
              </div>
            </div>
            <div ref={mapWrapRef} className="contact-map-frame" style={{ borderRadius: "14px", overflow: "hidden", height: "350px", border: "1px solid rgba(255,255,255,0.03)", position: "relative", background: "var(--bg)" }}>
              {mapInView && (
                <iframe
                  id="gmap-iframe"
                  src={mapSrc}
                  width="100%"
                  height="350"
                  onLoad={() => setMapLoaded(true)}
                  className={`contact-map-iframe ${mapLoaded ? "is-loaded" : ""}`}
                  style={{ border: 0, filter: "invert(100%) hue-rotate(180deg) brightness(0.85) contrast(1.15) grayscale(20%)" }}
                  sandbox="allow-scripts allow-same-origin allow-popups"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  title={
                    lang === "en"
                      ? "Location: Banyuraden, Gamping, Sleman, Yogyakarta"
                      : "Lokasi: Banyuraden, Gamping, Sleman, Yogyakarta"
                  }
                />
              )}
              <div
                className={`contact-map-skeleton skel-surface ${mapLoaded ? "is-hidden" : ""}`}
                data-loaded={mapLoaded ? "true" : "false"}
                aria-hidden={mapLoaded}
              >
                <div className="contact-map-skel-grid" aria-hidden="true" />
                <div className="contact-map-skel-pin" aria-hidden="true">
                  <MapPinIcon size={22} />
                </div>
                <span className="contact-map-skel-text">
                  {lang === "en" ? "Loading location map..." : "Memuat peta lokasi..."}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

