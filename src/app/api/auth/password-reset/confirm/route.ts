import { and, eq, gt, isNull } from "drizzle-orm";
import { getDatabase } from "@/db";
import { accountTokens, sessions, users } from "@/db/schema";
import { apiRoute } from "@/lib/api-handler";
import { apiError } from "@/lib/api-response";
import { logAudit } from "@/lib/audit";
import { hashPassword, hashToken } from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";
import { isSameOrigin } from "@/lib/request";
import { passwordResetConfirmSchema } from "@/lib/validation";

export const POST = apiRoute(async (request) => {
  if (!isSameOrigin(request)) {
    return apiError(403, "INVALID_ORIGIN", "The request origin was not trusted.");
  }

  const limit = await checkRateLimit(request, "password-reset-confirm", {
    limit: 10,
    windowMs: 60 * 60 * 1000,
  });
  if (!limit.allowed) {
    return apiError(429, "RATE_LIMITED", "Too many attempts. Please try again later.");
  }

  const parsed = passwordResetConfirmSchema.safeParse(await request.json());
  if (!parsed.success) {
    return apiError(422, "VALIDATION_ERROR", "Please check the reset link and password.");
  }

  const database = await getDatabase();
  const [token] = await database
    .select()
    .from(accountTokens)
    .where(
      and(
        eq(accountTokens.tokenHash, hashToken(parsed.data.token)),
        eq(accountTokens.type, "password_reset"),
        isNull(accountTokens.usedAt),
        gt(accountTokens.expiresAt, new Date()),
      ),
    )
    .limit(1);

  if (!token) {
    return apiError(400, "INVALID_TOKEN", "This reset link is invalid or has expired.");
  }

  await database
    .update(accountTokens)
    .set({ usedAt: new Date() })
    .where(eq(accountTokens.id, token.id));

  const passwordHash = hashPassword(parsed.data.password);
  await database
    .update(users)
    .set({ passwordHash, updatedAt: new Date() })
    .where(eq(users.id, token.userId));

  await database.delete(sessions).where(eq(sessions.userId, token.userId));

  await logAudit(null, "auth.password_reset_completed", "users", token.userId, {}, request);

  return Response.json({ data: { message: "Your password has been updated. Please sign in." } });
});
