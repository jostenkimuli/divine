"use client";

import { Menu, Play, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BrandMark } from "@/components/ui/brand-mark";
import { primaryNavigation, siteConfig, type NavItem } from "@/lib/site-config";

const desktopItemClass =
  "relative inline-flex min-h-10 items-center gap-1 rounded-sm px-3 py-2 text-[13px] font-semibold transition-colors";
const desktopItemStateClass = (active: boolean) =>
  active ? "text-burgundy" : "text-navy/80 hover:text-burgundy";
const desktopSubmenuClass =
  "block rounded-md px-3 py-2.5 text-sm font-medium transition-colors";
const desktopSubmenuStateClass = (active: boolean) =>
  active ? "bg-gold-pale text-burgundy" : "text-navy/80 hover:bg-ivory hover:text-burgundy";
const mobileItemClass =
  "flex min-h-12 w-full items-center justify-between py-3 text-sm font-semibold";
const mobileItemStateClass = (active: boolean) =>
  active ? "text-burgundy" : "text-navy";
const mobileSubmenuClass =
  "block rounded-md px-3 py-2 text-sm font-medium transition-colors";
const mobileSubmenuStateClass = (active: boolean) =>
  active ? "bg-gold-pale text-burgundy" : "text-navy/80 hover:bg-ivory hover:text-burgundy";

type SmartLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  "aria-current"?: "page" | undefined;
  "data-font-role"?: "buttons" | "navigation";
  isExternal?: boolean;
  openInNewTab?: boolean;
};

function SmartLink({
  href,
  children,
  className,
  onClick,
  isExternal,
  openInNewTab,
  ...rest
}: SmartLinkProps) {
  if (isExternal || openInNewTab) {
    return (
      <a
        href={href}
        className={className}
        onClick={onClick}
        target={openInNewTab ? "_blank" : undefined}
        rel={openInNewTab ? "noopener noreferrer" : undefined}
        {...rest}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} onClick={onClick} {...rest}>
      {children}
    </Link>
  );
}

type SiteHeaderProps = {
  navigation?: NavItem[];
  banner?: { body: string; ctaLabel: string; ctaHref: string };
  actions?: {
    watchLabel: string;
    watchHref: string;
    giveLabel: string;
    giveHref: string;
    locationNote: string;
  };
  brand?: {
    logo: string;
    primaryName: string;
    mobileName: string;
    secondaryName: string;
  };
};

