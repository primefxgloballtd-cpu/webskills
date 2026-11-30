import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { getSession } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { MobileNav, SidebarNav, type DashNavItem } from "./sidebar-nav";

async function UserChip() {
  const session = await getSession();
  if (!session) return null;
  const name = session.profile.full_name || session.user.email || "Client";
  return (
    <div className="flex items-center gap-3 rounded-[10px] border border-line bg-bg/60 p-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-600/30 font-display text-[14px] font-semibold text-brand-100">
        {name.slice(0, 1).toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-fg">{name}</p>
        <p className="truncate text-[11.5px] text-fg-faint">{session.user.email}</p>
      </div>
      <form action="/auth/signout" method="post">
        <button type="submit" className="rounded-[6px] px-2 py-1 text-[11.5px] text-fg-subtle hover:bg-white/5 hover:text-fg">
          Sign out
        </button>
      </form>
    </div>
  );
}

export function DashboardShell({
  area,
  nav,
  children,
}: {
  area: "client" | "admin";
  nav: DashNavItem[];
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-surface-1/60 lg:flex">
        <div className="flex h-16 items-center justify-between border-b border-line px-5">
          <Logo href={area === "admin" ? "/admin" : "/dashboard"} />
          {area === "admin" && (
            <span className="rounded-[4px] bg-warn/15 px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-warn">Admin</span>
          )}
        </div>
        <SidebarNav items={nav} />
        <div className="mt-auto space-y-3 p-4">
          <Link
            href="/"
            className="flex items-center justify-between rounded-[8px] px-3 py-2 text-[12.5px] text-fg-subtle hover:bg-white/[0.04] hover:text-fg"
          >
            Back to website <ArrowUpRight className="size-3.5" />
          </Link>
          <Suspense fallback={<div className="h-[62px] animate-pulse rounded-[10px] bg-surface-2" />}>
            <UserChip />
          </Suspense>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-bg/80 px-5 backdrop-blur-xl lg:hidden">
          <Logo href={area === "admin" ? "/admin" : "/dashboard"} />
          <MobileNav items={nav} />
        </header>
        <main id="main" className="flex-1 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

export function DashHeader({
  title,
  description,
  actions,
  className,
}: {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div>
        <h1 className="font-display text-[1.85rem] font-semibold tracking-[-0.035em] text-fg">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[14.5px] text-fg-subtle">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function DashCard({ title, action, children, className }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-[12px] border border-line bg-surface-1", className)}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="text-[14px] font-medium text-fg">{title}</h2>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function EmptyState({ icon, title, body, action }: { icon?: React.ReactNode; title: string; body?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-[12px] border border-dashed border-line-strong px-6 py-14 text-center">
      {icon && <span className="text-fg-faint">{icon}</span>}
      <p className="text-[15px] font-medium text-fg">{title}</p>
      {body && <p className="max-w-md text-[13.5px] leading-relaxed text-fg-subtle">{body}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function DashSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <div className="h-12 w-72 animate-pulse rounded-[8px] bg-surface-2" />
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-[12px] bg-surface-1" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-[12px] bg-surface-1" />
    </div>
  );
}
