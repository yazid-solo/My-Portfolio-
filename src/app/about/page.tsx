import type { Metadata } from "next";
import AboutClient from "@/components/about/AboutClient";

export const metadata: Metadata = {
  title: "About",
  description:
    "Tentang Muchamad Yazid Ardani: latar belakang, pendidikan, organisasi, dan nilai-nilai yang saya pegang.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    type: "website",
    title: "Tentang Yazid · Muchamad Yazid Ardani",
    description:
      "Mahasiswa Teknik Informatika UNU Yogyakarta yang berfokus pada Web Development, API & Database, dan Rekayasa Perangkat Lunak.",
    url: "https://portfolio-yazid-ardani.vercel.app/about",
    images: [
      {
        url: "/assets/og-portfolio.png",
        width: 1200,
        height: 630,
        alt: "Tentang Muchamad Yazid Ardani",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tentang Yazid · Muchamad Yazid Ardani",
    description:
      "Mahasiswa Teknik Informatika UNU Yogyakarta yang berfokus pada Web Development, API & Database, dan Rekayasa Perangkat Lunak.",
    images: ["/assets/og-portfolio.png"],
  },
};

export default function AboutPage() {
  return <AboutClient />;
}

