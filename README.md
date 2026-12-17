# Portofolio Muchamad Yazid Ardani — Next.js Edition (v2.0)

Website portofolio personal & profesional multi-halaman dengan dukungan dwibahasa (**Indonesia / English**), tampilan **Signature Dark Mode** dengan 3 pilihan warna aksen dinamis (**Cyan / Violet / Emerald**), katalog proyek interaktif dengan pencarian berbasis relevansi, serta arsip sertifikasi resmi terverifikasi.  
Dibangun dengan **Next.js 16 (App Router) + React 19 + TypeScript (Strict) + Tailwind CSS v4**.

- **Live Production:** https://portfolio-yazid-ardani.vercel.app
- **Repository:** https://github.com/yazid-solo/My-Portfolio-

---

## Dokumen Acuan Proyek

| Dokumen | Fungsi Utama |
|---|---|
| [**`BLUEPRINT.md`**](./BLUEPRINT.md) | **Dokumen Acuan Utama** — spesifikasi arsitektur, prinsip anti-regresi, arah desain editorial, motion lifecycle, WCAG 2.1 AA, SEO teknis, dan keamanan web |
| [**`AGENTS.md`**](./AGENTS.md) | Konstitusi operasional wajib bagi AI Coding Agent + aturan terkelola resmi Next.js 16 |
| [**`CREDITS.md`**](./CREDITS.md) | Daftar atribusi jujur dan lisensi font, ikon, media latar, serta pustaka perangkat lunak |
| [**`CV_IMPROVEMENT_GUIDE.md`**](./CV_IMPROVEMENT_GUIDE.md) | Catatan panduan penulisan dan penyempurnaan dokumen CV pemilik |

---

## Tech Stack & Kapabilitas Teknis

- **Framework:** Next.js 16 (App Router, Static Prerendering, Dynamic `robots.ts` & `sitemap.ts`)
- **UI & Bahasa:** React 19 + TypeScript 5 (`strict: true`, `noUnusedLocals`, `noUnusedParameters`)
- **Styling:** Tailwind CSS v4 (`theme` + `utilities` layer) + Custom CSS Design System (`src/app/globals.css`)
- **Optimasi Gambar & Font:** `next/image` otomatis ke format **AVIF / WebP** + *Self-Hosted Variable Fonts* (`next/font/local` — Sora, DM Sans, JetBrains Mono dengan `display: "swap"`)
- **SEO & Structured Data:** Metadata per rute, Canonical URL, OpenGraph & Twitter Card, `/robots.txt`, `/sitemap.xml`, dan JSON-LD (`Person` + `ItemList` / `CreativeWork`)
- **Aksesibilitas & Keamanan:** Skip-to-main-content link, 1 `<h1>` semantik per halaman, *focus trap* & penutupan modal/drawer via `Escape` (`useModalA11y`), kontras WCAG 2.1 AA, target sentuh mobile `>= 44px`, HTTP Security Headers (`CSP`, `HSTS`, `COOP`, `CORP`, `nosniff`, `SAMEORIGIN`, `strict-origin-when-cross-origin`, `Permissions-Policy`, `poweredByHeader: false`), *sandbox* + allowlist iframe, validasi tautan eksternal (`rel="noopener noreferrer"`), serta proteksi formulir kontak (*honeypot* anti-bot, sanitasi karakter kontrol/anti-prompt & CSV formula injection, persistent cooldown, `AbortController` timeout, & *in-flight submit lock*)

---

## Struktur Direktori

