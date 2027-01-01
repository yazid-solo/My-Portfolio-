"use client";

import { useEffect, useRef, useState } from "react";
import { usePortfolio } from "@/context/PortfolioContext";
import { CheckIcon, CopyIcon } from "@/components/Icons";
import { copyTextToClipboard } from "@/lib/clipboard";
import CascadeText from "@/components/ui/CascadeText";

interface CopyButtonProps {
  value: string;
  toastMessage: string;
  ariaLabel: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  id?: string;
  tabIndex?: number;
}

export default function CopyButton({
  value,
  toastMessage,
  ariaLabel,
  label,
  copiedLabel,
  className = "",
  id,
  tabIndex,
}: CopyButtonProps) {
  const { showToast } = usePortfolio();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(0);

  useEffect(() => {
    return () => window.clearTimeout(timerRef.current);
  }, []);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(value);
    if (!ok) return;
    setCopied(true);
    showToast(toastMessage, "success");
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      id={id}
      type="button"
      tabIndex={tabIndex}
      onClick={handleCopy}
      aria-label={ariaLabel}
      title={ariaLabel}
      data-copied={copied ? "true" : "false"}
      className={`copy-chip-btn ${copied ? "is-copied" : ""} ${className}`.trim()}
    >
      <span className="copy-icon-morph" aria-hidden="true">
        <span className="copy-icon-layer copy-icon-default">
          <CopyIcon size={14} strokeWidth={2.1} />
        </span>
        <span className="copy-icon-layer copy-icon-done">
          <CheckIcon size={14} strokeWidth={2.6} />
        </span>
      </span>
      {(label || copiedLabel) && (
        <span className="copy-chip-label">
          <CascadeText
            text={(copied && copiedLabel ? copiedLabel : label) || ""}
            variant="tight"
          />
        </span>
      )}
    </button>
  );
}
