import { AuthError, hasPermission } from "@/lib/auth/permissions";
import { requirePermission, type AuthContext } from "@/lib/auth/session";
import { getFields } from "@/lib/admin/resources";
import { getResource, type ListOptions } from "@/lib/admin/records";

export async function requireReadAccess(resourceKey: string) {
  const resource = getResource(resourceKey);
  const context = await requirePermission(resource.read);
  return {
    resource,
    context,
    revealSensitive: hasPermission(context.permissions, "sensitive:read"),
  };
}

export async function requireWriteAccess(resourceKey: string) {
  const resource = getResource(resourceKey);
  const context = await requirePermission(resource.write);

  if (resource.readOnly) {
    throw new AuthError(403, "READ_ONLY", "This resource cannot be changed.");
  }

  if (resource.sensitive?.length && !hasPermission(context.permissions, "sensitive:read")) {
    throw new AuthError(
      403,
      "SENSITIVE_PERMISSION_REQUIRED",
      "You do not have permission to manage sensitive records.",
    );
  }

  return { resource, context };
}

export async function readJsonBody(request: Request) {
  try {
    return await request.json();
  } catch {
    throw new AuthError(400, "INVALID_JSON", "The request body could not be read.");
  }
}

export function listOptionsFromRequest(request: Request): ListOptions {
  const url = new URL(request.url);
  const reserved = new Set(["q", "search", "sort", "dir", "limit", "offset"]);
  const fields = getFields(url.pathname.split("/")[3] ?? "");
  const filters: Record<string, string> = {};

  for (const [key, value] of url.searchParams.entries()) {
    if (!reserved.has(key) && fields.some((field) => field.key === key)) {
      filters[key] = value;
    }
  }

  const limit = Number(url.searchParams.get("limit") ?? 25);
  const offset = Number(url.searchParams.get("offset") ?? 0);
  const direction = url.searchParams.get("dir");

  return {
    search: url.searchParams.get("search") ?? url.searchParams.get("q") ?? undefined,
    sort: url.searchParams.get("sort") ?? undefined,
    direction: direction === "asc" ? "asc" : "desc",
    limit: Number.isFinite(limit) ? limit : 25,
    offset: Number.isFinite(offset) ? offset : 0,
    filters,
  };
}

export type AdminAccessContext = AuthContext;
