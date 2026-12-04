"use client";

import { useState, type FormEvent } from "react";
import { HomeFooter } from "@/components/home/HomeSections";
import "./ServiceContactPage.css";

type SubmitStatus = "idle" | "sent";

/**
 * Service contact page from the supplied 1440px design.
 * The form is interactive but intentionally has no backend yet: submitting
 * clears the fields and shows the same confirmation state used elsewhere.
 * TODO: POST the form data to the real contact endpoint when it is available.
 */
export default function ServiceContactPage() {
  const [status, setStatus] = useState<SubmitStatus>("idle");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.reset();
    setStatus("sent");
  }

  return (
    <main className="service-contact-page">
      <section
        className="service-contact-section"
        aria-labelledby="service-contact-title"
      >
        <div className="service-contact-shell">
          <div className="service-contact-card">
            <h1 id="service-contact-title">Let&apos;s Connect</h1>
            <p className="service-contact-intro">
              We&apos;d love to hear from you. Fill out the form below, and
              we&apos;ll get back to you within 24
              <br />
              hours.
            </p>

            <form className="service-contact-form" onSubmit={handleSubmit}>
              <div className="service-contact-field">
                <label htmlFor="service-name">Your Name</label>
                <input
                  id="service-name"
                  name="name"
                  type="text"
                  required
                  placeholder="Jhon Doe"
                  autoComplete="name"
                />
              </div>

              <div className="service-contact-field">
                <label htmlFor="service-email">Email</label>
                <input
                  id="service-email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>

              <div className="service-contact-field">
                <label htmlFor="service-phone">Phone Number</label>
                <input
                  id="service-phone"
                  name="phone"
                  type="tel"
                  placeholder="+88018666666"
                  autoComplete="tel"
                />
              </div>

              <div className="service-contact-field">
                <label htmlFor="service-subject">Subject</label>
                <input
                  id="service-subject"
                  name="subject"
                  type="text"
                  required
                  placeholder="Subject of you messsage"
                />
              </div>

              <div className="service-contact-field">
                <label htmlFor="service-message">Message</label>
                <textarea
                  id="service-message"
                  name="message"
                  required
                  rows={5}
                  placeholder="Leave us a message.."
                />
              </div>

              <label className="service-contact-terms" htmlFor="service-terms">
                <input
                  id="service-terms"
                  name="terms"
                  type="checkbox"
                  required
                />
                <span>I accept the Terms and Condition</span>
              </label>

              <button className="service-contact-submit" type="submit">
                Send Message
              </button>

              {status === "sent" && (
                <p className="service-contact-status" role="status">
                  Thanks! Your message has been sent.
                </p>
              )}
            </form>
          </div>
        </div>
      </section>

      <HomeFooter />
    </main>
  );
}
