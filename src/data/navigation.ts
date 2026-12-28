/** Single source of truth for primary navigation (desktop navbar + mobile bottom navigation). */
export const NAV_LINKS = [
  { href: "/", key: "nav_home", fallback: "Beranda" },
  { href: "/about", key: "nav_about", fallback: "Tentang" },
  { href: "/projects", key: "nav_projects", fallback: "Proyek" },
  { href: "/resume", key: "nav_resume", fallback: "Resume" },
  { href: "/contact", key: "nav_contact", fallback: "Kontak" },
] as const;

export function isNavActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
