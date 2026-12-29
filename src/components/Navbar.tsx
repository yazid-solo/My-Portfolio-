"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePortfolio } from "@/context/PortfolioContext";
import { useModalA11y } from "@/hooks/useModalA11y";
import { NAV_LINKS, isNavActive } from "@/data/navigation";
import { subscribeScrollFrame } from "@/lib/scrollBus";
import DropdownMenu from "@/components/ui/DropdownMenu";
import { ChevronDownIcon, SearchIcon } from "@/components/Icons";
import { COMMAND_PALETTE_EVENT } from "@/components/LazyCommandPalette";
import type { AccentColor, Lang } from "@/types/portfolio";

const ACCENT_OPTIONS: {
  id: AccentColor;
  label: string;
  desc: { id: string; en: string };
  color: string;
}[] = [
  { id: "cyan", label: "Cyan", desc: { id: "Cahaya Elektrik", en: "Electric Cyan" }, color: "#00d4ff" },
  { id: "violet", label: "Violet", desc: { id: "Nuansa Aurora", en: "Aurora Violet" }, color: "#8b5cf6" },
  { id: "emerald", label: "Emerald", desc: { id: "Zamrud Tenang", en: "Calm Emerald" }, color: "#10b981" },
];

const LANG_OPTIONS: { id: Lang; code: string; label: string; desc: string }[] = [
  { id: "id", code: "ID", label: "Indonesia", desc: "Bahasa Indonesia" },
  { id: "en", code: "EN", label: "English", desc: "International" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { lang, setLang, accent, setAccent, d } = usePortfolio();
  const [scrolled, setScrolled] = useState(false);
  const [onSplash, setOnSplash] = useState(() => pathname === "/");
  const [mobileOpen, setMobileOpen] = useState(false);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const navLinksWrapRef = useRef<HTMLDivElement>(null);
  const pillSliderRef = useRef<HTMLSpanElement>(null);
  const navGlintRef = useRef<HTMLSpanElement>(null);
  const navWrapperRef = useRef<HTMLDivElement>(null);
  const scrolledRef = useRef(false);
  const onSplashRef = useRef(pathname === "/");
  const pillInitRef = useRef(false);

  const isActive = useCallback((href: string) => isNavActive(pathname, href), [pathname]);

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

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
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

  // Auto-close tablet drawer when leaving tablet breakpoint (<= 768px uses MobileBottomNav, > 900px uses desktop nav)
  useEffect(() => {
    const mqTablet = window.matchMedia("(min-width: 769px) and (max-width: 900px)");
    const handleChange = (e: MediaQueryListEvent | MediaQueryList) => {
      if (!e.matches) setMobileOpen(false);
    };
    handleChange(mqTablet);
    mqTablet.addEventListener("change", handleChange);
    return () => mqTablet.removeEventListener("change", handleChange);
  }, []);

  // Single passive scroll controller: sticky compaction, splash visibility, & smart mobile chrome auto-hide (0 layout reads per tick)
  useEffect(() => {
    const isHome = pathname === "/";
    const root = document.documentElement;
    let cachedSplashH = 0;
    let cachedMaxScroll = 0;
    let lastScrollY = window.scrollY;
    let accumDelta = 0;
    let mobileHidden = false;

    const setMobileChrome = (hidden: boolean) => {
      if (mobileHidden === hidden) return;
      mobileHidden = hidden;
      root.dataset.mobileChrome = hidden ? "hidden" : "visible";
    };

    root.dataset.mobileChrome = "visible";

    const measureBounds = () => {
      const splashEl = isHome ? document.getElementById("splash-intro") : null;
      cachedSplashH = splashEl ? splashEl.offsetHeight || window.innerHeight : 0;
      cachedMaxScroll = Math.max(0, root.scrollHeight - window.innerHeight);
    };

    const onScroll = (rawY = window.scrollY) => {
      const scrollY = Math.max(0, rawY);
      const hasSplash = isHome && cachedSplashH > 0;
      const splashThreshold = hasSplash ? Math.max(180, cachedSplashH * 0.56) : 0;
      const nextOnSplash = Boolean(hasSplash && scrollY < splashThreshold);

      if (onSplashRef.current !== nextOnSplash) {
        onSplashRef.current = nextOnSplash;
        setOnSplash(nextOnSplash);
        if (nextOnSplash) {
          setMobileOpen(false);
        }
      }
      const nextSplashAttr = nextOnSplash ? "true" : "false";
      if (root.dataset.onSplash !== nextSplashAttr) {
        root.dataset.onSplash = nextSplashAttr;
      }

      // Compact into sleek floating island after leaving Hero (on /) or scrolling past 48px (on subpages)
      const compactThreshold = hasSplash ? cachedSplashH + 40 : 48;
      const nextScrolled = scrollY > compactThreshold;
      if (scrolledRef.current !== nextScrolled) {
        scrolledRef.current = nextScrolled;
        setScrolled(nextScrolled);
      }

      // Smart mobile header & bottom-nav auto-hide with directional hysteresis deadzone
      const dy = scrollY - lastScrollY;
      lastScrollY = scrollY;
      const safeTopZone = hasSplash ? cachedSplashH + 140 : 72;
      const nearBottom = cachedMaxScroll > 160 && scrollY >= cachedMaxScroll - 48;
      const activeTag = document.activeElement?.tagName;
      const typingInField = activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT";

      if (nextOnSplash || scrollY <= safeTopZone || nearBottom || typingInField || root.dataset.scrollLocked === "true") {
        accumDelta = 0;
        setMobileChrome(false);
      } else if (dy !== 0) {
        if ((dy > 0 && accumDelta < 0) || (dy < 0 && accumDelta > 0)) {
          accumDelta = 0;
        }
        accumDelta += dy;
        if (accumDelta > 22) {
          setMobileChrome(true);
          accumDelta = 0;
        } else if (accumDelta < -12) {
          setMobileChrome(false);
          accumDelta = 0;
        }
      }
    };

    const onResizeOrDom = () => {
      measureBounds();
      onScroll(window.scrollY);
    };

    measureBounds();
    onScroll(window.scrollY);
    const unsubScroll = subscribeScrollFrame(({ scrollY }) => onScroll(scrollY));
    window.addEventListener("resize", onResizeOrDom, { passive: true });
    window.addEventListener("portfolio:dom-updated", onResizeOrDom);
    return () => {
      unsubScroll();
      window.removeEventListener("resize", onResizeOrDom);
      window.removeEventListener("portfolio:dom-updated", onResizeOrDom);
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

  const langDropdownOptions = useMemo(
    () =>
      LANG_OPTIONS.map((opt) => ({
        id: opt.id,
        label: opt.label,
        description: opt.desc,
        icon: opt.code,
        active: lang === opt.id,
        onSelect: () => setLang(opt.id),
      })),
    [lang, setLang]
  );

  const accentDropdownOptions = useMemo(
    () =>
      ACCENT_OPTIONS.map((opt) => ({
        id: opt.id,
        label: opt.label,
        description: opt.desc[lang],
        swatchColor: opt.color,
        active: accent === opt.id,
        itemClassName: "accent-opt",
        dataAccent: opt.id,
        onSelect: () => setAccent(opt.id),
      })),
    [accent, lang, setAccent]
  );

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

              {/* Desktop Command Palette quick launcher (hidden <= 1080px, lazy-loads only on first click/Ctrl+K) */}
              <button
                id="cmd-palette-trigger"
                type="button"
                className="hide-mobile nav-cmd-btn"
                aria-label={lang === "en" ? "Quick search (Ctrl+K)" : "Pencarian cepat (Ctrl+K)"}
                title="Ctrl+K"
                onClick={() => window.dispatchEvent(new CustomEvent(COMMAND_PALETTE_EVENT))}
              >
                <SearchIcon size={13} strokeWidth={2.2} />
                <kbd className="nav-cmd-kbd">Ctrl K</kbd>
              </button>

              {/* Language 4D Dropdown */}
              <DropdownMenu
                triggerId="lang-btn"
                menuId="lang-dropdown"
                ariaLabel={lang === "en" ? "Select language" : "Pilih bahasa"}
                triggerTitle={lang === "en" ? "Select language" : "Pilih bahasa"}
                triggerClassName="icon-btn nav-lang-btn"
                heading={lang === "en" ? "Language" : "Bahasa"}
                align="right"
                minWidth={206}
                closeWhen={onSplash || mobileOpen}
                options={langDropdownOptions}
                renderTrigger={() => (
                  <>
                    <span>{lang.toUpperCase()}</span>
                    <ChevronDownIcon size={11} strokeWidth={2.5} className="dd4d-chevron" />
                  </>
                )}
              />

              {/* Accent Theme 4D Dropdown */}
              <DropdownMenu
                triggerId="accent-btn"
                menuId="accent-dropdown"
                ariaLabel={lang === "en" ? "Change accent color" : "Ganti warna aksen"}
                triggerTitle={lang === "en" ? "Change accent color" : "Ganti warna aksen"}
                triggerClassName="icon-btn"
                heading={lang === "en" ? "Accent Theme" : "Warna Aksen"}
                align="right"
                minWidth={216}
                closeWhen={onSplash || mobileOpen}
                options={accentDropdownOptions}
                renderTrigger={() => (
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                    className="nav-accent-wheel"
                  >
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill="none" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M12 2v10M12 12l7.07-7.07" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <circle cx="12" cy="12" r="2.5" fill="var(--accent)" />
                    <circle cx="12" cy="2" r="1.5" fill="#00d4ff" />
                    <circle cx="19.07" cy="4.93" r="1.5" fill="#8b5cf6" />
                  </svg>
                )}
              />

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
