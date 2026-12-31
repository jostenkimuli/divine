import { apiRoute, assertWriteOrigin, paramString } from "@/lib/api-handler";
import { logAudit } from "@/lib/audit";
import { createRecord, listRecords } from "@/lib/admin/records";
import { listOptionsFromRequest, readJsonBody, requireReadAccess, requireWriteAccess } from "@/lib/admin/route-helpers";

export const GET = apiRoute(async (request, routeContext) => {
  const params = await routeContext.params;
  const resourceKey = paramString(params.resource);
  const { context, revealSensitive } = await requireReadAccess(resourceKey);
  const options = listOptionsFromRequest(request);
  const result = await listRecords(resourceKey, { ...options, revealSensitive });

  await logAudit(context, "admin.list", resourceKey, null, { total: result.meta.total }, request);
  return Response.json(result);
});

export const POST = apiRoute(async (request, routeContext) => {
  assertWriteOrigin(request);
  const params = await routeContext.params;
  const resourceKey = paramString(params.resource);
  const { context } = await requireWriteAccess(resourceKey);
  const body = await readJsonBody(request);
  const record = await createRecord(resourceKey, body, { actorId: context.user.id });

  await logAudit(context, "admin.create", resourceKey, null, {}, request);
  return Response.json({ data: record }, { status: 201 });
});
