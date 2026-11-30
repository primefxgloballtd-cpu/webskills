import Link from "next/link";
import { ArrowRight, BookOpen, Check, Download, KeyRound, LifeBuoy, LineChart, Server, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DashCard, DashHeader, EmptyState } from "@/components/dashboard/shell";
import { getSession } from "@/lib/auth";
import { getAccounts, getLicences, getTickets, getVps, licenceState, SETUP_LABEL } from "@/lib/dashboard";
import { getPlans } from "@/lib/plans";
import { cn, formatDate } from "@/lib/utils";

export default async function DashboardOverview(props: PageProps<"/dashboard">) {
  const [session, licences, accounts, vps, tickets, plans, sp] = await Promise.all([
    getSession(),
    getLicences(),
    getAccounts(),
    getVps(),
    getTickets(),
    getPlans(),
    props.searchParams,
  ]);
  const planName = (id: string) => plans.find((p) => p.id === id)?.name ?? id;
  const current = licences.filter((l) => licenceState(l).label === "Active");
  const allowed = current.reduce((n, l) => n + l.max_accounts, 0);
  const open = tickets.filter((t) => t.status === "awaiting_support" || t.status === "awaiting_customer");
  const firstName = (session?.profile.full_name ?? "").split(" ")[0];
  const primary = current[0];

  return (
    <div className="space-y-8">
      <DashHeader
        title={firstName ? `Welcome back, ${firstName}` : "Welcome back"}
        description="Your PrimeFX Robot licences, accounts and support at a glance."
        actions={
          <>
            <Button asChild variant="secondary" size="sm">
              <Link href="/dashboard/support/new">
                <LifeBuoy className="size-4" /> New ticket
              </Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/pricing">{licences.length ? "Renew or upgrade" : "Get a licence"}</Link>
            </Button>
          </>
        }
      />

      {sp.error === "forbidden" && (
        <p role="alert" className="rounded-[8px] border border-warn/30 bg-warn/10 p-3 text-[13.5px] text-warn">
          That area is restricted to PrimeFX staff.
        </p>
      )}

      {licences.length === 0 ? (
        <EmptyState
          icon={<KeyRound className="size-8" />}
          title="You don't have a licence yet"
          body="Choose a plan to get started. Once payment is confirmed, your licence appears here and our team will contact you to arrange installation."
          action={
            <Button asChild>
              <Link href="/pricing">
                View plans <ArrowRight className="size-4" />
              </Link>
            </Button>
          }
        />
      ) : (
        <>
          <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { icon: KeyRound, label: "Active licences", value: String(current.length), href: "/dashboard/licences" },
              { icon: Wallet, label: "Trading accounts", value: `${accounts.length} / ${allowed || 0}`, href: "/dashboard/accounts" },
              {
                icon: Server,
                label: "VPS",
                value: vps.length ? vps.map((v) => v.status).join(", ") : "Not included",
                href: "/dashboard/vps",
              },
              { icon: LifeBuoy, label: "Open tickets", value: String(open.length), href: "/dashboard/support" },
            ].map(({ icon: Icon, label, value, href }) => (
              <Link key={label} href={href} className="group rounded-[12px] border border-line bg-surface-1 p-5 transition-colors hover:border-line-strong">
                <dt className="flex items-center gap-2 text-[12.5px] text-fg-subtle">
                  <Icon className="size-4 text-brand-300" /> {label}
                </dt>
                <dd className="mt-3 font-display text-[1.6rem] font-semibold capitalize tracking-[-0.03em] text-fg">{value}</dd>
              </Link>
            ))}
          </dl>

          {primary && (
            <DashCard title={`Setup progress · ${planName(primary.plan_id)}`}>
              <ol className="grid gap-3 md:grid-cols-4">
                {[
                  { label: "Licence purchased", done: true },
                  { label: "Trading account added", done: accounts.some((a) => a.licence_id === primary.id), href: "/dashboard/accounts" },
                  { label: SETUP_LABEL[primary.setup_status], done: primary.setup_status === "completed" },
                  {
                    label: "Robot active",
                    done: primary.setup_status === "completed" && accounts.some((a) => a.licence_id === primary.id && a.status === "connected"),
                  },
                ].map((s, i) => (
                  <li key={i} className={cn("flex items-center gap-3 rounded-[10px] border p-4", s.done ? "border-up/25 bg-up/[0.05]" : "border-line")}>
                    <span
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-full border font-mono text-[11px]",
                        s.done ? "border-up/50 bg-up/15 text-up" : "border-line-strong text-fg-faint",
                      )}
                    >
                      {s.done ? <Check className="size-3.5" /> : i + 1}
                    </span>
                    {s.href && !s.done ? (
                      <Link href={s.href} className="text-[13.5px] text-brand-200 hover:text-brand-100">
                        {s.label} →
                      </Link>
                    ) : (
                      <span className="text-[13.5px] text-fg-muted">{s.label}</span>
                    )}
                  </li>
                ))}
              </ol>
            </DashCard>
          )}

          <DashCard
            title="Licences"
            action={
              <Link href="/dashboard/licences" className="text-[12.5px] text-brand-200 hover:text-brand-100">
                Manage
              </Link>
            }
          >
            <ul className="divide-y divide-line">
              {licences.slice(0, 4).map((l) => {
                const st = licenceState(l);
                return (
                  <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div>
                      <p className="text-[14px] font-medium text-fg">{planName(l.plan_id)}</p>
                      <p className="text-[12.5px] text-fg-faint">{l.expires_at ? `Expires ${formatDate(l.expires_at)}` : "Lifetime licence"}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={st.tone}>{st.label}</Badge>
                      <Badge>{SETUP_LABEL[l.setup_status]}</Badge>
                    </div>
                  </li>
                );
              })}
            </ul>
          </DashCard>
        </>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { icon: BookOpen, title: "Installation guides", body: "Set up MT5, attach the EA and enable Algo Trading.", href: "/dashboard/guides" },
          { icon: Download, title: "Downloads", body: "EA files for licences that include them.", href: "/dashboard/downloads" },
          { icon: LineChart, title: "Performance reports", body: "The verified Myfxbook record and methodology.", href: "/dashboard/reports" },
        ].map(({ icon: Icon, title, body, href }) => (
          <Link key={href} href={href} className="group rounded-[12px] border border-line bg-surface-1 p-5 transition-colors hover:border-brand-300/40">
            <Icon className="size-5 text-brand-300" />
            <p className="mt-4 text-[14.5px] font-medium text-fg">{title}</p>
            <p className="mt-1 text-[13px] text-fg-subtle">{body}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
