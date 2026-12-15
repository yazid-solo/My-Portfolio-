"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePortfolio } from "@/context/PortfolioContext";

const STAR_SVG = `<svg viewBox="0 0 784.11 815.53"><path class="fil0" d="M392.05 0c-20.9,210.08 -184.06,378.41 -392.05,407.78 207.96,29.37 371.12,197.68 392.05,407.74 20.93,-210.06 184.09,-378.37 392.05,-407.74 -207.98,-29.38 -371.16,-197.69 -392.06,-407.78z"></path></svg>`;
const STARS_HTML = `
  <div class="btn-star star-1">${STAR_SVG}</div>
  <div class="btn-star star-2">${STAR_SVG}</div>
  <div class="btn-star star-3">${STAR_SVG}</div>
  <div class="btn-star star-4">${STAR_SVG}</div>
  <div class="btn-star star-5">${STAR_SVG}</div>
  <div class="btn-star star-6">${STAR_SVG}</div>
`;

export default function ClientEffects() {
  const pathname = usePathname();
  const { lang } = usePortfolio();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    // ── 1. Button Stars Injection ──
    const injectStars = () => {
      document.querySelectorAll(".btn-primary").forEach((btn) => {
        if (!btn.querySelector(".btn-star")) {
          btn.insertAdjacentHTML("beforeend", STARS_HTML);
        }
      });
    };
    injectStars();

    // ── 2. ScrollTrigger.batch() Reveal inside gsap.context (Strict Mode Safe & Zero Stuck Opacity) ──
    const selectors = [
      { sel: "section > .container > *:not(.gallery-nav-wrapper)", cls: "sr4d" },
      { sel: ".glass-card", cls: "sr4d" },
      { sel: ".about-stat-card", cls: "sr4d" },
      { sel: ".org-card-premium", cls: "sr4d-left" },
      { sel: ".timeline-item", cls: "sr4d-left" },
    ];

    if (!prefersReduced) {
      selectors.forEach(({ sel, cls }) => {
        document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
          // Never hide above-the-fold hero children
          if (el.closest("#hero")) return;
          if (
            el.classList.contains("reveal") ||
            el.classList.contains("sr4d") ||
            el.classList.contains("sr4d-left") ||
            el.classList.contains("sr4d-right") ||
            el.classList.contains("sr4d-zoom")
          ) {
            return;
          }
          el.classList.add(cls);
        });
      });
    }

    const ctx = gsap.context(() => {
      const allTargets = Array.from(
        document.querySelectorAll<HTMLElement>(
          ".reveal, .sr4d, .sr4d-left, .sr4d-right, .sr4d-zoom"
        )
      );

      if (prefersReduced) {
        allTargets.forEach((el) => {
          el.classList.add("visible", "sr-visible");
          gsap.set(el, { clearProps: "opacity,transform,willChange" });
        });
        return;
      }

      const foldCutoff = window.innerHeight * 0.94;
      const belowFold: HTMLElement[] = [];

      // Single read pass first (prevents read/write layout thrashing!)
      const rects = allTargets.map((el) => ({ el, rect: el.getBoundingClientRect() }));

      for (const { el, rect } of rects) {
        if (el.classList.contains("visible") || el.classList.contains("sr-visible")) continue;
        if (el.closest("#hero") || (rect.top < foldCutoff && rect.bottom > 0)) {
          // Above-the-fold elements become visible immediately on frame 0 (protects LCP!)
          el.classList.add("visible", "sr-visible");
        } else {
          belowFold.push(el);
        }
      }

      if (belowFold.length > 0) {
        ScrollTrigger.batch(belowFold, {
          once: true,
          start: "top 92%",
          onEnter: (batch) => {
            batch.forEach((node) =>
              (node as HTMLElement).classList.add("visible", "sr-visible")
            );
            gsap.fromTo(
              batch,
              { opacity: 0, y: 18 },
              {
                opacity: 1,
                y: 0,
                duration: 0.5,
                stagger: 0.05,
                ease: "power3.out",
                overwrite: "auto",
                clearProps: "transform,willChange,opacity",
              }
            );
          },
        });
      }
    }, document.body);

    const safetyTimer = window.setTimeout(() => {
      injectStars();
      ScrollTrigger.refresh();
    }, 260);

    // ── 3. Event-Delegated 4D Card Tilt (Pointer-Only, Cached Rect, Zero Layout Thrashing) ──
    let activeCard: HTMLElement | null = null;
    let activeRect: DOMRect | null = null;
    let tiltRaf = 0;
    let clearTimer = 0;

    const TILT_SELECTOR =
      ".tilt-card, .glass-card, .project-card, .about-stat-card, .org-card-premium";

    const resetCard = (card: HTMLElement) => {
      card.style.transition = "transform 0.45s cubic-bezier(0.23, 1, 0.32, 1)";
      card.style.transform = "";
      card.style.zIndex = "";
      const glareInner = card.querySelector<HTMLElement>(".glare-inner");
      if (glareInner) glareInner.style.opacity = "0";
      window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(() => {
        card.style.willChange = "";
        card.style.transition = "";
      }, 460);
    };

    const invalidateActiveRect = () => {
      activeRect = null;
    };

    const onPointerMove = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(TILT_SELECTOR) || null;

      if (activeCard && activeCard !== target) {
        resetCard(activeCard);
        activeCard = null;
        activeRect = null;
      }
      if (!target) return;

      if (activeCard !== target) {
        window.clearTimeout(clearTimer);
        activeCard = target;
        activeRect = target.getBoundingClientRect();
        if (!target.querySelector(".glare-wrapper")) {
          const gw = document.createElement("div");
          gw.className = "glare-wrapper";
          const gi = document.createElement("div");
          gi.className = "glare-inner";
          gw.appendChild(gi);
          target.appendChild(gw);
          if (window.getComputedStyle(target).position === "static") {
            target.style.position = "relative";
          }
        }
        target.style.transition = "transform 0.1s ease-out";
        target.style.willChange = "transform";
      }

      const cxClient = e.clientX;
      const cyClient = e.clientY;
      const cardRef = target;

      if (!tiltRaf) {
        tiltRaf = requestAnimationFrame(() => {
          tiltRaf = 0;
          if (activeCard !== cardRef) return;
          const rect = activeRect || (activeRect = cardRef.getBoundingClientRect());
          if (!rect.width || !rect.height) return;
          const x = cxClient - rect.left;
          const y = cyClient - rect.top;
          const cx = rect.width / 2;
          const cy = rect.height / 2;
          const rx = ((y - cy) / cy) * -4;
          const ry = ((x - cx) / cx) * 4;
          cardRef.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.018, 1.018, 1.018)`;
          cardRef.style.zIndex = "50";
          const glareInner = cardRef.querySelector<HTMLElement>(".glare-inner");
          if (glareInner) {
            glareInner.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
            glareInner.style.opacity = "0.55";
          }
        });
      }
    };

    const onWindowBlur = () => {
      if (activeCard) {
        resetCard(activeCard);
        activeCard = null;
        activeRect = null;
      }
    };

    if (!prefersReduced && supportsHover) {
      document.addEventListener("mousemove", onPointerMove, { passive: true });
      window.addEventListener("scroll", invalidateActiveRect, { passive: true });
      window.addEventListener("resize", invalidateActiveRect, { passive: true });
      window.addEventListener("blur", onWindowBlur);
    }

    return () => {
      window.clearTimeout(safetyTimer);
      window.clearTimeout(clearTimer);
      ctx.revert();
      if (tiltRaf) cancelAnimationFrame(tiltRaf);
      if (activeCard) resetCard(activeCard);
      document.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("scroll", invalidateActiveRect);
      window.removeEventListener("resize", invalidateActiveRect);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, [pathname, lang]);

  return null;
}
