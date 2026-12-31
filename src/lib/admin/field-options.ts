/**
 * Dropdown options for admin fields that represent a status (or a database enum).
 *
 * - Real Postgres `pgEnum` columns expose `enumValues` on the Drizzle column. Those
 *   values are enforced by the database, so dropdowns list them directly and
 *   server-side validation rejects anything outside the enum (`strictOptions: true`).
 * - Some status columns are plain `text` with a default value and no database CHECK
 *   constraint. For those we provide the domain's standard statuses as dropdown
 *   choices (`strictOptions: false`), while still allowing existing custom values
 *   on edit so older records are never broken or silently rewritten.
 */
export const TEXT_STATUS_OPTIONS: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>> = {
  "newsletter-subscriptions": {
    status: ["active", "unsubscribed"],
  },
  "service-testimonies": {
    status: ["pending", "approved", "rejected"],
  },
  members: {
    membershipStatus: ["active", "inactive", "suspended"],
  },
  pledges: {
    status: ["active", "fulfilled", "cancelled"],
  },
  donations: {
    status: ["pending", "paid", "cancelled", "refunded"],
  },
  "payment-transactions": {
    status: ["pending", "completed", "failed", "cancelled", "refunded"],
  },
  receipts: {
    deliveryStatus: ["pending", "sent", "delivered", "failed"],
  },
  refunds: {
    status: ["requested", "approved", "rejected", "processed"],
  },
  "event-registrations": {
    status: ["registered", "waitlisted", "attended", "cancelled"],
  },
  "volunteer-assignments": {
    status: ["assigned", "confirmed", "completed", "cancelled"],
  },
  "class-enrolments": {
    status: ["enrolled", "completed", "withdrawn"],
  },
  "counselling-appointments": {
    status: ["requested", "scheduled", "completed", "cancelled"],
  },
  "baptism-applications": {
    status: ["submitted", "approved", "scheduled", "completed", "cancelled"],
  },
  "dedication-applications": {
    status: ["submitted", "approved", "scheduled", "completed", "cancelled"],
  },
  "facility-bookings": {
    status: ["requested", "approved", "rejected", "completed", "cancelled"],
  },
  "notification-logs": {
    status: ["pending", "sent", "delivered", "failed"],
  },
  jobs: {
    status: ["pending", "processing", "completed", "failed", "cancelled"],
  },
};

export function fieldOptionsFor(
  resourceKey: string,
  fieldKey: string,
  enumValues?: readonly string[] | null,
): { options?: string[]; strictOptions?: boolean } {
  if (Array.isArray(enumValues) && enumValues.length > 0) {
    return { options: [...enumValues], strictOptions: true };
  }

  const textOptions = TEXT_STATUS_OPTIONS[resourceKey]?.[fieldKey];
  if (textOptions) {
    return { options: [...textOptions], strictOptions: false };
  }

  return {};
}

export function formatOptionLabel(value: string): string {
  const words = value.replaceAll("_", " ").replace(/\s+/g, " ").trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : "";
}

/**
 * Keep a stored value selectable even if it is not one of the suggested options
 * (for example a custom status saved earlier on a text-backed status column).
 */
export function optionsWithCurrent(
  options: readonly string[],
  currentValue?: string | null,
): string[] {
  const list = [...options];
  if (currentValue && !list.includes(currentValue)) {
    list.push(currentValue);
  }
  return list;
}
