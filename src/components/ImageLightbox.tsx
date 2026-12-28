"use client";

import { useEffect, useRef, useState } from "react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useModalA11y } from "@/hooks/useModalA11y";
import { useSheetDrag } from "@/hooks/useSheetDrag";

export default function ImageLightbox() {
  const { lang, lightboxSrc, closeImageModal } = usePortfolio();
  const modalRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [fallbackRaw, setFallbackRaw] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const optimizedSrc =
    lightboxSrc && !fallbackRaw && lightboxSrc.startsWith("/assets/")
      ? `/_next/image?url=${encodeURIComponent(lightboxSrc)}&w=1920&q=75`
      : lightboxSrc || "";

  useEffect(() => {
    setFallbackRaw(false);
    setImgLoaded(false);
  }, [lightboxSrc]);

  useEffect(() => {
    if (!optimizedSrc) return;
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setImgLoaded(true);
    }
  }, [optimizedSrc]);

  useModalA11y({
    isOpen: Boolean(lightboxSrc),
    onClose: closeImageModal,
    containerRef: modalRef,
    initialFocusSelector: ".lightbox-close-btn",
  });

  useSheetDrag({
    enabled: Boolean(lightboxSrc),
    sheetRef: frameRef,
    backdropRef: modalRef,
    gestureRef: modalRef,
    onDismiss: closeImageModal,
    axis: "free",
  });

  return (
    <div
      ref={modalRef}
      id="global-image-modal"
      className={`lightbox-modal ${lightboxSrc ? "open" : ""}`}
      data-lenis-prevent
      role={lightboxSrc ? "dialog" : undefined}
      aria-modal={lightboxSrc ? true : undefined}
      aria-hidden={!lightboxSrc}
      aria-label={lang === "en" ? "Image preview" : "Pratinjau gambar"}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeImageModal();
      }}
    >
      {lightboxSrc && (
        <>
          <button
            type="button"
            className="lightbox-close-btn"
            onClick={closeImageModal}
            aria-label={lang === "en" ? "Close preview" : "Tutup pratinjau"}
          >
            &times;
          </button>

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
                className={`lightbox-img ${imgLoaded ? "is-loaded" : ""}`}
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
            <span className="lightbox-swipe-hint" aria-hidden="true">
              {lang === "en" ? "Swipe up or down to close" : "Geser atas atau bawah untuk tutup"}
            </span>
          </div>
        </>
      )}
    </div>
  );
}
