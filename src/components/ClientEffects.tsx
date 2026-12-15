"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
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

const REVEAL_SELECTOR = ".reveal, .sr4d, .sr4d-left, .sr4d-right, .sr4d-zoom";
const NESTED_ITEM_SELECTOR =
  ".reveal, .sr4d, .sr4d-left, .sr4d-right, .sr4d-zoom, .glass-card, .project-card, .about-stat-card, .about-hero-stat, .hl-card-new, .comp-card, .org-card-premium, .edu-card-3d, .resume-edu-card, .timeline-item";

export default function ClientEffects() {
  const pathname = usePathname();
  const { lang } = usePortfolio();

  useEffect(() => {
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

    // ── 2. Leaf-Only Dual-Observer Page-Open & Repeatable Scroll Entrance Engine ──
    // Never tags tall multi-card grid containers (prevents 390px mobile threshold opacity:0 traps!)
    const autoTagRules: Array<{ sel: string; cls: string }> = [
      { sel: ".glass-card:not(#hero .glass-card)", cls: "sr4d" },
      { sel: ".project-card", cls: "sr4d" },
      { sel: ".about-stat-card", cls: "sr4d" },
      { sel: ".about-hero-stat", cls: "sr4d" },
      { sel: ".hl-card-new", cls: "sr4d" },
      { sel: ".comp-card", cls: "sr4d" },
      { sel: ".cv-deco-zone", cls: "sr4d-right" },
      { sel: ".org-card-premium", cls: "sr4d-left" },
      { sel: ".edu-card-3d", cls: "sr4d-left" },
      { sel: ".resume-edu-card", cls: "sr4d-left" },
      { sel: ".timeline-item", cls: "sr4d-left" },
    ];

    const tagElements = () => {
      if (prefersReduced) return;
      for (const { sel, cls } of autoTagRules) {
        document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
          if (el.closest("#hero")) return;
          if (!el.matches(REVEAL_SELECTOR)) {
            el.classList.add(cls);
          }
        });
      }

      // Only tag standalone leaf blocks directly under section > .container (skip tall grids / parent wrappers)
      const maxAutoHeight = window.innerHeight * 0.85;
      document
        .querySelectorAll<HTMLElement>("section:not(#hero) > .container > *:not(.gallery-nav-wrapper)")
        .forEach((el) => {
          if (el.matches(REVEAL_SELECTOR)) return;
          if (el.querySelector(NESTED_ITEM_SELECTOR)) return;
          if (el.offsetHeight > maxAutoHeight) return;
          el.classList.add("sr4d");
        });

      // Assign sibling stagger delays (1..6) inside grid/flex/section parents
      const seenParents = new Set<Element>();
      document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach((el) => {
        const parent = el.parentElement;
        if (!parent || seenParents.has(parent)) return;
        seenParents.add(parent);
        let idx = 0;
        Array.from(parent.children).forEach((child) => {
          if (child instanceof HTMLElement && child.matches(REVEAL_SELECTOR)) {
            if (!child.hasAttribute("data-delay")) {
              child.setAttribute("data-delay", String((idx % 6) + 1));
            }
            idx += 1;
          }
        });
      });
    };

    const observedSet = new WeakSet<Element>();
    const hasEnteredOnce = new WeakSet<Element>();
    const resetRafMap = new Map<HTMLElement, number>();
    let mountRaf1 = 0;
    let mountRaf2 = 0;
    let scrollSweepTimer = 0;

    const revealNow = (el: HTMLElement) => {
      const pending = resetRafMap.get(el);
      if (pending !== undefined) {
        cancelAnimationFrame(pending);
        resetRafMap.delete(el);
      }
      el.classList.remove("sr-resetting");
      el.classList.add("visible", "sr-visible");
      hasEnteredOnce.add(el);
    };

    // Observer A: threshold 0.01 ensures even tall cards on 390px screens ALWAYS trigger cleanly!
    const enterObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            revealNow(entry.target as HTMLElement);
          }
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px -2% 0px" }
    );

    // Observer B: Hysteresis reset — ONLY resets when element is >= 70px completely off-screen
    const exitResetObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting && hasEnteredOnce.has(entry.target)) {
            const el = entry.target as HTMLElement;
            const prev = resetRafMap.get(el);
            if (prev !== undefined) cancelAnimationFrame(prev);
            el.classList.add("sr-resetting");
            el.classList.remove("visible", "sr-visible");
            const id = requestAnimationFrame(() => {
              el.classList.remove("sr-resetting");
              resetRafMap.delete(el);
            });
            resetRafMap.set(el, id);
          }
        }
      },
      { threshold: 0, rootMargin: "70px 0px 70px 0px" }
    );

    // Failsafe post-scroll settle sweep: guarantees ZERO elements (including #hero) ever stay stuck at opacity:0 after rapid scroll
    const runViewportSafetySweep = () => {
      const vh = window.innerHeight;
      const heroEl = document.getElementById("hero");
      if (heroEl && !heroEl.classList.contains("start-hero")) {
        const hRect = heroEl.getBoundingClientRect();
        if (hRect.top < vh && hRect.bottom > 0) {
          heroEl.classList.add("start-hero");
        }
      }
      const targets = document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR);
      const toShow: HTMLElement[] = [];
      targets.forEach((el) => {
        if (el.classList.contains("visible") && el.classList.contains("sr-visible")) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < vh && rect.bottom > 0 && rect.height > 0) {
          toShow.push(el);
        }
      });
      toShow.forEach(revealNow);
    };

    const onScrollScheduleSweep = () => {
      window.clearTimeout(scrollSweepTimer);
      scrollSweepTimer = window.setTimeout(runViewportSafetySweep, 160);
    };

    const registerAndPlayFresh = (resetInViewport: boolean) => {
      tagElements();
      const targets = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));

      if (prefersReduced) {
        targets.forEach((el) => el.classList.add("visible", "sr-visible"));
        return;
      }

      const vh = window.innerHeight;
      const inViewNow: HTMLElement[] = [];

      // Single read pass (zero read/write layout thrashing)
      const measured = targets.map((el) => ({ el, rect: el.getBoundingClientRect() }));

      for (const { el, rect } of measured) {
        const isOnScreen = rect.top < vh * 0.98 && rect.bottom > 0 && rect.height > 0;
        if (isOnScreen && (resetInViewport || !el.classList.contains("visible"))) {
          inViewNow.push(el);
        }
        if (!observedSet.has(el)) {
          observedSet.add(el);
          enterObserver.observe(el);
          exitResetObserver.observe(el);
        }
      }

      if (inViewNow.length > 0) {
        inViewNow.forEach((el) => {
          el.classList.add("sr-resetting");
          el.classList.remove("visible", "sr-visible");
        });

        cancelAnimationFrame(mountRaf1);
        cancelAnimationFrame(mountRaf2);
        mountRaf1 = requestAnimationFrame(() => {
          inViewNow.forEach((el) => el.classList.remove("sr-resetting"));
          mountRaf2 = requestAnimationFrame(() => {
            inViewNow.forEach(revealNow);
          });
        });
      }
    };

    registerAndPlayFresh(true);
    window.addEventListener("scroll", onScrollScheduleSweep, { passive: true });

    const onDomUpdated = (e: Event) => {
      const resetAll = Boolean((e as CustomEvent<{ resetVisible?: boolean }>).detail?.resetVisible);
      injectStars();
      registerAndPlayFresh(resetAll);
    };
    window.addEventListener("portfolio:dom-updated", onDomUpdated);

    const safetyTimer = window.setTimeout(() => {
      injectStars();
      registerAndPlayFresh(false);
      runViewportSafetySweep();
    }, 280);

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
      window.clearTimeout(scrollSweepTimer);
      cancelAnimationFrame(mountRaf1);
      cancelAnimationFrame(mountRaf2);
      resetRafMap.forEach((id) => cancelAnimationFrame(id));
      resetRafMap.clear();
      enterObserver.disconnect();
      exitResetObserver.disconnect();
      window.removeEventListener("scroll", onScrollScheduleSweep);
      window.removeEventListener("portfolio:dom-updated", onDomUpdated);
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
