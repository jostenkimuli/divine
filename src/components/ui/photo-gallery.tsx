"use client";

import { Image as ImageIcon, Pause, Play } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

export type PhotoGalleryItem = {
  id: string;
  src: string | null;
  caption?: string | null;
};

type PhotoGalleryProps = {
  items: PhotoGalleryItem[];
  label: string;
  intervalMs?: number;
};

const TILE_COUNT = 9;

function buildTiles(items: PhotoGalleryItem[], label: string) {
  const source = items.length
    ? items
    : [0, 1, 2].map((index) => ({
        id: `placeholder-${index}`,
        src: null,
        caption: `${label} ${index + 1}`,
      }));

  return Array.from({ length: TILE_COUNT }, (_, tileIndex) => {
    const slides = source.map((item, slideIndex) => ({
      ...item,
      id: `${item.id}-tile-${tileIndex}-slide-${slideIndex}`,
      caption: item.caption?.trim() || label,
    }));

    if (slides.length === 1) {
      slides.push({ ...slides[0], id: `${slides[0].id}-repeat` });
    }

    return { id: `tile-${tileIndex}`, slides };
  });
}

export function PhotoGallery({ items, label, intervalMs = 4500 }: PhotoGalleryProps) {
  const tiles = useMemo(() => buildTiles(items, label), [items, label]);
  const [tick, setTick] = useState(0);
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
    if (paused || interactionPaused || reducedMotion) return;
    const timer = window.setInterval(() => setTick((value) => value + 1), intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs, interactionPaused, paused, reducedMotion]);

  return (
    <div
      className="mt-6"
      aria-label={label}
      onMouseEnter={() => setInteractionPaused(true)}
      onMouseLeave={() => setInteractionPaused(false)}
      onFocusCapture={() => setInteractionPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setInteractionPaused(false);
        }
      }}
    >
      <div className="mb-3 flex min-h-9 items-center justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
          Auto-scrolling gallery
        </p>
        {reducedMotion ? (
          <span className="text-[11px] font-semibold text-muted">Auto-play off for reduced motion</span>
        ) : (
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-pressed={paused}
            className="inline-flex min-h-9 items-center gap-2 rounded-md border border-line bg-white px-3 text-xs font-semibold text-navy transition-colors hover:border-gold hover:text-burgundy"
          >
            {paused ? (
              <Play className="size-3.5" aria-hidden="true" />
            ) : (
              <Pause className="size-3.5" aria-hidden="true" />
            )}
            {paused ? "Play" : "Pause"}
            <span className="sr-only"> auto-scrolling gallery</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3" data-testid="photo-gallery">
        {tiles.map((tile, tileIndex) => {
          const activeIndex = (tileIndex + tick) % tile.slides.length;
          const activeSlide = tile.slides[activeIndex];

          return (
            <div
              key={tile.id}
              role="group"
              aria-roledescription="carousel"
              aria-label={`${label}, tile ${tileIndex + 1} of ${TILE_COUNT}`}
              className="relative aspect-square overflow-hidden rounded-lg border border-line bg-navy shadow-card"
              data-testid="photo-gallery-tile"
              data-active-index={activeIndex}
            >
              <div
                className="flex h-full w-full transition-transform duration-700 ease-out motion-reduce:transition-none"
                style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
                aria-live="off"
              >
                {tile.slides.map((slide, slideIndex) => (
                  <div
                    key={slide.id}
                    className="relative h-full w-full shrink-0"
                    aria-hidden={slideIndex !== activeIndex}
                  >
                    {slide.src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={slide.src}
                        alt={slide.caption ?? label}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center bg-gradient-to-br from-navy via-navy-light to-burgundy/70 p-2 text-center">
                        <div>
                          <ImageIcon className="mx-auto size-5 text-gold-light" aria-hidden="true" />
                          <p className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-white/70">
                            Photo placeholder
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/95 via-navy/70 to-transparent px-2 pt-6 pb-2">
                <p className="truncate text-[10px] font-semibold text-white sm:text-xs">
                  {activeSlide.caption ?? label}
                </p>
              </div>

              <span
                className="pointer-events-none absolute right-1.5 top-1.5 rounded-full bg-navy/70 px-1.5 py-0.5 text-[9px] font-bold text-white"
                aria-hidden="true"
              >
                {String(activeIndex + 1).padStart(2, "0")}/{String(tile.slides.length).padStart(2, "0")}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
