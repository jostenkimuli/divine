import { Compass } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";

export default function NotFound() {
  return (
    <section className="section-pad bg-ivory">
      <div className="container-page max-w-2xl text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-white text-burgundy shadow-card">
          <Compass className="size-7" strokeWidth={1.6} aria-hidden="true" />
        </span>
        <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-burgundy">Page not found</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-navy sm:text-5xl">This page could not be found</h1>
        <p className="mt-5 text-base leading-7 text-muted">
          The page may have moved or the link may be incorrect. Return to the home page to continue exploring the ministry website.
        </p>
        <div className="mt-8 flex justify-center">
          <ButtonLink href="/" variant="navy">Return home</ButtonLink>
        </div>
      </div>
    </section>
  );
}
