import { z } from "zod";

const optionalUrl = z.union([z.string().url(), z.literal("")]);
const optionalText = z.string().trim();

const image = z.object({
  src: z.string().nullable(),
  alt: z.string().trim(),
});

const speaker = z.object({
  name: z.string().trim(),
  role: z.string().trim(),
  organization: z.string().trim(),
  bio: z.string().trim(),
  image,
  linkedinUrl: optionalUrl,
});

const agendaItem = z.object({
  time: z.string().trim(),
  title: z.string().trim(),
  description: z.string().trim(),
});

const faq = z.object({
  question: z.string().trim(),
  answer: z.string().trim(),
});

const resource = z.object({
  label: z.string().trim(),
  url: optionalUrl,
});

export const EVENT_TYPES = [
  "Seminar",
  "Webinar",
  "Workshop",
  "Conference",
  "Networking",
  "Training",
  "Panel discussion",
  "Meetup",
  "Other",
] as const;

export const EVENT_FORMATS = ["Online", "In-person", "Hybrid"] as const;

export const EVENT_STATUSES = [
  "draft",
  "published",
  "completed",
  "cancelled",
] as const;

export const REGISTRATION_TYPES = ["external", "internal", "none"] as const;

export const eventSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Use lowercase letters, numbers and hyphens only",
      ),
    seo: z.object({
      title: z.string().trim(),
      description: z.string().trim(),
    }),
    title: z.string().trim().min(1, "Event title is required"),
    shortDescription: z.string().trim().min(1, "Short description is required"),
    description: z.string().trim().min(1, "Event description is required"),
    eventType: z.enum(EVENT_TYPES),
    customEventType: optionalText,
    format: z.enum(EVENT_FORMATS),
    topic: optionalText,
    tags: z.array(z.string().trim()),
    status: z.enum(EVENT_STATUSES),
    featured: z.boolean(),
    startAt: z.string().trim().min(1, "Start date and time are required"),
    endAt: z.string().trim().min(1, "End date and time are required"),
    timezone: z.string().trim().min(1, "Timezone is required"),
    venueName: optionalText,
    address: optionalText,
    mapUrl: optionalUrl,
    onlineUrl: optionalUrl,
    registration: z.object({
      type: z.enum(REGISTRATION_TYPES),
      url: optionalUrl,
      deadline: optionalText,
      capacity: z.number().int().positive().nullable(),
      price: optionalText,
      buttonLabel: z.string().trim().min(1),
      collectPhone: z.boolean(),
      collectCompany: z.boolean(),
      collectMessage: z.boolean(),
    }),
    image,
    speakers: z.array(speaker),
    agenda: z.array(agendaItem),
    outcomes: z.array(z.string().trim()),
    audience: optionalText,
    faqs: z.array(faq),
    recordingUrl: optionalUrl,
    resources: z.array(resource),
  })
  .superRefine((event, context) => {
    if (event.status !== "published") return;

    if (event.eventType === "Other" && !event.customEventType) {
      context.addIssue({
        code: "custom",
        path: ["customEventType"],
        message: "Enter a custom event type before publishing",
      });
    }

    if (event.format !== "Online" && !event.venueName) {
      context.addIssue({
        code: "custom",
        path: ["venueName"],
        message: "Venue name is required for in-person and hybrid events",
      });
    }

    if (event.format !== "In-person" && !event.onlineUrl) {
      context.addIssue({
        code: "custom",
        path: ["onlineUrl"],
        message: "Online link is required for online and hybrid events",
      });
    }

    if (event.registration.type === "external" && !event.registration.url) {
      context.addIssue({
        code: "custom",
        path: ["registration", "url"],
        message: "Registration URL is required for external registration",
      });
    }

    if (event.status === "published" && !event.image.src) {
      context.addIssue({
        code: "custom",
        path: ["image", "src"],
        message: "A featured image is required before publishing",
      });
    }
  });

export type EventInput = z.infer<typeof eventSchema>;
export type EventType = (typeof EVENT_TYPES)[number];
export type EventFormat = (typeof EVENT_FORMATS)[number];
export type EventStatus = (typeof EVENT_STATUSES)[number];

