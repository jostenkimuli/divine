import Link from "next/link";
import { Plus } from "lucide-react";
import { paramString } from "@/lib/api-handler";
import { DeleteRecordButton } from "@/components/admin/delete-record-button";
import { MediaUploadForm } from "@/components/admin/media-upload-form";
import { REDACTED } from "@/lib/admin/constants";
import { requirePageRead } from "@/lib/admin/page-auth";
import { encodedRecordId, listRecords } from "@/lib/admin/records";
import { getFields } from "@/lib/admin/resources";
import { hasPermission } from "@/lib/auth/permissions";

const PAGE_SIZE = 25;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function formatCell(value: unknown) {
  if (value === null || value === undefined) return "—";
  if (value === REDACTED) return "Protected";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (value instanceof Date) return value.toISOString().slice(0, 16).replace("T", " ");
  if (typeof value === "object") return JSON.stringify(value).slice(0, 120);
  const text = String(value);
  return text.length > 120 ? `${text.slice(0, 117)}…` : text;
}

function labelFor(key: string) {
  return key
    .replaceAll("_", " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (letter) => letter.toUpperCase());
}

export default async function AdminResourceListPage({
  params,
  searchParams,
}: {
  params: Promise<{ resource: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { resource: resourceParam } = await params;
  const resourceKey = paramString(resourceParam);
  const { resource, context, revealSensitive } = await requirePageRead(
    resourceKey,
    `/admin/${resourceKey}`,
  );
  const query = await searchParams;
  const search = firstValue(query.q) ?? "";
  const page = Math.max(1, Number(firstValue(query.page) ?? 1) || 1);
  const offset = (page - 1) * PAGE_SIZE;

  const result = await listRecords(resourceKey, {
    search,
    limit: PAGE_SIZE,
    offset,
    revealSensitive,
  });
  const columns = getFields(resourceKey)
    .filter((field) => !field.virtual)
    .slice(0, 8);
  const canWrite = hasPermission(context.permissions, resource.write) && !resource.readOnly;
  const pageCount = Math.max(1, Math.ceil(result.meta.total / PAGE_SIZE));

  function pageHref(targetPage: number) {
    const searchParams = new URLSearchParams();
    if (search) searchParams.set("q", search);
    if (targetPage > 1) searchParams.set("page", String(targetPage));
    const suffix = searchParams.toString();
    return `/admin/${resourceKey}${suffix ? `?${suffix}` : ""}`;
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Manage records</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-navy">{resource.label}</h1>
          <p className="mt-1 text-sm text-muted">{result.meta.total} record(s) found.</p>
        </div>
        {canWrite ? (
          <Link
            href={`/admin/${resourceKey}/new`}
            className="inline-flex items-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-sm font-bold text-white transition hover:bg-navy-light"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add new
          </Link>
        ) : null}
      </section>

      {resourceKey === "media" && canWrite ? <MediaUploadForm /> : null}

      {resourceKey === "site-settings" ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold/30 bg-gold-pale/60 px-5 py-4">
          <p className="text-sm text-navy">
            <span className="font-bold">Looking to change website fonts?</span> Choose typefaces for body
            text, headings, menus and buttons with a live preview.
          </p>
          <Link
            href="/admin/typography"
            className="rounded-lg bg-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-navy-light"
          >
            Open Fonts &amp; typography →
          </Link>
        </div>
      ) : null}

      <section className="rounded-xl border border-line bg-white p-5 shadow-card">
        <form method="get" className="flex flex-wrap gap-3" role="search">
          <label htmlFor="resource-search" className="sr-only">
            Search {resource.label}
          </label>
          <input
            id="resource-search"
            name="q"
            type="search"
            defaultValue={search}
            placeholder="Search records"
            className="min-w-56 flex-1 rounded-lg border border-line px-4 py-2.5 text-sm"
          />
          <button
            type="submit"
            className="rounded-lg bg-navy px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-light"
          >
            Search
          </button>
        </form>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
                {columns.map((field) => (
                  <th key={field.key} scope="col" className="px-3 py-3 font-bold">
                    {labelFor(field.name)}
                  </th>
                ))}
                <th scope="col" className="px-3 py-3 text-right font-bold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {result.data.length ? (
                result.data.map((row, index) => (
                  <tr key={String(row.id ?? index)} className="border-b border-line/70 last:border-0">
                    {columns.map((field) => (
                      <td key={field.key} className="px-3 py-3 align-top text-navy">
                        {formatCell(row[field.key])}
                      </td>
                    ))}
                    <td className="px-3 py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-2">
                        {canWrite ? (
                          <Link
                            href={`/admin/${resourceKey}/${encodedRecordId(resourceKey, row)}/edit`}
                            className="rounded-md border border-line px-2.5 py-1.5 text-xs font-bold text-navy transition hover:bg-gold-pale"
                          >
                            Edit
                          </Link>
                        ) : null}
                        {canWrite ? (
                          <DeleteRecordButton
                            resourceKey={resourceKey}
                            id={encodedRecordId(resourceKey, row)}
                            label={resource.label}
                          />
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length + 1} className="px-3 py-10 text-center text-muted">
                    No records available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {pageCount > 1 ? (
          <nav aria-label="Pagination" className="mt-5 flex items-center justify-between gap-4 text-sm">
            {page > 1 ? (
              <Link href={pageHref(page - 1)} className="font-bold text-burgundy hover:underline">
                ← Previous
              </Link>
            ) : (
              <span className="text-muted">Previous</span>
            )}
            <span className="text-muted">
              Page {page} of {pageCount}
            </span>
            {page < pageCount ? (
              <Link href={pageHref(page + 1)} className="font-bold text-burgundy hover:underline">
                Next →
              </Link>
            ) : (
              <span className="text-muted">Next</span>
            )}
          </nav>
        ) : null}
      </section>
    </div>
  );
}
