import { eq } from "drizzle-orm";
import { getOptionalDatabase } from "@/db";
import { rateLimitEntries } from "@/db/schema";
import { getClientIdentifier } from "@/lib/request";

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

type RateLimitStore = Map<string, RateLimitEntry>;

const globalRateLimit = globalThis as typeof globalThis & {
  __adwmiRateLimits?: RateLimitStore;
};

const store = globalRateLimit.__adwmiRateLimits ?? new Map<string, RateLimitEntry>();
globalRateLimit.__adwmiRateLimits = store;

export async function checkRateLimit(
  request: Request,
  namespace: string,
  options: { limit: number; windowMs: number },
) {
  if (process.env.NODE_ENV !== "production") {
    return {
      allowed: true,
      remaining: options.limit,
      resetAt: Date.now() + options.windowMs,
    };
  }

  const key = `${namespace}:${getClientIdentifier(request)}`;
  const now = Date.now();
  const resetAt = now + options.windowMs;
  const database = await getOptionalDatabase();

  if (!database) {
    const current = store.get(key);
    if (!current || current.resetAt <= now) {
      store.set(key, { count: 1, resetAt });
      return { allowed: true, remaining: options.limit - 1, resetAt };
    }

    current.count += 1;
    store.set(key, current);
    return {
      allowed: current.count <= options.limit,
      remaining: Math.max(0, options.limit - current.count),
      resetAt: current.resetAt,
    };
  }

  const [existing] = await database
    .select()
    .from(rateLimitEntries)
    .where(eq(rateLimitEntries.key, key))
    .limit(1);

  if (!existing || existing.resetAt.getTime() <= now) {
    await database
      .insert(rateLimitEntries)
      .values({ key, count: 1, resetAt: new Date(resetAt) })
      .onConflictDoUpdate({
        target: rateLimitEntries.key,
        set: { count: 1, resetAt: new Date(resetAt) },
      });
    return { allowed: true, remaining: options.limit - 1, resetAt };
  }

  const [updated] = await database
    .update(rateLimitEntries)
    .set({ count: existing.count + 1 })
    .where(eq(rateLimitEntries.key, key))
    .returning({ count: rateLimitEntries.count });

  const count = updated?.count ?? existing.count + 1;
  return {
    allowed: count <= options.limit,
    remaining: Math.max(0, options.limit - count),
    resetAt: existing.resetAt.getTime(),
  };
}
