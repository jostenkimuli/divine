import type { LucideIcon } from "lucide-react";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
};

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed border-navy/20 bg-white px-6 py-12 text-center">
      <span className="mb-5 grid size-12 place-items-center rounded-full bg-gold-pale text-burgundy">
        <Icon className="size-5" strokeWidth={1.8} aria-hidden="true" />
      </span>
      <h3 className="font-display text-2xl font-semibold text-navy">{title}</h3>
      <p className="mt-3 max-w-md text-sm leading-6 text-muted">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
