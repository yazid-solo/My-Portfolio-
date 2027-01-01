# BLUEPRINT — Dokumen Acuan Utama Arsitektur, Editorial UI, Performa & Keamanan

**Proyek:** Portofolio Pribadi & Profesional Muchamad Yazid Ardani  
**Klasifikasi Entitas:** `PRIBADI / PROFESIONAL` (*Personal & Engineering Case-Study Portfolio*)  
**URL Produksi:** https://portfolio-yazid-ardani.vercel.app  
**Repository:** https://github.com/yazid-solo/My-Portfolio-  
**Baseline Stack:** Next.js 16 (App Router) · React 19 · TypeScript 5 (Strict Mode) · Tailwind CSS v4 · Self-Hosted Variable Fonts (`next/font/local`)

---

## 1. Tujuan Dokumen & Hierarki Acuan

Dokumen ini adalah **konstitusi teknis dan desain tunggal (*Single Source of Architectural Truth*)** bagi pemilik proyek, kontributor, maupun AI Coding Agent yang bekerja di repositori ini.

Hierarki dokumen acuan di repositori ini:
1. **`BLUEPRINT.md` (Dokumen ini):** Spesifikasi induk arsitektur, arah desain editorial, standar motion, SEO, aksesibilitas, keamanan, dan gerbang verifikasi.
2. **`AGENTS.md`:** Aturan operasional wajib bagi AI Agent (termasuk blok terkelola resmi Next.js 16 + protokol eksekusi 2 tahap tanpa regresi).
3. **`README.md`:** Panduan ringkas instalasi, struktur proyek, perintah *build/lint/typecheck*, dan cara memperbarui data konten.
4. **`CREDITS.md`:** Daftar atribusi jujur dan lisensi seluruh aset pihak ketiga, font, ikon, serta pustaka perangkat lunak yang benar-benar digunakan.

---

## 2. Prinsip Keselamatan & Eksekusi Mutlak (Non-Negotiable)

### 2.1 Anti-Regresi Total
1. **DILARANG KERAS** menghapus, menyederhanakan secara sepihak, menulis ulang dari nol, atau menghilangkan halaman (`/`, `/about`, `/projects`, `/resume`, `/contact`, `not-found`), *section*, daftar 15 proyek nyata, 16 riwayat pelatihan, 27 sertifikat resmi beserta PDF-nya, sistem dwibahasa (ID/EN), pengalih tema/aksen, navigasi, maupun formulir kontak yang **SUDAH BENAR dan berfungsi**.
2. **DILARANG** menghapus atau melonggarkan pengecekan *typecheck*, *linter*, atau skrip audit agar build terlihat hijau secara semu.
3. Setiap perubahan besar wajib dikerjakan di *feature branch* terisolasi (mis. `feat/...` atau `fix/...`) dan diverifikasi penuh sebelum digabungkan ke `main`.

### 2.2 Verifikasi Referensi Sebelum Menghapus
Sebelum menghapus file, komponen, *helper*, *key* kamus `i18n.ts`, aturan CSS di `globals.css`, atau file aset di `public/assets/`:
- Wajib mengaudit referensi statis **dan** referensi dinamis (*template literal* seperti `` `abt_val${i + 1}_title` ``) di seluruh repositori.
- Dilarang keras menghapus file atau kode secara spekulatif.

### 2.3 Protokol Eksekusi 2 Tahap Berbasis Bukti
- **TAHAP 1 — DISCOVERY / AUDIT READ-ONLY:**
  1. Pelajari struktur folder, sumber data (`src/data/`), *routing* (`src/app/`), metadata SEO, aset media (`public/assets/`), performa *lifecycle*, dan konfigurasi keamanan (`next.config.ts`).
  2. Jalankan `npm run typecheck`, `npm run lint`, dan `npm run build` (jika dalam mode `AUDIT_*`).
  3. Klasifikasikan seluruh temuan menjadi `CRITICAL`, `HIGH`, `MEDIUM`, atau `LOW` lengkap dengan **path file, nomor baris, dampak nyata, dan rencana perbaikan minimal**.
  4. Jika pengguna meminta `AUDIT_ONLY`, berhenti setelah laporan Tahap 1 dan tunggu persetujuan sebelum mengedit kode.
