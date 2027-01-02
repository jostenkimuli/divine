import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { ArrowLeft, ExternalLink, ShieldAlert, SquarePen } from "lucide-react";
import { getDatabase } from "@/db";
import { events } from "@/db/schema";
import { logAudit } from "@/lib/audit";
import {
  collectCustomColumns,
  formatCustomAnswer,
  formatRegistrationDate,
  registrationStatusBadgeClass,
  registrationStatusLabel,
  toEventRegistrationItem,
} from "@/lib/admin/event-registrations";
import { requirePageRead } from "@/lib/admin/page-auth";
import { getRecord } from "@/lib/admin/records";
import { hasPermission } from "@/lib/auth/permissions";

export const dynamic = "force-dynamic";

export default async function AdminEventRegistrationDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = await params;
  const parsedId = z.string().uuid().safeParse(rawId);
  if (!parsedId.success) notFound();
  const id = parsedId.data;

  const { resource, context, revealSensitive } = await requirePageRead(
    "event-registrations",
    "/admin/event-registrations",
  );

  let record: Record<string, unknown>;
  try {
    record = await getRecord("event-registrations", id, { revealSensitive });
  } catch {
    notFound();
  }

  const database = await getDatabase();
  const eventId = typeof record.eventId === "string" ? record.eventId : "";
  const [event] = eventId
    ? await database.select().from(events).where(eq(events.id, eventId)).limit(1)
    : [];

  await logAudit(context, "admin.read", "event-registrations", id);

  const item = toEventRegistrationItem(record, revealSensitive);
  const customColumns = collectCustomColumns(event?.registrationFields, [item]);
  const updatedAt =
    record.updatedAt instanceof Date
      ? record.updatedAt.toISOString()
      : typeof record.updatedAt === "string"
        ? record.updatedAt
        : "";

  const canEdit =
    hasPermission(context.permissions, resource.write) &&
    revealSensitive &&
    !resource.readOnly;

  function contactCell(value: string | null) {
    if (!revealSensitive) {
      return <span className="text-sm italic text-muted">Protected</span>;
    }
    return value || <span className="text-muted">—</span>;
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/event-registrations"
        className="inline-flex items-center gap-2 text-sm font-bold text-burgundy hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Event registrations
      </Link>

      {!revealSensitive ? (
        <div className="flex items-start gap-3 rounded-xl border border-gold/40 bg-gold-pale/70 px-5 py-4 text-sm text-navy">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden="true" />
          <p>
            Contact details and custom answers are <strong>Protected</strong> because your role
            does not include the <code className="font-semibold">sensitive:read</code> permission.
          </p>
        </div>
      ) : null}

      <section className="rounded-xl border border-line bg-white p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
              Registration details
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-navy">{item.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${registrationStatusBadgeClass(item.status)}`}
              >
                {registrationStatusLabel(item.status)}
              </span>
              <span className="text-sm text-muted">
                Submitted {formatRegistrationDate(item.createdAt)}
              </span>
            </div>
          </div>

          {canEdit ? (
            <Link
              href={`/admin/event-registrations/${encodeURIComponent(item.id)}/edit`}
              className="inline-flex items-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-sm font-bold text-white transition hover:bg-navy-light"
            >
              <SquarePen className="size-4" aria-hidden="true" />
              Edit / update status
            </Link>
          ) : null}
        </div>

        <div className="mt-7 rounded-xl border border-line bg-ivory/60 p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">Event</p>
          {event ? (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-base font-bold text-navy">{event.title}</p>
                <p className="mt-1 text-sm text-muted">
                  {formatRegistrationDate(event.startsAt)}
                  {event.venue ? ` · ${event.venue}` : ""}
                </p>
              </div>
              <Link
                href={`/events/${event.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-burgundy hover:underline"
              >
                View public event page
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <p className="mt-2 text-sm text-muted">The linked event could not be found.</p>
          )}
        </div>

        <dl className="mt-7 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-muted">Full name</dt>
            <dd className="mt-1 text-sm font-semibold text-navy">{item.name || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-muted">Email</dt>
            <dd className="mt-1 break-words text-sm text-navy">{contactCell(item.email)}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-muted">Phone</dt>
            <dd className="mt-1 text-sm text-navy">{contactCell(item.phone)}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-muted">WhatsApp number</dt>
            <dd className="mt-1 text-sm text-navy">{contactCell(item.whatsappNumber)}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-muted">
              Place of residence
            </dt>
            <dd className="mt-1 text-sm text-navy">{contactCell(item.placeOfResidence)}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-muted">Status</dt>
            <dd className="mt-1 text-sm font-semibold text-navy">
              {registrationStatusLabel(item.status)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-muted">Registered at</dt>
            <dd className="mt-1 text-sm text-navy">{formatRegistrationDate(item.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-muted">Last updated</dt>
            <dd className="mt-1 text-sm text-navy">{formatRegistrationDate(updatedAt)}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-xl border border-line bg-white p-6 shadow-card sm:p-8">
        <h2 className="font-display text-xl font-semibold text-navy">Additional answers</h2>
        <p className="mt-1 text-sm text-muted">
          Responses to the custom questions configured on this event&apos;s registration form.
        </p>

        {!revealSensitive ? (
          <p className="mt-4 rounded-lg bg-ivory px-4 py-3 text-sm italic text-muted">
            Protected — custom answers are hidden for your role.
          </p>
        ) : customColumns.length ? (
          <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {customColumns.map((column) => {
              const formatted = formatCustomAnswer(item.customAnswers[column.key]);
              return (
                <div key={column.key}>
                  <dt className="text-xs font-bold uppercase tracking-wide text-muted">
                    {column.label}
                  </dt>
                  <dd className="mt-1 text-sm text-navy">{formatted || "—"}</dd>
                </div>
              );
            })}
          </dl>
        ) : (
          <p className="mt-4 text-sm text-muted">
            No additional questions were answered for this registration.
          </p>
        )}
      </section>
    </div>
  );
}
