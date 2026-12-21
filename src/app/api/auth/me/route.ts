import { apiRoute } from "@/lib/api-handler";
import { getAuthContext } from "@/lib/auth/session";

export const GET = apiRoute(async () => {
  const context = await getAuthContext();
  if (!context) {
    return Response.json({ data: { authenticated: false } });
  }
  return Response.json({ data: { authenticated: true, ...context } });
});
