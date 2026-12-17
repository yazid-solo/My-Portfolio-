"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id" data-accent="cyan">
      <body
        style={{
          margin: 0,
          minHeight: "100svh",
          background: "#080d1a",
          color: "#f1f5f9",
          fontFamily: "system-ui, -apple-system, sans-serif",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <main id="main-content" style={{ maxWidth: "480px" }}>
          <div
            style={{
              fontFamily: "ui-monospace, SFMono-Regular, monospace",
              fontSize: "3.5rem",
              fontWeight: 800,
              color: "#00d4ff",
              marginBottom: "0.75rem",
            }}
          >
            500
          </div>
          <h1 style={{ fontSize: "1.65rem", fontWeight: 700, margin: "0 0 0.75rem" }}>
            Terjadi Kendala Sementara
          </h1>
          <p style={{ color: "#94a3b8", lineHeight: 1.7, margin: "0 0 1.75rem", fontSize: "0.95rem" }}>
            Halaman tidak dapat dimuat saat ini. Silakan muat ulang untuk melanjutkan.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              background: "#00d4ff",
              color: "#04111f",
              border: 0,
              borderRadius: "10px",
              padding: "0.75rem 1.5rem",
              fontWeight: 700,
              fontSize: "0.9rem",
              cursor: "pointer",
            }}
          >
            Muat Ulang
          </button>
        </main>
      </body>
    </html>
  );
}
