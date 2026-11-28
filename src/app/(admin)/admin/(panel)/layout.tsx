import type { ReactNode } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { ambient, button, shell } from "@/components/admin/styles";
import { logoutAction } from "./actions";

export default function AdminPanelLayout({ children }: { children: ReactNode }) {
    return (
        <div className={`${shell} flex`}>
            <div className={ambient} />

            <div className="w-[280px] shrink-0 p-6">
                <AdminSidebar
                    footer={
                        <form action={logoutAction}>
                            <button type="submit" className={`${button()} w-full`}>
                                Sign out
                            </button>
                        </form>
                    }
                />
            </div>

            <main className="min-w-0 flex-1 px-8 py-10">{children}</main>
        </div>
    );
}