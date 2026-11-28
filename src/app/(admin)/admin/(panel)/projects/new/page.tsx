import { Suspense } from "react";
import { eyebrow, muted, pageTitle } from "@/components/admin/styles";
import { ProjectEditor } from "@/components/admin/project-editor/ProjectEditor";
import { blankProject } from "@/components/admin/project-editor/draft";
import { requireAdmin } from "@/lib/auth/session";

export default function NewProjectPage() {
    return (
        <Suspense fallback={null}>
            <NewProject />
        </Suspense>
    );
}

async function NewProject() {
    await requireAdmin();

    return (
        <>
            <span className={eyebrow}>Projects</span>
            <h1 className={pageTitle}>New project</h1>
            <p className={`${muted} mb-8`}>Fill in each section, then save.</p>
            <ProjectEditor initial={blankProject()} />
        </>
    );
}