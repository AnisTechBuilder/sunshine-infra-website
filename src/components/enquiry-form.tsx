"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, MessageCircle, Phone } from "lucide-react";
import {
  CONTACT_INFO,
  ENQUIRY_BUDGET_OPTIONS,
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

interface SubmissionConfirmation {
  name: string;
  service: string;
  location: string;
  budget?: string;
}

export function EnquiryForm({ defaultService }: EnquiryFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState<string>(defaultService ?? "");
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("");
  const [message, setMessage] = useState("");
  const [hpReference, setHpReference] = useState("");

  const [fieldErrors, setFieldErrors] = useState<EnquiryFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<SubmissionConfirmation | null>(null);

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
    setFormError(null);

    const payload = {
      name,
      phone,
      email,
      service,
      location,
      budget,
      message,
      hp_reference: hpReference,
    };

    const parsed = enquiryPayloadSchema.safeParse(payload);
    if (!parsed.success) {
      setFieldErrors(extractFieldErrors(parsed.error));
      setFormError("Please review the highlighted fields before submitting.");
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      // Honeypot check: ignore automated bot submissions silently while returning confirmation state
      if (parsed.data.hp_reference.trim() !== "") {
        setConfirmation({
          name: parsed.data.name,
          service: parsed.data.service,
          location: parsed.data.location,
        });
        return;
      }

      // TODO: Connect email/WhatsApp delivery or backend API endpoint here once the owner confirms the delivery workflow.
      setConfirmation({
        name: parsed.data.name,
        service: parsed.data.service,
        location: parsed.data.location,
        budget: parsed.data.budget || undefined,
      });

      setName("");
      setPhone("");
      setEmail("");
      setService(defaultService ?? "");
      setLocation("");
      setBudget("");
      setMessage("");
      setHpReference("");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (confirmation) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="bg-sand-linen border border-champagne-gold p-6 sm:p-8 md:p-10 flex flex-col gap-6"
      >
        <div className="w-12 border-t-2 border-champagne-gold" />
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="w-6 h-6 text-antique-gold shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md uppercase text-antique-gold">
              Enquiry Submitted
            </span>
            <h3 className="font-headline text-headline-md text-on-surface">
              Thank you, {confirmation.name}
            </h3>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Your project details for <strong>{confirmation.service}</strong> in{" "}
              <strong>{confirmation.location}</strong> have been received in our enquiry form.
              For urgent discussions, you can also reach our studio directly by phone or WhatsApp.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <a
            href={CONTACT_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] bg-champagne-gold text-on-accent px-6 py-3 font-label text-label-md uppercase transition-colors duration-state-change hover:bg-antique-gold"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            WhatsApp Studio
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
            onClick={() => setConfirmation(null)}
            className="inline-flex items-center justify-center min-h-[44px] border border-outline-variant px-6 py-3 font-label text-label-md uppercase text-on-surface-variant transition-colors duration-state-change hover:border-matte-black hover:text-on-surface"
          >
            Send Another Enquiry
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

      {formError && (
        <div
          role="alert"
          className="bg-sand-linen border-l-4 border-matte-black border border-outline-variant p-4"
        >
          <p className="font-label text-label-sm uppercase text-matte-black mb-1">
            Form Notice
          </p>
          <p className="font-body text-body-sm text-on-surface">{formError}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Name */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="enquiry-name"
            className="font-label text-label-md uppercase text-on-surface"
          >
            Name <span className="text-antique-gold">*</span>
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
            Phone <span className="text-antique-gold">*</span>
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
            aria-describedby={fieldErrors.phone ? "enquiry-phone-error" : undefined}
            className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-3 font-body text-body-md text-on-surface placeholder:text-warm-grey/70 focus:outline-none focus:border-champagne-gold transition-colors"
          />
          {fieldErrors.phone && (
            <p id="enquiry-phone-error" className="font-body text-body-sm text-red-800">
              {fieldErrors.phone}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Email */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="enquiry-email"
            className="font-label text-label-md uppercase text-on-surface"
          >
            Email <span className="text-antique-gold">*</span>
          </label>
          <input
            id="enquiry-email"
            name="email"
            type="email"
            inputMode="email"
            required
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

        {/* Service Required */}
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
            <option value="">Select a service</option>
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Project Location */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="enquiry-location"
            className="font-label text-label-md uppercase text-on-surface"
          >
            Project Location <span className="text-antique-gold">*</span>
          </label>
          <input
            id="enquiry-location"
            name="location"
            type="text"
            required
            placeholder="City / area (e.g., Sangli, Maharashtra)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            aria-invalid={Boolean(fieldErrors.location)}
            aria-describedby={fieldErrors.location ? "enquiry-location-error" : undefined}
            className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-3 font-body text-body-md text-on-surface placeholder:text-warm-grey/70 focus:outline-none focus:border-champagne-gold transition-colors"
          />
          {fieldErrors.location && (
            <p id="enquiry-location-error" className="font-body text-body-sm text-red-800">
              {fieldErrors.location}
            </p>
          )}
        </div>

        {/* Approximate Budget (Optional) */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="enquiry-budget"
            className="font-label text-label-md uppercase text-on-surface"
          >
            Approximate Budget{" "}
            <span className="text-on-surface-variant">(Optional)</span>
          </label>
          <select
            id="enquiry-budget"
            name="budget"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            aria-invalid={Boolean(fieldErrors.budget)}
            className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-3 font-body text-body-md text-on-surface focus:outline-none focus:border-champagne-gold transition-colors"
          >
            <option value="">Select budget range (optional)</option>
            {ENQUIRY_BUDGET_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Message */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor="enquiry-message"
          className="font-label text-label-md uppercase text-on-surface"
        >
          Message <span className="text-antique-gold">*</span>
        </label>
        <textarea
          id="enquiry-message"
          name="message"
          rows={5}
          required
          placeholder="Tell us about your plot or property dimensions, scope requirements, and expected timeline."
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

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto inline-flex items-center justify-center min-h-[48px] bg-primary text-on-primary px-8 py-4 rounded-none font-label text-label-lg uppercase transition-colors duration-state-change ease-state-change hover:bg-antique-gold hover:text-on-accent disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {isSubmitting ? "Submitting..." : "Send an Enquiry"}
        </button>
        <p className="font-body text-body-sm text-on-surface-variant">
          Fields marked <span className="text-antique-gold">*</span> are required.
        </p>
      </div>
    </form>
  );
}
