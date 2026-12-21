import { Clock3, MapPin } from "lucide-react";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";
import {
  getCmsLabels,
  getPublicServiceSchedules,
  getSiteProfile,
} from "@/lib/public-content";

export async function ServiceSchedule() {
  const [schedules, profile, labels] = await Promise.all([
    getPublicServiceSchedules(),
    getSiteProfile(),
    getCmsLabels("layout.labels", cmsLabelFallbacks["layout.labels"]),
  ]);
  const sundayServices = schedules.filter((item) => item.category === "Sunday Service");
  const midweek = schedules.filter((item) => item.category === "Midweek Programme");

  return (
    <div className="grid gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-12">
      <div className="lg:pt-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-burgundy">
          {labels.sundayGathering}
        </p>
        <h3 className="mt-3 font-display text-3xl font-semibold text-navy">
          {labels.threeTimesToWorship}
        </h3>
        <p className="mt-4 max-w-md text-sm leading-6 text-muted">
          Join us for worship, the Word and prayer. All times are shown in {profile.timezoneLabel}.
        </p>
        <div className="mt-6 flex items-start gap-3 rounded-lg border border-gold/35 bg-gold-pale p-4">
          <MapPin className="mt-0.5 size-4 shrink-0 text-burgundy" aria-hidden="true" />
          <p className="text-xs leading-5 text-navy/75">
            {profile.location.address}, {profile.location.city}
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {sundayServices.map((service, index) => (
          <article
            key={service.id}
            className="group relative flex min-h-52 flex-col justify-between overflow-hidden rounded-xl border border-line bg-white p-5 shadow-card transition duration-200 hover:-translate-y-1 hover:border-gold/70"
          >
            <span
              className={`absolute inset-x-0 top-0 h-1 ${index === 1 ? "bg-burgundy" : "bg-gold"}`}
              aria-hidden="true"
            />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
                {service.title}
              </p>
              <p className="mt-3 font-display text-2xl font-semibold text-navy">
                {service.time}
                {service.endTime ? (
                  <span className="text-base font-normal text-muted"> – {service.endTime}</span>
                ) : null}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-muted">
              <Clock3 className="size-3.5 text-gold" aria-hidden="true" />
              {service.day}
            </div>
          </article>
        ))}
      </div>

      <div className="lg:col-span-2">
        <div className="mb-4 flex flex-col gap-2 border-t border-line pt-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-burgundy">
              {labels.midweekProgrammes}
            </p>
            <h3 className="mt-2 font-display text-2xl font-semibold text-navy">
              {labels.growThroughWeek}
            </h3>
          </div>
          <p className="text-xs leading-5 text-muted">{labels.programmeNote}</p>
        </div>
        <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {midweek.map((programme) => (
            <article key={programme.id} className="bg-ivory p-5">
              <p className="text-xs font-bold text-burgundy">{programme.day}</p>
              <h4 className="mt-2 text-sm font-bold text-navy">{programme.title}</h4>
              <p className="mt-3 text-xs font-medium text-muted">
                {programme.time}
                {programme.endTime ? ` – ${programme.endTime}` : ""}
              </p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
