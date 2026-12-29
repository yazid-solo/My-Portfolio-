"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { AccentColor, Lang, LocalizedText, ThemeMode } from "@/types/portfolio";
import { dictText, translateText } from "@/data/i18n";

export interface ToastNotice {
  id: number;
  message: string;
  tone: "success" | "info";
}

interface PortfolioContextValue {
  lang: Lang;
  theme: ThemeMode;
  accent: AccentColor;
  toggleLang: () => void;
  setLang: (lang: Lang) => void;
  toggleTheme: () => void;
  setAccent: (accent: AccentColor) => void;
  openImageModal: (src: string) => void;
  closeImageModal: () => void;
  showToast: (message: string, tone?: "success" | "info") => void;
  dismissToast: () => void;
  t: (content: LocalizedText | undefined | null) => string;
  d: (key: string, fallback?: string) => string;
}

interface LightboxContextValue {
  lightboxSrc: string | null;
  openImageModal: (src: string) => void;
  closeImageModal: () => void;
}

interface ToastContextValue {
  toast: ToastNotice | null;
  showToast: (message: string, tone?: "success" | "info") => void;
  dismissToast: () => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);
const LightboxContext = createContext<LightboxContextValue | null>(null);
const ToastContext = createContext<ToastContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("id");
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [accent, setAccentState] = useState<AccentColor>("cyan");
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const toastTimerRef = useRef(0);
  const toastSeqRef = useRef(0);

  useEffect(() => {
    return () => {
      window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Hydrate saved preferences once on client mount (lock to Signature Dark Mode so legacy pf-theme="light" never traps users)
  useEffect(() => {
    try {
      document.documentElement.classList.remove("light");
      const savedLang = localStorage.getItem("portfolio_lang") as Lang | null;
      if (savedLang === "id" || savedLang === "en") {
        setLangState(savedLang);
        document.documentElement.lang = savedLang;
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

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem("portfolio_lang", next);
    } catch {}
    document.documentElement.lang = next;
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next: Lang = prev === "id" ? "en" : "id";
      try {
        localStorage.setItem("portfolio_lang", next);
      } catch {}
      document.documentElement.lang = next;
      return next;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme("dark");
    document.documentElement.classList.remove("light");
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
    // Allow only safe local relative paths (rejecting protocol-relative //) or https:// URLs
    const isSafeRelative = normalized.startsWith("/") && !normalized.startsWith("//");
    const isSafeHttps = normalized.startsWith("https://");
    if (!isSafeRelative && !isSafeHttps) return;
    setLightboxSrc(normalized);
  }, []);

  const closeImageModal = useCallback(() => {
    setLightboxSrc(null);
  }, []);

  const dismissToast = useCallback(() => {
    window.clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  const showToast = useCallback((message: string, tone: "success" | "info" = "success") => {
    window.clearTimeout(toastTimerRef.current);
    const id = ++toastSeqRef.current;
    setToast({ id, message, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  }, []);

  const t = useCallback(
    (content: LocalizedText | undefined | null) => translateText(content, lang),
    [lang]
  );

  const d = useCallback(
    (key: string, fallback = "") => dictText(key, lang, fallback),
    [lang]
  );

  // Settings & stable action callbacks NEVER change when toast or lightbox toggles (0 full-tree re-renders!)
  const settingsValue = useMemo<PortfolioContextValue>(
    () => ({
      lang,
      theme,
      accent,
      toggleLang,
      setLang,
      toggleTheme,
      setAccent,
      openImageModal,
      closeImageModal,
      showToast,
      dismissToast,
      t,
      d,
    }),
    [lang, theme, accent, toggleLang, setLang, toggleTheme, setAccent, openImageModal, closeImageModal, showToast, dismissToast, t, d]
  );

  const lightboxValue = useMemo<LightboxContextValue>(
    () => ({
      lightboxSrc,
      openImageModal,
      closeImageModal,
    }),
    [lightboxSrc, openImageModal, closeImageModal]
  );

  const toastValue = useMemo<ToastContextValue>(
    () => ({
      toast,
      showToast,
      dismissToast,
    }),
    [toast, showToast, dismissToast]
  );

  return (
    <PortfolioContext.Provider value={settingsValue}>
      <LightboxContext.Provider value={lightboxValue}>
        <ToastContext.Provider value={toastValue}>{children}</ToastContext.Provider>
      </LightboxContext.Provider>
    </PortfolioContext.Provider>
  );
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used within a PortfolioProvider");
  }
  return ctx;
}

export function useLightbox(): LightboxContextValue {
  const ctx = useContext(LightboxContext);
  if (!ctx) {
    throw new Error("useLightbox must be used within a PortfolioProvider");
  }
  return ctx;
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a PortfolioProvider");
  }
  return ctx;
}

