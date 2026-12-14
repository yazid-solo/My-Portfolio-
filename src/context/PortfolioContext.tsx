"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import type { AccentColor, Lang, LocalizedText, ThemeMode } from "@/types/portfolio";
import { dictText, I18N_DICT, translateText } from "@/data/i18n";

interface PortfolioContextValue {
  lang: Lang;
  theme: ThemeMode;
  accent: AccentColor;
  lightboxSrc: string | null;
  toggleLang: () => void;
  toggleTheme: () => void;
  setAccent: (accent: AccentColor) => void;
  openImageModal: (src: string) => void;
  closeImageModal: () => void;
  t: (content: LocalizedText | undefined | null) => string;
  d: (key: string, fallback?: string) => string;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

declare global {
  interface Window {
    openImageModal?: (src: string) => void;
    closeImageModal?: () => void;
  }
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [lang, setLang] = useState<Lang>("id");
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [accent, setAccentState] = useState<AccentColor>("cyan");
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  // Hydrate saved preferences once on client mount
  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("portfolio_lang") as Lang | null;
      if (savedLang === "id" || savedLang === "en") {
        setLang(savedLang);
        document.documentElement.lang = savedLang;
      }
      const savedTheme = localStorage.getItem("pf-theme") as ThemeMode | null;
      if (savedTheme === "dark" || savedTheme === "light") {
        setTheme(savedTheme);
        document.documentElement.classList.toggle("light", savedTheme === "light");
      }
      const savedAccent = localStorage.getItem("pf-accent") as AccentColor | null;
      if (savedAccent === "cyan" || savedAccent === "violet" || savedAccent === "emerald") {
        setAccentState(savedAccent);
        document.documentElement.setAttribute("data-accent", savedAccent);
      }
    } catch {
      // Ignore storage access errors in private browsing
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang((prev) => {
      const next: Lang = prev === "id" ? "en" : "id";
      try {
        localStorage.setItem("portfolio_lang", next);
      } catch {}
      document.documentElement.lang = next;
      return next;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("pf-theme", next);
      } catch {}
      document.documentElement.classList.toggle("light", next === "light");
      return next;
    });
  }, []);

  const setAccent = useCallback((next: AccentColor) => {
    setAccentState(next);
    try {
      localStorage.setItem("pf-accent", next);
    } catch {}
    document.documentElement.setAttribute("data-accent", next);
  }, []);

  const openImageModal = useCallback((src: string) => {
    if (!src) return;
    const normalized = src.startsWith("assets/") ? `/${src}` : src;
    setLightboxSrc(normalized);
  }, []);

  const closeImageModal = useCallback(() => {
    setLightboxSrc(null);
  }, []);

  // Expose global helpers for any inline handlers
  useEffect(() => {
    window.openImageModal = openImageModal;
    window.closeImageModal = closeImageModal;
  }, [openImageModal, closeImageModal]);

  // Sync [data-i18n] and [data-i18n-aria] attributes across the DOM on lang or route change
  useEffect(() => {
    const applyTranslations = () => {
      document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        if (!key) return;
        const entry = I18N_DICT[key];
        if (!entry || !entry[lang]) return;
        if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
          (el as HTMLInputElement | HTMLTextAreaElement).placeholder = entry[lang];
        } else {
          el.innerHTML = entry[lang];
        }
      });

      document.querySelectorAll<HTMLElement>("[data-i18n-aria]").forEach((el) => {
        const key = el.getAttribute("data-i18n-aria");
        if (!key) return;
        const entry = I18N_DICT[key];
        if (entry && entry[lang]) {
          el.setAttribute("aria-label", entry[lang]);
        }
      });
    };

    applyTranslations();
    const raf = requestAnimationFrame(applyTranslations);
    return () => cancelAnimationFrame(raf);
  }, [lang, pathname]);

  const t = useCallback(
    (content: LocalizedText | undefined | null) => translateText(content, lang),
    [lang]
  );

  const d = useCallback(
    (key: string, fallback = "") => dictText(key, lang, fallback),
    [lang]
  );

  const value = useMemo<PortfolioContextValue>(
    () => ({
      lang,
      theme,
      accent,
      lightboxSrc,
      toggleLang,
      toggleTheme,
      setAccent,
      openImageModal,
      closeImageModal,
      t,
      d,
    }),
    [lang, theme, accent, lightboxSrc, toggleLang, toggleTheme, setAccent, openImageModal, closeImageModal, t, d]
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used within a PortfolioProvider");
  }
  return ctx;
}
