import type { Metadata } from "next";
import ResumeClient from "@/components/resume/ResumeClient";

export const metadata: Metadata = {
  title: "Resume",
  description: "Resume Muchamad Yazid Ardani: keterampilan teknis, pengalaman kerja & magang, pelatihan, dan 27 sertifikat terverifikasi.",
  alternates: {
    canonical: "/resume",
  },
  openGraph: {
    type: "website",
    title: "Resume · Muchamad Yazid Ardani",
    description:
      "Resume Muchamad Yazid Ardani, Mahasiswa Teknik Informatika dengan keterampilan Web Development, API & Database, UI/UX, dan 27 sertifikat terverifikasi.",
    url: "https://portfolio-yazid-ardani.vercel.app/resume",
    images: [
      {
        url: "/assets/og-portfolio.png",
        width: 1200,
        height: 630,
        alt: "Resume Muchamad Yazid Ardani",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Resume · Muchamad Yazid Ardani",
    description:
      "Resume Muchamad Yazid Ardani, Mahasiswa Teknik Informatika dengan keterampilan Web Development, API & Database, UI/UX, dan 27 sertifikat terverifikasi.",
    images: ["/assets/og-portfolio.png"],
  },
};

export default function ResumePage() {
  return <ResumeClient />;
}

