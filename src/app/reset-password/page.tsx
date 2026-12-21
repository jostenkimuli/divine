import type { Metadata } from "next";
import { KeyRound } from "lucide-react";
import { PasswordResetForm } from "@/components/forms/password-reset-form";
import { PageHero } from "@/components/ui/page-hero";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";
import { getCmsContent, getCmsLabels } from "@/lib/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getCmsContent("auth.reset-request");
  return {
    title: content.title || "Reset Password",
    description: content.body || "Request or complete a password reset.",
    robots: { index: false, follow: false },
  };
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const [params, request, confirm, labels] = await Promise.all([
    searchParams,
    getCmsContent("auth.reset-request"),
    getCmsContent("auth.reset-confirm"),
    getCmsLabels("reset.form", cmsLabelFallbacks["reset.form"]),
  ]);
  const token = typeof params.token === "string" ? params.token : "";
  const mode = token ? "confirm" : "request";
  const content = mode === "confirm" ? confirm : request;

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
              <KeyRound className="size-6" aria-hidden="true" />
            </span>
            {content.primaryLabel ? (
              <h2 className="mt-5 font-display text-2xl font-semibold text-navy">{content.primaryLabel}</h2>
            ) : null}
            {content.summary ? (
              <p className="mt-2 text-sm leading-7 text-muted">{content.summary}</p>
            ) : null}
            <PasswordResetForm mode={mode} token={token} labels={labels} />
          </div>
        </div>
      </section>
    </>
  );
}
