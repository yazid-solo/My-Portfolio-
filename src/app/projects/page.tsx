import type { Metadata } from "next";
import ProjectsClient from "@/components/projects/ProjectsClient";

export const metadata: Metadata = {
  title: "Projects",
  description: "Proyek-proyek Muchamad Yazid Ardani di bidang web development, UI design, dan mini apps.",
  alternates: {
    canonical: "/projects",
  },
  openGraph: {
    type: "website",
    title: "Projects · Muchamad Yazid Ardani",
    description:
      "Kumpulan proyek web development, UI design, dan mini apps karya Yazid Ardani yang dibangun untuk memecahkan masalah nyata.",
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
      "Kumpulan proyek web development, UI design, dan mini apps karya Yazid Ardani yang dibangun untuk memecahkan masalah nyata.",
    images: ["/assets/og-portfolio.png"],
  },
};

export default function ProjectsPage() {
  return <ProjectsClient />;
}

