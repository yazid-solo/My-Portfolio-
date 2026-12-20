import type { Metadata } from "next";
import ContactClient from "@/components/contact/ContactClient";

export const metadata: Metadata = {
  title: "Contact",
  description: "Hubungi Muchamad Yazid Ardani untuk kolaborasi, diskusi teknologi, dan peluang magang.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    type: "website",
    title: "Kontak · Muchamad Yazid Ardani",
    description: "Hubungi Muchamad Yazid Ardani untuk diskusi kolaborasi proyek, peluang magang, atau sekadar bertukar pikiran soal teknologi.",
    url: "https://portfolio-yazid-ardani.vercel.app/contact",
    images: [
      {
        url: "/assets/og-portfolio.png",
        width: 1200,
        height: 630,
        alt: "Kontak Muchamad Yazid Ardani",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kontak · Muchamad Yazid Ardani",
    description: "Hubungi Muchamad Yazid Ardani untuk diskusi kolaborasi proyek, peluang magang, atau sekadar bertukar pikiran soal teknologi.",
    images: ["/assets/og-portfolio.png"],
  },
};

export default function ContactPage() {
  return <ContactClient />;
}

