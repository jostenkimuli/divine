import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, ArrowRight, CalendarCheck, Clock3, MapPin } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { PageHero } from "@/components/ui/page-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";
import {
  getCmsContent,
  getCmsLabels,
  getPublishedServicePages,
  getPublicServiceSchedules,
  getSiteProfile,
} from "@/lib/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [hero, profile] = await Promise.all([getCmsContent("services.hero"), getSiteProfile()]);
  return {
    title: "Service Schedule",
    description: hero.body || `View Sunday services and midweek programmes at ${profile.name}.`,
    alternates: { canonical: "/services" },
  };
}

function normalize(value: string) {
  return value.toLowerCase().replaceAll("&", "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export default async function ServicesPage() {
  const [hero, sundayBlock, overlapBlock, midweekBlock, directory, visit, schedules, servicePages, profile, labels] =
    await Promise.all([
      getCmsContent("services.hero"),
      getCmsContent("services.sunday"),
      getCmsContent("services.overlap"),
      getCmsContent("services.midweek"),
      getCmsContent("services.directory"),
      getCmsContent("services.visit"),
      getPublicServiceSchedules(),
      getPublishedServicePages(),
      getSiteProfile(),
      getCmsLabels("layout.labels", cmsLabelFallbacks["layout.labels"]),
    ]);

  const sundayServices = schedules.filter((item) => item.category === "Sunday Service");
  const midweek = schedules.filter((item) => item.category === "Midweek Programme");
  const matchPage = (title: string) => {
    const key = normalize(title);
    return servicePages.find((page) => normalize(page.name) === key || normalize(page.slug) === key);
  };

  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        description={hero.body || `All times are shown in ${profile.timezoneLabel}.`}
      />

      <section className="section-pad bg-white">
        <div className="container-page">
          <SectionHeading
            eyebrow={sundayBlock.eyebrow}
            title={sundayBlock.title}
            description={sundayBlock.body}
          />

          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {sundayServices.map((service, index) => {
              const match = matchPage(service.title);
              const card = (
                <article className="relative overflow-hidden rounded-xl border border-line bg-ivory p-6 sm:p-7 transition-shadow hover:shadow-card">
                  <span className={`absolute inset-x-0 top-0 h-1 ${index === 1 ? "bg-burgundy" : "bg-gold"}`} aria-hidden="true" />
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-burgundy">{service.title}</p>
                  <p className="mt-4 font-display text-3xl font-semibold text-navy">{service.time}</p>
                  {service.endTime ? <p className="mt-1 text-sm text-muted">Until {service.endTime}</p> : null}
                  <div className="mt-6 flex items-center justify-between gap-2 border-t border-line pt-4 text-xs font-medium text-muted">
                    <span className="inline-flex items-center gap-2"><CalendarCheck className="size-4 text-gold" aria-hidden="true" />{labels.everySunday}</span>
                    {match ? <span className="inline-flex items-center gap-1 font-semibold text-burgundy">{labels.viewPage} <ArrowRight className="size-3.5" aria-hidden="true" /></span> : null}
                  </div>
                </article>
              );
              return match ? <Link key={service.id} href={`/services/${match.slug}`} className="block">{card}</Link> : <div key={service.id}>{card}</div>;
            })}
          </div>

          {overlapBlock.body ? (
            <div className="mt-7 flex items-start gap-3 rounded-lg border border-gold/40 bg-gold-pale p-4">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-burgundy" aria-hidden="true" />
              <p className="text-xs leading-5 text-navy/75">{overlapBlock.body}</p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="section-pad bg-ivory">
        <div className="container-page grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              eyebrow={midweekBlock.eyebrow}
              title={midweekBlock.title}
              description={midweekBlock.body}
            />
            <div className="mt-7 rounded-lg border border-line bg-white p-5">
              <Clock3 className="size-5 text-burgundy" aria-hidden="true" />
              <p className="mt-3 text-sm font-bold text-navy">{labels.programmeConfirmation}</p>
              {midweekBlock.summary ? <p className="mt-2 text-xs leading-5 text-muted">{midweekBlock.summary}</p> : null}
            </div>
          </div>
          <div className="grid gap-4 lg:col-span-8 sm:grid-cols-2">
            {midweek.map((programme) => {
              const match = matchPage(programme.title);
              const inner = (
                <>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-burgundy">{programme.day}</p>
                  <h2 className="mt-3 font-display text-2xl font-semibold text-navy">{programme.title}</h2>
                  <p className="mt-3 text-sm font-semibold text-muted">
                    {programme.time}{programme.endTime ? ` – ${programme.endTime}` : ""}
                  </p>
                  {match ? <p className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-burgundy">{labels.viewServicePage} <ArrowRight className="size-3.5" aria-hidden="true" /></p> : null}
                </>
              );
              return match ? (
                <Link key={programme.id} href={`/services/${match.slug}`} className="rounded-xl border border-line bg-white p-6 shadow-card transition-shadow hover:shadow-lift">
                  {inner}
                </Link>
              ) : (
                <article key={programme.id} className="rounded-xl border border-line bg-white p-6 shadow-card">
                  {inner}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page">
          <SectionHeading
            eyebrow={directory.eyebrow}
            title={directory.title}
            description={directory.body}
            align="center"
          />
          <div className="mt-9 grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
            {servicePages.map((page) => (
              <Link key={page.slug} href={`/services/${page.slug}`} className="group rounded-xl border border-line bg-ivory p-5 transition-all hover:-translate-y-0.5 hover:shadow-card">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-burgundy">{page.dayLabel}</p>
                <h3 className="mt-3 font-display text-xl font-semibold text-navy group-hover:text-burgundy">{page.name}</h3>
                <p className="mt-2 text-sm text-muted">{page.timeLabel}</p>
                <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-burgundy">{labels.open} <ArrowRight className="size-3.5" aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page grid gap-10 rounded-xl bg-navy p-7 text-white sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            {visit.eyebrow ? <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-light">{visit.eyebrow}</p> : null}
            {visit.title ? <h2 className="mt-3 font-display text-3xl font-semibold">{visit.title}</h2> : null}
            {visit.body ? (
              <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-white/65">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                {visit.body}
              </p>
            ) : null}
          </div>
          {visit.primaryLabel && visit.primaryHref ? (
            <ButtonLink href={visit.primaryHref} variant="gold">{visit.primaryLabel}</ButtonLink>
          ) : null}
        </div>
      </section>
    </>
  );
}
