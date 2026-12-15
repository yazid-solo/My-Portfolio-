# CREDITS & ATRIBUSI LISENSI — Portofolio Muchamad Yazid Ardani (v2.0 Next.js)

Dokumen ini mencatat secara transparan seluruh kerangka kerja, font, pustaka ikon, media ilustrasi latar, dan layanan pihak ketiga yang benar-benar digunakan dalam proyek ini beserta lisensinya.

---

## 1. Aset Orisinal Pemilik

Seluruh aset utama portofolio merupakan dokumentasi asli milik **Muchamad Yazid Ardani**:
- Foto profil resmi (`public/assets/Foto_Profil/`)
- Tangkapan layar proyek aplikasi web, desain UI/UX, dan karya grafis (`public/assets/Foto_Project/`)
- Dokumen CV resmi (`public/assets/CV/`)
- Gambar preview dan 27 dokumen PDF sertifikat pelatihan, kompetisi, serta kepengurusan organisasi (`public/assets/Foto-Sertifikat/` & `public/assets/Sertifikat/`)
- Foto dan logo institusi pendidikan/organisasi terkait (`public/assets/Foto_Instansi/` & `public/assets/Foto_Logo/`)

---

## 2. Kerangka Kerja & Pustaka Perangkat Lunak

| Pustaka | Versi | Lisensi | Kegunaan Utama |
|---|---|---|---|
| [Next.js](https://nextjs.org/) | `^16.0.0` | MIT License | App Router, Static Prerendering, Image & Font Optimization, Metadata/Sitemap |
| [React](https://react.dev/) & `react-dom` | `^19.0.0` | MIT License | Arsitektur komponen antarmuka pengguna |
| [TypeScript](https://www.typescriptlang.org/) | `^5.7.0` | Apache-2.0 | Validasi tipe statis ketat (*strict mode*) |
| [Tailwind CSS](https://tailwindcss.com/) & `@tailwindcss/postcss` | `^4.0.0` | MIT License | Sistem *theme* & *utility classes* terkompilasi via PostCSS |
| [GSAP](https://gsap.com/) (`gsap` + `ScrollTrigger`) | `^3.15.1` | Standard "No Charge" GSAP License | Master *animation ticker* & `ScrollTrigger.batch()` *viewport reveal* |
| [Lenis](https://lenis.darkroom.engineering/) | `^1.3.30` | MIT License | *Smooth wheel scroll* tersinkronisasi tunggal dengan `gsap.ticker` |
| [PostCSS](https://postcss.org/) | `^8.4.49` | MIT License | Pemrosesan stylesheet produksi |

---

## 3. Tipografi (Self-Hosted Variable WOFF2)

Seluruh font di-*host* secara lokal di `src/fonts/` melalui `next/font/local` dan berlisensi **SIL Open Font License 1.1 (OFL)** — bebas untuk penggunaan personal maupun komersial:

- **Sora** — https://fonts.google.com/specimen/Sora (SIL OFL 1.1)
- **DM Sans** — https://fonts.google.com/specimen/DM+Sans (SIL OFL 1.1)
- **JetBrains Mono** — https://fonts.google.com/specimen/JetBrains+Mono (SIL OFL 1.1)

---

## 4. Ikon Teknologi & Antarmuka

- **Devicon (via jsDelivr CDN):** https://devicon.dev/ — Lisensi **MIT** (ikon bahasa pemrograman, framework, dan database).
- **Simple Icons:** https://simpleicons.org/ — Lisensi **CC0 1.0 Universal** / pedoman merek masing-masing teknologi.
- **VectorLogoZone & Wikimedia Commons:** Logo resmi produk perangkat lunak sesuai ketentuan atribusi masing-masing pemegang merek.
- **SVG Ikon Antarmuka Inline (Feather / Heroicons style):** Lisensi **MIT** — https://heroicons.com/.
- **Animated Fluent Emojis (Microsoft):** Lisensi **MIT** — digunakan untuk aksen ikon *waving hand* pada bagian perkenalan halaman Tentang.

---

## 5. Ilustrasi Tekstur Latar (Unsplash)

Beberapa kartu kategori *skill* dan latar atmosferik seksi menggunakan foto tekstur teknologi/abstrak dari **Unsplash** (`images.unsplash.com`) di bawah [**Unsplash License**](https://unsplash.com/license) (bebas digunakan untuk proyek personal maupun komersial). Tidak ada foto Unsplash yang digunakan untuk memalsukan hasil proyek atau foto profil.

---

## 6. Layanan Eksternal Terintegrasi

- **Formspree (`formspree.io`):** Pengiriman pesan formulir kontak via HTTPS POST (dengan fallback otomatis ke klien `mailto:` pengguna).
- **Google Maps Embed (`google.com/maps/embed`):** Penampil peta lokasi domisili di Sleman, DI Yogyakarta sesuai [Google Maps Platform Terms of Service](https://cloud.google.com/maps-platform/terms).
- **Figma & Canva Embed:** Penampil prototipe interaktif asli pada modal detail proyek kategori UI/UX & Desain.

---

*Diperbarui untuk arsitektur Next.js v2.0*
