export function honeypotFilled(body: unknown) {
  if (!body || typeof body !== "object") return false;
  const value = (body as Record<string, unknown>).website;
  return typeof value === "string" && value.trim().length > 0;
}

export function getClientIdentifier(request: Request) {
  const trustProxy =
    process.env.TRUST_PROXY === "1" || process.env.TRUST_PROXY?.toLowerCase() === "true";

  if (!trustProxy) {
    return "local";
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  return request.headers.get("x-real-ip") ?? "unknown";
}

export function isSameOrigin(request: Request) {
  const host = request.headers.get("host");
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");

  const allowedHosts = new Set<string>([host ?? ""]);
  if (process.env.APP_URL) {
    try {
      allowedHosts.add(new URL(process.env.APP_URL).host);
    } catch {
      // Invalid APP_URL is ignored here and validated during deployment checks.
    }
  }

  for (const candidate of [origin, referer]) {
    if (!candidate) continue;
    try {
      if (allowedHosts.has(new URL(candidate).host)) {
        return true;
      }
    } catch {
      return false;
    }
  }

  return false;
}
