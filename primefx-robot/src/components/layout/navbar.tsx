"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Menu } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { mainNav, site } from "@/lib/site";
import { cn } from "@/lib/utils";

const secondaryNav = [
  { label: "Strategy", href: "/strategy" },
  { label: "Prop firms", href: "/prop-firms" },
  { label: "Reviews", href: "/reviews" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * The pathname is read inside its own Suspense boundary: on dynamic routes it is
 * request-time data, and the fallback (no active-link state) keeps the static shell.
 */
export function Navbar() {
  return (
    <Suspense fallback={<NavbarView pathname="" />}>
      <NavbarWithPath />
    </Suspense>
  );
}

function NavbarWithPath() {
  return <NavbarView pathname={usePathname() ?? "/"} />;
}

function NavbarView({ pathname }: { pathname: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setScrolled(window.scrollY > 8));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-300",
        scrolled
          ? "border-b border-line bg-bg/75 backdrop-blur-xl backdrop-saturate-150"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-[6px] focus:bg-brand-600 focus:px-3 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-16 w-full max-w-[1240px] items-center gap-6 px-5 sm:px-8">
        <Logo />

        <nav aria-label="Primary" className="ml-auto hidden xl:block">
          <ul className="flex items-center gap-0.5">
            {mainNav.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative rounded-[6px] px-3 py-2 text-[13.5px] font-medium tracking-[-0.005em] transition-colors",
                      active ? "text-fg" : "text-fg-subtle hover:bg-white/[0.04] hover:text-fg",
                    )}
                  >
                    {item.label}
                    {/* Always rendered (opacity toggles) so the markup is identical on every route. */}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-3 -bottom-[13px] h-px bg-gradient-to-r from-transparent via-brand-300 to-transparent transition-opacity",
                        active ? "opacity-100" : "opacity-0",
                      )}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-4">
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link href="/login">Client Login</Link>
          </Button>
          <Button asChild size="sm" className="hidden min-[400px]:inline-flex">
            <Link href="/pricing">
              Get Started
              <ArrowRight className="size-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
            </Link>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="xl:hidden" aria-label="Open navigation menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="max-w-full sm:max-w-md">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <SheetDescription className="sr-only">Site navigation and account links</SheetDescription>
              <div className="flex h-16 items-center border-b border-line px-5">
                <Logo />
              </div>
              <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-5 py-6">
                <ul className="space-y-1">
                  {mainNav.map((item, i) => {
                    const active = isActive(pathname, item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-baseline gap-4 rounded-[8px] px-3 py-3 font-display text-2xl font-semibold tracking-[-0.03em] transition-colors",
                            active ? "bg-white/[0.04] text-fg" : "text-fg-muted hover:bg-white/[0.03] hover:text-fg",
                          )}
                        >
                          <span className="font-mono text-[11px] font-normal tracking-[0.1em] text-fg-faint">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-8 border-t border-line pt-6">
                  <p className="eyebrow mb-3 text-fg-faint">More</p>
                  <ul className="grid grid-cols-2 gap-1">
                    {secondaryNav.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className="block rounded-[6px] px-3 py-2 text-[15px] text-fg-subtle transition-colors hover:bg-white/[0.03] hover:text-fg"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </nav>
              <div className="grid gap-2 border-t border-line p-5">
                <Button asChild size="lg">
                  <Link href="/pricing" onClick={() => setOpen(false)}>
                    Get Started <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild variant="secondary" size="lg">
                  <Link href="/login" onClick={() => setOpen(false)}>
                    Client Login
                  </Link>
                </Button>
                <a
                  href={site.contact.telegramSupport}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center justify-center gap-1.5 text-[13px] text-fg-subtle hover:text-fg"
                >
                  Chat with support on Telegram <ArrowUpRight className="size-3.5" />
                </a>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
