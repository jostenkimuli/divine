"use client";

import { Pause, Play, UserRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

export type AutoScrollCardItem = {
  id: string;
  name: string;
  detail?: string | null;
  body?: string | null;
  badge?: string | null;
  src?: string | null;
};

type AutoScrollCardsProps = {
  items: AutoScrollCardItem[];
  eyebrow: string;
  title: string;
  emptyName: string;
  emptyDetail?: string;
  emptyBody?: string;
  intervalMs?: number;
};

function normalizeItems({
  items,
  emptyName,
  emptyDetail,
  emptyBody,
}: Pick<AutoScrollCardsProps, "items" | "emptyName" | "emptyDetail" | "emptyBody">) {
  if (items.length > 1) return items;

  const primary = items[0]
    ? { ...items[0], id: `${items[0].id}-approved` }
    : null;
  const pending = [1, 2].map((slot) => ({
    id: `empty-card-${slot}`,
    name: emptyName,
    detail: emptyDetail ?? null,
    body: emptyBody ?? null,
    badge: `Pending approval ${slot}`,
    src: null,
  }));

  return [primary, ...pending].filter(
    (card): card is AutoScrollCardItem => card !== null,
  );
}

export function AutoScrollCards({
  items,
  eyebrow,
  title,
  emptyName,
  emptyDetail,
  emptyBody,
  intervalMs = 5000,
}: AutoScrollCardsProps) {
  const cards = useMemo(
    () => normalizeItems({ items, emptyName, emptyDetail, emptyBody }),
    [emptyBody, emptyDetail, emptyName, items],
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (paused || interactionPaused || reducedMotion || cards.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % cards.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [cards.length, intervalMs, interactionPaused, paused, reducedMotion]);

  return (
    <section
      className="mt-8 rounded-xl border border-line bg-ivory p-5"
      aria-label={title}
      data-testid="auto-scroll-cards"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-burgundy">{eyebrow}</p>
          <h3 className="mt-1 font-display text-xl font-semibold text-navy">{title}</h3>
        </div>
        {reducedMotion ? (
          <span className="shrink-0 text-[10px] font-semibold text-muted">Auto-play off</span>
        ) : (
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-pressed={paused}
            aria-label={`${paused ? "Play" : "Pause"} ${title} auto-scrolling carousel`}
            className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md border border-line bg-white px-2.5 text-[11px] font-semibold text-navy transition-colors hover:border-gold hover:text-burgundy"
          >
            {paused ? (
              <Play className="size-3.5" aria-hidden="true" />
            ) : (
              <Pause className="size-3.5" aria-hidden="true" />
            )}
            {paused ? "Play" : "Pause"}
          </button>
        )}
      </div>

      <div
        className="mt-4 overflow-hidden rounded-lg"
        role="group"
        aria-roledescription="carousel"
        aria-live="off"
        onMouseEnter={() => setInteractionPaused(true)}
        onMouseLeave={() => setInteractionPaused(false)}
        onFocusCapture={() => setInteractionPaused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setInteractionPaused(false);
          }
        }}
      >
        <div
          className="flex transition-transform duration-700 ease-out motion-reduce:transition-none"
          style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
        >
          {cards.map((card, index) => (
            <article
              key={card.id}
              className="flex w-full shrink-0 flex-col justify-between rounded-lg border border-line bg-white p-5 shadow-card"
              aria-hidden={index !== activeIndex}
              data-testid="auto-scroll-card"
              data-active-index={index}
            >
              <div className="flex items-start gap-4">
                <span className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-full border border-gold/40 bg-gold-pale text-burgundy">
                  {card.src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={card.src} alt={card.name} className="size-full object-cover" />
                  ) : (
                    <UserRound className="size-8" aria-hidden="true" />
                  )}
                </span>
                <div className="min-w-0">
                  {card.badge ? (
                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-burgundy">
                      {card.badge}
                    </p>
                  ) : null}
                  <h4 className="mt-1 font-display text-xl leading-snug font-semibold text-navy">
                    {card.name}
                  </h4>
                  {card.detail ? (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted">
                      <span className="size-1.5 rounded-full bg-gold" aria-hidden="true" />
                      {card.detail}
                    </p>
                  ) : null}
                </div>
              </div>
              {card.body ? (
                <p className="mt-4 text-sm leading-6 text-muted">{card.body}</p>
              ) : null}
            </article>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-center gap-1.5" aria-hidden="true">
        {cards.map((card, index) => (
          <span
            key={card.id}
            className={`h-1.5 rounded-full transition-all ${
              index === activeIndex ? "w-5 bg-burgundy" : "w-1.5 bg-gold/40"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
