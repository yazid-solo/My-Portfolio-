"use client";

import React from "react";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";

export interface PinnedStageStepItem {
  id: string;
  title: string;
  sub?: string;
  accent?: string;
}

interface PinnedStageMonitorProps {
  kicker: string;
  steps: PinnedStageStepItem[];
  compact?: boolean;
  navAriaLabel: string;
}

/**
 * Reusable Architectural Scroll-Storytelling Telemetry Monitor for Pinned Sections.
 * Updated via direct-DOM attributes/textContent by `src/lib/pinnedSections.ts`
 * (0 React re-renders during scroll, pure GPU `scaleX` progress bar, smooth Lenis chapter jumps).
 */
export default function PinnedStageMonitor({
  kicker,
  steps,
  compact = false,
  navAriaLabel,
}: PinnedStageMonitorProps) {
  const smoothScrollTo = useSmoothScroll();

  if (steps.length === 0) return null;

  const first = steps[0];
  const totalPadded = String(steps.length).padStart(2, "0");

  return (
    <div
      className={`pinned-monitor${compact ? " pinned-monitor-compact" : ""}`}
      style={
        first.accent
          ? ({ "--pin-active-accent": first.accent } as React.CSSProperties)
          : undefined
      }
    >
      <div className="pinned-monitor-top">
        <span className="pinned-monitor-kicker">
          <span className="pinned-monitor-dot" aria-hidden="true" />
          <span>{kicker}</span>
        </span>
        <span className="pinned-monitor-counter" aria-live="off">
          <span data-pin-current="">01</span>
          <span className="pinned-monitor-sep" aria-hidden="true">/</span>
          <span data-pin-total="">{totalPadded}</span>
        </span>
      </div>

      <div className="pinned-monitor-rail" aria-hidden="true">
        <span className="pinned-monitor-fill" data-pin-progress="" />
      </div>

      <div className="pinned-monitor-readout">
        <div className="pinned-monitor-title" data-pin-active-title="">
          {first.title}
        </div>
        {first.sub !== undefined && (
          <div className="pinned-monitor-sub" data-pin-active-sub="">
            {first.sub}
          </div>
        )}
      </div>

      {steps.length > 1 && steps.length <= 16 && (
        <div className="pinned-monitor-nav" role="navigation" aria-label={navAriaLabel}>
          {steps.map((step, idx) => (
            <button
              key={step.id}
              type="button"
              className="pinned-step-pill"
              data-pin-nav-item={String(idx)}
              data-pin-active={idx === 0 ? "true" : "false"}
              aria-label={`${String(idx + 1).padStart(2, "0")}: ${step.title}`}
              title={step.title}
              onClick={() => smoothScrollTo(step.id, { offset: -118 })}
            >
              {String(idx + 1).padStart(2, "0")}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
