import { PROJECTS } from "@/data/profile";
import type { LocalizedText, ProjectItem } from "@/types/portfolio";

export const SITE_BASE_URL = "https://portfolio-yazid-ardani.vercel.app";

export type ProjectTrack = "webapp" | "design";
export type DesignSubTrack = "all" | "figma" | "canva";

export const PROJECT_CATEGORY_LABELS: Record<string, string> = {
  web: "Web App",
  fullstack: "Full-Stack",
  ui: "UI/UX & Design",
  mini: "Web App",
};

export function getProjectTrack(project: ProjectItem): ProjectTrack {
  return project.category === "ui" ? "design" : "webapp";
}

export type ProjectStatusTone = "done" | "live" | "wip";

export function getProjectStatusTone(status: LocalizedText): ProjectStatusTone {
  const raw = (typeof status === "object" ? status.id : status).toLowerCase().trim();
  if (raw === "selesai" || raw === "prototipe selesai") return "done";
  if (raw.includes("aktif") || raw.includes("selesai &")) return "live";
  return "wip";
}

export function getProjectStatusClass(status: LocalizedText): string {
  const tone = getProjectStatusTone(status);
  if (tone === "done") return "status-done";
  if (tone === "live") return "status-live";
  return "status-wip";
}

export function getDesignTool(project: ProjectItem): "figma" | "canva" {
  const embed = (project.embed || "").toLowerCase();
  if (embed.includes("canva.com")) return "canva";
  if (embed.includes("figma.com")) return "figma";
  const hasCanvaTag = project.tags.some((tag) => {
    const raw = typeof tag === "string" ? tag : `${tag.id} ${tag.en}`;
    return raw.toLowerCase().includes("canva");
  });
  return hasCanvaTag ? "canva" : "figma";
}

const EXPLICIT_PROJECT_SLUGS: Record<number, string> = {
  16: "gitarch",
  15: "catatresik",
  6: "cms-sibuku",
  5: "jogjacourt",
  3: "warehouse-system",
  1: "portfolio-website",
  8: "cashnote",
  7: "akademiq",
  11: "ui-ux-vareway",
  10: "ui-ux-warehouse-system",
  9: "ui-ux-warmindo-delivery",
  4: "warmindo-app",
  12: "certificate-design-ruang-aksara",
  13: "infographic-struktur-kepengurusan",
  14: "event-poster-ruang-aksara",
  2: "ui-design-warmindo-umkm",
};

const ALLOWED_EMBED_HOSTS = new Set(["embed.figma.com", "www.canva.com"]);

export function getRawTitle(title: LocalizedText, prefer: "id" | "en" = "id"): string {
  if (typeof title === "string") return title;
  return title[prefer] || title.id || title.en;
}

function slugifyText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getProjectSlug(project: ProjectItem): string {
  const mapped = EXPLICIT_PROJECT_SLUGS[project.id];
  if (mapped) return mapped;
  const fallback = slugifyText(getRawTitle(project.title, "en"));
  return fallback || `project-${project.id}`;
}

export function findProjectBySlug(slug: string): ProjectItem | undefined {
  return PROJECTS.find((p) => getProjectSlug(p) === slug);
}

export function getAdjacentProjects(slug: string): {
  prev: ProjectItem;
  next: ProjectItem;
  index: number;
} {
  const idx = Math.max(
    0,
    PROJECTS.findIndex((p) => getProjectSlug(p) === slug)
  );
  const total = PROJECTS.length;
  return {
    prev: PROJECTS[(idx - 1 + total) % total],
    next: PROJECTS[(idx + 1) % total],
    index: idx,
  };
}

export function isSafeEmbedUrl(raw?: string): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" && ALLOWED_EMBED_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

export function isSafeExternalUrl(raw?: string): boolean {
  if (!raw || raw === "#") return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function formatDisplayHost(raw?: string): string | null {
  if (!isSafeExternalUrl(raw)) return null;
  try {
    const parsed = new URL(raw as string);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}
