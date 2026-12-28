import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { getOptionalDatabase } from "@/db";
import {
  contactSubmissions,
  eventRegistrations,
  newsletterSubscriptions,
  prayerRequests,
} from "@/db/schema";
import { encryptSensitive, generateToken, hashToken } from "@/lib/crypto";
import type {
  ContactSubmission,
  NewsletterSubscription,
  PrayerRequest,
} from "@/lib/validation";

type StoredSubmission = {
  id: string;
  receivedAt: string;
  payload: unknown;
};

const globalSubmissionStore = globalThis as typeof globalThis & {
  __adwmiSubmissionStore?: Map<string, StoredSubmission>;
};

const store =
  globalSubmissionStore.__adwmiSubmissionStore ?? new Map<string, StoredSubmission>();
globalSubmissionStore.__adwmiSubmissionStore = store;

function requireProductionDatabase<T>(database: T): T {
  if (!database && process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL is required for public submissions in production.");
  }
  return database;
}

function encryptOptional(value: string | null | undefined) {
  return value ? encryptSensitive(value) : null;
}

export async function saveContactSubmission(payload: ContactSubmission) {
  const database = requireProductionDatabase(await getOptionalDatabase());

  if (database) {
    const [row] = await database
      .insert(contactSubmissions)
      .values({
        name: payload.name,
        email: encryptOptional(payload.email ?? null),
        phone: encryptOptional(payload.phone ?? null),
        subject: payload.subject,
        message: payload.message,
        consentAt: new Date(),
      })
      .returning({ id: contactSubmissions.id });

    return row.id;
  }

  const id = randomUUID();
  store.set(`contact:${id}`, {
    id,
    receivedAt: new Date().toISOString(),
    payload,
  });
  return id;
}

export async function savePrayerRequest(payload: PrayerRequest) {
  const database = requireProductionDatabase(await getOptionalDatabase());

  if (database) {
    const [row] = await database
      .insert(prayerRequests)
      .values({
        requesterName: encryptOptional(payload.requesterName ?? null),
        contactMethod: payload.contactMethod,
        contactValue: encryptOptional(payload.contactValue ?? null),
        requestText: payload.requestText,
        consentAt: new Date(),
        confidentialityLevel: "restricted",
      })
      .returning({ id: prayerRequests.id });

    return row.id;
  }

  const id = randomUUID();
  store.set(`prayer:${id}`, {
    id,
    receivedAt: new Date().toISOString(),
    payload,
  });
  return id;
}

export async function saveNewsletterSubscription(payload: NewsletterSubscription) {
  const database = requireProductionDatabase(await getOptionalDatabase());
  const unsubscribeToken = generateToken(24);

  if (database) {
    await database
      .insert(newsletterSubscriptions)
      .values({
        email: payload.email.toLowerCase(),
        consentAt: new Date(),
        unsubscribeTokenHash: hashToken(unsubscribeToken),
        status: "active",
      })
      .onConflictDoUpdate({
        target: newsletterSubscriptions.email,
        set: {
          status: "active",
          updatedAt: new Date(),
          unsubscribeTokenHash: hashToken(unsubscribeToken),
        },
      });

    return { id: "database", unsubscribeToken };
  }

  const id = randomUUID();
  store.set(`newsletter:${id}`, {
    id,
    receivedAt: new Date().toISOString(),
    payload,
  });
  return { id, unsubscribeToken };
}

export type EventRegistrationPayload = {
  eventId: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  whatsappNumber?: string | null;
  placeOfResidence?: string | null;
  customAnswers?: Record<string, string | boolean>;
};

export async function saveEventRegistration(payload: EventRegistrationPayload) {
  const database = requireProductionDatabase(await getOptionalDatabase());

  if (database) {
    const [row] = await database
      .insert(eventRegistrations)
      .values({
        eventId: payload.eventId,
        name: payload.name,
        email: payload.email?.toLowerCase() || null,
        phone: encryptOptional(payload.phone ?? null),
        whatsappNumber: encryptOptional(payload.whatsappNumber ?? null),
        placeOfResidence: encryptOptional(payload.placeOfResidence ?? null),
        customAnswers: payload.customAnswers ?? {},
        status: "registered",
      })
      .returning({ id: eventRegistrations.id });

    return row.id;
  }

  const id = randomUUID();
  store.set(`event-registration:${id}`, {
    id,
    receivedAt: new Date().toISOString(),
    payload,
  });
  return id;
}

export async function unsubscribeNewsletter(token: string) {
  const database = requireProductionDatabase(await getOptionalDatabase());
  const tokenHash = hashToken(token);

  if (database) {
    const [row] = await database
      .update(newsletterSubscriptions)
      .set({ status: "unsubscribed", updatedAt: new Date() })
      .where(
        and(
          eq(newsletterSubscriptions.unsubscribeTokenHash, tokenHash),
          eq(newsletterSubscriptions.status, "active"),
        ),
      )
      .returning({ id: newsletterSubscriptions.id });

    return Boolean(row);
  }

  return false;
}
