import type { Metadata } from "next";
import ServiceContactPage from "@/components/contact/ServiceContactPage";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Tell NexGenix about your project and our team will get back to you within 24 hours.",
};

/**
 * Consultation CTAs across the site link to `/contact`.
 * This route intentionally only adds the missing page; it does not change any
 * existing component or link.
 */
export default function ContactRoute() {
  return <ServiceContactPage />;
}
