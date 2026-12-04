import { db } from "@/lib/db";
import { eventSchema, type EventInput } from "./schema";

interface EventRow {
  id: number;
  slug: string;
  title: string;
  status: EventInput["status"];
  featured: number;
  start_at: string;
  end_at: string;
  content: string;
  updated_at: string;
}

export interface EventSummary {
  id: number;
  slug: string;
  title: string;
  status: EventInput["status"];
  featured: boolean;
  startAt: string;
  endAt: string;
  updatedAt: Date;
}

function toDate(sqliteDate: string): Date {
  return new Date(sqliteDate.replace(" ", "T") + "Z");
}

function toSummary(row: EventRow): EventSummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    status: row.status,
    featured: Boolean(row.featured),
    startAt: row.start_at,
    endAt: row.end_at,
    updatedAt: toDate(row.updated_at),
  };
}

function parseEvent(content: string): EventInput {
  return eventSchema.parse(JSON.parse(content));
}

export async function listEvents(): Promise<EventSummary[]> {
  const rows = db
    .prepare(
      `SELECT id, slug, title, status, featured, start_at, end_at, content, updated_at
       FROM events
       ORDER BY start_at ASC, updated_at DESC`,
    )
    .all() as EventRow[];

  return rows.map(toSummary);
}

export async function getEventById(id: number) {
  const row = db
    .prepare("SELECT id, content FROM events WHERE id = ?")
    .get(id) as { id: number; content: string } | undefined;

  if (!row) return null;
  return { id: row.id, event: parseEvent(row.content) };
}

export async function getEventBySlug(slug: string): Promise<EventInput | null> {
  const row = db
    .prepare("SELECT content FROM events WHERE slug = ?")
    .get(slug) as { content: string } | undefined;

  return row ? parseEvent(row.content) : null;
}

export async function createEvent(input: EventInput): Promise<number> {
  const data = eventSchema.parse(input);
  const result = db
    .prepare(
      `INSERT INTO events (slug, title, status, featured, start_at, end_at, content)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      data.slug,
      data.title,
      data.status,
      data.featured ? 1 : 0,
      data.startAt,
      data.endAt,
      JSON.stringify(data),
    );

  return Number(result.lastInsertRowid);
}

export async function updateEvent(id: number, input: EventInput): Promise<void> {
  const data = eventSchema.parse(input);
  db.prepare(
    `UPDATE events
     SET slug = ?, title = ?, status = ?, featured = ?, start_at = ?, end_at = ?,
         content = ?, updated_at = datetime('now')
     WHERE id = ?`,
  ).run(
    data.slug,
    data.title,
    data.status,
    data.featured ? 1 : 0,
    data.startAt,
    data.endAt,
    JSON.stringify(data),
    id,
  );
}

export async function deleteEvent(id: number): Promise<void> {
  db.prepare("DELETE FROM events WHERE id = ?").run(id);
}

