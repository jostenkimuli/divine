import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { TypographyForm } from "@/components/admin/typography-form";
import { getDatabase } from "@/db";
import { siteSettings } from "@/db/schema";
import { requirePageContext } from "@/lib/admin/page-auth";
import { hasPermission } from "@/lib/auth/permissions";
import { normalizeTypographySettings, TYPOGRAPHY_SETTING_KEY } from "@/lib/typography";

export const metadata: Metadata = {
  title: "Fonts & typography",
  robots: { index: false, follow: false },
};

export default async function AdminTypographyPage() {
  const context = await requirePageContext("/admin/typography");
  if (!hasPermission(context.permissions, "settings:read")) {
    notFound();
  }

  const canWrite = hasPermission(context.permissions, "settings:write");
  const database = await getDatabase();
  const [row] = await database
    .select({ settingValue: siteSettings.settingValue })
    .from(siteSettings)
    .where(eq(siteSettings.settingKey, TYPOGRAPHY_SETTING_KEY))
    .limit(1);

  const initialSettings = row
    ? normalizeTypographySettings(row.settingValue)
    : normalizeTypographySettings({});

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-line bg-white p-6 shadow-card sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Website appearance</p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-navy">Fonts &amp; typography</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
              Choose the font families used across your public website for body text, headings, navigation
              menus and buttons. All fonts are self-hosted with the website for fast loading and do not send
              visitor data to third-party font servers.
            </p>
          </div>
          <Link
            href="/admin/site-settings"
            className="rounded-lg border border-line px-4 py-2 text-xs font-bold text-navy transition hover:bg-ivory"
          >
            ← Site settings
          </Link>
        </div>

        <div className="mt-5 rounded-lg border border-gold/30 bg-gold-pale px-4 py-3 text-xs leading-6 text-navy">
          Changes apply to every public page as soon as you save. Code samples, JSON fields and QR values keep
          their monospace font for readability. Existing CMS text and colours are never changed.
        </div>
      </section>

      <TypographyForm initialSettings={initialSettings} canWrite={canWrite} />
    </div>
  );
}
