"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useRef } from "react";
import {
  alertError,
  button,
  glass,
  muted,
} from "@/components/admin/styles";
import {
  EVENT_FORMATS,
  EVENT_TYPES,
  REGISTRATION_TYPES,
  type EventInput,
} from "@/lib/events/schema";
import { saveEventAction, type SaveEventState } from "@/lib/events/actions";
import {
  blankAgendaItem,
  blankFaq,
  blankResource,
  blankSpeaker,
} from "@/lib/events/draft";
import { RepeatList, StringList } from "@/components/admin/project-editor/primitives";
import { ImageField, NumberField, Section, SelectField, TextArea, TextField, Toggle } from "./primitives";
import { UnsavedChangesGuard } from "@/components/admin/UnsavedChangesGuard";

const initialState: SaveEventState = { errors: [] };

export function EventEditor({ id, initial }: { id?: number; initial: EventInput }) {
  const [draft, setDraft] = useState<EventInput>(initial);
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(saveEventAction, initialState);
  const isDirty = JSON.stringify(draft) !== JSON.stringify(initial);

  const update = <K extends keyof EventInput>(key: K, value: EventInput[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const setRegistration = (patch: Partial<EventInput["registration"]>) =>
    update("registration", { ...draft.registration, ...patch });

  return (
    <UnsavedChangesGuard isDirty={isDirty} onSave={() => formRef.current?.requestSubmit()} backHref="/admin/events">
      <form ref={formRef} action={formAction} className="grid gap-6">
      {id !== undefined && <input type="hidden" name="id" value={id} />}
      <input type="hidden" name="payload" value={JSON.stringify(draft)} />

      <div className={`${glass} sticky top-4 z-10 flex flex-wrap items-center justify-between gap-4 rounded-[24px] p-4`}>
        <div className="flex flex-wrap items-center gap-3">
          <p className={muted}>
            {id !== undefined ? "Editing event" : "New event"}. Save a draft while
            you prepare the page, then publish it when ready.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/events" className={button({ variant: "danger" })}>
            Cancel
          </Link>
          <button type="submit" disabled={pending} className={button({ variant: "primary", size: "lg" })}>
            {pending ? "Saving…" : "Save event"}
          </button>
        </div>
      </div>

      {state.errors.length > 0 && (
        <div className={alertError} role="alert">
          <p className="font-semibold">Please fix these before saving:</p>
          <ul className="mt-2 list-disc pl-5">
            {state.errors.map((error, index) => <li key={index}>{error}</li>)}
          </ul>
        </div>
      )}

      <Section title="Basics" description="The event identity, URL, and search preview.">
        <div className="grid gap-5 md:grid-cols-2">
          <TextField label="Event title" value={draft.title} onChange={(title) => update("title", title)} placeholder="e.g. The Future of Digital Growth" required />
          <TextField label="URL slug" value={draft.slug} onChange={(slug) => update("slug", slug)} placeholder="future-of-digital-growth" required />
          <SelectField label="Event type" value={draft.eventType} options={EVENT_TYPES} onChange={(eventType) => update("eventType", eventType as EventInput["eventType"])} required />
          {draft.eventType === "Other" && (
            <TextField label="Custom event type" value={draft.customEventType} onChange={(customEventType) => update("customEventType", customEventType)} placeholder="e.g. Roundtable discussion" required={draft.status === "published"} />
          )}
          <TextField label="Topic or category" value={draft.topic} onChange={(topic) => update("topic", topic)} placeholder="Digital transformation" />
        </div>
        <TextField label="Short description" value={draft.shortDescription} onChange={(shortDescription) => update("shortDescription", shortDescription)} placeholder="One sentence shown on event cards" required />
        <TextArea label="Full description" value={draft.description} onChange={(description) => update("description", description)} rows={7} required />
        <TextField label="Tags, separated by commas" value={draft.tags.join(", ")} onChange={(tags) => update("tags", tags.split(",").map((tag) => tag.trim()).filter(Boolean))} placeholder="AI, marketing, growth" />
        <div className="grid gap-5 md:grid-cols-2">
          <TextField label="SEO title" value={draft.seo.title} onChange={(title) => update("seo", { ...draft.seo, title })} />
          <TextArea label="SEO description" value={draft.seo.description} onChange={(description) => update("seo", { ...draft.seo, description })} rows={3} />
        </div>
      </Section>

      <Section title="Schedule and location" description="When and where the event takes place.">
        <div className="grid gap-5 md:grid-cols-2">
          <TextField label="Starts" type="datetime-local" value={draft.startAt} onChange={(startAt) => update("startAt", startAt)} required />
          <TextField label="Ends" type="datetime-local" value={draft.endAt} onChange={(endAt) => update("endAt", endAt)} required />
          <TextField label="Timezone" value={draft.timezone} onChange={(timezone) => update("timezone", timezone)} placeholder="Asia/Dhaka" required />
          <SelectField label="Format" value={draft.format} options={EVENT_FORMATS} onChange={(format) => update("format", format as EventInput["format"])} required />
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <TextField label="Venue name" value={draft.venueName} onChange={(venueName) => update("venueName", venueName)} placeholder="Venue name" required={draft.status === "published" && draft.format !== "Online"} />
          <TextField label="Address" value={draft.address} onChange={(address) => update("address", address)} placeholder="Full address" />
          <TextField label="Map URL" type="url" value={draft.mapUrl} onChange={(mapUrl) => update("mapUrl", mapUrl)} placeholder="https://maps.google.com/..." />
          <TextField label="Online event URL" type="url" value={draft.onlineUrl} onChange={(onlineUrl) => update("onlineUrl", onlineUrl)} placeholder="https://zoom.us/..." required={draft.status === "published" && draft.format !== "In-person"} />
        </div>
      </Section>

      <Section title="Publishing and registration" description="Control how this event appears and how people join it.">
        <div className="grid gap-5 md:grid-cols-2">
          <SelectField label="Visibility status" value={draft.status === "draft" ? "unpublished" : draft.status} options={["unpublished", "published", "completed", "cancelled"]} onChange={(status) => update("status", (status === "unpublished" ? "draft" : status) as EventInput["status"])} required />
          <div className="flex flex-wrap items-end gap-5 pb-2">
            <Toggle label="Feature this event" checked={draft.featured} onChange={(featured) => update("featured", featured)} />
          </div>
          <SelectField
            label="Registration type"
            value={draft.registration.type}
            options={REGISTRATION_TYPES.map((type) => ({
              value: type,
              label:
                type === "internal"
                  ? "Internal form"
                  : type === "external"
                    ? "External link"
                    : "No registration",
            }))}
            onChange={(type) => setRegistration({ type: type as EventInput["registration"]["type"] })}
            required
          />
          {draft.registration.type !== "none" && (
            <TextField label="Registration button label" value={draft.registration.buttonLabel} onChange={(buttonLabel) => setRegistration({ buttonLabel })} required />
          )}
          {draft.registration.type === "external" && (
            <TextField label="External registration URL" type="url" value={draft.registration.url} onChange={(url) => setRegistration({ url })} placeholder="https://eventbrite.com/..." required={draft.status === "published"} />
          )}
          {draft.registration.type === "internal" && (
            <div className="grid gap-3 rounded-[20px] border border-white/10 bg-white/[0.03] p-4">
              <p className="text-sm font-semibold">Internal form fields</p>
              <Toggle label="Collect phone number" checked={draft.registration.collectPhone} onChange={(collectPhone) => setRegistration({ collectPhone })} />
              <Toggle label="Collect company or organization" checked={draft.registration.collectCompany} onChange={(collectCompany) => setRegistration({ collectCompany })} />
              <Toggle label="Collect an optional message" checked={draft.registration.collectMessage} onChange={(collectMessage) => setRegistration({ collectMessage })} />
            </div>
          )}
          <TextField label="Registration deadline" type="datetime-local" value={draft.registration.deadline} onChange={(deadline) => setRegistration({ deadline })} />
          <NumberField label="Capacity" nullable value={draft.registration.capacity} onChange={(capacity) => setRegistration({ capacity })} />
          <TextField label="Price label" value={draft.registration.price} onChange={(price) => setRegistration({ price })} placeholder="Free or BDT 500" />
        </div>
      </Section>

      <Section title="Media" description="The visual used on cards, the featured section, and the event page.">
        <ImageField value={draft.image} onChange={(image) => update("image", image)} required={draft.status === "published"} />
      </Section>

      <Section title="Speakers" description="Add hosts, panelists, or facilitators.">
        <RepeatList
          items={draft.speakers}
          onChange={(speakers) => update("speakers", speakers)}
          createItem={blankSpeaker}
          addLabel="Add speaker"
          renderItem={(speaker, setSpeaker, index) => (
            <div className="grid gap-4 md:grid-cols-2">
              <TextField label={`Speaker ${index + 1} name`} value={speaker.name} onChange={(name) => setSpeaker({ ...speaker, name })} />
              <TextField label="Role" value={speaker.role} onChange={(role) => setSpeaker({ ...speaker, role })} />
              <TextField label="Organization" value={speaker.organization} onChange={(organization) => setSpeaker({ ...speaker, organization })} />
              <TextField label="LinkedIn URL" type="url" value={speaker.linkedinUrl} onChange={(linkedinUrl) => setSpeaker({ ...speaker, linkedinUrl })} />
              <div className="md:col-span-2"><TextArea label="Bio" value={speaker.bio} onChange={(bio) => setSpeaker({ ...speaker, bio })} rows={3} /></div>
            </div>
          )}
        />
      </Section>

      <Section title="Agenda and outcomes" description="Help attendees understand what the event includes.">
        <RepeatList
          label="Agenda items"
          items={draft.agenda}
          onChange={(agenda) => update("agenda", agenda)}
          createItem={blankAgendaItem}
          addLabel="Add agenda item"
          renderItem={(item, setItem, index) => (
            <div className="grid gap-4 md:grid-cols-[180px_1fr]">
              <TextField label={`Time ${index + 1}`} value={item.time} onChange={(time) => setItem({ ...item, time })} placeholder="10:00 AM" />
              <TextField label="Title" value={item.title} onChange={(title) => setItem({ ...item, title })} />
              <div className="md:col-span-2"><TextArea label="Description" value={item.description} onChange={(description) => setItem({ ...item, description })} rows={2} /></div>
            </div>
          )}
        />
        <StringList label="Learning outcomes" items={draft.outcomes} onChange={(outcomes) => update("outcomes", outcomes)} itemLabel="Outcome" addLabel="Add outcome" multiline />
        <TextArea label="Who should attend?" value={draft.audience} onChange={(audience) => update("audience", audience)} rows={3} />
      </Section>

      <Section title="FAQs and resources" description="Optional support content for attendees before and after the event.">
        <RepeatList
          label="Frequently asked questions"
          items={draft.faqs}
          onChange={(faqs) => update("faqs", faqs)}
          createItem={blankFaq}
          addLabel="Add FAQ"
          renderItem={(faq, setFaq, index) => (
            <div className="grid gap-4">
              <TextField label={`Question ${index + 1}`} value={faq.question} onChange={(question) => setFaq({ ...faq, question })} />
              <TextArea label="Answer" value={faq.answer} onChange={(answer) => setFaq({ ...faq, answer })} rows={3} />
            </div>
          )}
        />
        <TextField label="Recording URL" type="url" value={draft.recordingUrl} onChange={(recordingUrl) => update("recordingUrl", recordingUrl)} placeholder="https://youtube.com/..." />
        <RepeatList
          label="Downloadable resources"
          items={draft.resources}
          onChange={(resources) => update("resources", resources)}
          createItem={blankResource}
          addLabel="Add resource"
          renderItem={(resource, setResource, index) => (
            <div className="grid gap-4 md:grid-cols-2">
              <TextField label={`Resource ${index + 1} label`} value={resource.label} onChange={(label) => setResource({ ...resource, label })} />
              <TextField label="Resource URL" type="url" value={resource.url} onChange={(url) => setResource({ ...resource, url })} />
            </div>
          )}
        />
      </Section>
      </form>
    </UnsavedChangesGuard>
  );
}

