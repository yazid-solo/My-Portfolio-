import { Fragment, type CSSProperties } from "react";

export interface CascadeTextProps {
  /** Visible text string to animate per-character on hover (also preserved intact for SEO/screen readers). */
  text: string;
  /**
   * Motion intensity preset:
   * - `ui` (default): crisp stagger + subtle organic tilt for nav links, buttons, and CTAs.
   * - `tight`: zero tilt for compact badges, chips, and icon-tight buttons.
   * - `display`: expressive kinetic wave roll + tilt for large display headlines and brand wordmarks.
   */
  variant?: "ui" | "tight" | "display";
  /** Optional explicit hover accent color (overrides surface CSS `--ct-hover-color`). */
  hoverColor?: string;
  /** Optional per-character stagger step in milliseconds (default: 20ms for ui/tight, 26ms for display). */
  stepMs?: number;
  className?: string;
}

/**
 * Pure-CSS, Zero-JS-Loop Kinetic Cascade Rolling Text (100% GPU `translate3d`, 0 CLS, WCAG/SEO Safe).
 *
 * - Preserves full unsplit text inside `.sr-only` so screen readers and crawlers never spell letters individually.
 * - Groups characters into breakable `.ct-word` spans so multi-word headings wrap cleanly on 360px mobile.
 * - Uses a single `.ct-glyph` + `::after` (`attr(data-char)`) per character to keep DOM size minimal.
 * - Hover animations activate strictly under `@media (hover: hover) and (pointer: fine)` and disable under
 *   `prefers-reduced-motion: reduce`.
 */
export default function CascadeText({
  text,
  variant = "ui",
  hoverColor,
  stepMs,
  className = "",
}: CascadeTextProps) {
  const words = text.split(" ");
  let charIndex = 0;

  const rootStyle: CSSProperties = {};
  if (hoverColor) {
    (rootStyle as Record<string, string>)["--ct-hover-color"] = hoverColor;
  }
  if (typeof stepMs === "number") {
    (rootStyle as Record<string, string>)["--ct-step"] = `${stepMs}ms`;
  }

  return (
    <span
      className={`ct-root ct-variant-${variant} ${className}`.trim()}
      style={rootStyle}
      data-cascade=""
    >
      <span className="sr-only">{text}</span>
      <span className="ct-track" aria-hidden="true">
        {words.map((word, wIdx) => {
          const chars = Array.from(word);
          return (
            <Fragment key={wIdx}>
              <span className="ct-word">
                {chars.map((ch, cIdx) => {
                  const idx = Math.min(charIndex, 18);
                  charIndex += 1;
                  return (
                    <span key={cIdx} className="ct-slot">
                      <span
                        className="ct-glyph"
                        data-char={ch}
                        style={{ ["--ct-i" as string]: idx } as CSSProperties}
                      >
                        {ch}
                      </span>
                    </span>
                  );
                })}
              </span>
              {wIdx < words.length - 1 ? " " : null}
            </Fragment>
          );
        })}
      </span>
    </span>
  );
}
