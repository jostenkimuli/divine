"use client";

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Image as ImageIcon,
  MapPin,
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
  /** Kept for backward-compatible prop passing; gathering card is no longer rendered in the carousel. */
  gathering?: {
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

function ImagePlaceholder({ label }: { label: string }) {
  return (
    <div className="absolute inset-y-0 right-0 flex h-full w-full max-w-[78%] items-center justify-center bg-gradient-to-br from-navy-light/60 via-navy to-[#183a5c] sm:max-w-[60%] md:max-w-[52%]">
      <div className="hero-grid absolute inset-0 opacity-35" aria-hidden="true" />
      <div className="relative px-6 text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-full border border-gold/25 bg-white/5 text-gold-light sm:size-16">
          <ImageIcon className="size-5 sm:size-7" aria-hidden="true" />
        </div>
        <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.16em] text-gold-light sm:text-xs">
          {label || "Carousel image"}
        </p>
        <p className="mt-2 max-w-xs text-xs leading-5 text-white/60 sm:text-sm sm:leading-6">
          Add an image for this slide in CMS Content items (home.hero-slides).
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
  heroServices,
  labels,
  upcomingEvents,
}: HeroCarouselProps) {
  const safeSlides = slides.length ? slides : [];
  const [active, setActive] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reducedMotion || safeSlides.length <= 1) return;
    const ms = Math.max(3, intervalSeconds) * 1000;
    const id = window.setInterval(() => {
      setActive((current) => (current + 1) % safeSlides.length);
    }, ms);
    return () => window.clearInterval(id);
  }, [reducedMotion, safeSlides.length, intervalSeconds]);

  const go = (index: number) => {
    if (!safeSlides.length) return;
    const next = (index + safeSlides.length) % safeSlides.length;
    setActive(next);
  };

  const isSlide = transition === "slide" && !reducedMotion;

  const renderSlideContent = (slide: HeroCarouselSlide) => {
    const eyebrow = slide.label || (slide.kind === "hero" ? hero.eyebrow : "");
    const title = slide.title || (slide.kind === "hero" ? hero.title : "");
    const body = slide.body || (slide.kind === "hero" ? hero.body : "");
    const takeaways = slide.kind === "highlights" ? splitLines(slide.body) : [];
    const events = slide.kind === "events" ? upcomingEvents.slice(0, 3) : [];

    return (
      <div className="max-w-[38rem] py-2 sm:max-w-[34rem] sm:py-4 md:max-w-[38rem] lg:max-w-[42rem]">
        {eyebrow ? (
          <p className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-navy/35 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-gold-light backdrop-blur-sm sm:text-xs">
            <Sparkles className="size-3.5" aria-hidden="true" />
            {eyebrow}
          </p>
        ) : null}

        {title ? (
          <h1 className="mt-3 max-w-4xl font-display text-3xl font-semibold leading-[1.08] tracking-[-0.025em] text-balance text-white sm:mt-4 sm:text-4xl lg:text-5xl">
            {title}
          </h1>
        ) : null}

        {body && !(slide.kind === "highlights" && takeaways.length > 1) ? (
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80 sm:mt-4 sm:text-base sm:leading-7">
            {body}
          </p>
        ) : null}

        {slide.kind === "highlights" && takeaways.length ? (
          <ul className="mt-4 space-y-2">
            {takeaways.map((item, index) => (
              <li key={`${slide.id}-takeaway-${index}`} className="flex items-start gap-2.5 rounded-lg border border-white/10 bg-navy/25 px-3 py-2 backdrop-blur-[2px]">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-gold/20 text-[10px] font-bold text-gold-light">
                  {index + 1}
                </span>
                <span className="text-xs leading-5 text-white/85 sm:text-sm sm:leading-6">{item}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {slide.value ? (
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.12em] text-gold-light sm:text-sm">
            {slide.value}
          </p>
        ) : null}

        {slide.kind === "hero" ? (
          <>
            <div className="mt-5 flex flex-col gap-2 sm:mt-6 sm:flex-row sm:items-center">
              {hero.primaryLabel && hero.primaryHref ? (
                <ButtonLink href={hero.primaryHref} variant="gold" className="w-full sm:w-auto">
                  {hero.primaryLabel}
                </ButtonLink>
              ) : null}
              {hero.secondaryLabel && hero.secondaryHref ? (
                <ButtonLink href={hero.secondaryHref} variant="outlineLight" className="w-full sm:w-auto">
                  {hero.secondaryLabel}
                </ButtonLink>
              ) : null}
            </div>

            {hero.summary || hero.location ? (
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/70 sm:mt-5">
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

            {heroServices.length ? (
              <div className="mt-5 grid max-w-md grid-cols-3 gap-2">
                {heroServices.map((service) => (
                  <div key={service.id} className="rounded-lg border border-white/12 bg-navy/30 px-2 py-2.5 text-center backdrop-blur-[2px]">
                    <p className="text-[11px] font-bold text-white sm:text-sm">{service.title}</p>
                    <p className="mt-0.5 text-[9px] uppercase tracking-wider text-white/55">{service.label}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </>
        ) : null}

        {slide.kind === "events" ? (
          <div className="mt-4 space-y-2">
            {events.length ? (
              events.map((event) => (
                <Link
                  key={event.id}
                  href={event.href}
                  className="flex items-start gap-3 rounded-xl border border-white/10 bg-navy/25 p-3 backdrop-blur-[2px] transition-colors hover:bg-navy/35"
                >
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-gold/15 text-gold-light">
                    <CalendarDays className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">{event.title}</p>
                    <p className="mt-0.5 text-xs text-white/70">{event.date}</p>
                    {event.location ? <p className="mt-0.5 text-[11px] text-white/55">{event.location}</p> : null}
                  </div>
                </Link>
              ))
            ) : (
              <div className="rounded-xl border border-white/10 bg-navy/25 p-4 backdrop-blur-[2px]">
                <p className="text-sm font-semibold text-white">Events will be announced here</p>
                <p className="mt-1 text-xs leading-5 text-white/70">Add upcoming events in the CMS and they will appear on this slide automatically.</p>
              </div>
            )}
          </div>
        ) : null}

        {slide.href && slide.kind !== "hero" ? (
          <div className="mt-5">
            <ButtonLink href={slide.href} variant="gold">
              {slide.kind === "events"
                ? labels.viewDetails || "View events"
                : slide.kind === "highlights"
                  ? labels.watch || "Watch highlights"
                  : slide.kind === "worship"
                    ? labels.watch || "Experience worship"
                    : labels.viewDetails || "Learn more"}
            </ButtonLink>
          </div>
        ) : null}
      </div>
    );
  };

  const renderSlide = (slide: HeroCarouselSlide, index: number) => {
    const imageAlt = slide.value || slide.title || slide.label || "Carousel image";

    return (
      <div className="relative h-full min-h-0 overflow-hidden bg-navy">
        {/* Image: pinned to the right, scaled to full carousel height. Width follows the image aspect ratio. */}
        {slide.imageUrl ? (
          <SlideImage
            src={slide.imageUrl}
            alt={imageAlt}
            priority={index === 0}
            className="absolute inset-y-0 right-0 h-full w-auto max-w-[82%] object-cover object-[center_20%] sm:max-w-[62%] md:max-w-[55%] lg:max-w-[50%]"
          />
        ) : (
          <ImagePlaceholder label={slide.value || slide.label || "Slide image"} />
        )}

        {/* Smooth color fade from the content (left) side over the image for readable text. */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-navy from-[18%] via-navy/88 via-[42%] to-navy/15 sm:from-[28%] sm:via-[48%] sm:to-transparent md:from-[30%] md:via-[46%] lg:from-[34%] lg:via-[50%]"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/55 via-transparent to-navy/20 sm:from-navy/30" aria-hidden="true" />

        <div className="container-page relative flex h-full min-h-0 items-center py-4 sm:py-6 lg:py-8">
          {renderSlideContent(slide)}
        </div>
      </div>
    );
  };

  if (!safeSlides.length) return null;

  return (
    <section
      className="hero-viewport relative isolate flex flex-col overflow-hidden bg-navy text-white"
      aria-label="Homepage highlights"
      data-testid="hero-carousel"
    >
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
                  {renderSlide(slide, index)}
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
                {renderSlide(slide, index)}
              </FittingSlide>
            ))}
          </div>
        )}
      </div>

      {safeSlides.length > 1 ? (
        <div className="container-page relative z-10 shrink-0 -mt-1 pb-3 sm:pb-4">
          <div className="flex justify-center">
            <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-navy/45 px-3 py-2 backdrop-blur-sm sm:gap-2 sm:px-4 sm:py-2.5">
              <button
                type="button"
                onClick={() => go(active - 1)}
                className="grid size-8 place-items-center rounded-md border border-white/15 text-white/85 hover:bg-white/10 sm:size-9"
                aria-label="Previous slide"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <div className="flex items-center gap-1.5 px-1 sm:gap-2 sm:px-2">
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
