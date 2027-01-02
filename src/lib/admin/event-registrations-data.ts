import { asc, desc, eq } from "drizzle-orm";
import { getDatabase } from "@/db";
import { events, eventRegistrations } from "@/db/schema";
import { collectCustomColumns, toEventRegistrationItem } from "@/lib/admin/event-registrations";
import type { EventRegistrationGroup, EventRegistrationItem } from "@/lib/admin/event-registrations";
import { serializeRow } from "@/lib/admin/resources";

function toIsoString(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") return value;
  return "";
}

export async function loadEventRegistrationGroups({
  revealSensitive,
}: {
  revealSensitive: boolean;
}): Promise<EventRegistrationGroup[]> {
  const database = await getDatabase();
  const [eventRows, registrationRows] = await Promise.all([
    database
      .select()
      .from(events)
      .orderBy(desc(events.startsAt), asc(events.title)),
    database
      .select()
      .from(eventRegistrations)
      .orderBy(asc(eventRegistrations.name), asc(eventRegistrations.createdAt)),
  ]);

  const grouped = new Map<string, EventRegistrationItem[]>();
  for (const raw of registrationRows) {
    const serialized = serializeRow("event-registrations", raw as Record<string, unknown>, {
      revealSensitive,
    });
    const eventId = typeof raw.eventId === "string" ? raw.eventId : String(serialized.eventId ?? "");
    const item = toEventRegistrationItem(serialized, revealSensitive);
    const bucket = grouped.get(eventId) ?? [];
    bucket.push(item);
    grouped.set(eventId, bucket);
  }

  return eventRows.map((event) => {
    const registrations = grouped.get(event.id) ?? [];
    return {
      event: {
        id: event.id,
        title: event.title,
        slug: event.slug,
        startsAt: toIsoString(event.startsAt),
        venue: event.venue ?? null,
      },
      customColumns: collectCustomColumns(event.registrationFields, registrations),
      registrations,
    };
  });
}

export async function loadEventRegistrationsForExport(eventId: string) {
  const database = await getDatabase();
  const [event] = await database
    .select()
    .from(events)
    .where(eq(events.id, eventId))
    .limit(1);

  if (!event) return null;

  const rows = await database
    .select()
    .from(eventRegistrations)
    .where(eq(eventRegistrations.eventId, event.id))
    .orderBy(asc(eventRegistrations.name), asc(eventRegistrations.createdAt));

  const registrations = rows.map((raw) =>
    toEventRegistrationItem(
      serializeRow("event-registrations", raw as Record<string, unknown>, {
        revealSensitive: true,
      }),
      true,
    ),
  );

  return {
    event: {
      id: event.id,
      title: event.title,
      slug: event.slug,
      registrationFields: event.registrationFields,
    },
    registrations,
  };
}
