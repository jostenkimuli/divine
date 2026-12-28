import { z } from "zod";

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const optionalText = (max: number) =>
  z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());

const optionalEmail = z.preprocess(
  emptyToUndefined,
  z.string().trim().email("Please enter a valid email address.").max(254).optional(),
);

export const contactSubmissionSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  email: optionalEmail,
  phone: optionalText(40),
  subject: z.string().trim().min(2, "Please add a subject.").max(140),
  message: z.string().trim().min(10, "Please include a little more detail.").max(4000),
  consent: z.literal(true, {
    error: "Please confirm that we may respond to your enquiry.",
  }),
});

export const prayerRequestSchema = z
  .object({
    requesterName: optionalText(100),
    contactMethod: z.enum(["none", "phone", "email"]),
    contactValue: optionalText(254),
    requestText: z
      .string()
      .trim()
      .min(10, "Please share enough detail for the care team to understand your request.")
      .max(4000),
    consent: z.literal(true, {
      error: "Please confirm that you consent to confidential pastoral care.",
    }),
  })
  .superRefine((data, context) => {
    if (data.contactMethod === "phone" && !data.contactValue) {
      context.addIssue({
        code: "custom",
        path: ["contactValue"],
        message: "Please enter a phone number if you would like a call.",
      });
    }
    if (data.contactMethod === "email" && !data.contactValue) {
      context.addIssue({
        code: "custom",
        path: ["contactValue"],
        message: "Please enter an email address if you would like a reply.",
      });
    }
    if (
      data.contactMethod === "email" &&
      data.contactValue &&
      !z.string().email().safeParse(data.contactValue).success
    ) {
      context.addIssue({
        code: "custom",
        path: ["contactValue"],
        message: "Please enter a valid email address.",
      });
    }
  });

export const newsletterSubscriptionSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(254),
});

export const eventRegistrationFieldTypes = ["text", "tel", "email", "textarea", "select", "checkbox"] as const;
export type EventRegistrationFieldType = (typeof eventRegistrationFieldTypes)[number];
export type EventRegistrationFieldDef = {
  key: string;
  label: string;
  type: EventRegistrationFieldType;
  required?: boolean;
  placeholder?: string;
  options?: string[];
};

export const eventRegistrationFieldDefSchema = z.object({
  key: z.string().trim().min(1).max(40).regex(/^[a-z0-9_]+$/, "Use lowercase letters, numbers, and underscores."),
  label: z.string().trim().min(1).max(80),
  type: z.enum(eventRegistrationFieldTypes),
  required: z.boolean().optional(),
  placeholder: z.string().trim().max(120).optional(),
  options: z.array(z.string().trim().min(1).max(120)).max(30).optional(),
});

export const eventRegistrationFieldsSchema = z.array(eventRegistrationFieldDefSchema).max(20);

export const eventRegistrationSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(120),
  email: optionalEmail,
  phone: optionalText(40),
  whatsappNumber: optionalText(40),
  placeOfResidence: optionalText(160),
  consent: z.literal(true, {
    error: "Please confirm that we may use your details for this event registration.",
  }),
  customAnswers: z.record(z.string(), z.unknown()).optional().default({}),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(254),
  password: z.string().min(1, "Please enter your password.").max(256),
});

export const passwordResetRequestSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(254),
});

export const passwordResetConfirmSchema = z.object({
  token: z.string().min(10).max(512),
  password: z.string().min(12, "Use at least 12 characters.").max(256),
});

export type ContactSubmission = z.infer<typeof contactSubmissionSchema>;
export type PrayerRequest = z.infer<typeof prayerRequestSchema>;
export type NewsletterSubscription = z.infer<typeof newsletterSubscriptionSchema>;
export type EventRegistrationInput = z.infer<typeof eventRegistrationSchema>;

export function normalizeRegistrationFields(value: unknown): EventRegistrationFieldDef[] {
  const parsed = eventRegistrationFieldsSchema.safeParse(value);
  if (!parsed.success) return [];
  const seen = new Set<string>();
  return parsed.data.filter((field) => {
    if (seen.has(field.key)) return false;
    seen.add(field.key);
    return true;
  }).map((field) => ({
    ...field,
    options: field.type === "select" ? (field.options ?? []).filter(Boolean) : undefined,
  }));
}

export function validateCustomRegistrationAnswers(
  fields: EventRegistrationFieldDef[],
  answers: Record<string, unknown>,
) {
  const cleaned: Record<string, string | boolean> = {};
  const errors: { field: string; message: string }[] = [];

  for (const field of fields) {
    const raw = answers[field.key];
    if (field.type === "checkbox") {
      const checked = raw === true || raw === "true" || raw === "on";
      if (field.required && !checked) {
        errors.push({ field: `customAnswers.${field.key}`, message: `${field.label} is required.` });
      }
      if (checked) cleaned[field.key] = true;
      continue;
    }

    const value = typeof raw === "string" ? raw.trim() : "";
    if (field.required && !value) {
      errors.push({ field: `customAnswers.${field.key}`, message: `${field.label} is required.` });
      continue;
    }
    if (!value) continue;

    if (field.type === "email" && !z.string().email().safeParse(value).success) {
      errors.push({ field: `customAnswers.${field.key}`, message: `Enter a valid email for ${field.label}.` });
      continue;
    }
    if (field.type === "select" && field.options?.length && !field.options.includes(value)) {
      errors.push({ field: `customAnswers.${field.key}`, message: `Choose a valid option for ${field.label}.` });
      continue;
    }
    const max = field.type === "textarea" ? 2000 : 200;
    if (value.length > max) {
      errors.push({ field: `customAnswers.${field.key}`, message: `${field.label} is too long.` });
      continue;
    }
    cleaned[field.key] = value;
  }

  return { cleaned, errors };
}
