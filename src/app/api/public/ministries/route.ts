import { getPublishedMinistryPages } from "@/lib/public-content";

export async function GET() {
  const ministries = await getPublishedMinistryPages();
  return Response.json({
    data: ministries.map((ministry) => ({
      slug: ministry.slug,
      title: ministry.name,
      description: ministry.description ?? "Details will be published by the ministry office.",
      meeting: ministry.meetingDetails,
      imageKey: ministry.imageKey,
      url: `/ministries/${ministry.slug}`,
    })),
    meta: { count: ministries.length },
  });
}
