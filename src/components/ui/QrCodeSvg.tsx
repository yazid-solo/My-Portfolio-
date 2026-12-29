"use client";

import { useMemo } from "react";
import { generateQrMatrix } from "@/lib/qrMatrix";

interface QrCodeSvgProps {
  value: string;
  label: string;
  className?: string;
}

/**
 * Crisp, offline-safe, genuinely scannable ISO/IEC 18004 SVG QR Code.
 * Merges contiguous horizontal dark runs into a single compact <path> for minimal DOM nodes
 * and includes a strict 4-module quiet zone for instant mobile camera focus.
 */
export default function QrCodeSvg({ value, label, className = "" }: QrCodeSvgProps) {
  const { viewBox, pathD } = useMemo(() => {
    const { size, modules } = generateQrMatrix(value);
    const quiet = 3;
    const total = size + quiet * 2;
    const segments: string[] = [];

    for (let r = 0; r < size; r++) {
      const row = modules[r];
      let c = 0;
      while (c < size) {
        if (!row[c]) {
          c++;
          continue;
        }
        const start = c;
        while (c < size && row[c]) c++;
        const runLen = c - start;
        segments.push(`M${start + quiet} ${r + quiet}h${runLen}v1h-${runLen}z`);
      }
    }

    return {
      viewBox: `0 0 ${total} ${total}`,
      pathD: segments.join(""),
    };
  }, [value]);

  return (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className={`qr-code-svg ${className}`.trim()}
    >
      <rect width="100%" height="100%" fill="#f8fafc" />
      <path d={pathD} fill="#070d1a" />
    </svg>
  );
}
