import { connection } from "next/server";
import type { WorkProjectCard } from "@/components/work/data";
import { db } from "@/lib/db";
import { getProjectBySlug } from "./repository";
import { projectSchema } from "./schema";

/** Loads one project for its public page. */
export async function loadProject(slug: string) {
  await connection();
  return getProjectBySlug(slug);
}

/**
 * Builds the Our Projects cards from every project that has a listing title.
 * Projects are ordered by their listing position, then by the order they were created.
 */
export async function loadWorkCards(): Promise<WorkProjectCard[]> {
  await connection();

  const rows = db.prepare("SELECT id, content FROM projects").all() as {
    id: number;
    content: string;
  }[];

  const entries = rows.flatMap((row) => {
    const parsed = projectSchema.safeParse(JSON.parse(row.content));
    if (!parsed.success || !parsed.data.listing?.title.trim()) return [];

    const { slug, hero, listing } = parsed.data;
    const card: WorkProjectCard = {
      slug,
      title: listing.title,
      description: listing.description,
      category: listing.category,
      tags: listing.tags,
      image: hero.image.src,
      imageAlt: hero.image.alt || `${listing.title} project preview`,
    };

    return [
      { id: row.id, order: listing.order ?? Number.MAX_SAFE_INTEGER, card },
    ];
  });

  return entries
    .sort((a, b) => a.order - b.order || a.id - b.id)
    .map((entry) => entry.card);
}
