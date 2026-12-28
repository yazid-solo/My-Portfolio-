/**
 * Shared desktop motion guards & frame-rate normalization helpers
 * reused across Magnetic Buttons, Architectural Spotlight Cards, and 3D/4D Tilt Cards.
 */

export interface MotionController {
  refresh: () => void;
  destroy: () => void;
}

export const NOOP_MOTION_CONTROLLER: MotionController = {
  refresh: () => {},
  destroy: () => {},
};

/**
 * Returns true when the user has enabled `prefers-reduced-motion: reduce`.
 */
export function isReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Returns true strictly when running on a fine-pointer desktop device
 * and the user has not requested reduced motion.
 */
export function canRunDesktopMotion(): boolean {
  if (typeof window === "undefined") return false;
  if (isReducedMotion()) return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

/**
 * Returns true when an element is connected, not inside aria-hidden,
 * and not waiting for an initial scroll-reveal transition.
 */
export function isElementRevealed(el: HTMLElement): boolean {
  if (!el.isConnected) return false;
  if (el.closest("[aria-hidden='true']")) return false;
  if (el.classList.contains("reveal") && !el.classList.contains("visible")) return false;
  if (
    (el.classList.contains("sr4d") ||
      el.classList.contains("sr4d-left") ||
      el.classList.contains("sr4d-right") ||
      el.classList.contains("sr4d-zoom")) &&
    !el.classList.contains("sr-visible")
  ) {
    return false;
  }
  return true;
}

/**
 * Computes a clamped 60fps-normalized delta scale so spring physics feel identical
 * across 60Hz, 120Hz, and 144Hz monitors without ever exploding on tab stalls.
 */
export function computeDtScale(now: number, lastTime: number): number {
  return Math.min(Math.max(now - lastTime, 4), 48) / 16.6667;
}
