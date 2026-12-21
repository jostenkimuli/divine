import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { adminNavigation } from "@/lib/admin/navigation";
import { requirePageContext } from "@/lib/admin/page-auth";
import { resources } from "@/lib/admin/resources";
import { hasPermission } from "@/lib/auth/permissions";

export default async function AdminDashboardPage() {
  const context = await requirePageContext("/admin");

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-line bg-white p-7 shadow-card sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
          Control centre
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-navy sm:text-4xl">
          Welcome, {context.user.displayName}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
          Manage published ministry information, review submissions, maintain the media library and
          oversee sensitive records according to your assigned role.
        </p>
        <p className="mt-5 rounded-lg border border-gold/30 bg-gold-pale px-4 py-3 text-xs leading-6 text-navy">
          Roles are enforced on every server action and API request. Sensitive values stay encrypted
          at rest and are only revealed to accounts with the appropriate permission.
        </p>
      </section>

      {adminNavigation.map((group) => {
        const links = group.resources.filter((key) => {
          const resource = resources[key];
          return resource && hasPermission(context.permissions, resource.read);
        });
        if (!links.length) return null;

        return (
          <section key={group.label}>
            <h2 className="font-display text-xl font-semibold text-navy">{group.label}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {links.map((key) => {
                const resource = resources[key];
                return (
                  <Link
                    key={key}
                    href={`/admin/${key}`}
                    className="group flex items-center justify-between gap-4 rounded-xl border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-gold/50"
                  >
                    <span>
                      <span className="block text-sm font-bold text-navy">{resource.label}</span>
                      <span className="mt-1 block text-xs text-muted">
                        {hasPermission(context.permissions, resource.write)
                          ? "View and manage records"
                          : "View records"}
                      </span>
                    </span>
                    <ArrowRight
                      className="size-4 shrink-0 text-burgundy transition group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
