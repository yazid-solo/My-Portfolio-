import type { Metadata } from "next";
import ProjectsClient from "@/components/projects/ProjectsClient";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Kurasi 15 proyek nyata Muchamad Yazid Ardani di bidang aplikasi web full-stack, backend REST API, serta desain UI/UX dan visual.",
  alternates: {
    canonical: "/projects",
  },
  openGraph: {
    type: "website",
    title: "Projects · Muchamad Yazid Ardani",
    description:
      "Kumpulan aplikasi web full-stack, backend REST API, dan karya desain UI/UX & visual Muchamad Yazid Ardani yang dibangun untuk memecahkan masalah nyata.",
    url: "https://portfolio-yazid-ardani.vercel.app/projects",
    images: [
      {
        url: "/assets/og-portfolio.png",
        width: 1200,
        height: 630,
        alt: "Proyek Portofolio Muchamad Yazid Ardani",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Projects · Muchamad Yazid Ardani",
    description:
      "Kumpulan aplikasi web full-stack, backend REST API, dan karya desain UI/UX & visual Muchamad Yazid Ardani.",
    images: ["/assets/og-portfolio.png"],
  },
};

export default function ProjectsPage() {
  return <ProjectsClient />;
}

