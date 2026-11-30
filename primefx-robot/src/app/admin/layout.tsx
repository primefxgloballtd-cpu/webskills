import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardShell, DashSkeleton } from "@/components/dashboard/shell";
import type { DashNavItem } from "@/components/dashboard/sidebar-nav";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const nav: DashNavItem[] = [
  { label: "Overview", href: "/admin", icon: "overview", exact: true },
  { label: "Plans & pricing", href: "/admin/plans", icon: "plans" },
  { label: "Customers & licences", href: "/admin/customers", icon: "customers" },
  { label: "Support tickets", href: "/admin/tickets", icon: "tickets" },
  { label: "Verified performance", href: "/admin/performance", icon: "performance" },
  { label: "Reviews", href: "/admin/testimonials", icon: "testimonials" },
  { label: "Contact messages", href: "/admin/messages", icon: "messages" },
  { label: "Settings & EA files", href: "/admin/settings", icon: "settings" },
];

async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell area="admin" nav={nav}>
      <Suspense fallback={<DashSkeleton />}>
        <AdminGate>{children}</AdminGate>
      </Suspense>
    </DashboardShell>
  );
}
