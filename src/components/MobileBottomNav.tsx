"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePortfolio } from "@/context/PortfolioContext";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { NAV_LINKS, isNavActive } from "@/data/navigation";

function NavTabIcon({ href }: { href: string }) {
  switch (href) {
    case "/":
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5.5 9.5V20a1 1 0 001 1h4v-6h3v6h4a1 1 0 001-1V9.5" />
        </svg>
      );
    case "/about":
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="8" r="4" />
          <path d="M4.5 20.5a7.5 7.5 0 0115 0" />
        </svg>
      );
    case "/projects":
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
          <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
          <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
          <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
        </svg>
      );
    case "/resume":
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="8" y1="13" x2="16" y2="13" />
          <line x1="8" y1="17" x2="13" y2="17" />
        </svg>
      );
    default:
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <polyline points="3.5 6.5 12 13 20.5 6.5" />
        </svg>
      );
  }
}

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { d, lang } = usePortfolio();
  const smoothScrollTo = useSmoothScroll();

  const activeIdx = NAV_LINKS.findIndex((link) => isNavActive(pathname, link.href));

  return (
    <nav
      id="mobile-bottom-nav"
      className="mobile-bottom-nav"
      aria-label={lang === "en" ? "Mobile bottom navigation" : "Navigasi bawah mobile"}
    >
      <div
        className="mbn-track"
        style={{ ["--mbn-idx" as string]: activeIdx >= 0 ? activeIdx : 0 }}
      >
        <span
          className={`mbn-active-pill ${activeIdx >= 0 ? "is-ready" : ""}`}
          aria-hidden="true"
        />
        {NAV_LINKS.map((link) => {
          const active = isNavActive(pathname, link.href);
          const label = d(link.key, link.fallback);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`mbn-tab ${active ? "active" : ""}`}
              onClick={(e) => {
                if (pathname === link.href && window.scrollY > 24) {
                  e.preventDefault();
                  smoothScrollTo(0, { duration: 0.9 });
                }
              }}
            >
              <span className="mbn-icon">
                <NavTabIcon href={link.href} />
              </span>
              <span className="mbn-label">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
