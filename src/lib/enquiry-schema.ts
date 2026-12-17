import { z } from "zod";
import { ENQUIRY_SERVICES } from "@content/site-content";

/**
 * Strips control characters (except newlines/tabs in messages) and trims whitespace.
 */
export function sanitizeText(value: string, preserveNewlines = false): string {
  const cleaned = preserveNewlines
    ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    : value.replace(/[\u0000-\u001F\u007F]/g, " ");
  return cleaned.trim();
}

/**
 * Normalizes a phone string by removing spaces, hyphens, dots, and parentheses
 * while preserving a leading `+`.
 */
export function normalizePhone(value: string): string {
  const trimmed = value.trim();
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/[^\d]/g, "");
  return hasPlus ? `+${digits}` : digits;
}

/**
 * Validates Indian phone numbers with explicit +91 country code:
 * must start with +91 followed by 10 digits (e.g. +91 88056 37613).
 */
export const PHONE_REGEX = /^\+91[1-9]\d{9}$/;

export const enquiryPayloadSchema = z.object({
  name: z
    .string()
    .transform((v) => sanitizeText(v))
    .pipe(
      z
        .string()
        .min(2, "Please enter your full name (at least 2 characters).")
        .max(120, "Name must be 120 characters or fewer.")
    ),
  phone: z
    .string()
    .transform((v) => normalizePhone(v))
    .pipe(
      z
        .string()
        .regex(
          PHONE_REGEX,
          "Enter a valid phone number with +91 country code (+91 XXXXX XXXXX)."
        )
    ),
  email: z
    .string()
    .optional()
    .default("")
    .transform((v) => sanitizeText(v))
    .refine(
      (v) => v === "" || z.string().email().max(254).safeParse(v).success,
      "Please enter a valid email address or leave it blank."
    ),
  service: z.enum(ENQUIRY_SERVICES, {
    errorMap: () => ({ message: "Please select a service discipline." }),
  }),
  message: z
    .string()
    .optional()
    .default("")
    .transform((v) => sanitizeText(v, true))
    .refine(
      (v) => v.length <= 4000,
      "Project details must be 4,000 characters or fewer."
    ),
  consent: z.literal(true, {
    errorMap: () => ({
      message: "Please confirm consent so our studio can respond to your enquiry.",
    }),
  }),
  // Hidden honeypot anti-spam field: must remain empty
  hp_reference: z.string().optional().default(""),
});

export type EnquiryFormInput = z.input<typeof enquiryPayloadSchema>;
export type ValidatedEnquiry = z.output<typeof enquiryPayloadSchema>;

export interface EnquiryFieldErrors {
  name?: string;
  phone?: string;
  email?: string;
  service?: string;
  message?: string;
  consent?: string;
}

export function extractFieldErrors(error: z.ZodError): EnquiryFieldErrors {
  const fieldErrors: EnquiryFieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && !(field in fieldErrors)) {
      fieldErrors[field as keyof EnquiryFieldErrors] = issue.message;
    }
  }
  return fieldErrors;
}
