# Portofolio Muchamad Yazid Ardani — Next.js Edition

Website portofolio personal multi-halaman modern, dwibahasa (ID/EN), dengan dukungan tema gelap/terang dan pilihan warna aksen dinamis.  
Dibangun dengan **Next.js (App Router) + React + TypeScript + Tailwind CSS**.

---

## Tech Stack Utama

- **Framework:** Next.js 16 (App Router, Static Prerendering & Image Optimization AVIF/WebP)
- **UI Library:** React 19
- **Language:** TypeScript (Strict Mode)
- **Styling:** Tailwind CSS v4 + Custom 3D/4D CSS Design System (`globals.css`)
- **Fonts:** Self-hosted Variable WOFF2 (`next/font/local` — Sora, DM Sans, JetBrains Mono)

---

## Struktur Proyek

```text
portfolio/
├── public/
│   └── assets/
│       ├── CV/                  ← File PDF CV Utama
│       ├── Foto-Sertifikat/     ← Gambar preview sertifikat (27 item)
│       ├── Foto_Instansi/       ← Foto kampus & sekolah
│       ├── Foto_Logo/           ← Ikon SVG tools & organisasi
│       ├── Foto_Profil/         ← Foto profil
│       ├── Foto_Project/        ← Gambar preview project
│       ├── Sertifikat/          ← File PDF sertifikat resmi
│       └── favicon.svg
├── src/
│   ├── app/
│   │   ├── layout.tsx           ← Root layout, metadata SEO, theme init script
│   │   ├── globals.css          ← Tailwind v4 + seluruh style desain kustom
│   │   ├── page.tsx             ← Halaman Beranda (/)
│   │   ├── about/page.tsx       ← Halaman Tentang (/about)
│   │   ├── projects/page.tsx    ← Halaman Proyek (/projects)
│   │   ├── resume/page.tsx      ← Halaman Resume & Sertifikat (/resume)
│   │   ├── contact/page.tsx     ← Halaman Kontak (/contact)
│   │   └── not-found.tsx        ← Halaman Custom 404
│   ├── components/              ← Komponen React modular (Navbar, Footer, Hero, Carousel, dll.)
│   ├── context/
│   │   └── PortfolioContext.tsx ← State global Bahasa (ID/EN), Tema, Aksen, & Lightbox
│   ├── data/
│   │   ├── profile.ts           ← Pusat seluruh data profil, project, & sertifikat
│   │   └── i18n.ts              ← Kamus terjemahan dwibahasa (ID/EN)
│   ├── fonts/                   ← Font lokal WOFF2 (Sora, DM Sans, JetBrains Mono)
│   └── types/
│       └── portfolio.ts         ← Definisi tipe TypeScript
├── next.config.ts               ← Konfigurasi optimasi gambar & redirect URL .html lama
├── postcss.config.mjs
├── tsconfig.json
└── package.json
```

---

## Cara Menjalankan di Lokal

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Jalankan server development:**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di browser.

3. **Cek TypeScript & Build Production:**
   ```bash
   npm run typecheck
   npm run build
   npm run start
   ```

---

## Cara Update Data & Konten

Seluruh data terpusat dan tervalidasi dengan TypeScript di **`src/data/profile.ts`**:
- **`PROFILE`**: Data pribadi, bio, statistik, skill, pengalaman, pendidikan, pelatihan, dan daftar sertifikat (`certificates`).
- **`PROJECTS`**: Daftar proyek beserta kategori (`web`, `ui`, `mini`), deskripsi ID/EN, fitur, link demo, link GitHub/Figma/Canva, dan path gambar (`/assets/Foto_Project/...`).

---

*Dibuat oleh Muchamad Yazid Ardani*
