"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePortfolio } from "@/context/PortfolioContext";
import type { AccentColor } from "@/types/portfolio";

const NAV_LINKS = [
  { href: "/", key: "nav_home", fallback: "Beranda" },
  { href: "/about", key: "nav_about", fallback: "Tentang" },
  { href: "/projects", key: "nav_projects", fallback: "Proyek" },
  { href: "/resume", key: "nav_resume", fallback: "Resume" },
  { href: "/contact", key: "nav_contact", fallback: "Kontak" },
] as const;

const ACCENT_OPTIONS: { id: AccentColor; label: string; color: string }[] = [
  { id: "cyan", label: "Cyan", color: "#00d4ff" },
  { id: "violet", label: "Violet", color: "#8b5cf6" },
  { id: "emerald", label: "Emerald", color: "#10b981" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { lang, toggleLang, setAccent, d } = usePortfolio();
  const [scrolled, setScrolled] = useState(false);
  const [accentOpen, setAccentOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const dropdownWrapRef = useRef<HTMLDivElement>(null);
  const scrolledRef = useRef(false);
  const maxScrollRef = useRef(0);

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setAccentOpen(false);
  }, [pathname]);

  // Responsive hamburger visibility (<= 768px)
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const handleChange = (e: MediaQueryListEvent | MediaQueryList) => {
      setIsMobileView(e.matches);
      if (!e.matches) setMobileOpen(false);
    };
    handleChange(mq);
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  // Scroll progress bar (pure GPU scaleX) & threshold-only navbar state (zero continuous re-renders & zero scrollHeight thrashing)
  useEffect(() => {
    let ticking = false;
    let rafId = 0;

    const measureMaxScroll = () => {
      maxScrollRef.current = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
    };

    const updateScroll = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const nextScrolled = scrollY > 50;
      if (scrolledRef.current !== nextScrolled) {
        scrolledRef.current = nextScrolled;
        setScrolled(nextScrolled);
      }
      if (progressRef.current) {
        const total = maxScrollRef.current;
        const ratio = total > 0 ? Math.min(1, Math.max(0, scrollY / total)) : 0;
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        rafId = requestAnimationFrame(updateScroll);
        ticking = true;
      }
    };

    const onResize = () => {
      measureMaxScroll();
      onScroll();
    };

    measureMaxScroll();
    updateScroll();

    const ro = new ResizeObserver(measureMaxScroll);
    ro.observe(document.body);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [pathname]);

  // Close accent dropdown or mobile menu via Escape key, and lock body scroll on mobile drawer
  useEffect(() => {
    if (!mobileOpen && !accentOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setAccentOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, accentOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  // Close accent dropdown on outside click
  useEffect(() => {
    if (!accentOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (dropdownWrapRef.current && !dropdownWrapRef.current.contains(e.target as Node)) {
        setAccentOpen(false);
      }
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, [accentOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <div id="scroll-progress" ref={progressRef} />

      <nav id="navbar" className={scrolled ? "scrolled" : ""}>
        <div className="nav-wrapper">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: "64px", gap: "1rem" }}>
            {/* Logo */}
            <Link href="/" className="logo-link-hover">
              <div className="logo-4d-wrapper">
                <div className="logo-4d-core">
                  <div className="logo-face front">&lt;</div>
                  <div className="logo-face back">/&gt;</div>
                  <div className="logo-face right" />
                  <div className="logo-face left" />
                  <div className="logo-face top" />
                  <div className="logo-face bottom" />
                </div>
              </div>
              <span className="logo-text-gahar">&lt;Yazid /&gt;</span>
            </Link>

            {/* Desktop Nav (pill group) */}
            <div
              className="hide-mobile"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "2px",
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "99px",
                padding: "4px",
              }}
            >
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`nav-link ${isActive(link.href) ? "active" : ""}`}
                  style={{
                    borderRadius: "99px",
                    padding: "6px 16px",
                    fontSize: "0.82rem",
                    letterSpacing: "0.02em",
                    whiteSpace: "nowrap",
                  }}
                >
                  <span>{d(link.key, link.fallback)}</span>
                </Link>
              ))}
            </div>

            {/* Right Controls */}
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
              {/* Status badge */}
              <div
                className="hide-mobile"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  background: "rgba(16,185,129,0.08)",
                  border: "1px solid rgba(16,185,129,0.25)",
                  borderRadius: "99px",
                  padding: "5px 12px",
                  fontSize: "0.72rem",
                  fontWeight: 600,
                  color: "#10b981",
                  letterSpacing: "0.04em",
                }}
              >
                <span
                  style={{
                    display: "block",
                    width: "6px",
                    height: "6px",
                    background: "#10b981",
                    borderRadius: "50%",
                    boxShadow: "0 0 8px #10b981",
                    animation: "pulse-dot 2s infinite",
                  }}
                />
                <span>{d("nav_open_to_work", "OPEN TO WORK")}</span>
              </div>

              {/* Language Switcher */}
              <button
                id="lang-btn"
                type="button"
                onClick={toggleLang}
                className="icon-btn"
                title="Ganti Bahasa / Change Language"
                aria-label="Change language"
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 800,
                  fontSize: "0.85rem",
                  color: "var(--text)",
                }}
              >
                {lang.toUpperCase()}
              </button>

              {/* Accent Switcher */}
              <div ref={dropdownWrapRef} style={{ position: "relative" }}>
                <button
                  id="accent-btn"
                  type="button"
                  onClick={() => setAccentOpen((o) => !o)}
                  className="icon-btn"
                  title="Ganti warna aksen"
                  aria-label="Change accent color"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill="none" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M12 2v10M12 12l7.07-7.07" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <circle cx="12" cy="12" r="2.5" fill="currentColor" />
                    <circle cx="12" cy="2" r="1.5" fill="#00d4ff" />
                    <circle cx="19.07" cy="4.93" r="1.5" fill="#8b5cf6" />
                  </svg>
                </button>
                <div id="accent-dropdown" data-lenis-prevent className={accentOpen ? "open" : ""}>
                  {ACCENT_OPTIONS.map((opt) => (
                    <div
                      key={opt.id}
                      className="accent-opt"
                      data-accent={opt.id}
                      onClick={() => {
                        setAccent(opt.id);
                        setAccentOpen(false);
                      }}
                    >
                      <span className="accent-swatch" style={{ background: opt.color }} /> {opt.label}
                    </div>
                  ))}
                </div>
              </div>

              {/* Mobile Hamburger */}
              <button
                id="hamburger"
                type="button"
                className="icon-btn"
                style={{ display: isMobileView ? "flex" : "none" }}
                aria-label="Open menu"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((o) => !o)}
              >
                {mobileOpen ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                    <line x1="7" y1="12" x2="21" y2="12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                    <line x1="11" y1="18" x2="21" y2="18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div id="mobile-menu" data-lenis-prevent className={mobileOpen ? "open" : ""} role="dialog" aria-modal="true" aria-label="Navigation menu">
        {NAV_LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            onClick={() => setMobileOpen(false)}
            className={`mobile-nav-link ${isActive(l.href) ? "active" : ""}`}
          >
            <span>{d(l.key, l.fallback)}</span>
          </Link>
        ))}
      </div>
    </>
  );
}

