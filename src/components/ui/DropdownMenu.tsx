"use client";

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { CheckIcon } from "@/components/Icons";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useModalA11y } from "@/hooks/useModalA11y";
import { useSheetDrag } from "@/hooks/useSheetDrag";

export interface DropdownOption {
  id: string;
  label: string;
  description?: string;
  badge?: string;
  swatchColor?: string;
  icon?: React.ReactNode;
  active?: boolean;
  itemClassName?: string;
  dataAccent?: string;
  onSelect: () => void;
}

interface DropdownMenuProps {
  menuId?: string;
  triggerId?: string;
  ariaLabel: string;
  triggerTitle?: string;
  triggerClassName?: string;
  triggerStyle?: React.CSSProperties;
  panelClassName?: string;
  wrapperClassName?: string;
  wrapperStyle?: React.CSSProperties;
  heading?: string;
  align?: "left" | "right";
  minWidth?: number;
  matchTriggerWidth?: boolean;
  portal?: boolean;
  roleVariant?: "menu" | "radio";
  closeWhen?: boolean;
  options: DropdownOption[];
  renderTrigger: (state: { open: boolean }) => React.ReactNode;
}

const DROPDOWN_OPEN_EVENT = "portfolio:dropdown-open";

export default function DropdownMenu({
  menuId,
  triggerId,
  ariaLabel,
  triggerTitle,
  triggerClassName = "",
  triggerStyle,
  panelClassName = "",
  wrapperClassName = "",
  wrapperStyle,
  heading,
  align = "right",
  minWidth = 216,
  matchTriggerWidth = false,
  portal = false,
  roleVariant = "radio",
  closeWhen = false,
  options,
  renderTrigger,
}: DropdownMenuProps) {
  const autoId = useId();
  const resolvedMenuId = menuId || `dd4d-${autoId}`;
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [placement, setPlacement] = useState<"bottom" | "top">("bottom");
  const [portalStyle, setPortalStyle] = useState<React.CSSProperties>({});
  const isMobileSheet = useMediaQuery("(max-width: 768px)");

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const sheetBackdropRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const hoverBandRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pendingFocusRef = useRef<"active" | "first" | "last" | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const closeMenu = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (hoverBandRef.current) {
      hoverBandRef.current.style.opacity = "0";
    }
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  // Auto-close on route navigation or parent close signal (e.g. Splash/Mobile Drawer)
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (closeWhen) setOpen(false);
  }, [closeWhen]);

  // Mutual exclusion: close when any other DropdownMenu opens
  useEffect(() => {
    if (!open) return;
    const onOtherOpen = (e: Event) => {
      const detail = (e as CustomEvent<{ id?: string }>).detail;
      if (detail?.id !== resolvedMenuId) {
        setOpen(false);
      }
    };
    window.addEventListener(DROPDOWN_OPEN_EVENT, onOtherOpen);
    return () => window.removeEventListener(DROPDOWN_OPEN_EVENT, onOtherOpen);
  }, [open, resolvedMenuId]);

  const openMenu = useCallback(
    (focusTarget: "active" | "first" | "last" | null = null) => {
      pendingFocusRef.current = focusTarget;
      window.dispatchEvent(
        new CustomEvent(DROPDOWN_OPEN_EVENT, { detail: { id: resolvedMenuId } })
      );
      setOpen(true);
    },
    [resolvedMenuId]
  );

  const toggleMenu = useCallback(() => {
    if (open) {
      closeMenu(false);
    } else {
      openMenu(null);
    }
  }, [open, closeMenu, openMenu]);

  // Move GPU sliding highlight band behind hovered or focused item (desktop fine pointer only)
  const moveHoverBand = useCallback((item: HTMLElement | null) => {
    const band = hoverBandRef.current;
    if (!band) return;
    if (!item || item.offsetHeight === 0) {
      band.style.opacity = "0";
      return;
    }
    band.style.transform = `translate3d(0, ${item.offsetTop}px, 0)`;
    band.style.height = `${item.offsetHeight}px`;
    band.style.opacity = "1";
  }, []);

  // Compute clamped portal coordinates & auto-flip placement (only active on desktop while open & portal=true)
  const syncPortalPosition = useCallback(() => {
    if (!portal || isMobileSheet || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Auto-close if trigger scrolled out of safe viewport zone
    if (rect.bottom < 54 || rect.top > vh + 8) {
      setOpen(false);
      return;
    }

    const gutter = 12;
    const maxAllowedW = Math.max(180, vw - gutter * 2);
    const width = Math.min(
      matchTriggerWidth ? Math.max(rect.width, minWidth) : minWidth,
      maxAllowedW
    );
    const measuredH = panelRef.current?.offsetHeight || options.length * 46 + (heading ? 42 : 16);
    const gap = 8;

    const spaceBelow = vh - rect.bottom - gutter;
    const spaceAbove = rect.top - 74;
    const nextPlacement: "bottom" | "top" =
      spaceBelow < measuredH && spaceAbove > spaceBelow ? "top" : "bottom";

    let left = align === "right" ? rect.right - width : rect.left;
    left = Math.max(gutter, Math.min(left, vw - width - gutter));

    const top =
      nextPlacement === "top"
        ? Math.max(gutter, rect.top - measuredH - gap)
        : Math.min(vh - gutter - 48, rect.bottom + gap);

    setPlacement(nextPlacement);
    setPortalStyle({
      position: "fixed",
      top: `${Math.round(top)}px`,
      left: `${Math.round(left)}px`,
      width: `${Math.round(width)}px`,
      right: "auto",
    });
  }, [portal, align, minWidth, matchTriggerWidth, options.length, heading]);

  useLayoutEffect(() => {
    if (!open || !portal || isMobileSheet) return;
    syncPortalPosition();
  }, [open, portal, isMobileSheet, syncPortalPosition]);

  // Attach scroll/resize position sync strictly while desktop portal dropdown is open (0 idle overhead)
  useEffect(() => {
    if (!open || !portal || isMobileSheet) return;
    let rafId = 0;
    const schedule = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        syncPortalPosition();
      });
    };
    window.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
    };
  }, [open, portal, isMobileSheet, syncPortalPosition]);

  // Mobile Bottom Sheet modal lifecycle (scroll lock, Escape, Tab trap, focus restore)
  useModalA11y({
    isOpen: open && isMobileSheet,
    onClose: () => closeMenu(true),
    containerRef: panelRef,
    initialFocusSelector: ".dd4d-item.active, .dd4d-item",
    restoreFocusRef: triggerRef,
  });

  // Mobile Bottom Sheet touch drag-to-dismiss physics (zero impact on mouse/desktop)
  useSheetDrag({
    enabled: open && isMobileSheet,
    sheetRef: panelRef,
    backdropRef: sheetBackdropRef,
    onDismiss: () => closeMenu(false),
    axis: "sheet",
  });

  // Apply deferred keyboard focus when opening via ArrowDown / ArrowUp
  useEffect(() => {
    if (!open) return;
    const target = pendingFocusRef.current;
    pendingFocusRef.current = null;
    if (!target) return;

    const rafId = requestAnimationFrame(() => {
      const items = itemRefs.current.filter(Boolean) as HTMLButtonElement[];
      if (items.length === 0) return;
      let idx = 0;
      if (target === "last") {
        idx = items.length - 1;
      } else if (target === "active") {
        const activeIdx = options.findIndex((o) => o.active);
        idx = activeIdx >= 0 ? activeIdx : 0;
      }
      const el = items[idx];
      el?.focus();
      moveHoverBand(el);
    });
    return () => cancelAnimationFrame(rafId);
  }, [open, options, moveHoverBand]);

  // Outside pointerdown dismissal + Escape / Arrow / Home / End / Tab keyboard control (only while open)
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      if (isMobileSheet) return;
      const target = e.target as Node | null;
      if (!target) return;
      if (rootRef.current?.contains(target) || panelRef.current?.contains(target)) {
        return;
      }
      closeMenu(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!isMobileSheet) {
        if (e.key === "Escape") {
          e.preventDefault();
          closeMenu(true);
          return;
        }
        if (e.key === "Tab") {
          closeMenu(false);
          return;
        }
      }

      const items = itemRefs.current.filter(Boolean) as HTMLButtonElement[];
      if (items.length === 0) return;
      const currIdx = items.findIndex((el) => el === document.activeElement);

      if (e.key === "ArrowDown") {
        e.preventDefault();
        const nextIdx = currIdx < 0 ? 0 : (currIdx + 1) % items.length;
        items[nextIdx]?.focus();
        moveHoverBand(items[nextIdx]);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        const prevIdx = currIdx <= 0 ? items.length - 1 : currIdx - 1;
        items[prevIdx]?.focus();
        moveHoverBand(items[prevIdx]);
      } else if (e.key === "Home") {
        e.preventDefault();
        items[0]?.focus();
        moveHoverBand(items[0]);
      } else if (e.key === "End") {
        e.preventDefault();
        items[items.length - 1]?.focus();
        moveHoverBand(items[items.length - 1]);
      }
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, isMobileSheet, closeMenu, moveHoverBand]);

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) openMenu("active");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) openMenu("last");
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      closeMenu(true);
    }
  };

  itemRefs.current.length = options.length;

  const inlinePanelStyle: React.CSSProperties = isMobileSheet
    ? {}
    : portal
      ? portalStyle
      : {
          ["--dd-w" as string]: `${minWidth}px`,
        };

  const panelNode = (
    <div
      ref={panelRef}
      id={resolvedMenuId}
      role={isMobileSheet ? (open ? "dialog" : undefined) : "menu"}
      aria-modal={isMobileSheet && open ? true : undefined}
      aria-label={ariaLabel}
      aria-hidden={!open}
      data-lenis-prevent
      data-align={align}
      data-placement={placement}
      data-portal={portal && !isMobileSheet ? "true" : "false"}
      data-sheet={isMobileSheet ? "true" : "false"}
      className={`dd4d-panel ${isMobileSheet ? "dd4d-sheet" : ""} ${open ? "open" : ""} ${panelClassName}`.trim()}
      style={inlinePanelStyle}
    >
      <span className="dd4d-specular-edge" aria-hidden="true" />
      {isMobileSheet && (
        <div className="sheet-grab-area" data-sheet-handle="" aria-hidden="true">
          <span className="sheet-grab-pill" />
        </div>
      )}
      {(heading || isMobileSheet) && (
        <div className="dd4d-heading" data-sheet-handle={isMobileSheet ? "" : undefined} aria-hidden={!isMobileSheet}>
          <span>{heading || ariaLabel}</span>
          {isMobileSheet && (
            <button
              type="button"
              className="sheet-close-btn"
              tabIndex={open ? 0 : -1}
              aria-label={`Close ${heading || ariaLabel}`}
              onClick={() => closeMenu(true)}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>
      )}
      <div
        ref={listRef}
        role={isMobileSheet ? "menu" : undefined}
        aria-label={isMobileSheet ? ariaLabel : undefined}
        className="dd4d-list"
        onMouseLeave={() => moveHoverBand(null)}
      >
        <span ref={hoverBandRef} className="dd4d-hover-band" aria-hidden="true" />
        {options.map((opt, idx) => (
          <button
            key={opt.id}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            type="button"
            role={roleVariant === "radio" ? "menuitemradio" : "menuitem"}
            aria-checked={roleVariant === "radio" ? Boolean(opt.active) : undefined}
            tabIndex={open ? 0 : -1}
            data-accent={opt.dataAccent}
            data-active={opt.active ? "true" : "false"}
            style={{ "--dd-i": Math.min(idx, 6) } as React.CSSProperties}
            className={`dd4d-item ${opt.active ? "active" : ""} ${opt.itemClassName || ""}`.trim()}
            onMouseEnter={(e) => moveHoverBand(e.currentTarget)}
            onFocus={(e) => moveHoverBand(e.currentTarget)}
            onClick={() => {
              opt.onSelect();
              closeMenu(false);
            }}
          >
            {opt.swatchColor && (
              <span
                className="accent-swatch dd4d-swatch"
                style={{
                  background: opt.swatchColor,
                  ["--sw-color" as string]: opt.swatchColor,
                }}
                aria-hidden="true"
              />
            )}
            {opt.icon && (
              <span className="dd4d-item-icon" aria-hidden="true">
                {opt.icon}
              </span>
            )}
            <span className="dd4d-item-copy">
              <span className="dd4d-item-label">{opt.label}</span>
              {opt.description && (
                <span className="dd4d-item-desc">{opt.description}</span>
              )}
            </span>
            {opt.badge && (
              <span className="dd4d-item-badge">{opt.badge}</span>
            )}
            {roleVariant === "radio" && (
              <span className="dd4d-item-check" aria-hidden="true">
                {opt.active ? <CheckIcon size={13} strokeWidth={2.6} /> : null}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );

  const mobileSheetPortal = (
    <div
      ref={sheetBackdropRef}
      className={`dd4d-sheet-backdrop ${open ? "open" : ""}`}
      aria-hidden={!open}
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget) closeMenu(true);
      }}
    >
      {panelNode}
    </div>
  );

  return (
    <div
      ref={rootRef}
      className={`dd4d-root ${open ? "is-open" : ""} ${wrapperClassName}`.trim()}
      style={wrapperStyle}
    >
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        className={`dd4d-trigger ${open ? "open" : ""} ${triggerClassName}`.trim()}
        style={triggerStyle}
        title={triggerTitle}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup={isMobileSheet ? "dialog" : "menu"}
        aria-controls={resolvedMenuId}
        onClick={toggleMenu}
        onKeyDown={handleTriggerKeyDown}
      >
        {renderTrigger({ open })}
      </button>

      {isMobileSheet
        ? mounted
          ? createPortal(mobileSheetPortal, document.body)
          : null
        : portal
          ? mounted
            ? createPortal(panelNode, document.body)
            : null
          : panelNode}
    </div>
  );
}
