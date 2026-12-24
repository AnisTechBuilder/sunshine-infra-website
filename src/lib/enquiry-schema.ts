import { z } from "zod";
import {
  ENQUIRY_BUDGET_OPTIONS,
  ENQUIRY_SERVICES,
} from "@content/site-content";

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

export const PHONE_REGEX = /^(\+91[1-9]\d{9}|[6-9]\d{9})$/;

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
          "Enter a valid Indian phone number (e.g. +91 88066 37613 or 10-digit mobile)."
        )
    ),
  email: z
    .string()
    .transform((v) => sanitizeText(v))
    .pipe(
      z
        .string()
        .min(1, "Please enter your email address.")
        .email("Please enter a valid email address.")
        .max(254, "Email address must be 254 characters or fewer.")
    ),
  service: z.enum(ENQUIRY_SERVICES, {
    errorMap: () => ({ message: "Please select a service required." }),
  }),
  location: z
    .string()
    .transform((v) => sanitizeText(v))
    .pipe(
      z
        .string()
        .min(2, "Please enter your project location (city or area).")
        .max(160, "Project location must be 160 characters or fewer.")
    ),
  budget: z
    .union([z.literal(""), z.enum(ENQUIRY_BUDGET_OPTIONS)])
    .optional()
    .default(""),
  message: z
    .string()
    .transform((v) => sanitizeText(v, true))
    .pipe(
      z
        .string()
        .min(10, "Please share brief project details (at least 10 characters).")
        .max(4000, "Message must be 4,000 characters or fewer.")
    ),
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
  location?: string;
  budget?: string;
  message?: string;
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
