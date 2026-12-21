import { eq } from "drizzle-orm";
import { apiRoute, paramString } from "@/lib/api-handler";
import { AuthError } from "@/lib/auth/permissions";
import { requirePermission } from "@/lib/auth/session";
import { getDatabase } from "@/db";
import { mediaObjects } from "@/db/schema";
import { readObject } from "@/lib/media/storage";
import { safeDisplayName } from "@/lib/media/validation";

export const GET = apiRoute(async (_request, routeContext) => {
  const params = await routeContext.params;
  const objectKey = paramString(params.key);

  if (!objectKey || objectKey.includes("..")) {
    throw new AuthError(400, "INVALID_MEDIA_KEY", "The media link is invalid.");
  }

  const database = await getDatabase();
  const [record] = await database
    .select()
    .from(mediaObjects)
    .where(eq(mediaObjects.objectKey, objectKey))
    .limit(1);

  if (!record) {
    throw new AuthError(404, "NOT_FOUND", "The requested file was not found.");
  }

  if (record.visibility === "private") {
    await requirePermission("media:read");
  }

  const object = await readObject(record.objectKey);
  if (!object) {
    throw new AuthError(404, "NOT_FOUND", "The file is no longer available.");
  }

  const isImage = record.mimeType.startsWith("image/");
  const filename = safeDisplayName(record.originalFilename).replace(/["\r\n]/g, "_");
  const contentType = record.mimeType;

  return new Response(object.body, {
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(object.body.byteLength),
      "Content-Disposition": `${isImage ? "inline" : "attachment"}; filename="${filename}"`,
      "Cache-Control":
        record.visibility === "public"
          ? "public, max-age=3600, stale-while-revalidate=86400"
          : "private, no-store",
    },
  });
});