- **TAHAP 2 — BUILD / SURGICAL FIX & RE-VERIFY:**
  1. Terapkan perbaikan secara modular dengan *diff* sekecil dan sebersih mungkin.
  2. Pastikan setiap komponen membaca data asli dari `src/data/profile.ts` & `src/data/i18n.ts`, serta menangani *loading state*, *empty state* (mis. hasil pencarian proyek kosong), dan *error/fallback state* secara natural.
  3. Pastikan setiap *error handler* (baik di klien maupun server/API) tidak pernah membocorkan *stack trace*, path internal server, atau kredensial/token rahasia ke pengguna.
  4. Jalankan ulang seluruh **Gerbang Verifikasi Wajib** (Bagian 9) dan tampilkan `git diff --stat`.

### 2.4 Kejujuran Konten & Lapisan Data Terstruktur
- **Larangan Data Fiktif:** Dilarang mengarang testimoni palsu (*"John Doe, CEO Acme"*), persentase keahlian semu (`HTML 98%`, `React 95%`), klaim angka pencapaian bohongan, logo klien fiktif, atau teks *Lorem Ipsum*.
- **Pemisahan Data 100%:** Seluruh konten profil, proyek, pengalaman, pendidikan, organisasi, pelatihan, dan sertifikat wajib berada di `src/data/profile.ts` (tervalidasi oleh tipe di `src/types/portfolio.ts`), sedangkan teks antarmuka dwibahasa berada di `src/data/i18n.ts`. Pemilik cukup memperbarui file data tanpa menyentuh logika komponen JSX.
- Jika suatu field data opsional belum tersedia (mis. proyek internal/desain yang tidak memiliki URL *live demo*), sediakan nilai kosong eksplisit (`demo: ""`) dan biarkan UI menyembunyikan tombol terkait secara jujur.

---

## 3. Arah Desain Editorial (`Crafted Signature Editorial`)

Karena proyek ini berstatus **`PRIBADI / PROFESIONAL`**, arah estetika dan penulisan mengikuti prinsip **Crafted Signature Editorial** dengan tetap menghormati aturan **Anti-Regresi Total** terhadap identitas visual yang telah disetujui pemilik:

### 3.1 Prinsip Anti-AI-Slop
1. **Bukti Nyata di Atas Klaim Kosong:** Keahlian wajib dibuktikan melalui studi kasus proyek nyata (15 proyek terverifikasi seperti *CatatResik*, *SiBuku*, *JogjaCourt*, *Warehouse-System*, dll.), repositori kode, prototipe desain, serta 27 dokumen PDF sertifikat resmi — **bukan** *progress bar* persentase arbitrer.
2. **Bahasa Manusiawi & Terukur:** Gunakan diksi yang jujur, spesifik, dan proporsional dengan kapasitas aktual (contoh: *Mahasiswa Informatika / Web Developer & UI/UX Enthusiast*, menjelaskan masalah nyata yang dipecahkan setiap proyek, tanpa hiperbola klise).
3. **Keterbacaan & Hierarki Tipografi:** Kombinasi font `Sora` (heading struktural), `DM Sans` (teks bacaan panjang dengan `line-height: 1.7–1.9`), dan `JetBrains Mono` (metadata teknis, tahun, tag teknologi, `tabular-nums` pada angka statistik). Dekorasi visual tidak boleh mengganggu kontras teks atau menghalangi interaksi klik.

