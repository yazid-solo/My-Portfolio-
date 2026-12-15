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
    title: "Tentang Yazid · Muchamad Yazid Ardani",
    description:
      "Mahasiswa Informatika UNU Yogyakarta dengan fokus mendalam pada Web Development, API & Database, dan Rekayasa Perangkat Lunak.",
    url: "https://portfolio-yazid-ardani.vercel.app/about",
  },
};

export default function AboutPage() {
  return <AboutClient />;
}

