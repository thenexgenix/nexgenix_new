"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { applyFixedCopy } from "./fixed-copy";
import { createProject, deleteProject, updateProject } from "./repository";
import { projectSchema } from "./schema";

export interface SaveState {
  errors: string[];
}

export async function saveProjectAction(
  _previous: SaveState,
  formData: FormData,
): Promise<SaveState> {
  await requireAdmin();

  const rawId = formData.get("id");
  const id = rawId ? Number(rawId) : null;

  let json: unknown;
  try {
    json = JSON.parse(String(formData.get("payload") ?? ""));
  } catch {
    return {
      errors: [
        "The form data could not be read. Please reload the page and try again.",
      ],
    };
  }

  const parsed = projectSchema.safeParse(json);
  if (!parsed.success) {
    return {
      errors: parsed.error.issues.map(
        (issue) => `${issue.path.join(".") || "form"}: ${issue.message}`,
      ),
    };
  }

  const data = applyFixedCopy(parsed.data);

  try {
    if (id) {
      await updateProject(id, data);
    } else {
      await createProject(data);
    }
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("UNIQUE constraint failed")
    ) {
      return {
        errors: [`The slug "${data.slug}" is already used by another project.`],
      };
    }
    throw error;
  }

  redirect("/admin/projects");
}
export async function deleteProjectAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Invalid project id");
  }

  await deleteProject(id);
  redirect("/admin/projects");
}
