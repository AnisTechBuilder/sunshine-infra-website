"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { MessageCircle, Phone } from "lucide-react";
import {
  CONTACT_INFO,
  ENQUIRY_BUDGET_RANGES,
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
  enquiryId: string;
  reference: string;
  status: string;
}

export function EnquiryForm({ defaultService }: EnquiryFormProps) {
  const pathname = usePathname() || "/";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [sameAsMobile, setSameAsMobile] = useState(true);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState<string>(defaultService ?? "");
  const [location, setLocation] = useState("");
  const [budgetRange, setBudgetRange] = useState<string>("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [hpReference, setHpReference] = useState("");

  const [fieldErrors, setFieldErrors] = useState<EnquiryFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);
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

  const prefilledWhatsappUrl = useMemo(() => {
    const lines = [
      "Hello SUNSHINE INFRA – Saad Nadaf Architects,",
      name.trim() ? `Name: ${name.trim()}` : null,
      phone.trim() ? `Phone: ${phone.trim()}` : null,
      email.trim() ? `Email: ${email.trim()}` : null,
      service ? `Project Type: ${service}` : null,
      location.trim() ? `Location: ${location.trim()}` : null,
      budgetRange ? `Budget: ${budgetRange}` : null,
      message.trim() ? `Project Details: ${message.trim()}` : null,
      savedNoticeId ? `Reference: ${savedNoticeId}` : null,
    ].filter(Boolean);

    const text =
      lines.length > 1
        ? lines.join("\n")
        : "Hello SUNSHINE INFRA – Saad Nadaf Architects, I would like to discuss a new project.";

    return `${CONTACT_INFO.whatsappUrl}?text=${encodeURIComponent(text)}`;
  }, [name, phone, email, service, location, budgetRange, message, savedNoticeId]);

  function handleMobileChange(value: string) {
    setPhone(value);
    if (sameAsMobile) {
      setWhatsappNumber(value);
    }
  }

  function handleSameAsMobileToggle(checked: boolean) {
    setSameAsMobile(checked);
    if (checked) {
      setWhatsappNumber(phone);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);
    setSavedNoticeId(null);

    const effectiveWhatsApp = sameAsMobile ? phone : whatsappNumber;
    const payload = {
      name,
      phone,
      whatsappNumber: effectiveWhatsApp,
      email,
      service,
      location,
      budgetRange,
      message,
      consent,
      sourcePage: pathname,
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
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as {
        ok?: boolean;
        saved?: boolean;
        enquiryId?: string;
        reference?: string;
        status?: string;
        error?: string;
        fieldErrors?: EnquiryFieldErrors;
      };

      if (!response.ok || !result.ok) {
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        if (result.saved && (result.reference || result.enquiryId)) {
          setSavedNoticeId(result.reference ?? result.enquiryId ?? null);
        }
        setServerError(
          result.error ??
            "Your enquiry could not be delivered right now. Please use the WhatsApp or phone buttons below."
        );
        return;
      }

      setSuccess({
        enquiryId: result.enquiryId ?? "RECORDED",
        reference: result.reference ?? result.enquiryId ?? "RECORDED",
        status: result.status ?? "new",
      });
      setName("");
      setPhone("");
      setWhatsappNumber("");
      setSameAsMobile(true);
      setEmail("");
      setService(defaultService ?? "");
      setLocation("");
      setBudgetRange("");
      setMessage("");
      setConsent(false);
      setHpReference("");
    } catch {
      setServerError(
        "A network error prevented submission. Please use the WhatsApp or phone buttons below."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {success ? (
        <div
          role="status"
          aria-live="polite"
          className="bg-sand-linen border border-champagne-gold p-6 sm:p-8 md:p-10 flex flex-col gap-6"
        >
          <div className="w-12 border-t-2 border-champagne-gold" />
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md uppercase text-antique-gold">
              Enquiry Confirmed
            </span>
            <h3 className="font-headline text-headline-md text-on-surface">
              Thank you — your enquiry has been sent to our studio
            </h3>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Our office has received your project details and will reply shortly. If you prefer an
              immediate conversation, reach us directly via WhatsApp or phone below.
            </p>
          </div>

          <div className="bg-warm-ivory border border-outline-variant p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="font-label text-label-sm uppercase text-on-surface-variant">
                Enquiry Reference
              </p>
              <p className="font-body text-body-md text-on-surface font-medium tabular-nums break-all">
                {success.reference}
              </p>
            </div>
            <span className="inline-flex self-start sm:self-center px-3 py-1 bg-champagne-gold/20 border border-champagne-gold font-label text-label-sm uppercase text-on-surface">
              Status: {success.status}
            </span>
          </div>

          <div>
            <button
              type="button"
              onClick={() => setSuccess(null)}
              className="inline-flex items-center justify-center min-h-[44px] border border-matte-black px-6 py-3 font-label text-label-md uppercase text-on-surface transition-colors duration-state-change hover:bg-matte-black hover:text-warm-ivory"
            >
              Submit another enquiry
            </button>
          </div>
        </div>
      ) : (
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
              className="bg-sand-linen border-l-4 border-matte-black border border-outline-variant p-4 flex flex-col gap-2"
            >
              <p className="font-label text-label-sm uppercase text-matte-black">
                Delivery Notice
              </p>
              <p className="font-body text-body-sm text-on-surface">{serverError}</p>
              {savedNoticeId && (
                <p className="font-label text-label-sm uppercase text-on-surface-variant">
                  Saved Reference: {savedNoticeId}
                </p>
              )}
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

            {/* Email (Optional, used as Reply-To) */}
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
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Mobile Number */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="enquiry-phone"
                className="font-label text-label-md uppercase text-on-surface"
              >
                Mobile Number <span className="text-antique-gold">*</span>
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
                onChange={(e) => handleMobileChange(e.target.value)}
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

            {/* WhatsApp Number */}
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="enquiry-whatsapp"
                  className="font-label text-label-md uppercase text-on-surface"
                >
                  WhatsApp Number <span className="text-antique-gold">*</span>
                </label>
                <label className="inline-flex items-center gap-2 text-body-sm text-on-surface-variant cursor-pointer min-h-[28px]">
                  <input
                    type="checkbox"
                    checked={sameAsMobile}
                    onChange={(e) => handleSameAsMobileToggle(e.target.checked)}
                    className="h-4 w-4 accent-matte-black"
                  />
                  <span>Same as mobile</span>
                </label>
              </div>
              <input
                id="enquiry-whatsapp"
                name="whatsappNumber"
                type="tel"
                inputMode="tel"
                required
                readOnly={sameAsMobile}
                placeholder={CONTACT_INFO.phoneHint}
                value={sameAsMobile ? phone : whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                aria-invalid={Boolean(fieldErrors.whatsappNumber)}
                aria-describedby={fieldErrors.whatsappNumber ? "enquiry-whatsapp-error" : undefined}
                className={`w-full min-h-[44px] border border-outline px-4 py-3 font-body text-body-md text-on-surface placeholder:text-warm-grey/70 focus:outline-none focus:border-champagne-gold transition-colors ${
                  sameAsMobile ? "bg-sand-linen/40 text-on-surface-variant" : "bg-warm-ivory"
                }`}
              />
              {fieldErrors.whatsappNumber && (
                <p id="enquiry-whatsapp-error" className="font-body text-body-sm text-red-800">
                  {fieldErrors.whatsappNumber}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Project Type */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="enquiry-service"
                className="font-label text-label-md uppercase text-on-surface"
              >
                Project Type <span className="text-antique-gold">*</span>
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
                <option value="">Select project type</option>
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

            {/* Location */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="enquiry-location"
                className="font-label text-label-md uppercase text-on-surface"
              >
                Site Location (City &amp; Area) <span className="text-antique-gold">*</span>
              </label>
              <input
                id="enquiry-location"
                name="location"
                type="text"
                required
                placeholder="e.g., Vishrambag, Sangli"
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

            {/* Budget Range */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="enquiry-budget"
                className="font-label text-label-md uppercase text-on-surface"
              >
                Budget Range <span className="text-antique-gold">*</span>
              </label>
              <select
                id="enquiry-budget"
                name="budgetRange"
                required
                value={budgetRange}
                onChange={(e) => setBudgetRange(e.target.value)}
                aria-invalid={Boolean(fieldErrors.budgetRange)}
                aria-describedby={fieldErrors.budgetRange ? "enquiry-budget-error" : undefined}
                className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-3 font-body text-body-md text-on-surface focus:outline-none focus:border-champagne-gold transition-colors"
              >
                <option value="">Select budget range</option>
                {ENQUIRY_BUDGET_RANGES.map((range) => (
                  <option key={range} value={range}>
                    {range}
                  </option>
                ))}
              </select>
              {fieldErrors.budgetRange && (
                <p id="enquiry-budget-error" className="font-body text-body-sm text-red-800">
                  {fieldErrors.budgetRange}
                </p>
              )}
            </div>
          </div>

          {/* Requirements (20 to 2000 chars) */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="enquiry-message"
                className="font-label text-label-md uppercase text-on-surface"
              >
                Requirements <span className="text-antique-gold">*</span>
              </label>
              <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                {message.length}/2000
              </span>
            </div>
            <textarea
              id="enquiry-message"
              name="message"
              required
              minLength={20}
              maxLength={2000}
              rows={5}
              placeholder="Describe plot size or built-up area, number of floors or rooms, desired style, and expected timeline (20–2,000 characters)."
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
              {isSubmitting ? "Sending Enquiry..." : "Submit Project Enquiry"}
            </button>
            <p className="font-body text-body-sm text-on-surface-variant">
              Fields marked <span className="text-antique-gold">*</span> are required.
            </p>
          </div>
        </form>
      )}

      {/* Direct WhatsApp & Click-to-Call fallbacks below the form */}
      <div className="bg-sand-linen border border-outline-variant p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-sm uppercase text-on-surface-variant">
            Direct Studio Contact
          </span>
          <p className="font-body text-body-sm text-on-surface">
            Prefer WhatsApp or a phone call? Reach our Sangli office directly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={prefilledWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] bg-champagne-gold text-on-accent px-5 py-2.5 font-label text-label-sm uppercase transition-colors hover:bg-antique-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Chat on WhatsApp</span>
          </a>

          <a
            href={CONTACT_INFO.phoneHref}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] border border-matte-black bg-warm-ivory text-matte-black px-5 py-2.5 font-label text-label-sm uppercase transition-colors hover:bg-matte-black hover:text-warm-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-matte-black"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
            <span>Call {CONTACT_INFO.phone}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
