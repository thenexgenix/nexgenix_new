import { connection } from "next/server";
import { db } from "@/lib/db";
import { eventSchema, type EventInput } from "./schema";

export interface PublicEvent extends EventInput {
  id: number;
}

function parsePublicEvent(row: { id: number; content: string }): PublicEvent | null {
  const parsed = eventSchema.safeParse(JSON.parse(row.content));
  if (!parsed.success || parsed.data.status === "draft") return null;
  return { id: row.id, ...parsed.data };
}

export async function loadPublicEvents(): Promise<PublicEvent[]> {
  await connection();

  const rows = db
    .prepare(
      `SELECT id, content FROM events
       WHERE status IN ('published', 'completed', 'cancelled')
       ORDER BY start_at ASC`,
    )
    .all() as { id: number; content: string }[];

  return rows.flatMap((row) => {
    const event = parsePublicEvent(row);
    return event ? [event] : [];
  });
}

export async function loadPublicEvent(slug: string): Promise<PublicEvent | null> {
  await connection();

  const row = db
    .prepare(
      `SELECT id, content FROM events
       WHERE slug = ? AND status IN ('published', 'completed', 'cancelled')`,
    )
    .get(slug) as { id: number; content: string } | undefined;

  return row ? parsePublicEvent(row) : null;
}

