"use client";

import { useEffect, useRef } from "react";

export interface SheetDragOptions {
  enabled: boolean;
  /** Element that is translated while dragging. */
  sheetRef: React.RefObject<HTMLElement | null>;
  /** Element whose opacity fades with the drag (scrim or overlay root). */
  backdropRef?: React.RefObject<HTMLElement | null>;
  /** Element that receives touches. Defaults to `sheetRef`. */
  gestureRef?: React.RefObject<HTMLElement | null>;
  onDismiss: () => void;
  /** `sheet`: pull down only. `free`: swipe up or down (image previews, toasts). */
  axis?: "sheet" | "free";
  /** Minimum drag distance in px required to dismiss without a fast flick. Defaults to 96. */
  dismissDistance?: number;
  /** Gesture is ignored unless this query matches at touch start. */
  activeQuery?: string;
}

const SPRING = "cubic-bezier(0.22, 1, 0.36, 1)";
const DISMISS_VELOCITY = 0.55;
const AXIS_LOCK_PX = 6;

function findScroller(from: Element | null, boundary: HTMLElement): HTMLElement | null {
  if (!from || !boundary.contains(from)) return null;
  let el: Element | null = from;
  while (el) {
    if (el instanceof HTMLElement) {
      const overflowY = getComputedStyle(el).overflowY;
      if ((overflowY === "auto" || overflowY === "scroll") && el.scrollHeight > el.clientHeight + 1) {
        return el;
      }
    }
    if (el === boundary) break;
    el = el.parentElement;
  }
  return null;
}

/**
 * Touch-only Swipe to Dismiss for bottom sheets, modals, and image previews.
 *
 * - Only transform and opacity are written (compositor friendly), coalesced to one write per frame.
 * - Never fights scrolling: a drag starts only from the handle, or when the inner scroller is at its edge.
 * - Release either flies the sheet out (then calls `onDismiss`) or springs it back with the Web Animations API.
 * - Original inline `transition` and `opacity` are restored, so React-managed styles survive.
 * - Mouse and keyboard users are never affected (touch events only).
 */
