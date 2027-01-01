"use client";

import Link from "next/link";
import { PROFILE } from "@/data/profile";
import { usePortfolio } from "@/context/PortfolioContext";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import CopyButton from "@/components/ui/CopyButton";
import CascadeText from "@/components/ui/CascadeText";

export default function Footer() {
  const { d, t } = usePortfolio();
  const smoothScrollTo = useSmoothScroll();
  const year = new Date().getFullYear();

  const handleBackToTop = () => {
    smoothScrollTo(0, { duration: 1.15 });
  };

  return (
    <footer className="pro-footer cv-auto-footer">
      <div className="pro-footer-glow" />
      <div className="container">
        <div className="footer-grid reveal">
          {/* Column 1: Brand & Bio */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              className="logo-text"
              style={{
                fontSize: "1.8rem",
                marginBottom: "1.25rem",
                textShadow: "0 4px 15px rgba(var(--accent-rgb),0.3)",
              }}
            >
              <CascadeText text={`<${PROFILE.nickname || "Yazid"} />`} variant="display" />
            </div>
            <p className="footer-desc">
              {d("footer_bio", t(PROFILE.bio))}
            </p>
            <div className="social-row">
              <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="GitHub">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <path
                    d="M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.5.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0112 6.8c.85 0 1.7.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10.01 10.01 0 0022 12c0-5.52-4.48-10-10-10z"
                    fill="#e5e7eb"
                  />
                </svg>
              </a>
              <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="LinkedIn">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#60a5fa" aria-hidden="true">
                  <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
              <a href={PROFILE.whatsapp} target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="WhatsApp">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <path
                    d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.76-1.66-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51-.17-.01-.37-.01-.57-.01s-.52.07-.79.37c-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.09 4.49.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35"
                    fill="#25D366"
                  />
                </svg>
              </a>
              <a href={`mailto:${PROFILE.email}`} className="social-icon" aria-label="Email">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <path d="M2 6.5l10 7 10-7" stroke="#e5e7eb" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                  <path d="M2 10l5 3.5M22 10l-5 3.5" stroke="rgba(229, 231, 235, 0.5)" strokeWidth="1.5" strokeLinecap="round" />
                  <rect x="2" y="4" width="20" height="16" rx="3" stroke="#e5e7eb" strokeWidth="1.5" fill="none" />
                </svg>
              </a>
            </div>
            <div className="footer-copy-row">
              <span className="footer-copy-email">{PROFILE.email}</span>
              <CopyButton
                id="copy-footer-email"
                value={PROFILE.email}
                label={t({ id: "Salin", en: "Copy" })}
                copiedLabel={t({ id: "Tersalin", en: "Copied" })}
                ariaLabel={t({ id: "Salin alamat email", en: "Copy email address" })}
                toastMessage={t({ id: "Email tersalin ke clipboard", en: "Email copied to clipboard" })}
              />
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <h2 className="footer-heading">{d("footer_nav_title", "Navigasi")}</h2>
            <ul className="footer-links">
              <li>
                <Link href="/"><CascadeText text={d("nav_home", "Beranda")} variant="ui" /></Link>
              </li>
              <li>
                <Link href="/about"><CascadeText text={d("nav_about", "Tentang")} variant="ui" /></Link>
              </li>
              <li>
                <Link href="/projects"><CascadeText text={d("nav_projects", "Proyek")} variant="ui" /></Link>
              </li>
              <li>
                <Link href="/resume"><CascadeText text={d("nav_resume", "Resume")} variant="ui" /></Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Collaboration Bento CTA */}
          <div className="footer-bento">
            <h2 className="footer-heading" style={{ marginBottom: "1rem", fontSize: "1.25rem" }}>
              {d("footer_collab_title", "Mari Berdiskusi")}
            </h2>
            <p className="footer-bento-desc" style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.95rem", lineHeight: 1.7, marginBottom: "1.8rem", maxWidth: "300px" }}>
              {d(
                "footer_collab_desc",
                "Terbuka untuk peluang magang (internship), posisi entry-level, maupun kolaborasi proyek web. Silakan hubungi saya untuk berdiskusi lebih lanjut."
              )}
            </p>
            <Link href="/contact" className="btn-footer-collab">
              <CascadeText text={d("footer_collab_btn", "Hubungi Saya")} variant="ui" />
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M14 7l5 5-5 5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="footer-bottom">
          <div style={{ color: "rgba(255,255,255,0.6)", fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>
            © {year} {PROFILE.name}.{" "}
            <span>{d("footer_copyright", "Hak Cipta Dilindungi.")}</span>
          </div>
          <div style={{ display: "flex", gap: "2.5rem", alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
            <Link href="/contact" className="footer-status-pill">
              <span className="footer-status-tag">
                {t({ id: "Status", en: "Status" })}
              </span>
              <span className="footer-status-sep" aria-hidden="true" />
              <span
                style={{
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  color: "rgba(232,237,245,0.92)",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.75rem",
                }}
              >
                {d("footer_status", "TERBUKA UNTUK MAGANG & KOLABORASI")}
              </span>
            </Link>
            <button
              type="button"
              className="btt-btn"
              onClick={handleBackToTop}
              aria-label={d("footer_btt_aria", "Kembali ke atas")}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="arr-2" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z" />
              </svg>
              <span className="text">{d("footer_btt", "KEMBALI KE ATAS")}</span>
              <span className="circle" />
              <svg xmlns="http://www.w3.org/2000/svg" className="arr-1" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

