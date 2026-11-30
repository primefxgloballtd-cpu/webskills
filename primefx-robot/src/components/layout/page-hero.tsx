import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs, type Crumb } from "@/components/layout/breadcrumbs";
import { Container, Eyebrow } from "@/components/layout/primitives";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PageHero({
  crumbs,
  eyebrow,
  title,
  lede,
  aside,
  className,
  children,
}: {
  crumbs: Crumb[];
  eyebrow: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  aside?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className={cn("relative isolate overflow-hidden border-b border-line pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-36", className)}>
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid opacity-50 mask-radial" />
      <div
        aria-hidden
        className="absolute left-[30%] top-[-16rem] -z-10 h-[34rem] w-[56rem] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgb(125_38_182/0.25),transparent_65%)]"
      />
      <Container>
        <Breadcrumbs items={crumbs} />
        <div className={cn("mt-10 grid gap-12", aside && "lg:grid-cols-12 lg:items-end lg:gap-14")}>
          <div className={cn(aside && "lg:col-span-7")}>
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1 className="display-lg mt-5 max-w-4xl !text-[clamp(2.4rem,5.2vw,4.6rem)]">{title}</h1>
            {lede && <p className="lede mt-6 max-w-2xl">{lede}</p>}
            {children}
          </div>
          {aside && <div className="lg:col-span-5">{aside}</div>}
        </div>
      </Container>
    </section>
  );
}

export function CtaBand({
  title = "Ready to automate your gold trading?",
  body = "Choose a licence and our technical team will help you install, configure and activate PrimeFX Robot on your MetaTrader 5 account.",
  primary = { label: "View plans", href: "/pricing" },
  secondary = { label: "Speak with an expert", href: "/contact" },
}: {
  title?: string;
  body?: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
}) {
  return (
    <section className="py-20 lg:py-28">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[16px] border border-line-strong bg-surface-1 px-6 py-12 sm:px-12 sm:py-16">
          <div
            aria-hidden
            className="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-brand-600/25 blur-[100px]"
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-grid-fine opacity-60" />
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <h2 className="display-md">{title}</h2>
              <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-fg-subtle">{body}</p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Button asChild size="lg">
                <Link href={primary.href}>
                  {primary.label} <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-0.5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link href={secondary.href}>{secondary.label}</Link>
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
