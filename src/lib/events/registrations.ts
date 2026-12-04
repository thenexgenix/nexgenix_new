import { z } from "zod";
import { db } from "@/lib/db";

export const REGISTRATION_STATUSES = [
  "registered",
  "cancelled",
  "attended",
] as const;

export const registrationSchema = z.object({
  eventId: z.number().int().positive(),
  name: z.string().trim().min(2, "Enter your full name"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim(),
  company: z.string().trim(),
  message: z.string().trim(),
});

export type RegistrationInput = z.infer<typeof registrationSchema>;
export type RegistrationStatus = (typeof REGISTRATION_STATUSES)[number];

export interface RegistrationRecord {
  id: number;
  eventId: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
  status: RegistrationStatus;
  createdAt: Date;
}

interface RegistrationRow {
  id: number;
  event_id: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
  status: RegistrationStatus;
  created_at: string;
}

function toDate(value: string): Date {
  return new Date(value.replace(" ", "T") + "Z");
}

function toRecord(row: RegistrationRow): RegistrationRecord {
  return {
    id: row.id,
    eventId: row.event_id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    company: row.company,
    message: row.message,
    status: row.status,
    createdAt: toDate(row.created_at),
  };
}

export async function createRegistration(
  input: RegistrationInput,
): Promise<number> {
  const data = registrationSchema.parse(input);
  const result = db
    .prepare(
      `INSERT INTO event_registrations
       (event_id, name, email, phone, company, message)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(
      data.eventId,
      data.name,
      data.email,
      data.phone,
      data.company,
      data.message,
    );

  return Number(result.lastInsertRowid);
}

export async function listRegistrations(
  eventId: number,
): Promise<RegistrationRecord[]> {
  const rows = db
    .prepare(
      `SELECT id, event_id, name, email, phone, company, message, status, created_at
       FROM event_registrations
       WHERE event_id = ?
       ORDER BY created_at DESC`,
    )
    .all(eventId) as RegistrationRow[];

  return rows.map(toRecord);
}

export async function countRegistrations(eventId: number): Promise<number> {
  const row = db
    .prepare(
      "SELECT COUNT(*) AS count FROM event_registrations WHERE event_id = ? AND status != 'cancelled'",
    )
    .get(eventId) as { count: number };

  return row.count;
}

export async function updateRegistrationStatus(
  id: number,
  status: RegistrationStatus,
): Promise<void> {
  db.prepare("UPDATE event_registrations SET status = ? WHERE id = ?").run(
    status,
    id,
  );
}