### 3.2 Arsitektur Halaman & Studi Kasus
- **Rute Utama Aktif (Baseline v2.0):**
  - `/` — Beranda: Hero + pengantar peran nyata + sorotan kapabilitas inti + karusel proyek pilihan + teknologi/tools & ringkasan metrik faktual (`PROFILE.semester`, `PROJECTS.length`, `PROFILE.certificates.length`, `PROFILE.organization.length`, `PROFILE.training.length`).
  - `/about` — Tentang: Narasi latar belakang lintas disiplin, pendidikan, pengalaman organisasi, kemampuan bahasa, dan prinsip kerja.
  - `/projects` — Proyek: Katalog proyek lengkap dengan filter kategori (`Semua`, `Web Dev`, `UI Design`, `Mini Apps`), pencarian *real-time* (termasuk *empty state* bersih), dan modal detail interaktif (termasuk *embed* Figma/Canva).
  - `/resume` — Resume & Sertifikasi: Kartu CV dengan tombol unduh PDF resmi (`CV_Utama_MuchamadYazidArdani.pdf`), pengelompokan *skill & tools* jujur tanpa persentase palsu, pengalaman kerja, 16 pelatihan, 27 sertifikat (preview gambar teroptimasi + akses langsung PDF), dan riwayat akademik.
  - `/contact` — Kontak: Status ketersediaan, tautan langsung Email & WhatsApp, formulir kontak dwibahasa terproteksi, dan peta lokasi interaktif.
  - `/*.html` — Redirect permanen (`308`) dari URL versi lama (`/index.html`, `/about.html`, `/projects.html`, `/resume.html`, `/contact.html`) ke rute bersih App Router.
- **Standar Ekspansi Halaman Detail Studi Kasus (`/projects/[slug]` — Roadmap v2.1+):**
  - Setiap penambahan halaman detail proyek mandiri wajib menggunakan struktur naratif: **Konteks → Tantangan → Peran & Proses → Solusi Teknis/Desain → Dampak Nyata**, dilengkapi metadata OpenGraph unik dan navigasi ke studi kasus berikutnya.

---

## 4. Arsitektur Motion, Smooth Scroll & Keamanan Lifecycle

### 4.1 Aturan Arsitektur Motion & Performa Nol-Lag (Baseline Aktif Wajib)
Setiap penambahan animasi, efek, motion, atau komponen UI baru **WAJIB** mengikuti 5 pilar berikut tanpa pengecualian:
1. **Single Engine & Shared Bus (Nol Engine Duplikat):**
   - **DILARANG** membuat instance `Lenis` kedua, menambah `window.addEventListener("scroll" | "resize")` terpisah, atau membuat `new ResizeObserver(document.body)` baru. Gunakan satu `Lenis` global di `src/components/SmoothScrollProvider.tsx` (`useSmoothScroll()`) dan daftarkan efek baru ke bus terpusat `src/lib/scrollBus.ts` serta `src/lib/resizeBus.ts`.
   - **DILARANG** memasang library animasi/scroll berat tambahan (`gsap`, `framer-motion`/`motion`, `three`, `@studio-freight/lenis`) jika efek dapat dibuat native pure-GPU di atas modul `src/lib/` yang sudah ada (`parallaxScroll.ts`, `pinnedSections.ts`, `horizontalScroll.ts`, `stackingCards.ts`, `scrollReveal.ts`). Referensi eksternal (mis. 21st.dev atau video demo) hanya diambil desain/koreografinya lalu diadaptasi ke arsitektur bus tunggal ini.
   - **DILARANG** menggunakan CSS `scroll-behavior: smooth` atau JS `{ behavior: "smooth" }` (bentrok dengan Lenis dan diblokir otomatis oleh `scripts/lint-audit.mjs`).
2. **Pure GPU & Nol Forced Reflow:**
   - Animasi hanya boleh mengubah properti composited GPU (`transform: translate3d/scale`, `opacity`). **DILARANG** menganimasikan `width`, `height`, `top`, `left`, `right`, `bottom`, `margin`, `padding`, `background-position`, `box-shadow`, atau `filter` di dalam `@keyframes` maupun loop scroll.
   - **DILARANG** memakai `backdrop-filter: blur(...)` atau utilitas Tailwind berat (`blur-2xl`, `blur-3xl`, `backdrop-blur-*`) yang memicu *scroll jank* (divalidasi ketat oleh `scripts/lint-audit.mjs`).
   - Wajib memisahkan fase baca geometri DOM (*read pass*) dari fase tulis gaya/DOM (*write pass*) agar **0 forced synchronous reflow** saat scroll maupun re-measure; simpan *bounds* di cache dan perbarui hanya saat `resizeBus.ts` atau `portfolio:dom-updated` terpanggil.
