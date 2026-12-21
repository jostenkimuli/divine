import { ArrowUpRight, Gamepad2, HeartHandshake, UsersRound } from "lucide-react";
import Link from "next/link";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";
import { siteConfig } from "@/lib/site-config";

const iconMap = {
  youth: UsersRound,
  children: HeartHandshake,
  games: Gamepad2,
};

type MinistryItem = {
  slug: string;
  name: string;
  description: string;
  meetingDetails?: string | null;
  imageKey?: string | null;
};

type GridLabels = Record<string, string>;

const fallbackItems: MinistryItem[] = siteConfig.ministries.map((ministry) => ({
  slug: ministry.id,
  name: ministry.title,
  description: ministry.description,
  meetingDetails: ministry.meeting ?? null,
  imageKey: null,
}));

export function MinistriesGrid({
  items = fallbackItems,
  labels = cmsLabelFallbacks["layout.labels"],
}: {
  items?: MinistryItem[];
  labels?: GridLabels;
}) {
  const icons = [UsersRound, HeartHandshake, Gamepad2];

  return (
    <div className="grid gap-5 md:grid-cols-3">
      {items.map((ministry, index) => {
        const Icon = icons[index % icons.length] ?? iconMap.youth;
        return (
          <article
            key={ministry.slug}
            className="group flex min-h-80 flex-col justify-between rounded-xl border border-line bg-ivory p-6 transition duration-200 hover:-translate-y-1 hover:border-gold/70 hover:bg-white hover:shadow-card"
          >
            <div>
              <span className="grid size-12 place-items-center rounded-full border border-gold/45 bg-white text-burgundy shadow-sm">
                <Icon className="size-5" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.17em] text-burgundy">
                {labels.ministryLabel}
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold leading-tight text-navy">
                {ministry.name}
              </h3>
              <p className="mt-4 text-sm leading-6 text-muted">{ministry.description}</p>
            </div>
            <div>
              {ministry.meetingDetails ? (
                <p className="mb-4 text-xs font-semibold text-navy/70">{ministry.meetingDetails}</p>
              ) : null}
              <Link
                href={`/ministries/${ministry.slug}`}
                className="inline-flex items-center gap-2 text-sm font-bold text-navy transition-colors group-hover:text-burgundy"
              >
                {labels.viewMinistry}
                <ArrowUpRight className="size-4 text-gold" aria-hidden="true" />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
