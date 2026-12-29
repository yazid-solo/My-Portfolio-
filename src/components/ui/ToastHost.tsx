"use client";

import { useRef } from "react";
import { usePortfolio, useToast } from "@/context/PortfolioContext";
import { useSheetDrag } from "@/hooks/useSheetDrag";
import { CheckCircleIcon } from "@/components/Icons";

export default function ToastHost() {
  const { lang } = usePortfolio();
  const { toast, dismissToast } = useToast();
  const pillRef = useRef<HTMLDivElement>(null);

  useSheetDrag({
    enabled: Boolean(toast),
    sheetRef: pillRef,
    onDismiss: dismissToast,
    axis: "free",
    dismissDistance: 28,
    activeQuery: "(max-width: 1024px)",
  });

  return (
    <div
      className={`toast-host ${toast ? "is-open" : ""}`}
      aria-live="polite"
      aria-atomic="true"
    >
      {toast && (
        <div
          key={toast.id}
          ref={pillRef}
          id="global-toast"
          role="status"
          data-tone={toast.tone}
          className="toast-pill"
        >
          <span className="toast-icon" aria-hidden="true">
            <CheckCircleIcon size={15} strokeWidth={2.3} />
          </span>
          <span className="toast-text">{toast.message}</span>
          <button
            type="button"
            className="toast-close-btn"
            onClick={dismissToast}
            aria-label={lang === "en" ? "Dismiss notification" : "Tutup notifikasi"}
          >
            &times;
          </button>
        </div>
      )}
    </div>
  );
}
