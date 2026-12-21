import { notFound, redirect } from "next/navigation";
import { getResource } from "@/lib/admin/records";
import { hasPermission } from "@/lib/auth/permissions";
import { requireAuth, type AuthContext } from "@/lib/auth/session";

export async function requirePageContext(next: string) {
  try {
    return await requireAuth();
  } catch {
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }
}

function findResource(resourceKey: string) {
  try {
    return getResource(resourceKey);
  } catch {
    notFound();
  }
}

export async function requirePageRead(resourceKey: string, next: string) {
  const resource = findResource(resourceKey);
  const context = await requirePageContext(next);

  if (!hasPermission(context.permissions, resource.read)) {
    notFound();
  }

  return {
    resource,
    context,
    revealSensitive: hasPermission(context.permissions, "sensitive:read"),
  };
}

export async function requirePageWrite(resourceKey: string, next: string) {
  const resource = findResource(resourceKey);
  const context = await requirePageContext(next);

  if (resource.readOnly || !hasPermission(context.permissions, resource.write)) {
    notFound();
  }

  return {
    resource,
    context,
  };
}

export type PageAuthContext = AuthContext;
