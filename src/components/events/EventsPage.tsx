"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { HomeFooter } from "@/components/home/HomeSections";
import { EVENT_FORMATS, EVENT_TYPES } from "@/lib/events/schema";
import type { PublicEvent } from "@/lib/events/public";
import "./EventsPage.css";

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 4.5 4.5" />
    </svg>
  );
}

function eventTypeLabel(event: PublicEvent): string {
  return event.eventType === "Other" ? event.customEventType || "Other" : event.eventType;
}

function eventStatusLabel(status: PublicEvent["status"]): string {
  const labels: Record<PublicEvent["status"], string> = {
    draft: "Unpublished",
    published: "Published",
    completed: "Completed",
    cancelled: "Cancelled",
  };

  return labels[status];
}

function EventStatus({ status }: { status: PublicEvent["status"] }) {
  return (
    <span className={`events-status events-status--${status}`}>
      <span className="events-status__dot" aria-hidden="true" />
      {eventStatusLabel(status)}
    </span>
  );
}

function formatDate(value: string): string {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!match) return "Date to be announced";

  const [, year, month, day, hour, minute] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  const time = new Date(Date.UTC(1970, 0, 1, Number(hour), Number(minute)));

  return `${date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })} · ${time.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  })}`;
}

function isUpcoming(event: PublicEvent, now: number): boolean {
  const timestamp = Date.parse(`${event.startAt}:00Z`);
  return event.status === "published" && Number.isFinite(timestamp) && timestamp >= now;
}

function EventMedia({ event, featured = false }: { event: PublicEvent; featured?: boolean }) {
  return (
    <div className={featured ? "events-featured__media" : "events-card__media"}>
      {event.image.src ? (
        <Image
          src={event.image.src}
          alt={event.image.alt || event.title}
          fill
          sizes={featured ? "(max-width: 760px) 100vw, 50vw" : "(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 33vw"}
          unoptimized
        />
      ) : (
        <span className="events-card__placeholder">{event.title}</span>
      )}
    </div>
  );
}

function EventCard({ event }: { event: PublicEvent }) {
  return (
    <Link href={`/events/${event.slug}`} className="events-card" aria-label={`View ${event.title} event details`}>
      <EventMedia event={event} />
      <div className="events-card__body">
        <div className="events-card__meta">
          <span>{eventTypeLabel(event)}</span>
          <span>{event.format}</span>
        </div>
        <EventStatus status={event.status} />
        <h3>{event.title}</h3>
        <p>{event.shortDescription}</p>
        <div className="events-card__footer">
          <span>{formatDate(event.startAt)}</span>
          <span aria-hidden="true">→</span>
        </div>
      </div>
    </Link>
  );
}

