"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { PROFILE, PROJECTS } from "@/data/profile";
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
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.remove("intro-loading");
    document.documentElement.classList.add("intro-finished");

    // ── 1. Sync Global Stat IDs if present in DOM ──
    const setIfExist = (id: string, val: string | number) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val);
    };
    setIfExist("stat-semester", PROFILE.semester || 5);
    setIfExist("stat-project", `${PROJECTS.length}+`);
    setIfExist("stat-cert", PROFILE.certificates.length);
    setIfExist("stat-org", PROFILE.organization.length);
    setIfExist("stat-training", PROFILE.training.length);
    setIfExist("stat-project-resume", PROJECTS.length);
    setIfExist("stat-cert-resume", PROFILE.certificates.length);
    setIfExist("stat-exp-resume", PROFILE.experience.length);

    // ── 2. Button Stars Injection ──
    const injectStars = () => {
      document.querySelectorAll(".btn-primary").forEach((btn) => {
        if (!btn.querySelector(".btn-star")) {
          btn.insertAdjacentHTML("beforeend", STARS_HTML);
        }
      });
    };
    injectStars();

    // ── 3. Scroll Reveal (.reveal & .sr4d*) ──
    const selectors = [
      { sel: "section > .container > *:not(.gallery-nav-wrapper)", cls: "sr4d" },
      { sel: ".glass-card", cls: "sr4d" },
      { sel: ".about-stat-card", cls: "sr4d" },
      { sel: ".org-card-premium", cls: "sr4d-left" },
      { sel: ".timeline-item", cls: "sr4d-left" },
    ];

    if (!prefersReduced) {
      selectors.forEach(({ sel, cls }) => {
        document.querySelectorAll<HTMLElement>(sel).forEach((el, idx) => {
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
          el.setAttribute("data-delay", String((idx % 5) + 1));
        });
      });
    }

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible", "sr-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    const observeTargets = () => {
      document
        .querySelectorAll<HTMLElement>(".reveal, .sr4d, .sr4d-left, .sr4d-right, .sr4d-zoom")
        .forEach((el) => {
          if (prefersReduced) {
            el.classList.add("visible", "sr-visible");
            return;
          }
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight && rect.bottom > 0) {
            el.classList.add("visible", "sr-visible");
          } else {
            revealObserver.observe(el);
          }
        });
    };

    observeTargets();
    const safetyTimer = setTimeout(() => {
      injectStars();
      observeTargets();
    }, 350);

    // ── 4. Event-Delegated 4D Card Tilt & Glare (Zero Duplicate Listeners!) ──
    const isTouch = window.matchMedia("(hover: none)").matches;
    let activeCard: HTMLElement | null = null;
    let tiltRaf = 0;

    const TILT_SELECTOR = ".tilt-card, .glass-card, .project-card, .about-stat-card, .org-card-premium";

    const resetCard = (card: HTMLElement) => {
      card.style.transition = "transform 0.5s ease-out";
      card.style.transform = "";
      card.style.zIndex = "";
      card.style.willChange = "auto";
      const glareInner = card.querySelector<HTMLElement>(".glare-inner");
      if (glareInner) glareInner.style.opacity = "0";
    };

    const onPointerMove = (e: MouseEvent) => {
      if (prefersReduced || isTouch) return;
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(TILT_SELECTOR) || null;

      if (activeCard && activeCard !== target) {
        resetCard(activeCard);
        activeCard = null;
      }
      if (!target) return;

      if (activeCard !== target) {
        activeCard = target;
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
          const rect = cardRef.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const x = cxClient - rect.left;
          const y = cyClient - rect.top;
          const cx = rect.width / 2;
          const cy = rect.height / 2;
          const rx = ((y - cy) / cy) * -4;
          const ry = ((x - cx) / cx) * 4;
          cardRef.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.02, 1.02, 1.02)`;
          cardRef.style.zIndex = "50";
          const glareInner = cardRef.querySelector<HTMLElement>(".glare-inner");
          if (glareInner) {
            glareInner.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
            glareInner.style.opacity = "0.6";
          }
        });
      }
    };

    const onWindowBlur = () => {
      if (activeCard) {
        resetCard(activeCard);
        activeCard = null;
      }
    };

    if (!prefersReduced && !isTouch) {
      document.addEventListener("mousemove", onPointerMove, { passive: true });
      window.addEventListener("blur", onWindowBlur);
    }

    return () => {
      clearTimeout(safetyTimer);
      revealObserver.disconnect();
      if (tiltRaf) cancelAnimationFrame(tiltRaf);
      if (activeCard) resetCard(activeCard);
      document.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, [pathname, lang]);

  return null;
}
