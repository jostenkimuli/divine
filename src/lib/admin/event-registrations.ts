export const REGISTRATION_TIMEZONE = "Africa/Kampala";

export type RegistrationCustomField = {
  key: string;
  label: string;
  type?: string;
};

export type EventRegistrationItem = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  whatsappNumber: string | null;
  placeOfResidence: string | null;
  customAnswers: Record<string, unknown>;
  status: string;
  createdAt: string;
};

export type EventRegistrationEventSummary = {
  id: string;
  title: string;
  slug: string;
  startsAt: string;
  venue: string | null;
};

export type EventRegistrationGroup = {
  event: EventRegistrationEventSummary;
  customColumns: RegistrationCustomField[];
  registrations: EventRegistrationItem[];
};

const STATUS_LABELS: Record<string, string> = {
  registered: "Registered",
  waitlisted: "Waitlisted",
  attended: "Attended",
  cancelled: "Cancelled",
};

const STATUS_BADGE_CLASSES: Record<string, string> = {
  registered: "bg-blue-50 text-blue-800 ring-blue-200",
  waitlisted: "bg-amber-50 text-amber-800 ring-amber-200",
  attended: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  cancelled: "bg-red-50 text-red-700 ring-red-200",
};

export function registrationStatusLabel(status: string): string {
  if (STATUS_LABELS[status]) return STATUS_LABELS[status];
  const cleaned = status.replaceAll("_", " ").trim();
  return cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : "Unknown";
}

export function registrationStatusBadgeClass(status: string): string {
  return (
    STATUS_BADGE_CLASSES[status] ?? "bg-slate-100 text-slate-700 ring-slate-200"
  );
}

function nullableText(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

/**
 * Maps a serialized `event-registrations` row (from `serializeRow`) to the shape
 * safe to pass to pages/components. When `revealSensitive` is false, protected
 * fields and custom answers are always nulled out regardless of input.
 */
export function toEventRegistrationItem(
  serialized: Record<string, unknown>,
  revealSensitive: boolean,
): EventRegistrationItem {
  const answers = serialized.customAnswers;
  return {
    id: String(serialized.id ?? ""),
    name: typeof serialized.name === "string" ? serialized.name : "",
    email: revealSensitive ? nullableText(serialized.email) : null,
    phone: revealSensitive ? nullableText(serialized.phone) : null,
    whatsappNumber: revealSensitive ? nullableText(serialized.whatsappNumber) : null,
    placeOfResidence: revealSensitive ? nullableText(serialized.placeOfResidence) : null,
    customAnswers:
      revealSensitive && answers && typeof answers === "object" && !Array.isArray(answers)
        ? (answers as Record<string, unknown>)
        : {},
    status: typeof serialized.status === "string" ? serialized.status : "registered",
    createdAt:
      serialized.createdAt instanceof Date
        ? serialized.createdAt.toISOString()
        : typeof serialized.createdAt === "string"
          ? serialized.createdAt
          : "",
  };
}

const dateTimeFormatterCache = new Map<string, Intl.DateTimeFormat>();

export function formatRegistrationDate(
  value: string | Date | null | undefined,
  timeZone: string = REGISTRATION_TIMEZONE,
): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  let formatter = dateTimeFormatterCache.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    dateTimeFormatterCache.set(timeZone, formatter);
  }
  return formatter.format(date);
}

export function humanizeCustomKey(key: string): string {
  const cleaned = key.replaceAll("_", " ").replace(/\s+/g, " ").trim();
  if (!cleaned) return "Custom answer";
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

/**
 * Ordered custom question columns: configured event fields first (in builder order),
 * then any additional keys stored on answers that are not in the configuration.
 */
export function collectCustomColumns(
  registrationFields: unknown,
  rows: Array<{ customAnswers?: Record<string, unknown> }>,
): RegistrationCustomField[] {
  const columns: RegistrationCustomField[] = [];
  const seen = new Set<string>();

  if (Array.isArray(registrationFields)) {
    for (const raw of registrationFields) {
      if (!raw || typeof raw !== "object") continue;
      const candidate = raw as Record<string, unknown>;
      if (typeof candidate.key !== "string" || !candidate.key || seen.has(candidate.key)) continue;
      seen.add(candidate.key);
      columns.push({
        key: candidate.key,
        label:
          typeof candidate.label === "string" && candidate.label.trim()
            ? candidate.label
            : humanizeCustomKey(candidate.key),
        type: typeof candidate.type === "string" ? candidate.type : undefined,
      });
    }
  }

  for (const row of rows) {
    const answers = row.customAnswers;
    if (!answers || typeof answers !== "object") continue;
    for (const key of Object.keys(answers)) {
      if (seen.has(key)) continue;
      seen.add(key);
      columns.push({ key, label: humanizeCustomKey(key) });
    }
  }

  return columns;
}

export function formatCustomAnswer(value: unknown): string {
  if (value === null || value === undefined || value === "") return "";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.map((item) => formatCustomAnswer(item)).filter(Boolean).join(", ");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export function matchesRegistrationQuery(
  row: EventRegistrationItem,
  query: string,
): boolean {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return true;

  const haystack = [
    row.name,
    row.email,
    row.phone,
    row.whatsappNumber,
    row.placeOfResidence,
    row.status,
    registrationStatusLabel(row.status),
    ...Object.values(row.customAnswers).map(formatCustomAnswer),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return terms.every((term) => haystack.includes(term));
}

export function eventRegistrationExportFilename(
  slug: string,
  now: Date = new Date(),
): string {
  const safeSlug = slug
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "event";
  const day = now.toISOString().slice(0, 10);
  return `${safeSlug}-registrations-${day}.xlsx`;
}
