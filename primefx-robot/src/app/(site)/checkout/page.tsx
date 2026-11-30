import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Check, CircleAlert, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container } from "@/components/layout/primitives";
import { getSession } from "@/lib/auth";
import { describeDuration, getPlans } from "@/lib/plans";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { isStripeConfigured } from "@/lib/stripe";
import { cn, formatCents } from "@/lib/utils";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = buildMetadata({
  title: "Secure Checkout",
  description: "Complete your PrimeFX Robot licence purchase securely with Stripe.",
  path: "/checkout",
  noIndex: true,
});

async function CheckoutContent({ searchParams }: { searchParams: PageProps<"/checkout">["searchParams"] }) {
  const sp = await searchParams;
  const plans = await getPlans();
  const planId = typeof sp.plan === "string" ? sp.plan : "";
  const renew = typeof sp.renew === "string" ? sp.renew : undefined;
  const plan = plans.find((p) => p.id === planId);

  if (!plan) {
    return (
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="display-md">Choose a licence to continue</h1>
        <ul className="mt-10 grid gap-3 sm:grid-cols-3">
          {plans.map((p) => (
            <li key={p.id}>
              <Link
                href={`/checkout?plan=${p.id}`}
                className={cn(
                  "block rounded-[12px] border p-5 text-left transition-colors hover:border-brand-300/50",
                  p.highlighted ? "border-brand-300/40 bg-brand-950/40" : "border-line bg-surface-1",
                )}
              >
                <p className="text-[15px] font-semibold text-fg">{p.name}</p>
                <p className="mt-2 font-display text-2xl font-semibold text-fg">
                  {formatCents(p.priceCents, p.currency.toUpperCase())}
                  <span className="ml-1 text-[13px] font-normal text-fg-subtle">{p.billingLabel}</span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const session = await getSession();
  const stripeReady = isStripeConfigured();
  const next = `/checkout?plan=${encodeURIComponent(plan.id)}${renew ? `&renew=${renew}` : ""}`;

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <section aria-labelledby="summary-title" className="lg:col-span-6">
        <h1 id="summary-title" className="display-md">
          {renew ? "Renew your licence" : "Complete your order"}
        </h1>
        {sp.cancelled === "1" && (
          <p role="status" className="mt-5 rounded-[8px] border border-line bg-surface-2 p-3 text-[13.5px] text-fg-subtle">
            Checkout was cancelled — no payment was taken.
          </p>
        )}
        <div className="mt-8 rounded-[14px] border border-line-strong bg-surface-1">
          <div className="flex items-start justify-between gap-4 border-b border-line p-6">
            <div>
              <p className="text-[1.1rem] font-semibold text-fg">{plan.name}</p>
              <p className="mt-1 text-[13.5px] text-fg-subtle">{plan.tagline}</p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-fg-faint">
                {describeDuration(plan)} licence · up to {plan.maxAccounts} account{plan.maxAccounts === 1 ? "" : "s"}
              </p>
            </div>
            <p className="tabular text-right font-display text-[1.8rem] font-semibold tracking-[-0.03em] text-fg">
              {formatCents(plan.priceCents, plan.currency.toUpperCase())}
              <span className="block text-[12px] font-normal tracking-normal text-fg-faint">{plan.billingLabel}</span>
            </p>
          </div>
          <ul className="space-y-2.5 p-6">
            {plan.features.map((f) => (
              <li key={f} className="flex gap-3 text-[14px] text-fg-muted">
                <Check className="mt-0.5 size-4 text-brand-300" /> {f}
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-line px-6 py-4 text-[14px]">
            <span className="text-fg-subtle">Total due today</span>
            <span className="tabular font-mono text-fg">{formatCents(plan.priceCents, plan.currency.toUpperCase())}</span>
          </div>
        </div>
        <Link href="/pricing" className="mt-4 inline-block text-[13px] text-fg-subtle underline underline-offset-4 hover:text-fg">
          Change plan
        </Link>
      </section>

      <section aria-label="Payment" className="lg:col-span-6">
        <div className="rounded-[14px] border border-line bg-surface-1 p-6 sm:p-8">
          {!stripeReady ? (
            <div className="flex gap-3">
              <CircleAlert className="mt-0.5 size-5 shrink-0 text-warn" />
              <div>
                <p className="text-[15px] font-medium text-fg">Online payment is unavailable right now</p>
                <p className="mt-2 text-[14px] leading-relaxed text-fg-subtle">
                  Contact us at <a className="text-brand-200" href={`mailto:${site.contact.email}`}>{site.contact.email}</a> and our team
                  will help you complete your purchase.
                </p>
              </div>
            </div>
          ) : !session ? (
            <div>
              <p className="text-[15px] font-medium text-fg">Sign in to continue</p>
              <p className="mt-2 text-[14px] leading-relaxed text-fg-subtle">
                Your licence is attached to your PrimeFX client account, where you&apos;ll manage installation, accounts and support.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <Button asChild size="lg">
                  <Link href={`/login?mode=signup&next=${encodeURIComponent(next)}`}>Create account</Link>
                </Button>
                <Button asChild size="lg" variant="secondary">
                  <Link href={`/login?next=${encodeURIComponent(next)}`}>Sign in</Link>
                </Button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-[13px] text-fg-subtle">
                Signed in as <span className="text-fg">{session.user.email}</span>
              </p>
              <div className="mt-6">
                <CheckoutForm planId={plan.id} renew={renew} />
              </div>
            </>
          )}
        </div>
        <ul className="mt-6 grid gap-3 text-[12.5px] text-fg-faint sm:grid-cols-2">
          <li className="flex items-center gap-2">
            <Lock className="size-3.5" /> Encrypted, PCI-compliant payment by Stripe
          </li>
          <li className="flex items-center gap-2">
            <ShieldCheck className="size-3.5" /> Licence issued to your dashboard on confirmation
          </li>
        </ul>
      </section>
    </div>
  );
}

export default function CheckoutPage(props: PageProps<"/checkout">) {
  return (
    <section className="pb-24 pt-28 sm:pt-32">
      <Container>
        <Breadcrumbs items={[{ label: "Pricing", href: "/pricing" }, { label: "Checkout", href: "/checkout" }]} />
        <div className="mt-10">
          <Suspense fallback={<div className="h-96 animate-pulse rounded-[14px] bg-surface-1" />}>
            <CheckoutContent searchParams={props.searchParams} />
          </Suspense>
        </div>
      </Container>
    </section>
  );
}
