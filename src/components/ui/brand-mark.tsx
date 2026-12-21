import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

type BrandMarkProps = {
  compact?: boolean;
  logo?: string;
  primaryName?: string;
  mobileName?: string;
  secondaryName?: string;
};

export function BrandMark({
  compact = false,
  logo = "/favicon-96x96.png",
  primaryName = "Annointed Divine Word",
  mobileName = siteConfig.shortName,
  secondaryName = "Ministries International",
}: BrandMarkProps) {
  return (
    <Link
      href="/"
      className="group flex shrink-0 items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
    >
      <Image
        src={logo}
        width={40}
        height={40}
        alt=""
        className="size-10 shrink-0 object-contain transition-transform duration-300 group-hover:-rotate-3"
        priority
      />
      <span className="flex min-w-0 flex-col leading-tight">
        <span
          className={`font-display font-semibold tracking-[-0.02em] text-navy ${
            compact ? "text-[15px]" : "text-[17px] sm:text-lg"
          }`}
        >
          <span className="hidden sm:inline">{primaryName}</span>
          <span className="sm:hidden">{mobileName}</span>
        </span>
        <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.19em] text-muted sm:text-[10px]">
          {secondaryName}
        </span>
      </span>
    </Link>
  );
}
