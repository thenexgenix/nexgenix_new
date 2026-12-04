"use client";

import { useActionState } from "react";
import { button, input, fieldLabel, alertError } from "@/components/admin/styles";
import {
  registerForEventAction,
} from "@/lib/events/registration-actions";

const initialRegistrationState = {
  ok: false,
  message: "",
  errors: [],
};

export function RegistrationForm({
  eventId,
  collectPhone,
  collectCompany,
  collectMessage,
  buttonLabel,
}: {
  eventId: number;
  collectPhone: boolean;
  collectCompany: boolean;
  collectMessage: boolean;
  buttonLabel: string;
}) {
  const [state, formAction, pending] = useActionState(
    registerForEventAction,
    initialRegistrationState,
  );

  if (state.ok) {
    return (
      <div className="rounded-[20px] border border-[#00d8ff]/30 bg-[#00d8ff]/10 p-5 text-sm text-[#b9f7ff]" role="status">
        {state.message}
      </div>
    );
  }

  return (
    <form action={formAction} className="grid gap-4">
      <input type="hidden" name="eventId" value={eventId} />
      {state.errors.length > 0 && (
        <div className={alertError} role="alert">
          <ul className="list-disc pl-5">
            {state.errors.map((error, index) => <li key={index}>{error}</li>)}
          </ul>
        </div>
      )}
      <label className={fieldLabel}>
        Full name
        <input className={input} name="name" required minLength={2} autoComplete="name" />
      </label>
      <label className={fieldLabel}>
        Email address
        <input className={input} name="email" type="email" required autoComplete="email" />
      </label>
      {collectPhone && (
        <label className={fieldLabel}>
          Phone number
          <input className={input} name="phone" autoComplete="tel" />
        </label>
      )}
      {collectCompany && (
        <label className={fieldLabel}>
          Company or organization
          <input className={input} name="company" autoComplete="organization" />
        </label>
      )}
      {collectMessage && (
        <label className={fieldLabel}>
          Message
          <textarea className={`${input} py-3`} name="message" rows={4} />
        </label>
      )}
      <button type="submit" disabled={pending} className={button({ variant: "primary", size: "lg" })}>
        {pending ? "Submitting…" : buttonLabel}
      </button>
    </form>
  );
}

