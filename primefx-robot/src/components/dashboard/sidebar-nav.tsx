"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import {
  BookOpen,
  CreditCard,
  Download,
  FileText,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  LineChart,
  Menu,
  MessageSquare,
  Server,
  Settings,
  Star,
  Tags,
  Users,
  Wallet,
} from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ICONS = {
  overview: LayoutDashboard,
  licences: KeyRound,
  accounts: Wallet,
  vps: Server,
  guides: BookOpen,
  downloads: Download,
  billing: CreditCard,
  support: LifeBuoy,
  reports: LineChart,
  settings: Settings,
  plans: Tags,
  customers: Users,
  testimonials: Star,
  tickets: MessageSquare,
  messages: Inbox,
  performance: FileText,
} as const;

export type DashNavItem = { label: string; href: string; icon: keyof typeof ICONS; exact?: boolean };

function NavList({ items, onNavigate, pathname }: { items: DashNavItem[]; onNavigate?: () => void; pathname: string }) {
  return (
    <ul className="space-y-0.5">
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-[8px] px-3 py-2 text-[13.5px] transition-colors",
                active ? "bg-white/[0.06] text-fg shadow-[inset_2px_0_0_0_var(--color-brand-300)]" : "text-fg-subtle hover:bg-white/[0.03] hover:text-fg",
              )}
            >
              <Icon className={cn("size-4", active ? "text-brand-300" : "text-fg-faint")} />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Reads the pathname inside its own Suspense boundary so dynamic routes can still prerender a shell. */
function ActiveNavList(props: { items: DashNavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname() ?? "";
  return <NavList {...props} pathname={pathname} />;
}

function NavListWithPath(props: { items: DashNavItem[]; onNavigate?: () => void }) {
  return (
    <Suspense fallback={<NavList {...props} pathname="" />}>
      <ActiveNavList {...props} />
    </Suspense>
  );
}

export function SidebarNav({ items }: { items: DashNavItem[] }) {
  return (
    <nav aria-label="Dashboard" className="flex-1 overflow-y-auto px-3 py-4">
      <NavListWithPath items={items} />
    </nav>
  );
}

export function MobileNav({ items }: { items: DashNavItem[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Open dashboard menu">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="max-w-xs">
        <SheetTitle className="sr-only">Dashboard menu</SheetTitle>
        <SheetDescription className="sr-only">Navigate the client portal</SheetDescription>
        <nav aria-label="Dashboard mobile" className="mt-16 px-3">
          <NavListWithPath items={items} onNavigate={() => setOpen(false)} />
          <form action="/auth/signout" method="post" className="mt-6 border-t border-line pt-4">
            <button type="submit" className="w-full rounded-[8px] px-3 py-2 text-left text-[13.5px] text-fg-subtle hover:bg-white/5 hover:text-fg">
              Sign out
            </button>
          </form>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
