"use client";

import Image from "next/image";

interface DepthStageBackdropProps {
  /** Subtle architectural display watermark rendered on Layer 2 behind the page title */
  watermark: string;
  /** Optional eyebrow stamp paired with the watermark (e.g. case index or route label) */
  watermarkSub?: string;
  /** Alignment of the editorial watermark plane */
  align?: "left" | "center" | "right";
  /** Optional darkened background image for Layer 1 (used on all 15 /projects/[slug] case study pages) */
  coverImage?: string;
  /** Target background color token for the rising Layer 4 horizon curtain */
  nextBg?: "bg" | "bg2";
  /** Compact variant keeps tight vertical framing on utility headers (/projects, /resume, /contact) */
  compact?: boolean;
}

/**
 * Reusable 4-Layer Editorial Depth-Sandwich Stage Backdrop (Zero Duplication, Pure GPU)
 *
 * Composes cleanly with `parallaxScroll.ts` (`data-depth-stage` + `data-depth-layer="1|2|3|4"`):
 * - Layer 1: Atmospheric far-plane (grid + optional darkened case-study artwork) receding slowly.
 * - Layer 2: Restrained architectural display watermark sinking behind the foreground ridge.
 * - Layer 3: Provided by the page's semantic heading/content wrapper (`data-depth-layer="3"`).
 * - Layer 4: Sculpted dark nocturnal horizon silhouette + razor-thin accent rim rising into the next section.
 */
export default function DepthStageBackdrop({
  watermark,
  watermarkSub,
  align = "right",
  coverImage,
  nextBg = "bg",
  compact = false,
}: DepthStageBackdropProps) {
  const fillColor = nextBg === "bg2" ? "var(--bg2)" : "var(--bg)";

  return (
    <>
      {/* Layer 1: Far Atmospheric Plane (Darkened Cover Art + Perspective Grid) */}
      <div
        className="depth-layer-far"
        data-depth-layer="1"
        data-depth-y={compact ? "0.24" : "0.34"}
        data-depth-scale={coverImage ? "0.065" : "0.035"}
        aria-hidden="true"
      >
        {coverImage && (
          <div className="depth-cover-wrap">
            <Image
              src={coverImage}
              alt=""
              fill
              sizes="100vw"
              quality={65}
              className="depth-cover-img"
            />
            <div className="depth-cover-vignette" />
          </div>
        )}
        <div className="parallax-grid-backdrop depth-grid-plane" />
      </div>

      {/* Layer 2: Midground Architectural Ghost Typography */}
      <div
        className={`depth-layer-watermark depth-align-${align} ${compact ? "is-compact" : ""}`}
        data-depth-layer="2"
        data-depth-y={compact ? "0.18" : "0.25"}
        data-depth-fade="0.48"
        aria-hidden="true"
      >
        {watermarkSub && <span className="depth-watermark-sub">{watermarkSub}</span>}
        <span className="depth-watermark-text">{watermark}</span>
      </div>

      {/* Layer 4: Rising Sculpted Dark Horizon Curtain (Layer 2 & 3 sink smoothly behind this plane) */}
      <div
        className={`depth-horizon-curtain ${compact ? "is-compact" : ""}`}
        data-depth-layer="4"
        data-depth-y={compact ? "-0.045" : "-0.075"}
        aria-hidden="true"
        style={{ ["--depth-next-bg" as string]: fillColor }}
      >
        <svg
          className="depth-horizon-ridge"
          viewBox="0 0 1440 96"
          preserveAspectRatio="none"
          focusable="false"
        >
          <path
            d="M0 96 L0 64 Q 260 22 560 44 T 1120 34 Q 1300 24 1440 46 L1440 96 Z"
            fill={fillColor}
          />
          <path
            d="M0 64 Q 260 22 560 44 T 1120 34 Q 1300 24 1440 46"
            fill="none"
            stroke="rgba(var(--accent-rgb), 0.28)"
            strokeWidth="1.25"
          />
        </svg>
        <div className="depth-horizon-base" />
      </div>
    </>
  );
}