3. **Zero Listener Leak & Event Delegation Terpusat:**
   - Efek interaksi pointer (`tilt`, `spotlight`, `magnetic`) wajib menggunakan *event delegation* terpusat di `src/components/ClientEffects.tsx` & `src/lib/` (dilarang memasang listener per-kartu berulang kali saat filter/bahasa berubah).
4. **Off-Screen Pause, Cleanup & Battery Safety (`IntersectionObserver`):**
   - Seluruh loop `requestAnimationFrame` berkelanjutan (seperti `FeaturedProjectsCarousel.tsx`, `RobotScene.tsx`, canvas hero, dan animasi ambien) wajib tetap mulus saat terlihat, menggunakan entri terbaru `IntersectionObserver` dengan `rootMargin` aman (`120px–320px`), otomatis *pause* saat keluar layar atau `document.hidden`, serta dibersihkan penuh (`cancelAnimationFrame`, `clearInterval`, `observer.disconnect()`, `MotionController.destroy()`) saat komponen *unmount*.
5. **Scroll Blocking, Reduced Motion & Responsivitas Laptop Pendek:**
   - Seluruh container *scroll* internal (`#mobile-menu`, `#project-modal`, `#global-image-modal`, bottom sheet) wajib menyertakan `data-lenis-prevent` dan mengunci scroll `document.body` saat terbuka.
   - Wajib mematuhi `prefers-reduced-motion: reduce` (`src/lib/motionGuards.ts`) serta menyediakan fallback sentuh ringan (*native scroll-snap*) untuk perangkat `pointer: coarse` / `hover: none`.
   - Setiap komponen motion/pin/horizontal wajib teruji rapi tanpa potongan kartu maupun tabrakan tombol melayang pada Mobile (`360px`), Laptop Windows Pendek (`1366×560`, `vh >= 480px`), dan Desktop (`1440px+`).

### 4.2 Spesifikasi Integrasi Studio Motion (`GSAP` + `ScrollTrigger` + `Lenis` — Standar Ekspansi)
Apabila mengimplementasikan *smooth scroll* global atau *editorial text reveal* berbasis GSAP & Lenis pada iterasi berikutnya, wajib mematuhi kontrak berikut tanpa pengecualian:
1. **`SmoothScrollProvider.tsx`:**
   - Inisialisasi **tepat 1 instance `Lenis`** di level klien.
   - Sinkronkan `lenis.on("scroll", ScrollTrigger.update)`.
   - Simpan fungsi *ticker* dalam referensi variabel tetap (`const update = (time: number) => lenis.raf(time * 1000)`), daftarkan dengan `gsap.ticker.add(update)` dan `gsap.ticker.lagSmoothing(0)`.
   - Pada *cleanup* `useEffect`, **wajib** mencabut referensi fungsi yang persis sama (`gsap.ticker.remove(update)`) lalu memanggil `lenis.destroy()`.
2. **`SplitWords.tsx` (Word/Line Reveal Ramah SEO & Screen Reader):**
   - Pasang `aria-label` berisi kalimat utuh asli pada elemen induk, dan `aria-hidden="true"` pada potongan `<span>` visual agar pembaca layar tidak mengeja kata terputus-putus.
   - Bungkus tiap baris/kata dengan mask `overflow-hidden`, animasikan `y: "100%" -> "0%"`, `opacity: 0 -> 1`, `ease: "power3.out"`, `ScrollTrigger` wajib `once: true`.
3. **Isolasi React Strict Mode & Keamanan `position: fixed`:**
   - Bungkus seluruh animasi GSAP di dalam `const ctx = gsap.context(() => { ... }, containerRef)` dengan `return () => ctx.revert()` agar tidak ada elemen yang pernah macet di `opacity: 0`.
   - Gunakan `clearProps: "transform"` setelah animasi kartu selesai agar tidak menciptakan *containing block* baru yang merusak elemen `position: fixed` / modal.
   - Panggil `ScrollTrigger.refresh()` setiap kali filter proyek (`/projects`) atau ekspansi daftar pelatihan/sertifikat (`/resume`) mengubah tinggi dokumen.
4. **Prioritas Above-the-Fold (LCP Optimal):**
   - Headline Hero, navigasi utama (`Navbar`), dan tombol CTA utama harus langsung tampil dan dapat diklik tanpa menunggu pengguna melakukan *scroll*.

