/**
 * Unified Layout & Viewport Resize Bus
 *
 * Replaces duplicate `new ResizeObserver(document.body)` and `window.addEventListener("resize")`
 * instances across SmoothScrollProvider, ClientEffects, RouteRobotCompanion, parallaxScroll,
 * pinnedSections, and horizontalScroll with ONE shared observer + ONE debounced resize callback.
 *
 * - Lazily attaches when the first subscriber registers; detaches completely when the last leaves.
 * - Reads `contentRect` directly from ResizeObserver entries (zero forced sync offsetHeight reflow).
 * - Filters sub-4px noise and coalesces bursts into a single debounced flush.
 */

export type LayoutResizeKind = "body" | "viewport";
export type LayoutResizeListener = (kind: LayoutResizeKind) => void;

const listeners = new Set<LayoutResizeListener>();

let attached = false;
let bodyObserver: ResizeObserver | null = null;
let flushTimer = 0;
let pendingKind: LayoutResizeKind | null = null;
let lastBodyWidth = 0;
let lastBodyHeight = 0;

function flush(): void {
  flushTimer = 0;
  const kind = pendingKind || "viewport";
  pendingKind = null;
  if (listeners.size === 0) return;
  listeners.forEach((fn) => {
    fn(kind);
  });
}

function scheduleFlush(kind: LayoutResizeKind, delayMs: number): void {
  // Viewport resize always takes precedence over body-only growth
  if (kind === "viewport" || pendingKind === null) {
    pendingKind = kind;
  }
  if (flushTimer !== 0) {
    window.clearTimeout(flushTimer);
  }
  flushTimer = window.setTimeout(flush, delayMs);
}

function onWindowResize(): void {
  scheduleFlush("viewport", 60);
}

function attach(): void {
  if (attached || typeof window === "undefined") return;
  attached = true;
  lastBodyWidth = 0;
  lastBodyHeight = 0;

  window.addEventListener("resize", onWindowResize, { passive: true });

  if (typeof ResizeObserver !== "undefined" && document.body) {
    bodyObserver = new ResizeObserver((entries) => {
      const entry = entries[entries.length - 1];
      const nextW = entry?.contentRect.width || 0;
      const nextH = entry?.contentRect.height || 0;
      if (lastBodyWidth === 0 && lastBodyHeight === 0) {
        lastBodyWidth = nextW;
        lastBodyHeight = nextH;
        return;
      }
      if (Math.abs(nextH - lastBodyHeight) > 4 || Math.abs(nextW - lastBodyWidth) > 4) {
        lastBodyWidth = nextW;
        lastBodyHeight = nextH;
        scheduleFlush("body", 80);
      }
    });
    bodyObserver.observe(document.body);
  }
}

function detach(): void {
  if (!attached || typeof window === "undefined") return;
  attached = false;
  if (flushTimer !== 0) {
    window.clearTimeout(flushTimer);
    flushTimer = 0;
  }
  pendingKind = null;
  window.removeEventListener("resize", onWindowResize);
  bodyObserver?.disconnect();
  bodyObserver = null;
}

/**
 * Subscribe to debounced document.body and viewport resize events via a single shared observer.
 */
export function subscribeLayoutResize(listener: LayoutResizeListener): () => void {
  listeners.add(listener);
  attach();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      detach();
    }
  };
}
