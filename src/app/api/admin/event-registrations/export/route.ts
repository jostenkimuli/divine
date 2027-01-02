import { NextResponse } from "next/server";
import { z } from "zod";
import { apiRoute } from "@/lib/api-handler";
import { logAudit } from "@/lib/audit";
import { AuthError } from "@/lib/auth/permissions";
import {
  buildEventRegistrationsXlsx,
  XLSX_CONTENT_TYPE,
} from "@/lib/admin/event-registrations-export";
import { loadEventRegistrationsForExport } from "@/lib/admin/event-registrations-data";
import { requireReadAccess } from "@/lib/admin/route-helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = apiRoute(async (request) => {
  const { context, revealSensitive } = await requireReadAccess("event-registrations");
  if (!revealSensitive) {
    throw new AuthError(
      403,
      "SENSITIVE_PERMISSION_REQUIRED",
      "You do not have permission to export attendee details.",
    );
  }

  const rawEventId = new URL(request.url).searchParams.get("eventId") ?? "";
  const parsedEventId = z.string().uuid().safeParse(rawEventId);
  if (!parsedEventId.success) {
    throw new AuthError(
      400,
      "INVALID_EVENT_ID",
      "A valid eventId query parameter is required.",
    );
  }

  const result = await loadEventRegistrationsForExport(parsedEventId.data);
  if (!result) {
    throw new AuthError(404, "EVENT_NOT_FOUND", "The requested event was not found.");
  }

  const { bytes, filename } = buildEventRegistrationsXlsx({
    eventTitle: result.event.title,
    eventSlug: result.event.slug,
    registrationFields: result.event.registrationFields,
    registrations: result.registrations,
  });

  await logAudit(
    context,
    "event-registrations.export",
    "event-registrations",
    null,
    {
      eventId: result.event.id,
      eventSlug: result.event.slug,
      count: result.registrations.length,
    },
    request,
  );

  return new NextResponse(new Uint8Array(bytes), {
    status: 200,
    headers: {
      "Content-Type": XLSX_CONTENT_TYPE,
      "Content-Disposition": `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      "Cache-Control": "no-store",
    },
  });
});
