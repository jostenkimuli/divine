import { cookies } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { getDatabase } from "@/db";
import { roles, sessions, userRoles, users } from "@/db/schema";
import { encryptSensitive, generateToken, hashToken } from "@/lib/crypto";
import { assertPermission, AuthError, permissionsForRoles } from "@/lib/auth/permissions";
import { getClientIdentifier } from "@/lib/request";

export const SESSION_COOKIE = "adwmi_session";
export const SESSION_MAX_AGE_SECONDS = 12 * 60 * 60;

export type AuthContext = {
  user: {
    id: string;
    email: string;
    displayName: string;
    status: string;
  };
  roles: string[];
  permissions: string[];
};

function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

export async function createSession(userId: string, request?: Request) {
  const database = await getDatabase();
  const token = generateToken(32);
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);

  await database.insert(sessions).values({
    userId,
    tokenHash: hashToken(token),
    expiresAt,
    userAgent: request?.headers.get("user-agent")?.slice(0, 500) ?? null,
    ipAddress: encryptSensitive(getClientIdentifier(request ?? new Request("http://localhost"))) ??
      null,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, sessionCookieOptions());
  return token;
}

export async function getAuthContext(): Promise<AuthContext | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const database = await getDatabase();
  const [row] = await database
    .select({ session: sessions, user: users })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())))
    .limit(1);

  if (!row || row.user.status !== "active") {
    return null;
  }

  const roleRows = await database
    .select({ name: roles.name })
    .from(userRoles)
    .innerJoin(roles, eq(roles.id, userRoles.roleId))
    .where(eq(userRoles.userId, row.user.id));

  const roleNames = roleRows.map((role) => role.name);

  return {
    user: {
      id: row.user.id,
      email: row.user.email,
      displayName: row.user.displayName,
      status: row.user.status,
    },
    roles: roleNames,
    permissions: permissionsForRoles(roleNames),
  };
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    const database = await getDatabase();
    await database.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
  }

  cookieStore.delete(SESSION_COOKIE);
}

export async function requireAuth() {
  const context = await getAuthContext();
  if (!context) {
    throw new AuthError(401, "UNAUTHENTICATED", "Please sign in to continue.");
  }
  return context;
}

export async function requirePermission(required: string | string[]) {
  const context = await requireAuth();
  assertPermission(context.permissions, required);
  return context;
}
