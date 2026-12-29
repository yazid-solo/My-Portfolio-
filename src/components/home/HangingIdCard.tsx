"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { PROFILE } from "@/data/profile";
import { usePortfolio } from "@/context/PortfolioContext";
import QrCodeSvg from "@/components/ui/QrCodeSvg";
import CopyButton from "@/components/ui/CopyButton";

type QrTargetKey = "linkedin" | "whatsapp";

const QR_TARGETS: Record<
  QrTargetKey,
  {
    label: string;
    url: string;
    display: string;
    hintId: string;
    hintEn: string;
  }
> = {
  linkedin: {
    label: "LinkedIn",
    url: PROFILE.linkedin,
    display: "linkedin.com/in/muchamad-yazid-ardani",
    hintId: "Pindai untuk profil LinkedIn",
    hintEn: "Scan for LinkedIn profile",
  },
  whatsapp: {
    label: "WhatsApp",
    url: PROFILE.whatsapp,
    display: PROFILE.phone,
    hintId: "Pindai untuk chat WhatsApp",
    hintEn: "Scan for WhatsApp chat",
  },
};

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export default function HangingIdCard() {
  const { t } = usePortfolio();
  const [flipped, setFlipped] = useState(false);
  const [qrTarget, setQrTarget] = useState<QrTargetKey>("linkedin");
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const pendulumRef = useRef<HTMLDivElement>(null);
  const cardTiltRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const flippedRef = useRef(false);

  useEffect(() => {
    flippedRef.current = flipped;
  }, [flipped]);

  // Lightweight desktop spring-pendulum drag & 3D tilt physics (0% idle CPU when settled, never hijacks touch scroll)
  useEffect(() => {
    const container = containerRef.current;
    const pendulum = pendulumRef.current;
    const cardTilt = cardTiltRef.current;
    const glare = glareRef.current;
    if (!container || !pendulum || !cardTilt) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (prefersReduced || !isFinePointer) return;

    // Spring state for pendulum swing (dx, dy, angleZ) and 3D tilt (rx, ry)
    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let rotZ = 0;
    let vRotZ = 0;
    let rx = 0;
    let ry = 0;
    let tx = 0;
    let ty = 0;
    let tRotZ = 0;
    let trx = 0;
    let try_ = 0;
    let gx = 0;
    let gy = 0;
    let tgx = 0;
    let tgy = 0;
    let glareAlpha = 0;
    let tGlareAlpha = 0;

    let dragging = false;
    let dragMoved = false;
    let startClientX = 0;
    let startClientY = 0;
    let activePointerId: number | null = null;
    let rafId: number | null = null;
    let lastTime = 0;

    const applyTransforms = () => {
      if (Math.abs(x) < 0.03 && Math.abs(y) < 0.03 && Math.abs(rotZ) < 0.02 && !dragging) {
        pendulum.style.transform = "";
      } else {
        pendulum.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotateZ(${rotZ.toFixed(2)}deg)`;
      }

      if (Math.abs(rx) < 0.02 && Math.abs(ry) < 0.02 && !dragging) {
        cardTilt.style.transform = "";
      } else {
        cardTilt.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      }

      if (glare) {
        if (glareAlpha < 0.008) {
          glare.style.opacity = "0";
        } else {
          glare.style.opacity = glareAlpha.toFixed(3);
          glare.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0) rotate(-22deg)`;
        }
      }
    };

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = null;
        return;
      }
      if (lastTime === 0) lastTime = now;
      const dt = Math.min(Math.max(now - lastTime, 1), 42) / 1000;
      lastTime = now;

      if (dragging) {
        const follow = 1 - Math.exp(-26 * dt);
        const prevX = x;
        const prevY = y;
        const prevRotZ = rotZ;
        x += (tx - x) * follow;
        y += (ty - y) * follow;
        rotZ += (tRotZ - rotZ) * follow;
        vx = (x - prevX) / Math.max(dt, 0.008);
        vy = (y - prevY) / Math.max(dt, 0.008);
        vRotZ = (rotZ - prevRotZ) / Math.max(dt, 0.008);
      } else {
        // Underdamped spring-pendulum rebound for realistic lanyard weight
        const kPos = 128;
        const cPos = 10.5;
        const ax = -kPos * x - cPos * vx;
        const ay = -kPos * y - cPos * vy;
        vx += ax * dt;
        vy += ay * dt;
        x += vx * dt;
        y += vy * dt;

        const kAng = 96;
        const cAng = 7.4;
        const aRot = -kAng * rotZ - cAng * vRotZ + vx * 0.045;
        vRotZ += aRot * dt;
        rotZ += vRotZ * dt;
      }

      const tiltFollow = 1 - Math.exp(-14 * dt);
      rx += (trx - rx) * tiltFollow;
      ry += (try_ - ry) * tiltFollow;
      gx += (tgx - gx) * tiltFollow;
      gy += (tgy - gy) * tiltFollow;
      glareAlpha += (tGlareAlpha - glareAlpha) * tiltFollow;

      applyTransforms();

      const settled =
        !dragging &&
        Math.abs(x) < 0.05 &&
        Math.abs(y) < 0.05 &&
        Math.abs(vx) < 0.35 &&
        Math.abs(vy) < 0.35 &&
        Math.abs(rotZ) < 0.04 &&
        Math.abs(vRotZ) < 0.25 &&
        Math.abs(rx - trx) < 0.04 &&
        Math.abs(ry - try_) < 0.04 &&
        Math.abs(glareAlpha - tGlareAlpha) < 0.008;

      if (settled) {
        x = 0;
        y = 0;
        vx = 0;
        vy = 0;
        rotZ = 0;
        vRotZ = 0;
        rx = trx;
        ry = try_;
        glareAlpha = tGlareAlpha;
        applyTransforms();
        rafId = null;
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (rafId === null && !document.hidden) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, [data-no-drag]")) return;

      dragging = true;
      dragMoved = false;
      activePointerId = e.pointerId;
      startClientX = e.clientX;
      startClientY = e.clientY;
      setIsDragging(true);
      try {
        cardTilt.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic events without active pointer capture
      }
      wake();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;

      if (dragging && e.pointerId === activePointerId) {
        const dx = e.clientX - startClientX;
        const dy = e.clientY - startClientY;
        if (Math.hypot(dx, dy) > 6) dragMoved = true;

        // Soft rubber resistance as card pulls away from natural hanging axis
        tx = clamp(dx * 0.56, -54, 54);
        ty = clamp(dy * 0.42, -14, 34);
        tRotZ = clamp(-tx * 0.28, -16, 16);
        try_ = clamp(tx * 0.26, -15, 15);
        trx = clamp(-ty * 0.28, -10, 10);
        tgx = tx * 1.1;
        tgy = ty * 0.9;
        tGlareAlpha = 0.26;
        wake();
        return;
      }

      // Gentle 3D specular hover tilt (attenuated when back QR side is active so QR stays effortless to scan)
      const rect = cardTilt.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      const ny = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      const scale = flippedRef.current ? 0.35 : 1;
      trx = -ny * 8.5 * scale;
      try_ = nx * 10.5 * scale;
      tgx = nx * 64;
      tgy = ny * 54;
      tGlareAlpha = flippedRef.current ? 0.1 : 0.24;
      wake();
    };

    const endDrag = (e: PointerEvent, allowFlip: boolean) => {
      if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      dragging = false;
      activePointerId = null;
      setIsDragging(false);
      tx = 0;
      ty = 0;
      tRotZ = 0;
      try {
        if (cardTilt.hasPointerCapture(e.pointerId)) {
          cardTilt.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors on synthetic events
      }
      if (allowFlip && !dragMoved) {
        setFlipped((prev) => !prev);
      }
      wake();
    };

    const onPointerUp = (e: PointerEvent) => endDrag(e, true);
    const onPointerCancel = (e: PointerEvent) => endDrag(e, false);

    const onPointerLeave = (e: PointerEvent) => {
      if (dragging || e.pointerType !== "mouse") return;
      trx = 0;
      try_ = 0;
      tgx = 0;
      tgy = 0;
      tGlareAlpha = 0;
      wake();
    };

    const onVisibility = () => {
      if (document.hidden && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    cardTilt.addEventListener("pointerdown", onPointerDown);
    cardTilt.addEventListener("pointermove", onPointerMove);
    cardTilt.addEventListener("pointerup", onPointerUp);
    cardTilt.addEventListener("pointercancel", onPointerCancel);
    cardTilt.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      cardTilt.removeEventListener("pointerdown", onPointerDown);
      cardTilt.removeEventListener("pointermove", onPointerMove);
      cardTilt.removeEventListener("pointerup", onPointerUp);
      cardTilt.removeEventListener("pointercancel", onPointerCancel);
      cardTilt.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      pendulum.style.transform = "";
      cardTilt.style.transform = "";
    };
  }, []);

  const activeQr = QR_TARGETS[qrTarget];

  const handleCardSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest("a, button, [data-no-drag]")) return;
    // Desktop mouse clicks are handled cleanly after drag-threshold detection in pointerup;
    // handle touch/pen taps cleanly here without interfering with vertical scroll.
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    setFlipped((prev) => !prev);
  };

  return (
    <div
      ref={containerRef}
      className={`hanging-container hero-hanging-container ${isDragging ? "is-dragging" : ""} ${flipped ? "is-flipped" : ""}`.trim()}
      data-parallax="0.04"
      data-parallax-max="10"
      data-parallax-origin="top"
      data-parallax-scope="section"
      data-parallax-desktop=""
    >
      {/* Brushed Titanium Wall Anchor Pin */}
      <div className="lanyard-anchor hero-lanyard-anchor" aria-hidden="true">
        <div className="lanyard-pin-shadow" />
        <div className="lanyard-pin-cap">
          <div className="lanyard-pin-specular" />
        </div>
        <div className="lanyard-pin-loop" />
      </div>

      {/* Outer idle drop & breeze sway shell */}
      <div className="hanging-element hero-hanging-el">
        {/* Interactive spring-pendulum wrapper (drag swing pivots cleanly from the top anchor) */}
        <div ref={pendulumRef} className="id-pendulum-rig">
          {/* Woven Nylon Lanyard Ribbon */}
          <div className="lanyard hero-lanyard-straps" aria-hidden="true">
            <div className="lanyard-ribbon lanyard-ribbon-left" />
            <div className="lanyard-ribbon lanyard-ribbon-right" />
            <span className="lanyard-woven-tag">YAZID · DEV</span>
          </div>

          {/* Brushed Titanium Swivel Lobster Clasp & Leather Strap Tab */}
          <div className="id-clip-container" aria-hidden="true">
            <div className="id-clip-ring" />
            <div className="id-clip-body">
              <div className="id-clip-shine" />
              <div className="id-clip-slot" />
            </div>
            <div className="id-clip-strap-tab">
              <div className="id-clip-rivet" />
            </div>
          </div>

          {/* 3D Tilt & Flip Polycarbonate ID Card */}
          <div
            ref={cardTiltRef}
            className="hero-id-card-tilt"
            onClick={handleCardSurfaceClick}
          >
            <div className={`id-card-flipper ${flipped ? "is-flipped" : ""}`.trim()}>
              {/* ===================== FRONT FACE ===================== */}
              <div
                className="hero-id-card id-card-face id-card-front"
                aria-hidden={flipped}
              >
                {/* Dynamic specular sheen reacting to 3D tilt/drag */}
                <div ref={glareRef} className="id-card-dynamic-glare" aria-hidden="true" />
                {/* Punch slot eyelet */}
                <div className="id-card-punch-slot" aria-hidden="true">
                  <div className="id-card-punch-inner" />
                </div>

                {/* Micro Credential Header */}
                <div className="id-card-meta-bar">
                  <span className="id-card-meta-org">UNU YOGYAKARTA</span>
                  <span className="id-card-meta-code">ID · 2026</span>
                </div>

                {/* Portrait Frame */}
                <div className="id-card-portrait-frame">
                  <Image
                    id="hero-photo"
                    src="/assets/Foto_Profil/foto-profile.png"
                    alt="Muchamad Yazid Ardani"
                    fill
                    preload
                    fetchPriority="high"
                    sizes="320px"
                    style={{ objectFit: "cover", transition: "transform 0.6s var(--ease)" }}
                  />
                  <div className="id-card-portrait-border" aria-hidden="true" />
                  <div className="id-card-portrait-scrim" aria-hidden="true" />

                  <div className="id-card-front-overlay">
                    <span className="id-card-status-chip">
                      <span className="id-card-status-dot" aria-hidden="true" />
                      Open to Work
                    </span>
                    <div className="id-card-role-row">
                      <div className="id-card-role-title">
                        Informatics
                        <br />
                        <span style={{ color: "var(--accent)" }}>Web Dev</span>
                      </div>
                      <button
                        type="button"
                        className="id-card-flip-btn"
                        aria-pressed={flipped}
                        tabIndex={flipped ? -1 : 0}
                        aria-label={t({
                          id: "Balik kartu ID untuk melihat QR code",
                          en: "Flip ID card to view scannable QR code",
                        })}
                        onClick={(e) => {
                          e.stopPropagation();
                          setFlipped(true);
                        }}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <rect x="3" y="3" width="7" height="7" rx="1" />
                          <rect x="14" y="3" width="7" height="7" rx="1" />
                          <rect x="3" y="14" width="7" height="7" rx="1" />
                          <path d="M14 14h3v3h-3zM19 14h2v2M14 19h2v2M19 19h2v2" />
                        </svg>
                        <span>QR</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* ===================== BACK FACE (GENUINE QR PASS) ===================== */}
              <div
                className="hero-id-card id-card-face id-card-back"
                aria-hidden={!flipped}
              >
                <div className="id-card-punch-slot" aria-hidden="true">
                  <div className="id-card-punch-inner" />
                </div>

                <div className="id-card-meta-bar">
                  <span className="id-card-meta-org">
                    {t({ id: "PAS DIGITAL", en: "DIGITAL PASS" })}
                  </span>
                  <span className="id-card-meta-code">YOGYAKARTA · ID</span>
                </div>

                <div className="id-card-back-body">
                  {/* Switch between scannable LinkedIn & WhatsApp QR codes */}
                  <div
                    className="id-qr-tabs"
                    role="tablist"
                    aria-label={t({ id: "Pilih tujuan QR code", en: "Select QR code destination" })}
                    data-no-drag=""
                  >
                    {(["linkedin", "whatsapp"] as QrTargetKey[]).map((key) => {
                      const active = qrTarget === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          tabIndex={flipped ? 0 : -1}
                          className={`id-qr-tab ${active ? "active" : ""}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setQrTarget(key);
                          }}
                        >
                          {QR_TARGETS[key].label}
                        </button>
                      );
                    })}
                  </div>

                  {/* High-Contrast Scannable QR Plate */}
                  <div className="id-qr-plate" data-no-drag="">
                    <QrCodeSvg
                      value={activeQr.url}
                      label={t({
                        id: `Kode QR ${activeQr.label} Muchamad Yazid Ardani`,
                        en: `Scannable ${activeQr.label} QR code for Muchamad Yazid Ardani`,
                      })}
                    />
                  </div>

                  <p className="id-qr-caption">
                    {t({ id: activeQr.hintId, en: activeQr.hintEn })}
                  </p>

                  {/* Credential Summary */}
                  <div className="id-back-identity">
                    <div className="id-back-name">{PROFILE.name}</div>
                    <div className="id-back-sub">
                      {PROFILE.major} · Sem. {PROFILE.semester}
                    </div>
                  </div>

                  {/* Quick Actions Row */}
                  <div className="id-back-actions" data-no-drag="">
                    <a
                      href={activeQr.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={flipped ? 0 : -1}
                      className="id-back-link-btn"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span>{t({ id: `Buka ${activeQr.label}`, en: `Open ${activeQr.label}` })}</span>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                        <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                        <polyline points="15 3 21 3 21 9" />
                        <line x1="10" y1="14" x2="21" y2="3" />
                      </svg>
                    </a>
                    <div
                      onClick={(e) => e.stopPropagation()}
                      style={{ display: "inline-flex" }}
                    >
                      <CopyButton
                        value={activeQr.url}
                        tabIndex={flipped ? 0 : -1}
                        toastMessage={t({
                          id: `Tautan ${activeQr.label} tersalin`,
                          en: `${activeQr.label} link copied`,
                        })}
                        ariaLabel={t({
                          id: `Salin tautan ${activeQr.label}`,
                          en: `Copy ${activeQr.label} link`,
                        })}
                        className="id-back-copy-btn"
                      />
                    </div>
                    <button
                      type="button"
                      className="id-card-flip-btn is-back"
                      aria-pressed={flipped}
                      tabIndex={flipped ? 0 : -1}
                      aria-label={t({
                        id: "Balik kartu ID ke sisi depan",
                        en: "Flip ID card back to front",
                      })}
                      onClick={(e) => {
                        e.stopPropagation();
                        setFlipped(false);
                      }}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                        <path d="M3 3v5h5" />
                      </svg>
                      <span>{t({ id: "Depan", en: "Front" })}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle interactive affordance caption beneath ID Card */}
      <div className="id-card-interaction-cue" aria-hidden="true">
        <span className="id-cue-desktop">
          {flipped
            ? t({ id: "Klik kartu untuk kembali ke depan", en: "Click card to return to front" })
            : t({ id: "Tarik untuk ayun · Klik untuk balik QR", en: "Drag to swing · Click to flip QR" })}
        </span>
        <span className="id-cue-mobile">
          {flipped
            ? t({ id: "Ketuk untuk kembali ke depan", en: "Tap to return to front" })
            : t({ id: "Ketuk kartu untuk lihat QR", en: "Tap card to reveal QR" })}
        </span>
      </div>
    </div>
  );
}
