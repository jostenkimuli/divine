import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { paramString } from "@/lib/api-handler";
import { ResourceForm } from "@/components/admin/resource-form";
import { formFieldsFor } from "@/lib/admin/form-fields";
import { requirePageWrite } from "@/lib/admin/page-auth";
import { getRecord } from "@/lib/admin/records";
import { hasPermission } from "@/lib/auth/permissions";
import { eventRegistrationUrl } from "@/lib/site-url";
import { EventQrPanel } from "@/components/admin/event-qr-panel";

export default async function AdminEditRecordPage({
  params,
}: {
  params: Promise<{ resource: string; id: string }>;
}) {
  const routeParams = await params;
  const resourceKey = paramString(routeParams.resource);
  const id = paramString(routeParams.id);
  const { resource, context } = await requirePageWrite(resourceKey, `/admin/${resourceKey}`);
  const fields = formFieldsFor(resourceKey);

  let record: Record<string, unknown>;
  try {
    record = await getRecord(resourceKey, id, {
      revealSensitive: hasPermission(context.permissions, "sensitive:read"),
    });
  } catch {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Link
        href={`/admin/${resourceKey}`}
        className="inline-flex items-center gap-2 text-sm font-bold text-burgundy hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to {resource.label}
      </Link>

      {resourceKey === "events" ? (
        <EventQrPanel
          slug={typeof record.slug === "string" ? record.slug : ""}
          title={typeof record.title === "string" ? record.title : "Event"}
          registrationMode={typeof record.registrationMode === "string" ? record.registrationMode : undefined}
          targetUrl={
            typeof record.slug === "string" && record.slug
              ? eventRegistrationUrl(record.slug, { headers: await headers() })
              : undefined
          }
        />
      ) : null}

      <section className="rounded-xl border border-line bg-white p-7 shadow-card sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Edit record</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-navy">
          Update {resource.label}
        </h1>
        <p className="mt-2 text-sm text-muted">
          Protected fields remain hidden unless your role permits access. Leave them blank to keep
          the stored value.
        </p>
        <div className="mt-8">
          <ResourceForm resourceKey={resourceKey} fields={fields} initial={record} id={id} />
        </div>
      </section>
    </div>
  );
}
