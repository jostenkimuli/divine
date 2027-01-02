const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "0.0.0.0", "::1"]);
const HOST_PATTERN = /^(\[[0-9a-fA-F:]+\]|[a-zA-Z0-9]([a-zA-Z0-9-]*\.)*[a-zA-Z0-9-]+)(:\d{1,5})?$/;

type EnvMap = Record<string, string | undefined>;

type HeaderReader = {
  get(name: string): string | null;
};

export type PublicUrlSource = {
  headers?: HeaderReader | null;
  requestUrl?: string | null;
};

function cleanHttpOrigin(candidate: string | null | undefined): string | null {
  if (!candidate) return null;
  const value = candidate.trim();
  if (!value) return null;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (!parsed.hostname) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

function firstForwardedValue(value: string | null | undefined): string {
  if (!value) return "";
  return value.split(",")[0]?.trim() ?? "";
}

function isLocalHostname(hostname: string) {
  return LOCAL_HOSTNAMES.has(hostname.toLowerCase().replace(/^\[|\]$/g, ""));
}

function isLocalOrigin(origin: string) {
  return isLocalHostname(new URL(origin).hostname);
}

function requestProtocolFrom(url: string | null | undefined): string {
  if (!url) return "http";
  try {
    return new URL(url).protocol === "https:" ? "https" : "http";
  } catch {
    return "http";
  }
}

function originFromHostHeader(
  hostHeader: string,
  forwardedProto: string,
  requestProtocol: string,
  env: EnvMap,
): string | null {
  const host = hostHeader.trim();
  if (!host || !HOST_PATTERN.test(host)) return null;

  const probe = cleanHttpOrigin(`http://${host}`);
  if (!probe) return null;

  const explicitProto = forwardedProto.trim().toLowerCase();
  let protocol = explicitProto === "https" || explicitProto === "http" ? explicitProto : "";

  if (!protocol) {
    if (isLocalHostname(new URL(probe).hostname)) {
      protocol = "http";
    } else if (env.NODE_ENV === "production") {
      // Production sites sit behind Nginx HTTPS; CloudPanel configs do not always pass X-Forwarded-Proto.
      protocol = "https";
    } else {
      protocol = requestProtocol === "https" ? "https" : "http";
    }
  }

  return cleanHttpOrigin(`${protocol}://${host}`);
}

/**
 * Resolve the canonical public origin for QR codes, share links, and absolute public URLs.
 *
 * Priority (in production the first non-localhost origin wins so internal proxy URLs never leak):
 *  1. APP_URL (server-only runtime env loaded by PM2, never build-time inlined)
 *  2. NEXT_PUBLIC_SITE_URL (read dynamically at runtime via bracket access)
 *  3. X-Forwarded-Host (+ X-Forwarded-Proto) from the reverse proxy
 *  4. Host header from the incoming request
 *  5. request.url origin as a last resort
 */
export function resolvePublicSiteOrigin(
  source: PublicUrlSource = {},
  env: EnvMap = process.env,
): string {
  const headers = source.headers;
  const requestProtocol = requestProtocolFrom(source.requestUrl);
  const forwardedProto = firstForwardedValue(headers?.get("x-forwarded-proto"));
  const forwardedHost = firstForwardedValue(headers?.get("x-forwarded-host"));
  const directHost = (headers?.get("host") ?? "").trim();

  const candidates = [
    cleanHttpOrigin(env.APP_URL),
    cleanHttpOrigin(env["NEXT_PUBLIC_SITE_URL"]),
    forwardedHost ? originFromHostHeader(forwardedHost, forwardedProto, requestProtocol, env) : null,
    directHost ? originFromHostHeader(directHost, forwardedProto, requestProtocol, env) : null,
    cleanHttpOrigin(source.requestUrl),
  ].filter((value): value is string => Boolean(value));

  if (!candidates.length) return "http://localhost:3000";

  return candidates.find((origin) => !isLocalOrigin(origin)) ?? candidates[0];
}

export function eventRegistrationUrl(
  slug: string,
  source: PublicUrlSource = {},
  env: EnvMap = process.env,
): string {
  return `${resolvePublicSiteOrigin(source, env)}/events/${encodeURIComponent(slug)}#register`;
}
