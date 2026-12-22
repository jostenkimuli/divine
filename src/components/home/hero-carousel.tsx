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
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button-link";

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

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

const slideGridClass =
  "container-page relative grid h-full min-h-0 gap-3 py-3 sm:gap-5 sm:py-4 md:grid-cols-12 md:items-center md:gap-6 md:py-5 lg:gap-8 lg:py-6";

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
      <div className="relative flex w-full flex-col items-center p-2 text-center sm:p-4">
        <div className="mb-2 grid size-9 place-items-center rounded-full border border-gold/30 bg-navy-light/60 text-gold-light sm:mb-3 sm:size-14">
          <ImageIcon className="size-4 sm:size-6" aria-hidden="true" />
        </div>
        <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-gold-light sm:text-[11px] sm:tracking-[0.18em]">
          {name || "Pastor's photo"}
        </p>
        <p className="mt-1 text-[8px] leading-3 text-white/55 sm:mt-2 sm:text-xs sm:leading-5">
          Add a pastor image from the CMS.
        </p>
      </div>
    </div>
  );
}

type FittingSlideProps = {
  children: ReactNode;
  label: string;
  active: boolean;
  className?: string;
};

function FittingSlide({ children, label, active, className = "" }: FittingSlideProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [fitState, setFitState] = useState({ scale: 1, height: 0 });
  const fitStateRef = useRef({ scale: 1, height: 0 });

  useBrowserLayoutEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    let frame = 0;
    const measure = () => {
      const availableHeight = outer.clientHeight;
      const availableWidth = outer.clientWidth;
      if (!availableHeight || !availableWidth) return;

      let scale = fitStateRef.current.scale;
      let naturalHeight = 0;
      for (let pass = 0; pass < 4; pass += 1) {
        inner.style.height = "auto";
        inner.style.width = `${100 / scale}%`;
        naturalHeight = inner.scrollHeight;
        const candidate = Math.min(1, availableHeight / Math.max(1, naturalHeight));
        if (Math.abs(candidate - scale) < 0.005) {
          scale = candidate;
          break;
        }
        scale = candidate;
      }

      const height = Math.max(naturalHeight, availableHeight);
      inner.style.width = `${100 / scale}%`;
      inner.style.height = `${height}px`;
      inner.style.transform = scale === 1 ? "" : `scale(${scale})`;

      if (
        Math.abs(fitStateRef.current.scale - scale) > 0.005 ||
        Math.abs(fitStateRef.current.height - height) > 1
      ) {
        const next = { scale, height };
        fitStateRef.current = next;
        setFitState(next);
      }
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };

    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    observer?.observe(outer);
    observer?.observe(inner);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, []);

  const scale = fitState.scale;

  return (
    <div
      ref={outerRef}
      className={`overflow-hidden ${className}`}
      aria-hidden={active ? undefined : true}
      role="region"
      aria-label={label}
      tabIndex={active ? 0 : -1}
    >
      <div
        ref={innerRef}
        className="min-h-full"
        style={{
          width: `${100 / scale}%`,
          height: fitState.height ? `${fitState.height}px` : undefined,
          transform: scale !== 1 ? `scale(${scale})` : undefined,
          transformOrigin: "top left",
        }}
      >
        {children}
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
      <div className={slideGridClass}>
        <div className="md:col-span-7">
          <div className="mb-3 flex flex-wrap items-center gap-3 text-[11px] font-bold uppercase tracking-[0.16em] text-gold-light sm:mb-4 sm:text-xs">
            {eyebrow ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-white/5 px-3 py-1">
                <Sparkles className="size-3.5" aria-hidden="true" />
                {eyebrow}
              </span>
            ) : null}
            {labels.allAreWelcome ? <span className="text-white/55">{labels.allAreWelcome}</span> : null}
          </div>
          {title ? (
            <h1 className="max-w-4xl font-display text-2xl font-semibold leading-[1.1] tracking-[-0.025em] text-balance sm:text-4xl lg:text-5xl">
              {title}
            </h1>
          ) : null}
          {body ? (
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/72 sm:mt-4 sm:text-base sm:leading-7">
              {body}
            </p>
          ) : null}

          <div className="mt-4 flex flex-col gap-2 sm:mt-5 sm:flex-row sm:items-center">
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
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/60 sm:mt-4">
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

        <div className="md:col-span-5">
          <div className="flex items-start gap-3 md:mx-auto md:max-w-none md:flex-col md:space-y-3 lg:ml-auto">
            <div className="mx-auto w-24 shrink-0 overflow-hidden rounded-xl border border-white/12 bg-white/5 p-1.5 shadow-soft md:w-full md:max-w-[13rem] md:p-2">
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

            <div className="min-w-0 flex-1 rounded-2xl border border-white/12 bg-white/6 p-3 shadow-soft backdrop-blur-sm sm:p-4">
              <div className="flex items-center justify-between gap-3 border-b border-white/12 pb-2 sm:pb-3">
                <div>
                  {gathering.eyebrow ? (
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gold-light sm:text-xs">{gathering.eyebrow}</p>
                  ) : null}
                  {gathering.title ? (
                    <p className="mt-1 font-display text-lg font-semibold text-white sm:mt-1.5 sm:text-xl">{gathering.title}</p>
                  ) : null}
                </div>
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gold/15 text-gold sm:size-10">
                  <Clock3 className="size-4 sm:size-5" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-2.5 space-y-2 sm:mt-3">
                {gathering.summary ? (
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-white/8 text-gold-light">
                      <Clock3 className="size-3.5" aria-hidden="true" />
                    </span>
                    <div>
                      {labels.serviceTime ? <p className="text-xs font-semibold text-white sm:text-sm">{labels.serviceTime}</p> : null}
                      <p className="text-xs text-white/65 sm:text-sm">{gathering.summary}</p>
                    </div>
                  </div>
                ) : null}
                {gathering.body ? (
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-white/8 text-gold-light">
                      <MapPin className="size-3.5" aria-hidden="true" />
                    </span>
                    <div>
                      {labels.ourLocation ? <p className="text-xs font-semibold text-white sm:text-sm">{labels.ourLocation}</p> : null}
                      <p className="text-xs leading-5 text-white/65 sm:text-sm sm:leading-6">{gathering.body}</p>
                    </div>
                  </div>
                ) : null}
                {heroServices.length ? (
                  <div className="grid grid-cols-3 gap-1.5">
                    {heroServices.map((service) => (
                      <div key={service.id} className="rounded-lg border border-white/12 bg-white/5 px-1.5 py-2 text-center">
                        <p className="text-[11px] font-bold text-white sm:text-xs">{service.title}</p>
                        <p className="mt-0.5 text-[9px] uppercase tracking-wider text-white/50">{service.label}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
              {gathering.primaryLabel && gathering.primaryHref ? (
                <Link
                  href={gathering.primaryHref}
                  className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-gold-light hover:text-white sm:mt-4 sm:text-sm"
                >
                  {gathering.primaryLabel}
                  <ArrowRight className="size-3.5 sm:size-4" aria-hidden="true" />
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
      <div className={slideGridClass}>
        <div className="md:col-span-5">
          {slide.label ? (
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-white/5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-gold-light sm:text-xs">
              <Sparkles className="size-3.5" aria-hidden="true" />
              {slide.label}
            </p>
          ) : null}
          {slide.title ? (
            <h2 className="mt-3 max-w-3xl font-display text-2xl font-semibold leading-[1.1] tracking-[-0.025em] text-balance text-white sm:mt-4 sm:text-3xl lg:text-4xl">
              {slide.title}
            </h2>
          ) : null}
          {slide.value ? <p className="mt-2 max-w-xl text-sm leading-6 text-white/72 sm:mt-3 sm:text-base">{slide.value}</p> : null}
          {takeaways.length ? (
            <ul className="mt-3 space-y-2 sm:mt-4">
              {takeaways.map((item, index) => (
                <li key={`${slide.id}-takeaway-${index}`} className="flex items-start gap-2.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-gold/15 text-[10px] font-bold text-gold-light">
                    {index + 1}
                  </span>
                  <span className="text-xs leading-5 text-white/80 sm:text-sm sm:leading-6">{item}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {slide.href ? (
            <div className="mt-4">
              <ButtonLink href={slide.href} variant="gold">
                {labels.watch || "Watch highlights"}
              </ButtonLink>
            </div>
          ) : null}
        </div>
        <div className="md:col-span-7">
          <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-white/5 shadow-soft">
            {slide.imageUrl ? (
              <SlideImage src={slide.imageUrl} alt={slide.title || "Service highlight"} className="aspect-[21/9] w-full object-cover md:aspect-[16/10] lg:aspect-[16/9]" />
            ) : (
              <div className="relative aspect-[21/9] bg-gradient-to-br from-navy-light via-navy to-[#183a5c] md:aspect-[16/10] lg:aspect-[16/9]">
                <div className="hero-grid absolute inset-0 opacity-40" aria-hidden="true" />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-2 text-center sm:p-6">
                  <div className="grid size-8 place-items-center rounded-full border border-gold/25 bg-white/5 text-gold-light sm:size-12">
                    <ImageIcon className="size-4 sm:size-6" aria-hidden="true" />
                  </div>
                  <p className="mt-1.5 font-display text-sm font-semibold text-white sm:mt-3 sm:text-2xl">Service highlight photo</p>
                  <p className="mt-1 max-w-sm text-[10px] leading-4 text-white/60 sm:mt-1.5 sm:text-sm sm:leading-6">Add a highlight image from the CMS to feature recent service moments.</p>
                </div>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/85 via-navy/25 to-transparent p-2.5 pt-8 sm:p-5 sm:pt-16">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold-light sm:text-xs">{slide.label || "Recent highlights"}</p>
              {slide.title ? <p className="mt-1 font-display text-lg font-semibold text-white sm:mt-2 sm:text-2xl">{slide.title}</p> : null}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderEventsSlide = (slide: HeroCarouselSlide) => {
    const items = upcomingEvents.slice(0, 3);
    return (
      <div className={slideGridClass}>
        <div className="md:col-span-6">
          <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-white/5 shadow-soft">
            {slide.imageUrl ? (
              <SlideImage src={slide.imageUrl} alt={slide.title || "Upcoming event"} className="aspect-[21/9] w-full object-cover md:aspect-[5/4]" />
            ) : (
              <div className="relative aspect-[21/9] bg-gradient-to-br from-burgundy-dark via-navy to-navy-light md:aspect-[5/4]">
                <div className="hero-grid absolute inset-0 opacity-40" aria-hidden="true" />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center sm:p-6">
                  <CalendarDays className="size-8 text-gold-light sm:size-10" aria-hidden="true" />
                  <p className="mt-2 font-display text-xl font-semibold text-white sm:mt-4 sm:text-3xl">Event poster</p>
                  <p className="mt-1.5 max-w-sm text-xs leading-5 text-white/65 sm:mt-2 sm:text-sm sm:leading-6">Add a poster or welcoming image from the CMS.</p>
                </div>
              </div>
            )}
            <div className="absolute left-3 top-3 rounded-full border border-gold/30 bg-navy/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-gold-light backdrop-blur-sm sm:left-4 sm:top-4 sm:px-3 sm:py-1.5 sm:text-[11px]">
              {slide.label || "Upcoming events"}
            </div>
          </div>
        </div>
        <div className="md:col-span-6">
          {slide.label ? (
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-white/5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-gold-light sm:text-xs">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              {slide.label}
            </p>
          ) : null}
          {slide.title ? (
            <h2 className="mt-3 font-display text-2xl font-semibold leading-[1.1] tracking-[-0.025em] text-balance text-white sm:mt-4 sm:text-3xl lg:text-4xl">
              {slide.title}
            </h2>
          ) : null}
          {slide.body ? <p className="mt-2 max-w-xl text-sm leading-6 text-white/72 sm:mt-3 sm:text-base">{slide.body}</p> : null}
          {slide.value ? <p className="mt-2 text-xs font-semibold text-gold-light sm:text-sm">{slide.value}</p> : null}

          <div className="mt-2.5 space-y-1.5 sm:mt-4 sm:space-y-2">
            {items.length ? (
              items.map((event) => (
                <Link
                  key={event.id}
                  href={event.href}
                  className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/5 p-2.5 transition-colors hover:bg-white/8 sm:gap-4 sm:p-3.5"
                >
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-gold/15 text-gold-light sm:size-9">
                    <CalendarDays className="size-3.5 sm:size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white sm:text-base">{event.title}</p>
                    <p className="mt-0.5 text-[11px] text-white/65 sm:text-sm">{event.date}</p>
                    {event.location ? <p className="mt-0.5 text-[10px] text-white/50 sm:text-xs">{event.location}</p> : null}
                  </div>
                </Link>
              ))
            ) : (
              <div className="rounded-xl border border-white/10 bg-white/5 p-2.5 sm:p-4">
                <p className="text-xs font-semibold text-white sm:text-base">Events will be announced here</p>
                <p className="mt-1 text-[11px] leading-4 text-white/65 sm:mt-2 sm:text-sm sm:leading-6">
                  Add upcoming events in the CMS and they will appear on this slide automatically.
                </p>
              </div>
            )}
          </div>

          {slide.href ? (
            <div className="mt-2.5 sm:mt-4">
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
        <div className="container-page relative flex h-full min-h-0 items-end py-4 sm:py-5 lg:py-6">
          <div className="max-w-3xl">
            {slide.label ? (
              <p className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-black/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-gold-light backdrop-blur-sm sm:text-xs">
                <Sparkles className="size-3.5" aria-hidden="true" />
                {slide.label}
              </p>
            ) : null}
            {slide.title ? (
              <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.06] tracking-[-0.025em] text-balance text-white sm:mt-4 sm:text-5xl lg:text-6xl">
                {slide.title}
              </h2>
            ) : null}
            {slide.body ? <p className="mt-3 max-w-2xl text-base leading-7 text-white/82 sm:mt-4 sm:text-lg sm:leading-8">{slide.body}</p> : null}
            {slide.value ? <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-gold-light sm:text-sm">{slide.value}</p> : null}
            {slide.href ? (
              <div className="mt-4 sm:mt-5">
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
      <div className={slideGridClass}>
        <div className={slide.imageUrl ? "md:col-span-6" : "md:col-span-8"}>
          {slide.label ? <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold-light sm:text-xs">{slide.label}</p> : null}
          {slide.title ? <h2 className="mt-2 font-display text-2xl font-semibold leading-tight text-white sm:mt-3 sm:text-4xl">{slide.title}</h2> : null}
          {lines.length > 1 ? (
            <ul className="mt-3 space-y-1.5 text-sm leading-6 text-white/75 sm:mt-4 sm:text-base sm:leading-7">
              {lines.map((line, i) => <li key={i}>{line}</li>)}
            </ul>
          ) : slide.body ? (
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/75 sm:mt-4 sm:text-base sm:leading-7">{slide.body}</p>
          ) : null}
          {slide.value ? <p className="mt-3 text-xs font-semibold text-gold-light sm:text-sm">{slide.value}</p> : null}
          {slide.href ? <div className="mt-4"><ButtonLink href={slide.href} variant="gold">{labels.viewDetails || "Learn more"}</ButtonLink></div> : null}
        </div>
        {slide.imageUrl ? (
          <div className="md:col-span-6">
            <SlideImage src={slide.imageUrl} alt={slide.title || "Slide image"} className="aspect-[16/9] w-full rounded-2xl border border-white/10 object-cover md:aspect-[4/3]" />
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
                <FittingSlide
                  key={slide.id}
                  label={slide.label || `Slide ${index + 1}`}
                  active={index === active}
                  className={`h-full min-w-0 shrink-0 basis-full ${index === active ? "" : "pointer-events-none"}`}
                >
                  {renderSlide(slide)}
                </FittingSlide>
              ))}
            </div>
          </div>
        ) : (
          <div className="relative h-full">
            {safeSlides.map((slide, index) => (
              <FittingSlide
                key={slide.id}
                label={slide.label || `Slide ${index + 1}`}
                active={index === active}
                className={`transition-opacity duration-700 ease-out motion-reduce:transition-none ${
                  index === active ? "relative h-full opacity-100" : "pointer-events-none absolute inset-0 opacity-0"
                }`}
              >
                {renderSlide(slide)}
              </FittingSlide>
            ))}
          </div>
        )}
      </div>

      {safeSlides.length > 1 ? (
        <div className="container-page relative z-10 shrink-0 -mt-1 pb-3 sm:pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-navy/40 px-3 py-2 backdrop-blur-sm sm:gap-4 sm:px-4 sm:py-2.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPaused((value) => !value)}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-white/85 hover:bg-white/10 sm:gap-2 sm:px-3 sm:py-2 sm:text-xs sm:tracking-[0.12em]"
                aria-pressed={paused}
                aria-label={paused ? "Play carousel" : "Pause carousel"}
              >
                {paused ? <Play className="size-3 sm:size-3.5" aria-hidden="true" /> : <Pause className="size-3 sm:size-3.5" aria-hidden="true" />}
                {paused ? "Play" : "Pause"}
              </button>
              <span className="text-[10px] text-white/45 sm:text-xs">
                {transition === "slide" ? "Slide" : "Fade"} transition
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => go(active - 1)}
                className="grid size-8 place-items-center rounded-md border border-white/15 text-white/85 hover:bg-white/10 sm:size-9"
                aria-label="Previous slide"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <div className="flex items-center gap-1.5 px-0.5 sm:gap-2 sm:px-1">
                {safeSlides.map((slide, index) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => go(index)}
                    className={`h-2 rounded-full transition-all sm:h-2.5 ${index === active ? "w-5 bg-gold sm:w-7" : "w-2 bg-white/30 hover:bg-white/55 sm:w-2.5"}`}
                    aria-label={`Go to slide ${index + 1}`}
                    aria-current={index === active ? "true" : undefined}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => go(active + 1)}
                className="grid size-8 place-items-center rounded-md border border-white/15 text-white/85 hover:bg-white/10 sm:size-9"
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
