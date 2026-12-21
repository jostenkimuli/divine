import { getSiteProfile } from "@/lib/public-content";

export async function GET() {
  const profile = await getSiteProfile();

  return Response.json({
    data: {
      name: profile.name,
      shortName: profile.shortName,
      description: profile.description,
      timezone: profile.timezone,
      timezoneLabel: profile.timezoneLabel,
      currency: profile.currency,
      vision: profile.vision,
      mission: profile.mission,
      location: profile.location,
      contact: profile.contact,
      languages: profile.languages,
    },
  });
}
