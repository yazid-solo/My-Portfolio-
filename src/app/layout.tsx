import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { PortfolioProvider } from "@/context/PortfolioContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LazyLightbox from "@/components/LazyLightbox";
import ClientEffects from "@/components/ClientEffects";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import { PROFILE, PROJECTS } from "@/data/profile";

const sora = localFont({
  src: "../fonts/Sora-Latin.woff2",
  weight: "300 800",
  variable: "--font-sora",
  display: "swap",
});

const dmSans = localFont({
  src: "../fonts/DMSans-Latin.woff2",
  weight: "300 700",
  variable: "--font-dm-sans",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "../fonts/JetBrainsMono-Latin.woff2",
  weight: "400 700",
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const SITE_URL = "https://portfolio-yazid-ardani.vercel.app";

export const viewport: Viewport = {
  themeColor: "#080d1a",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Portfolio Yazid · Muchamad Yazid Ardani",
    template: "Portfolio Yazid · %s",
  },
  description:
    "Portofolio Muchamad Yazid Ardani, Mahasiswa Informatika UNU Yogyakarta, Web Developer & UI/UX Enthusiast.",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/assets/favicon.svg",
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/`,
    title: "Portfolio Yazid · Muchamad Yazid Ardani",
    description:
      "Mahasiswa Informatika UNU Yogyakarta yang aktif membangun aplikasi web production-ready. Web Developer & UI/UX Enthusiast.",
    images: ["/assets/Foto_Profil/foto yazid.jpeg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Portfolio Yazid · Muchamad Yazid Ardani",
    description:
      "Mahasiswa Informatika UNU Yogyakarta yang aktif membangun aplikasi web production-ready.",
    images: ["/assets/Foto_Profil/foto yazid.jpeg"],
  },
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var t = localStorage.getItem('pf-theme') || 'dark';
    var a = localStorage.getItem('pf-accent') || 'cyan';
    var l = localStorage.getItem('portfolio_lang') || 'id';
    if (t === 'light') document.documentElement.classList.add('light');
    document.documentElement.setAttribute('data-accent', a);
    document.documentElement.lang = l;
  } catch (e) {}
})();
`;

const STRUCTURED_DATA_JSON = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: PROFILE.name,
      url: SITE_URL,
      image: `${SITE_URL}/assets/Foto_Profil/${encodeURIComponent("foto yazid.jpeg")}`,
      jobTitle: "Web Developer & UI/UX Enthusiast",
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Universitas Nahdlatul Ulama Yogyakarta",
      },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Sleman, DI Yogyakarta",
        addressCountry: "ID",
      },
      sameAs: [PROFILE.github, PROFILE.linkedin, PROFILE.instagram].filter(Boolean),
    },
    {
      "@type": "ItemList",
      "@id": `${SITE_URL}/projects#itemlist`,
      name: `Selected Projects — ${PROFILE.name}`,
      numberOfItems: PROJECTS.length,
      itemListElement: PROJECTS.slice(0, 10).map((proj, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "CreativeWork",
          name: typeof proj.title === "string" ? proj.title : proj.title.id,
          description: typeof proj.desc === "string" ? proj.desc : proj.desc.id,
          dateCreated: proj.year,
          url: proj.demo || proj.github || `${SITE_URL}/projects`,
          author: { "@id": `${SITE_URL}/#person` },
        },
      })),
    },
  ],
}).replace(/</g, "\\u003c");

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      data-accent="cyan"
      suppressHydrationWarning
      className={`${sora.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: STRUCTURED_DATA_JSON }}
        />
      </head>
      <body style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <a href="#main-content" className="skip-to-content">
          Lewati ke konten utama
        </a>
        <div id="global-4d-bg" />
        <PortfolioProvider>
          <SmoothScrollProvider>
            <Navbar />
            <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>{children}</div>
            <Footer />
            <LazyLightbox />
            <ClientEffects />
          </SmoothScrollProvider>
        </PortfolioProvider>
      </body>
    </html>
  );
}
