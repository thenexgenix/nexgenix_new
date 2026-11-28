import Link from "next/link";
import { Suspense } from "react";
import {
    button,
    eyebrow,
    glass,
    muted,
    pageTitle,
    slugPill,
} from "@/components/admin/styles";
import { requireAdmin } from "@/lib/auth/session";
import { listProjects } from "@/lib/projects/repository";

const th =
    "border-b border-white/20 px-5 py-[18px] text-left text-xs font-semibold uppercase tracking-[0.08em] text-white/70 last:text-right";

const td = "border-b border-white/[0.08] px-5 py-5 align-middle text-white/90 last:text-right";

export default function AdminProjectsPage() {
    return (
        <Suspense fallback={<p className={muted}>Loading projects…</p>}>
            <ProjectsSection />
        </Suspense>
    );
}

function formatDate(date: Date): string {
    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });
}

async function ProjectsSection() {
    await requireAdmin();
    const projects = await listProjects();
    const countLabel = `${projects.length} project${projects.length === 1 ? "" : "s"}`;

    return (
        <>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
                <div>
                    <span className={eyebrow}>Portfolio</span>
                    <h1 className={pageTitle}>Projects</h1>
                    <p className={muted}>{countLabel} on the site.</p>
                </div>
                <Link href="/admin/projects/new" className={button({ variant: "primary" })}>
                    New project
                </Link>
            </div>

            <div className={`${glass} overflow-x-auto rounded-[28px] p-2`}>
                {projects.length === 0 ? (
                    <p className="px-6 py-14 text-center text-[var(--muted-foreground)]">
                        No projects yet.
                    </p>
                ) : (
                    <table className="w-full min-w-[640px] border-collapse">
                        <thead>
                            <tr>
                                <th className={th}>Title</th>
                                <th className={th}>Slug</th>
                                <th className={th}>Last updated</th>
                                <th className={th} />
                            </tr>
                        </thead>
                        <tbody>
                            {projects.map((project) => (
                                <tr key={project.id} className="transition-colors hover:bg-white/[0.04]">
                                    <td className={`${td} text-base font-semibold`}>{project.title}</td>
                                    <td className={td}>
                                        <span className={slugPill}>{project.slug}</span>
                                    </td>
                                    <td className={`${td} ${muted}`}>{formatDate(project.updatedAt)}</td>
                                    <td className={td}>
                                        <Link href={`/admin/projects/${project.id}`} className={button({ size: "sm" })}>
                                            Edit
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </>
    );
}