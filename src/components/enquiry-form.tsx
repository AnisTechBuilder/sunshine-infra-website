"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { MessageCircle } from "lucide-react";
import {
  CONTACT_INFO,
  ENQUIRY_SERVICES,
  type EnquiryServiceOption,
} from "@content/site-content";
import {
  enquiryPayloadSchema,
  extractFieldErrors,
  type EnquiryFieldErrors,
} from "@/lib/enquiry-schema";
import { scrollToEnquiryAndFocusName } from "@/components/enquiry-cta-link";

interface EnquiryFormProps {
  defaultService?: EnquiryServiceOption;
}

interface SubmissionSuccess {
  enquiryId: string;
  status: string;
}

export function EnquiryForm({ defaultService }: EnquiryFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState<string>(defaultService ?? "");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // Honeypot field

  const [fieldErrors, setFieldErrors] = useState<EnquiryFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<SubmissionSuccess | null>(null);

  useEffect(() => {
    function handleHashFocus() {
      if (window.location.hash === "#enquiry") {
        scrollToEnquiryAndFocusName();
      }
    }
    handleHashFocus();
    window.addEventListener("hashchange", handleHashFocus);
    return () => window.removeEventListener("hashchange", handleHashFocus);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const payload = {
      name,
      phone,
      email,
      service,
      message,
      consent,
      website,
    };

    // Client-side validation mirroring server schema
    const parsed = enquiryPayloadSchema.safeParse(payload);
    if (!parsed.success) {
      setFieldErrors(extractFieldErrors(parsed.error));
      setServerError("Please review the highlighted fields before submitting.");
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as {
        ok?: boolean;
        enquiryId?: string;
        status?: string;
        error?: string;
        fieldErrors?: EnquiryFieldErrors;
      };

      if (!response.ok || !result.ok) {
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        setServerError(
          result.error ?? "We could not submit your enquiry right now. Please try again."
        );
        return;
      }

      setSuccess({
        enquiryId: result.enquiryId ?? "RECORDED",
        status: result.status ?? "New",
      });
      setName("");
      setPhone("");
      setEmail("");
      setService(defaultService ?? "");
      setMessage("");
      setConsent(false);
      setWebsite("");
    } catch {
      setServerError(
        "A network error prevented submission. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (success) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="bg-sand-linen border border-champagne-gold p-8 md:p-10 flex flex-col gap-6"
      >
        <div className="w-12 border-t-2 border-champagne-gold" />
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md uppercase text-antique-gold">
            Thank You
          </span>
          <h3 className="font-headline text-headline-md text-on-surface">
            Thank you — your enquiry has been received
          </h3>
          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            Our office will review your project details and reply shortly. If you prefer an
            immediate conversation, you can also reach our studio directly on WhatsApp.
          </p>
        </div>

        <div className="bg-warm-ivory border border-outline-variant p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="font-label text-label-sm uppercase text-on-surface-variant">
              Enquiry Reference ID
            </p>
            <p className="font-body text-body-sm text-on-surface font-medium tabular-nums break-all">
              {success.enquiryId}
            </p>
          </div>
          <span className="inline-flex self-start sm:self-center px-3 py-1 bg-champagne-gold/20 border border-champagne-gold font-label text-label-sm uppercase text-on-surface">
            Status: {success.status}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <a
            href={CONTACT_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-champagne-gold text-on-accent px-6 py-3 font-label text-label-md uppercase transition-colors duration-state-change hover:bg-antique-gold"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            Chat on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setSuccess(null)}
            className="inline-flex items-center justify-center border border-matte-black px-6 py-3 font-label text-label-md uppercase text-on-surface transition-colors duration-state-change hover:bg-matte-black hover:text-warm-ivory"
          >
            Submit another enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-sand-linen/60 border border-outline-variant p-6 md:p-10 flex flex-col gap-6"
    >
      {/* Honeypot anti-spam field — hidden from legitimate users */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="enquiry-website">Website</label>
        <input
          id="enquiry-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {serverError && (
        <div
          role="alert"
          className="bg-warm-ivory border-l-4 border-matte-black border border-outline-variant p-4"
        >
          <p className="font-label text-label-sm uppercase text-matte-black mb-1">
            Submission Notice
          </p>
          <p className="font-body text-body-sm text-on-surface">{serverError}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Name */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="enquiry-name"
            className="font-label text-label-md uppercase text-on-surface"
          >
            Full Name <span className="text-antique-gold">*</span>
          </label>
          <input
            id="enquiry-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder="Your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "enquiry-name-error" : undefined}
            className="w-full bg-warm-ivory border border-outline px-4 py-3 font-body text-body-md text-on-surface placeholder:text-warm-grey/70 focus:outline-none focus:border-champagne-gold transition-colors"
          />
          {fieldErrors.name && (
            <p id="enquiry-name-error" className="font-body text-body-sm text-red-800">
              {fieldErrors.name}
            </p>
          )}
        </div>

        {/* Phone */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="enquiry-phone"
            className="font-label text-label-md uppercase text-on-surface"
          >
            Phone (with country code) <span className="text-antique-gold">*</span>
          </label>
          <input
            id="enquiry-phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            placeholder="+91 98765 43210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={fieldErrors.phone ? "enquiry-phone-error" : "enquiry-phone-hint"}
            className="w-full bg-warm-ivory border border-outline px-4 py-3 font-body text-body-md text-on-surface placeholder:text-warm-grey/70 focus:outline-none focus:border-champagne-gold transition-colors"
          />
          {fieldErrors.phone ? (
            <p id="enquiry-phone-error" className="font-body text-body-sm text-red-800">
              {fieldErrors.phone}
            </p>
          ) : (
            <p id="enquiry-phone-hint" className="font-body text-body-sm text-on-surface-variant">
              Include country code starting with + (e.g. +91 98765 43210).
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Email (optional) */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="enquiry-email"
            className="font-label text-label-md uppercase text-on-surface"
          >
            Email <span className="text-on-surface-variant">(Optional)</span>
          </label>
          <input
            id="enquiry-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "enquiry-email-error" : undefined}
            className="w-full bg-warm-ivory border border-outline px-4 py-3 font-body text-body-md text-on-surface placeholder:text-warm-grey/70 focus:outline-none focus:border-champagne-gold transition-colors"
          />
          {fieldErrors.email && (
            <p id="enquiry-email-error" className="font-body text-body-sm text-red-800">
              {fieldErrors.email}
            </p>
          )}
        </div>

        {/* Service */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="enquiry-service"
            className="font-label text-label-md uppercase text-on-surface"
          >
            Service Required <span className="text-antique-gold">*</span>
          </label>
          <select
            id="enquiry-service"
            name="service"
            required
            value={service}
            onChange={(e) => setService(e.target.value)}
            aria-invalid={Boolean(fieldErrors.service)}
            aria-describedby={fieldErrors.service ? "enquiry-service-error" : undefined}
            className="w-full bg-warm-ivory border border-outline px-4 py-3 font-body text-body-md text-on-surface focus:outline-none focus:border-champagne-gold transition-colors"
          >
            <option value="">Select a discipline</option>
            {ENQUIRY_SERVICES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {fieldErrors.service && (
            <p id="enquiry-service-error" className="font-body text-body-sm text-red-800">
              {fieldErrors.service}
            </p>
          )}
        </div>
      </div>

      {/* Project details */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor="enquiry-message"
          className="font-label text-label-md uppercase text-on-surface"
        >
          Project Details
        </label>
        <textarea
          id="enquiry-message"
          name="message"
          rows={5}
          placeholder="Share your site location, approximate plot or interior area, timeline, and scope expectations."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={Boolean(fieldErrors.message)}
          aria-describedby={fieldErrors.message ? "enquiry-message-error" : undefined}
          className="w-full bg-warm-ivory border border-outline px-4 py-3 font-body text-body-md text-on-surface placeholder:text-warm-grey/70 focus:outline-none focus:border-champagne-gold transition-colors resize-y"
        />
        {fieldErrors.message && (
          <p id="enquiry-message-error" className="font-body text-body-sm text-red-800">
            {fieldErrors.message}
          </p>
        )}
      </div>

      {/* Consent Checkbox */}
      <div className="flex flex-col gap-2">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            id="enquiry-consent"
            name="consent"
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            aria-invalid={Boolean(fieldErrors.consent)}
            aria-describedby={fieldErrors.consent ? "enquiry-consent-error" : undefined}
            className="mt-1 h-4 w-4 border border-outline accent-matte-black shrink-0"
          />
          <span className="font-body text-body-sm text-on-surface-variant text-pretty">
            I agree to SUNSHINE INFRA contacting me about my enquiry and to the processing of my
            details as described in the{" "}
            <Link
              href="/privacy-policy"
              className="underline decoration-champagne-gold underline-offset-4 text-on-surface hover:text-antique-gold"
            >
              Privacy Policy
            </Link>
            .
          </span>
        </label>
        {fieldErrors.consent && (
          <p id="enquiry-consent-error" className="font-body text-body-sm text-red-800">
            {fieldErrors.consent}
          </p>
        )}
      </div>

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center bg-primary text-on-primary px-8 py-4 rounded-none font-label text-label-lg uppercase transition-colors duration-state-change ease-state-change hover:bg-antique-gold hover:text-on-accent disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {isSubmitting ? "Submitting Enquiry..." : "Submit Project Enquiry"}
        </button>
        <p className="font-body text-body-sm text-on-surface-variant">
          Fields marked <span className="text-antique-gold">*</span> are required.
        </p>
      </div>
    </form>
  );
}
