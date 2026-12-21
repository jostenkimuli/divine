import { apiError, validationError } from "@/lib/api-response";
import { honeypotFilled } from "@/lib/request";
import { checkRateLimit } from "@/lib/rate-limit";
import { saveNewsletterSubscription } from "@/lib/submission-store";
import { newsletterSubscriptionSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const limit = await checkRateLimit(request, "newsletter", { limit: 5, windowMs: 10 * 60 * 1000 });
  if (!limit.allowed) {
    return apiError(
      429,
      "RATE_LIMITED",
      "Too many subscription attempts. Please wait a few minutes and try again.",
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "The submitted form could not be read.");
  }

  if (honeypotFilled(body)) {
    return Response.json(
      { data: { message: "Thank you for subscribing to approved ministry updates." } },
      { status: 202 },
    );
  }

  const parsed = newsletterSubscriptionSchema.safeParse(body);
  if (!parsed.success) {
    return validationError(
      parsed.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  try {
    const result = await saveNewsletterSubscription(parsed.data);
    return Response.json(
      {
        data: {
          message: "Thank you for subscribing to approved ministry updates.",
          ...(process.env.NODE_ENV !== "production"
            ? { unsubscribeToken: result.unsubscribeToken }
            : {}),
        },
      },
      { status: 202 },
    );
  } catch {
    return apiError(
      503,
      "SUBSCRIPTION_UNAVAILABLE",
      "The newsletter service is temporarily unavailable. Please try again later.",
    );
  }
}
