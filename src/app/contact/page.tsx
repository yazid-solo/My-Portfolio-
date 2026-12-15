import type { Metadata } from "next";
import ContactClient from "@/components/contact/ContactClient";

export const metadata: Metadata = {
  title: "Contact",
  description: "Hubungi Muchamad Yazid Ardani untuk kolaborasi, diskusi teknologi, dan peluang magang.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Kontak · Muchamad Yazid Ardani",
    description: "Hubungi Yazid Ardani untuk diskusi kolaborasi proyek, peluang magang, atau sekedar berdiskusi teknologi.",
    url: "https://portfolio-yazid-ardani.vercel.app/contact",
  },
};

export default function ContactPage() {
  return <ContactClient />;
}