export function useSheetDrag({
  enabled,
  sheetRef,
  backdropRef,
  gestureRef,
  onDismiss,
  axis = "sheet",
  dismissDistance = 96,
  activeQuery = "(max-width: 768px)",
}: SheetDragOptions) {
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    if (!enabled) return;
    const sheet = sheetRef.current;
    const gestureTarget = gestureRef?.current ?? sheet;
    if (!sheet || !gestureTarget) return;
    const backdrop = backdropRef?.current ?? null;
    const mq = window.matchMedia(activeQuery);

    let startX = 0;
    let startY = 0;
    let anchorY = 0;
    let lastY = 0;
    let lastT = 0;
    let velocity = 0;
    let dy = 0;
    let height = 1;
    let tracking = false;
    let decided = false;
    let dragging = false;
    let fromHandle = false;
    let scroller: HTMLElement | null = null;
    let raf = 0;
    let safetyTimer = 0;
    let sheetAnim: Animation | null = null;
    let backdropAnim: Animation | null = null;
    let savedSheetTransition = "";
    let savedBackdropTransition = "";
    let savedBackdropOpacity = "";

    const fadeFor = (offset: number) => Math.max(0, 1 - Math.abs(offset) / (height * 0.9));

    const cancelAnims = () => {
      if (sheetAnim) {
        sheetAnim.onfinish = null;
        sheetAnim.cancel();
        sheetAnim = null;
      }
      if (backdropAnim) {
        backdropAnim.cancel();
        backdropAnim = null;
      }
    };

    const resetStyles = () => {
      window.clearTimeout(safetyTimer);
      cancelAnimationFrame(raf);
      raf = 0;
      sheet.style.transform = "";
      sheet.style.transition = savedSheetTransition;
      sheet.style.willChange = "";
      if (backdrop) {
        backdrop.style.opacity = savedBackdropOpacity;
        backdrop.style.transition = savedBackdropTransition;
      }
      cancelAnims();
    };

    const paint = () => {
      raf = 0;
      sheet.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0)`;
      if (backdrop) backdrop.style.opacity = fadeFor(dy).toFixed(3);
    };

    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1 || !mq.matches) {
        tracking = false;
        return;
      }
      if (sheetAnim) resetStyles();
      const touch = e.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
      anchorY = touch.clientY;
      lastY = touch.clientY;
      lastT = e.timeStamp;
      velocity = 0;
      dy = 0;
      tracking = true;
      decided = false;
      dragging = false;
      const target = e.target as Element | null;
      fromHandle = Boolean(target?.closest?.("[data-sheet-handle]"));
      scroller = fromHandle ? null : findScroller(target, sheet);
      const measured = sheet.getBoundingClientRect().height || 1;
      height = axis === "free" ? Math.max(measured, window.innerHeight * 0.45) : measured;
    };

    const onMove = (e: TouchEvent) => {
      if (!tracking || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const ddy = touch.clientY - startY;
      const ddx = touch.clientX - startX;

      if (!decided) {
        if (Math.abs(ddy) < AXIS_LOCK_PX && Math.abs(ddx) < AXIS_LOCK_PX) return;
        decided = true;
        const vertical = Math.abs(ddy) > Math.abs(ddx) * 1.15;
        const atTop = fromHandle || !scroller || scroller.scrollTop <= 0;
        const atBottom =
          fromHandle || !scroller || scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1;
        dragging = vertical && (axis === "free" ? (ddy > 0 ? atTop : atBottom) : ddy > 0 && atTop);
        if (!dragging) {
          tracking = false;
          return;
        }
        savedSheetTransition = sheet.style.transition;
        savedBackdropTransition = backdrop?.style.transition ?? "";
        savedBackdropOpacity = backdrop?.style.opacity ?? "";
        sheet.style.transition = "none";
        sheet.style.willChange = "transform";
        if (backdrop) backdrop.style.transition = "none";
        anchorY = touch.clientY;
      }

      if (!dragging) return;
      if (e.cancelable) e.preventDefault();

      const raw = touch.clientY - anchorY;
      dy = axis === "sheet" ? Math.max(0, raw) : raw;
      const dt = Math.max(1, e.timeStamp - lastT);
      velocity = velocity * 0.6 + ((touch.clientY - lastY) / dt) * 0.4;
      lastY = touch.clientY;
      lastT = e.timeStamp;
      if (!raf) raf = requestAnimationFrame(paint);
    };

    const settle = (allowDismiss: boolean) => {
      if (!dragging) {
        tracking = false;
        return;
      }
      tracking = false;
      dragging = false;
      cancelAnimationFrame(raf);
      raf = 0;

      const travelled = Math.abs(dy);
      const flung = Math.abs(velocity) > DISMISS_VELOCITY && travelled > Math.min(24, dismissDistance * 0.6) && (axis === "free" || velocity > 0);
      const shouldDismiss = allowDismiss && (travelled > Math.max(dismissDistance, height * 0.24) || flung);
      const dir = axis === "sheet" ? 1 : dy >= 0 ? 1 : -1;
      const from = `translate3d(0, ${dy.toFixed(1)}px, 0)`;
      const currentFade = fadeFor(dy);

      if (shouldDismiss) {
        const exit = `translate3d(0, ${(dir * (window.innerHeight + 60)).toFixed(0)}px, 0)`;
        sheetAnim = sheet.animate([{ transform: from }, { transform: exit }], {
          duration: 240,
          easing: "cubic-bezier(0.4, 0, 1, 1)",
          fill: "forwards",
        });
        backdropAnim = backdrop
          ? backdrop.animate([{ opacity: currentFade }, { opacity: 0 }], {
              duration: 240,
              easing: "ease-in",
              fill: "forwards",
            })
          : null;
        const anim = sheetAnim;
        anim.onfinish = () => {
          anim.onfinish = null;
          onDismissRef.current();
          // If the consumer kept the sheet open, never leave it stranded off-screen.
          safetyTimer = window.setTimeout(resetStyles, 700);
        };
        return;
      }

      sheetAnim = sheet.animate([{ transform: from }, { transform: "translate3d(0, 0, 0)" }], {
        duration: 360,
        easing: SPRING,
        fill: "forwards",
      });
      backdropAnim = backdrop
        ? backdrop.animate([{ opacity: currentFade }, { opacity: 1 }], {
            duration: 360,
            easing: SPRING,
            fill: "forwards",
          })
        : null;
      const anim = sheetAnim;
      anim.onfinish = () => {
        anim.onfinish = null;
        resetStyles();
      };
    };

    const onEnd = () => settle(true);
    const onCancel = () => settle(false);

    gestureTarget.addEventListener("touchstart", onStart, { passive: true });
    gestureTarget.addEventListener("touchmove", onMove, { passive: false });
    gestureTarget.addEventListener("touchend", onEnd, { passive: true });
    gestureTarget.addEventListener("touchcancel", onCancel, { passive: true });

    return () => {
      gestureTarget.removeEventListener("touchstart", onStart);
      gestureTarget.removeEventListener("touchmove", onMove);
      gestureTarget.removeEventListener("touchend", onEnd);
      gestureTarget.removeEventListener("touchcancel", onCancel);
      resetStyles();
    };
    // Refs are stable containers; re-arm only when the sheet opens/closes or the gesture mode changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, axis, dismissDistance, activeQuery]);
}
