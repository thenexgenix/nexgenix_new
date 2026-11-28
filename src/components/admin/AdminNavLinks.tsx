import Link from "next/link";
import { ADMIN_NAV, isNavActive } from "./nav";
import { navLink } from "./styles";

export function AdminNavLinks({ activePath }: { activePath: string | null }) {
    return (
        <nav className="flex flex-col gap-1.5" aria-label="Admin sections">
            {ADMIN_NAV.map((item) => {
                const active = activePath !== null && isNavActive(activePath, item.href);
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={navLink(active)}
                    >
                        {item.label}
                    </Link>
                );
            })}
        </nav>
    );
}