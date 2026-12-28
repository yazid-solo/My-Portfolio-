"use client";

import { useEffect, useRef } from "react";
import { useLenisInstance } from "@/components/SmoothScrollProvider";

interface UseModalA11yOptions {
  isOpen: boolean;
  onClose: () => void;
  containerRef: React.RefObject<HTMLElement | null>;
  initialFocusSelector?: string;
  extraFocusables?: Array<React.RefObject<HTMLElement | null>>;
  restoreFocusRef?: React.RefObject<HTMLElement | null>;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

let activeScrollLocks = 0;

export function hasActiveScrollLock(): boolean {
  return activeScrollLocks > 0;
}

/**
 * Unified modal/drawer accessibility lifecycle:
 * - Ref-counted body scroll lock & Lenis pause while open (never leaks overflow:hidden)
 * - Closes on Escape
 * - Traps Tab / Shift+Tab focus inside container (+ optional extra trigger)
 * - Restores focus on close & cleans up 100% on unmount
 */
export function useModalA11y({
  isOpen,
  onClose,
  containerRef,
  initialFocusSelector,
  extraFocusables,
  restoreFocusRef,
}: UseModalA11yOptions) {
  const lenisRef = useLenisInstance();
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    prevFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    activeScrollLocks += 1;
    if (activeScrollLocks === 1) {
      document.body.style.overflow = "hidden";
      // Lets mobile chrome (bottom navigation) tuck away while any sheet, modal, or preview is open
      document.documentElement.setAttribute("data-scroll-locked", "true");
      lenisRef?.current?.stop();
    }

    const container = containerRef.current;
    if (container) {
      const initialTarget = initialFocusSelector
        ? container.querySelector<HTMLElement>(initialFocusSelector)
        : container.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      initialTarget?.focus();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (e.key === "Tab" && containerRef.current) {
        const extras = (extraFocusables || [])
          .map((r) => r.current)
          .filter((el): el is HTMLElement => Boolean(el));
        const inner = Array.from(
          containerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        );
        const focusables = [...extras, ...inner];
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (focusables.length === 1) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      activeScrollLocks = Math.max(0, activeScrollLocks - 1);
      if (activeScrollLocks === 0) {
        document.body.style.removeProperty("overflow");
        document.documentElement.style.removeProperty("overflow");
        document.documentElement.removeAttribute("data-scroll-locked");
        lenisRef?.current?.start();
      }
      const target = restoreFocusRef?.current || prevFocusRef.current;
      target?.focus({ preventScroll: true });
    };
    // extraFocusables & refs are stable container references; only re-run on open/close toggle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, lenisRef]);
}
