import { apiError, validationError } from "@/lib/api-response";
import { honeypotFilled } from "@/lib/request";
import { checkRateLimit } from "@/lib/rate-limit";
import { saveContactSubmission } from "@/lib/submission-store";
import { contactSubmissionSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const limit = await checkRateLimit(request, "contact", { limit: 5, windowMs: 10 * 60 * 1000 });
  if (!limit.allowed) {
    return apiError(
      429,
      "RATE_LIMITED",
      "Too many messages were sent. Please wait a few minutes and try again.",
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "The submitted form could not be read.");
  }

  if (honeypotFilled(body)) {
    return Response.json({ data: { message: "Thank you. Your message has been received." } }, {
      status: 202,
    });
  }

  const parsed = contactSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return validationError(
      parsed.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  try {
    await saveContactSubmission(parsed.data);
  } catch {
    return apiError(
      503,
      "SUBMISSION_UNAVAILABLE",
      "The message service is temporarily unavailable. Please call the ministry office instead.",
    );
  }

  return Response.json(
    {
      data: {
        message: "Thank you. Your message has been received and the ministry office will respond when possible.",
      },
    },
    { status: 202 },
  );
}
