import { notFound } from "next/navigation";
import { Suspense } from "react";
import { eyebrow, muted, pageTitle } from "@/components/admin/styles";
import { ProjectEditor } from "@/components/admin/project-editor/ProjectEditor";
import { requireAdmin } from "@/lib/auth/session";
import { getProjectById } from "@/lib/projects/repository";
import type { ProjectInput } from "@/lib/projects/schema";

type EditProjectProps = {
    params: Promise<{ id: string }>;
};

export default function EditProjectPage({ params }: EditProjectProps) {
    return (
        <Suspense fallback={null}>
            <EditProject params={params} />
        </Suspense>
    );
}

async function EditProject({ params }: EditProjectProps) {
    await requireAdmin();

    const { id: rawId } = await params;
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) notFound();

    const record = await getProjectById(id);
    if (!record) notFound();

    return (
        <>
            <span className={eyebrow}>Projects</span>
            <h1 className={pageTitle}>{record.project.hero.title}</h1>
            <p className={`${muted} mb-8`}>Edit the content below, then save.</p>
            <ProjectEditor id={record.id} initial={record.project as ProjectInput} />
        </>
    );
}