---

## 5. Responsivitas, Aksesibilitas (WCAG 2.1 AA) & Performa (Lighthouse 95+)

### 5.1 Responsivitas Ketat (`360px` – `1440px+`)
- Seluruh halaman wajib bebas *horizontal overflow* (`document.documentElement.scrollWidth <= window.innerWidth`) pada lebar layar **`360px`**, **`390px`**, **`768px`**, **`1024px`**, **`1280px`**, **`1366×560`** (laptop Windows pendek), dan **`1440px+`**.
- Skala tipografi menggunakan `clamp(...)` proporsional tanpa teks bertumpuk atau tombol terpotong.
- Target sentuh interaktif di perangkat *mobile* minimal **`44px × 44px`**.
- Menu *mobile* (`#mobile-menu`), modal proyek (`#project-modal`), dan *lightbox* gambar (`#global-image-modal`) wajib dapat ditutup menggunakan tombol **`Escape`**.

### 5.2 Aksesibilitas (WCAG 2.1 AA)
- **Landmark Semantik:** `<header>` / `<nav>`, `<main id="main-content">`, `<section>`, `<footer>`, serta **tepat 1 elemen `<h1>` semantik per halaman**.
- **Skip Link & Focus Visible:** Tautan *Skip to main content* (`<a href="#main-content" class="skip-to-content">`) tersedia sebagai elemen fokus pertama bagi pengguna keyboard, disertai ring `:focus-visible` yang kontras jelas.
- **Teks Alternatif & Kontras:** Seluruh gambar bermakna wajib memiliki atribut `alt` deskriptif; ikon dekoratif murni diberi `aria-hidden="true"`. Rasio kontras teks utama minimal `4.5:1` di mode gelap maupun terang.

### 5.3 Core Web Vitals & Optimasi Media
- **Gambar (`next/image`):** Format modern otomatis (`image/avif`, `image/webp`), dimensi eksplisit `width`/`height` atau container berasio tetap (`fill` + `sizes`) demi menjaga **`CLS = 0`**, `preload` + `fetchPriority="high"` khusus gambar *above-the-fold* (standar Next.js 16), dan *lazy loading* untuk media di bawah *fold*.
- **Font Lokal (`next/font/local`):** Menggunakan file variable WOFF2 *self-hosted* di `src/fonts/` (`Sora-Latin.woff2`, `DMSans-Latin.woff2`, `JetBrainsMono-Latin.woff2`) dengan `display: "swap"` — nol ketergantungan jaringan eksternal ke Google Fonts saat build maupun runtime.

---

## 6. SEO Teknis, Open Graph & Keamanan Web

### 6.1 Standar SEO Produksi
- **Metadata & Canonical:** Setiap rute publik (`/`, `/about`, `/projects`, `/resume`, `/contact`) wajib mendefinisikan `title`, `description`, `alternates.canonical`, `openGraph`, dan `twitter` card yang akurat berbasis `metadataBase: new URL("https://portfolio-yazid-ardani.vercel.app")`.
- **Indexing Otomatis:** `src/app/robots.ts` dan `src/app/sitemap.ts` menghasilkan `/robots.txt` dan `/sitemap.xml` secara dinamis saat *build*.
- **Structured Data (JSON-LD):** Skema `Person` dan daftar karya `ItemList` / `CreativeWork` dirender dari sumber data `PROFILE` & `PROJECTS`, di-serialize aman menggunakan `JSON.stringify(data).replace(/</g, "\\u003c")`.

### 6.2 Keamanan Aplikasi, Link & Formulir Kontak
1. **HTTP Security & Caching Headers (`next.config.ts`):**
   - `poweredByHeader: false` (matikan fingerprinting `X-Powered-By`)
   - `Content-Security-Policy` (ketat: `default-src 'self'`, allowlist `img-src`/`connect-src`/`frame-src`, `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'self'`)
   - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: SAMEORIGIN` (mengizinkan preview PDF sertifikat internal dari origin yang sama sekaligus mencegah *clickjacking* lintas situs)
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Cross-Origin-Opener-Policy: same-origin-allow-popups`
   - `Cross-Origin-Resource-Policy: same-origin` (dan `cross-origin` + `Cache-Control: public, max-age=86400, stale-while-revalidate=604800` khusus `/assets/:path*`)
   - `Permissions-Policy: camera=(), microphone=(), geolocation=(), browsing-topics=()`
