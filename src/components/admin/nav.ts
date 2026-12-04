export interface AdminNavItem {
  label: string;
  href: string;
}

// Add new sections here as they're built, e.g. { label: "Events", href: "/admin/events" }
export const ADMIN_NAV: AdminNavItem[] = [
  { label: "Projects", href: "/admin/projects" },
  { label: "Events", href: "/admin/events" },
];

export function isNavActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
