import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardShell, DashSkeleton } from "@/components/dashboard/shell";
import type { DashNavItem } from "@/components/dashboard/sidebar-nav";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Client Dashboard",
  robots: { index: false, follow: false },
};

const nav: DashNavItem[] = [
  { label: "Overview", href: "/dashboard", icon: "overview", exact: true },
  { label: "Licences", href: "/dashboard/licences", icon: "licences" },
  { label: "Trading accounts", href: "/dashboard/accounts", icon: "accounts" },
  { label: "VPS", href: "/dashboard/vps", icon: "vps" },
  { label: "Installation guides", href: "/dashboard/guides", icon: "guides" },
  { label: "Downloads", href: "/dashboard/downloads", icon: "downloads" },
  { label: "Billing", href: "/dashboard/billing", icon: "billing" },
  { label: "Support", href: "/dashboard/support", icon: "support" },
  { label: "Performance reports", href: "/dashboard/reports", icon: "reports" },
  { label: "Settings", href: "/dashboard/settings", icon: "settings" },
];

async function AuthGate({ children }: { children: React.ReactNode }) {
  await requireUser("/dashboard");
  return <>{children}</>;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell area="client" nav={nav}>
      <Suspense fallback={<DashSkeleton />}>
        <AuthGate>{children}</AuthGate>
      </Suspense>
    </DashboardShell>
  );
}