2. **Keamanan Formulir Kontak (`ContactClient.tsx`):**
   - Validasi wajib di sisi klien (dan wajib divalidasi ulang dengan skema ketat seperti Zod di Route Handler server apabila di masa depan menambahkan endpoint `/api/contact` dengan kredensial SMTP/API privat).
   - Sanitasi karakter baris baru pada field header (`name`, `email`, `subject`) untuk mencegah *email header injection*, pembatasan panjang karakter maksimum, field **honeypot anti-bot** tersembunyi (`website` / `_gotcha`), **rate-limit cooldown** antar pengiriman, serta *in-flight lock* (`disabled={sendingEmail}`) untuk mencegah *double-submit*.
   - **DILARANG** menyimpan kredensial SMTP, token privat, atau `.env` di kode klien maupun Git.
3. **Pencegahan XSS & Keamanan Tautan Eksternal:**
   - Dilarang menggunakan `eval()`, `new Function()`, atau menyuntikkan input pengguna/URL eksternal ke `dangerouslySetInnerHTML` / `innerHTML`.
   - Penggunaan `dangerouslySetInnerHTML` hanya diizinkan secara terbatas untuk JSON-LD yang telah di-*escape* (`\u003c`), skrip inisialisasi tema statis anti-FOUC di `layout.tsx`, atau markup statis internal tepercaya yang dikontrol penuh di repositori (dan secara bertahap diarahkan ke JSX murni pada komponen baru).
   - Seluruh tautan eksternal (`target="_blank"`) **wajib** memasang `rel="noopener noreferrer"` dan hanya menggunakan protokol aman (`https://`, `mailto:`, `tel:`, atau path aset lokal `/assets/...`).

---

## 7. Struktur Sumber Tunggal (DRY Codebase Map)

```text
portfolio/
├── BLUEPRINT.md                 ← Konstitusi arsitektur, desain, motion, SEO & keamanan
├── AGENTS.md                    ← Aturan AI Agent + blok terkelola resmi Next.js 16
├── README.md                    ← Dokumentasi proyek, perintah kerja & panduan update data
├── CREDITS.md                   ← Atribusi lisensi font, ikon, media & library aktual
├── next.config.ts               ← Optimasi gambar AVIF/WebP, redirect .html & Security Headers
├── scripts/
│   └── lint-audit.mjs           ← Gerbang audit statis: kode bersih, keamanan link, aset & a11y
├── public/
│   └── assets/                  ← 93 aset terverifikasi (CV, Foto_Profil, Foto_Project, Sertifikat PDF, dll.)
└── src/
    ├── app/
    │   ├── layout.tsx           ← Root layout, font WOFF2 lokal, JSON-LD, Skip Link, metadata dasar
    │   ├── globals.css          ← Tailwind v4 (theme + utilities) & sistem styling komponen
    │   ├── robots.ts            ← Generator /robots.txt
    │   ├── sitemap.ts           ← Generator /sitemap.xml
    │   ├── page.tsx             ← Beranda (/)
    │   ├── about/page.tsx       ← Tentang (/about)
    │   ├── projects/page.tsx    ← Proyek (/projects)
    │   ├── resume/page.tsx      ← Resume & Sertifikat (/resume)
    │   ├── contact/page.tsx     ← Kontak (/contact)
    │   ├── error.tsx            ← Error boundary produksi aman (nol kebocoran stack trace)
    │   ├── global-error.tsx     ← Root fallback boundary
    │   └── not-found.tsx        ← Halaman 404 kustom
    ├── components/              ← Komponen UI modular per domain halaman & layout global
    ├── hooks/
    │   └── useModalA11y.ts      ← Hook terpusat focus trap, Escape, & kunci scroll
    ├── context/
    │   └── PortfolioContext.tsx ← State tunggal Bahasa (ID/EN), Aksen (Cyan/Violet/Emerald), & Lightbox
    ├── data/
    │   ├── profile.ts           ← Sumber data tunggal: profil, 15 proyek, 16 pelatihan, 27 sertifikat
    │   └── i18n.ts              ← Kamus dwibahasa aktif (ID/EN) tanpa duplikasi
    ├── fonts/                   ← Variable WOFF2 lokal (Sora, DM Sans, JetBrains Mono)
    └── types/
        └── portfolio.ts         ← Kontrak tipe TypeScript ketat
```

