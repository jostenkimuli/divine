import { ZodError } from "zod";
import { apiError, validationError } from "@/lib/api-response";
import { AuthError } from "@/lib/auth/permissions";
import { EncryptionUnavailableError } from "@/lib/crypto";
import { isSameOrigin } from "@/lib/request";

export type RouteContext = { params: Promise<Record<string, string | string[]>> };
type Handler = (request: Request, context: RouteContext) => Promise<Response>;

export function paramString(value: string | string[] | undefined) {
  return Array.isArray(value) ? value.join("/") : (value ?? "");
}

export function apiRoute(handler: Handler): Handler {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      if (error instanceof AuthError) {
        return apiError(error.status, error.code, error.message);
      }
      if (error instanceof ZodError) {
        return validationError(
          error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        );
      }
      if (error instanceof EncryptionUnavailableError) {
        return apiError(
          503,
          "ENCRYPTION_UNAVAILABLE",
          "Sensitive data protection is not configured on this server.",
        );
      }
      if (error instanceof Error && error.message.includes("duplicate key")) {
        return apiError(409, "CONFLICT", "A record with these details already exists.");
      }

      console.error("API request failed", error);
      return apiError(500, "INTERNAL_ERROR", "The request could not be completed.");
    }
  };
}

export function assertWriteOrigin(request: Request) {
  if (!isSameOrigin(request)) {
    throw new AuthError(403, "INVALID_ORIGIN", "The request origin was not trusted.");
  }
}
