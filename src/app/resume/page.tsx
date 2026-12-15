import type { Metadata } from "next";
import ResumeClient from "@/components/resume/ResumeClient";

export const metadata: Metadata = {
  title: "Resume",
  description: "Resume Muchamad Yazid Ardani: skill, pengalaman kerja, pelatihan, dan 27+ sertifikat.",
  alternates: {
    canonical: "/resume",
  },
  openGraph: {
    type: "website",
    title: "Resume · Muchamad Yazid Ardani",
    description:
      "Resume profesional Yazid Ardani, seorang web developer dengan keahlian Web Development, API & Database, UI/UX, serta 27+ sertifikat.",
    url: "https://portfolio-yazid-ardani.vercel.app/resume",
    images: ["/assets/Foto_Profil/foto-profile.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Resume · Muchamad Yazid Ardani",
    description:
      "Resume profesional Yazid Ardani, seorang web developer dengan keahlian Web Development, API & Database, UI/UX, serta 27+ sertifikat.",
    images: ["/assets/Foto_Profil/foto-profile.png"],
  },
};

export default function ResumePage() {
  return <ResumeClient />;
}

