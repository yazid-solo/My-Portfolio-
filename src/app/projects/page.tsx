import type { Metadata } from "next";
import ProjectsClient from "@/components/projects/ProjectsClient";

export const metadata: Metadata = {
  title: "Projects",
  description: "Proyek-proyek Muchamad Yazid Ardani di bidang web development, UI design, dan mini apps.",
  alternates: {
    canonical: "/projects",
  },
  openGraph: {
    title: "Projects · Muchamad Yazid Ardani",
    description:
      "Kumpulan proyek web development, UI design, dan mini apps karya Yazid Ardani yang dibangun untuk memecahkan masalah nyata.",
    url: "https://portfolio-yazid-ardani.vercel.app/projects",
  },
};

export default function ProjectsPage() {
  return <ProjectsClient />;
}

