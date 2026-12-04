import type { Metadata } from "next";
import { Suspense } from "react";
import EventsPage from "@/components/events/EventsPage";
import { loadPublicEvents } from "@/lib/events/public";

export const metadata: Metadata = {
  title: "Our Events",
  description: "Explore upcoming seminars, webinars, workshops, and conversations from NexGenix.",
};

export default function EventsRoute() {
  return (
    <Suspense
      fallback={
        <main className="events-page" aria-busy="true">
          <div className="events-shell events-hero"><p>Loading events…</p></div>
        </main>
      }
    >
      <EventsRouteContent />
    </Suspense>
  );
}

async function EventsRouteContent() {
  const events = await loadPublicEvents();
  return <EventsPage events={events} nowIso={new Date().toISOString()} />;
}

