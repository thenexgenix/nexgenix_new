import Link from "next/link";
import { Suspense } from "react";
import { DeleteEventButton } from "@/components/admin/DeleteEventButton";
import {
  button,
  eyebrow,
  glass,
  muted,
  pageTitle,
  slugPill,
} from "@/components/admin/styles";
import { requireAdmin } from "@/lib/auth/session";
import { listEvents } from "@/lib/events/repository";

const th =
  "border-b border-white/20 px-5 py-[18px] text-left text-xs font-semibold uppercase tracking-[0.08em] text-white/70 last:text-right";

const td =
  "border-b border-white/[0.08] px-5 py-5 align-middle text-white/90 last:text-right";

const statusStyles: Record<string, string> = {
  draft: "border-white/20 bg-white/[0.06] text-white/65",
  published: "border-[#00d8ff]/30 bg-[#00d8ff]/10 text-[#8defff]",
  completed: "border-[#b16fff]/30 bg-[#b16fff]/10 text-[#d5b7ff]",
  cancelled: "border-[#ff5a82]/30 bg-[#ff5a82]/10 text-[#ffb5c7]",
};

const statusLabels: Record<string, string> = {
  draft: "Unpublished",
  published: "Published",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function AdminEventsPage() {
  return (
    <Suspense fallback={<p className={muted}>Loading events…</p>}>
      <EventsSection />
    </Suspense>
  );
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date not set";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

async function EventsSection() {
  await requireAdmin();
  const events = await listEvents();
  const countLabel = `${events.length} event${events.length === 1 ? "" : "s"}`;

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className={eyebrow}>Content</span>
          <h1 className={pageTitle}>Events</h1>
          <p className={muted}>{countLabel} in the event library.</p>
        </div>
        <Link href="/admin/events/new" className={button({ variant: "primary" })}>
          New event
        </Link>
      </div>

      <div className={`${glass} overflow-x-auto rounded-[28px] p-2`}>
        {events.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-lg font-semibold">No events yet.</p>
            <p className={`${muted} mt-2`}>Create your first seminar, webinar, or workshop.</p>
          </div>
        ) : (
          <table className="w-full min-w-[900px] border-collapse">
            <thead>
              <tr>
                <th className={th}>Event</th>
                <th className={th}>Status</th>
                <th className={th}>Date</th>
                <th className={th}>URL</th>
                <th className={th} />
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id} className="transition-colors hover:bg-white/[0.04]">
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="text-base font-semibold">{event.title || "Untitled event"}</p>
                        <p className={`${muted} mt-1 text-xs`}>{event.featured ? "Featured event" : "Standard event"}</p>
                      </div>
                    </div>
                  </td>
                  <td className={td}>
                    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusStyles[event.status] ?? statusStyles.draft}`}>
                      {statusLabels[event.status] ?? event.status}
                    </span>
                  </td>
                  <td className={`${td} ${muted}`}>{formatDate(event.startAt)}</td>
                  <td className={td}><span className={slugPill}>{event.slug || "—"}</span></td>
                  <td className={td}>
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/events/${event.id}`} className={button({ size: "sm" })}>Edit</Link>
                      <Link href={`/admin/events/${event.id}/registrations`} className={button({ size: "sm" })}>Registrations</Link>
                      <DeleteEventButton id={event.id} title={event.title || "this event"} size="sm" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

