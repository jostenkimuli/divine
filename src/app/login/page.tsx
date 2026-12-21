import type { Metadata } from "next";
import { LockKeyhole } from "lucide-react";
import { LoginForm } from "@/components/forms/login-form";
import { PageHero } from "@/components/ui/page-hero";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";
import { getCmsContent, getCmsLabels } from "@/lib/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getCmsContent("auth.login");
  return {
    title: content.title || "Member Login",
    description: content.body || "Secure member and ministry administration access.",
    robots: { index: false, follow: false },
  };
}

function safeNext(value: string | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/admin";
  return value;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const [params, content, labels] = await Promise.all([
    searchParams,
    getCmsContent("auth.login"),
    getCmsLabels("login.form", cmsLabelFallbacks["login.form"]),
  ]);

  return (
    <>
      <PageHero
        eyebrow={content.eyebrow}
        title={content.title}
        description={content.body}
      />

      <section className="section-pad bg-white">
        <div className="container-page max-w-xl">
          <div className="rounded-xl border border-line bg-ivory p-7 shadow-card sm:p-10">
            <span className="grid size-12 place-items-center rounded-full bg-white text-burgundy shadow-sm">
              <LockKeyhole className="size-6" aria-hidden="true" />
            </span>
            {content.primaryLabel ? (
              <h2 className="mt-5 font-display text-2xl font-semibold text-navy">{content.primaryLabel}</h2>
            ) : null}
            {content.summary ? (
              <p className="mt-2 text-sm leading-7 text-muted">{content.summary}</p>
            ) : null}
            <LoginForm next={safeNext(params.next)} labels={labels} />
          </div>
        </div>
      </section>
    </>
  );
}
