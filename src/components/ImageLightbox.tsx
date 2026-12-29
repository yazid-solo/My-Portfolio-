"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLightbox, usePortfolio } from "@/context/PortfolioContext";
import { useModalA11y } from "@/hooks/useModalA11y";
import { useSheetDrag } from "@/hooks/useSheetDrag";
import { ZoomInIcon, ZoomOutIcon } from "@/components/Icons";

const ZOOM_SCALE = 2;
const DOUBLE_TAP_MS = 300;
const DOUBLE_TAP_DIST = 34;

export default function ImageLightbox() {
  const { lang } = usePortfolio();
  const { lightboxSrc, closeImageModal } = useLightbox();
  const modalRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [fallbackRaw, setFallbackRaw] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  // Direct-DOM pan coordinates while zoomed (0 React re-renders during drag)
  const panRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, startX: 0, startY: 0, baseX: 0, baseY: 0 });
  const lastTapRef = useRef({ time: 0, x: 0, y: 0 });
  const panRafRef = useRef(0);

  const optimizedSrc =
    lightboxSrc && !fallbackRaw && lightboxSrc.startsWith("/assets/")
      ? `/_next/image?url=${encodeURIComponent(lightboxSrc)}&w=1920&q=75`
      : lightboxSrc || "";

  const clampPan = useCallback((x: number, y: number) => {
    const img = imgRef.current;
    if (!img) return { x: 0, y: 0 };
    const maxX = Math.max(0, (img.offsetWidth * (ZOOM_SCALE - 1)) / 2 + 24);
    const maxY = Math.max(0, (img.offsetHeight * (ZOOM_SCALE - 1)) / 2 + 24);
    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    };
  }, []);

  const applyTransform = useCallback((scale: number, x: number, y: number, instant = false) => {
    const img = imgRef.current;
    if (!img) return;
    img.style.transition = instant
      ? "opacity 0.28s ease"
      : "opacity 0.28s ease, transform 0.28s cubic-bezier(0.16, 1, 0.3, 1)";
    img.style.transform =
      scale > 1
        ? `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale3d(${scale}, ${scale}, 1)`
        : "";
  }, []);

  const resetZoom = useCallback(() => {
    cancelAnimationFrame(panRafRef.current);
    panRafRef.current = 0;
    panRef.current = { x: 0, y: 0 };
    dragRef.current.active = false;
    setZoomed(false);
    applyTransform(1, 0, 0, false);
  }, [applyTransform]);

  const toggleZoomAt = useCallback(
    (clientX?: number, clientY?: number) => {
      if (!imgLoaded) return;
      if (zoomed) {
        resetZoom();
        return;
      }
      const img = imgRef.current;
      let targetX = 0;
      let targetY = 0;
      if (img && typeof clientX === "number" && typeof clientY === "number") {
        const rect = img.getBoundingClientRect();
        const offsetX = clientX - (rect.left + rect.width / 2);
        const offsetY = clientY - (rect.top + rect.height / 2);
        const clamped = clampPan(-offsetX * (ZOOM_SCALE - 1), -offsetY * (ZOOM_SCALE - 1));
        targetX = clamped.x;
        targetY = clamped.y;
      }
      panRef.current = { x: targetX, y: targetY };
      setZoomed(true);
      applyTransform(ZOOM_SCALE, targetX, targetY, false);
    },
    [imgLoaded, zoomed, resetZoom, clampPan, applyTransform]
  );

  useEffect(() => {
    setFallbackRaw(false);
    setImgLoaded(false);
    panRef.current = { x: 0, y: 0 };
    dragRef.current.active = false;
    setZoomed(false);
    if (imgRef.current) {
      imgRef.current.style.transform = "";
      imgRef.current.style.transition = "";
    }
  }, [lightboxSrc]);

  useEffect(() => {
    if (!optimizedSrc) return;
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setImgLoaded(true);
    }
  }, [optimizedSrc]);

  // Keyboard zoom shortcuts (+ / - / 0) while lightbox is open
  useEffect(() => {
    if (!lightboxSrc) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        if (!zoomed) toggleZoomAt();
      } else if (e.key === "-" || e.key === "0") {
        if (zoomed) {
          e.preventDefault();
          resetZoom();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lightboxSrc, zoomed, toggleZoomAt, resetZoom]);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(panRafRef.current);
    };
  }, []);

  useModalA11y({
    isOpen: Boolean(lightboxSrc),
    onClose: closeImageModal,
    containerRef: modalRef,
    initialFocusSelector: ".lightbox-close-btn",
  });

  // Swipe-to-dismiss active cleanly at 1x; paused automatically at 2x so dragging pans the image
  useSheetDrag({
    enabled: Boolean(lightboxSrc) && !zoomed,
    sheetRef: frameRef,
    backdropRef: modalRef,
    gestureRef: modalRef,
    onDismiss: closeImageModal,
    axis: "free",
  });

  const schedulePanPaint = () => {
    if (panRafRef.current) return;
    panRafRef.current = requestAnimationFrame(() => {
      panRafRef.current = 0;
      applyTransform(ZOOM_SCALE, panRef.current.x, panRef.current.y, true);
    });
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLImageElement>) => {
    if (e.touches.length !== 1 || !imgLoaded) return;
    const touch = e.touches[0];
    const now = e.timeStamp;
    const prev = lastTapRef.current;
    const dist = Math.hypot(touch.clientX - prev.x, touch.clientY - prev.y);

    if (now - prev.time < DOUBLE_TAP_MS && dist < DOUBLE_TAP_DIST) {
      lastTapRef.current = { time: 0, x: 0, y: 0 };
      toggleZoomAt(touch.clientX, touch.clientY);
      return;
    }
    lastTapRef.current = { time: now, x: touch.clientX, y: touch.clientY };

    if (zoomed) {
      dragRef.current = {
        active: true,
        startX: touch.clientX,
        startY: touch.clientY,
        baseX: panRef.current.x,
        baseY: panRef.current.y,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLImageElement>) => {
    if (!zoomed || !dragRef.current.active || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const next = clampPan(
      dragRef.current.baseX + (touch.clientX - dragRef.current.startX),
      dragRef.current.baseY + (touch.clientY - dragRef.current.startY)
    );
    panRef.current = next;
    schedulePanPaint();
  };

  const handleTouchEnd = () => {
    dragRef.current.active = false;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLImageElement>) => {
    if (e.pointerType !== "mouse" || !zoomed || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      baseX: panRef.current.x,
      baseY: panRef.current.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLImageElement>) => {
    if (e.pointerType !== "mouse" || !zoomed || !dragRef.current.active) return;
    const next = clampPan(
      dragRef.current.baseX + (e.clientX - dragRef.current.startX),
      dragRef.current.baseY + (e.clientY - dragRef.current.startY)
    );
    panRef.current = next;
    schedulePanPaint();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLImageElement>) => {
    if (e.pointerType !== "mouse") return;
    dragRef.current.active = false;
  };

  return (
    <div
      ref={modalRef}
      id="global-image-modal"
      className={`lightbox-modal ${lightboxSrc ? "open" : ""} ${zoomed ? "is-zoomed" : ""}`}
      data-lenis-prevent
      data-zoomed={zoomed ? "true" : "false"}
      role={lightboxSrc ? "dialog" : undefined}
      aria-modal={lightboxSrc ? true : undefined}
      aria-hidden={!lightboxSrc}
      aria-label={lang === "en" ? "Image preview" : "Pratinjau gambar"}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          if (zoomed) resetZoom();
          else closeImageModal();
        }
      }}
    >
      {lightboxSrc && (
        <>
          <div className="lightbox-toolbar">
            <button
              type="button"
              className={`lightbox-tool-btn ${zoomed ? "active" : ""}`}
              onClick={() => toggleZoomAt()}
              disabled={!imgLoaded}
              aria-pressed={zoomed}
              aria-label={
                zoomed
                  ? lang === "en"
                    ? "Reset zoom"
                    : "Kembalikan ukuran normal"
                  : lang === "en"
                    ? "Zoom in 2x"
                    : "Perbesar 2x"
              }
              title={zoomed ? "1x" : "2x"}
            >
              {zoomed ? <ZoomOutIcon size={17} /> : <ZoomInIcon size={17} />}
            </button>
            <button
              type="button"
              className="lightbox-close-btn"
              onClick={closeImageModal}
              aria-label={lang === "en" ? "Close preview" : "Tutup pratinjau"}
            >
              &times;
            </button>
          </div>

          <div ref={frameRef} className="lightbox-frame">
            <div className={`lightbox-stage ${imgLoaded ? "is-loaded" : ""}`}>
              {!imgLoaded && (
                <div className="lightbox-skel skel-surface" aria-hidden="true">
                  <span className="lightbox-skel-label">
                    {lang === "en" ? "Loading preview..." : "Memuat pratinjau..."}
                  </span>
                </div>
              )}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={imgRef}
                id="global-image-modal-img"
                src={optimizedSrc}
                alt={lang === "en" ? "Certificate and media preview" : "Pratinjau sertifikat dan media"}
                decoding="async"
                draggable={false}
                className={`lightbox-img ${imgLoaded ? "is-loaded" : ""} ${zoomed ? "is-zoomed" : ""}`}
                onDoubleClick={(e) => toggleZoomAt(e.clientX, e.clientY)}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onTouchCancel={handleTouchEnd}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onLoad={() => setImgLoaded(true)}
                onError={() => {
                  if (!fallbackRaw) {
                    setFallbackRaw(true);
                  } else {
                    setImgLoaded(true);
                  }
                }}
              />
            </div>
          </div>

          <span className="lightbox-swipe-hint" aria-hidden="true">
            {zoomed
              ? lang === "en"
                ? "Drag to pan · Double-tap to reset"
                : "Seret untuk geser · Ketuk 2x untuk normal"
              : lang === "en"
                ? "Double-tap to zoom · Swipe to close"
                : "Ketuk 2x untuk zoom · Geser untuk tutup"}
          </span>
        </>
      )}
    </div>
  );
}
