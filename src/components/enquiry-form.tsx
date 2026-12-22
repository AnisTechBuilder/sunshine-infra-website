"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Mail, Phone } from "lucide-react";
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
import { scrollToInquiryAndFocusName } from "@/components/enquiry-cta-link";

interface EnquiryFormProps {
  defaultService?: EnquiryServiceOption;
}

interface SubmissionSuccess {
  mailtoHref: string;
  service: string;
}

export function EnquiryForm({ defaultService }: EnquiryFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState<string>(defaultService ?? "");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [hpReference, setHpReference] = useState("");

  const [fieldErrors, setFieldErrors] = useState<EnquiryFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<SubmissionSuccess | null>(null);

  useEffect(() => {
    function handleHashFocus() {
      if (window.location.hash === "#inquiry") {
        scrollToInquiryAndFocusName("inquiry");
      } else if (window.location.hash === "#enquiry") {
        scrollToInquiryAndFocusName("enquiry");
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
      hp_reference: hpReference,
    };

    const parsed = enquiryPayloadSchema.safeParse(payload);
    if (!parsed.success) {
      setFieldErrors(extractFieldErrors(parsed.error));
      setServerError("Please review the highlighted fields before submitting.");
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      if (parsed.data.hp_reference.trim() !== "") {
        setSuccess({
          mailtoHref: CONTACT_INFO.emailHref,
          service: parsed.data.service,
        });
        return;
      }

      const subject = `Project Enquiry (${parsed.data.service}) — ${parsed.data.name}`;
      const bodyLines = [
        `Name: ${parsed.data.name}`,
        `Phone: ${parsed.data.phone}`,
        parsed.data.email ? `Email: ${parsed.data.email}` : null,
        `Service Required: ${parsed.data.service}`,
        "",
        "Project Details:",
        parsed.data.message || "N/A",
      ].filter((line): line is string => line !== null);

      const mailtoHref = `mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(bodyLines.join("\n"))}`;

      setSuccess({
        mailtoHref,
        service: parsed.data.service,
      });
      setName("");
      setPhone("");
      setEmail("");
      setService(defaultService ?? "");
      setMessage("");
      setConsent(false);
      setHpReference("");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (success) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="bg-sand-linen border border-champagne-gold p-6 sm:p-8 md:p-10 flex flex-col gap-6"
      >
        <div className="w-12 border-t-2 border-champagne-gold" />
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md uppercase text-antique-gold">
            Enquiry Prepared
          </span>
          <h3 className="font-headline text-headline-md text-on-surface">
            Thank you — connect directly with our studio
          </h3>
          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            Your project details have been prepared. Send them to our office via email or call our
            studio team directly to schedule a consultation.
          </p>
        </div>

        <div className="bg-warm-ivory border border-outline-variant p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="font-label text-label-sm uppercase text-on-surface-variant">
              Selected Discipline
            </p>
            <p className="font-body text-body-sm text-on-surface font-medium">
              {success.service}
            </p>
          </div>
          <span className="inline-flex self-start sm:self-center px-3 py-1 bg-champagne-gold/20 border border-champagne-gold font-label text-label-sm uppercase text-on-surface">
            Ready to Send
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <a
            href={success.mailtoHref}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] bg-champagne-gold text-on-accent px-6 py-3 font-label text-label-md uppercase transition-colors duration-state-change hover:bg-antique-gold"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            Email Studio
          </a>
          <a
            href={CONTACT_INFO.phoneHref}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] border border-matte-black px-6 py-3 font-label text-label-md uppercase text-on-surface transition-colors duration-state-change hover:bg-matte-black hover:text-warm-ivory"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
            Call {CONTACT_INFO.phone}
          </a>
          <button
            type="button"
            onClick={() => setSuccess(null)}
            className="inline-flex items-center justify-center min-h-[44px] border border-outline-variant px-6 py-3 font-label text-label-md uppercase text-on-surface-variant transition-colors duration-state-change hover:border-matte-black hover:text-on-surface"
          >
            Prepare another enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-warm-ivory border border-outline-variant p-6 sm:p-8 md:p-10 flex flex-col gap-6"
    >
      {/* Hidden honeypot anti-spam control — invisible to users and screen readers */}
      <input
        type="text"
        name="hp_reference"
        value={hpReference}
        onChange={(e) => setHpReference(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      {serverError && (
        <div
          role="alert"
          className="bg-sand-linen border-l-4 border-matte-black border border-outline-variant p-4"
        >
          <p className="font-label text-label-sm uppercase text-matte-black mb-1">
            Submission Notice
          </p>
          <p className="font-body text-body-sm text-on-surface">{serverError}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Full Name */}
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
            className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-3 font-body text-body-md text-on-surface placeholder:text-warm-grey/70 focus:outline-none focus:border-champagne-gold transition-colors"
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
            inputMode="tel"
            required
            autoComplete="tel"
            placeholder={CONTACT_INFO.phoneHint}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={fieldErrors.phone ? "enquiry-phone-error" : "enquiry-phone-hint"}
            className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-3 font-body text-body-md text-on-surface placeholder:text-warm-grey/70 focus:outline-none focus:border-champagne-gold transition-colors"
          />
          {fieldErrors.phone ? (
            <p id="enquiry-phone-error" className="font-body text-body-sm text-red-800">
              {fieldErrors.phone}
            </p>
          ) : (
            <p id="enquiry-phone-hint" className="font-body text-body-sm text-on-surface-variant">
              {CONTACT_INFO.phoneHint}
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
            inputMode="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "enquiry-email-error" : undefined}
            className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-3 font-body text-body-md text-on-surface placeholder:text-warm-grey/70 focus:outline-none focus:border-champagne-gold transition-colors"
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
            className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-3 font-body text-body-md text-on-surface focus:outline-none focus:border-champagne-gold transition-colors"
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
          Project Details <span className="text-on-surface-variant">(Optional)</span>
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
        <label className="flex items-start gap-3 min-h-[44px] py-1 cursor-pointer">
          <input
            id="enquiry-consent"
            name="consent"
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            aria-invalid={Boolean(fieldErrors.consent)}
            aria-describedby={fieldErrors.consent ? "enquiry-consent-error" : undefined}
            className="mt-1 h-5 w-5 border border-outline accent-matte-black shrink-0"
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

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto inline-flex items-center justify-center min-h-[48px] bg-primary text-on-primary px-8 py-4 rounded-none font-label text-label-lg uppercase transition-colors duration-state-change ease-state-change hover:bg-antique-gold hover:text-on-accent disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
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
