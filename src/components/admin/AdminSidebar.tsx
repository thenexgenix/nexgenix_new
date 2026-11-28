import { Suspense, type ReactNode } from "react";
import { AdminNav } from "./AdminNav";
import { AdminNavLinks } from "./AdminNavLinks";
import { brand, glass, muted } from "./styles";

export function AdminSidebar({ footer }: { footer: ReactNode }) {
    return (
        <aside
            className={`${glass} sticky top-6 flex h-[calc(100vh-48px)] flex-col rounded-[28px] p-5`}
        >
            <div className="px-3 pt-2 pb-8">
                <span className={`${brand} block`}>NexGenix</span>
                <span className={`${muted} text-xs uppercase tracking-[0.12em]`}>Admin</span>
            </div>

            {/* The fallback shows the same links without the active highlight,
          so the page can be prerendered and the highlight appears once the URL is known. */}
            <Suspense fallback={<AdminNavLinks activePath={null} />}>
                <AdminNav />
            </Suspense>

            <div className="mt-auto pt-6">{footer}</div>
        </aside>
    );
}