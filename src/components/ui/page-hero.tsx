import type { ReactNode } from "react";

type PageHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
};

export function PageHero({ eyebrow, title, description, children }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div className="hero-grid absolute inset-0 opacity-45" aria-hidden="true" />
      <div className="absolute -right-24 -top-28 size-80 rounded-full border border-gold/15" aria-hidden="true" />
      <div className="absolute -right-10 -top-20 size-56 rounded-full border border-gold/10" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
        <div className="max-w-3xl">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-9 bg-gold" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-light">
              {eyebrow}
            </span>
          </div>
          <h1 className="font-display text-4xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-pretty text-white/72">
            {description}
          </p>
          {children ? <div className="mt-8">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}
