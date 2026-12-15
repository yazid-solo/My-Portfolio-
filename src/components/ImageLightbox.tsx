"use client";

import { useEffect } from "react";
import { usePortfolio } from "@/context/PortfolioContext";

export default function ImageLightbox() {
  const { lightboxSrc, closeImageModal } = usePortfolio();

  useEffect(() => {
    if (!lightboxSrc) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeImageModal();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [lightboxSrc, closeImageModal]);

  return (
    <div
      id="global-image-modal"
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget) closeImageModal();
      }}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.85)",
        backdropFilter: "blur(10px)",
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
            src={lightboxSrc}
            alt="Preview"
            decoding="async"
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
            aria-label="Tutup preview"
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              width: "40px",
              height: "40px",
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
              transition: "all 0.2s",
            }}
          >
            &times;
          </button>
        </div>
      )}
    </div>
  );
}

