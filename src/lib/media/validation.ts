export const MAX_MEDIA_BYTES = 10 * 1024 * 1024;

export const ALLOWED_MEDIA_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "text/plain": "txt",
};

export function isAllowedMediaType(mimeType: string) {
  return Object.hasOwn(ALLOWED_MEDIA_TYPES, mimeType);
}

export function extensionForMedia(mimeType: string, filename: string) {
  const mapped = ALLOWED_MEDIA_TYPES[mimeType];
  if (mapped) return mapped;

  const match = filename.toLowerCase().match(/\.([a-z0-9]{1,5})$/);
  return match?.[1] ?? "bin";
}

export function safeDisplayName(filename: string) {
  return filename.split(/[\\/]/).pop()?.slice(0, 200) || "upload";
}
