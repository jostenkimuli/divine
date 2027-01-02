"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, FileSpreadsheet, Search } from "lucide-react";
import type { EventRegistrationGroup } from "@/lib/admin/event-registrations";
import {
  formatRegistrationDate,
  matchesRegistrationQuery,
  registrationStatusBadgeClass,
  registrationStatusLabel,
} from "@/lib/admin/event-registrations";

const PAGE_SIZE = 10;
const COLUMN_COUNT = 8;

export function EventRegistrationCard({
  group,
  revealSensitive,
}: {
  group: EventRegistrationGroup;
  revealSensitive: boolean;
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () =>
      query.trim()
        ? group.registrations.filter((row) => matchesRegistrationQuery(row, query))
        : group.registrations,
    [group.registrations, query],
  );

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const visibleRows = filtered.slice(startIndex, startIndex + PAGE_SIZE);

  const exportHref = `/api/admin/event-registrations/export?eventId=${encodeURIComponent(group.event.id)}`;
  const totalCount = group.registrations.length;

  return (
    <section
      aria-labelledby={`event-heading-${group.event.id}`}
      className="overflow-hidden rounded-xl border border-line bg-white shadow-card"
    >
      <div className="border-b border-line p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <h2
              id={`event-heading-${group.event.id}`}
              className="max-w-[50%] font-display text-lg font-semibold text-navy sm:text-xl"
            >
              {group.event.title}
            </h2>

            <div className="relative min-w-24 max-w-md flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
                aria-label={`Search ${group.event.title} registrations`}
                placeholder="Search name, phone, email, status…"
                className="w-full rounded-lg border border-line bg-white py-2 pr-3 pl-9 text-sm text-navy placeholder:text-muted focus:border-navy focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-gold-pale px-3 py-1.5 text-xs font-bold text-navy">
              {totalCount} {totalCount === 1 ? "registration" : "registrations"}
            </span>
            {revealSensitive ? (
              <a
                href={exportHref}
                download
                title={`Download all ${group.event.title} registrations as an Excel (.xlsx) file`}
                className="inline-flex items-center gap-2 rounded-lg bg-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-navy-light"
              >
                <FileSpreadsheet className="size-4" aria-hidden="true" />
                Export Excel
              </a>
            ) : null}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          <span>{formatRegistrationDate(group.event.startsAt)}</span>
          {group.event.venue ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{group.event.venue}</span>
            </>
          ) : null}
          <span aria-hidden="true">·</span>
          <Link
            href={`/events/${group.event.slug}`}
            className="font-semibold text-burgundy hover:underline"
          >
            View public event
          </Link>
          {query.trim() ? (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {filtered.length} of {totalCount} match search
              </span>
            </>
          ) : null}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-ivory/60 text-xs uppercase tracking-wide text-muted">
              <th scope="col" className="px-4 py-3 font-bold">
                Name
              </th>
              <th scope="col" className="px-3 py-3 font-bold">
                Phone
              </th>
              <th scope="col" className="px-3 py-3 font-bold">
                WhatsApp
              </th>
              <th scope="col" className="px-3 py-3 font-bold">
                Email
              </th>
              <th scope="col" className="px-3 py-3 font-bold">
                Place of Residence
              </th>
              <th scope="col" className="px-3 py-3 font-bold">
                Status
              </th>
              <th scope="col" className="px-3 py-3 font-bold">
                Registered
              </th>
              <th scope="col" className="px-4 py-3 text-right font-bold">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.length ? (
              visibleRows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-line/70 last:border-0 hover:bg-ivory/40"
                >
                  <td className="px-4 py-3 align-middle font-semibold text-navy">
                    {row.name || "—"}
                  </td>
                  {(
                    [
                      row.phone,
                      row.whatsappNumber,
                      row.email,
                      row.placeOfResidence,
                    ] as const
                  ).map((value, cellIndex) => (
                    <td key={cellIndex} className="px-3 py-3 align-middle text-navy">
                      {revealSensitive ? (
                        value || <span className="text-muted">—</span>
                      ) : (
                        <span className="text-xs italic text-muted">Protected</span>
                      )}
                    </td>
                  ))}
                  <td className="px-3 py-3 align-middle">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${registrationStatusBadgeClass(row.status)}`}
                    >
                      {registrationStatusLabel(row.status)}
                    </span>
                  </td>
                  <td className="px-3 py-3 align-middle whitespace-nowrap text-muted">
                    {formatRegistrationDate(row.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right align-middle">
                    <Link
                      href={`/admin/event-registrations/${encodeURIComponent(row.id)}`}
                      className="inline-flex items-center rounded-md border border-line bg-white px-3 py-1.5 text-xs font-bold text-navy transition hover:bg-gold-pale"
                    >
                      Details
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={COLUMN_COUNT} className="px-4 py-10 text-center text-sm text-muted">
                  {totalCount === 0
                    ? "No registrations have been received for this event yet."
                    : "No registrations match your search in this event."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {filtered.length > PAGE_SIZE || (filtered.length > 0 && query.trim()) ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-white px-5 py-3 text-xs text-muted">
          <span>
            {filtered.length
              ? `Showing ${startIndex + 1}–${Math.min(startIndex + PAGE_SIZE, filtered.length)} of ${filtered.length}`
              : "0 results"}
            {group.customColumns.length
              ? ` · Extra answers (${group.customColumns.map((column) => column.label).join(", ")}) are on Details and in Excel exports`
              : ""}
          </span>
          {pageCount > 1 ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage(Math.max(1, currentPage - 1))}
                disabled={currentPage <= 1}
                className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 font-bold text-navy transition hover:bg-gold-pale disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft className="size-3.5" aria-hidden="true" />
                Previous
              </button>
              <span className="px-1">
                Page {currentPage} of {pageCount}
              </span>
              <button
                type="button"
                onClick={() => setPage(Math.min(pageCount, currentPage + 1))}
                disabled={currentPage >= pageCount}
                className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 font-bold text-navy transition hover:bg-gold-pale disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
