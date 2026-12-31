import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { PortfolioProvider } from "@/context/PortfolioContext";
import Navbar from "@/components/Navbar";
import MobileBottomNav from "@/components/MobileBottomNav";
import Footer from "@/components/Footer";
import BackToTopOrb from "@/components/BackToTopOrb";
import LazyLightbox from "@/components/LazyLightbox";
import LazyCommandPalette from "@/components/LazyCommandPalette";
import ToastHost from "@/components/ui/ToastHost";
import ClientEffects from "@/components/ClientEffects";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import RouteRobotCompanion from "@/components/RouteRobotCompanion";
import { PROFILE, PROJECTS } from "@/data/profile";
import { getProjectSlug } from "@/lib/projectSlug";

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
    "Portofolio Muchamad Yazid Ardani, Mahasiswa Semester 5 Teknik Informatika UNU Yogyakarta — Web & Backend Developer serta UI/UX.",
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
      "Mahasiswa Semester 5 Teknik Informatika UNU Yogyakarta dengan fokus pada Web Development, Backend REST API & Database, serta UI/UX.",
    images: [
      {
        url: "/assets/og-portfolio.png",
        width: 1200,
        height: 630,
        alt: "Portfolio Muchamad Yazid Ardani · Web & Backend Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Portfolio Yazid · Muchamad Yazid Ardani",
    description:
      "Mahasiswa Semester 5 Teknik Informatika UNU Yogyakarta dengan fokus Web Development, Backend API & Database, dan UI/UX.",
    images: ["/assets/og-portfolio.png"],
  },
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var allowedAccents = { cyan: 1, violet: 1, emerald: 1 };
    var allowedLangs = { id: 1, en: 1 };
    var rawA = localStorage.getItem('pf-accent');
    var rawL = localStorage.getItem('portfolio_lang');
    var a = allowedAccents[rawA] ? rawA : 'cyan';
    var l = allowedLangs[rawL] ? rawL : 'id';
    document.documentElement.classList.remove('light');
    document.documentElement.setAttribute('data-accent', a);
    document.documentElement.lang = l;
    if (window.location.pathname === '/' && (window.scrollY || 0) < 180) {
      document.documentElement.setAttribute('data-on-splash', 'true');
    }
  } catch (e) {}
})();
`;

const FEATURED_SCHEMA_PROJECTS = PROJECTS.slice(0, 10);

const STRUCTURED_DATA_JSON = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: PROFILE.name,
      url: SITE_URL,
      image: `${SITE_URL}/assets/Foto_Profil/foto-profile.png`,
      jobTitle: "Web & Backend Developer · UI/UX",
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
      name: `Selected Projects | ${PROFILE.name}`,
      numberOfItems: FEATURED_SCHEMA_PROJECTS.length,
      itemListElement: FEATURED_SCHEMA_PROJECTS.map((proj, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "CreativeWork",
          name: typeof proj.title === "string" ? proj.title : proj.title.id,
          description: typeof proj.desc === "string" ? proj.desc : proj.desc.id,
          dateCreated: proj.year,
          url: `${SITE_URL}/projects/${getProjectSlug(proj)}`,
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
      <body style={{ display: "flex", flexDirection: "column", minHeight: "100svh" }}>
        <a href="#main-content" className="skip-to-content">
          Lewati ke konten utama
        </a>
        <div id="global-4d-bg" />
        <PortfolioProvider>
          <SmoothScrollProvider>
            <Navbar />
            <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>{children}</div>
            <Footer />
            <MobileBottomNav />
            <RouteRobotCompanion />
            <BackToTopOrb />
            <LazyLightbox />
            <LazyCommandPalette />
            <ToastHost />
            <ClientEffects />
          </SmoothScrollProvider>
        </PortfolioProvider>
      </body>
    </html>
  );
}
