import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { paramString } from "@/lib/api-handler";
import { ResourceForm } from "@/components/admin/resource-form";
import { formFieldsFor } from "@/lib/admin/form-fields";
import { requirePageWrite } from "@/lib/admin/page-auth";

export default async function AdminCreateRecordPage({
  params,
}: {
  params: Promise<{ resource: string }>;
}) {
  const { resource: resourceParam } = await params;
  const resourceKey = paramString(resourceParam);
  const { resource } = await requirePageWrite(resourceKey, `/admin/${resourceKey}/new`);
  const fields = formFieldsFor(resourceKey);

  return (
    <div className="space-y-6">
      <Link
        href={`/admin/${resourceKey}`}
        className="inline-flex items-center gap-2 text-sm font-bold text-burgundy hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to {resource.label}
      </Link>

      <section className="rounded-xl border border-line bg-white p-7 shadow-card sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">New record</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-navy">Add {resource.label}</h1>
        <p className="mt-2 text-sm text-muted">
          Fields marked with an asterisk are required. Values are validated again by the server.
        </p>
        <div className="mt-8">
          <ResourceForm resourceKey={resourceKey} fields={fields} />
        </div>
      </section>
    </div>
  );
}
