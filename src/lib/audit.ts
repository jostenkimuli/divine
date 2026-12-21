import { getDatabase } from "@/db";
import { auditLogs } from "@/db/schema";
import type { AuthContext } from "@/lib/auth/session";
import { encryptSensitive } from "@/lib/crypto";
import { getClientIdentifier } from "@/lib/request";

export async function logAudit(
  context: AuthContext | null,
  action: string,
  resourceType: string,
  resourceId: string | null,
  metadata: Record<string, unknown> = {},
  request?: Request,
) {
  const database = await getDatabase();

  await database.insert(auditLogs).values({
    actorId: context?.user.id ?? null,
    action,
    resourceType,
    resourceId,
    metadata,
    ipAddress: request ? encryptSensitive(getClientIdentifier(request)) : null,
    userAgent: request?.headers.get("user-agent")?.slice(0, 500) ?? null,
  });
}
