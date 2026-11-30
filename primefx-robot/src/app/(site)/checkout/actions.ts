"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { describeDuration, getPlan } from "@/lib/plans";
import { rateLimit } from "@/lib/rate-limit";
import { site } from "@/lib/site";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type CheckoutState = { status: "idle" | "error"; message?: string };

const input = z.object({
  planId: z.string().min(1).max(40),
  renew: z.union([z.literal(""), z.string().uuid()]).optional(),
  agreeTerms: z.literal("on", { message: "Please accept the terms, refund policy and risk disclosure." }),
  agreeSupply: z.literal("on", { message: "Please confirm immediate supply of your digital licence." }),
});

export async function startCheckout(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const parsed = input.safeParse({
    planId: formData.get("planId"),
    renew: formData.get("renew") ?? "",
    agreeTerms: formData.get("agreeTerms"),
    agreeSupply: formData.get("agreeSupply"),
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message };
  const { planId, renew } = parsed.data;
  const { user } = await requireUser(`/checkout?plan=${encodeURIComponent(planId)}`);

  if (!rateLimit(`checkout:${user.id}`, 10, 10 * 60_000)) {
    return { status: "error", message: "Too many checkout attempts. Please wait a few minutes." };
  }

  const stripe = getStripe();
  const admin = createSupabaseAdminClient();
  if (!stripe || !isStripeConfigured() || !admin) {
    return { status: "error", message: `Online payments are temporarily unavailable. Please contact ${site.contact.email}.` };
  }

  // Price always comes from the server-side plan record — never from the browser.
  const plan = await getPlan(planId);
  if (!plan || !plan.active) return { status: "error", message: "That plan is no longer available." };

  let renewLicenceId: string | null = null;
  if (renew) {
    const supabase = await createSupabaseServerClient();
    const { data: lic } = await supabase!.from("licences").select("id, plan_id, expires_at").eq("id", renew).maybeSingle();
    if (!lic || lic.plan_id !== plan.id || lic.expires_at === null) {
      return { status: "error", message: "That licence can't be renewed with this plan." };
    }
    renewLicenceId = lic.id as string;
  }

  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      user_id: user.id,
      plan_id: plan.id,
      amount_cents: plan.priceCents,
      currency: plan.currency,
      renew_licence_id: renewLicenceId,
      consent_immediate_supply_at: new Date().toISOString(),
    })
    .select("id")
    .single();
  if (orderError || !order) return { status: "error", message: "We couldn't start your order. Please try again." };

  let url: string | null = null;
  try {
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        customer_email: user.email ?? undefined,
        client_reference_id: user.id,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: plan.currency,
              unit_amount: plan.priceCents,
              product_data: {
                name: `PrimeFX Robot — ${plan.name}${renewLicenceId ? " (renewal)" : ""}`,
                description: `${describeDuration(plan)} licence · up to ${plan.maxAccounts} trading account${plan.maxAccounts === 1 ? "" : "s"} · installation assistance included`,
              },
            },
          },
        ],
        metadata: { order_id: order.id, plan_id: plan.id, user_id: user.id },
        payment_intent_data: { metadata: { order_id: order.id, plan_id: plan.id, user_id: user.id } },
        success_url: `${site.url}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${site.url}/checkout?plan=${encodeURIComponent(plan.id)}&cancelled=1`,
      },
      { idempotencyKey: `order-${order.id}` },
    );
    await admin.from("orders").update({ stripe_session_id: session.id }).eq("id", order.id);
    url = session.url;
  } catch (err) {
    console.error("[checkout] Stripe session failed", err);
    await admin.from("orders").update({ status: "failed" }).eq("id", order.id);
    return { status: "error", message: "The payment page couldn't be opened. No payment was taken — please try again." };
  }

  if (!url) return { status: "error", message: "The payment page couldn't be opened. No payment was taken." };
  redirect(url);
}
