import { apiError } from "@/lib/api-response";
import { unsubscribeNewsletter } from "@/lib/submission-store";

export async function POST(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token");

  if (!token) {
    return apiError(400, "MISSING_TOKEN", "The unsubscribe link is incomplete.");
  }

  try {
    const removed = await unsubscribeNewsletter(token);
    if (!removed) {
      return apiError(404, "NOT_FOUND", "This unsubscribe link is invalid or already used.");
    }

    return Response.json({ data: { message: "You have been unsubscribed." } });
  } catch {
    return apiError(503, "SUBSCRIPTION_UNAVAILABLE", "Unsubscribe is temporarily unavailable.");
  }
}