export function SiteHeader({
  navigation = primaryNavigation,
  banner = {
    body: `${siteConfig.description} All are welcome`,
    ctaLabel: "View schedule",
    ctaHref: "/services",
  },
  actions = {
    watchLabel: "Watch live",
    watchHref: "/worship#watch-live",
    giveLabel: "Give",
    giveHref: "/give",
    locationNote: `${siteConfig.location.city} · ${siteConfig.timezoneLabel}`,
  },
  brand,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState<string | null>(null);
  const topbarRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const updateHeaderHeight = () => {
      const topbarHeight = topbarRef.current?.getBoundingClientRect().height ?? 0;
      const navbarHeight = headerRef.current?.getBoundingClientRect().height ?? 0;
      if (topbarHeight + navbarHeight > 0) {
        root.style.setProperty("--site-header-height", `${Math.ceil(topbarHeight + navbarHeight)}px`);
      }
    };

    updateHeaderHeight();
    const observer = new ResizeObserver(updateHeaderHeight);
    if (topbarRef.current) observer.observe(topbarRef.current);
    if (headerRef.current) observer.observe(headerRef.current);
    window.addEventListener("resize", updateHeaderHeight);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateHeaderHeight);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMenuOpen(false);
    setOpenDropdown(null);
    setMobileOpen(null);
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const itemIsActive = (item: NavItem) =>
    isActive(item.href) || Boolean(item.children?.some((child) => isActive(child.href)));

  return (
    <>
      <div ref={topbarRef} className="bg-navy text-white">
        <div className="container-page flex min-h-9 items-center justify-center gap-2 py-2 text-center text-[11px] leading-4 font-medium tracking-wide sm:text-xs">
          <span className="hidden h-1.5 w-1.5 rounded-full bg-gold sm:block" aria-hidden="true" />
          <span>{banner.body}</span>
          {banner.ctaLabel ? (
            <SmartLink
              href={banner.ctaHref}
              className="hidden font-semibold text-gold-light underline decoration-gold-light/40 underline-offset-4 hover:text-white sm:inline"
            >
              {banner.ctaLabel}
            </SmartLink>
          ) : null}
        </div>
      </div>

      <header ref={headerRef} className="sticky top-0 z-50 border-b border-line/80 bg-white/95 backdrop-blur-xl">
        <div className="container-page flex h-[72px] items-center justify-between gap-4 lg:h-[82px]">
          <BrandMark {...brand} />

          <nav aria-label="Primary navigation" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {navigation.map((item) => {
                const active = itemIsActive(item);
                if (!item.children?.length) {
                  return (
                    <li key={`${item.href}-${item.label}`}>
                      <SmartLink
                        href={item.href}
                        isExternal={item.isExternal}
                        openInNewTab={item.openInNewTab}
                        aria-current={isActive(item.href) ? "page" : undefined}
                        className={`${desktopItemClass} ${desktopItemStateClass(active)}`}
                      >
                        {item.label}
                        {active ? (
                          <span className="absolute inset-x-3 bottom-0.5 h-px bg-burgundy" aria-hidden="true" />
                        ) : null}
                      </SmartLink>
                    </li>
                  );
                }

                return (
                  <li
                    key={`${item.href}-${item.label}`}
                    className="relative"
                    onMouseEnter={() => setOpenDropdown(item.href)}
                    onMouseLeave={() => setOpenDropdown(null)}
                    onFocus={() => setOpenDropdown(item.href)}
                    onBlur={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                        setOpenDropdown(null);
                      }
                    }}
                  >
                    <button
                      type="button"
                      aria-haspopup="true"
                      aria-expanded={openDropdown === item.href}
                      onClick={() => setOpenDropdown((current) => (current === item.href ? null : item.href))}
                      className={`${desktopItemClass} ${desktopItemStateClass(active)}`}
                    >
                      {item.label}
                      {active ? (
                        <span className="absolute inset-x-3 bottom-0.5 h-px bg-burgundy" aria-hidden="true" />
                      ) : null}
                    </button>
                    <div
                      className={`absolute left-0 top-full z-50 w-72 pt-2 ${
                        openDropdown === item.href ? "block" : "hidden"
                      }`}
                    >
                      <div className="rounded-xl border border-line bg-white p-2 shadow-xl">
                        {item.children.map((child) => (
                          <SmartLink
                            key={`${child.href}-${child.label}`}
                            href={child.href}
                            isExternal={child.isExternal}
                            openInNewTab={child.openInNewTab}
                            aria-current={pathname === child.href ? "page" : undefined}
                            className={`${desktopSubmenuClass} ${desktopSubmenuStateClass(isActive(child.href))}`}
                            onClick={() => setOpenDropdown(null)}
                          >
                            {child.label}
                          </SmartLink>
                        ))}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            {actions.watchLabel ? (
              <SmartLink
                href={actions.watchHref}
                isExternal={/^https?:/.test(actions.watchHref)}
                data-font-role="buttons"
                className="hidden min-h-10 items-center gap-2 rounded-md border border-navy/20 px-3.5 py-2 text-xs font-semibold text-navy transition-colors hover:border-gold hover:bg-gold-pale lg:inline-flex"
              >
                <Play className="size-3.5 fill-current" aria-hidden="true" />
                {actions.watchLabel}
              </SmartLink>
            ) : null}
            {actions.giveLabel ? (
              <SmartLink
                href={actions.giveHref}
                isExternal={/^https?:/.test(actions.giveHref)}
                data-font-role="buttons"
                className="hidden min-h-10 items-center rounded-md bg-burgundy px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-burgundy-dark sm:inline-flex"
              >
                {actions.giveLabel}
              </SmartLink>
            ) : null}
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMenuOpen((open) => !open)}
              className="grid size-10 place-items-center rounded-md border border-navy/15 text-navy transition-colors hover:bg-ivory lg:hidden"
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div
          className="fixed inset-0 z-40 bg-navy/45 backdrop-blur-sm lg:hidden"
          onClick={() => setMenuOpen(false)}
        >
          <div
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="absolute inset-x-0 top-[72px] max-h-[calc(100dvh-72px)] overflow-y-auto border-b border-line bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <nav className="container-page py-5" aria-label="Mobile primary navigation">
              <ul className="divide-y divide-line/80">
                {navigation.map((item) => {
                  const active = itemIsActive(item);
                  if (!item.children?.length) {
                    return (
                      <li key={`${item.href}-${item.label}`}>
                        <SmartLink
                          href={item.href}
                          isExternal={item.isExternal}
                          openInNewTab={item.openInNewTab}
                          onClick={() => setMenuOpen(false)}
                          aria-current={isActive(item.href) ? "page" : undefined}
                          className={`${mobileItemClass} ${mobileItemStateClass(active)}`}
                        >
                          {item.label}
                        </SmartLink>
                      </li>
                    );
                  }
                  const expanded = mobileOpen === item.href;
                  return (
                    <li key={`${item.href}-${item.label}`}>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() => setMobileOpen((current) => (current === item.href ? null : item.href))}
                        className={`${mobileItemClass} ${mobileItemStateClass(active)}`}
                      >
                        {item.label}
                      </button>
                      {expanded ? (
                        <ul className="mb-2 ml-3 space-y-1 border-l border-gold/30 pl-3">
                          {item.children.map((child) => (
                            <li key={`${child.href}-${child.label}`}>
                              <SmartLink
                                href={child.href}
                                isExternal={child.isExternal}
                                openInNewTab={child.openInNewTab}
                                onClick={() => setMenuOpen(false)}
                                aria-current={pathname === child.href ? "page" : undefined}
                                className={`${mobileSubmenuClass} ${mobileSubmenuStateClass(isActive(child.href))}`}
                              >
                                {child.label}
                              </SmartLink>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {actions.watchLabel ? (
                  <SmartLink
                    href={actions.watchHref}
                    isExternal={/^https?:/.test(actions.watchHref)}
                    data-font-role="buttons"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-navy/20 px-4 text-sm font-semibold text-navy"
                  >
                    <Play className="size-4" aria-hidden="true" />
                    {actions.watchLabel}
                  </SmartLink>
                ) : null}
                {actions.giveLabel ? (
                  <SmartLink
                    href={actions.giveHref}
                    isExternal={/^https?:/.test(actions.giveHref)}
                    data-font-role="buttons"
                    className="inline-flex min-h-11 items-center justify-center rounded-md bg-burgundy px-4 text-sm font-semibold text-white"
                  >
                    {actions.giveLabel}
                  </SmartLink>
                ) : null}
              </div>
              {actions.locationNote ? (
                <p className="mt-5 text-xs leading-5 text-muted">{actions.locationNote}</p>
              ) : null}
            </nav>
          </div>
        </div>
      ) : null}
    </>
  );
}
