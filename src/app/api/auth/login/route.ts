import { eq } from "drizzle-orm";
import { getDatabase } from "@/db";
import { users } from "@/db/schema";
import { apiRoute } from "@/lib/api-handler";
import { apiError } from "@/lib/api-response";
import { logAudit } from "@/lib/audit";
import { createSession, SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/lib/auth/session";
import { verifyPassword } from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";
import { isSameOrigin } from "@/lib/request";
import { loginSchema } from "@/lib/validation";

export const POST = apiRoute(async (request) => {
  if (!isSameOrigin(request)) {
    return apiError(403, "INVALID_ORIGIN", "The request origin was not trusted.");
  }

  const limit = await checkRateLimit(request, "login", { limit: 10, windowMs: 15 * 60 * 1000 });
  if (!limit.allowed) {
    return apiError(429, "RATE_LIMITED", "Too many sign-in attempts. Please try again later.");
  }

  const parsed = loginSchema.safeParse(await request.json());
  if (!parsed.success) {
    return apiError(422, "INVALID_CREDENTIALS", "Please check your email and password.");
  }

  const database = await getDatabase();
  const [user] = await database
    .select()
    .from(users)
    .where(eq(users.email, parsed.data.email.toLowerCase()))
    .limit(1);

  if (!user || user.status !== "active" || !user.passwordHash) {
    return apiError(401, "INVALID_CREDENTIALS", "Please check your email and password.");
  }

  if (!verifyPassword(parsed.data.password, user.passwordHash)) {
    return apiError(401, "INVALID_CREDENTIALS", "Please check your email and password.");
  }

  await createSession(user.id, request);
  await logAudit(
    { user: { id: user.id, email: user.email, displayName: user.displayName, status: user.status }, roles: [], permissions: [] },
    "auth.login",
    "users",
    user.id,
    {},
    request,
  );

  return Response.json(
    {
      data: {
        user: { id: user.id, email: user.email, displayName: user.displayName },
        session: { cookie: SESSION_COOKIE, maxAge: SESSION_MAX_AGE_SECONDS },
      },
    },
    { status: 200 },
  );
});
