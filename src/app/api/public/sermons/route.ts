import { getPublishedSermons } from "@/lib/public-content";

export async function GET() {
  const sermons = await getPublishedSermons(50);
  const data = sermons.map((sermon) => ({
    slug: sermon.slug,
    title: sermon.title,
    description: sermon.description,
    preacherName: sermon.preacherName,
    scriptureReference: sermon.scriptureReference,
    recordedAt: sermon.recordedAt,
    publishedAt: sermon.publishedAt,
    videoUrl: sermon.videoUrl,
    audioUrl: sermon.audioUrl,
    thumbnailKey: sermon.thumbnailKey,
    notesKey: sermon.notesKey,
    url: `/sermons/${sermon.slug}`,
  }));

  return Response.json({
    data,
    meta: { count: data.length, message: data.length ? undefined : "No sermons have been published." },
  });
}
