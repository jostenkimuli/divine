import { apiError, validationError } from "@/lib/api-response";
import { honeypotFilled } from "@/lib/request";
import { checkRateLimit } from "@/lib/rate-limit";
import { savePrayerRequest } from "@/lib/submission-store";
import { prayerRequestSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const limit = await checkRateLimit(request, "prayer", { limit: 3, windowMs: 15 * 60 * 1000 });
  if (!limit.allowed) {
    return apiError(
      429,
      "RATE_LIMITED",
      "Too many requests were sent. Please wait before submitting another prayer request.",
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
      { data: { message: "Your prayer request has been received." } },
      { status: 202 },
    );
  }

  const parsed = prayerRequestSchema.safeParse(body);
  if (!parsed.success) {
    return validationError(
      parsed.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  try {
    await savePrayerRequest(parsed.data);
  } catch {
    return apiError(
      503,
      "SUBMISSION_UNAVAILABLE",
      "The prayer request service is temporarily unavailable. Please call the ministry office instead.",
    );
  }

  return Response.json(
    {
      data: {
        message:
          "Thank you. Your prayer request has been received by the authorised pastoral care team.",
      },
    },
    { status: 202 },
  );
}
