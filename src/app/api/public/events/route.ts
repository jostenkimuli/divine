import { getUpcomingEvents } from "@/lib/public-content";

export async function GET() {
  const events = await getUpcomingEvents(50);
  const data = events.map((event) => ({
    slug: event.slug,
    title: event.title,
    summary: event.summary,
    description: event.description,
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    timezone: event.timezone,
    venue: event.venue,
    registrationMode: event.registrationMode,
    registrationUrl: event.registrationUrl,
    imageKey: event.imageKey,
    url: `/events/${event.slug}`,
  }));

  return Response.json({
    data,
    meta: { count: data.length, message: data.length ? undefined : "No events have been published." },
  });
}
