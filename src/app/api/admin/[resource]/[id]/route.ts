import { apiRoute, assertWriteOrigin, paramString, type RouteContext } from "@/lib/api-handler";
import { logAudit } from "@/lib/audit";
import { deleteRecord, getRecord, updateRecord } from "@/lib/admin/records";
import { readJsonBody, requireReadAccess, requireWriteAccess } from "@/lib/admin/route-helpers";

export const GET = apiRoute(async (request, routeContext) => {
  const params = await routeContext.params;
  const resourceKey = paramString(params.resource);
  const id = paramString(params.id);
  const { context, revealSensitive } = await requireReadAccess(resourceKey);
  const record = await getRecord(resourceKey, id, { revealSensitive });

  await logAudit(context, "admin.read", resourceKey, id, {}, request);
  return Response.json({ data: record });
});

async function update(request: Request, routeContext: RouteContext) {
  assertWriteOrigin(request);
  const params = await routeContext.params;
  const resourceKey = paramString(params.resource);
  const id = paramString(params.id);
  const { context } = await requireWriteAccess(resourceKey);
  const body = await readJsonBody(request);
  const record = await updateRecord(resourceKey, id, body, { actorId: context.user.id });

  await logAudit(context, "admin.update", resourceKey, id, {}, request);
  return Response.json({ data: record });
}

export const PUT = apiRoute(update);
export const PATCH = apiRoute(update);

export const DELETE = apiRoute(async (request, routeContext) => {
  assertWriteOrigin(request);
  const params = await routeContext.params;
  const resourceKey = paramString(params.resource);
  const id = paramString(params.id);
  const { context } = await requireWriteAccess(resourceKey);
  await deleteRecord(resourceKey, id);

  await logAudit(context, "admin.delete", resourceKey, id, {}, request);
  return Response.json({ data: { id } });
});
