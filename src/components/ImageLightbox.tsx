"use client";

import { useEffect, useRef, useState } from "react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useModalA11y } from "@/hooks/useModalA11y";

export default function ImageLightbox() {
  const { lang, lightboxSrc, closeImageModal } = usePortfolio();
  const modalRef = useRef<HTMLDivElement>(null);
  const [fallbackRaw, setFallbackRaw] = useState(false);

  useEffect(() => {
    setFallbackRaw(false);
  }, [lightboxSrc]);

  useModalA11y({
    isOpen: Boolean(lightboxSrc),
    onClose: closeImageModal,
    containerRef: modalRef,
    initialFocusSelector: "button",
  });

  const optimizedSrc =
    lightboxSrc && !fallbackRaw && lightboxSrc.startsWith("/assets/")
      ? `/_next/image?url=${encodeURIComponent(lightboxSrc)}&w=1920&q=75`
      : lightboxSrc || "";

  return (
    <div
      ref={modalRef}
      id="global-image-modal"
      data-lenis-prevent
      role={lightboxSrc ? "dialog" : undefined}
      aria-modal={lightboxSrc ? true : undefined}
      aria-hidden={!lightboxSrc}
      aria-label={lang === "en" ? "Image preview" : "Pratinjau gambar"}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeImageModal();
      }}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(3,7,18,0.92)",
        zIndex: 99999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: lightboxSrc ? 1 : 0,
        pointerEvents: lightboxSrc ? "all" : "none",
        transition: "opacity 0.3s ease",
      }}
    >
      {lightboxSrc && (
        <div
          style={{
            position: "relative",
            maxWidth: "95vw",
            maxHeight: "95vh",
            padding: "15px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            id="global-image-modal-img"
            src={optimizedSrc}
            alt="Preview"
            decoding="async"
            onError={() => {
              if (!fallbackRaw) setFallbackRaw(true);
            }}
            style={{
              maxWidth: "100%",
              maxHeight: "90vh",
              borderRadius: "8px",
              boxShadow: "0 10px 50px rgba(0,0,0,0.5)",
              objectFit: "contain",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          />
          <button
            type="button"
            onClick={closeImageModal}
            aria-label={lang === "en" ? "Close preview" : "Tutup preview"}
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              width: "44px",
              height: "44px",
              borderRadius: "50%",
              background: "var(--surface)",
              color: "var(--text)",
              border: "1px solid var(--border)",
              cursor: "pointer",
              fontSize: "1.5rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
              transition: "transform 0.2s, border-color 0.2s",
            }}
          >
            &times;
          </button>
        </div>
      )}
    </div>
  );
}