export default function EventsPage({
  events,
  nowIso,
}: {
  events: PublicEvent[];
  nowIso: string;
}) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All");
  const [format, setFormat] = useState("All");
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [featuredDirection, setFeaturedDirection] = useState<"next" | "previous">("next");
  const now = Date.parse(nowIso);

  const featuredEvents = events.filter((event) => event.featured && event.status === "published");
  const activeFeaturedIndex = featuredEvents.length > 0
    ? Math.min(featuredIndex, featuredEvents.length - 1)
    : 0;
  const featured = featuredEvents[activeFeaturedIndex];

  useEffect(() => {
    if (featuredEvents.length < 2) return;

    const timer = window.setInterval(() => {
      setFeaturedDirection("next");
      setFeaturedIndex((current) => (current + 1) % featuredEvents.length);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [featuredEvents.length]);

  const showPreviousFeatured = () => {
    setFeaturedDirection("previous");
    setFeaturedIndex((current) =>
      current === 0 ? featuredEvents.length - 1 : current - 1,
    );
  };

  const showNextFeatured = () => {
    setFeaturedDirection("next");
    setFeaturedIndex((current) => (current + 1) % featuredEvents.length);
  };
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return events.filter((event) => {
      const matchesType = type === "All" || eventTypeLabel(event) === type || event.eventType === type;
      const matchesFormat = format === "All" || event.format === format;
      const searchable = [
        event.title,
        event.shortDescription,
        event.description,
        event.topic,
        eventTypeLabel(event),
        ...event.tags,
      ].join(" ").toLowerCase();

      return matchesType && matchesFormat && (!normalized || searchable.includes(normalized));
    });
  }, [events, format, query, type]);

  const upcoming = filtered.filter((event) => isUpcoming(event, now));
  const past = filtered.filter((event) => !isUpcoming(event, now));
  const eventTypes = Array.from(new Set(events.map(eventTypeLabel)));

  return (
    <main className="events-page">
      <section className="events-hero" aria-labelledby="events-page-title">
        <div className="events-shell">
          <p className="events-eyebrow">NexGenix experiences</p>
          <h1 id="events-page-title">Ideas worth attending.</h1>
          <p className="events-hero__intro">
            Join seminars, webinars, workshops, and conversations built to help ambitious teams learn, connect, and move forward.
          </p>

          <div className="events-search-row">
            <label className="events-visually-hidden" htmlFor="events-search">Search events</label>
            <div className="events-search">
              <SearchIcon />
              <input id="events-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search events" autoComplete="off" />
            </div>
            <select aria-label="Filter events by format" value={format} onChange={(event) => setFormat(event.target.value)} className="events-select">
              <option value="All">All formats</option>
              {EVENT_FORMATS.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>

          <div className="events-filters" aria-label="Filter events by type">
            {["All", ...EVENT_TYPES.filter((item) => item !== "Other" && eventTypes.includes(item))].map((item) => (
              <button key={item} type="button" className={item === type ? "events-filter events-filter--active" : "events-filter"} onClick={() => setType(item)} aria-pressed={item === type}>
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="events-shell events-content">
        {featured && (
          <div className="events-featured-wrap">
            <section
              key={featured.id}
              className={`events-featured events-featured--${featuredDirection}`}
              aria-labelledby="featured-event-title"
            >
              <div className="events-featured__copy">
                <p className="events-section-label">Featured event</p>
              <EventStatus status={featured.status} />
                <span className="events-featured__type">{eventTypeLabel(featured)} · {featured.format}</span>
                <h2 id="featured-event-title">{featured.title}</h2>
                <p>{featured.shortDescription}</p>
                <div className="events-featured__details">
                  <span>{formatDate(featured.startAt)}</span>
                  <span>{featured.venueName || "Online event"}</span>
                </div>
                <Link href={`/events/${featured.slug}`} className="events-primary-button">View event details <span aria-hidden="true">→</span></Link>
              </div>
              <EventMedia event={featured} featured />
            </section>
            {featuredEvents.length > 1 && (
              <div className="events-featured__controls" aria-label="Featured events carousel controls">
                <button type="button" onClick={showPreviousFeatured} className="events-featured__arrow" aria-label="Previous featured event">
                  <span aria-hidden="true">←</span>
                </button>
                <div className="events-featured__dots" aria-label={`${activeFeaturedIndex + 1} of ${featuredEvents.length} featured events`}>
                  {featuredEvents.map((event, index) => (
                    <button
                      key={event.id}
                      type="button"
                      className={index === activeFeaturedIndex ? "events-featured__dot events-featured__dot--active" : "events-featured__dot"}
                      onClick={() => {
                        setFeaturedDirection(index > activeFeaturedIndex ? "next" : "previous");
                        setFeaturedIndex(index);
                      }}
                      aria-label={`Show featured event ${index + 1}`}
                      aria-current={index === activeFeaturedIndex ? "true" : undefined}
                    />
                  ))}
                </div>
                <button type="button" onClick={showNextFeatured} className="events-featured__arrow" aria-label="Next featured event">
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            )}
          </div>
        )}

        <section className="events-list-section" aria-labelledby="upcoming-events-title">
          <div className="events-section-heading">
            <div>
              <p className="events-section-label">The calendar</p>
              <h2 id="upcoming-events-title">Upcoming events</h2>
            </div>
            <p>{upcoming.length} event{upcoming.length === 1 ? "" : "s"}</p>
          </div>
          {upcoming.length > 0 ? (
            <div className="events-grid">{upcoming.map((event) => <EventCard key={event.id} event={event} />)}</div>
          ) : (
            <div className="events-empty">No upcoming events match your filters. Try another search or check back soon.</div>
          )}
        </section>

        <section className="events-list-section events-past" aria-labelledby="past-events-title">
          <div className="events-section-heading">
            <div>
              <p className="events-section-label">From our archive</p>
              <h2 id="past-events-title">Past events</h2>
            </div>
            <p>{past.length} event{past.length === 1 ? "" : "s"}</p>
          </div>
          {past.length > 0 ? (
            <div className="events-grid">{past.map((event) => <EventCard key={event.id} event={event} />)}</div>
          ) : (
            <div className="events-empty">Past event recordings and highlights will appear here.</div>
          )}
        </section>
      </div>

      <HomeFooter />
    </main>
  );
}

