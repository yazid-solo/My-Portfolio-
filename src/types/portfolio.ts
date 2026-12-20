export type Lang = "id" | "en";
export type ThemeMode = "dark" | "light";
export type AccentColor = "cyan" | "violet" | "emerald";

export type LocalizedText = string | { id: string; en: string };

export interface HighlightItem {
  icon: string;
  title: LocalizedText;
  desc: LocalizedText;
  color?: string;
  accentColor?: string;
  glowColor?: string;
  borderHover?: string;
  level?: number;
  progress?: number;
  tags?: LocalizedText[];
  image?: string;
}

export interface StatItem {
  label: LocalizedText;
  value: string | number;
}

export interface ToolItem {
  name: string;
  icon: string;
  color?: string;
  style?: string;
}

export interface SkillItem {
  name: string;
  level?: LocalizedText;
  pct?: number;
  icon?: string;
  filter?: string;
}

export interface SkillGroup {
  category: LocalizedText;
  image?: string;
  items: SkillItem[];
}

export interface EducationItem {
  institution: LocalizedText;
  degree: LocalizedText;
  period: LocalizedText;
  desc: LocalizedText;
  current: boolean;
  image: string;
  bgImage?: string;
  mapUrl?: string;
}

export interface ExperienceItem {
  role: LocalizedText;
  company: LocalizedText;
  period: LocalizedText;
  type: LocalizedText;
  image?: string;
  mapUrl?: string;
  tasks: LocalizedText[];
}

export interface TrainingItem {
  title: LocalizedText;
  organizer: string;
  period: LocalizedText;
  desc: LocalizedText;
  image?: string;
  url?: string;
}

export interface OrganizationItem {
  role: LocalizedText;
  org: LocalizedText;
  period: LocalizedText;
  desc: LocalizedText;
  icon: string;
  image: string;
}

export type CertificateCategory = "bootcamp" | "organization" | "workshop";

export interface CertificateItem {
  name: LocalizedText;
  issuer: string;
  year: string;
  category: CertificateCategory;
  image: string;
  pdfUrl?: string;
}

export interface LanguageItem {
  lang: LocalizedText;
  level: LocalizedText;
}

export interface ProfileData {
  name: string;
  nickname: string;
  tagline: LocalizedText;
  taglineSub: LocalizedText;
  email: string;
  phone: string;
  location: string;
  github: string;
  linkedin: string;
  instagram: string;
  whatsapp: string;
  university: string;
  semester: number;
  faculty: string;
  major: string;
  bio: LocalizedText;
  about: LocalizedText;
  highlights: HighlightItem[];
  stats: StatItem[];
  tools: ToolItem[];
  skills: SkillGroup[];
  education: EducationItem[];
  experience: ExperienceItem[];
  training: TrainingItem[];
  organization: OrganizationItem[];
  certificates: CertificateItem[];
  languages: LanguageItem[];
}

export type ProjectCategory = "web" | "fullstack" | "ui" | "mini";

export interface ProjectItem {
  id: number;
  title: LocalizedText;
  category: ProjectCategory;
  tags: LocalizedText[];
  desc: LocalizedText;
  role?: LocalizedText;
  challenge?: LocalizedText;
  features: LocalizedText[];
  demo: string;
  embed?: string;
  github: string;
  image: string;
  status: LocalizedText;
  year: string;
}

