import { z } from "zod";
import { ENQUIRY_BUDGET_RANGES, ENQUIRY_SERVICES } from "@content/site-content";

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

const baseNameSchema = z
  .string()
  .transform((v) => sanitizeText(v))
  .pipe(
    z
      .string()
      .min(2, "Please enter your full name (at least 2 characters).")
      .max(120, "Name must be 120 characters or fewer.")
  );

const basePhoneSchema = z
  .string()
  .transform((v) => normalizePhone(v))
  .pipe(
    z
      .string()
      .regex(
        PHONE_REGEX,
        "Enter a valid mobile number with +91 country code (+91 XXXXX XXXXX)."
      )
  );

const optionalEmailSchema = z
  .string()
  .optional()
  .default("")
  .transform((v) => sanitizeText(v))
  .refine(
    (v) => v === "" || z.string().email().max(254).safeParse(v).success,
    "Please enter a valid email address or leave it blank."
  );

const baseMessageSchema = z
  .string()
  .transform((v) => sanitizeText(v, true))
  .pipe(
    z
      .string()
      .min(20, "Please describe your project requirements in at least 20 characters.")
      .max(2000, "Project requirements must be 2,000 characters or fewer.")
  );

/**
 * Full client-side UI form schema (all form controls).
 */
export const enquiryPayloadSchema = z.object({
  name: baseNameSchema,
  phone: basePhoneSchema,
  whatsappNumber: z
    .string()
    .transform((v) => normalizePhone(v))
    .pipe(
      z
        .string()
        .regex(
          PHONE_REGEX,
          "Enter a valid WhatsApp number with +91 country code (+91 XXXXX XXXXX)."
        )
    ),
  email: optionalEmailSchema,
  service: z.enum(ENQUIRY_SERVICES, {
    errorMap: () => ({ message: "Please select a project type." }),
  }),
  location: z
    .string()
    .transform((v) => sanitizeText(v))
    .pipe(
      z
        .string()
        .min(2, "Please enter the project city and area.")
        .max(180, "Location must be 180 characters or fewer.")
    ),
  budgetRange: z.enum(ENQUIRY_BUDGET_RANGES, {
    errorMap: () => ({ message: "Please select an estimated budget range." }),
  }),
  message: baseMessageSchema,
  consent: z.literal(true, {
    errorMap: () => ({
      message: "Please confirm consent so our studio can respond to your enquiry.",
    }),
  }),
  sourcePage: z
    .string()
    .optional()
    .default("/")
    .transform((v) => sanitizeText(v).slice(0, 120) || "/"),
  hp_reference: z.string().optional().default(""),
});

/**
 * Server API schema for POST /api/enquiry:
 * strictly requires name, phone, and message (trimmed + bounded) while validating
 * optional email, whatsappNumber, service, location, budgetRange, consent, and sourcePage.
 */
export const enquiryApiSchema = z.object({
  name: baseNameSchema,
  phone: basePhoneSchema,
  whatsappNumber: z
    .string()
    .optional()
    .default("")
    .transform((v) => normalizePhone(v))
    .refine(
      (v) => v === "" || PHONE_REGEX.test(v),
      "Enter a valid WhatsApp number with +91 country code (+91 XXXXX XXXXX)."
    ),
  email: optionalEmailSchema,
  service: z.enum(ENQUIRY_SERVICES).optional().default("Other"),
  location: z
    .string()
    .optional()
    .default("")
    .transform((v) => sanitizeText(v).slice(0, 180)),
  budgetRange: z.enum(ENQUIRY_BUDGET_RANGES).optional().default("Not sure"),
  message: baseMessageSchema,
  consent: z
    .boolean()
    .optional()
    .default(true)
    .refine((v) => v === true, {
      message: "Please confirm consent so our studio can respond to your enquiry.",
    }),
  sourcePage: z
    .string()
    .optional()
    .default("/")
    .transform((v) => sanitizeText(v).slice(0, 120) || "/"),
  hp_reference: z.string().optional().default(""),
});

export type EnquiryFormInput = z.input<typeof enquiryPayloadSchema>;
export type ValidatedEnquiry = z.output<typeof enquiryPayloadSchema>;

export interface EnquiryFieldErrors {
  name?: string;
  phone?: string;
  whatsappNumber?: string;
  email?: string;
  service?: string;
  location?: string;
  budgetRange?: string;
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
