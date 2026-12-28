import { and, count, eq } from "drizzle-orm";
import { getOptionalDatabase } from "@/db";
import { eventRegistrations } from "@/db/schema";
import { apiError, validationError } from "@/lib/api-response";
import { honeypotFilled } from "@/lib/request";
import { checkRateLimit } from "@/lib/rate-limit";
import { getEventBySlug } from "@/lib/public-content";
import { saveEventRegistration } from "@/lib/submission-store";
import {
  eventRegistrationSchema,
  normalizeRegistrationFields,
  validateCustomRegistrationAnswers,
} from "@/lib/validation";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  const limit = await checkRateLimit(request, `event-register:${slug}`, {
    limit: 8,
    windowMs: 10 * 60 * 1000,
  });
  if (!limit.allowed) {
    return apiError(429, "RATE_LIMITED", "Too many registration attempts. Please wait a few minutes and try again.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "The submitted form could not be read.");
  }

  if (honeypotFilled(body)) {
    return Response.json({ data: { message: "Thank you. Your registration has been received." } }, { status: 202 });
  }

  const parsed = eventRegistrationSchema.safeParse(body);
  if (!parsed.success) {
    return validationError(
      parsed.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  const event = await getEventBySlug(slug);
  if (!event) {
    return apiError(404, "NOT_FOUND", "This event could not be found.");
  }
  if (event.registrationMode !== "internal") {
    return apiError(400, "REGISTRATION_CLOSED", "Online registration is not available for this event.");
  }

  const customFieldDefs = normalizeRegistrationFields((event as Record<string, unknown>).registrationFields);
  const custom = validateCustomRegistrationAnswers(customFieldDefs, parsed.data.customAnswers ?? {});
  if (custom.errors.length) {
    return validationError(custom.errors);
  }

  if (!parsed.data.email && !parsed.data.phone && !parsed.data.whatsappNumber) {
    return validationError([{ field: "phone", message: "Please provide a phone number, WhatsApp number, or email address." }]);
  }

  const database = await getOptionalDatabase();
  if (database) {
    if (typeof event.capacity === "number" && event.capacity > 0) {
      const [total] = await database
        .select({ value: count() })
        .from(eventRegistrations)
        .where(and(eq(eventRegistrations.eventId, event.id), eq(eventRegistrations.status, "registered")));
      if (Number(total?.value ?? 0) >= event.capacity) {
        return apiError(409, "EVENT_FULL", "This event is fully booked. Please contact the ministry office for help.");
      }
    }

    if (parsed.data.email) {
      const [existing] = await database
        .select({ id: eventRegistrations.id })
        .from(eventRegistrations)
        .where(and(eq(eventRegistrations.eventId, event.id), eq(eventRegistrations.email, parsed.data.email.toLowerCase())))
        .limit(1);
      if (existing) {
        return apiError(409, "ALREADY_REGISTERED", "This email address is already registered for this event.");
      }
    }
  }

  try {
    await saveEventRegistration({
      eventId: event.id,
      name: parsed.data.name,
      email: parsed.data.email ?? null,
      phone: parsed.data.phone ?? null,
      whatsappNumber: parsed.data.whatsappNumber ?? null,
      placeOfResidence: parsed.data.placeOfResidence ?? null,
      customAnswers: custom.cleaned,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.toLowerCase().includes("duplicate") || message.toLowerCase().includes("unique")) {
      return apiError(409, "ALREADY_REGISTERED", "You are already registered for this event.");
    }
    return apiError(503, "SUBMISSION_UNAVAILABLE", "Registration is temporarily unavailable. Please call the ministry office instead.");
  }

  return Response.json(
    { data: { message: "Thank you. Your event registration has been received." } },
    { status: 202 },
  );
}
