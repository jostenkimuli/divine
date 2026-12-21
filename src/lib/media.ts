export function resolveMediaImage(
  imageUrl: string | null | undefined,
  imageKey: string | null | undefined,
): string | null {
  if (imageUrl) return imageUrl;
  if (imageKey) return `/api/media/${encodeURIComponent(imageKey)}`;
  return null;
}
