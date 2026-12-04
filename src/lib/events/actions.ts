"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import {
  createEvent,
  deleteEvent,
  updateEvent,
} from "./repository";
import { eventSchema } from "./schema";

export interface SaveEventState {
  errors: string[];
}

export async function saveEventAction(
  _previous: SaveEventState,
  formData: FormData,
): Promise<SaveEventState> {
  await requireAdmin();

  const rawId = formData.get("id");
  const id = rawId ? Number(rawId) : null;

  let json: unknown;
  try {
    json = JSON.parse(String(formData.get("payload") ?? ""));
  } catch {
    return {
      errors: [
        "The event form data could not be read. Please reload the page and try again.",
      ],
    };
  }

  const parsed = eventSchema.safeParse(json);
  if (!parsed.success) {
    return {
      errors: parsed.error.issues.map(
        (issue) => `${issue.path.join(".") || "form"}: ${issue.message}`,
      ),
    };
  }

  try {
    if (id) {
      await updateEvent(id, parsed.data);
    } else {
      await createEvent(parsed.data);
    }
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("UNIQUE constraint failed")
    ) {
      return {
        errors: [`The slug "${parsed.data.slug}" is already used by another event.`],
      };
    }
    throw error;
  }

  redirect("/admin/events");
}

export async function deleteEventAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Invalid event id");
  }

  await deleteEvent(id);
  redirect("/admin/events");
}

