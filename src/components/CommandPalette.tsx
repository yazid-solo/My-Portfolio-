"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { PROFILE, PROJECTS } from "@/data/profile";
import { NAV_LINKS } from "@/data/navigation";
import { usePortfolio } from "@/context/PortfolioContext";
import { useModalA11y } from "@/hooks/useModalA11y";
import { copyTextToClipboard } from "@/lib/clipboard";
import { ArrowRightIcon, CopyIcon, SearchIcon } from "@/components/Icons";
import type { AccentColor } from "@/types/portfolio";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

interface PaletteItem {
  id: string;
  group: "pages" | "projects" | "actions";
  title: string;
  subtitle?: string;
  badge?: string;
  swatch?: string;
  keywords: string;
  kind?: "nav" | "project" | "copy" | "action";
  run: () => void | Promise<void>;
}

const ACCENT_META: { id: AccentColor; label: string; hex: string }[] = [
  { id: "cyan", label: "Cyan", hex: "#00d4ff" },
  { id: "violet", label: "Violet", hex: "#8b5cf6" },
  { id: "emerald", label: "Emerald", hex: "#10b981" },
];

export default function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { lang, setLang, accent, setAccent, showToast, d, t } = usePortfolio();
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const [mounted, setMounted] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIdx(0);
    }
  }, [open]);

  useModalA11y({
    isOpen: open && mounted,
    onClose,
    containerRef: dialogRef,
    initialFocusSelector: "#cmd-palette-input",
  });

  useEffect(() => {
    if (!open || !mounted) return;
    const rafId = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => cancelAnimationFrame(rafId);
  }, [open, mounted]);

  const allItems = useMemo<PaletteItem[]>(() => {
    const pages: PaletteItem[] = NAV_LINKS.map((link) => {
      const label = d(link.key, link.fallback);
      return {
        id: `nav-${link.href}`,
        group: "pages",
        title: label,
        subtitle: link.href === "/" ? (lang === "en" ? "Home & overview" : "Halaman utama") : link.href,
        badge: t({ id: "Halaman", en: "Page" }),
        keywords: `${label} ${link.fallback} ${link.href} page halaman route`,
        kind: "nav",
        run: () => {
          onClose();
          if (pathname !== link.href) {
            router.push(link.href);
          }
        },
      };
    });

    const projects: PaletteItem[] = PROJECTS.map((proj) => {
      const title = t(proj.title);
      const tagsStr = proj.tags.map((tg) => t(tg)).join(" ");
      return {
        id: `proj-${proj.id}`,
        group: "projects",
        title,
        subtitle: proj.tags.slice(0, 3).map((tg) => t(tg)).join(" · "),
        badge: proj.year,
        keywords: `${title} ${tagsStr} ${proj.category} ${proj.year} ${t(proj.desc)}`,
        kind: "project",
        run: () => {
          onClose();
          if (pathname === "/projects") {
            window.dispatchEvent(
              new CustomEvent("portfolio:open-project", { detail: { id: proj.id } })
            );
          } else {
            router.push(`/projects?open=${encodeURIComponent(String(proj.id))}`);
          }
        },
      };
    });

    const actions: PaletteItem[] = [
      {
        id: "act-copy-email",
        group: "actions",
        title: t({ id: "Salin Alamat Email", en: "Copy Email Address" }),
        subtitle: PROFILE.email,
        badge: "Copy",
        keywords: `copy salin email mail kontak contact ${PROFILE.email}`,
        kind: "copy",
        run: async () => {
          const ok = await copyTextToClipboard(PROFILE.email);
          onClose();
          if (ok) {
            showToast(
              t({ id: "Email tersalin ke clipboard", en: "Email copied to clipboard" }),
              "success"
            );
          }
        },
      },
      {
        id: "act-copy-wa",
        group: "actions",
        title: t({ id: "Salin Nomor WhatsApp", en: "Copy WhatsApp Number" }),
        subtitle: PROFILE.phone,
        badge: "Copy",
        keywords: `copy salin whatsapp wa phone nomor telepon ${PROFILE.phone}`,
        kind: "copy",
        run: async () => {
          const ok = await copyTextToClipboard(PROFILE.phone);
          onClose();
          if (ok) {
            showToast(
              t({ id: "Nomor WhatsApp tersalin", en: "WhatsApp number copied" }),
              "success"
            );
          }
        },
      },
      {
        id: "act-cv-id",
        group: "actions",
        title: t({ id: "Buka CV Bahasa Indonesia (PDF)", en: "Open Indonesian CV (PDF)" }),
        subtitle: "CV_Utama_MuchamadYazidArdani.pdf",
        badge: "PDF",
        keywords: "cv resume pdf unduh download indonesia",
        kind: "action",
        run: () => {
          onClose();
          window.open("/assets/CV/CV_Utama_MuchamadYazidArdani.pdf?v=2026c", "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "act-cv-en",
        group: "actions",
        title: t({ id: "Buka CV Bahasa Inggris (PDF)", en: "Open English CV (PDF)" }),
        subtitle: "CV_English_MuchamadYazidArdani.pdf",
        badge: "PDF",
        keywords: "cv resume pdf download english inggris",
        kind: "action",
        run: () => {
          onClose();
          window.open("/assets/CV/CV_English_MuchamadYazidArdani.pdf?v=2026c", "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "act-lang-toggle",
        group: "actions",
        title:
          lang === "id"
            ? "Switch Language to English (EN)"
            : "Ganti Bahasa ke Indonesia (ID)",
        subtitle: lang === "id" ? "Active: Indonesia" : "Active: English",
        badge: lang === "id" ? "EN" : "ID",
        keywords: "language bahasa indonesia english id en switch ganti",
        kind: "action",
        run: () => {
          const next = lang === "id" ? "en" : "id";
          setLang(next);
          onClose();
          showToast(
            next === "en" ? "Language switched to English" : "Bahasa diubah ke Indonesia",
            "info"
          );
        },
      },
      ...ACCENT_META.map((ac) => ({
        id: `act-accent-${ac.id}`,
        group: "actions" as const,
        title: t({ id: `Aksen Warna: ${ac.label}`, en: `Accent Theme: ${ac.label}` }),
        subtitle: accent === ac.id ? t({ id: "Aktif saat ini", en: "Currently active" }) : t({ id: "Terapkan aksen", en: "Apply accent" }),
        swatch: ac.hex,
        keywords: `accent aksen theme warna color ${ac.label}`,
        kind: "action" as const,
        run: () => {
          setAccent(ac.id);
          onClose();
          showToast(
            lang === "en" ? `Accent switched to ${ac.label}` : `Aksen warna diubah ke ${ac.label}`,
            "info"
          );
        },
      })),
    ];

    return [...pages, ...actions, ...projects];
  }, [accent, d, lang, onClose, pathname, router, setAccent, setLang, showToast, t]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Compact curated default view: all 5 pages, 4 top actions, top 5 featured projects
      const pages = allItems.filter((i) => i.group === "pages");
      const actions = allItems.filter((i) => i.group === "actions").slice(0, 5);
      const projects = allItems.filter((i) => i.group === "projects").slice(0, 5);
      return [...pages, ...actions, ...projects];
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    return allItems.filter((item) => {
      const hay = item.keywords.toLowerCase();
      return tokens.every((tok) => hay.includes(tok));
    });
  }, [allItems, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useEffect(() => {
    const target = itemRefs.current[activeIdx];
    if (target) {
      target.scrollIntoView({ block: "nearest" });
    }
  }, [activeIdx]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (filtered.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => (i - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIdx(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActiveIdx(filtered.length - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      filtered[activeIdx]?.run();
    }
  };

  if (!mounted) return null;

  const groupLabels: Record<PaletteItem["group"], string> = {
    pages: t({ id: "Navigasi Halaman", en: "Pages" }),
    actions: t({ id: "Aksi Cepat", en: "Quick Actions" }),
    projects: t({ id: "Proyek Portofolio", en: "Portfolio Projects" }),
  };

  const groupsOrder: PaletteItem["group"][] = ["pages", "actions", "projects"];
  let flatIdx = -1;
  itemRefs.current.length = filtered.length;

  return createPortal(
    <div
      id="cmd-palette-backdrop"
      className={`cmd-backdrop ${open ? "open" : ""}`}
      aria-hidden={!open}
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        id="cmd-palette-dialog"
        className="cmd-dialog"
        role={open ? "dialog" : undefined}
        aria-modal={open ? true : undefined}
        aria-label={t({ id: "Pencarian cepat portofolio", en: "Quick portfolio command palette" })}
        onKeyDown={handleKeyDown}
      >
        <div className="cmd-input-row">
          <SearchIcon size={17} className="cmd-search-icon" />
          <input
            ref={inputRef}
            id="cmd-palette-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t({
              id: "Cari halaman, proyek, CV, atau aksi cepat...",
              en: "Search pages, projects, CV, or quick actions...",
            })}
            autoComplete="off"
            spellCheck={false}
            className="cmd-input"
          />
          <button
            type="button"
            className="cmd-esc-btn"
            onClick={onClose}
            aria-label={t({ id: "Tutup pencarian cepat", en: "Close command palette" })}
          >
            ESC
          </button>
        </div>

        <div className="cmd-list" role="listbox" data-lenis-prevent>
          {filtered.length === 0 ? (
            <div className="cmd-empty">
              {t({
                id: `Tidak ada hasil untuk "${query.trim()}".`,
                en: `No results found for "${query.trim()}".`,
              })}
            </div>
          ) : (
            groupsOrder.map((grp) => {
              const items = filtered.filter((it) => it.group === grp);
              if (items.length === 0) return null;
              return (
                <div key={grp} className="cmd-group">
                  <div className="cmd-group-label">{groupLabels[grp]}</div>
                  {items.map((item) => {
                    flatIdx += 1;
                    const idx = flatIdx;
                    const isActive = idx === activeIdx;
                    return (
                      <button
                        key={item.id}
                        ref={(el) => {
                          itemRefs.current[idx] = el;
                        }}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        className={`cmd-item ${isActive ? "is-active" : ""}`}
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => item.run()}
                      >
                        {item.swatch ? (
                          <span
                            className="cmd-swatch"
                            style={{ background: item.swatch }}
                            aria-hidden="true"
                          />
                        ) : (
                          <span className="cmd-item-glyph" aria-hidden="true">
                            {item.kind === "copy" ? (
                              <CopyIcon size={14} />
                            ) : (
                              <ArrowRightIcon size={13} />
                            )}
                          </span>
                        )}
                        <span className="cmd-item-copy">
                          <span className="cmd-item-title">{item.title}</span>
                          {item.subtitle && (
                            <span className="cmd-item-sub">{item.subtitle}</span>
                          )}
                        </span>
                        {item.badge && <span className="cmd-item-badge">{item.badge}</span>}
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        <div className="cmd-footer" aria-hidden="true">
          <span>
            <kbd className="cmd-kbd">↑↓</kbd> {t({ id: "Navigasi", en: "Navigate" })}
          </span>
          <span>
            <kbd className="cmd-kbd">↵</kbd> {t({ id: "Pilih", en: "Select" })}
          </span>
          <span>
            <kbd className="cmd-kbd">ESC</kbd> {t({ id: "Tutup", en: "Close" })}
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}
