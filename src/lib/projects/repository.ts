import type { ProjectDetails } from "@/components/projects/types";
import { db } from "@/lib/db";
import { projectSchema, type ProjectInput } from "./schema";

interface SummaryRow {
  id: number;
  slug: string;
  title: string;
  updated_at: string;
}

// SQLite stores timestamps as "YYYY-MM-DD HH:MM:SS" in UTC.
function toDate(sqliteDate: string): Date {
  return new Date(sqliteDate.replace(" ", "T") + "Z");
}

function parseProject(content: string): ProjectDetails {
  return projectSchema.parse(JSON.parse(content)) as ProjectDetails;
}

export async function listProjects() {
  const rows = db
    .prepare(
      "SELECT id, slug, title, updated_at FROM projects ORDER BY updated_at DESC",
    )
    .all() as SummaryRow[];

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    updatedAt: toDate(row.updated_at),
  }));
}

export async function getProjectById(id: number) {
  const row = db
    .prepare("SELECT id, content FROM projects WHERE id = ?")
    .get(id) as { id: number; content: string } | undefined;

  if (!row) return null;
  return { id: row.id, project: parseProject(row.content) };
}

export async function getProjectBySlug(
  slug: string,
): Promise<ProjectDetails | null> {
  const row = db
    .prepare("SELECT content FROM projects WHERE slug = ?")
    .get(slug) as { content: string } | undefined;

  return row ? parseProject(row.content) : null;
}

export async function createProject(input: ProjectInput): Promise<number> {
  const data = projectSchema.parse(input);
  const result = db
    .prepare("INSERT INTO projects (slug, title, content) VALUES (?, ?, ?)")
    .run(data.slug, data.hero.title, JSON.stringify(data));

  return Number(result.lastInsertRowid);
}

export async function updateProject(
  id: number,
  input: ProjectInput,
): Promise<void> {
  const data = projectSchema.parse(input);
  db.prepare(
    "UPDATE projects SET slug = ?, title = ?, content = ?, updated_at = datetime('now') WHERE id = ?",
  ).run(data.slug, data.hero.title, JSON.stringify(data), id);
}

/** Used by the seed script: inserts a project, or overwrites it if the slug already exists. */
export async function upsertProject(input: unknown): Promise<void> {
  const data = projectSchema.parse(input);
  db.prepare(
    `INSERT INTO projects (slug, title, content) VALUES (?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET
       title = excluded.title,
       content = excluded.content,
       updated_at = datetime('now')`,
  ).run(data.slug, data.hero.title, JSON.stringify(data));
}
export async function deleteProject(id: number): Promise<void> {
  db.prepare("DELETE FROM projects WHERE id = ?").run(id);
}
