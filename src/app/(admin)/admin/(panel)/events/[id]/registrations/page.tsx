import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  button,
  eyebrow,
  glass,
  muted,
  pageTitle,
} from "@/components/admin/styles";
import { requireAdmin } from "@/lib/auth/session";
import { getEventById } from "@/lib/events/repository";
import {
  listRegistrations,
  REGISTRATION_STATUSES,
} from "@/lib/events/registrations";
import { updateRegistrationStatusAction } from "@/lib/events/registration-actions";

type RegistrationPageProps = { params: Promise<{ id: string }> };

export default function EventRegistrationsPage({ params }: RegistrationPageProps) {
  return (
    <Suspense fallback={<p className={muted}>Loading registrations…</p>}>
      <Registrations params={params} />
    </Suspense>
  );
}

function formatDate(date: Date): string {
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

async function Registrations({ params }: RegistrationPageProps) {
  await requireAdmin();

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const eventRecord = await getEventById(id);
  if (!eventRecord) notFound();

  const registrations = await listRegistrations(id);

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className={eyebrow}>Events / Registrations</span>
          <h1 className={pageTitle}>{eventRecord.event.title}</h1>
          <p className={muted}>{registrations.length} registration{registrations.length === 1 ? "" : "s"} recorded.</p>
        </div>
        <Link href={`/admin/events/${id}`} className={button()}>Back to event</Link>
      </div>

      <div className={`${glass} overflow-x-auto rounded-[28px] p-2`}>
        {registrations.length === 0 ? (
          <p className="px-6 py-14 text-center text-[var(--muted-foreground)]">No registrations yet.</p>
        ) : (
          <table className="w-full min-w-[900px] border-collapse">
            <thead>
              <tr>
                {[
                  "Attendee",
                  "Contact",
                  "Organization",
                  "Message",
                  "Status",
                  "Registered",
                ].map((heading) => (
                  <th key={heading} className="border-b border-white/20 px-5 py-[18px] text-left text-xs font-semibold uppercase tracking-[0.08em] text-white/70">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {registrations.map((registration) => (
                <tr key={registration.id} className="transition-colors hover:bg-white/[0.04]">
                  <td className="border-b border-white/[0.08] px-5 py-5 align-top">
                    <p className="font-semibold">{registration.name}</p>
                    <p className={`${muted} mt-1 text-xs`}>{registration.email}</p>
                  </td>
                  <td className="border-b border-white/[0.08] px-5 py-5 align-top text-sm text-white/80">{registration.phone || "—"}</td>
                  <td className="border-b border-white/[0.08] px-5 py-5 align-top text-sm text-white/80">{registration.company || "—"}</td>
                  <td className="max-w-[250px] border-b border-white/[0.08] px-5 py-5 align-top text-sm text-white/80">{registration.message || "—"}</td>
                  <td className="border-b border-white/[0.08] px-5 py-5 align-top">
                    <form action={updateRegistrationStatusAction} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={registration.id} />
                      <input type="hidden" name="eventId" value={id} />
                      <select name="status" defaultValue={registration.status} className="rounded-xl border border-white/20 bg-[#19032a] px-3 py-2 text-sm text-white">
                        {REGISTRATION_STATUSES.map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                      <button type="submit" className={button({ size: "sm" })}>Save</button>
                    </form>
                  </td>
                  <td className="border-b border-white/[0.08] px-5 py-5 align-top text-sm text-white/70">{formatDate(registration.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

