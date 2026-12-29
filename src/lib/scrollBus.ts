/**
 * Unified Zero-Lag Scroll Frame Bus (Single Source of Scroll Timing)
 *
 * - Desktop (Lenis active): SmoothScrollProvider calls `emitScrollFrame(...)` synchronously
 *   inside `lenis.on("scroll")` (which runs inside `lenis.raf(time)` before Frame N paints).
 *   Every subscriber (parallax, horizontal scroll, pinned sections, crossfade, splash curtain,
 *   navbar, back-to-top, reveal sweep) paints in the EXACT same vsync frame as Lenis (0-frame lag).
 * - Mobile / Touch / Reduced Motion (Native OS scroll): attaches ONE single passive scroll listener
 *   coalesced into ONE single `requestAnimationFrame`, reading `window.scrollY` ONCE per frame
 *   and broadcasting to all subscribers in a single tight pass.
 */

export interface ScrollFrame {
  scrollY: number;
  velocity: number;
  direction: -1 | 0 | 1;
}

export type ScrollFrameListener = (frame: ScrollFrame) => void;

const listeners = new Set<ScrollFrameListener>();

let externalDriverActive = false;
let nativeAttached = false;
let nativeRaf = 0;
let lastScrollY = 0;
let lastTime = 0;

function readScrollY(): number {
  return Math.max(0, window.scrollY || window.pageYOffset || 0);
}

function broadcast(frame: ScrollFrame): void {
  listeners.forEach((fn) => {
    fn(frame);
  });
}

function runNativeFrame(): void {
  nativeRaf = 0;
  if (listeners.size === 0) return;

  const now = performance.now();
  const y = readScrollY();
  const dy = y - lastScrollY;
  const dt = Math.max(8, now - lastTime);
  const velocity = lastTime > 0 ? (dy / dt) * 16.6667 : 0;
  const direction: -1 | 0 | 1 = dy > 0.1 ? 1 : dy < -0.1 ? -1 : 0;

  lastScrollY = y;
  lastTime = now;
  broadcast({ scrollY: y, velocity, direction });
}

function onNativeScroll(): void {
  if (externalDriverActive || nativeRaf !== 0 || listeners.size === 0) return;
  nativeRaf = requestAnimationFrame(runNativeFrame);
}

function syncNativeAttachment(): void {
  if (typeof window === "undefined") return;
  const shouldAttach = !externalDriverActive && listeners.size > 0;

  if (shouldAttach && !nativeAttached) {
    nativeAttached = true;
    lastScrollY = readScrollY();
    lastTime = performance.now();
    window.addEventListener("scroll", onNativeScroll, { passive: true });
  } else if (!shouldAttach && nativeAttached) {
    nativeAttached = false;
    window.removeEventListener("scroll", onNativeScroll);
    if (nativeRaf !== 0) {
      cancelAnimationFrame(nativeRaf);
      nativeRaf = 0;
    }
  }
}

/**
 * Enable/disable external synchronous driver (Lenis). When enabled, native scroll RAF
 * is detached so every subscriber ticks synchronously inside Lenis's RAF frame.
 */
export function setExternalScrollDriver(active: boolean): void {
  externalDriverActive = active;
  syncNativeAttachment();
}

/**
 * Emit a synchronized scroll frame directly from Lenis (or programmatic reset/resize).
 */
export function emitScrollFrame(scrollY: number, velocity = 0, direction = 0): void {
  const safeY = Math.max(0, scrollY);
  const dir: -1 | 0 | 1 = direction > 0 ? 1 : direction < 0 ? -1 : 0;
  lastScrollY = safeY;
  lastTime = typeof performance !== "undefined" ? performance.now() : 0;
  if (listeners.size === 0) return;
  broadcast({ scrollY: safeY, velocity, direction: dir });
}

/**
 * Subscribe to the single unified scroll frame bus. Returns an unsubscribe cleanup function.
 */
export function subscribeScrollFrame(listener: ScrollFrameListener): () => void {
  listeners.add(listener);
  syncNativeAttachment();
  return () => {
    listeners.delete(listener);
    syncNativeAttachment();
  };
}
