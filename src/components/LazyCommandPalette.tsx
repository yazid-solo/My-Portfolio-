"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";

const CommandPalette = dynamic(() => import("@/components/CommandPalette"), {
  ssr: false,
});

export const COMMAND_PALETTE_EVENT = "portfolio:open-cmd";

/**
 * Zero-initial-bundle launcher for the desktop Command Palette (Ctrl+K / Cmd+K).
 * The dialog chunk is never fetched or mounted until explicitly triggered.
 */
export default function LazyCommandPalette() {
  const [activated, setActivated] = useState(false);
  const [open, setOpen] = useState(false);

  const openPalette = useCallback(() => {
    setActivated(true);
    setOpen(true);
  }, []);

  const closePalette = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setActivated(true);
        setOpen((prev) => !prev);
      }
    };

    const onOpenEvent = () => {
      openPalette();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(COMMAND_PALETTE_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keydown", onOpenEvent);
    };
  }, [openPalette]);

  if (!activated) return null;
  return <CommandPalette open={open} onClose={closePalette} />;
}
