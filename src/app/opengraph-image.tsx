import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { resolveMediaImage } from "@/lib/media";
import { getCmsMediaLink, getSiteProfile } from "@/lib/public-content";
import { siteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";
export const alt = siteConfig.name;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const publicRoot = path.join(process.cwd(), "public");
const fallbackLogoPath = path.join(publicRoot, "favicon-96x96.png");

function mimeTypeForPath(filePath: string) {
  const extension = path.extname(filePath).toLowerCase();
  if (extension === ".jpg" || extension === ".jpeg") return "image/jpeg";
  if (extension === ".webp") return "image/webp";
  if (extension === ".gif") return "image/gif";
  return "image/png";
}

function toDataUri(bytes: Uint8Array, mimeType: string) {
  return `data:${mimeType};base64,${Buffer.from(bytes).toString("base64")}`;
}

function localPathForUrl(value: string) {
  const cleanPath = value.split(/[?#]/, 1)[0];
  if (!cleanPath?.startsWith("/")) return null;
  const candidate = path.resolve(publicRoot, `.${cleanPath}`);
  return candidate === publicRoot || candidate.startsWith(`${publicRoot}${path.sep}`)
    ? candidate
    : null;
}

async function localFallbackLogo() {
  try {
    return toDataUri(await readFile(fallbackLogoPath), mimeTypeForPath(fallbackLogoPath));
  } catch {
    return "";
  }
}

async function resolveLogoSrc(url: string, imageKey: string) {
  const resolved = resolveMediaImage(url || null, imageKey || null);
  if (!resolved) return localFallbackLogo();

  if (resolved.startsWith("data:")) return resolved;

  const localPath = localPathForUrl(resolved);
  if (localPath) {
    try {
      return toDataUri(await readFile(/* turbopackIgnore: true */ localPath), mimeTypeForPath(localPath));
    } catch {
      return localFallbackLogo();
    }
  }

  try {
    const target = resolved.startsWith("/")
      ? new URL(resolved, siteConfig.url)
      : new URL(resolved);
    const response = await fetch(target);
    if (!response.ok) return localFallbackLogo();
    const mimeType = response.headers.get("content-type")?.split(";", 1)[0] || "image/png";
    return toDataUri(new Uint8Array(await response.arrayBuffer()), mimeType);
  } catch {
    return localFallbackLogo();
  }
}

export default async function OpenGraphImage() {
  const [profile, logo] = await Promise.all([
    getSiteProfile(),
    getCmsMediaLink("og.logo"),
  ]);
  const logoSrc = await resolveLogoSrc(logo.url, logo.imageKey);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "70px 76px",
          color: "#FFFFFF",
          background:
            "radial-gradient(circle at 85% 15%, rgba(198,155,55,0.18), transparent 30%), #092D50",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          {logoSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoSrc} alt="" width={58} height={58} style={{ objectFit: "contain" }} />
          ) : null}
          {profile.location.city ? (
            <div
              style={{
                display: "flex",
                fontFamily: "Arial, sans-serif",
                fontSize: "18px",
                fontWeight: 700,
                letterSpacing: "3px",
                color: "#E4CD8D",
              }}
            >
              {profile.location.city.toUpperCase()}
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: "980px" }}>
          {profile.name ? (
            <div style={{ fontSize: "62px", lineHeight: 1.05, letterSpacing: "-2px" }}>
              {profile.name}
            </div>
          ) : null}
          {profile.description ? (
            <div
              style={{
                marginTop: "28px",
                fontFamily: "Arial, sans-serif",
                fontSize: "24px",
                lineHeight: 1.45,
                color: "rgba(255,255,255,0.72)",
              }}
            >
              {profile.description}
            </div>
          ) : null}
        </div>

        <div
          style={{
            display: "flex",
            width: "1048px",
            height: "2px",
            background: "#C69B37",
          }}
        />
      </div>
    ),
    size,
  );
}
