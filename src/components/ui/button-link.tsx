import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const variants = {
  primary:
    "bg-burgundy text-white shadow-[0_10px_30px_rgba(100,27,22,0.18)] hover:bg-burgundy-dark",
  navy: "bg-navy text-white shadow-[0_10px_30px_rgba(9,45,80,0.18)] hover:bg-navy-light",
  gold: "bg-gold text-navy shadow-[0_10px_30px_rgba(198,155,55,0.18)] hover:bg-gold-light",
  outline:
    "border border-navy/25 bg-white/70 text-navy hover:border-gold hover:bg-gold-pale",
  outlineLight:
    "border border-white/35 bg-white/5 text-white hover:border-gold hover:bg-white/10",
  ghost: "text-navy hover:text-burgundy",
} as const;

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: keyof typeof variants;
  children: ReactNode;
};

export function ButtonLink({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </Link>
  );
}
