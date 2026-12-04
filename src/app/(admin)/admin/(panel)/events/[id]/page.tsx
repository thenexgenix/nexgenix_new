import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeleteEventButton } from "@/components/admin/DeleteEventButton";
import { EventEditor } from "@/components/admin/event-editor/EventEditor";
import { eyebrow, muted, pageTitle } from "@/components/admin/styles";
import { button } from "@/components/admin/styles";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { getEventById } from "@/lib/events/repository";
import type { EventInput } from "@/lib/events/schema";

type EditEventProps = { params: Promise<{ id: string }> };

export default function EditEventPage({ params }: EditEventProps) {
  return (
    <Suspense fallback={null}>
      <EditEvent params={params} />
    </Suspense>
  );
}

async function EditEvent({ params }: EditEventProps) {
  await requireAdmin();

  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const record = await getEventById(id);
  if (!record) notFound();

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className={eyebrow}>Events</span>
          <h1 className={pageTitle}>{record.event.title || "Untitled event"}</h1>
          <p className={muted}>Edit the content below, then save.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/events" className={button()}>Back to events</Link>
          <DeleteEventButton id={record.id} title={record.event.title || "this event"} />
        </div>
      </div>

      <EventEditor id={record.id} initial={record.event as EventInput} />
    </>
  );
}

