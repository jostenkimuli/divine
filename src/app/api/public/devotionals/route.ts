import { getPublishedDevotionals } from "@/lib/public-content";

export async function GET() {
  const devotionals = await getPublishedDevotionals(50);
  const data = devotionals.map((devotional) => ({
    slug: devotional.slug,
    title: devotional.title,
    scriptureReference: devotional.scriptureReference,
    publishDate: devotional.publishDate,
    authorName: devotional.authorName,
    url: `/devotionals/${devotional.slug}`,
  }));

  return Response.json({
    data,
    meta: {
      count: data.length,
      message: data.length ? undefined : "No devotionals have been published.",
    },
  });
}
