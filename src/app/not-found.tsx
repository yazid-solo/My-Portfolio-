"use client";

import Link from "next/link";
import { usePortfolio } from "@/context/PortfolioContext";

export default function NotFound() {
  const { d } = usePortfolio();

  return (
    <main id="main-content" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <section className="section-pad" style={{ width: "100%", textAlign: "center", paddingTop: "calc(5rem + 68px)" }}>
        <div className="container" style={{ maxWidth: "600px" }}>
          <div
            className="reveal"
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "6rem",
              fontWeight: 800,
              color: "var(--accent)",
              lineHeight: 1,
              marginBottom: "1rem",
              textShadow: "0 0 30px rgba(var(--accent-rgb),0.5)",
            }}
          >
            404
          </div>

          <h1 className="reveal" style={{ fontSize: "2rem", fontWeight: 700, marginBottom: "1rem" }}>
            {d("err_404_title", "Halaman Tidak Ditemukan")}
          </h1>
          <p className="reveal" style={{ color: "var(--text-muted)", fontSize: "0.95rem", maxWidth: "420px", margin: "0 auto 2.5rem", lineHeight: 1.8 }}>
            {d(
              "err_404_desc",
              "Sepertinya halaman yang Anda cari sudah dipindahkan, dihapus, atau mungkin belum pernah ada."
            )}
          </p>

          <div
            className="glass-card reveal"
            style={{
              display: "inline-block",
              padding: "1rem 1.5rem",
              textAlign: "left",
              fontFamily: "var(--font-mono)",
              fontSize: "0.8rem",
              marginBottom: "2rem",
              borderLeft: "3px solid var(--accent)",
            }}
          >
            <div style={{ color: "var(--text-dim)", marginBottom: "0.4rem" }}>$ find page --name &quot;requested&quot;</div>
            <div style={{ color: "#ef4444" }}>Error: No matching file found</div>
            <div style={{ color: "var(--accent)" }}>→ Try navigating home instead</div>
          </div>

          <br />

          <div className="reveal" style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/" className="btn-primary">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              {d("err_404_home", "Kembali ke Beranda")}
            </Link>
            <Link href="/projects" className="btn-ghost">
              {d("err_404_projects", "Lihat Proyek")}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

