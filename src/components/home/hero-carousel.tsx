"use client";

import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Image as ImageIcon,
  MapPin,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/button-link";

export type HeroCarouselSlide = {
  id: string;
  kind: string;
  label: string;
  title: string;
  body: string;
  value: string;
  href: string;
  imageUrl: string;
};

export type HeroCarouselEvent = {
  id: string;
  title: string;
  date: string;
  location: string | null;
  href: string;
};

export type HeroCarouselProps = {
  slides: HeroCarouselSlide[];
  transition: "fade" | "slide";
  intervalSeconds: number;
  hero: {
    eyebrow: string;
    title: string;
    body: string;
    summary: string;
    location: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
  };
  gathering: {
    eyebrow: string;
    title: string;
    body: string;
    summary: string;
    primaryLabel: string;
    primaryHref: string;
  };
  heroServices: Array<{ id: string; title: string; label: string }>;
  labels: Record<string, string>;
  upcomingEvents: HeroCarouselEvent[];
};

function splitLines(value: string) {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function SlideImage({
  src,
  alt,
  className,
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  if (!src) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

function PastorPlaceholder({ name }: { name: string }) {
  return (
    <div className="relative flex aspect-square w-full items-end overflow-hidden rounded-xl border border-white/12 bg-gradient-to-b from-white/10 to-white/[0.03]">
      <div className="absolute inset-0 hero-grid opacity-40" aria-hidden="true" />
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-gold/15 to-transparent" aria-hidden="true" />
      <div className="relative flex w-full flex-col items-center p-5 text-center">
        <div className="mb-4 grid size-20 place-items-center rounded-full border border-gold/30 bg-navy-light/60 text-gold-light">
          <ImageIcon className="size-8" aria-hidden="true" />
        </div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-light">
          {name || "Pastor's photo"}
        </p>
        <p className="mt-2 text-xs leading-5 text-white/55">
          Add a pastor image from the CMS.
        </p>
      </div>
    </div>
  );
}

export function HeroCarousel({
  slides,
  transition,
  intervalSeconds,
  hero,
  gathering,
  heroServices,
  labels,
  upcomingEvents,
}: HeroCarouselProps) {
  const safeSlides = slides.length ? slides : [];
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion || safeSlides.length <= 1) return;
    const ms = Math.max(3, intervalSeconds) * 1000;
    const id = window.setInterval(() => {
      setActive((current) => (current + 1) % safeSlides.length);
    }, ms);
    return () => window.clearInterval(id);
  }, [paused, reducedMotion, safeSlides.length, intervalSeconds]);

  const go = (index: number) => {
    if (!safeSlides.length) return;
    const next = (index + safeSlides.length) % safeSlides.length;
    setActive(next);
  };

  const isSlide = transition === "slide" && !reducedMotion;

  const renderHeroSlide = (slide: HeroCarouselSlide) => {
    const eyebrow = slide.label || hero.eyebrow;
    const title = slide.title || hero.title;
    const body = slide.body || hero.body;
    const primaryLabel = hero.primaryLabel;
    const primaryHref = hero.primaryHref;
    const secondaryLabel = hero.secondaryLabel;
    const secondaryHref = hero.secondaryHref;
    const pastorLabel = slide.value || "Pastor's photo";

    return (
      <div className="container-page relative grid h-full min-h-0 gap-6 py-6 sm:py-8 lg:grid-cols-12 lg:items-center lg:gap-8 lg:py-10">
        <div className="lg:col-span-7">
          <div className="mb-6 flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-gold-light">
            {eyebrow ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-white/5 px-3 py-1.5">
                <Sparkles className="size-3.5" aria-hidden="true" />
                {eyebrow}
              </span>
            ) : null}
            {labels.allAreWelcome ? <span className="text-white/55">{labels.allAreWelcome}</span> : null}
          </div>
          {title ? (
            <h1 className="max-w-4xl font-display text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-balance sm:text-5xl lg:text-6xl">
              {title}
            </h1>
          ) : null}
          {body ? (
            <p className="mt-6 max-w-2xl text-base leading-7 text-white/72 sm:text-lg sm:leading-8">
              {body}
            </p>
          ) : null}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            {primaryLabel && primaryHref ? (
              <ButtonLink href={primaryHref} variant="gold" className="w-full sm:w-auto">
                {primaryLabel}
              </ButtonLink>
            ) : null}
            {secondaryLabel && secondaryHref ? (
              <ButtonLink href={secondaryHref} variant="outlineLight" className="w-full sm:w-auto">
                {secondaryLabel}
              </ButtonLink>
            ) : null}
          </div>

          {hero.summary || hero.location ? (
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-xs text-white/60">
              {hero.summary ? (
                <span className="inline-flex items-center gap-2">
                  <Clock3 className="size-4 text-gold" aria-hidden="true" />
                  {hero.summary}
                </span>
              ) : null}
              {hero.location ? (
                <span className="inline-flex items-center gap-2">
                  <MapPin className="size-4 text-gold" aria-hidden="true" />
                  {hero.location}
                </span>
              ) : null}
            </div>
          ) : null}

        </div>

        <div className="lg:col-span-5">
          <div className="mx-auto w-full max-w-sm space-y-3 lg:ml-auto">
            <div className="overflow-hidden rounded-xl border border-white/12 bg-white/5 p-2 shadow-soft">
              {slide.imageUrl ? (
                <SlideImage
                  src={slide.imageUrl}
                  alt={pastorLabel}
                  className="aspect-square w-full rounded-lg object-cover"
                  priority
                />
              ) : (
                <PastorPlaceholder name={pastorLabel} />
              )}
              {slide.imageUrl && pastorLabel ? (
                <p className="px-2 pb-1 pt-3 text-center text-[11px] font-bold uppercase tracking-[0.16em] text-gold-light">
                  {pastorLabel}
                </p>
              ) : null}
            </div>

            <div className="rounded-2xl border border-white/12 bg-white/6 p-5 shadow-soft backdrop-blur-sm sm:p-6">
              <div className="flex items-center justify-between gap-4 border-b border-white/12 pb-4">
                <div>
                  {gathering.eyebrow ? (
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-light">{gathering.eyebrow}</p>
                  ) : null}
                  {gathering.title ? (
                    <p className="mt-2 font-display text-2xl font-semibold text-white">{gathering.title}</p>
                  ) : null}
                </div>
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-gold/15 text-gold">
                  <Clock3 className="size-5" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-4 space-y-3">
                {gathering.summary ? (
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-8 place-items-center rounded-full bg-white/8 text-gold-light">
                      <Clock3 className="size-4" aria-hidden="true" />
                    </span>
                    <div>
                      {labels.serviceTime ? <p className="text-sm font-semibold text-white">{labels.serviceTime}</p> : null}
                      <p className="text-sm text-white/65">{gathering.summary}</p>
                    </div>
                  </div>
                ) : null}
                {gathering.body ? (
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-8 place-items-center rounded-full bg-white/8 text-gold-light">
                      <MapPin className="size-4" aria-hidden="true" />
                    </span>
                    <div>
                      {labels.ourLocation ? <p className="text-sm font-semibold text-white">{labels.ourLocation}</p> : null}
                      <p className="text-sm leading-6 text-white/65">{gathering.body}</p>
                    </div>
                  </div>
                ) : null}
                {heroServices.length ? (
                  <div className="grid grid-cols-3 gap-2">
                    {heroServices.map((service) => (
                      <div key={service.id} className="rounded-lg border border-white/12 bg-white/5 px-2 py-3 text-center">
                        <p className="text-xs font-bold text-white">{service.title}</p>
                        <p className="mt-1 text-[9px] uppercase tracking-wider text-white/50">{service.label}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
              {gathering.primaryLabel && gathering.primaryHref ? (
                <Link
                  href={gathering.primaryHref}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-gold-light hover:text-white"
                >
                  {gathering.primaryLabel}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderHighlightsSlide = (slide: HeroCarouselSlide) => {
    const takeaways = splitLines(slide.body);
    return (
      <div className="container-page relative grid h-full min-h-0 gap-6 py-6 sm:py-8 lg:grid-cols-12 lg:items-center lg:gap-8 lg:py-10">
        <div className="lg:col-span-5">
          {slide.label ? (
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-white/5 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-gold-light">
              <Sparkles className="size-3.5" aria-hidden="true" />
              {slide.label}
            </p>
          ) : null}
          {slide.title ? (
            <h2 className="mt-6 max-w-3xl font-display text-4xl font-semibold leading-[1.1] tracking-[-0.025em] text-balance text-white sm:text-5xl">
              {slide.title}
            </h2>
          ) : null}
          {slide.value ? <p className="mt-5 max-w-xl text-base leading-7 text-white/72">{slide.value}</p> : null}
          {takeaways.length ? (
            <ul className="mt-8 space-y-3">
              {takeaways.map((item, index) => (
                <li key={`${slide.id}-takeaway-${index}`} className="flex items-start gap-3 rounded-lg border border-white/10 bg-white/5 px-4 py-3">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-gold/15 text-[11px] font-bold text-gold-light">
                    {index + 1}
                  </span>
                  <span className="text-sm leading-6 text-white/80">{item}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {slide.href ? (
            <div className="mt-8">
              <ButtonLink href={slide.href} variant="gold">
                {labels.watch || "Watch highlights"}
              </ButtonLink>
            </div>
          ) : null}
        </div>
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-white/5 shadow-soft">
            {slide.imageUrl ? (
              <SlideImage src={slide.imageUrl} alt={slide.title || "Service highlight"} className="aspect-[16/10] w-full object-cover" />
            ) : (
              <div className="relative aspect-[16/10] bg-gradient-to-br from-navy-light via-navy to-[#183a5c]">
                <div className="hero-grid absolute inset-0 opacity-40" aria-hidden="true" />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                  <div className="grid size-16 place-items-center rounded-full border border-gold/25 bg-white/5 text-gold-light">
                    <ImageIcon className="size-7" aria-hidden="true" />
                  </div>
                  <p className="mt-4 font-display text-2xl font-semibold text-white">Service highlight photo</p>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-white/60">Add a highlight image from the CMS to feature recent service moments.</p>
                </div>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/85 via-navy/25 to-transparent p-6 pt-20">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-light">{slide.label || "Recent highlights"}</p>
              {slide.title ? <p className="mt-2 font-display text-2xl font-semibold text-white">{slide.title}</p> : null}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderEventsSlide = (slide: HeroCarouselSlide) => {
    const items = upcomingEvents.slice(0, 3);
    return (
      <div className="container-page relative grid h-full min-h-0 gap-6 py-6 sm:py-8 lg:grid-cols-12 lg:items-center lg:gap-8 lg:py-10">
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-white/5 shadow-soft">
            {slide.imageUrl ? (
              <SlideImage src={slide.imageUrl} alt={slide.title || "Upcoming event"} className="aspect-[4/5] w-full object-cover sm:aspect-[5/4] lg:aspect-[4/5]" />
            ) : (
              <div className="relative aspect-[4/5] bg-gradient-to-br from-burgundy-dark via-navy to-navy-light sm:aspect-[5/4] lg:aspect-[4/5]">
                <div className="hero-grid absolute inset-0 opacity-40" aria-hidden="true" />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                  <CalendarDays className="size-12 text-gold-light" aria-hidden="true" />
                  <p className="mt-5 font-display text-3xl font-semibold text-white">Event poster</p>
                  <p className="mt-3 max-w-sm text-sm leading-6 text-white/65">Add a poster or welcoming image from the CMS.</p>
                </div>
              </div>
            )}
            <div className="absolute left-4 top-4 rounded-full border border-gold/30 bg-navy/70 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-gold-light backdrop-blur-sm">
              {slide.label || "Upcoming events"}
            </div>
          </div>
        </div>
        <div className="lg:col-span-6">
          {slide.label ? (
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-white/5 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-gold-light">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              {slide.label}
            </p>
          ) : null}
          {slide.title ? (
            <h2 className="mt-6 font-display text-4xl font-semibold leading-[1.1] tracking-[-0.025em] text-balance text-white sm:text-5xl">
              {slide.title}
            </h2>
          ) : null}
          {slide.body ? <p className="mt-5 max-w-xl text-base leading-7 text-white/72">{slide.body}</p> : null}
          {slide.value ? <p className="mt-3 text-sm font-semibold text-gold-light">{slide.value}</p> : null}

          <div className="mt-8 space-y-3">
            {items.length ? (
              items.map((event) => (
                <Link
                  key={event.id}
                  href={event.href}
                  className="flex items-start gap-4 rounded-xl border border-white/10 bg-white/5 p-4 transition-colors hover:bg-white/8"
                >
                  <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full bg-gold/15 text-gold-light">
                    <CalendarDays className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-white">{event.title}</p>
                    <p className="mt-1 text-sm text-white/65">{event.date}</p>
                    {event.location ? <p className="mt-1 text-xs text-white/50">{event.location}</p> : null}
                  </div>
                </Link>
              ))
            ) : (
              <div className="rounded-xl border border-white/10 bg-white/5 p-5">
                <p className="font-semibold text-white">Events will be announced here</p>
                <p className="mt-2 text-sm leading-6 text-white/65">
                  Add upcoming events in the CMS and they will appear on this slide automatically.
                </p>
              </div>
            )}
          </div>

          {slide.href ? (
            <div className="mt-8">
              <ButtonLink href={slide.href} variant="gold">
                {labels.viewDetails || "View events"}
              </ButtonLink>
            </div>
          ) : null}
        </div>
      </div>
    );
  };

  const renderWorshipSlide = (slide: HeroCarouselSlide) => {
    return (
      <div className="relative h-full min-h-0">
        {slide.imageUrl ? (
          <SlideImage src={slide.imageUrl} alt={slide.title || "Worship experience"} className="absolute inset-0 h-full w-full object-cover" priority={false} />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#1a3f5f] via-navy to-burgundy-dark">
            <div className="hero-grid absolute inset-0 opacity-35" aria-hidden="true" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(198,155,55,0.28),transparent_45%),radial-gradient(circle_at_70%_60%,rgba(255,255,255,0.08),transparent_40%)]" aria-hidden="true" />
          </div>
        )}
        <div className="absolute inset-0 bg-navy/55" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/30 to-navy/20" aria-hidden="true" />
        <div className="container-page relative flex h-full min-h-0 items-end py-6 sm:py-8 lg:py-10">
          <div className="max-w-3xl">
            {slide.label ? (
              <p className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-black/15 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-gold-light backdrop-blur-sm">
                <Sparkles className="size-3.5" aria-hidden="true" />
                {slide.label}
              </p>
            ) : null}
            {slide.title ? (
              <h2 className="mt-6 font-display text-4xl font-semibold leading-[1.06] tracking-[-0.025em] text-balance text-white sm:text-5xl lg:text-7xl">
                {slide.title}
              </h2>
            ) : null}
            {slide.body ? <p className="mt-5 max-w-2xl text-lg leading-8 text-white/82 sm:text-xl">{slide.body}</p> : null}
            {slide.value ? <p className="mt-4 text-sm font-semibold uppercase tracking-[0.14em] text-gold-light">{slide.value}</p> : null}
            {slide.href ? (
              <div className="mt-8">
                <ButtonLink href={slide.href} variant="gold">
                  {labels.watch || "Experience worship"}
                </ButtonLink>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  };

  const renderGenericSlide = (slide: HeroCarouselSlide) => {
    const lines = splitLines(slide.body);
    return (
      <div className="container-page relative grid h-full min-h-0 gap-6 py-6 sm:py-8 lg:grid-cols-12 lg:items-center lg:gap-8 lg:py-10">
        <div className={slide.imageUrl ? "lg:col-span-6" : "lg:col-span-8"}>
          {slide.label ? <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-light">{slide.label}</p> : null}
          {slide.title ? <h2 className="mt-4 font-display text-4xl font-semibold leading-tight text-white sm:text-5xl">{slide.title}</h2> : null}
          {lines.length > 1 ? (
            <ul className="mt-6 space-y-2 text-base leading-7 text-white/75">
              {lines.map((line, i) => <li key={i}>{line}</li>)}
            </ul>
          ) : slide.body ? (
            <p className="mt-6 max-w-2xl text-base leading-7 text-white/75">{slide.body}</p>
          ) : null}
          {slide.value ? <p className="mt-4 text-sm font-semibold text-gold-light">{slide.value}</p> : null}
          {slide.href ? <div className="mt-8"><ButtonLink href={slide.href} variant="gold">{labels.viewDetails || "Learn more"}</ButtonLink></div> : null}
        </div>
        {slide.imageUrl ? (
          <div className="lg:col-span-6">
            <SlideImage src={slide.imageUrl} alt={slide.title || "Slide image"} className="aspect-[4/3] w-full rounded-2xl border border-white/10 object-cover" />
          </div>
        ) : null}
      </div>
    );
  };

  const renderSlide = (slide: HeroCarouselSlide) => {
    switch (slide.kind) {
      case "hero":
        return renderHeroSlide(slide);
      case "highlights":
        return renderHighlightsSlide(slide);
      case "events":
        return renderEventsSlide(slide);
      case "worship":
        return renderWorshipSlide(slide);
      default:
        return renderGenericSlide(slide);
    }
  };

  if (!safeSlides.length) return null;

  return (
    <section
      className="hero-viewport relative isolate flex flex-col overflow-hidden bg-navy text-white"
      aria-label="Homepage highlights"
      data-testid="hero-carousel"
    >
      <div className="hero-grid absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="absolute -left-32 top-40 size-96 rounded-full bg-navy-light/45 blur-3xl" aria-hidden="true" />
      <div className="absolute -right-24 -top-28 size-[30rem] rounded-full border border-gold/10" aria-hidden="true" />
      <div className="absolute -right-4 -top-12 size-80 rounded-full border border-gold/10" aria-hidden="true" />

      <div className="relative min-h-0 flex-1">
        {isSlide ? (
          <div className="h-full overflow-hidden">
            <div
              className="flex h-full transition-transform duration-700 ease-out motion-reduce:transition-none"
              style={{ transform: `translateX(-${active * 100}%)` }}
              aria-live="off"
            >
              {safeSlides.map((slide, index) => (
                <div
                  key={slide.id}
                  className="h-full min-w-0 shrink-0 basis-full overflow-y-auto"
                  aria-hidden={index === active ? undefined : true}
                  role="region"
                  aria-label={slide.label || `Slide ${index + 1}`}
                  tabIndex={index === active ? 0 : -1}
                >
                  <div className={index === active ? "min-h-full" : "pointer-events-none min-h-full"}>{renderSlide(slide)}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="relative h-full">
            {safeSlides.map((slide, index) => (
              <div
                key={slide.id}
                className={`transition-opacity duration-700 ease-out motion-reduce:transition-none ${
                  index === active
                    ? "relative h-full overflow-y-auto opacity-100"
                    : "pointer-events-none absolute inset-0 overflow-y-auto opacity-0"
                }`}
                aria-hidden={index === active ? undefined : true}
                role="region"
                aria-label={slide.label || `Slide ${index + 1}`}
                tabIndex={index === active ? 0 : -1}
              >
                {renderSlide(slide)}
              </div>
            ))}
          </div>
        )}
      </div>

      {safeSlides.length > 1 ? (
        <div className="container-page relative z-10 shrink-0 -mt-2 pb-6 sm:pb-8">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-navy/40 px-4 py-3 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPaused((value) => !value)}
                className="inline-flex items-center gap-2 rounded-md border border-white/15 px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] text-white/85 hover:bg-white/10"
                aria-pressed={paused}
                aria-label={paused ? "Play carousel" : "Pause carousel"}
              >
                {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
                {paused ? "Play" : "Pause"}
              </button>
              <span className="text-xs text-white/45">
                {transition === "slide" ? "Slide" : "Fade"} transition
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => go(active - 1)}
                className="grid size-9 place-items-center rounded-md border border-white/15 text-white/85 hover:bg-white/10"
                aria-label="Previous slide"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <div className="flex items-center gap-2 px-1">
                {safeSlides.map((slide, index) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => go(index)}
                    className={`h-2.5 rounded-full transition-all ${index === active ? "w-7 bg-gold" : "w-2.5 bg-white/30 hover:bg-white/55"}`}
                    aria-label={`Go to slide ${index + 1}`}
                    aria-current={index === active ? "true" : undefined}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => go(active + 1)}
                className="grid size-9 place-items-center rounded-md border border-white/15 text-white/85 hover:bg-white/10"
                aria-label="Next slide"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
