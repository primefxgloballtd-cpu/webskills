import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CircleAlert, CircleCheck, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/primitives";
import { requireUser } from "@/lib/auth";
import { buildMetadata } from "@/lib/seo";
import { getStripe } from "@/lib/stripe";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatCents } from "@/lib/utils";

export const metadata: Metadata = buildMetadata({
  title: "Order Status",
  description: "Your PrimeFX Robot order status.",
  path: "/checkout/success",
  noIndex: true,
});

/** Shows the REAL payment status, read from Stripe and our database — never assumed. */
async function OrderStatus({ searchParams }: { searchParams: PageProps<"/checkout/success">["searchParams"] }) {
  const sp = await searchParams;
  const sessionId = typeof sp.session_id === "string" ? sp.session_id : "";
  const { user } = await requireUser(`/checkout/success?session_id=${encodeURIComponent(sessionId)}`);
  const stripe = getStripe();

  if (!stripe || !/^cs_[A-Za-z0-9_]+$/.test(sessionId)) {
    return <Status tone="warn" title="We couldn't find that checkout" body="If you completed a payment, your licence will appear in your dashboard shortly." />;
  }

  let session;
  try {
    session = await stripe.checkout.sessions.retrieve(sessionId);
  } catch {
    return <Status tone="warn" title="We couldn't find that checkout" body="If you completed a payment, your licence will appear in your dashboard shortly." />;
  }
  if (session.client_reference_id !== user.id) {
    return <Status tone="warn" title="This order belongs to a different account" body="Sign in with the account you used at checkout to see its status." />;
  }

  const supabase = await createSupabaseServerClient();
  const { data: order } = await supabase!.from("orders").select("status").eq("stripe_session_id", sessionId).maybeSingle();
  const amount = session.amount_total !== null ? formatCents(session.amount_total, (session.currency ?? "usd").toUpperCase()) : "";

  if (session.payment_status === "paid" && order?.status === "paid") {
    return (
      <Status
        tone="up"
        title="Payment confirmed — your licence is active"
        body={`We received ${amount}. Our technical team will contact you to arrange installation. You can add your MT5 account details now.`}
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/dashboard/accounts">Add trading account</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/dashboard">Go to dashboard</Link>
            </Button>
          </>
        }
      />
    );
  }
  if (session.payment_status === "paid") {
    return (
      <Status
        tone="pending"
        title="Payment received — finalising your licence"
        body="Stripe has confirmed your payment and we're issuing your licence. This usually takes a few seconds — refresh this page or open your dashboard."
        actions={
          <Button asChild size="lg" variant="secondary">
            <Link href="/dashboard/licences">Open my licences</Link>
          </Button>
        }
      />
    );
  }
  return (
    <Status
      tone="pending"
      title="Payment processing"
      body="Your payment hasn't been confirmed yet. Some payment methods take longer to clear. Your licence will be issued as soon as Stripe confirms the payment."
      actions={
        <Button asChild size="lg" variant="secondary">
          <Link href="/dashboard/billing">View billing</Link>
        </Button>
      }
    />
  );
}

function Status({ tone, title, body, actions }: { tone: "up" | "pending" | "warn"; title: string; body: string; actions?: React.ReactNode }) {
  const Icon = tone === "up" ? CircleCheck : tone === "pending" ? Clock : CircleAlert;
  return (
    <div className="mx-auto max-w-xl rounded-[16px] border border-line-strong bg-surface-1 p-8 text-center sm:p-10">
      <Icon className={tone === "up" ? "mx-auto size-10 text-up" : tone === "pending" ? "mx-auto size-10 text-brand-300" : "mx-auto size-10 text-warn"} />
      <h1 className="mt-6 font-display text-[1.75rem] font-semibold tracking-[-0.03em] text-fg">{title}</h1>
      <p className="mt-3 text-[14.5px] leading-relaxed text-fg-subtle">{body}</p>
      {actions && <div className="mt-8 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  );
}

export default function CheckoutSuccessPage(props: PageProps<"/checkout/success">) {
  return (
    <section className="pb-24 pt-32">
      <Container>
        <Suspense fallback={<div className="mx-auto h-72 max-w-xl animate-pulse rounded-[16px] bg-surface-1" />}>
          <OrderStatus searchParams={props.searchParams} />
        </Suspense>
      </Container>
    </section>
  );
}
