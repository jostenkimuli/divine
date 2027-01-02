import Link from "next/link";
import { Plus, ShieldAlert } from "lucide-react";
import { EventRegistrationCard } from "@/components/admin/event-registration-card";
import { loadEventRegistrationGroups } from "@/lib/admin/event-registrations-data";
import { requirePageRead } from "@/lib/admin/page-auth";
import { hasPermission } from "@/lib/auth/permissions";

export const dynamic = "force-dynamic";

export default async function AdminEventRegistrationsPage() {
  const { resource, context, revealSensitive } = await requirePageRead(
    "event-registrations",
    "/admin/event-registrations",
  );
  const groups = await loadEventRegistrationGroups({ revealSensitive });

  const totalRegistrations = groups.reduce(
    (sum, group) => sum + group.registrations.length,
    0,
  );
  const canWrite =
    hasPermission(context.permissions, resource.write) &&
    revealSensitive &&
    !resource.readOnly;
  const canCreateEvents = hasPermission(context.permissions, "content:write");

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Manage records</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-navy">
            {resource.label}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {totalRegistrations} {totalRegistrations === 1 ? "registration" : "registrations"} across{" "}
            {groups.length} {groups.length === 1 ? "event" : "events"}. Use each event card&apos;s
            search box or export its full list to Excel.
          </p>
        </div>
        {canWrite ? (
          <Link
            href="/admin/event-registrations/new"
            className="inline-flex items-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-sm font-bold text-white transition hover:bg-navy-light"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add new
          </Link>
        ) : null}
      </section>

      {!revealSensitive ? (
        <div className="flex items-start gap-3 rounded-xl border border-gold/40 bg-gold-pale/70 px-5 py-4 text-sm text-navy">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden="true" />
          <p>
            Contact details and custom answers are <strong>Protected</strong> for your role, and
            Excel export is disabled. Viewing or exporting attendee details requires the{" "}
            <code className="font-semibold">sensitive:read</code> permission.
          </p>
        </div>
      ) : null}

      {groups.length ? (
        <div className="space-y-6">
          {groups.map((group) => (
            <EventRegistrationCard
              key={group.event.id}
              group={group}
              revealSensitive={revealSensitive}
            />
          ))}
        </div>
      ) : (
        <section className="rounded-xl border border-line bg-white px-6 py-12 text-center shadow-card">
          <h2 className="font-display text-xl font-semibold text-navy">No events yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Event cards appear here automatically once events are created. Registrations from the
            built-in event form are grouped under their event.
          </p>
          {canCreateEvents ? (
            <Link
              href="/admin/events"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-sm font-bold text-white transition hover:bg-navy-light"
            >
              Go to Events
            </Link>
          ) : null}
        </section>
      )}
    </div>
  );
}
