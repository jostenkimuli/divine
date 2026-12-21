import { eq } from "drizzle-orm";
import { getDatabase } from "@/db";
import { accountTokens, users } from "@/db/schema";
import { apiRoute } from "@/lib/api-handler";
import { apiError } from "@/lib/api-response";
import { logAudit } from "@/lib/audit";
import { generateToken, hashToken } from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";
import { isSameOrigin } from "@/lib/request";
import { passwordResetRequestSchema } from "@/lib/validation";

export const POST = apiRoute(async (request) => {
  if (!isSameOrigin(request)) {
    return apiError(403, "INVALID_ORIGIN", "The request origin was not trusted.");
  }

  const limit = await checkRateLimit(request, "password-reset", {
    limit: 5,
    windowMs: 60 * 60 * 1000,
  });
  if (!limit.allowed) {
    return apiError(429, "RATE_LIMITED", "Too many reset requests. Please try again later.");
  }

  const parsed = passwordResetRequestSchema.safeParse(await request.json());
  if (!parsed.success) {
    return apiError(422, "VALIDATION_ERROR", "Please enter a valid email address.");
  }

  const database = await getDatabase();
  const [user] = await database
    .select({ id: users.id, email: users.email })
    .from(users)
    .where(eq(users.email, parsed.data.email.toLowerCase()))
    .limit(1);

  if (user) {
    const token = generateToken(32);
    await database.insert(accountTokens).values({
      userId: user.id,
      tokenHash: hashToken(token),
      type: "password_reset",
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });

    await logAudit(null, "auth.password_reset_requested", "users", user.id, {}, request);

    const webhookUrl = process.env.PASSWORD_RESET_WEBHOOK_URL;
    if (webhookUrl) {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          token,
          url: `${process.env.APP_URL ?? ""}/reset-password?token=${token}`,
        }),
      });
      if (!response.ok) {
        return apiError(503, "EMAIL_UNAVAILABLE", "The reset email could not be sent.");
      }
    } else if (process.env.NODE_ENV !== "production") {
      return Response.json({
        data: {
          message: "Development reset token created.",
          token,
        },
      });
    } else {
      return apiError(
        503,
        "EMAIL_UNAVAILABLE",
        "Password reset email delivery is not configured.",
      );
    }
  }

  return Response.json({
    data: { message: "If that account exists, a reset link has been prepared." },
  });
});
