import { createHash, randomUUID } from "node:crypto";
import { apiRoute, assertWriteOrigin } from "@/lib/api-handler";
import { logAudit } from "@/lib/audit";
import { AuthError } from "@/lib/auth/permissions";
import { requirePermission } from "@/lib/auth/session";
import { getDatabase } from "@/db";
import { mediaObjects } from "@/db/schema";
import { deleteObject, storeObject } from "@/lib/media/storage";
import {
  extensionForMedia,
  isAllowedMediaType,
  MAX_MEDIA_BYTES,
  safeDisplayName,
} from "@/lib/media/validation";

export const POST = apiRoute(async (request) => {
  assertWriteOrigin(request);
  const context = await requirePermission("media:write");

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    throw new AuthError(400, "INVALID_UPLOAD", "The upload could not be read.");
  }

  const file = form.get("file");
  const visibility = String(form.get("visibility") ?? "private");

  if (!(file instanceof File)) {
    throw new AuthError(400, "INVALID_UPLOAD", "Please choose a file to upload.");
  }
  if (!file.size || file.size > MAX_MEDIA_BYTES) {
    throw new AuthError(400, "INVALID_UPLOAD", "Files must be between 1 byte and 10 MB.");
  }
  if (!isAllowedMediaType(file.type)) {
    throw new AuthError(
      415,
      "UNSUPPORTED_MEDIA_TYPE",
      "Only approved images, PDFs, Word documents and text files are accepted.",
    );
  }
  if (visibility !== "public" && visibility !== "private") {
    throw new AuthError(400, "INVALID_VISIBILITY", "Choose public or private visibility.");
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const checksum = createHash("sha256").update(bytes).digest("hex");
  const extension = extensionForMedia(file.type, file.name);
  const objectKey = `${new Date().toISOString().slice(0, 7)}/${randomUUID()}.${extension}`;

  await storeObject(objectKey, bytes, file.type);

  try {
    const database = await getDatabase();
    const [row] = await database
      .insert(mediaObjects)
      .values({
        objectKey,
        originalFilename: safeDisplayName(file.name),
        mimeType: file.type,
        byteSize: file.size,
        checksum,
        visibility,
        uploadedBy: context.user.id,
      })
      .returning();

    await logAudit(context, "media.upload", "media", row.id, { objectKey, visibility }, request);
    return Response.json({ data: { ...row } }, { status: 201 });
  } catch (error) {
    await deleteObject(objectKey).catch(() => undefined);
    throw error;
  }
});
