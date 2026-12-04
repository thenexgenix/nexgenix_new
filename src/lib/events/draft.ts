import type { EventInput } from "./schema";

export const blankEventImage = () => ({
  src: null as string | null,
  alt: "",
});

export const blankSpeaker = () => ({
  name: "",
  role: "",
  organization: "",
  bio: "",
  image: blankEventImage(),
  linkedinUrl: "",
});

export const blankAgendaItem = () => ({
  time: "",
  title: "",
  description: "",
});

export const blankFaq = () => ({ question: "", answer: "" });

export const blankResource = () => ({ label: "", url: "" });

export function blankEvent(): EventInput {
  return {
    slug: "",
    seo: { title: "", description: "" },
    title: "",
    shortDescription: "",
    description: "",
    eventType: "Seminar",
    customEventType: "",
    format: "Online",
    topic: "",
    tags: [],
    status: "draft",
    featured: false,
    startAt: "",
    endAt: "",
    timezone: "Asia/Dhaka",
    venueName: "",
    address: "",
    mapUrl: "",
    onlineUrl: "",
    registration: {
      type: "external",
      url: "",
      deadline: "",
      capacity: null,
      price: "Free",
      buttonLabel: "Register now",
      collectPhone: false,
      collectCompany: false,
      collectMessage: false,
    },
    image: blankEventImage(),
    speakers: [],
    agenda: [],
    outcomes: [],
    audience: "",
    faqs: [],
    recordingUrl: "",
    resources: [],
  };
}

