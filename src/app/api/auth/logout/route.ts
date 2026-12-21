import { apiRoute } from "@/lib/api-handler";
import { destroySession, requireAuth } from "@/lib/auth/session";
import { logAudit } from "@/lib/audit";

export const POST = apiRoute(async (request) => {
  const context = await requireAuth();
  await logAudit(context, "auth.logout", "users", context.user.id, {}, request);
  await destroySession();
  return Response.json({ data: { message: "You have been signed out." } });
});