```text
portfolio/
├── .github/workflows/ci.yml     ← Pipeline CI otomatis (typecheck, lint, & build)
├── BLUEPRINT.md                 ← Spesifikasi induk arsitektur, desain, motion, SEO & keamanan
├── AGENTS.md                    ← Panduan & batasan wajib AI Coding Agent
├── README.md                    ← Dokumentasi proyek & panduan operasional
├── CREDITS.md                   ← Atribusi lisensi font, ikon, media & pustaka
├── CV_IMPROVEMENT_GUIDE.md      ← Panduan editorial CV pemilik
├── next.config.ts               ← Konfigurasi AVIF/WebP, redirect .html lama & HTTP Security Headers
├── postcss.config.mjs
├── tsconfig.json
├── package.json
├── scripts/
│   └── lint-audit.mjs           ← Skrip audit kualitas kode, aset case-sensitive, a11y & keamanan
├── public/
│   └── assets/
│       ├── CV/                  ← File PDF CV Utama
│       ├── Foto-Sertifikat/     ← Gambar preview sertifikat (27 item)
│       ├── Foto_Instansi/       ← Foto kampus & sekolah
│       ├── Foto_Logo/           ← Ikon SVG tools & organisasi
│       ├── Foto_Profil/         ← Foto profil asli pemilik
│       ├── Foto_Project/        ← Tangkapan layar proyek asli
│       ├── Sertifikat/          ← File PDF sertifikat resmi terverifikasi
│       └── favicon.svg
└── src/
    ├── app/
    │   ├── layout.tsx           ← Root layout, metadata dasar, JSON-LD, Skip Link & theme init
    │   ├── globals.css          ← Tailwind v4 + seluruh style komponen
    │   ├── robots.ts            ← Generator /robots.txt
    │   ├── sitemap.ts           ← Generator /sitemap.xml
    │   ├── page.tsx             ← Beranda (/)
    │   ├── about/page.tsx       ← Tentang (/about)
    │   ├── projects/page.tsx    ← Proyek (/projects)
    │   ├── resume/page.tsx      ← Resume & Sertifikasi (/resume)
    │   ├── contact/page.tsx     ← Kontak (/contact)
    │   ├── error.tsx            ← Error boundary produksi aman (nol stack trace leak)
    │   ├── global-error.tsx     ← Root fallback error boundary
    │   └── not-found.tsx        ← Halaman Custom 404
    ├── components/              ← Komponen UI modular (Navbar, Footer, Icons, Hero, Carousel, Modal, dll.)
    ├── hooks/
    │   └── useModalA11y.ts      ← Hook terpusat untuk focus trap, Escape, & kunci scroll Lenis pada modal/drawer
    ├── context/
    │   └── PortfolioContext.tsx ← State tunggal Bahasa (ID/EN), Aksen (Cyan/Violet/Emerald), & Lightbox
    ├── data/
    │   ├── profile.ts           ← Sumber data tunggal: profil, 15 proyek, 16 pelatihan, 27 sertifikat
    │   └── i18n.ts              ← Kamus antarmuka dwibahasa (ID/EN)
    ├── fonts/                   ← Font lokal variable WOFF2 (Sora, DM Sans, JetBrains Mono)
    └── types/
        └── portfolio.ts         ← Kontrak tipe data TypeScript
```

---

## Cara Menjalankan di Lokal

> **Catatan Windows PowerShell:** Jika kebijakan eksekusi PowerShell memblokir `npm.ps1`, gunakan `npm.cmd` (atau jalankan sekali `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`).

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Jalankan server development:**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di browser.

3. **Jalankan Gerbang Verifikasi Wajib (Typecheck, Lint Audit, & Production Build):**
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   npm run start
   ```

---

## Cara Memperbarui Data & Konten (Tanpa Menyentuh Komponen UI)

Seluruh konten dipisahkan 100% ke lapisan data bertipe ketat di **`src/data/profile.ts`**:

1. **Data Pribadi, Pengalaman, Pendidikan & Pelatihan:** Perbarui objek `PROFILE`.
2. **Menambah Proyek Baru:** Tambahkan objek baru ke array `PROJECTS` di `src/data/profile.ts` dan simpan gambar preview asli di `public/assets/Foto_Project/` (gunakan path diawali `/assets/Foto_Project/...` dengan penulisan huruf besar/kecil yang persis sama).
3. **Menambah Sertifikat Baru:** Simpan gambar preview di `public/assets/Foto-Sertifikat/` dan file PDF resmi di `public/assets/Sertifikat/`, lalu tambahkan entri baru pada `PROFILE.certificates` di `src/data/profile.ts`.
4. **Verifikasi Otomatis:** Jalankan `npm run lint` untuk memastikan tidak ada salah ketik nama file (*case-sensitive*) atau tautan yang rusak sebelum melakukan *commit*.

---

*Dikembangkan oleh Muchamad Yazid Ardani*
