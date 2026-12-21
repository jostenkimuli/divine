import type { Metadata } from "next";
import {
  Building2,
  HandHeart,
  HeartHandshake,
  Info,
  Landmark,
  Megaphone,
  WalletCards,
  type LucideIcon,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { PageHero } from "@/components/ui/page-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  getCmsContent,
  getCmsItems,
} from "@/lib/public-content";

export const dynamic = "force-dynamic";

const fundIcons: Record<string, LucideIcon> = {
  "hand-heart": HandHeart,
  wallet: WalletCards,
  megaphone: Megaphone,
  building: Building2,
  "heart-handshake": HeartHandshake,
  landmark: Landmark,
};

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getCmsContent("give.hero");
  return {
    title: hero.title || "Give",
    description: hero.body || "Learn how giving supports the ministry.",
    alternates: { canonical: "/give" },
  };
}

export default async function GivePage() {
  const [hero, categories, channels, online, thanks, funds] = await Promise.all([
    getCmsContent("give.hero"),
    getCmsContent("give.categories"),
    getCmsContent("give.channels"),
    getCmsContent("give.online"),
    getCmsContent("give.thanks"),
    getCmsItems("give.funds"),
  ]);

  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        description={hero.body}
      />

      <section className="section-pad bg-white">
        <div className="container-page">
          <SectionHeading
            eyebrow={categories.eyebrow}
            title={categories.title}
            description={categories.body}
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {funds.map((fund) => {
              const Icon = fundIcons[fund.icon] ?? HandHeart;
              return (
                <article key={fund.id} className="rounded-xl border border-line bg-ivory p-6 transition hover:border-gold/70 hover:bg-white hover:shadow-card">
                  <span className="grid size-11 place-items-center rounded-full bg-white text-burgundy shadow-sm">
                    <Icon className="size-5" strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  {fund.title ? <h2 className="mt-5 font-display text-2xl font-semibold text-navy">{fund.title}</h2> : null}
                  {fund.body ? <p className="mt-3 text-sm leading-6 text-muted">{fund.body}</p> : null}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-pad bg-ivory">
        <div className="container-page grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow={channels.eyebrow}
              title={channels.title}
              description={channels.body}
            />
          </div>
          <aside className="lg:col-span-5">
            <div className="rounded-xl border border-gold/40 bg-gold-pale p-6">
              <Info className="size-6 text-burgundy" aria-hidden="true" />
              {online.title ? <h2 className="mt-4 font-display text-2xl font-semibold text-navy">{online.title}</h2> : null}
              {online.body ? <p className="mt-3 text-sm leading-6 text-navy/70">{online.body}</p> : null}
              {channels.primaryLabel && channels.primaryHref ? (
                <div className="mt-6">
                  <ButtonLink href={channels.primaryHref} variant="navy">{channels.primaryLabel}</ButtonLink>
                </div>
              ) : null}
            </div>
          </aside>
        </div>
      </section>

      <section className="section-pad bg-navy text-white">
        <div className="container-page flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            {thanks.eyebrow ? (
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-light">{thanks.eyebrow}</p>
            ) : null}
            {thanks.title ? (
              <h2 className="mt-3 max-w-2xl font-display text-3xl font-semibold sm:text-4xl">
                {thanks.title}
              </h2>
            ) : null}
          </div>
          {thanks.primaryLabel && thanks.primaryHref ? (
            <ButtonLink href={thanks.primaryHref} variant="gold" className="shrink-0">{thanks.primaryLabel}</ButtonLink>
          ) : null}
        </div>
      </section>
    </>
  );
}
