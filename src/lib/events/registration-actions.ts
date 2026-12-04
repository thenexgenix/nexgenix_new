"use server";

import { redirect } from "next/navigation";
import { getEventById } from "./repository";
import {
  countRegistrations,
  createRegistration,
  registrationSchema,
  updateRegistrationStatus,
  type RegistrationStatus,
} from "./registrations";

export interface RegistrationState {
  ok: boolean;
  message: string;
  errors: string[];
}

export async function registerForEventAction(
  _previous: RegistrationState,
  formData: FormData,
): Promise<RegistrationState> {
  const eventId = Number(formData.get("eventId"));
  const eventRecord = await getEventById(eventId);

  if (!eventRecord || eventRecord.event.status !== "published") {
    return { ok: false, message: "", errors: ["This event is not available for registration."] };
  }

  const event = eventRecord.event;
  if (event.registration.type !== "internal") {
    return { ok: false, message: "", errors: ["This event uses an external registration process."] };
  }

  const parsed = registrationSchema.safeParse({
    eventId,
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") ?? "",
    company: formData.get("company") ?? "",
    message: formData.get("message") ?? "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "",
      errors: parsed.error.issues.map((issue) => issue.message),
    };
  }

  if (event.registration.deadline) {
    const deadline = new Date(event.registration.deadline).getTime();
    if (Number.isFinite(deadline) && deadline < Date.now()) {
      return { ok: false, message: "", errors: ["Registration for this event has closed."] };
    }
  }

  if (event.registration.capacity) {
    const count = await countRegistrations(eventId);
    if (count >= event.registration.capacity) {
      return { ok: false, message: "", errors: ["This event is currently full."] };
    }
  }

  try {
    await createRegistration(parsed.data);
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
      return { ok: false, message: "", errors: ["This email is already registered for the event."] };
    }
    throw error;
  }

  return {
    ok: true,
    message: "You are registered. We will send the event details to your email.",
    errors: [],
  };
}

export async function updateRegistrationStatusAction(formData: FormData): Promise<void> {
  const { requireAdmin } = await import("@/lib/auth/session");
  await requireAdmin();

  const id = Number(formData.get("id"));
  const eventId = Number(formData.get("eventId"));
  const status = String(formData.get("status")) as RegistrationStatus;
  if (!Number.isInteger(id) || id <= 0 || !Number.isInteger(eventId) || eventId <= 0) {
    throw new Error("Invalid registration details");
  }

  await updateRegistrationStatus(id, status);
  redirect(`/admin/events/${eventId}/registrations`);
}

