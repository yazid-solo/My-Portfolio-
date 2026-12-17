"use client";

import Link from "next/link";
import { usePortfolio } from "@/context/PortfolioContext";

export default function RouteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { lang } = usePortfolio();

  return (
    <main
      id="main-content"
      style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}
    >
      <section
        className="section-pad"
        style={{ width: "100%", textAlign: "center", paddingTop: "calc(5rem + 68px)" }}
      >
        <div className="container" style={{ maxWidth: "600px" }}>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "4.5rem",
              fontWeight: 800,
              color: "var(--accent)",
              lineHeight: 1,
              marginBottom: "1rem",
              textShadow: "0 0 30px rgba(var(--accent-rgb),0.45)",
            }}
          >
            500
          </div>

          <h1 style={{ fontSize: "1.9rem", fontWeight: 700, marginBottom: "1rem" }}>
            {lang === "en" ? "Something Went Wrong" : "Terjadi Kendala Sementara"}
          </h1>
          <p
            style={{
              color: "var(--text-muted)",
              fontSize: "0.95rem",
              maxWidth: "440px",
              margin: "0 auto 2rem",
              lineHeight: 1.8,
            }}
          >
            {lang === "en"
              ? "An unexpected error occurred while rendering this page. Please try again or return to the homepage."
              : "Terjadi gangguan tak terduga saat memuat halaman ini. Silakan coba muat ulang atau kembali ke beranda."}
          </p>

          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
            <button type="button" onClick={() => reset()} className="btn-primary">
              {lang === "en" ? "Try Again" : "Coba Lagi"}
            </button>
            <Link href="/" className="btn-ghost">
              {lang === "en" ? "Back to Home" : "Kembali ke Beranda"}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
