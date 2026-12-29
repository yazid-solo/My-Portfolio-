import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PROFILE, PROJECTS } from "@/data/profile";
import {
  SITE_BASE_URL,
  findProjectBySlug,
  getProjectSlug,
  getRawTitle,
  isSafeExternalUrl,
} from "@/lib/projectSlug";
import ProjectDetailClient from "@/components/projects/ProjectDetailClient";

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map((project) => ({
    slug: getProjectSlug(project),
  }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = findProjectBySlug(slug);
  if (!project) {
    return {
      title: "Project Not Found",
    };
  }

  const title = getRawTitle(project.title, "id");
  const description =
    typeof project.desc === "string" ? project.desc : project.desc.id;
  const ogImage = project.image.startsWith("/") ? project.image : "/assets/og-portfolio.png";
  const url = `${SITE_BASE_URL}/projects/${slug}`;

  return {
    title: `${title} · Studi Kasus`,
    description,
    alternates: {
      canonical: `/projects/${slug}`,
    },
    openGraph: {
      type: "article",
      title: `${title} · Muchamad Yazid Ardani`,
      description,
      url,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · Muchamad Yazid Ardani`,
      description,
      images: [ogImage],
    },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const project = findProjectBySlug(slug);
  if (!project) notFound();

  const title = getRawTitle(project.title, "id");
  const description =
    typeof project.desc === "string" ? project.desc : project.desc.id;
  const imageUrl = project.image.startsWith("/")
    ? `${SITE_BASE_URL}${project.image}`
    : project.image;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: title,
    description,
    url: `${SITE_BASE_URL}/projects/${slug}`,
    image: imageUrl,
    datePublished: project.year,
    author: {
      "@type": "Person",
      name: PROFILE.name,
      url: SITE_BASE_URL,
    },
    keywords: project.tags.map((tg) => (typeof tg === "string" ? tg : tg.id)).join(", "),
    ...(isSafeExternalUrl(project.github) ? { sameAs: project.github } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ProjectDetailClient slug={slug} />
    </>
  );
}