---

## 8. Peta Status Baseline & Roadmap Pengembangan Terkendali

| Area | Status Baseline v2.0 (Saat Ini) | Roadmap Iterasi Berikutnya (v2.1+ Opsional) |
|---|---|---|
| **Framework & Tipe** | Next.js 16 App Router, React 19, TypeScript Strict (`0 error`) | Pertahankan strictness penuh (`noUnusedLocals`, `noUnusedParameters`) |
| **Konten & Kejujuran Data** | 100% terpusat di `src/data/profile.ts` (15 proyek asli, 27 PDF sertifikat terverifikasi) | Tambah studi kasus baru cukup lewat `src/data/profile.ts` |
| **Halaman Studi Kasus** | Katalog `/projects` + filter + pencarian + modal detail & embed Figma/Canva | Halaman rute dinamis `/projects/[slug]` dengan narasi 5 tahap studi kasus |
| **Motion & Scroll** | Single-loop `Lenis` (native `requestAnimationFrame`, `autoRaf: false`, `syncTouch: false`) + `ClientEffects` `IntersectionObserver` scroll-follow reveal + `visibilitychange` pause | Tambah komponen `SplitWords` per halaman detail `/projects/[slug]` (atau integrasi GSAP opsional bila animasi timeline kompleks diperlukan) |
| **SEO & Shareability** | Metadata unik + Canonical + OpenGraph/Twitter (`og:image` di semua 5 rute) + `robots.ts` + `sitemap.ts` + JSON-LD `Person` & `ItemList` | Tambah JSON-LD per halaman `/projects/[slug]` & OG Image dinamis (`opengraph-image.tsx`) |
| **Keamanan & A11y** | `CSP`, `HSTS`, `COOP`, `CORP`, `poweredByHeader: false`, Skip Link, 1 `<h1>`/rute, `useModalA11y` focus trap & `Escape` close, WCAG AA `>= 4.5:1`, target sentuh `>= 44px`, Honeypot + sanitasi anti-AI/CSV injection + persistent cooldown + `AbortController` | Endpoint server `/api/contact` dengan validasi Zod & *server-side rate limiting* berbasis IP |

---

## 9. Gerbang Verifikasi Wajib (Mandatory Verification Gates)

Tidak ada perubahan kode yang boleh dinyatakan selesai atau digabungkan ke `main` sebelum **seluruh 4 gerbang berikut lulus 100% dengan bukti output nyata**:

1. **TypeScript Strict Gate:**
   ```bash
   npm run typecheck
   ```
   *(Wajib `0 error` pada `tsc --noEmit`)*

2. **Code Quality, Asset, A11y & Security Lint Gate:**
   ```bash
   npm run lint
   ```
   *(Menjalankan `scripts/lint-audit.mjs` + pengecekan variabel tak terpakai, memastikan 0 `console.log`/`eval`, 100% `target="_blank"` memiliki `rel="noopener noreferrer"`, 100% path `/assets/...` cocok *case-sensitive* di `public/assets/`, 0 file `.env` bocor, dan struktur landmark `<main>` / `<h1>` valid)*

3. **Production Build & Static Route Gate:**
   ```bash
   npm run build
   ```
   *(Wajib `0 error`, memastikan `/`, `/about`, `/projects`, `/resume`, `/contact`, `/_not-found`, `/robots.txt`, dan `/sitemap.xml` terbangun bersih)*

4. **Runtime, Responsiveness & Clean Diff Gate:**
   - Uji rute publik, redirect permanen `/*.html` (`308`), dan pemuatan media/PDF (`0` broken link / `404`).
   - Verifikasi tampilan responsif pada lebar `360px` hingga `1440px+` tanpa *horizontal overflow*.
   - Periksa kebersihan pohon Git melalui `git status` dan `git diff --stat`.

