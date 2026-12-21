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
