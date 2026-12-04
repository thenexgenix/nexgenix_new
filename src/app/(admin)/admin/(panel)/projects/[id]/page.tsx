import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeleteProjectButton } from "@/components/admin/DeleteProjectButton";
import { eyebrow, muted, pageTitle } from "@/components/admin/styles";
import { button } from "@/components/admin/styles";
import Link from "next/link";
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
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className={eyebrow}>Projects</span>
          <h1 className={pageTitle}>{record.project.hero.title}</h1>
          <p className={muted}>Edit the content below, then save.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/projects" className={button()}>Back to projects</Link>
          <DeleteProjectButton id={record.id} title={record.project.hero.title} />
        </div>
      </div>

      <ProjectEditor id={record.id} initial={record.project as ProjectInput} />
    </>
  );
}
