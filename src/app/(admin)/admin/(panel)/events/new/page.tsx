import { Suspense } from "react";
import { eyebrow, muted, pageTitle } from "@/components/admin/styles";
import { EventEditor } from "@/components/admin/event-editor/EventEditor";
import { blankEvent } from "@/lib/events/draft";
import { requireAdmin } from "@/lib/auth/session";

export default function NewEventPage() {
  return (
    <Suspense fallback={null}>
      <NewEvent />
    </Suspense>
  );
}

async function NewEvent() {
  await requireAdmin();

  return (
    <>
      <span className={eyebrow}>Events</span>
      <h1 className={pageTitle}>New event</h1>
      <p className={`${muted} mb-8`}>Build the event page, save it as a draft, or publish it when ready.</p>
      <EventEditor initial={blankEvent()} />
    </>
  );
}

