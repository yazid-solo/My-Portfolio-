"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { usePortfolio } from "@/context/PortfolioContext";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";

const ORB_RADIUS = 22.5;
const ORB_CIRCUMFERENCE = 2 * Math.PI * ORB_RADIUS;

export default function BackToTopOrb() {
  const pathname = usePathname();
  const { d, lang } = usePortfolio();
  const smoothScrollTo = useSmoothScroll();

  const [visible, setVisible] = useState(false);
  const [launching, setLaunching] = useState(false);

  const visibleRef = useRef(false);
  const footerVisibleRef = useRef(false);
  const progressCircleRef = useRef<SVGCircleElement>(null);
  const pctLabelRef = useRef<HTMLSpanElement>(null);
  const launchTimerRef = useRef(0);

  useEffect(() => {
    const isHome = pathname === "/";
    let rafId = 0;
    let cachedSplashH = 0;
    let cachedMaxScroll = 0;
    let lastRatio = -1;

    const measureBounds = () => {
      const splashEl = isHome ? document.getElementById("splash-intro") : null;
      cachedSplashH = splashEl ? splashEl.offsetHeight || window.innerHeight : 0;
      cachedMaxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };

    const sync = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const showThreshold = isHome && cachedSplashH > 0 ? cachedSplashH + 260 : 320;
      const canShow =
        cachedMaxScroll > 240 &&
        scrollY > showThreshold &&
        !footerVisibleRef.current;

      if (visibleRef.current !== canShow) {
        visibleRef.current = canShow;
        setVisible(canShow);
      }

      const ratio = cachedMaxScroll > 0 ? Math.min(1, Math.max(0, scrollY / cachedMaxScroll)) : 0;
      if (Math.abs(ratio - lastRatio) >= 0.002) {
        lastRatio = ratio;
        if (progressCircleRef.current) {
          progressCircleRef.current.style.strokeDashoffset = (
            ORB_CIRCUMFERENCE * (1 - ratio)
          ).toFixed(2);
        }
        if (pctLabelRef.current) {
          pctLabelRef.current.textContent = `${Math.round(ratio * 100)}%`;
        }
      }
    };

    const scheduleSync = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(sync);
    };

    const onResizeOrDomUpdate = () => {
      measureBounds();
      scheduleSync();
    };

    // Hide floating orb automatically when the Footer's full Back-to-Top CTA enters viewport (zero duplicate controls!)
    const footerEl = document.querySelector("footer");
    let footerObserver: IntersectionObserver | null = null;
    if (footerEl && typeof IntersectionObserver !== "undefined") {
      footerObserver = new IntersectionObserver(
        (entries) => {
          const latest = entries[entries.length - 1];
          if (!latest) return;
          footerVisibleRef.current = latest.isIntersecting;
          scheduleSync();
        },
        { threshold: 0.06, rootMargin: "40px 0px 0px 0px" }
      );
      footerObserver.observe(footerEl);
    } else {
      footerVisibleRef.current = false;
    }

    measureBounds();
    sync();

    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", onResizeOrDomUpdate, { passive: true });
    window.addEventListener("portfolio:dom-updated", onResizeOrDomUpdate);

    return () => {
      cancelAnimationFrame(rafId);
      footerObserver?.disconnect();
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", onResizeOrDomUpdate);
      window.removeEventListener("portfolio:dom-updated", onResizeOrDomUpdate);
    };
  }, [pathname]);

  useEffect(() => {
    return () => {
      window.clearTimeout(launchTimerRef.current);
    };
  }, []);

  const handleClick = () => {
    setLaunching(true);
    window.clearTimeout(launchTimerRef.current);
    launchTimerRef.current = window.setTimeout(() => {
      setLaunching(false);
    }, 440);
    smoothScrollTo(0, { duration: 1.15 });
  };

  const ariaLabel = d("footer_btt_aria", lang === "en" ? "Back to top" : "Kembali ke atas");

  return (
    <div
      className={`btt-orb-dock ${visible ? "is-visible" : ""}`}
      aria-hidden={!visible}
    >
      <span className="btt-orb-tooltip" aria-hidden="true">
        <span className="btt-orb-tooltip-kicker">
          {lang === "en" ? "TOP" : "ATAS"}
        </span>
        <span className="btt-orb-tooltip-sep" />
        <span ref={pctLabelRef} className="btt-orb-tooltip-pct">
          0%
        </span>
      </span>

      <button
        id="btt-orb-btn"
        type="button"
        onClick={handleClick}
        tabIndex={visible ? 0 : -1}
        aria-label={ariaLabel}
        title={ariaLabel}
        className={`btt-orb ${launching ? "is-launching" : ""}`}
      >
        {/* Live SVG Orbital Scroll-Progress Arc */}
        <svg
          className="btt-orb-ring"
          viewBox="0 0 52 52"
          aria-hidden="true"
        >
          <circle
            className="btt-orb-track"
            cx="26"
            cy="26"
            r={ORB_RADIUS}
          />
          <circle
            ref={progressCircleRef}
            className="btt-orb-progress"
            cx="26"
            cy="26"
            r={ORB_RADIUS}
            strokeDasharray={ORB_CIRCUMFERENCE.toFixed(2)}
            strokeDashoffset={ORB_CIRCUMFERENCE.toFixed(2)}
          />
        </svg>

        {/* 4D Dual-Chevron Elevator Aperture */}
        <span className="btt-orb-arrows" aria-hidden="true">
          <svg
            className="btt-orb-arrow btt-orb-arrow-primary"
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 19V5" />
            <polyline points="6 11 12 5 18 11" />
          </svg>
          <svg
            className="btt-orb-arrow btt-orb-arrow-echo"
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 19V5" />
            <polyline points="6 11 12 5 18 11" />
          </svg>
        </span>
      </button>
    </div>
  );
}
