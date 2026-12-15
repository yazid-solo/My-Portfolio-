"use client";

import { useEffect, useRef, useState } from "react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useLenisInstance } from "@/components/SmoothScrollProvider";

export default function ImageLightbox() {
  const { lightboxSrc, closeImageModal } = usePortfolio();
  const lenisRef = useLenisInstance();
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const [fallbackRaw, setFallbackRaw] = useState(false);

  useEffect(() => {
    setFallbackRaw(false);
  }, [lightboxSrc]);

  useEffect(() => {
    if (!lightboxSrc) return;
    prevFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenisRef?.current?.stop();
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeImageModal();
      } else if (e.key === "Tab") {
        e.preventDefault();
        closeBtnRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      lenisRef?.current?.start();
      prevFocusRef.current?.focus();
    };
  }, [lightboxSrc, closeImageModal, lenisRef]);

  const optimizedSrc =
    lightboxSrc && !fallbackRaw && lightboxSrc.startsWith("/assets/")
      ? `/_next/image?url=${encodeURIComponent(lightboxSrc)}&w=1920&q=75`
      : lightboxSrc || "";

  return (
    <div
      id="global-image-modal"
      data-lenis-prevent
      role={lightboxSrc ? "dialog" : undefined}
      aria-modal={lightboxSrc ? true : undefined}
      aria-hidden={!lightboxSrc}
      aria-label="Pratinjau gambar"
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
            ref={closeBtnRef}
            type="button"
            onClick={closeImageModal}
            aria-label="Tutup preview"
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

