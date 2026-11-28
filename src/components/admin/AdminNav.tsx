"use client";

import { usePathname } from "next/navigation";
import { AdminNavLinks } from "./AdminNavLinks";

export function AdminNav() {
    const pathname = usePathname();
    return <AdminNavLinks activePath={pathname} />;
}