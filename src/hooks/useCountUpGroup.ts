"use client";

import { useEffect } from "react";

interface UseCountUpGroupOptions {
  containerRef: React.RefObject<HTMLElement | null>;
  itemRefs: React.MutableRefObject<Array<HTMLElement | null>>;
  targets: readonly number[];
  prefixes?: readonly string[];
  duration?: number;
  threshold?: number;
  rootMargin?: string;
}

/**
 * Shared zero-re-render viewport stat count-up (single source for Home Hero, About Teaser, About, & Resume).
 * - Writes directly to DOM `textContent` with value deduplication (0 React re-renders during rAF).
 * - Exponential ease-out, runs strictly once (`once: true`), respects `prefers-reduced-motion: reduce`.
 */
export function useCountUpGroup({
  containerRef,
  itemRefs,
  targets,
  prefixes,
  duration = 820,
  threshold = 0.08,
  rootMargin = "0px",
}: UseCountUpGroupOptions) {
  const signature = `${targets.join(",")}|${prefixes?.join(",") ?? ""}`;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || targets.length === 0) return;

    let rafId = 0;
    let hasCounted = false;
    const lastWritten = targets.map(() => -1);

    const writeValues = (vals: number[]) => {
      for (let i = 0; i < vals.length; i++) {
        const v = vals[i];
        if (lastWritten[i] === v) continue;
        lastWritten[i] = v;
        const node = itemRefs.current[i];
        if (node) {
          const prefix = prefixes?.[i] ?? "";
          node.textContent = `${prefix}${v}`;
        }
      }
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      writeValues([...targets]);
      return;
    }

    const run = () => {
      if (rafId) cancelAnimationFrame(rafId);
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min((now - start) / duration, 1);
        const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        writeValues(targets.map((val) => Math.round(val * ease)));
        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          writeValues([...targets]);
          rafId = 0;
        }
      };
      rafId = requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        if (latest?.isIntersecting && !hasCounted) {
          hasCounted = true;
          run();
          io.disconnect();
        }
      },
      { threshold, rootMargin }
    );

    io.observe(el);
    return () => {
      io.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
    // `targets` and `prefixes` values are captured cleanly via `signature`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, duration, threshold, rootMargin]);
}
