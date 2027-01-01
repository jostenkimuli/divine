import type { Metadata } from "next";
import Link from "next/link";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { adminNavigation } from "@/lib/admin/navigation";
import { requirePageContext } from "@/lib/admin/page-auth";
import { resources } from "@/lib/admin/resources";
import { hasPermission } from "@/lib/auth/permissions";

export const metadata: Metadata = {
  title: "Administration",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const context = await requirePageContext("/admin");

  return (
    <div className="min-h-screen bg-ivory">
      <div className="bg-navy text-white">
        <div className="container-page flex flex-wrap items-center justify-between gap-4 py-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-light">
              Ministry administration
            </p>
            <p className="mt-1 text-sm text-white/75">
              Signed in as {context.user.displayName} ({context.user.email})
            </p>
          </div>
          <SignOutButton />
        </div>
      </div>

      <div className="container-page grid gap-8 py-10 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside aria-label="Administration navigation">
          <nav className="space-y-6 rounded-xl border border-line bg-white p-5 shadow-card">
            <div className="space-y-1">
              <Link
                href="/admin"
                className="block rounded-lg bg-navy px-3 py-2 text-sm font-bold text-white"
              >
                Dashboard
              </Link>
              <Link
                href="/admin/manual"
                className="block rounded-md px-3 py-2 text-sm font-semibold text-navy transition hover:bg-gold-pale hover:text-burgundy"
              >
                Content editing manual
              </Link>
            </div>

            {adminNavigation.map((group) => {
              const links = group.resources.filter((key) => {
                const resource = resources[key];
                return resource && hasPermission(context.permissions, resource.read);
              });
              const showTypography =
                group.label === "Website" && hasPermission(context.permissions, "settings:read");
              if (!links.length && !showTypography) return null;

              return (
                <div key={group.label}>
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
                    {group.label}
                  </p>
                  <ul className="space-y-1">
                    {links.map((key) => (
                      <li key={key}>
                        <Link
                          href={`/admin/${key}`}
                          className="block rounded-md px-3 py-2 text-sm text-navy transition hover:bg-gold-pale hover:text-burgundy"
                        >
                          {resources[key].label}
                        </Link>
                        {key === "site-settings" && showTypography ? (
                          <Link
                            href="/admin/typography"
                            className="mt-1 block rounded-md border border-gold/25 bg-gold-pale/50 px-3 py-2 text-sm font-semibold text-burgundy transition hover:bg-gold-pale"
                          >
                            Fonts &amp; typography
                          </Link>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
