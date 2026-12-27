"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePortfolio } from "@/context/PortfolioContext";
import { useModalA11y } from "@/hooks/useModalA11y";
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
  const [onSplash, setOnSplash] = useState(() => pathname === "/");
  const [accentOpen, setAccentOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const dropdownWrapRef = useRef<HTMLDivElement>(null);
  const accentBtnRef = useRef<HTMLButtonElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const navLinksWrapRef = useRef<HTMLDivElement>(null);
  const pillSliderRef = useRef<HTMLSpanElement>(null);
  const navGlintRef = useRef<HTMLSpanElement>(null);
  const navWrapperRef = useRef<HTMLDivElement>(null);
  const scrolledRef = useRef(false);
  const onSplashRef = useRef(pathname === "/");
  const pillInitRef = useRef(false);

  const isActive = useCallback(
    (href: string) => {
      if (href === "/") return pathname === "/";
      return pathname === href || pathname.startsWith(`${href}/`);
    },
    [pathname]
  );

  // Move the liquid-crystal sliding capsule cleanly beneath a target desktop nav link (0 React re-renders)
  const movePillTo = useCallback((target: HTMLElement | null, instant: boolean, isHovering: boolean) => {
    const slider = pillSliderRef.current;
    const wrap = navLinksWrapRef.current;
    if (!slider || !wrap) return;

    if (!target || target.offsetWidth === 0) {
      slider.style.opacity = "0";
      wrap.removeAttribute("data-pill-ready");
      return;
    }

    const left = target.offsetLeft;
    const width = target.offsetWidth;

    if (instant) {
      slider.style.transition = "none";
      slider.style.transform = `translate3d(${left}px, 0, 0)`;
      slider.style.width = `${width}px`;
      slider.style.opacity = "1";
      slider.dataset.hovering = isHovering ? "true" : "false";
      wrap.setAttribute("data-pill-ready", "true");
      // Force transition re-enable strictly on next frame so initial mount never slides from x=0
      requestAnimationFrame(() => {
        if (pillSliderRef.current) {
          pillSliderRef.current.style.transition = "";
        }
      });
      return;
    }

    slider.dataset.hovering = isHovering ? "true" : "false";
    slider.style.transform = `translate3d(${left}px, 0, 0)`;
    slider.style.width = `${width}px`;
    slider.style.opacity = "1";
    wrap.setAttribute("data-pill-ready", "true");
  }, []);

  const syncActivePill = useCallback(
    (instant = false) => {
      const wrap = navLinksWrapRef.current;
      if (!wrap) return;
      const activeEl = wrap.querySelector<HTMLElement>(".nav-link.active");
      movePillTo(activeEl, instant, false);
    },
    [movePillTo]
  );

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setAccentOpen(false);
  }, [pathname]);

  // Sync sliding pill indicator on mount, route/language change, font load, and resize
  useEffect(() => {
    let rafId = 0;
    const instant = !pillInitRef.current;
    pillInitRef.current = true;
    rafId = requestAnimationFrame(() => syncActivePill(instant));

    const onResize = () => syncActivePill(true);
    window.addEventListener("resize", onResize, { passive: true });

    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) syncActivePill(true);
      });
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, [pathname, lang, scrolled, syncActivePill]);

  // Auto-close mobile drawer when resizing up to desktop (> 900px)
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 900px)");
    const handleChange = (e: MediaQueryListEvent | MediaQueryList) => {
      if (!e.matches) setMobileOpen(false);
    };
    handleChange(mq);
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  // Threshold-only sticky compaction & splash visibility state (zero continuous re-renders on scroll)
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isHome = pathname === "/";

    const onScroll = () => {
      const scrollY = window.scrollY;
      const splashEl = isHome ? document.getElementById("splash-intro") : null;
      const splashH = splashEl ? splashEl.offsetHeight || window.innerHeight : 0;
      const splashThreshold = splashEl ? Math.max(180, splashH * 0.56) : 0;
      const nextOnSplash = Boolean(isHome && splashEl && scrollY < splashThreshold);

      if (onSplashRef.current !== nextOnSplash) {
        onSplashRef.current = nextOnSplash;
        setOnSplash(nextOnSplash);
        if (nextOnSplash) {
          setMobileOpen(false);
          setAccentOpen(false);
        }
      }

      // Compact into sleek floating island after leaving Hero (on /) or scrolling past 48px (on subpages)
      const compactThreshold = isHome && splashEl ? splashH + 40 : 48;
      const nextScrolled = scrollY > compactThreshold;
      if (scrolledRef.current !== nextScrolled) {
        scrolledRef.current = nextScrolled;
        setScrolled(nextScrolled);
      }

      if (prefersReduced && progressRef.current) {
        const total = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = total > 0 ? Math.min(1, Math.max(0, scrollY / total)) : 0;
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  // Unified mobile drawer Escape, focus trap, scroll lock, and focus restoration
  useModalA11y({
    isOpen: mobileOpen,
    onClose: () => setMobileOpen(false),
    containerRef: mobileMenuRef,
    initialFocusSelector: "a[href]",
    extraFocusables: [hamburgerRef],
    restoreFocusRef: hamburgerRef,
  });

  // Close accent dropdown via Escape key and restore focus to trigger
  useEffect(() => {
    if (!accentOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAccentOpen(false);
        accentBtnRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [accentOpen]);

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

  // Pure-GPU cursor-tracked horizon glint on desktop mouse hover (zero gradient repaint, 0 idle CPU)
  const handleNavPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const glint = navGlintRef.current;
    const wrap = navWrapperRef.current;
    if (!glint || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    const x = e.clientX - rect.left;
    glint.style.transform = `translate3d(${(x - 130).toFixed(1)}px, 0, 0)`;
    glint.style.opacity = "1";
  };

  const handleNavPointerLeave = () => {
    if (navGlintRef.current) {
      navGlintRef.current.style.opacity = "0";
    }
  };

  return (
    <header>
      <div
        id="scroll-progress"
        ref={progressRef}
        className={onSplash ? "progress-splash-hidden" : ""}
      />

      <nav
        id="navbar"
        aria-label={lang === "en" ? "Main navigation" : "Navigasi utama"}
        aria-hidden={onSplash || undefined}
        className={`${scrolled ? "scrolled" : ""} ${onSplash ? "navbar-splash-hidden" : ""}`.trim()}
      >
        <div
          ref={navWrapperRef}
          className="nav-wrapper"
          onPointerMove={handleNavPointerMove}
          onPointerLeave={handleNavPointerLeave}
        >
          {/* Clipped specular optics layer (keeps .nav-wrapper overflow:visible so #accent-dropdown is never clipped!) */}
          <div className="nav-optic-clip" aria-hidden="true">
            <span className="nav-top-specular" />
            <span className="nav-cursor-glint" ref={navGlintRef} />
          </div>

          <div className="nav-bar-row">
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

            {/* Desktop Nav with liquid-crystal sliding capsule (hidden <= 900px via CSS) */}
            <div
              ref={navLinksWrapRef}
              className="hide-mobile nav-desktop-links"
              onMouseLeave={() => syncActivePill(false)}
            >
              <span ref={pillSliderRef} className="nav-pill-slider" aria-hidden="true" />
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={`nav-link ${isActive(link.href) ? "active" : ""}`}
                  onMouseEnter={(e) => movePillTo(e.currentTarget, false, true)}
                  onFocus={(e) => movePillTo(e.currentTarget, false, true)}
                  onBlur={() => syncActivePill(false)}
                >
                  <span>{d(link.key, link.fallback)}</span>
                </Link>
              ))}
            </div>

            {/* Right Controls */}
            <div className="nav-right-controls">
              {/* Architectural editorial status link (hidden <= 1080px via CSS so tablet landscape never squeezes) */}
              <Link href="/contact" className="hide-mobile nav-status-badge">
                <span>{d("nav_open_to_work", "OPEN TO WORK")}</span>
              </Link>

              {/* Language Switcher */}
              <button
                id="lang-btn"
                type="button"
                onClick={toggleLang}
                className="icon-btn nav-lang-btn"
                title={lang === "en" ? "Switch to Indonesian" : "Ganti ke Bahasa Inggris"}
                aria-label={lang === "en" ? "Switch language to Indonesian" : "Ganti bahasa ke Inggris"}
              >
                {lang.toUpperCase()}
              </button>

              {/* Accent Switcher */}
              <div ref={dropdownWrapRef} style={{ position: "relative" }}>
                <button
                  ref={accentBtnRef}
                  id="accent-btn"
                  type="button"
                  onClick={() => setAccentOpen((o) => !o)}
                  className="icon-btn"
                  title={lang === "en" ? "Change accent color" : "Ganti warna aksen"}
                  aria-label={lang === "en" ? "Change accent color" : "Ganti warna aksen"}
                  aria-expanded={accentOpen}
                  aria-haspopup="menu"
                  aria-controls="accent-dropdown"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill="none" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M12 2v10M12 12l7.07-7.07" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <circle cx="12" cy="12" r="2.5" fill="currentColor" />
                    <circle cx="12" cy="2" r="1.5" fill="#00d4ff" />
                    <circle cx="19.07" cy="4.93" r="1.5" fill="#8b5cf6" />
                  </svg>
                </button>
                <div
                  id="accent-dropdown"
                  role="menu"
                  aria-hidden={!accentOpen}
                  data-lenis-prevent
                  className={accentOpen ? "open" : ""}
                >
                  {ACCENT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      role="menuitem"
                      tabIndex={accentOpen ? 0 : -1}
                      className="accent-opt"
                      data-accent={opt.id}
                      onClick={() => {
                        setAccent(opt.id);
                        setAccentOpen(false);
                      }}
                    >
                      <span className="accent-swatch" style={{ background: opt.color }} /> {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile / Tablet Hamburger (controlled by pure CSS @media <= 900px so it works immediately from SSR!) */}
              <button
                ref={hamburgerRef}
                id="hamburger"
                type="button"
                className="icon-btn nav-hamburger-btn"
                aria-label={mobileOpen ? (lang === "en" ? "Close menu" : "Tutup menu") : (lang === "en" ? "Open menu" : "Buka menu")}
                aria-expanded={mobileOpen}
                aria-controls="mobile-menu"
                onClick={() => setMobileOpen((o) => !o)}
              >
                {mobileOpen ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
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
      <div
        ref={mobileMenuRef}
        id="mobile-menu"
        data-lenis-prevent
        className={mobileOpen ? "open" : ""}
        role={mobileOpen ? "dialog" : undefined}
        aria-modal={mobileOpen ? true : undefined}
        aria-hidden={!mobileOpen}
        aria-label={lang === "en" ? "Navigation menu" : "Menu navigasi"}
      >
        {NAV_LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            tabIndex={mobileOpen ? 0 : -1}
            aria-current={isActive(l.href) ? "page" : undefined}
            onClick={() => setMobileOpen(false)}
            className={`mobile-nav-link ${isActive(l.href) ? "active" : ""}`}
          >
            <span>{d(l.key, l.fallback)}</span>
          </Link>
        ))}
      </div>
    </header>
  );
}
